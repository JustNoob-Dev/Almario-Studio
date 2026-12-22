import { describe, expect, it } from 'vitest';
import { compileStoryboard, createStoryboardProject, createStoryboardScene, formatStoryboardForExport, type StoryboardProject } from '../src/data/storyboardEngine';
import type { ShotDraft } from '../src/data/promptEngine';
const draft:ShotDraft={subjectAction:'A cyclist rides through a quiet city street as rain begins to fall',environment:'A narrow old-town street at blue hour',cameraId:'tracking-side',lensId:'35mm-anamorphic',lightingId:'neon-rain',pacingId:'realtime-24',gradeId:'teal-amber',aspectRatio:'16:9',audioCue:'Soft rain and bicycle chain sounds',negativePrompt:'warped wheels'};
const project:StoryboardProject={id:'project-1',title:'Rainy Ride',createdAt:'2026-12-23T00:00:00.000Z',updatedAt:'2026-12-23T00:00:00.000Z',scenes:[{id:'scene-1',title:'The Ride Begins',durationSeconds:8,draft}]};
describe('storyboardEngine',()=>{
 it('creates a project with one editable starter scene',()=>{const created=createStoryboardProject('new-id','2026-12-23T00:00:00.000Z');expect(created.id).toBe('new-id');expect(created.scenes).toHaveLength(1);expect(created.scenes[0].title).toBe('Scene 1');expect(created.scenes[0].draft.subjectAction).toBe('');});
 it('creates scene names from their sequence index',()=>{expect(createStoryboardScene('scene-2',1).title).toBe('Scene 2');});
 it('compiles each scene for the selected model',()=>{const result=compileStoryboard(project,'veo3');expect(result).toHaveLength(1);expect(result[0].result.prompt).toContain('cyclist');expect(result[0].result.negativePrompt).toContain('warped wheels');expect(result[0].warnings).toHaveLength(0);});
 it('warns when a scene has no action',()=>{const empty={...project,scenes:[{...project.scenes[0],draft:{...draft,subjectAction:'   '}}]};expect(compileStoryboard(empty,'veo3')[0].warnings[0]).toContain('subject and action');});
 it('warns when a scene exceeds the selected model reference duration',()=>{const long={...project,scenes:[{...project.scenes[0],durationSeconds:12}]};expect(compileStoryboard(long,'veo3')[0].warnings[0]).toContain('up to 8s');});
 it('keeps the model-specific negative prompt behavior for models without exclusions',()=>{const result=compileStoryboard(project,'sora')[0];expect(result.result.negativePrompt).toBeNull();});
 it('exports all scenes with titles, durations, prompts and model name',()=>{const second={...project,scenes:[...project.scenes,{id:'scene-2',title:'The Arrival',durationSeconds:6,draft}]};const output=formatStoryboardForExport(second,'sora');expect(output).toContain('Rainy Ride');expect(output).toContain('Target model: Sora');expect(output).toContain('SCENE 2: The Arrival (6s)');expect(output).toContain('cyclist');});
});
