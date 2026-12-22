import { describe, expect, it } from 'vitest';
import { buildImagePrompt, type ImagePromptDraft } from '../src/data/imagePromptEngine';

const draft: ImagePromptDraft = {
  subject: 'A glass perfume bottle on a dark stone pedestal',
  visualStyle: 'photorealistic',
  composition: 'centered subject',
  lighting: 'dramatic studio',
  colorPalette: 'black, amber, warm gold',
  cameraDetails: '85mm macro lens, crisp glass reflections',
  aspectRatio: '4:5',
  textInImage: 'ALMARIO',
  negativePrompt: 'blurry, watermark, distorted label'
};

describe('Image prompt engine', () => {
  it('builds a complete natural-language prompt for GPT Image', () => {
    const result = buildImagePrompt(draft, 'gpt-image');
    expect(result.prompt).toContain('A glass perfume bottle');
    expect(result.prompt).toContain('dramatic studio');
    expect(result.prompt).toContain('"ALMARIO"');
    expect(result.negativePrompt).toBeNull();
    expect(result.aspectRatio).toBe('4:5');
  });

  it('adds aspect-ratio and negative parameters for Midjourney', () => {
    const result = buildImagePrompt(draft, 'midjourney');
    expect(result.prompt).toContain('--ar 4:5');
    expect(result.prompt).toContain('--no blurry, watermark, distorted label');
    expect(result.negativePrompt).toContain('watermark');
  });

  it('formats Stable Diffusion prompts as a concise tag-style string', () => {
    const result = buildImagePrompt(draft, 'stable-diffusion');
    expect(result.prompt).toContain('photorealistic');
    expect(result.prompt).toContain('centered subject');
    expect(result.prompt).toContain('dramatic studio');
    expect(result.negativePrompt).toContain('blurry');
  });

  it('reinforces exact text and legibility for Ideogram', () => {
    const result = buildImagePrompt(draft, 'ideogram');
    expect(result.prompt).toContain('Preserve the exact wording');
    expect(result.negativePrompt).toContain('misspelled text');
  });

  it('returns an empty prompt when no subject is provided', () => {
    const result = buildImagePrompt({ ...draft, subject: '' }, 'flux');
    expect(result.prompt).toBe('');
    expect(result.wordCount).toBe(0);
  });
});
