import { IMAGE_MODEL_BY_ID, type ImageModelId } from './imageModels';

export interface ImagePromptDraft {
  subject: string;
  visualStyle: string;
  composition: string;
  lighting: string;
  colorPalette: string;
  cameraDetails: string;
  aspectRatio: string;
  textInImage: string;
  negativePrompt: string;
}
export interface FormattedImagePrompt {
  modelId: ImageModelId;
  prompt: string;
  negativePrompt: string | null;
  wordCount: number;
  aspectRatio: string;
}

export function buildImagePrompt(draft: ImagePromptDraft, modelId: ImageModelId): FormattedImagePrompt {
  const model = IMAGE_MODEL_BY_ID[modelId];
  const subject = draft.subject.trim();
  const parts = subject ? [
    subject,
    draft.visualStyle ? `Visual style: ${draft.visualStyle}.` : '',
    draft.composition ? `Composition: ${draft.composition.replace(/-/g, ' ')}.` : '',
    draft.lighting ? `Lighting: ${draft.lighting.replace(/-/g, ' ')}.` : '',
    draft.colorPalette.trim() ? `Color palette: ${draft.colorPalette.trim()}.` : '',
    draft.cameraDetails.trim() ? `Camera and detail: ${draft.cameraDetails.trim()}.` : '',
    draft.textInImage.trim() ? `Exact visible text: "${draft.textInImage.trim()}". Preserve spelling and layout.` : ''
  ].filter(Boolean) : [];

  let prompt = parts.join(' ');
  const negativePrompt = model.supportsNegativePrompt
    ? (draft.negativePrompt.trim() || model.defaultNegative)
    : null;

  if (model.promptStyle === 'parameterized' && prompt) {
    prompt += ` --ar ${draft.aspectRatio || '1:1'}`;
    if (negativePrompt) prompt += ` --no ${negativePrompt.split(',').map((term) => term.trim()).filter(Boolean).join(', ')}`;
  } else if (model.promptStyle === 'tag-based' && prompt) {
    prompt = prompt
      .replace(/\bVisual style:\s*/i, '')
      .replace(/\bComposition:\s*/i, '')
      .replace(/\bLighting:\s*/i, '')
      .replace(/\.\s+/g, ', ')
      .replace(/\.$/, '');
  } else if (model.promptStyle === 'typographic' && draft.textInImage.trim()) {
    prompt += ' Clear, legible typography with intentional hierarchy and clean letterforms. Preserve the exact wording.';
  }

  return {
    modelId, prompt, negativePrompt,
    wordCount: prompt ? prompt.split(/\s+/).filter(Boolean).length : 0,
    aspectRatio: draft.aspectRatio || '1:1'
  };
}
