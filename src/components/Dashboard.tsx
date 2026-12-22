import React from 'react';
import { ArrowRight, Bookmark, Film, Image as ImageIcon, Sparkles, WandSparkles } from 'lucide-react';
import { VIDEO_MODELS, type VideoModelId } from '../data/models';
import { IMAGE_MODELS, type ImageModelId } from '../data/imageModels';

export type CreationType = 'video' | 'image';
interface DashboardProps {
  creationType: CreationType;
  onChangeCreationType: (type: CreationType) => void;
  selectedModel: VideoModelId;
  onSelectModel: (id: VideoModelId) => void;
  selectedImageModel: ImageModelId;
  onSelectImageModel: (id: ImageModelId) => void;
  onOpenBuilder: () => void;
  onOpenImageBuilder: () => void;
  onOpenGallery: () => void;
  onOpenImageGallery: () => void;
  onOpenStoryboard: () => void;
  onOpenVault: () => void;
}

export const Dashboard: React.FC<DashboardProps> = (props) => {
  const isImage = props.creationType === 'image';
  const models = isImage ? IMAGE_MODELS : VIDEO_MODELS;
  const selectedId = isImage ? props.selectedImageModel : props.selectedModel;
  const chooseModel = (id: string) => isImage
    ? props.onSelectImageModel(id as ImageModelId)
    : props.onSelectModel(id as VideoModelId);

  return (
    <section className="launchpad">
      <div className="launchpad-intro">
        <span className="launchpad-eyebrow"><Sparkles size={14} /> ALMARIO STUDIO</span>
        <h1>What are we creating today?</h1>
        <p>Choose your format, pick your model, and let's build.</p>
      </div>
      <section className="launchpad-section" aria-labelledby="format-heading">
        <div className="launchpad-section-heading">
          <span className="launchpad-step">01</span>
          <div><h2 id="format-heading">What are you creating?</h2><p>Start with an image or a video prompt.</p></div>
        </div>
        <div className="launchpad-format-switch" role="group" aria-label="Creation type">
          <button type="button" className={`launchpad-format ${!isImage ? 'active' : ''}`}
            onClick={() => props.onChangeCreationType('video')} aria-pressed={!isImage}>
            <Film size={17} /> Video prompt
          </button>
          <button type="button" className={`launchpad-format ${isImage ? 'active' : ''}`}
            onClick={() => props.onChangeCreationType('image')} aria-pressed={isImage}>
            <ImageIcon size={17} /> Image prompt
          </button>
        </div>
      </section>
      <section className="launchpad-section" aria-labelledby="model-heading">
        <div className="launchpad-section-heading">
          <span className="launchpad-step">02</span>
          <div><h2 id="model-heading">Choose your AI model</h2><p>{isImage ? 'Image models' : 'Video models'} — choose where you plan to generate.</p></div>
        </div>
        <div className="launchpad-models">
          {models.map((model) => {
            const active = selectedId === model.id;
            return <button type="button" key={model.id}
              className={'launchpad-model' + (active ? ' active' : '')}
              onClick={() => chooseModel(model.id)} aria-pressed={active}>
              <span className="launchpad-model-dot" style={{ background: model.accentColor }} />
              <span>{model.name}</span>
              {active && <span className="launchpad-model-check">Selected</span>}
            </button>;
          })}
        </div>
      </section>
      <section className="launchpad-section" aria-labelledby="task-heading">
        <div className="launchpad-section-heading">
          <span className="launchpad-step">03</span>
          <div><h2 id="task-heading">Ready to create?</h2><p>Your selected model will be ready in the builder.</p></div>
        </div>
        <div className="launchpad-actions">
          {isImage ? (
            <>
              <button type="button" className="launchpad-action launchpad-action-primary" onClick={props.onOpenImageBuilder}>
                <span className="launchpad-action-icon"><ImageIcon size={21} /></span>
                <span className="launchpad-action-copy"><strong>Create an image prompt</strong><small>Build a detailed visual prompt for your image generator.</small></span>
                <ArrowRight className="launchpad-action-arrow" size={19} />
              </button>
              <button type="button" className="launchpad-action" onClick={props.onOpenImageGallery}>
                <span className="launchpad-action-icon"><Sparkles size={21} /></span>
                <span className="launchpad-action-copy"><strong>Explore image ideas</strong><small>Browse examples and load a creative starting point.</small></span>
                <ArrowRight className="launchpad-action-arrow" size={19} />
              </button>
            </>
          ) : (
            <>
              <button type="button" className="launchpad-action launchpad-action-primary" onClick={props.onOpenBuilder}>
                <span className="launchpad-action-icon"><WandSparkles size={21} /></span>
                <span className="launchpad-action-copy"><strong>Create a video prompt</strong><small>Turn your idea into a detailed, model-ready prompt.</small></span>
                <ArrowRight className="launchpad-action-arrow" size={19} />
              </button>
              <button type="button" className="launchpad-action" onClick={props.onOpenStoryboard}>
                <span className="launchpad-action-icon"><Film size={21} /></span>
                <span className="launchpad-action-copy"><strong>Build a storyboard</strong><small>Plan multiple scenes and generate prompts for each shot.</small></span>
                <ArrowRight className="launchpad-action-arrow" size={19} />
              </button>
              <button type="button" className="launchpad-action" onClick={props.onOpenGallery}>
                <span className="launchpad-action-icon"><Film size={21} /></span>
                <span className="launchpad-action-copy"><strong>Explore shot ideas</strong><small>Pick a cinematic starting point and make it yours.</small></span>
                <ArrowRight className="launchpad-action-arrow" size={19} />
              </button>
            </>
          )}
          <button type="button" className="launchpad-action" onClick={props.onOpenVault}>
            <span className="launchpad-action-icon"><Bookmark size={21} /></span>
            <span className="launchpad-action-copy"><strong>Continue a saved prompt</strong><small>Open your saved image and video prompts.</small></span>
            <ArrowRight className="launchpad-action-arrow" size={19} />
          </button>
        </div>
      </section>
      <p className="launchpad-footer">Simple tools. Better prompts. Your creative flow.</p>
    </section>
  );
};
