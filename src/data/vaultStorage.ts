import { IMAGE_MODELS, type ImageModelId } from './imageModels';
import { VIDEO_MODELS, type VideoModelId } from './models';
import type { ShotDraft } from './promptEngine';
import type { ImagePromptDraft } from './imagePromptEngine';
import type { SavedPromptItem } from '../components/PromptVault';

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
