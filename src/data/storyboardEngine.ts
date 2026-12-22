import type { ShotDraft, FormattedPromptResult } from './promptEngine';
import { buildPromptForModel } from './promptEngine';
import { MODEL_BY_ID, type VideoModelId } from './models';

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
  return project.scenes.every((scene) => {
    if (!scene || typeof scene !== 'object') return false;
    const draft = scene.draft as Partial<ShotDraft> | undefined;
    return typeof scene.id === 'string' && typeof scene.title === 'string'
      && typeof scene.durationSeconds === 'number' && Number.isFinite(scene.durationSeconds)
      && !!draft && ['subjectAction','environment','cameraId','lensId','lightingId','pacingId','gradeId','aspectRatio','audioCue','negativePrompt']
        .every((key) => typeof draft[key as keyof ShotDraft] === 'string');
  });
}

const EMPTY_DRAFT: ShotDraft = {
  subjectAction: '', environment: '', cameraId: 'dolly-in', lensId: '35mm-anamorphic',
  lightingId: 'golden-hour', pacingId: 'realtime-24', gradeId: 'kodak-film',
  aspectRatio: '16:9', audioCue: '', negativePrompt: ''
};
export function createStoryboardScene(id: string, index: number): StoryboardScene {
  return { id, title: `Scene ${index + 1}`, durationSeconds: 8, draft: { ...EMPTY_DRAFT } };
}
export function createStoryboardProject(id: string, now = new Date().toISOString()): StoryboardProject {
  return { id, title: 'Untitled Storyboard', createdAt: now, updatedAt: now, scenes: [createStoryboardScene(`${id}-scene-1`, 0)] };
}
export function compileStoryboard(project: StoryboardProject, modelId: VideoModelId): CompiledStoryboardScene[] {
  const model = MODEL_BY_ID[modelId];
  // Some models publish a duration range (for example, 2–45s). Use the upper bound.
  const durationValues = model.maxDuration.match(/\d+/g)?.map(Number) ?? [];
  const maxDuration = Math.max(...durationValues, 0);
  return project.scenes.map((scene) => {
    const result = buildPromptForModel(scene.draft, modelId);
    const warnings: string[] = [];
    if (!scene.draft.subjectAction.trim()) warnings.push('Add a subject and action before exporting this scene.');
    if (maxDuration > 0 && scene.durationSeconds > maxDuration) warnings.push(`${model.name} is listed for up to ${maxDuration}s; this scene is longer than that reference.`);
    if (scene.durationSeconds < 1) warnings.push('Scene duration must be at least 1 second.');
    return { sceneId: scene.id, title: scene.title, durationSeconds: scene.durationSeconds, result, warnings };
  });
}
export function formatStoryboardForExport(project: StoryboardProject, modelId: VideoModelId): string {
  const compiled = compileStoryboard(project, modelId);
  const sections = compiled.map((scene, index) => {
    const lines = [
      `SCENE ${index + 1}: ${scene.title} (${scene.durationSeconds}s)`,
      scene.result.prompt || '[Prompt not written yet]'
    ];
    if (scene.result.negativePrompt) lines.push(`Negative prompt: ${scene.result.negativePrompt}`);
    if (scene.warnings.length) lines.push(`Notes: ${scene.warnings.join(' ')}`);
    return lines.join('\n');
  });
  return [project.title, `Target model: ${MODEL_BY_ID[modelId].name}`, '', ...sections].join('\n\n');
}
