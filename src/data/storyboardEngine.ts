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
  const maxDuration = Number.parseInt(model.maxDuration, 10);
  return project.scenes.map((scene) => {
    const result = buildPromptForModel(scene.draft, modelId);
    const warnings: string[] = [];
    if (!scene.draft.subjectAction.trim()) warnings.push('Add a subject and action before exporting this scene.');
    if (scene.durationSeconds > maxDuration) warnings.push(`${model.name} is listed for up to ${model.maxDuration}; this scene is longer than that reference.`);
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
