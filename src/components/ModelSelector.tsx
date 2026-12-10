import React from 'react';
import { Volume2, Ban, Clock } from 'lucide-react';
import { VIDEO_MODELS, type VideoModelId } from '../data/models';

interface ModelSelectorProps {
  selectedModel: VideoModelId;
  onSelect: (id: VideoModelId) => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  onSelect
}) => {
  return (
    <section aria-label="AI Video Generator Models">
      <div className="flex-between" style={{ marginBottom: '0.65rem' }}>
        <span className="field-label" style={{ marginBottom: 0 }}>
          1. Pick Target AI Video Generator
        </span>
        <span className="faint" style={{ fontSize: '0.8rem' }}>
          Prompt syntax, audio cues &amp; negative prompts adapt automatically
        </span>
      </div>

      <div className="model-strip">
        {VIDEO_MODELS.map((model) => {
          const isActive = model.id === selectedModel;
          return (
            <button
              key={model.id}
              type="button"
              className={`model-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelect(model.id)}
              aria-pressed={isActive}
            >
              <div className="flex-between" style={{ marginBottom: '0.25rem' }}>
                <strong
                  className="font-display"
                  style={{
                    fontSize: '0.96rem',
                    color: isActive ? 'var(--amber-bright)' : 'var(--text-primary)'
                  }}
                >
                  {model.name}
                </strong>
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: model.accentColor
                  }}
                />
              </div>
              <div className="faint" style={{ fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                {model.vendor}
              </div>
              <div className="flex-row" style={{ gap: '0.3rem' }}>
                <span className="pill">
                  <Clock size={10} /> {model.maxDuration}
                </span>
                {model.supportsAudio && (
                  <span className="pill pill-amber" title="Supports native audio/dialogue">
                    <Volume2 size={10} /> Audio
                  </span>
                )}
                {model.supportsNegativePrompt && (
                  <span className="pill" title="Supports negative prompt">
                    <Ban size={10} /> Neg
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
