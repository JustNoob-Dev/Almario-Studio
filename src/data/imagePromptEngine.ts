import { IMAGE_MODEL_BY_ID, type ImageModelId } from './imageModels';
export interface ImagePromptDraft {
  subject: string; visualStyle: string; composition: string; lighting: string;
  colorPalette: string; cameraDetails: string; aspectRatio: string; textInImage: string; negativePrompt: string;
}
export interface FormattedImagePrompt {
  modelId: ImageModelId; prompt: string; negativePrompt: string | null; wordCount: number; aspectRatio: string; modelGuidance: string;
}
const clean = (value: string) => value.trim().replace(/\s+/g, ' ');
export function polishImageIdea(idea: string): string {
  const subject = clean(idea);
  if (!subject) return '';
  if (subject.length > 180 && /composition|lighting|texture|background|photorealistic/i.test(subject)) return subject;
  return `${subject}. Make the main subject clear and recognizable, with intentional framing, believable materials and textures, coherent lighting, and supporting details that add depth without distracting from the subject.`;
}
export function buildImagePrompt(draft: ImagePromptDraft, modelId: ImageModelId): FormattedImagePrompt {
  const model = IMAGE_MODEL_BY_ID[modelId];
  const subject = clean(draft.subject);
  const parts = subject ? [
    subject,
    draft.visualStyle ? `Visual style: ${clean(draft.visualStyle)}.` : '',
    draft.composition ? `Composition: ${clean(draft.composition).replace(/-/g, ' ')}.` : '',
    draft.lighting ? `Lighting: ${clean(draft.lighting).replace(/-/g, ' ')}.` : '',
    clean(draft.colorPalette) ? `Color palette: ${clean(draft.colorPalette)}.` : '',
    clean(draft.cameraDetails) ? `Camera and visual detail: ${clean(draft.cameraDetails)}.` : '',
    clean(draft.textInImage) ? `Exact text to render: "${clean(draft.textInImage)}". Keep the wording accurate and legible.` : ''
  ].filter(Boolean) : [];
  let prompt = parts.join(' ');
  const customNegative = clean(draft.negativePrompt);
  const typographyExclusion = modelId === 'ideogram' && clean(draft.textInImage) ? 'misspelled text' : '';
  const negativeParts = [customNegative || model.defaultNegative, typographyExclusion].filter(Boolean);
  const negativePrompt = model.supportsNegativePrompt ? Array.from(new Set(negativeParts.flatMap((value) => value.split(',').map((term) => term.trim()).filter(Boolean)))).join(', ') : null;
  if (model.promptStyle === 'parameterized' && prompt) {
    prompt += ` --ar ${draft.aspectRatio || '1:1'}`;
    const exclusions = (negativePrompt || '').split(',').map((term) => term.trim()).filter(Boolean);
    if (exclusions.length) prompt += ` --no ${exclusions.join(', ')}`;
  } else if (model.promptStyle === 'tag-based' && prompt) {
    prompt = [subject, clean(draft.visualStyle), clean(draft.composition).replace(/-/g, ' '), clean(draft.lighting).replace(/-/g, ' '), clean(draft.colorPalette), clean(draft.cameraDetails), clean(draft.textInImage) ? `text: ${clean(draft.textInImage)}` : ''].filter(Boolean).join(', ');
  } else if (model.promptStyle === 'typographic' && prompt && clean(draft.textInImage)) {
    prompt += ' Prioritize accurate spelling, clear letterforms, strong typographic hierarchy, and readable contrast.';
  }
  return { modelId, prompt, negativePrompt, wordCount: prompt ? prompt.split(/\s+/).filter(Boolean).length : 0, aspectRatio: draft.aspectRatio || '1:1', modelGuidance: model.promptGuidance };
}
