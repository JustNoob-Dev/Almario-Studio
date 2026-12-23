import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  Columns,
  Copy,
  Info,
  RotateCcw,
  X
} from 'lucide-react';
import {
  CAMERA_MOVEMENTS,
  COLOR_GRADES,
  LENS_FRAMINGS,
  LIGHTING_MOODS,
  MOTION_PACINGS,
  type ChipOption
} from '../data/builderOptions';
import { MODEL_BY_ID, VIDEO_MODELS, type VideoModelId } from '../data/models';
import {
  buildPromptForModel,
  expandRoughIdea,
  type ShotDraft
} from '../data/promptEngine';
import { copyTextToClipboard } from '../utils/clipboard';

interface ShotBuilderProps {
  selectedModel: VideoModelId;
  draft: ShotDraft;
  activeSampleTitle?: string | null;
  onChangeDraft: (next: ShotDraft) => void;
  onReset: () => void;
  onSaveToVault: (title: string, prompt: string, negativePrompt: string | null) => void;
}

export const ShotBuilder: React.FC<ShotBuilderProps> = ({
  selectedModel,
  draft,
  activeSampleTitle,
  onChangeDraft,
  onReset,
  onSaveToVault
}) => {
  const [copiedMain, setCopiedMain] = useState(false);
  const [copiedNeg, setCopiedNeg] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [copyError, setCopyError] = useState('');
  const [copiedCompareModel, setCopiedCompareModel] = useState<string | null>(null);
  const compareTriggerRef = useRef<HTMLButtonElement>(null);
  const compareDialogRef = useRef<HTMLDivElement>(null);
  const closeDialogRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!compareOpen) return;
    closeDialogRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCompareOpen(false);
        compareTriggerRef.current?.focus();
        return;
      }
      if (event.key === 'Tab') {
        const focusable = compareDialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [compareOpen]);

  const model = MODEL_BY_ID[selectedModel];
  const formatted = buildPromptForModel(draft, selectedModel);
  const ratioOptions = model.aspectRatios.includes(draft.aspectRatio)
    ? model.aspectRatios
    : [draft.aspectRatio, ...model.aspectRatios].filter(Boolean);

  const update = (patch: Partial<ShotDraft>) => onChangeDraft({ ...draft, ...patch });

  const handleExpandIdea = () => {
    const expanded = expandRoughIdea(draft.subjectAction);
    if (!expanded.subjectAction) return;
    onChangeDraft({
      ...draft,
      subjectAction: expanded.subjectAction,
      environment: draft.environment.trim() || expanded.environment,
      audioCue: draft.audioCue.trim() || expanded.audioCue,
      cameraId: draft.cameraId || 'dolly-in',
      lensId: draft.lensId || '35mm-anamorphic',
      lightingId: draft.lightingId || 'golden-hour',
      pacingId: draft.pacingId || 'realtime-24',
      gradeId: draft.gradeId || 'kodak-film'
    });
  };

  const handleCopyPrompt = async () => {
    if (!formatted.prompt) return;
    const success = await copyTextToClipboard(formatted.prompt);
    if (!success) { setCopyError('Clipboard access was blocked. Select the prompt text and copy it manually.'); return; }
    setCopyError('');
    setCopiedMain(true);
    setTimeout(() => setCopiedMain(false), 2000);
  };

  const handleCopyNeg = async () => {
    if (!formatted.negativePrompt) return;
    const success = await copyTextToClipboard(formatted.negativePrompt);
    if (!success) { setCopyError('Clipboard access was blocked. Select the negative prompt and copy it manually.'); return; }
    setCopyError('');
    setCopiedNeg(true);
    setTimeout(() => setCopiedNeg(false), 2000);
  };

  const handleSave = () => {
    if (!formatted.prompt) return;
    const title =
      activeSampleTitle ||
      draft.subjectAction.trim().slice(0, 48) ||
      'Untitled Shot';
    onSaveToVault(title, formatted.prompt, formatted.negativePrompt);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div>
      <div className="studio-grid">
        {/* Left Column: Visual Shot Composer */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div className="flex-between">
            <div>
              <h2 style={{ fontSize: '1.12rem', marginBottom: '0.15rem' }}>
                Shot details
              </h2>
              {activeSampleTitle && (
                <span className="pill pill-amber">Remixing: {activeSampleTitle}</span>
              )}
            </div>
            <button type="button" className="btn btn-sm" onClick={onReset}>
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          {/* Subject & Primary Motion */}
          <div>
            <div className="flex-between" style={{ marginBottom: '0.4rem' }}>
              <label htmlFor="subject-action" className="field-label" style={{ marginBottom: 0 }}>
                Subject &amp; Primary Motion
              </label>
              <button
                type="button"
                className="btn btn-sm"
                disabled={!draft.subjectAction.trim()}
                onClick={handleExpandIdea}
                title="Expand a short 1-line idea into a full cinematic shot"
              >
                Expand Rough Idea
              </button>
            </div>
            <textarea
              id="subject-action"
              className="studio-textarea"
              rows={3}
              placeholder='Type a rough idea like "a barista pouring latte art in slow motion" and click Expand, or describe the exact shot…'
              value={draft.subjectAction}
              onChange={(e) => update({ subjectAction: e.target.value })}
            />
          </div>

          {/* Environment */}
          <div>
            <label htmlFor="environment" className="field-label">
              Environment / Setting
            </label>
            <input
              id="environment"
              type="text"
              className="studio-input"
              placeholder="e.g., Rain-slicked Neo-Tokyo alley at midnight with glowing reflections"
              value={draft.environment}
              onChange={(e) => update({ environment: e.target.value })}
            />
          </div>

          {/* Filmmaker Chip Selectors */}
          <ChipSelector
            label="Camera Movement"
            options={CAMERA_MOVEMENTS}
            selectedId={draft.cameraId}
            onSelect={(id) => update({ cameraId: draft.cameraId === id ? '' : id })}
          />

          <ChipSelector
            label="Lens & Framing"
            options={LENS_FRAMINGS}
            selectedId={draft.lensId}
            onSelect={(id) => update({ lensId: draft.lensId === id ? '' : id })}
          />

          <ChipSelector
            label="Lighting & Atmosphere"
            options={LIGHTING_MOODS}
            selectedId={draft.lightingId}
            onSelect={(id) => update({ lightingId: draft.lightingId === id ? '' : id })}
          />

          <ChipSelector
            label="Motion & Pacing"
            options={MOTION_PACINGS}
            selectedId={draft.pacingId}
            onSelect={(id) => update({ pacingId: draft.pacingId === id ? '' : id })}
          />

          <ChipSelector
            label="Color Grade / Film Stock"
            options={COLOR_GRADES}
            selectedId={draft.gradeId}
            onSelect={(id) => update({ gradeId: draft.gradeId === id ? '' : id })}
          />

          {/* Aspect Ratio */}
          <div>
            <span className="field-label">Aspect Ratio</span>
            <div className="chip-group">
              {ratioOptions.map((ar) => (
                <button
                  key={ar}
                  type="button"
                  className={`chip ${draft.aspectRatio === ar ? 'selected' : ''}`}
                  onClick={() => update({ aspectRatio: ar })}
                >
                  {ar}
                </button>
              ))}
            </div>
          </div>

          {/* Audio / Dialogue Cue */}
          <div>
            <div className="flex-between" style={{ marginBottom: '0.4rem' }}>
              <label htmlFor="audio-cue" className="field-label" style={{ marginBottom: 0 }}>
                Audio / Dialogue / Foley Cue
              </label>
              <span className={`pill ${model.supportsAudio ? 'pill-amber' : ''}`}>
                {model.supportsAudio
                  ? `Included in ${model.name}`
                  : `Omitted on ${model.name} (visual-only)`}
              </span>
            </div>
            <input
              id="audio-cue"
              type="text"
              className="studio-input"
              placeholder='e.g., Soft rain on glass, espresso hiss, or spoken dialogue in quotes'
              value={draft.audioCue}
              onChange={(e) => update({ audioCue: e.target.value })}
            />
          </div>

          {/* Negative Prompt */}
          {model.supportsNegativePrompt && (
            <div>
              <label htmlFor="negative-prompt" className="field-label">
                Negative Prompt ({model.name})
              </label>
              <input
                id="negative-prompt"
                type="text"
                className="studio-input"
                placeholder={model.defaultNegative}
                value={draft.negativePrompt}
                onChange={(e) => update({ negativePrompt: e.target.value })}
              />
            </div>
          )}
        </div>

        {/* Right Column: Sticky Model-Formatted Prompt Output */}
        <aside className="sticky-output" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="panel-highlight">
            <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
              <div>
                <span className="pill pill-amber" style={{ marginBottom: '0.35rem' }}>
                  Ready to Paste · {model.name}
                </span>
                <h2 style={{ fontSize: '1.18rem', marginBottom: 0 }}>
                  Formatted Video Prompt
                </h2>
              </div>
              <span className="pill font-mono">
                {formatted.wordCount} words · {formatted.aspectRatio}
              </span>
            </div>

            <div className="prompt-output-box" aria-live="polite">
              {formatted.prompt || (
                <span className="faint">
                  Enter a subject &amp; action on the left — or click any card in the Sample Reel Gallery — to generate a ready-to-paste prompt for {model.name}.
                </span>
              )}
            </div>

            <div className="flex-row" style={{ marginTop: '0.85rem' }}>
              <button
                type="button"
                className="btn btn-amber"
                disabled={!formatted.prompt}
                onClick={() => void handleCopyPrompt()}
              >
                {copiedMain ? <Check size={15} /> : <Copy size={15} />}
                {copiedMain ? 'Copied Prompt!' : `Copy for ${model.name}`}
              </button>

              <button
                type="button"
                className="btn"
                disabled={!formatted.prompt}
                onClick={handleSave}
              >
                {savedToast ? <Check size={14} /> : <Bookmark size={14} />}
                {savedToast ? 'Saved!' : 'Save'}
              </button>

              <button
                type="button"
                className="btn"
                disabled={!formatted.prompt}
                onClick={() => setCompareOpen(true)}
                ref={compareTriggerRef}
              >
                <Columns size={14} /> Compare Models
              </button>
            </div>

            {copyError && <p className="copy-feedback-error" role="status" aria-live="polite">{copyError}</p>}

            {/* Negative Prompt Output */}
            {formatted.negativePrompt && (
              <div style={{ marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid var(--border-subtle)' }}>
                <div className="flex-between" style={{ marginBottom: '0.4rem' }}>
                  <span className="field-label" style={{ marginBottom: 0 }}>
                    Negative Prompt
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => void handleCopyNeg()}
                  >
                    {copiedNeg ? <Check size={12} /> : <Copy size={12} />}
                    {copiedNeg ? 'Copied' : 'Copy Negative'}
                  </button>
                </div>
                <div
                  className="font-mono muted"
                  style={{
                    fontSize: '0.78rem',
                    background: 'var(--bg-inset)',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  {formatted.negativePrompt}
                </div>
              </div>
            )}
          </div>

          {/* Prompt Linter Feedback */}
          {formatted.warnings.length > 0 && (
            <div className="panel">
              <span className="field-label">Prompt Linter</span>
              {formatted.warnings.map((w, idx) => (
                <div
                  key={idx}
                  className={`lint-box ${w.severity === 'warning' ? 'lint-warning' : 'lint-tip'}`}
                >
                  {w.severity === 'warning' ? (
                    <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <Info size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <span>{w.message}</span>
                </div>
              ))}
            </div>
          )}

          {/* Model Best-Practice Tips */}
          <div className="panel">
            <span className="field-label">{model.name} Best Practices</span>
            <p className="muted" style={{ margin: '0 0 0.6rem', fontSize: '0.84rem' }}>
              {model.tagline}
            </p>
            <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {model.tips.map((tip, idx) => (
                <li key={idx} style={{ marginBottom: '0.35rem' }}>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Compare Across Models Modal */}
      {compareOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Compare prompt across AI video models"
          onClick={() => setCompareOpen(false)}
        >
          <div className="modal-card" ref={compareDialogRef} onClick={(e) => e.stopPropagation()}>
            <div className="flex-between" style={{ marginBottom: '1rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
                Same Shot Formatted Across All Models
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                aria-label="Close model comparison"
                ref={closeDialogRef}
                onClick={() => { setCompareOpen(false); compareTriggerRef.current?.focus(); }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {VIDEO_MODELS.map((m) => {
                const res = buildPromptForModel(draft, m.id);
                return (
                  <div
                    key={m.id}
                    className="panel"
                    style={{ background: 'var(--bg-inset)' }}
                  >
                    <div className="flex-between" style={{ marginBottom: '0.45rem' }}>
                      <strong className="font-display" style={{ color: m.accentColor }}>
                        {m.name} ({m.vendor})
                      </strong>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={async () => {
                          const success = await copyTextToClipboard(res.prompt);
                          setCopiedCompareModel(success ? m.id : null);
                          setCopyError(success ? '' : 'Clipboard access was blocked. Select the prompt text and copy it manually.');
                          if (success) window.setTimeout(() => setCopiedCompareModel((cur) => (cur === m.id ? null : cur)), 2000);
                        }}
                      >
                        {copiedCompareModel === m.id ? <Check size={12} /> : <Copy size={12} />} {copiedCompareModel === m.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.8rem', whiteSpace: 'pre-wrap' }}>
                      {res.prompt}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface ChipSelectorProps {
  label: string;
  options: ChipOption[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const ChipSelector: React.FC<ChipSelectorProps> = ({
  label,
  options,
  selectedId,
  onSelect
}) => (
  <div>
    <span className="field-label">{label}</span>
    <div className="chip-group">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={`chip ${selectedId === opt.id ? 'selected' : ''}`}
          onClick={() => onSelect(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  </div>
);
