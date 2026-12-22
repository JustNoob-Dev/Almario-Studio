import {
  CAMERA_MOVEMENTS,
  COLOR_GRADES,
  LENS_FRAMINGS,
  LIGHTING_MOODS,
  MOTION_PACINGS
} from './builderOptions';
import { MODEL_BY_ID, type VideoModelId } from './models';

export interface ShotDraft {
  subjectAction: string;
  environment: string;
  cameraId: string;
  lensId: string;
  lightingId: string;
  pacingId: string;
  gradeId: string;
  aspectRatio: string;
  audioCue: string;
  negativePrompt: string;
}

export interface LintWarning {
  severity: 'tip' | 'warning';
  message: string;
}

export interface FormattedPromptResult {
  modelId: VideoModelId;
  prompt: string;
  negativePrompt: string | null;
  aspectRatio: string;
  wordCount: number;
  warnings: LintWarning[];
}

function findSnippet(list: Array<{ id: string; snippet: string }>, id: string): string {
  return list.find((item) => item.id === id)?.snippet || '';
}

/**
 * Formats a ShotDraft into a model-tailored prompt ready to paste directly
 * into the selected AI video generator.
 */
export function buildPromptForModel(
  draft: ShotDraft,
  modelId: VideoModelId
): FormattedPromptResult {
  const model = MODEL_BY_ID[modelId];
  const camera = findSnippet(CAMERA_MOVEMENTS, draft.cameraId);
  const lens = findSnippet(LENS_FRAMINGS, draft.lensId);
  const lighting = findSnippet(LIGHTING_MOODS, draft.lightingId);
  const pacing = findSnippet(MOTION_PACINGS, draft.pacingId);
  const grade = findSnippet(COLOR_GRADES, draft.gradeId);

  const subject = draft.subjectAction.trim();
  const env = draft.environment.trim();
  const audio = draft.audioCue.trim();

  let prompt = '';

  if (!subject) {
    prompt = '';
  } else if (model.promptStyle === 'cinematic_narrative_audio') {
    // Veo 3 style: crisp cinematic direction + explicit native audio/dialogue block
    const parts: string[] = [];
    if (camera || lens) {
      parts.push(
        `A ${[camera, lens].filter(Boolean).join(', ')}.`
      );
    }
    parts.push(subject.endsWith('.') ? subject : `${subject}.`);
    if (env) {
      parts.push(`Setting: ${env}.`);
    }
    const visualFinish = [lighting, pacing, grade].filter(Boolean).join('; ');
    if (visualFinish) {
      parts.push(`Visual style: ${visualFinish}.`);
    }
    if (audio) {
      parts.push(`Audio: ${audio}.`);
    }
    prompt = parts.join(' ');
  } else if (model.promptStyle === 'natural_prose') {
    // Sora / Luma style: seamless flowing present-tense cinema prose
    const sentences: string[] = [];
    const opener = [camera, lens].filter(Boolean).join(', ');
    if (opener) {
      sentences.push(`Captured with a ${opener}, ${subject.charAt(0).toLowerCase()}${subject.slice(1)}`);
    } else {
      sentences.push(subject);
    }
    if (env) {
      sentences.push(`The scene unfolds in ${env.charAt(0).toLowerCase()}${env.slice(1)}.`);
    }
    const atmosphere = [lighting, pacing, grade].filter(Boolean).join(', ');
    if (atmosphere) {
      sentences.push(`Illuminated by ${atmosphere}.`);
    }
    if (model.supportsAudio && audio) {
      sentences.push(`The soundscape includes ${audio}.`);
    }
    prompt = sentences.map((s) => (s.endsWith('.') ? s : `${s}.`)).join(' ');
  } else if (model.promptStyle === 'structured_director') {
    // Runway Gen-4 / Hailuo style: Camera -> Subject -> Environment -> Lighting/Grade
    const lines: string[] = [];
    if (camera || lens) {
      lines.push(`Camera: ${[camera, lens].filter(Boolean).join(', ')}.`);
    }
    lines.push(`Action: ${subject.endsWith('.') ? subject : `${subject}.`}`);
    if (env) {
      lines.push(`Environment: ${env.endsWith('.') ? env : `${env}.`}`);
    }
    const look = [lighting, pacing, grade].filter(Boolean).join(', ');
    if (look) {
      lines.push(`Look: ${look}.`);
    }
    if (model.supportsAudio && audio) {
      lines.push(`Audio: ${audio}.`);
    }
    prompt = lines.join('\n');
  } else {
    // Kling 2.0 / Pika style: high-clarity kinetic segments
    const segments = [
      subject.replace(/\.$/, ''),
      env ? `in ${env.replace(/\.$/, '')}` : '',
      camera,
      lens,
      lighting,
      pacing,
      grade,
      model.supportsAudio && audio ? `Sound: ${audio}` : ''
    ].filter(Boolean);
    prompt = segments.join('. ') + '.';
  }

  const effectiveNegative = model.supportsNegativePrompt
    ? draft.negativePrompt.trim() || model.defaultNegative
    : null;

  const warnings = lintPrompt(draft, modelId, prompt);
  const wordCount = prompt ? prompt.split(/\s+/).filter(Boolean).length : 0;

  return {
    modelId,
    prompt,
    negativePrompt: effectiveNegative,
    aspectRatio: draft.aspectRatio || model.aspectRatios[0],
    wordCount,
    warnings
  };
}

/**
 * Flags common AI video prompt mistakes before the user wastes generation credits.
 */
export function lintPrompt(
  draft: ShotDraft,
  modelId: VideoModelId,
  compiledPrompt: string
): LintWarning[] {
  const model = MODEL_BY_ID[modelId];
  const warnings: LintWarning[] = [];

  if (!draft.subjectAction.trim()) {
    return warnings;
  }

  if (draft.subjectAction.trim().split(/\s+/).length < 6) {
    warnings.push({
      severity: 'tip',
      message:
        'Your subject/action is very short — add one concrete physical motion (e.g., turning, pouring, sprinting) or click "Expand Rough Idea".'
    });
  }

  if (!draft.cameraId) {
    warnings.push({
      severity: 'tip',
      message: 'No camera movement selected — picking a move like Slow Dolly-In prevents static slideshow output.'
    });
  }

  if (/\b(text|logo|sign saying|words|caption|title card)\b/i.test(draft.subjectAction)) {
    warnings.push({
      severity: 'warning',
      message:
        'On-screen text/logos often warp in AI video generators. Keep text minimal or add it later in a video editor.'
    });
  }

  const wordCount = compiledPrompt.split(/\s+/).filter(Boolean).length;
  if (wordCount > 115) {
    warnings.push({
      severity: 'warning',
      message: `Prompt is ${wordCount} words — very long prompts can cause ${model.name} to drop details. Aim for 45–95 words focused on one shot.`
    });
  }

  if (draft.audioCue.trim() && !model.supportsAudio) {
    warnings.push({
      severity: 'tip',
      message: `${model.name} does not natively generate synchronized audio — your audio cue was omitted from the formatted prompt. Switch to Veo 3, Kling 2.0, or Pika 2.2 to include it.`
    });
  }

  if (model.supportsAudio && !draft.audioCue.trim()) {
    warnings.push({
      severity: 'tip',
      message: `${model.name} supports native audio — add an ambient foley or dialogue cue to take full advantage of it.`
    });
  }

  return warnings;
}

/**
 * Expands a short rough idea (e.g., "a cat skateboarding in Tokyo") into a vivid,
 * cinematic single-shot description with motion, texture, and atmosphere.
 */
export function expandRoughIdea(rawIdea: string): {
  subjectAction: string;
  environment: string;
  audioCue: string;
} {
  const clean = rawIdea.trim().replace(/\.+$/, '');
  if (!clean) {
    return {
      subjectAction: '',
      environment: '',
      audioCue: ''
    };
  }

  const lower = clean.toLowerCase();
  const isProduct = /\b(coffee|espresso|watch|bottle|perfume|shoe|sneaker|phone|car|burger|ramen|drink)\b/.test(lower);
  const isNature = /\b(mountain|ocean|forest|waterfall|aurora|desert|wolf|eagle|rain|storm)\b/.test(lower);

  if (isProduct) {
    return {
      subjectAction: `${clean}, captured in crisp physical detail as light sweeps cleanly across reflective surfaces and subtle micro-motion brings the product to life.`,
      environment: 'Minimalist dark commercial studio tabletop with soft atmospheric haze and clean depth separation',
      audioCue: 'Crisp tactile foley sound effects matching the product motion, clean studio ambience'
    };
  }

  if (isNature) {
    return {
      subjectAction: `${clean}, unfolding with organic natural motion as wind, light, and atmospheric particles shift across the frame.`,
      environment: 'Expansive untouched wilderness landscape with layered depth and natural atmospheric mist',
      audioCue: 'Immersive natural ambience with wind texture and distant environmental soundscape'
    };
  }

  return {
    subjectAction: `${clean}, moving smoothly through the frame with realistic physical weight, expressive details, and clear foreground-to-background depth.`,
    environment: 'Richly textured, atmospheric setting with natural depth, practical light sources, and subtle ambient movement in the background',
    audioCue: 'Realistic environmental foley and subtle ambient room tone matching the on-screen motion'
  };
}
