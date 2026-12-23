import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { VIDEO_MODELS, MODEL_BY_ID, type VideoModelId } from '../data/models';
import { IMAGE_MODELS, IMAGE_MODEL_BY_ID, type ImageModelId } from '../data/imageModels';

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
  const [formatPicked, setFormatPicked] = useState(false);
  const [modelPicked, setModelPicked] = useState(false);

  const isImage = props.creationType === 'image';
  const models = isImage ? IMAGE_MODELS : VIDEO_MODELS;
  const selectedId = isImage ? props.selectedImageModel : props.selectedModel;
  const selectedModelName = isImage
    ? IMAGE_MODEL_BY_ID[props.selectedImageModel].name
    : MODEL_BY_ID[props.selectedModel].name;

  const chooseFormat = (type: CreationType) => {
    if (formatPicked && type !== props.creationType) {
      setModelPicked(false);
    }
    props.onChangeCreationType(type);
    setFormatPicked(true);
  };

  const chooseModel = (id: string) => {
    if (isImage) {
      props.onSelectImageModel(id as ImageModelId);
    } else {
      props.onSelectModel(id as VideoModelId);
    }
    setModelPicked(true);
  };

  return (
    <section className={`launchpad ${!formatPicked ? 'launchpad-stage-centered' : ''}`}>
      <div className="launchpad-intro">
        <span className="launchpad-eyebrow">ALMARIO STUDIO</span>
        <h1>What are we creating today?</h1>
        <p>
          {!formatPicked
            ? 'Choose a format to begin.'
            : !modelPicked
              ? 'Select the model you plan to use.'
              : `Configured for ${selectedModelName}.`}
        </p>
      </div>

      <section className="launchpad-section" aria-label="Creation type">
        <div className="launchpad-format-switch" role="group" aria-label="Creation type">
          <button
            type="button"
            className={`launchpad-format ${formatPicked && !isImage ? 'active' : ''}`}
            onClick={() => chooseFormat('video')}
            aria-pressed={formatPicked && !isImage}
          >
            Video prompt
          </button>
          <button
            type="button"
            className={`launchpad-format ${formatPicked && isImage ? 'active' : ''}`}
            onClick={() => chooseFormat('image')}
            aria-pressed={formatPicked && isImage}
          >
            Image prompt
          </button>
        </div>
      </section>

      {formatPicked && (
        <section className="launchpad-section launchpad-reveal" aria-labelledby="model-heading">
          <div className="launchpad-section-heading">
            <h2 id="model-heading">Choose your AI model</h2>
            <p>{isImage ? 'Image models' : 'Video models'} — pick where you plan to generate.</p>
          </div>
          <div className="launchpad-models">
            {models.map((model) => {
              const active = modelPicked && selectedId === model.id;
              return (
                <button
                  type="button"
                  key={model.id}
                  className={`launchpad-model${active ? ' active' : ''}`}
                  onClick={() => chooseModel(model.id)}
                  aria-pressed={active}
                >
                  <span className="launchpad-model-dot" style={{ background: model.accentColor }} />
                  <span>{model.name}</span>
                  {active && <span className="launchpad-model-check">Selected</span>}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {formatPicked && modelPicked && (
        <section className="launchpad-section launchpad-reveal" aria-labelledby="task-heading">
          <div className="launchpad-section-heading">
            <h2 id="task-heading">Ready to create</h2>
            <p>Configured for {selectedModelName}.</p>
          </div>
          <div className="launchpad-actions">
            {isImage ? (
              <>
                <button type="button" className="launchpad-action launchpad-action-primary" onClick={props.onOpenImageBuilder}>
                  <span className="launchpad-action-copy"><strong>Create an image prompt</strong><small>Build a detailed visual prompt for your image generator.</small></span>
                  <ArrowRight className="launchpad-action-arrow" size={19} />
                </button>
                <button type="button" className="launchpad-action" onClick={props.onOpenImageGallery}>
                  <span className="launchpad-action-copy"><strong>Explore image ideas</strong><small>Browse examples and load a creative starting point.</small></span>
                  <ArrowRight className="launchpad-action-arrow" size={19} />
                </button>
              </>
            ) : (
              <>
                <button type="button" className="launchpad-action launchpad-action-primary" onClick={props.onOpenBuilder}>
                  <span className="launchpad-action-copy"><strong>Create a video prompt</strong><small>Turn your idea into a detailed, model-ready prompt.</small></span>
                  <ArrowRight className="launchpad-action-arrow" size={19} />
                </button>
                <button type="button" className="launchpad-action" onClick={props.onOpenStoryboard}>
                  <span className="launchpad-action-copy"><strong>Build a storyboard</strong><small>Plan multiple scenes and generate prompts for each shot.</small></span>
                  <ArrowRight className="launchpad-action-arrow" size={19} />
                </button>
                <button type="button" className="launchpad-action" onClick={props.onOpenGallery}>
                  <span className="launchpad-action-copy"><strong>Explore shot ideas</strong><small>Pick a cinematic starting point and make it yours.</small></span>
                  <ArrowRight className="launchpad-action-arrow" size={19} />
                </button>
              </>
            )}
            <button type="button" className="launchpad-action" onClick={props.onOpenVault}>
              <span className="launchpad-action-copy"><strong>Continue a saved prompt</strong><small>Open your saved image and video prompts.</small></span>
              <ArrowRight className="launchpad-action-arrow" size={19} />
            </button>
          </div>
        </section>
      )}
    </section>
  );
};
