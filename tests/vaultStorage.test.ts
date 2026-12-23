import { describe, expect, it } from 'vitest';
import {
  filterSavedPrompts,
  mergeVaultItems,
  parseSavedPrompts,
  parseVaultBackup,
  renameSavedPrompt,
  serializeVaultBackup
} from '../src/data/vaultStorage';
import type { SavedPromptItem } from '../src/components/PromptVault';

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
const sampleItems: SavedPromptItem[] = [
  {id:'v1',kind:'video',title:'Rainy Ride',modelId:'veo3',prompt:'A cyclist rides through rain',negativePrompt:'watermark',draft:videoDraft,savedAt},
  {id:'i1',kind:'image',title:'Perfume Shot',modelId:'gpt-image',prompt:'A glass perfume bottle',negativePrompt:null,imageDraft,savedAt}
];
describe('Prompt Vault storage validation', () => {
  it('loads valid video and image prompts', () => {
    expect(parseSavedPrompts(JSON.stringify(sampleItems))).toHaveLength(2);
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
  it('filters prompts by kind, model, and case-insensitive search query', () => {
    expect(filterSavedPrompts(sampleItems, {query:'',kind:'all',modelId:'all'})).toHaveLength(2);
    expect(filterSavedPrompts(sampleItems, {query:'',kind:'image',modelId:'all'}).map((i)=>i.id)).toEqual(['i1']);
    expect(filterSavedPrompts(sampleItems, {query:'',kind:'all',modelId:'veo3'}).map((i)=>i.id)).toEqual(['v1']);
    expect(filterSavedPrompts(sampleItems, {query:'RAINY',kind:'all',modelId:'all'}).map((i)=>i.id)).toEqual(['v1']);
    expect(filterSavedPrompts(sampleItems, {query:'perfume bottle',kind:'all',modelId:'all'}).map((i)=>i.id)).toEqual(['i1']);
    expect(filterSavedPrompts(sampleItems, {query:'gpt image',kind:'all',modelId:'all'}).map((i)=>i.id)).toEqual(['i1']);
  });
  it('renames a prompt safely and returns the original reference on invalid rename', () => {
    const renamed = renameSavedPrompt(sampleItems, 'v1', '  Night   Ride  ');
    expect(renamed[0].title).toBe('Night Ride');
    expect(renamed[1].title).toBe('Perfume Shot');
    expect(renameSavedPrompt(sampleItems, 'v1', '   ')).toBe(sampleItems);
    expect(renameSavedPrompt(sampleItems, 'missing', 'New Title')).toBe(sampleItems);
  });
  it('serializes and parses vault backups and rejects malformed files', () => {
    const json = serializeVaultBackup(sampleItems, savedAt);
    const roundTrip = parseVaultBackup(json);
    expect(roundTrip.error).toBeNull();
    expect(roundTrip.rejected).toBe(0);
    expect(roundTrip.items).toHaveLength(2);

    const bareArray = parseVaultBackup(JSON.stringify(sampleItems));
    expect(bareArray.error).toBeNull();
    expect(bareArray.items).toHaveLength(2);

    expect(parseVaultBackup('{bad').error).toBe('This file is not valid JSON.');
    expect(parseVaultBackup(JSON.stringify({app:'other',items:[]})).error).toBe('This file is not an Almario Studio vault backup.');

    const partial = parseVaultBackup(JSON.stringify([sampleItems[0], {id:'bad'}]));
    expect(partial.error).toBeNull();
    expect(partial.items).toHaveLength(1);
    expect(partial.rejected).toBe(1);

    const allInvalid = parseVaultBackup(JSON.stringify([{id:'bad'}]));
    expect(allInvalid.error).toBe('No valid saved prompts were found in this file.');
    expect(allInvalid.rejected).toBe(1);
  });
  it('merges imported prompts after existing ones and skips duplicates', () => {
    const extra: SavedPromptItem = {
      id:'v2',kind:'video',title:'Harbor Dawn',modelId:'sora',prompt:'A boat drifts in fog',negativePrompt:null,draft:videoDraft,savedAt
    };
    const merged = mergeVaultItems([sampleItems[0]], [sampleItems[0], extra]);
    expect(merged.added).toBe(1);
    expect(merged.skipped).toBe(1);
    expect(merged.merged.map((item)=>item.id)).toEqual(['v1','v2']);
  });
});
