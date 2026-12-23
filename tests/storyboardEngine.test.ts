import { describe, expect, it } from 'vitest';
import { compileStoryboard, createStoryboardProject, createStoryboardScene, formatStoryboardForExport, getStoryboardDuration, isValidStoryboardProject, normalizeStoryboardProject, type StoryboardProject } from '../src/data/storyboardEngine';
import type { ShotDraft } from '../src/data/promptEngine';
const draft:ShotDraft={subjectAction:'A cyclist rides through a quiet city street as rain begins to fall',environment:'A narrow old-town street at blue hour',cameraId:'tracking-side',lensId:'35mm-anamorphic',lightingId:'neon-rain',pacingId:'realtime-24',gradeId:'teal-amber',aspectRatio:'16:9',audioCue:'Soft rain and bicycle chain sounds',negativePrompt:'warped wheels'};
const project:StoryboardProject={id:'project-1',title:'Rainy Ride',createdAt:'2026-12-23T00:00:00.000Z',updatedAt:'2026-12-23T00:00:00.000Z',scenes:[{id:'scene-1',title:'The Ride Begins',durationSeconds:8,draft}]};
describe('storyboardEngine',()=>{
 it('accepts a complete saved project and rejects malformed local data',()=>{expect(isValidStoryboardProject(project)).toBe(true);expect(isValidStoryboardProject({id:'broken',scenes:[{id:'scene'}]})).toBe(false);expect(isValidStoryboardProject({...project,scenes:[]})).toBe(false);});
 it('creates a project with one editable starter scene',()=>{const created=createStoryboardProject('new-id','2026-12-23T00:00:00.000Z');expect(created.id).toBe('new-id');expect(created.scenes).toHaveLength(1);expect(created.scenes[0].title).toBe('Scene 1');expect(created.scenes[0].draft.subjectAction).toBe('');});
 it('creates scene names from their sequence index',()=>{expect(createStoryboardScene('scene-2',1).title).toBe('Scene 2');});
 it('compiles each scene for the selected model',()=>{const result=compileStoryboard(project,'veo3');expect(result).toHaveLength(1);expect(result[0].result.prompt).toContain('cyclist');expect(result[0].result.negativePrompt).toContain('warped wheels');expect(result[0].warnings).toHaveLength(0);});
 it('warns when a scene has no action',()=>{const empty={...project,scenes:[{...project.scenes[0],draft:{...draft,subjectAction:'   '}}]};expect(compileStoryboard(empty,'veo3')[0].warnings[0]).toContain('subject and action');});
 it('warns when a scene exceeds the selected model reference duration',()=>{const long={...project,scenes:[{...project.scenes[0],durationSeconds:12}]};expect(compileStoryboard(long,'veo3')[0].warnings[0]).toContain('up to 8s');});
 it('keeps the model-specific negative prompt behavior for models without exclusions',()=>{const result=compileStoryboard(project,'sora')[0];expect(result.result.negativePrompt).toBeNull();});
 it('exports all scenes with titles, durations, prompts and model name',()=>{const second={...project,scenes:[...project.scenes,{id:'scene-2',title:'The Arrival',durationSeconds:6,draft}]};const output=formatStoryboardForExport(second,'sora');expect(output).toContain('Rainy Ride');expect(output).toContain('Target model: Sora');expect(output).toContain('SCENE 2: The Arrival (6s)');expect(output).toContain('cyclist');});
 it('uses the upper bound when checking range durations like HappyWan and Muse Video 2',()=>{const happy=compileStoryboard(project,'happywan')[0];const muse=compileStoryboard(project,'muse-video-2')[0];expect(happy.warnings).toHaveLength(0);expect(muse.warnings).toHaveLength(0);const tooLong={...project,scenes:[{...project.scenes[0],durationSeconds:40}]};expect(compileStoryboard(tooLong,'muse-video-2')[0].warnings[0]).toContain('up to 30s');});
 it('accepts legacy projects without continuity and rejects malformed continuity',()=>{
  expect(isValidStoryboardProject(project)).toBe(true);
  const normalized=normalizeStoryboardProject(project);
  expect(normalized.continuity).toEqual({characters:'',world:''});
  expect(isValidStoryboardProject({...project,continuity:{characters:5,world:''}})).toBe(false);
 });
 it('appends continuity notes per model style and omits them when blank',()=>{
  const withChars:StoryboardProject={...project,continuity:{characters:'Mara, 30s, olive jacket.',world:''}};
  expect(compileStoryboard(withChars,'veo3')[0].result.prompt).toContain(' Continuity: Recurring characters: Mara, 30s, olive jacket.');
  expect(compileStoryboard(withChars,'happywan')[0].result.prompt).toContain('\nContinuity: Recurring characters: Mara, 30s, olive jacket.');
  expect(compileStoryboard(project,'veo3')[0].result.prompt).not.toContain('Continuity:');
 });
 it('inherits visual settings from a template scene without copying text fields',()=>{
  const next=createStoryboardScene('scene-2',1,{...draft,cameraId:'orbit-360',aspectRatio:'9:16'});
  expect(next.draft.cameraId).toBe('orbit-360');
  expect(next.draft.aspectRatio).toBe('9:16');
  expect(next.draft.subjectAction).toBe('');
  expect(next.draft.environment).toBe('');
  expect(next.draft.audioCue).toBe('');
  expect(next.draft.negativePrompt).toBe('');
 });
 it('sums total duration and includes continuity in exports only when set',()=>{
  const twoScenes:StoryboardProject={...project,scenes:[...project.scenes,{id:'scene-2',title:'The Arrival',durationSeconds:6,draft}]};
  expect(getStoryboardDuration(twoScenes)).toBe(14);
  const plainExport=formatStoryboardForExport(twoScenes,'sora');
  expect(plainExport).toContain('Total duration: 14s');
  expect(plainExport).not.toContain('CONTINUITY');
  const withContinuity=formatStoryboardForExport({...twoScenes,continuity:{characters:'Mara',world:'Rain-soaked coast'}},'sora');
  expect(withContinuity).toContain('CONTINUITY');
  expect(withContinuity).toContain('Recurring characters: Mara');
  expect(withContinuity).toContain('World and visual style: Rain-soaked coast');
 });
 it('warns on missing environment unless a world note is set, unsupported ratio, and mismatched ratio',()=>{
  const noEnv:StoryboardProject={...project,scenes:[{...project.scenes[0],draft:{...draft,environment:'  '}}]};
  expect(compileStoryboard(noEnv,'veo3')[0].warnings).toContain('Add an environment or a project-level world note so this scene stays visually consistent.');
  const withWorld:StoryboardProject={...noEnv,continuity:{characters:'',world:'Foggy harbor at dawn'}};
  expect(compileStoryboard(withWorld,'veo3')[0].warnings.some((w)=>w.includes('project-level world note'))).toBe(false);
  const badRatio:StoryboardProject={...project,scenes:[{...project.scenes[0],draft:{...draft,aspectRatio:'21:9'}}]};
  expect(compileStoryboard(badRatio,'veo3')[0].warnings.some((w)=>w.includes('does not list 21:9'))).toBe(true);
  const mismatch:StoryboardProject={...project,scenes:[project.scenes[0],{id:'scene-2',title:'Vertical Cut',durationSeconds:6,draft:{...draft,aspectRatio:'9:16'}}]};
  expect(compileStoryboard(mismatch,'veo3')[1].warnings.some((w)=>w.includes('differs from Scene 1'))).toBe(true);
 });
});
