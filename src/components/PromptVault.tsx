import React, { useState } from 'react';
import { Check, Copy, Image as ImageIcon, Film, SlidersHorizontal, Trash2 } from 'lucide-react';
import { MODEL_BY_ID, type VideoModelId } from '../data/models';
import { IMAGE_MODEL_BY_ID, type ImageModelId } from '../data/imageModels';
import type { ShotDraft } from '../data/promptEngine';
import type { ImagePromptDraft } from '../data/imagePromptEngine';
import { copyTextToClipboard } from '../utils/clipboard';

export type SavedPromptItem =
  | { id: string; kind: 'video'; title: string; modelId: VideoModelId; prompt: string; negativePrompt: string | null; draft: ShotDraft; savedAt: string }
  | { id: string; kind: 'image'; title: string; modelId: ImageModelId; prompt: string; negativePrompt: string | null; imageDraft: ImagePromptDraft; savedAt: string };

interface PromptVaultProps { items: SavedPromptItem[]; onLoadItem: (item: SavedPromptItem) => void; onDeleteItem: (id: string) => void; }
export const PromptVault: React.FC<PromptVaultProps> = ({ items, onLoadItem, onDeleteItem }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyErrorId, setCopyErrorId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const handleCopy = async (item: SavedPromptItem) => {
    try {
      if (!await copyTextToClipboard(item.prompt)) throw new Error('Clipboard unavailable');
      setCopyErrorId(null);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopyErrorId(item.id);
      setCopiedId(null);
    }
  };
  if (items.length === 0) return (
    <section className="panel" style={{textAlign:'center',padding:'3rem 1.5rem'}}>
      <h2 style={{fontSize:'1.2rem',marginBottom:'.4rem'}}>Your Prompt Vault is Empty</h2>
      <p className="muted" style={{margin:0}}>Save prompts from either builder to keep your image and video ideas handy in this browser.</p>
    </section>
  );
  return <section aria-label="Saved Prompt Vault">
    <h2 style={{fontSize:'1.35rem',marginBottom:'.9rem'}}>Saved Prompt Vault ({items.length})</h2>
    <div style={{display:'flex',flexDirection:'column',gap:'.85rem'}}>
      {items.map((item) => {
        const modelName = item.kind === 'image' ? IMAGE_MODEL_BY_ID[item.modelId].name : MODEL_BY_ID[item.modelId].name;
        return <article key={item.id} className="panel">
          <div className="flex-between" style={{marginBottom:'.55rem'}}>
            <div className="flex-row">
              <strong className="font-display" style={{fontSize:'1.02rem'}}>{item.title}</strong>
              <span className="pill pill-amber">{item.kind === 'image' ? <><ImageIcon size={11}/> Image</> : <><Film size={11}/> Video</>}</span>
              <span className="pill">{modelName}</span>
              <span className="faint" style={{fontSize:'.78rem'}}>{new Date(item.savedAt).toLocaleString()}</span>
            </div>
            <div className="flex-row">
              <button type="button" className="btn btn-amber btn-sm" onClick={() => void handleCopy(item)}>{copiedId === item.id ? <Check size={13}/> : <Copy size={13}/>} {copiedId === item.id ? 'Copied' : copyErrorId === item.id ? 'Copy unavailable' : 'Copy'}</button>
              <button type="button" className="btn btn-sm" onClick={() => onLoadItem(item)}><SlidersHorizontal size={13}/> Edit in Builder</button>
              {deleteConfirmId === item.id ? (
                <span className="vault-delete-confirm" role="group" aria-label={`Confirm deletion of ${item.title}`}>
                  <span>Delete this prompt?</span>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => { onDeleteItem(item.id); setDeleteConfirmId(null); }}>Delete</button>
                  <button type="button" className="btn btn-sm" onClick={() => setDeleteConfirmId(null)}>Cancel</button>
                </span>
              ) : (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDeleteConfirmId(item.id)} aria-label={`Delete ${item.title}`}><Trash2 size={14}/></button>
              )}
            </div>
          </div>
          {copyErrorId === item.id && <p role="status" aria-live="polite" className="copy-feedback-error">Clipboard access was blocked. Select the prompt text and copy it manually.</p>}<div className="font-mono muted" style={{fontSize:'.82rem',whiteSpace:'pre-wrap',background:'var(--bg-inset)',padding:'.75rem .9rem',borderRadius:'8px',border:'1px solid var(--border-subtle)'}}>{item.prompt}</div>
        </article>;
      })}
    </div>
  </section>;
};
