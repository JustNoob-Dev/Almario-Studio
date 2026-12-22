import { describe, expect, it } from 'vitest';
import { parseSavedPrompts } from '../src/data/vaultStorage';

const videoDraft = {
  subjectAction:'A cyclist rides through the rain', environment:'A city street',
  cameraId:'dolly-in', lensId:'35mm-anamorphic', lightingId:'golden-hour',
  pacingId:'realtime-24', gradeId:'kodak-film', aspectRatio:'16:9',
  audioCue:'Rain ambience', negativePrompt:'watermark'
};
const imageDraft = {
  subject:'A glass perfume bottle', visualStyle:'photorealistic', composition:'centered',
  lighting:'soft-natural', colorPalette:'amber', cameraDetails:'macro lens',
  aspectRatio:'4:5', textInImage:'', negativePrompt:'blur'
};
const savedAt='2026-12-23T00:00:00.000Z';
describe('Prompt Vault storage validation', () => {
  it('loads valid video and image prompts', () => {
    const items = [
      {id:'v1',kind:'video',title:'Video',modelId:'veo3',prompt:'A cyclist rides through rain',negativePrompt:'watermark',draft:videoDraft,savedAt},
      {id:'i1',kind:'image',title:'Image',modelId:'gpt-image',prompt:'A perfume bottle',negativePrompt:null,imageDraft,savedAt}
    ];
    expect(parseSavedPrompts(JSON.stringify(items))).toHaveLength(2);
  });
  it('ignores malformed entries without discarding valid prompts', () => {
    const items = [
      {id:'bad',kind:'video',title:'Broken',modelId:'not-a-model',prompt:'prompt',negativePrompt:null,draft:{},savedAt},
      {id:'good',kind:'video',title:'Good',modelId:'veo3',prompt:'A cyclist rides through rain',negativePrompt:null,draft:videoDraft,savedAt}
    ];
    expect(parseSavedPrompts(JSON.stringify(items)).map((item)=>item.id)).toEqual(['good']);
  });
  it('handles invalid JSON and non-array storage safely', () => {
    expect(parseSavedPrompts('{broken')).toEqual([]);
    expect(parseSavedPrompts(JSON.stringify({id:'not-an-array'}))).toEqual([]);
    expect(parseSavedPrompts(null)).toEqual([]);
  });
  it('removes duplicate saved prompt IDs', () => {
    const item={id:'v1',kind:'video',title:'Video',modelId:'veo3',prompt:'A cyclist rides through rain',negativePrompt:null,draft:videoDraft,savedAt};
    expect(parseSavedPrompts(JSON.stringify([item,item]))).toHaveLength(1);
  });
});
