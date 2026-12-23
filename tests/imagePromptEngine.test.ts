import { describe, expect, it } from 'vitest';
import { buildImagePrompt, polishImageIdea, type ImagePromptDraft } from '../src/data/imagePromptEngine';
const draft: ImagePromptDraft = { subject:'A glass perfume bottle on a dark stone pedestal', visualStyle:'photorealistic', composition:'centered subject', lighting:'dramatic studio', colorPalette:'black, amber, warm gold', cameraDetails:'85mm macro lens, crisp glass reflections', aspectRatio:'4:5', textInImage:'ALMARIO', negativePrompt:'blurry, watermark, distorted label' };
describe('Image prompt engine', () => {
  it('builds a clear natural-language prompt for GPT Image', () => { const result=buildImagePrompt(draft,'gpt-image'); expect(result.prompt).toContain('A glass perfume bottle'); expect(result.prompt).toContain('dramatic studio'); expect(result.prompt).toContain('"ALMARIO"'); expect(result.negativePrompt).toBeNull(); expect(result.modelGuidance).toContain('natural language'); expect(result.aspectRatio).toBe('4:5'); });
  it('adds Midjourney aspect-ratio and exclusion parameters', () => { const result=buildImagePrompt(draft,'midjourney'); expect(result.prompt).toContain('--ar 4:5'); expect(result.prompt).toContain('--no blurry, watermark, distorted label'); expect(result.negativePrompt).toContain('watermark'); });
  it('formats Stable Diffusion as comma-separated positive tags', () => { const result=buildImagePrompt(draft,'stable-diffusion'); expect(result.prompt).toContain('photorealistic'); expect(result.prompt).toContain('centered subject'); expect(result.prompt).toContain('dramatic studio'); expect(result.prompt).not.toContain('Visual style:'); expect(result.negativePrompt).toContain('blurry'); });
  it('emphasizes accurate typography for Ideogram', () => { const result=buildImagePrompt(draft,'ideogram'); expect(result.prompt).toContain('accurate spelling'); expect(result.prompt).toContain('typographic hierarchy'); expect(result.negativePrompt).toContain('misspelled text'); });
  it('keeps the prompt empty until a subject is provided', () => { const result=buildImagePrompt({...draft,subject:''},'flux'); expect(result.prompt).toBe(''); expect(result.wordCount).toBe(0); });
  it('polishes a short idea into a more descriptive starting point', () => { const result=polishImageIdea('A red sports car in the rain'); expect(result).toContain('A red sports car in the rain'); expect(result).toContain('believable materials and textures'); });
  it('does not expand an empty idea', () => { expect(polishImageIdea('   ')).toBe(''); });
  it('preserves custom exclusions and adds typo protection for Ideogram text', () => { const result=buildImagePrompt(draft,'ideogram'); expect(result.negativePrompt).toContain('misspelled text'); expect(result.negativePrompt).toContain('distorted label'); });
  it('formats GPT Image and FLUX in natural prose without colon form labels', () => {
    const gpt = buildImagePrompt(draft, 'gpt-image');
    const flux = buildImagePrompt(draft, 'flux');
    expect(gpt.prompt).not.toContain('Visual style:');
    expect(gpt.prompt).not.toContain('Composition:');
    expect(flux.prompt).toContain('rendered in a photorealistic style');
    expect(flux.prompt).toContain('framed with a centered subject composition');
    expect(gpt.prompt).not.toBe(flux.prompt);
  });
  it('formats Midjourney compactly without form labels', () => {
    const mj = buildImagePrompt(draft, 'midjourney');
    expect(mj.prompt).not.toContain('Visual style:');
    expect(mj.prompt).toContain('dramatic studio lighting');
    expect(mj.prompt).toContain('--ar 4:5');
  });
  it('deduplicates Stable Diffusion tags and negative exclusions case-insensitively', () => {
    const sd = buildImagePrompt({ ...draft, visualStyle: 'photorealistic, Photorealistic', negativePrompt: 'Blurry, blurry, watermark' }, 'stable-diffusion');
    expect(sd.prompt.match(/photorealistic/gi)).toHaveLength(1);
    expect(sd.negativePrompt).toBe('Blurry, watermark');
  });
  it('does not double-expand an already polished image idea', () => {
    const first = polishImageIdea('A glass perfume bottle on stone');
    const second = polishImageIdea(first);
    expect(second).toBe(first);
  });
  it('flags omitted negative prompts and non-Ideogram exact text in warnings', () => {
    const gpt = buildImagePrompt(draft, 'gpt-image');
    expect(gpt.warnings.some((w) => w.message.includes('separate negative prompt field'))).toBe(true);
    expect(gpt.warnings.some((w) => w.message.includes('Exact text rendering can vary'))).toBe(true);

    const ideogram = buildImagePrompt(draft, 'ideogram');
    expect(ideogram.warnings.some((w) => w.message.includes('Exact text rendering can vary'))).toBe(false);
    expect(ideogram.warnings.some((w) => w.message.includes('separate negative prompt field'))).toBe(false);
  });
  it('tips when the image subject is very short', () => {
    const short = buildImagePrompt({ ...draft, subject: 'Red apple', textInImage: '', negativePrompt: '' }, 'flux');
    expect(short.warnings.some((w) => w.severity === 'tip' && w.message.includes('very short'))).toBe(true);
  });
  it('avoids duplicate "lighting lighting" wording and differentiates Imagen from GPT Image and FLUX', () => {
    const neonDraft = { ...draft, lighting: 'neon lighting' };
    for (const id of ['gpt-image', 'imagen', 'flux', 'midjourney'] as const) {
      expect(buildImagePrompt(neonDraft, id).prompt.toLowerCase()).not.toContain('lighting lighting');
    }
    const gpt = buildImagePrompt(draft, 'gpt-image').prompt;
    const imagen = buildImagePrompt(draft, 'imagen').prompt;
    const flux = buildImagePrompt(draft, 'flux').prompt;
    expect(imagen).not.toBe(gpt);
    expect(imagen).not.toBe(flux);
    expect(imagen).toContain('Photorealistic image of');
  });
});
