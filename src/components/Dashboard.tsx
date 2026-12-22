import React from 'react';
import { ArrowRight, Bookmark, Film, Sparkles, WandSparkles } from 'lucide-react';
import { VIDEO_MODELS, type VideoModelId } from '../data/models';

interface DashboardProps {
  selectedModel: VideoModelId;
  onSelectModel: (id: VideoModelId) => void;
  onOpenBuilder: () => void;
  onOpenGallery: () => void;
  onOpenVault: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  selectedModel, onSelectModel, onOpenBuilder, onOpenGallery, onOpenVault
}) => (
  <section className="launchpad">
    <div className="launchpad-intro">
      <span className="launchpad-eyebrow"><Sparkles size={14} /> ALMARIO STUDIO</span>
      <h1>What are we creating today?</h1>
      <p>Choose your model, pick a starting point, and let's build.</p>
    </div>
    <section className="launchpad-section" aria-labelledby="model-heading">
      <div className="launchpad-section-heading">
        <span className="launchpad-step">01</span>
        <div><h2 id="model-heading">Choose your AI model</h2><p>Select the model you plan to use.</p></div>
      </div>
      <div className="launchpad-models">
        {VIDEO_MODELS.map((model) => {
          const active = selectedModel === model.id;
          return <button type="button" key={model.id}
            className={'launchpad-model' + (active ? ' active' : '')}
            onClick={() => onSelectModel(model.id)} aria-pressed={active}>
            <span className="launchpad-model-dot" style={{ background: model.accentColor }} />
            <span>{model.name}</span>
            {active && <span className="launchpad-model-check">Selected</span>}
          </button>;
        })}
      </div>
    </section>
    <section className="launchpad-section" aria-labelledby="task-heading">
      <div className="launchpad-section-heading">
        <span className="launchpad-step">02</span>
        <div><h2 id="task-heading">What do you want to do?</h2><p>Your selected model will be ready in the next step.</p></div>
      </div>
      <div className="launchpad-actions">
        <button type="button" className="launchpad-action launchpad-action-primary" onClick={onOpenBuilder}>
          <span className="launchpad-action-icon"><WandSparkles size={21} /></span>
          <span className="launchpad-action-copy"><strong>Create a video prompt</strong><small>Turn your idea into a detailed, model-ready prompt.</small></span>
          <ArrowRight className="launchpad-action-arrow" size={19} />
        </button>
        <button type="button" className="launchpad-action" onClick={onOpenGallery}>
          <span className="launchpad-action-icon"><Film size={21} /></span>
          <span className="launchpad-action-copy"><strong>Explore shot ideas</strong><small>Pick a cinematic starting point and make it yours.</small></span>
          <ArrowRight className="launchpad-action-arrow" size={19} />
        </button>
        <button type="button" className="launchpad-action" onClick={onOpenVault}>
          <span className="launchpad-action-icon"><Bookmark size={21} /></span>
          <span className="launchpad-action-copy"><strong>Continue a saved prompt</strong><small>Open your saved work and keep refining it.</small></span>
          <ArrowRight className="launchpad-action-arrow" size={19} />
        </button>
      </div>
    </section>
    <p className="launchpad-footer">Simple tools. Better prompts. Your creative flow.</p>
  </section>
);
