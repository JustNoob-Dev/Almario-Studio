import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, SlidersHorizontal, Trash2 } from 'lucide-react';
import { VIDEO_MODELS, type VideoModelId } from '../data/models';
import { IMAGE_MODELS, type ImageModelId } from '../data/imageModels';
import type { ShotDraft } from '../data/promptEngine';
import type { ImagePromptDraft } from '../data/imagePromptEngine';
import {
  filterSavedPrompts,
  getSavedPromptModelName,
  parseVaultBackup,
  serializeVaultBackup,
  type VaultKindFilter
} from '../data/vaultStorage';
import { copyTextToClipboard } from '../utils/clipboard';

export type SavedPromptItem =
  | { id: string; kind: 'video'; title: string; modelId: VideoModelId; prompt: string; negativePrompt: string | null; draft: ShotDraft; savedAt: string }
  | { id: string; kind: 'image'; title: string; modelId: ImageModelId; prompt: string; negativePrompt: string | null; imageDraft: ImagePromptDraft; savedAt: string };

interface PromptVaultProps {
  items: SavedPromptItem[];
  onLoadItem: (item: SavedPromptItem) => void;
  onDeleteItem: (id: string) => void;
  onRenameItem: (id: string, title: string) => void;
  onImportItems: (incoming: SavedPromptItem[]) => { added: number; skipped: number };
  storageAvailable: boolean;
}

const imageModelIds = new Set<string>(IMAGE_MODELS.map((m) => m.id));
const videoModelIds = new Set<string>(VIDEO_MODELS.map((m) => m.id));

export const PromptVault: React.FC<PromptVaultProps> = ({
  items,
  onLoadItem,
  onDeleteItem,
  onRenameItem,
  onImportItems,
  storageAvailable
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyErrorId, setCopyErrorId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<VaultKindFilter>('all');
  const [modelId, setModelId] = useState('all');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () => filterSavedPrompts(items, { query, kind, modelId }),
    [items, query, kind, modelId]
  );

  const hasActiveFilter = query.trim() !== '' || kind !== 'all' || modelId !== 'all';

  const handleCopy = async (item: SavedPromptItem) => {
    try {
      if (!(await copyTextToClipboard(item.prompt))) throw new Error('Clipboard unavailable');
      setCopyErrorId(null);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopyErrorId(item.id);
      setCopiedId(null);
    }
  };

  const handleKindChange = (nextKind: VaultKindFilter) => {
    setKind(nextKind);
    if (nextKind === 'image' && modelId !== 'all' && !imageModelIds.has(modelId)) {
      setModelId('all');
    } else if (nextKind === 'video' && modelId !== 'all' && !videoModelIds.has(modelId)) {
      setModelId('all');
    }
  };

  const clearFilters = () => {
    setQuery('');
    setKind('all');
    setModelId('all');
  };

  const handleExport = () => {
    if (items.length === 0) return;
    try {
      const json = serializeVaultBackup(items);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const dateStamp = new Date().toISOString().slice(0, 10);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `almario-vault-${dateStamp}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      setStatus({ tone: 'ok', message: `Exported ${items.length} prompt${items.length === 1 ? '' : 's'}.` });
    } catch {
      setStatus({ tone: 'error', message: 'Export failed in this browser.' });
    }
  };

  const handleImportChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseVaultBackup(text);
      if (parsed.error) {
        setStatus({ tone: 'error', message: parsed.error });
        return;
      }
      const { added, skipped } = onImportItems(parsed.items);
      let message = `Imported ${added} prompt${added === 1 ? '' : 's'}.`;
      if (skipped > 0) message += ` Skipped ${skipped} already in your vault.`;
      if (parsed.rejected > 0) message += ` Ignored ${parsed.rejected} invalid entr${parsed.rejected === 1 ? 'y' : 'ies'}.`;
      setStatus({ tone: 'ok', message });
    } catch {
      setStatus({ tone: 'error', message: 'This file is not valid JSON.' });
    } finally {
      input.value = '';
    }
  };

  const startRename = (item: SavedPromptItem) => {
    setRenamingId(item.id);
    setRenameValue(item.title);
    setDeleteConfirmId(null);
  };

  const commitRename = (id: string) => {
    if (!renameValue.trim()) return;
    onRenameItem(id, renameValue);
    setRenamingId(null);
    setRenameValue('');
  };

  const cancelRename = () => {
    setRenamingId(null);
    setRenameValue('');
  };

  const hiddenFileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept="application/json,.json"
      style={{ display: 'none' }}
      onChange={(e) => void handleImportChange(e)}
    />
  );

  if (items.length === 0) {
    return (
      <section aria-label="Saved Prompt Vault">
        <div className="page-heading" style={{ marginBottom: '1.1rem' }}>
          <div>
            <span className="launchpad-eyebrow">LIBRARY</span>
            <h1>Prompt Vault</h1>
            <p className="muted">Your saved image and video prompts stored in this browser.</p>
          </div>
        </div>
        <div className="panel" style={{ textAlign: 'center', padding: '2.75rem 1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '.4rem' }}>Your Prompt Vault is empty</h2>
          <p className="muted" style={{ margin: '0 0 1rem' }}>
            Save prompts from either builder to keep your image and video ideas handy here.
          </p>
          {hiddenFileInput}
          <button type="button" className="btn btn-sm" onClick={() => fileInputRef.current?.click()}>
            Import backup
          </button>
          {status && (
            <p
              role="status"
              aria-live="polite"
              className={status.tone === 'error' ? 'copy-feedback-error' : 'muted'}
              style={{ margin: '.75rem 0 0', fontSize: '.82rem' }}
            >
              {status.message}
            </p>
          )}
          {!storageAvailable && (
            <p className="muted" style={{ margin: '.6rem 0 0', fontSize: '.8rem' }}>
              Browser storage is unavailable — changes may not persist after reload.
            </p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Saved Prompt Vault">
      <div className="page-heading" style={{ marginBottom: '1rem' }}>
        <div>
          <span className="launchpad-eyebrow">LIBRARY</span>
          <h1>Prompt Vault</h1>
          <p className="muted">
            {hasActiveFilter
              ? `Showing ${filtered.length} of ${items.length} saved prompts`
              : `${items.length} saved ${items.length === 1 ? 'prompt' : 'prompts'} in this browser`}
          </p>
        </div>
        <div className="flex-row" style={{ gap: '.45rem' }}>
          {hiddenFileInput}
          <button type="button" className="btn btn-sm" disabled={items.length === 0} onClick={handleExport}>
            Export backup
          </button>
          <button type="button" className="btn btn-sm" onClick={() => fileInputRef.current?.click()}>
            Import backup
          </button>
        </div>
      </div>

      {!storageAvailable && (
        <p className="muted" style={{ margin: '0 0 .65rem', fontSize: '.82rem' }}>
          Browser storage is unavailable — changes may not persist after reload.
        </p>
      )}

      {status && (
        <p
          role="status"
          aria-live="polite"
          className={status.tone === 'error' ? 'copy-feedback-error' : 'muted'}
          style={{ margin: '0 0 .65rem', fontSize: '.82rem' }}
        >
          {status.message}
        </p>
      )}

      <div className="vault-toolbar">
        <input
          type="search"
          className="studio-input vault-search"
          aria-label="Search saved prompts"
          placeholder="Search titles, prompts, models…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chip-group" role="group" aria-label="Filter by prompt type">
          {(['all', 'image', 'video'] as const).map((option) => (
            <button
              key={option}
              type="button"
              className={`chip ${kind === option ? 'selected' : ''}`}
              aria-pressed={kind === option}
              onClick={() => handleKindChange(option)}
            >
              {option === 'all' ? 'All' : option === 'image' ? 'Image' : 'Video'}
            </button>
          ))}
        </div>
        <select
          className="studio-input vault-model-select"
          aria-label="Filter by model"
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
        >
          <option value="all">All models</option>
          {(kind === 'all' || kind === 'image') &&
            (kind === 'all' ? (
              <optgroup label="Image models">
                {IMAGE_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </optgroup>
            ) : (
              IMAGE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))
            ))}
          {(kind === 'all' || kind === 'video') &&
            (kind === 'all' ? (
              <optgroup label="Video models">
                {VIDEO_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </optgroup>
            ) : (
              VIDEO_MODELS.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))
            ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '2rem 1.25rem' }}>
          <p className="muted" style={{ margin: '0 0 .85rem' }}>No saved prompts match these filters.</p>
          <button type="button" className="btn btn-sm" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.85rem' }}>
          {filtered.map((item) => {
            const modelName = getSavedPromptModelName(item);
            const isRenaming = renamingId === item.id;
            return (
              <article key={item.id} className="panel">
                <div className="flex-between" style={{ marginBottom: '.55rem' }}>
                  <div className="flex-row">
                    {isRenaming ? (
                      <>
                        <input
                          type="text"
                          className="studio-input"
                          style={{ maxWidth: '280px', padding: '.32rem .55rem' }}
                          aria-label={`Rename ${item.title}`}
                          autoFocus
                          maxLength={80}
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              commitRename(item.id);
                            } else if (e.key === 'Escape') {
                              e.preventDefault();
                              cancelRename();
                            }
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-amber"
                          disabled={!renameValue.trim()}
                          onClick={() => commitRename(item.id)}
                        >
                          Save
                        </button>
                        <button type="button" className="btn btn-sm" onClick={cancelRename}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <strong className="font-display" style={{ fontSize: '1.02rem' }}>{item.title}</strong>
                    )}
                    <span className="pill pill-amber">
                      {item.kind === 'image' ? 'Image' : 'Video'}
                    </span>
                    <span className="pill">{modelName}</span>
                    <span className="faint" style={{ fontSize: '.78rem' }}>
                      {new Date(item.savedAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex-row">
                    <button type="button" className="btn btn-amber btn-sm" onClick={() => void handleCopy(item)}>
                      {copiedId === item.id ? <Check size={13} /> : <Copy size={13} />}{' '}
                      {copiedId === item.id ? 'Copied' : copyErrorId === item.id ? 'Copy unavailable' : 'Copy'}
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => onLoadItem(item)}>
                      <SlidersHorizontal size={13} /> Edit in Builder
                    </button>
                    {!isRenaming && (
                      <button type="button" className="btn btn-sm" onClick={() => startRename(item)}>
                        Rename
                      </button>
                    )}
                    {deleteConfirmId === item.id ? (
                      <span className="vault-delete-confirm" role="group" aria-label={`Confirm deletion of ${item.title}`}>
                        <span>Delete this prompt?</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => {
                            onDeleteItem(item.id);
                            setDeleteConfirmId(null);
                          }}
                        >
                          Delete
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => setDeleteConfirmId(null)}>
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setDeleteConfirmId(item.id)}
                        aria-label={`Delete ${item.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
                {copyErrorId === item.id && (
                  <p role="status" aria-live="polite" className="copy-feedback-error">
                    Clipboard access was blocked. Select the prompt text and copy it manually.
                  </p>
                )}
                <div
                  className="font-mono muted"
                  style={{
                    fontSize: '.82rem',
                    whiteSpace: 'pre-wrap',
                    background: 'var(--bg-inset)',
                    padding: '.75rem .9rem',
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
      )}
    </section>
  );
};
