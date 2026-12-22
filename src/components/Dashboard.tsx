import React from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Clapperboard,
  Film,
  Layers3,
  Plus,
  Sparkles,
  WandSparkles
} from 'lucide-react';

interface DashboardProps {
  savedPromptCount: number;
  sampleCount: number;
  modelCount: number;
  onOpenBuilder: () => void;
  onOpenGallery: () => void;
  onOpenVault: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  savedPromptCount,
  sampleCount,
  modelCount,
  onOpenBuilder,
  onOpenGallery,
  onOpenVault
}) => (
  <section className="dashboard">
    <div className="dashboard-hero">
      <div className="dashboard-hero-copy">
        <span className="dashboard-eyebrow"><Sparkles size={13} /> CREATIVE WORKSPACE</span>
        <h1>Turn your ideas into <span>cinematic scenes.</span></h1>
        <p>
          Build precise AI video prompts, explore visual directions, and keep
          your creative work organized in one place.
        </p>
        <div className="dashboard-actions">
          <button className="btn btn-amber" type="button" onClick={onOpenBuilder}>
            <Plus size={16} /> Create a prompt
          </button>
          <button className="btn" type="button" onClick={onOpenGallery}>
            Explore sample shots <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
      <div className="dashboard-hero-art" aria-hidden="true">
        <div className="dashboard-orbit dashboard-orbit-one" />
        <div className="dashboard-orbit dashboard-orbit-two" />
        <div className="dashboard-art-core"><Clapperboard size={42} /></div>
        <span className="dashboard-art-tag">IDEA / FRAME / MOTION</span>
      </div>
    </div>

    <div className="dashboard-section-heading">
      <div>
        <h2>Your workspace</h2>
        <p className="muted">A quick look at the tools available right now.</p>
      </div>
    </div>

    <div className="dashboard-stats">
      <div className="dashboard-stat">
        <span className="dashboard-stat-icon"><Layers3 size={17} /></span>
        <strong>{modelCount}</strong>
        <span>Video models</span>
      </div>
      <div className="dashboard-stat">
        <span className="dashboard-stat-icon"><Film size={17} /></span>
        <strong>{sampleCount}</strong>
        <span>Sample shots</span>
      </div>
      <button className="dashboard-stat dashboard-stat-button" type="button" onClick={onOpenVault}>
        <span className="dashboard-stat-icon"><Bookmark size={17} /></span>
        <strong>{savedPromptCount}</strong>
        <span>Saved prompts <ArrowUpRight size={12} /></span>
      </button>
    </div>

    <div className="dashboard-section-heading">
      <div>
        <h2>Creative tools</h2>
        <p className="muted">Start with a focused workflow. More tools will be added as the studio grows.</p>
      </div>
    </div>

    <div className="dashboard-tools">
      <button className="dashboard-tool-card dashboard-tool-primary" type="button" onClick={onOpenBuilder}>
        <span className="dashboard-tool-icon"><WandSparkles size={20} /></span>
        <span className="dashboard-tool-kicker">PROMPT WORKSHOP</span>
        <strong>AI Video Prompt Builder</strong>
        <span>Shape camera, lighting, movement, audio, and model-specific prompt structure.</span>
        <span className="dashboard-tool-link">Open builder <ArrowUpRight size={14} /></span>
      </button>
      <button className="dashboard-tool-card" type="button" onClick={onOpenGallery}>
        <span className="dashboard-tool-icon"><Film size={20} /></span>
        <span className="dashboard-tool-kicker">VISUAL INSPIRATION</span>
        <strong>Sample Shot Gallery</strong>
        <span>Browse cinematic starting points and remix a shot into your own prompt.</span>
        <span className="dashboard-tool-link">Browse gallery <ArrowUpRight size={14} /></span>
      </button>
      <button className="dashboard-tool-card" type="button" onClick={onOpenVault}>
        <span className="dashboard-tool-icon"><Bookmark size={20} /></span>
        <span className="dashboard-tool-kicker">YOUR LIBRARY</span>
        <strong>Prompt Vault</strong>
        <span>Return to prompts saved in this browser and continue refining your ideas.</span>
        <span className="dashboard-tool-link">Open vault <ArrowUpRight size={14} /></span>
      </button>
    </div>
  </section>
);
