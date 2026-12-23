import type { ShotDraft, FormattedPromptResult } from './promptEngine';
import { buildPromptForModel } from './promptEngine';
import { MODEL_BY_ID, type VideoModelId, type VideoModelSpec } from './models';

export interface StoryboardContinuity {
  characters: string;
  world: string;
}

export interface StoryboardScene {
  id: string;
  title: string;
  durationSeconds: number;
  draft: ShotDraft;
}
export interface StoryboardProject {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  continuity?: StoryboardContinuity;
  scenes: StoryboardScene[];
}
export interface CompiledStoryboardScene {
  sceneId: string;
  title: string;
  durationSeconds: number;
  result: FormattedPromptResult;
  warnings: string[];
}

export function isValidStoryboardProject(value: unknown): value is StoryboardProject {
  if (!value || typeof value !== 'object') return false;
  const project = value as Partial<StoryboardProject>;
  if (typeof project.id !== 'string' || typeof project.title !== 'string'
    || typeof project.createdAt !== 'string' || typeof project.updatedAt !== 'string'
    || !Array.isArray(project.scenes) || project.scenes.length === 0) return false;
  if (project.continuity !== undefined) {
    if (!project.continuity || typeof project.continuity !== 'object'
      || typeof project.continuity.characters !== 'string'
      || typeof project.continuity.world !== 'string') return false;
  }
  return project.scenes.every((scene) => {
    if (!scene || typeof scene !== 'object') return false;
    const draft = scene.draft as Partial<ShotDraft> | undefined;
    return typeof scene.id === 'string' && typeof scene.title === 'string'
      && typeof scene.durationSeconds === 'number' && Number.isFinite(scene.durationSeconds)
      && !!draft && ['subjectAction','environment','cameraId','lensId','lightingId','pacingId','gradeId','aspectRatio','audioCue','negativePrompt']
        .every((key) => typeof draft[key as keyof ShotDraft] === 'string');
  });
}

export function normalizeStoryboardProject(project: StoryboardProject): StoryboardProject {
  return {
    ...project,
    continuity: {
      characters: project.continuity?.characters ?? '',
      world: project.continuity?.world ?? ''
    }
  };
}

const EMPTY_DRAFT: ShotDraft = {
  subjectAction: '', environment: '', cameraId: 'dolly-in', lensId: '35mm-anamorphic',
  lightingId: 'golden-hour', pacingId: 'realtime-24', gradeId: 'kodak-film',
  aspectRatio: '16:9', audioCue: '', negativePrompt: ''
};
export function createStoryboardScene(id: string, index: number, template?: ShotDraft): StoryboardScene {
  const draft: ShotDraft = template
    ? {
        ...EMPTY_DRAFT,
        cameraId: template.cameraId,
        lensId: template.lensId,
        lightingId: template.lightingId,
        pacingId: template.pacingId,
        gradeId: template.gradeId,
        aspectRatio: template.aspectRatio
      }
    : { ...EMPTY_DRAFT };
  return { id, title: `Scene ${index + 1}`, durationSeconds: 8, draft };
}
export function createStoryboardProject(id: string, now = new Date().toISOString()): StoryboardProject {
  return {
    id,
    title: 'Untitled Storyboard',
    createdAt: now,
    updatedAt: now,
    continuity: { characters: '', world: '' },
    scenes: [createStoryboardScene(`${id}-scene-1`, 0)]
  };
}
export function getStoryboardDuration(project: StoryboardProject): number {
  return project.scenes.reduce((sum, scene) => sum + scene.durationSeconds, 0);
}
function stripTrailingPeriods(value: string): string {
  return value.trim().replace(/[.]+$/g, '');
}
function applyContinuity(
  prompt: string,
  continuity: StoryboardContinuity | undefined,
  model: VideoModelSpec
): string {
  if (!prompt || !continuity) return prompt;
  const characters = stripTrailingPeriods(continuity.characters);
  const world = stripTrailingPeriods(continuity.world);
  const parts: string[] = [];
  if (characters) parts.push(`Recurring characters: ${characters}`);
  if (world) parts.push(`World and visual style: ${world}`);
  if (!parts.length) return prompt;
  const block = `Continuity: ${parts.join('; ')}.`;
  return model.promptStyle === 'structured_director' ? `${prompt}\n${block}` : `${prompt} ${block}`;
}
export function compileStoryboard(project: StoryboardProject, modelId: VideoModelId): CompiledStoryboardScene[] {
  const model = MODEL_BY_ID[modelId];
  // Some models publish a duration range (for example, 2–45s). Use the upper bound.
  const durationValues = model.maxDuration.match(/\d+/g)?.map(Number) ?? [];
  const maxDuration = Math.max(...durationValues, 0);
  const firstRatio = project.scenes[0]?.draft.aspectRatio;
  const hasWorldNote = Boolean(project.continuity?.world.trim());
  return project.scenes.map((scene, index) => {
    const baseResult = buildPromptForModel(scene.draft, modelId);
    const prompt = applyContinuity(baseResult.prompt, project.continuity, model);
    const wordCount = prompt ? prompt.split(/\s+/).filter(Boolean).length : 0;
    const result: FormattedPromptResult = { ...baseResult, prompt, wordCount };
    const warnings: string[] = [];
    const hasAction = Boolean(scene.draft.subjectAction.trim());
    if (!hasAction) warnings.push('Add a subject and action before exporting this scene.');
    if (maxDuration > 0 && scene.durationSeconds > maxDuration) warnings.push(`${model.name} is listed for up to ${maxDuration}s; this scene is longer than that reference.`);
    if (scene.durationSeconds < 1) warnings.push('Scene duration must be at least 1 second.');
    if (hasAction && !scene.draft.environment.trim() && !hasWorldNote) {
      warnings.push('Add an environment or a project-level world note so this scene stays visually consistent.');
    }
    if (!model.aspectRatios.includes(scene.draft.aspectRatio)) {
      warnings.push(`${model.name} does not list ${scene.draft.aspectRatio}; choose a supported aspect ratio.`);
    }
    if (index > 0 && scene.draft.aspectRatio !== firstRatio) {
      warnings.push('Aspect ratio differs from Scene 1, which can break continuity when scenes are edited together.');
    }
    return { sceneId: scene.id, title: scene.title, durationSeconds: scene.durationSeconds, result, warnings };
  });
}
export function formatStoryboardForExport(project: StoryboardProject, modelId: VideoModelId): string {
  const compiled = compileStoryboard(project, modelId);
  const totalDuration = getStoryboardDuration(project);
  const header = [
    project.title,
    `Target model: ${MODEL_BY_ID[modelId].name}`,
    `Scenes: ${project.scenes.length} · Total duration: ${totalDuration}s`
  ].join('\n');
  const characters = project.continuity?.characters.trim() ?? '';
  const world = project.continuity?.world.trim() ?? '';
  const continuityLines: string[] = [];
  if (characters) continuityLines.push(`Recurring characters: ${characters}`);
  if (world) continuityLines.push(`World and visual style: ${world}`);
  const sections = compiled.map((scene, index) => {
    const lines = [
      `SCENE ${index + 1}: ${scene.title} (${scene.durationSeconds}s)`,
      scene.result.prompt || '[Prompt not written yet]'
    ];
    if (scene.result.negativePrompt) lines.push(`Negative prompt: ${scene.result.negativePrompt}`);
    if (scene.warnings.length) lines.push(`Notes: ${scene.warnings.join(' ')}`);
    return lines.join('\n');
  });
  const blocks = [header];
  if (continuityLines.length) blocks.push(['CONTINUITY', ...continuityLines].join('\n'));
  blocks.push(...sections);
  return blocks.join('\n\n');
}
