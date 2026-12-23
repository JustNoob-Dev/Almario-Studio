import React, { useEffect, useState } from 'react';
import type { VideoModelId } from './data/models';
import type { ImageModelId } from './data/imageModels';
import { SAMPLE_SHOTS, type SampleShot } from './data/samples';
import type { ShotDraft } from './data/promptEngine';
import type { ImagePromptDraft } from './data/imagePromptEngine';
import { mergeVaultItems, parseSavedPrompts, renameSavedPrompt } from './data/vaultStorage';
import { Dashboard, type CreationType } from './components/Dashboard';
import { ModelSelector } from './components/ModelSelector';
import { SampleGallery } from './components/SampleGallery';
import { ShotBuilder } from './components/ShotBuilder';
import { ImagePromptBuilder } from './components/ImagePromptBuilder';
import { ImagePromptGallery } from './components/ImagePromptGallery';
import { StoryboardBuilder } from './components/StoryboardBuilder';
import { PromptVault, type SavedPromptItem } from './components/PromptVault';

type Tab = 'dashboard' | 'gallery' | 'imageGallery' | 'studio' | 'imageStudio' | 'storyboard' | 'vault';
const VAULT_STORAGE_KEY = 'almario_studio_vault_v1';
const LEGACY_VAULT_STORAGE_KEY = 'jmprompts_vault_v1';
const makeId = () => globalThis.crypto?.randomUUID?.() ?? `prompt-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const EMPTY_DRAFT: ShotDraft = {
  subjectAction: '', environment: '', cameraId: 'dolly-in', lensId: '35mm-anamorphic',
  lightingId: 'golden-hour', pacingId: 'realtime-24', gradeId: 'kodak-film',
  aspectRatio: '16:9', audioCue: '', negativePrompt: ''
};
const EMPTY_IMAGE_DRAFT: ImagePromptDraft = {
  subject: '', visualStyle: 'photorealistic', composition: 'rule-of-thirds',
  lighting: 'soft-natural', colorPalette: '', cameraDetails: '', aspectRatio: '1:1',
  textInImage: '', negativePrompt: ''
};
function sampleToDraft(sample: SampleShot): ShotDraft {
  return {
    subjectAction: sample.subjectAction, environment: sample.environment, cameraId: sample.cameraId,
    lensId: sample.lensId, lightingId: sample.lightingId, pacingId: sample.pacingId,
    gradeId: sample.gradeId, aspectRatio: sample.aspectRatio, audioCue: sample.audioCue,
    negativePrompt: sample.negativePrompt
  };
}

export const App: React.FC = () => {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [creationType, setCreationType] = useState<CreationType>('video');
  const [selectedModel, setSelectedModel] = useState<VideoModelId>('veo3');
  const [selectedImageModel, setSelectedImageModel] = useState<ImageModelId>('gpt-image');
  const [draft, setDraft] = useState<ShotDraft>(() => sampleToDraft(SAMPLE_SHOTS[0]));
  const [imageDraft, setImageDraft] = useState<ImagePromptDraft>(EMPTY_IMAGE_DRAFT);
  const [activeSampleTitle, setActiveSampleTitle] = useState<string | null>(SAMPLE_SHOTS[0].title);
  const [vault, setVault] = useState<SavedPromptItem[]>(() => {
    try {
      const raw = localStorage.getItem(VAULT_STORAGE_KEY) ?? localStorage.getItem(LEGACY_VAULT_STORAGE_KEY);
      return parseSavedPrompts(raw);
    } catch { return []; }
  });

  const [vaultStorageOk, setVaultStorageOk] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vault));
      setVaultStorageOk(true);
    } catch {
      setVaultStorageOk(false);
    }
  }, [vault]);

  const handleRemixSample = (sample: SampleShot) => {
    setDraft(sampleToDraft(sample));
    setActiveSampleTitle(sample.title);
    setCreationType('video');
    setTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveVideo = (title: string, prompt: string, negativePrompt: string | null) => {
    const item: SavedPromptItem = {
      id: makeId(), kind: 'video', title, modelId: selectedModel, prompt,
      negativePrompt, draft: { ...draft }, savedAt: new Date().toISOString()
    };
    setVault((prev) => [item, ...prev]);
  };

  const handleSaveImage = (title: string, prompt: string, negativePrompt: string | null) => {
    const item: SavedPromptItem = {
      id: makeId(), kind: 'image', title, modelId: selectedImageModel, prompt,
      negativePrompt, imageDraft: { ...imageDraft }, savedAt: new Date().toISOString()
    };
    setVault((prev) => [item, ...prev]);
  };

  return (
    <div className="studio-shell">
      <header className="studio-header">
        <div className="studio-header-inner">
          <button type="button" className="brand-btn" onClick={() => setTab('dashboard')} aria-label="Almario Studio home">
            <img src="/almario-mark.png" alt="" className="brand-logo" width={36} height={36} />
            <div style={{ textAlign: 'left' }}>
              <div className="font-display" style={{ fontSize: '1.15rem', fontWeight: 700 }}>Almario Studio</div>
              <div className="faint" style={{ fontSize: '0.74rem' }}>Your creative AI workspace</div>
            </div>
          </button>
          <nav className="flex-row" aria-label="Studio views">
            <button type="button" className={`btn btn-ghost btn-sm ${tab === 'gallery' ? 'active' : ''}`} aria-current={tab === 'gallery' ? 'page' : undefined} onClick={() => setTab('gallery')}>
              Sample Gallery
            </button>
            <button type="button" className={`btn btn-ghost btn-sm ${tab === 'imageGallery' ? 'active' : ''}`} aria-current={tab === 'imageGallery' ? 'page' : undefined} onClick={() => { setCreationType('image'); setTab('imageGallery'); }}>Image Gallery</button>
            <button type="button" className={`btn btn-ghost btn-sm ${tab === 'studio' ? 'active' : ''}`} aria-current={tab === 'studio' ? 'page' : undefined} onClick={() => { setCreationType('video'); setTab('studio'); }}>
              Video Builder
            </button>
            <button type="button" className={`btn btn-ghost btn-sm ${tab === 'imageStudio' ? 'active' : ''}`} aria-current={tab === 'imageStudio' ? 'page' : undefined} onClick={() => { setCreationType('image'); setTab('imageStudio'); }}>
              Image Builder
            </button>
            <button type="button" className={`btn btn-ghost btn-sm ${tab === 'storyboard' ? 'active' : ''}`} aria-current={tab === 'storyboard' ? 'page' : undefined} onClick={() => setTab('storyboard')}>Storyboard</button>
            <button type="button" className={`btn btn-ghost btn-sm ${tab === 'vault' ? 'active' : ''}`} aria-current={tab === 'vault' ? 'page' : undefined} onClick={() => setTab('vault')}>
              Vault ({vault.length})
            </button>
          </nav>
        </div>
      </header>

      <main className="studio-main">
        {tab === 'dashboard' && (
          <Dashboard creationType={creationType} onChangeCreationType={setCreationType}
            selectedModel={selectedModel} onSelectModel={setSelectedModel}
            selectedImageModel={selectedImageModel} onSelectImageModel={setSelectedImageModel}
            onOpenBuilder={() => { setCreationType('video'); setTab('studio'); }}
            onOpenImageBuilder={() => { setCreationType('image'); setTab('imageStudio'); }}
            onOpenGallery={() => setTab('gallery')} onOpenImageGallery={() => setTab('imageGallery')} onOpenStoryboard={() => setTab('storyboard')} onOpenVault={() => setTab('vault')} />
        )}

        {tab === 'studio' && <>
          <ModelSelector selectedModel={selectedModel} onSelect={setSelectedModel} />
          <ShotBuilder selectedModel={selectedModel} draft={draft} activeSampleTitle={activeSampleTitle}
            onChangeDraft={setDraft} onReset={() => { setDraft(EMPTY_DRAFT); setActiveSampleTitle(null); }}
            onSaveToVault={handleSaveVideo} />
        </>}

        {tab === 'storyboard' && <StoryboardBuilder selectedModel={selectedModel} onSelectModel={setSelectedModel} />}

        {tab === 'imageGallery' && <ImagePromptGallery selectedModel={selectedImageModel} onUseExample={(example) => { setImageDraft({ ...example }); setCreationType('image'); setTab('imageStudio'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}

        {tab === 'imageStudio' && (
          <ImagePromptBuilder selectedModel={selectedImageModel} onSelectModel={setSelectedImageModel}
            draft={imageDraft} onChangeDraft={setImageDraft}
            onReset={() => setImageDraft(EMPTY_IMAGE_DRAFT)} onSaveToVault={handleSaveImage} />
        )}

        {tab === 'gallery' && <>
          <ModelSelector selectedModel={selectedModel} onSelect={setSelectedModel} />
          <SampleGallery selectedModel={selectedModel} onRemixSample={handleRemixSample} />
        </>}

        {tab === 'vault' && (
          <PromptVault items={vault}
            onLoadItem={(item) => {
              if (item.kind === 'image') {
                setSelectedImageModel(item.modelId);
                setImageDraft(item.imageDraft);
                setCreationType('image');
                setTab('imageStudio');
              } else {
                setSelectedModel(item.modelId);
                setDraft(item.draft);
                setActiveSampleTitle(item.title);
                setCreationType('video');
                setTab('studio');
              }
            }}
            onDeleteItem={(id) => setVault((prev) => prev.filter((item) => item.id !== id))}
            onRenameItem={(id, title) => setVault((prev) => renameSavedPrompt(prev, id, title))}
            onImportItems={(incoming) => {
              const result = mergeVaultItems(vault, incoming);
              setVault(result.merged);
              return { added: result.added, skipped: result.skipped };
            }}
            storageAvailable={vaultStorageOk} />
        )}
      </main>
    </div>
  );
};
