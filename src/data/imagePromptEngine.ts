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

export interface ImagePromptWarning {
  severity: 'tip' | 'warning';
  message: string;
}

export interface FormattedImagePrompt {
  modelId: ImageModelId;
  prompt: string;
  negativePrompt: string | null;
  wordCount: number;
  aspectRatio: string;
  modelGuidance: string;
  warnings: ImagePromptWarning[];
}

const clean = (value: string) => value.trim().replace(/\s+/g, ' ');
const stripTrailingPeriod = (value: string) => clean(value).replace(/[.]+$/g, '');
const ensureSentence = (value: string) => {
  const text = clean(value);
  if (!text) return '';
  return /[.!?]["'”’)]*$/.test(text) ? text : `${text}.`;
};
const formatPhrase = (value: string) => clean(value).replace(/-/g, ' ');
const withSuffix = (value: string, suffix: string) => {
  const text = clean(value);
  if (!text) return '';
  return text.toLowerCase().endsWith(suffix.toLowerCase()) ? text : `${text} ${suffix}`;
};

function dedupeTerms(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of values) {
    for (const part of raw.split(',')) {
      const term = clean(part);
      if (!term) continue;
      const key = term.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(term);
    }
  }
  return result;
}

export function polishImageIdea(idea: string): string {
  const subject = stripTrailingPeriod(idea);
  if (!subject) return '';
  if (
    /believable materials and textures/i.test(subject) ||
    (subject.length > 180 && /composition|lighting|texture|background|photorealistic/i.test(subject))
  ) {
    return ensureSentence(subject);
  }

  const lower = subject.toLowerCase();
  let focusHint = 'supporting details that add depth without distracting from the subject';
  if (/\b(bottle|watch|perfume|product|shoe|mug|cup|camera|headphones|package|jar)\b/.test(lower)) {
    focusHint = 'crisp edge separation, clean reflections, and uncluttered commercial surface styling';
  } else if (/\b(portrait|woman|man|person|model|character|face|elder|athlete)\b/.test(lower)) {
    focusHint = 'natural skin and fabric detail, expressive posture, and clear separation from the background';
  } else if (/\b(poster|logo|flyer|cover|card|headline|typography|sign|menu)\b/.test(lower)) {
    focusHint = 'balanced negative space, strong visual hierarchy, and crisp legible edges';
  } else if (/\b(landscape|mountain|lake|forest|city|street|ocean|desert|architecture|cabin)\b/.test(lower)) {
    focusHint = 'layered foreground-to-background depth, natural scale cues, and cohesive atmosphere';
  }

  return `${subject}. Make the main subject clear and recognizable, with intentional framing, believable materials and textures, coherent lighting, and ${focusHint}.`;
}

export function lintImagePrompt(
  draft: ImagePromptDraft,
  modelId: ImageModelId,
  compiledPrompt: string
): ImagePromptWarning[] {
  const model = IMAGE_MODEL_BY_ID[modelId];
  const warnings: ImagePromptWarning[] = [];
  const subject = clean(draft.subject);

  if (!subject) return warnings;

  if (subject.split(/\s+/).length < 5) {
    warnings.push({
      severity: 'tip',
      message:
        'Your subject description is very short — add key materials, setting, or posture, or click "Polish idea".'
    });
  }

  const wordCount = compiledPrompt.split(/\s+/).filter(Boolean).length;
  if (wordCount > 120) {
    warnings.push({
      severity: 'warning',
      message: `Prompt is ${wordCount} words — very long prompts can dilute key details in ${model.name}. Aim for focused visual direction.`
    });
  }

  if (clean(draft.textInImage) && modelId !== 'ideogram') {
    warnings.push({
      severity: 'tip',
      message: `Exact text rendering can vary in ${model.name} — verify spelling after generating, or try Ideogram for typography-heavy layouts.`
    });
  }

  if (clean(draft.negativePrompt) && !model.supportsNegativePrompt) {
    warnings.push({
      severity: 'tip',
      message: `${model.name} does not use a separate negative prompt field — your exclusions were omitted. Describe what should appear in frame instead.`
    });
  }

  return warnings;
}

export function buildImagePrompt(draft: ImagePromptDraft, modelId: ImageModelId): FormattedImagePrompt {
  const model = IMAGE_MODEL_BY_ID[modelId];
  const subject = stripTrailingPeriod(draft.subject);
  const style = formatPhrase(draft.visualStyle);
  const composition = formatPhrase(draft.composition);
  const lighting = formatPhrase(draft.lighting);
  const palette = stripTrailingPeriod(draft.colorPalette);
  const camera = stripTrailingPeriod(draft.cameraDetails);
  const exactText = clean(draft.textInImage);
  const aspectRatio = draft.aspectRatio || '1:1';

  const customNegative = clean(draft.negativePrompt);
  const typographyExclusion = modelId === 'ideogram' && exactText ? 'misspelled text' : '';
  const negativeTerms = dedupeTerms([customNegative || model.defaultNegative, typographyExclusion]);
  const negativePrompt = model.supportsNegativePrompt ? negativeTerms.join(', ') : null;

  let prompt = '';

  if (subject) {
    if (model.promptStyle === 'parameterized') {
      // Midjourney: compact comma-separated art direction with parameters at the end
      const segments = [
        subject,
        style,
        composition,
        withSuffix(lighting, 'lighting'),
        palette ? `${palette} palette` : '',
        camera,
        exactText ? `text "${exactText}"` : ''
      ].filter(Boolean);
      prompt = `${segments.join(', ')} --ar ${aspectRatio}`;
      if (negativeTerms.length) {
        prompt += ` --no ${negativeTerms.join(', ')}`;
      }
    } else if (model.promptStyle === 'tag-based') {
      // Stable Diffusion: clean deduplicated comma-separated positive tags
      const tags = dedupeTerms([
        subject,
        style,
        composition,
        lighting,
        palette,
        camera,
        exactText ? `text: ${exactText}` : ''
      ]);
      prompt = tags.join(', ');
    } else if (model.promptStyle === 'typographic') {
      // Ideogram: clear layout direction with explicit typography guidance
      const sentences = [
        ensureSentence(subject),
        style ? ensureSentence(`Style: ${style}`) : '',
        composition ? ensureSentence(`Layout and framing: ${composition}`) : '',
        lighting ? ensureSentence(`Lighting: ${lighting}`) : '',
        palette ? ensureSentence(`Color palette: ${palette}`) : '',
        camera ? ensureSentence(`Finish and detail: ${camera}`) : '',
        exactText
          ? `Exact text to render: "${exactText}". Prioritize accurate spelling, clear letterforms, strong typographic hierarchy, and readable contrast.`
          : ''
      ].filter(Boolean);
      prompt = sentences.join(' ');
    } else if (model.promptStyle === 'descriptive') {
      // FLUX: coherent descriptive prose emphasizing materials, spatial framing, and optics
      const sentences: string[] = [];
      sentences.push(
        ensureSentence(style ? `${subject}, rendered in a ${style} style` : subject)
      );
      if (composition || lighting) {
        const framingParts = [
          composition ? `framed with a ${composition} composition` : '',
          lighting ? `lit by ${withSuffix(lighting, 'lighting')}` : ''
        ].filter(Boolean);
        sentences.push(ensureSentence(`The scene is ${framingParts.join(' and ')}`));
      }
      if (palette) {
        sentences.push(ensureSentence(`The color palette features ${palette}`));
      }
      if (camera) {
        sentences.push(ensureSentence(`Visual and material detail: ${camera}`));
      }
      if (exactText) {
        sentences.push(ensureSentence(`Exact text visible in the image reads "${exactText}" with clean, legible lettering`));
      }
      prompt = sentences.join(' ');
    } else if (modelId === 'imagen') {
      // Imagen: concise, direct visual brief leading with style + subject
      const lead = style ? `${style.charAt(0).toUpperCase()}${style.slice(1)} image of ${subject.charAt(0).toLowerCase()}${subject.slice(1)}` : subject;
      const sentences: string[] = [ensureSentence(lead)];
      const framingAndLight = [
        composition ? `${composition} framing` : '',
        withSuffix(lighting, 'lighting')
      ].filter(Boolean);
      if (framingAndLight.length) {
        sentences.push(ensureSentence(`Framed with ${framingAndLight.join(', ')}`));
      }
      if (palette) {
        sentences.push(ensureSentence(`Palette: ${palette}`));
      }
      if (camera) {
        sentences.push(ensureSentence(`Details: ${camera}`));
      }
      if (exactText) {
        sentences.push(ensureSentence(`Include the exact visible text "${exactText}" in clear lettering`));
      }
      prompt = sentences.join(' ');
    } else {
      // GPT Image: natural art-direction prose
      const sentences: string[] = [];
      sentences.push(ensureSentence(subject));
      const directionParts = [
        style ? `${style} visual style` : '',
        composition ? `${composition} composition` : '',
        withSuffix(lighting, 'lighting')
      ].filter(Boolean);
      if (directionParts.length) {
        sentences.push(ensureSentence(`Create this with a ${directionParts.join(', ')}`));
      }
      if (palette) {
        sentences.push(ensureSentence(`Use a color palette of ${palette}`));
      }
      if (camera) {
        sentences.push(ensureSentence(`Capture with ${camera}`));
      }
      if (exactText) {
        sentences.push(ensureSentence(`Render the exact text "${exactText}" accurately and legibly`));
      }
      prompt = sentences.join(' ');
    }
  }

  const warnings = lintImagePrompt(draft, modelId, prompt);

  return {
    modelId,
    prompt,
    negativePrompt,
    wordCount: prompt ? prompt.split(/\s+/).filter(Boolean).length : 0,
    aspectRatio,
    modelGuidance: model.promptGuidance,
    warnings
  };
}
