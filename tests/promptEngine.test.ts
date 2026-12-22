import { describe, expect, it } from 'vitest';
import {
  buildPromptForModel,
  expandRoughIdea,
  type ShotDraft
} from '../src/data/promptEngine';

const sampleDraft: ShotDraft = {
  subjectAction: 'A barista pours steamed milk into dark espresso forming crisp rosetta latte art',
  environment: 'Sunlit specialty coffee bar with warm wood counters',
  cameraId: 'dolly-in',
  lensId: 'macro-100',
  lightingId: 'golden-hour',
  pacingId: 'slowmo-120',
  gradeId: 'kodak-film',
  aspectRatio: '9:16',
  audioCue: 'Gentle espresso steam hiss and ceramic cup clink',
  negativePrompt: ''
};

describe('JmPrompts — Prompt Engine', () => {
  it('formats Veo 3 prompts with native audio cue and default negative prompt', () => {
    const res = buildPromptForModel(sampleDraft, 'veo3');
    expect(res.prompt).toContain('Audio: Gentle espresso steam hiss');
    expect(res.negativePrompt).toContain('watermark');
    expect(res.wordCount).toBeGreaterThan(25);
  });

  it('formats Sora prompts in flowing prose without negative prompt and flags omitted audio', () => {
    const res = buildPromptForModel(sampleDraft, 'sora');
    expect(res.negativePrompt).toBeNull();
    expect(res.prompt).not.toContain('Audio:');
    expect(res.warnings.some((w) => w.message.includes('does not natively generate'))).toBe(true);
  });

  it('formats Runway Gen-4 prompts in structured director blocks', () => {
    const res = buildPromptForModel(sampleDraft, 'runway-gen4');
    expect(res.prompt).toContain('Camera:');
    expect(res.prompt).toContain('Action:');
    expect(res.prompt).toContain('Environment:');
    expect(res.negativePrompt).toBeTruthy();
  });

  it('flags on-screen text/logo warnings in the prompt linter', () => {
    const res = buildPromptForModel(
      { ...sampleDraft, subjectAction: 'A neon sign saying OPEN NOW with a glowing company logo' },
      'kling2'
    );
    expect(res.warnings.some((w) => w.severity === 'warning' && w.message.includes('text/logos'))).toBe(true);
  });

  it('expands a short rough idea into a structured shot description', () => {
    const expanded = expandRoughIdea('espresso pouring in slow motion');
    expect(expanded.subjectAction.length).toBeGreaterThan(40);
    expect(expanded.environment).toContain('studio');
    expect(expanded.audioCue.length).toBeGreaterThan(10);
  });
});


describe('additional video model prompt formats', () => {
  it('formats HappyWan prompts with clear action and setting blocks and native audio', () => {
    const res = buildPromptForModel(sampleDraft, 'happywan');
    expect(res.prompt).toContain('Action:');
    expect(res.prompt).toContain('Environment:');
    expect(res.prompt).toContain('Look:');
    expect(res.prompt).toContain('Audio: Gentle espresso steam hiss');
    expect(res.negativePrompt).toBeNull();
    expect(res.warnings.some((warning) => warning.message.includes('supports native audio'))).toBe(false);
  });

  it('formats Muse Video 2 as natural shot prose and includes audio cues', () => {
    const res = buildPromptForModel(sampleDraft, 'muse-video-2');
    expect(res.prompt).toContain('Captured with a');
    expect(res.prompt).toContain('The soundscape includes Gentle espresso steam hiss');
    expect(res.negativePrompt).toBeNull();
    expect(res.prompt).not.toContain('Audio:');
    expect(res.warnings.some((warning) => warning.message.includes('does not natively generate'))).toBe(false);
  });
});
