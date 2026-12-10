import React, { useState } from 'react';
import { Check, Copy, SlidersHorizontal, Trash2 } from 'lucide-react';
import { MODEL_BY_ID, type VideoModelId } from '../data/models';
import type { ShotDraft } from '../data/promptEngine';

export interface SavedPromptItem {
  id: string;
  title: string;
  modelId: VideoModelId;
  prompt: string;
  negativePrompt: string | null;
  draft: ShotDraft;
  savedAt: string;
}

interface PromptVaultProps {
  items: SavedPromptItem[];
  onLoadItem: (item: SavedPromptItem) => void;
  onDeleteItem: (id: string) => void;
}

export const PromptVault: React.FC<PromptVaultProps> = ({
  items,
  onLoadItem,
  onDeleteItem
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (item: SavedPromptItem) => {
    await navigator.clipboard.writeText(item.prompt);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (items.length === 0) {
    return (
      <section className="panel" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>Your Prompt Vault is Empty</h2>
        <p className="muted" style={{ margin: 0 }}>
          Save prompts from the Studio Builder to keep your favorite camera &amp; lighting recipes handy in this browser.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Saved Prompt Vault">
      <h2 style={{ fontSize: '1.35rem', marginBottom: '0.9rem' }}>
        Saved Prompt Vault ({items.length})
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {items.map((item) => {
          const model = MODEL_BY_ID[item.modelId];
          return (
            <article key={item.id} className="panel">
              <div className="flex-between" style={{ marginBottom: '0.55rem' }}>
                <div className="flex-row">
                  <strong className="font-display" style={{ fontSize: '1.02rem' }}>
                    {item.title}
                  </strong>
                  <span className="pill pill-amber">{model.name}</span>
                  <span className="faint" style={{ fontSize: '0.78rem' }}>
                    {new Date(item.savedAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex-row">
                  <button
                    type="button"
                    className="btn btn-amber btn-sm"
                    onClick={() => void handleCopy(item)}
                  >
                    {copiedId === item.id ? <Check size={13} /> : <Copy size={13} />}
                    {copiedId === item.id ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onLoadItem(item)}
                  >
                    <SlidersHorizontal size={13} /> Edit in Studio
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div
                className="font-mono muted"
                style={{
                  fontSize: '0.82rem',
                  whiteSpace: 'pre-wrap',
                  background: 'var(--bg-inset)',
                  padding: '0.75rem 0.9rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                {item.prompt}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
