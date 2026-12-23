import { IMAGE_MODELS, IMAGE_MODEL_BY_ID, type ImageModelId } from './imageModels';
import { MODEL_BY_ID, VIDEO_MODELS, type VideoModelId } from './models';
import type { ShotDraft } from './promptEngine';
import type { ImagePromptDraft } from './imagePromptEngine';
import type { SavedPromptItem } from '../components/PromptVault';

export type VaultKindFilter = 'all' | 'image' | 'video';

export interface VaultFilters {
  query: string;
  kind: VaultKindFilter;
  modelId: string;
}

export const VAULT_BACKUP_APP = 'almario-studio';
export const VAULT_BACKUP_VERSION = 1;

const videoIds = new Set<VideoModelId>(VIDEO_MODELS.map((model) => model.id));
const imageIds = new Set<ImageModelId>(IMAGE_MODELS.map((model) => model.id));
const shotFields: (keyof ShotDraft)[] = ['subjectAction','environment','cameraId','lensId','lightingId','pacingId','gradeId','aspectRatio','audioCue','negativePrompt'];
const imageFields: (keyof ImagePromptDraft)[] = ['subject','visualStyle','composition','lighting','colorPalette','cameraDetails','aspectRatio','textInImage','negativePrompt'];

function hasStringFields(value: unknown, fields: string[]): boolean {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return fields.every((field) => typeof record[field] === 'string');
}

function isSavedPrompt(value: unknown): value is SavedPromptItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== 'string' || !item.id || typeof item.title !== 'string'
    || typeof item.prompt !== 'string' || !item.prompt.trim()
    || typeof item.savedAt !== 'string' || !Number.isFinite(Date.parse(item.savedAt))
    || !(item.negativePrompt === null || typeof item.negativePrompt === 'string')) return false;

  if (item.kind === 'video') {
    return typeof item.modelId === 'string' && videoIds.has(item.modelId as VideoModelId)
      && hasStringFields(item.draft, shotFields);
  }
  if (item.kind === 'image') {
    return typeof item.modelId === 'string' && imageIds.has(item.modelId as ImageModelId)
      && hasStringFields(item.imageDraft, imageFields);
  }
  return false;
}

export function parseSavedPrompts(raw: string | null): SavedPromptItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed.filter((item): item is SavedPromptItem => {
      if (!isSavedPrompt(item) || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  } catch {
    return [];
  }
}

export function getSavedPromptModelName(item: SavedPromptItem): string {
  return item.kind === 'image'
    ? IMAGE_MODEL_BY_ID[item.modelId].name
    : MODEL_BY_ID[item.modelId].name;
}

export function filterSavedPrompts(
  items: SavedPromptItem[],
  filters: VaultFilters
): SavedPromptItem[] {
  const q = filters.query.trim().toLowerCase();
  return items.filter((item) => {
    if (filters.kind !== 'all' && item.kind !== filters.kind) return false;
    if (filters.modelId !== 'all' && item.modelId !== filters.modelId) return false;
    if (!q) return true;
    const modelName = getSavedPromptModelName(item);
    return [item.title, item.prompt, item.negativePrompt ?? '', modelName].some((field) =>
      field.toLowerCase().includes(q)
    );
  });
}

export function renameSavedPrompt(
  items: SavedPromptItem[],
  id: string,
  title: string
): SavedPromptItem[] {
  const cleaned = title.trim().replace(/\s+/g, ' ');
  if (!cleaned) return items;
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return items;
  return items.map((item) => (item.id === id ? { ...item, title: cleaned } : item));
}

export function serializeVaultBackup(
  items: SavedPromptItem[],
  now = new Date().toISOString()
): string {
  return JSON.stringify(
    {
      app: VAULT_BACKUP_APP,
      version: VAULT_BACKUP_VERSION,
      exportedAt: now,
      items
    },
    null,
    2
  );
}

export function parseVaultBackup(raw: string): {
  items: SavedPromptItem[];
  rejected: number;
  error: string | null;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { items: [], rejected: 0, error: 'This file is not valid JSON.' };
  }

  let candidateArray: unknown[] | null = null;
  if (Array.isArray(parsed)) {
    candidateArray = parsed;
  } else if (
    parsed &&
    typeof parsed === 'object' &&
    (parsed as Record<string, unknown>).app === VAULT_BACKUP_APP &&
    Array.isArray((parsed as Record<string, unknown>).items)
  ) {
    candidateArray = (parsed as Record<string, unknown>).items as unknown[];
  }

  if (!candidateArray) {
    return {
      items: [],
      rejected: 0,
      error: 'This file is not an Almario Studio vault backup.'
    };
  }

  const valid = parseSavedPrompts(JSON.stringify(candidateArray));
  const rejected = candidateArray.length - valid.length;
  if (candidateArray.length > 0 && valid.length === 0) {
    return {
      items: [],
      rejected,
      error: 'No valid saved prompts were found in this file.'
    };
  }

  return { items: valid, rejected, error: null };
}

export function mergeVaultItems(
  existing: SavedPromptItem[],
  incoming: SavedPromptItem[]
): { merged: SavedPromptItem[]; added: number; skipped: number } {
  const seen = new Set(existing.map((item) => item.id));
  const toAdd: SavedPromptItem[] = [];
  let skipped = 0;
  for (const item of incoming) {
    if (seen.has(item.id)) {
      skipped += 1;
      continue;
    }
    seen.add(item.id);
    toAdd.push(item);
  }
  return {
    merged: toAdd.length > 0 ? [...existing, ...toAdd] : existing,
    added: toAdd.length,
    skipped
  };
}
