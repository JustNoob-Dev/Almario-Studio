import {
  CAMERA_MOVEMENTS,
  COLOR_GRADES,
  LENS_FRAMINGS,
  LIGHTING_MOODS,
  MOTION_PACINGS
} from './builderOptions';
import { MODEL_BY_ID, VIDEO_MODELS, type VideoModelId } from './models';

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

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

function stripTrailingPunctuation(value: string): string {
  return normalizeText(value).replace(/[.]+$/g, '');
}

function ensureSentence(value: string): string {
  const clean = normalizeText(value);
  if (!clean) return '';
  if (/[.!?]["'”’)]*$/.test(clean)) return clean;
  return `${clean}.`;
}

function smartLowerFirst(value: string): string {
  const clean = normalizeText(value);
  if (!clean) return '';
  if (clean.length === 1) return clean;
  // Preserve acronyms (e.g., NASA, FPV, LED) and capitalized "I "
  if (/^[A-Z]{2,}\b/.test(clean) || /^I(\s|'|$)/.test(clean)) return clean;
  return `${clean.charAt(0).toLowerCase()}${clean.slice(1)}`;
}

function withArticle(phrase: string): string {
  const clean = normalizeText(phrase);
  if (!clean) return '';
  return /^[aeiou]/i.test(clean) ? `an ${clean}` : `a ${clean}`;
}

function formatVisualLookSentence(lighting: string, pacing: string, grade: string): string {
  const clauses: string[] = [];
  if (lighting) clauses.push(`Lighting features ${lighting}`);
  if (pacing) clauses.push(`Motion runs in ${pacing}`);
  if (grade) clauses.push(`Color is graded with ${grade}`);
  return clauses.length ? ensureSentence(clauses.join('. ')) : '';
}

const AUDIO_MODEL_NAMES = VIDEO_MODELS.filter((m) => m.supportsAudio).map((m) => m.name);

function formatAudioModelList(): string {
  if (AUDIO_MODEL_NAMES.length <= 1) return AUDIO_MODEL_NAMES[0] || '';
  if (AUDIO_MODEL_NAMES.length === 2) return `${AUDIO_MODEL_NAMES[0]} or ${AUDIO_MODEL_NAMES[1]}`;
  return `${AUDIO_MODEL_NAMES.slice(0, -1).join(', ')}, or ${AUDIO_MODEL_NAMES[AUDIO_MODEL_NAMES.length - 1]}`;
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

  const subject = normalizeText(draft.subjectAction);
  const env = stripTrailingPunctuation(draft.environment);
  const audio = stripTrailingPunctuation(draft.audioCue);

  let prompt = '';

  if (!subject) {
    prompt = '';
  } else if (model.promptStyle === 'cinematic_narrative_audio') {
    // Veo 3 style: crisp cinematic direction + explicit native audio/dialogue block
    const parts: string[] = [];
    if (camera && lens) {
      parts.push(ensureSentence(`${camera.charAt(0).toUpperCase()}${camera.slice(1)}, ${lens}`));
    } else if (camera) {
      parts.push(ensureSentence(`${withArticle(camera).charAt(0).toUpperCase()}${withArticle(camera).slice(1)}`));
    } else if (lens) {
      parts.push(ensureSentence(`${lens.charAt(0).toUpperCase()}${lens.slice(1)}`));
    }
    parts.push(ensureSentence(subject));
    if (env) {
      parts.push(ensureSentence(`Setting: ${env}`));
    }
    const visualFinish = [lighting, pacing, grade].filter(Boolean).join('; ');
    if (visualFinish) {
      parts.push(ensureSentence(`Visual style: ${visualFinish}`));
    }
    if (model.supportsAudio && audio) {
      parts.push(ensureSentence(`Audio: ${audio}`));
    }
    prompt = parts.join(' ');
  } else if (model.promptStyle === 'natural_prose') {
    if (modelId === 'luma') {
      // Luma Dream Machine: continuous camera trajectory + atmospheric surfaces
      const sentences: string[] = [];
      const trajectory = [camera, lens].filter(Boolean).join(', ');
      if (trajectory) {
        sentences.push(ensureSentence(`In one smooth continuous move (${trajectory}), ${smartLowerFirst(subject)}`));
      } else {
        sentences.push(ensureSentence(subject));
      }
      if (env) {
        sentences.push(ensureSentence(`Set within ${smartLowerFirst(env)}`));
      }
      const lookSentence = formatVisualLookSentence(lighting, pacing, grade);
      if (lookSentence) {
        sentences.push(lookSentence);
      }
      prompt = sentences.join(' ');
    } else {
      // Sora / Muse Video 2 style: seamless flowing present-tense cinema prose
      const sentences: string[] = [];
      const opener = [camera, lens].filter(Boolean).join(', ');
      if (opener) {
        sentences.push(ensureSentence(`Captured with ${withArticle(opener)}, ${smartLowerFirst(subject)}`));
      } else {
        sentences.push(ensureSentence(subject));
      }
      if (env) {
        sentences.push(ensureSentence(`The scene unfolds in ${smartLowerFirst(env)}`));
      }
      const lookSentence = formatVisualLookSentence(lighting, pacing, grade);
      if (lookSentence) {
        sentences.push(lookSentence);
      }
      if (model.supportsAudio && audio) {
        sentences.push(ensureSentence(`The soundscape includes ${audio}`));
      }
      prompt = sentences.join(' ');
    }
  } else if (model.promptStyle === 'structured_director') {
    // Runway Gen-4 / Hailuo / HappyWan style: Camera -> Action -> Environment -> Look -> Audio
    const lines: string[] = [];
    if (camera || lens) {
      lines.push(ensureSentence(`Camera: ${[camera, lens].filter(Boolean).join(', ')}`));
    }
    lines.push(ensureSentence(`Action: ${subject}`));
    if (env) {
      lines.push(ensureSentence(`Environment: ${env}`));
    }
    const look = [lighting, pacing, grade].filter(Boolean).join(', ');
    if (look) {
      lines.push(ensureSentence(`Look: ${look}`));
    }
    if (model.supportsAudio && audio) {
      lines.push(ensureSentence(`Audio: ${audio}`));
    }
    prompt = lines.join('\n');
  } else if (modelId === 'pika') {
    // Pika 2.2: crisp visual-impact segments with punchy framing and SFX
    const subjectLine = stripTrailingPunctuation(subject);
    const segments = [
      env ? `${subjectLine} — ${smartLowerFirst(env)}` : subjectLine,
      [camera, lens].filter(Boolean).join(', '),
      [lighting, grade].filter(Boolean).join(', '),
      pacing,
      model.supportsAudio && audio ? `SFX: ${audio}` : ''
    ].filter(Boolean);
    prompt = segments.map((segment) => ensureSentence(segment)).join(' ');
  } else {
    // Kling 2.0: high-clarity kinetic motion-physics segments
    const subjectLine = stripTrailingPunctuation(subject);
    const segments = [
      env ? `${subjectLine}, in ${smartLowerFirst(env)}` : subjectLine,
      [camera, lens].filter(Boolean).join(', '),
      lighting,
      pacing,
      grade,
      model.supportsAudio && audio ? `Sound: ${audio}` : ''
    ].filter(Boolean);
    prompt = segments.map((segment) => ensureSentence(segment)).join(' ');
  }

  const effectiveNegative = model.supportsNegativePrompt
    ? normalizeText(draft.negativePrompt) || model.defaultNegative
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
      message: `${model.name} does not natively generate synchronized audio — your audio cue was omitted from the formatted prompt. Switch to ${formatAudioModelList()} to include it.`
    });
  }

  if (model.supportsAudio && !draft.audioCue.trim()) {
    warnings.push({
      severity: 'tip',
      message: `${model.name} supports native audio — add an ambient foley or dialogue cue to take full advantage of it.`
    });
  }

  if (!draft.environment.trim()) {
    warnings.push({
      severity: 'tip',
      message: 'No environment set — adding a specific location, time of day, or surface texture anchors visual consistency.'
    });
  }

  if (draft.aspectRatio && !model.aspectRatios.includes(draft.aspectRatio)) {
    warnings.push({
      severity: 'tip',
      message: `${model.name} typically supports ${model.aspectRatios.join(', ')} — check your aspect ratio before generating.`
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
  const clean = stripTrailingPunctuation(rawIdea);
  if (!clean) {
    return {
      subjectAction: '',
      environment: '',
      audioCue: ''
    };
  }

  const alreadyExpanded = /captured in crisp physical detail|unfolding with organic natural motion|moving smoothly through the frame with realistic physical weight|shot at close range with subtle eye movement|charging through the frame with decisive momentum/i.test(clean);
  if (alreadyExpanded) {
    return {
      subjectAction: ensureSentence(clean),
      environment: '',
      audioCue: ''
    };
  }

  const lower = clean.toLowerCase();
  const isProduct = /\b(coffee|espresso|watch|bottle|perfume|shoe|sneaker|phone|burger|ramen|drink|latte|tea|ceramic)\b/.test(lower);
  const isVehicle = /\b(car|motorcycle|bike|bicycle|train|plane|drone|jet|boat|ship|skateboard|race|drift)\b/.test(lower);
  const isNature = /\b(mountain|ocean|forest|waterfall|aurora|desert|wolf|eagle|rain|storm|river|glacier|canyon|lake|beach)\b/.test(lower);
  const isPortrait = /\b(woman|man|person|chef|dancer|detective|musician|athlete|child|elder|portrait|face|singer)\b/.test(lower);

  if (isProduct) {
    return {
      subjectAction: `${clean}, captured in crisp physical detail as light sweeps cleanly across reflective surfaces and subtle micro-motion brings the product to life.`,
      environment: 'Minimalist dark commercial studio tabletop with soft atmospheric haze and clean depth separation',
      audioCue: 'Crisp tactile foley sound effects matching the product motion, clean studio ambience'
    };
  }

  if (isVehicle) {
    return {
      subjectAction: `${clean}, charging through the frame with decisive momentum, realistic tire or surface contact, drifting spray or dust, and natural motion blur in the background.`,
      environment: 'Textured open road or urban corridor lined with practical light sources and layered foreground parallax',
      audioCue: 'Realistic engine or kinetic movement rumble, wind rush, and sharp surface contact foley'
    };
  }

  if (isNature) {
    return {
      subjectAction: `${clean}, unfolding with organic natural motion as wind, light, and atmospheric particles shift across the frame.`,
      environment: 'Expansive untouched wilderness landscape with layered depth and natural atmospheric mist',
      audioCue: 'Immersive natural ambience with wind texture and distant environmental soundscape'
    };
  }

  if (isPortrait) {
    return {
      subjectAction: `${clean}, shot at close range with subtle eye movement, natural breathing, fabric shift, and restrained human micro-expressions.`,
      environment: 'Grounded, softly lit location with believable practical background details and shallow depth of field',
      audioCue: 'Intimate room tone, subtle breath and clothing rustle, and natural environmental ambience'
    };
  }

  return {
    subjectAction: `${clean}, moving smoothly through the frame with realistic physical weight, expressive details, and clear foreground-to-background depth.`,
    environment: 'Richly textured, atmospheric setting with natural depth, practical light sources, and subtle ambient movement in the background',
    audioCue: 'Realistic environmental foley and subtle ambient room tone matching the on-screen motion'
  };
}
