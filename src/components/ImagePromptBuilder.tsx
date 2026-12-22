import React, { useState } from 'react';
import { Bookmark, Check, Copy, Image as ImageIcon, RotateCcw, Sparkles } from 'lucide-react';
import { IMAGE_MODELS, IMAGE_MODEL_BY_ID, type ImageModelId } from '../data/imageModels';
import { buildImagePrompt, type ImagePromptDraft } from '../data/imagePromptEngine';

interface Props {
  selectedModel: ImageModelId;
  onSelectModel: (id: ImageModelId) => void;
  draft: ImagePromptDraft;
  onChangeDraft: (draft: ImagePromptDraft) => void;
  onReset: () => void;
  onSaveToVault: (title: string, prompt: string, negativePrompt: string | null) => void;
}
const STYLES = ['photorealistic', 'cinematic', 'editorial photography', 'anime illustration', '3D render', 'watercolor', 'minimalist graphic', 'surreal'];
const COMPOSITIONS = ['rule-of-thirds', 'centered subject', 'symmetrical', 'wide establishing frame', 'close-up detail', 'overhead flat lay', 'negative space'];
const LIGHTING = ['soft-natural', 'golden hour', 'dramatic studio', 'softbox commercial', 'neon lighting', 'backlit silhouette', 'moody chiaroscuro'];
const RATIOS = ['1:1', '4:5', '3:2', '16:9', '9:16', '2:3'];

export const ImagePromptBuilder: React.FC<Props> = ({ selectedModel, onSelectModel, draft, onChangeDraft, onReset, onSaveToVault }) => {
  const [copied, setCopied] = useState(false);
  const [copiedNegative, setCopiedNegative] = useState(false);
  const [saved, setSaved] = useState(false);
  const model = IMAGE_MODEL_BY_ID[selectedModel];
  const result = buildImagePrompt(draft, selectedModel);
  const update = (patch: Partial<ImagePromptDraft>) => onChangeDraft({ ...draft, ...patch });
  const copy = async (value: string, negative = false) => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    if (negative) { setCopiedNegative(true); window.setTimeout(() => setCopiedNegative(false), 1800); }
    else { setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
  };
  const save = () => {
    if (!result.prompt) return;
    onSaveToVault(draft.subject.trim().slice(0, 48) || 'Untitled Image', result.prompt, result.negativePrompt);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="image-builder">
      <div className="image-builder-heading">
        <div><span className="launchpad-eyebrow"><ImageIcon size={13} /> IMAGE WORKSPACE</span>
          <h1>Create an image prompt</h1><p className="muted">Describe the image. Shape the look. Get a prompt ready for your generator.</p></div>
        <button type="button" className="btn btn-sm" onClick={onReset}><RotateCcw size={13} /> Reset</button>
      </div>
      <div className="image-model-picker panel">
        <div><strong className="font-display">Target image model</strong><p className="faint" style={{margin:'.15rem 0 0',fontSize:'.78rem'}}>Formatting adapts to your selected generator.</p></div>
        <div className="launchpad-models">
          {IMAGE_MODELS.map((item) => <button key={item.id} type="button" className={`launchpad-model ${selectedModel === item.id ? 'active' : ''}`}
            onClick={() => onSelectModel(item.id)} aria-pressed={selectedModel === item.id}>
            <span className="launchpad-model-dot" style={{background:item.accentColor}} />{item.name}
          </button>)}
        </div>
      </div>
      <div className="studio-grid">
        <section className="panel image-fields">
          <div><label className="field-label" htmlFor="image-subject">What should the image show?</label>
            <textarea id="image-subject" className="studio-textarea" rows={4} placeholder="Describe your subject, what is happening, and the important visual details..." value={draft.subject} onChange={(e) => update({subject:e.target.value})} /></div>
          <div><span className="field-label">Visual style</span><div className="chip-group">{STYLES.map((value) => <button type="button" key={value} className={`chip ${draft.visualStyle === value ? 'selected' : ''}`} onClick={() => update({visualStyle:value})}>{value}</button>)}</div></div>
          <div><span className="field-label">Composition</span><div className="chip-group">{COMPOSITIONS.map((value) => <button type="button" key={value} className={`chip ${draft.composition === value ? 'selected' : ''}`} onClick={() => update({composition:value})}>{value.replace(/-/g,' ')}</button>)}</div></div>
          <div><span className="field-label">Lighting</span><div className="chip-group">{LIGHTING.map((value) => <button type="button" key={value} className={`chip ${draft.lighting === value ? 'selected' : ''}`} onClick={() => update({lighting:value})}>{value.replace(/-/g,' ')}</button>)}</div></div>
          <div><label className="field-label" htmlFor="image-palette">Color palette</label><input id="image-palette" className="studio-input" placeholder="e.g. warm cream, forest green, muted gold" value={draft.colorPalette} onChange={(e) => update({colorPalette:e.target.value})} /></div>
          <div><label className="field-label" htmlFor="image-camera">Camera / visual details</label><input id="image-camera" className="studio-input" placeholder="e.g. 85mm portrait lens, shallow depth of field, fine texture" value={draft.cameraDetails} onChange={(e) => update({cameraDetails:e.target.value})} /></div>
          <div><span className="field-label">Aspect ratio</span><div className="chip-group">{RATIOS.map((value) => <button type="button" key={value} className={`chip ${draft.aspectRatio === value ? 'selected' : ''}`} onClick={() => update({aspectRatio:value})}>{value}</button>)}</div></div>
          <div><label className="field-label" htmlFor="image-text">Exact text in image (optional)</label><input id="image-text" className="studio-input" placeholder="Enter exact wording for a poster, label, or graphic" value={draft.textInImage} onChange={(e) => update({textInImage:e.target.value})} /></div>
          {model.supportsNegativePrompt && <div><label className="field-label" htmlFor="image-negative">Negative prompt</label><input id="image-negative" className="studio-input" placeholder={model.defaultNegative} value={draft.negativePrompt} onChange={(e) => update({negativePrompt:e.target.value})} /></div>}
        </section>
        <aside className="sticky-output">
          <div className="panel-highlight">
            <div className="flex-between" style={{marginBottom:'.75rem'}}><div><span className="pill pill-amber"><Sparkles size={11} /> Ready to paste · {model.name}</span><h2 style={{fontSize:'1.15rem',margin:'.45rem 0 0'}}>Formatted Image Prompt</h2></div><span className="pill font-mono">{result.wordCount} words · {result.aspectRatio}</span></div>
            <div className="prompt-output-box">{result.prompt || <span className="faint">Your image prompt will appear here as you build it.</span>}</div>
            <div className="flex-row" style={{marginTop:'.75rem'}}>
              <button type="button" className="btn btn-amber" disabled={!result.prompt} onClick={() => void copy(result.prompt)}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy prompt'}</button>
              <button type="button" className="btn" disabled={!result.prompt} onClick={save}>{saved ? <Check size={14}/> : <Bookmark size={14}/>} {saved ? 'Saved' : 'Save to Vault'}</button>
            </div>
            {result.negativePrompt && <div style={{marginTop:'1rem'}}><div className="flex-between"><span className="field-label" style={{margin:0}}>Negative prompt</span><button type="button" className="btn btn-sm" onClick={() => void copy(result.negativePrompt || '', true)}>{copiedNegative ? <Check size={12}/> : <Copy size={12}/>} {copiedNegative ? 'Copied' : 'Copy'}</button></div><div className="prompt-output-box" style={{minHeight:0,marginTop:'.45rem'}}>{result.negativePrompt}</div></div>}
          </div>
          <div className="panel"><strong className="font-display" style={{fontSize:'.95rem'}}>Model note</strong><p className="muted" style={{fontSize:'.82rem',margin:'.35rem 0 0'}}>{model.tagline}</p></div>
        </aside>
      </div>
    </div>
  );
};
