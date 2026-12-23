import React, { useState } from 'react';
import { Check, Copy, Play, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import {
  SAMPLE_CATEGORIES,
  SAMPLE_SHOTS,
  type SampleCategory,
  type SampleShot
} from '../data/samples';
import { MODEL_BY_ID, type VideoModelId } from '../data/models';
import { buildPromptForModel } from '../data/promptEngine';
import { copyTextToClipboard } from '../utils/clipboard';
import { SampleMotionPreview } from './SampleMotionPreview';

interface SampleGalleryProps {
  selectedModel: VideoModelId;
  onRemixSample: (sample: SampleShot) => void;
}

export const SampleGallery: React.FC<SampleGalleryProps> = ({
  selectedModel,
  onRemixSample
}) => {
  const [category, setCategory] = useState<SampleCategory>('All');
  const [search, setSearch] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyError, setCopyError] = useState('');

  const filtered = SAMPLE_SHOTS.filter((s) => {
    const matchesCat = category === 'All' || s.category === category;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.subjectAction.toLowerCase().includes(q) ||
      s.tags.some((t) => t.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  const handleQuickCopy = async (sample: SampleShot) => {
    const formatted = buildPromptForModel(
      {
        subjectAction: sample.subjectAction,
        environment: sample.environment,
        cameraId: sample.cameraId,
        lensId: sample.lensId,
        lightingId: sample.lightingId,
        pacingId: sample.pacingId,
        gradeId: sample.gradeId,
        aspectRatio: sample.aspectRatio,
        audioCue: sample.audioCue,
        negativePrompt: sample.negativePrompt
      },
      selectedModel
    );
    const success = await copyTextToClipboard(formatted.prompt);
    if (!success) {
      setCopyError('Clipboard access was blocked. Open the shot and copy the prompt text manually.');
      return;
    }
    setCopyError('');
    setCopiedId(sample.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section aria-label="Sample Video Reel Gallery">
      <div className="flex-between" style={{ marginBottom: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', marginBottom: '0.2rem' }}>
            Sample Shot Reel Gallery
          </h2>
          <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
            Click any sample shot to load its full camera, lighting &amp; audio breakdown into the Studio — or copy it formatted for{' '}
            <strong style={{ color: 'var(--amber-bright)' }}>
              {MODEL_BY_ID[selectedModel].name}
            </strong>
            .
          </p>
        </div>

        <div style={{ position: 'relative', minWidth: '240px' }}>
          <Search
            size={14}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="search"
            className="studio-input"
            style={{ paddingLeft: '2.1rem' }}
            placeholder="Search shots, styles, tags…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search sample shots"
          />
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="chip-group" style={{ marginBottom: '1.15rem' }}>
        {SAMPLE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`chip ${category === cat ? 'selected' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {copyError && <p className="copy-feedback-error" role="status" aria-live="polite" style={{ marginBottom: '0.9rem' }}>{copyError}</p>}

      <div className="sample-grid">
        {filtered.map((sample) => {
          const recModel = MODEL_BY_ID[sample.recommendedModel];
          const isHovered = hoveredId === sample.id;
          return (
            <article
              key={sample.id}
              className="sample-card"
              onMouseEnter={() => setHoveredId(sample.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <div
                className="sample-preview-wrap"
                onClick={() => onRemixSample(sample)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onRemixSample(sample);
                  }
                }}
                aria-label={`Remix ${sample.title} in Studio`}
              >
                <SampleMotionPreview
                  styleType={sample.motionPreview}
                  palette={sample.palette}
                  active={true}
                />
                <div className="sample-preview-overlay">
                  <div className="flex-between">
                    <span className="pill pill-amber">{sample.category}</span>
                    <span className="pill">
                      {sample.aspectRatio} · {sample.duration}
                    </span>
                  </div>
                  <div className="flex-between">
                    <strong className="font-display" style={{ fontSize: '1.02rem' }}>
                      {sample.title}
                    </strong>
                    <span
                      className="pill"
                      style={{
                        background: isHovered ? 'var(--amber)' : 'rgba(9,9,11,0.75)',
                        color: isHovered ? '#09090b' : 'var(--text-primary)',
                        borderColor: 'var(--border-amber)'
                      }}
                    >
                      <Play size={10} /> Remix
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ padding: '0.95rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <p className="muted" style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.5 }}>
                  {sample.subjectAction.slice(0, 145)}
                  {sample.subjectAction.length > 145 ? '…' : ''}
                </p>

                <div className="flex-row" style={{ gap: '0.35rem' }}>
                  <span className="pill">
                    <Sparkles size={10} /> Best on {recModel.name}
                  </span>
                  {sample.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="pill">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex-between" style={{ marginTop: 'auto', paddingTop: '0.35rem' }}>
                  <button
                    type="button"
                    className="btn btn-amber btn-sm"
                    onClick={() => onRemixSample(sample)}
                  >
                    <SlidersHorizontal size={13} /> Open &amp; Remix
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => void handleQuickCopy(sample)}
                  >
                    {copiedId === sample.id ? <Check size={13} /> : <Copy size={13} />}
                    {copiedId === sample.id
                      ? 'Copied!'
                      : `Copy for ${MODEL_BY_ID[selectedModel].name}`}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
