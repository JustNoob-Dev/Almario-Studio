import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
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
import { NAV_TAB_LABELS, NavigationDrawer, type NavTab } from './components/NavigationDrawer';

type Tab = NavTab;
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
  const [navOpen, setNavOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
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

  const navigateTab = useCallback((nextTab: Tab, nextType?: CreationType) => {
    if (nextType) {
      setCreationType(nextType);
    } else if (nextTab === 'imageStudio' || nextTab === 'imageGallery') {
      setCreationType('image');
    } else if (nextTab === 'studio' || nextTab === 'gallery') {
      setCreationType('video');
    }
    setTab(nextTab);
    setNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeNav = useCallback(() => setNavOpen(false), []);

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
          <div className="header-left">
            <button type="button" className="brand-btn" onClick={() => navigateTab('dashboard')} aria-label="Almario Studio home">
              <img src="/almario-mark.png" alt="" className="brand-logo" width={30} height={30} />
              <div className="brand-copy">
                <div className="font-display brand-name">Almario Studio</div>
                <div className="brand-subtitle">Creative AI workspace</div>
              </div>
            </button>
            {tab !== 'dashboard' && (
              <>
                <span className="header-crumb" aria-hidden="true">/</span>
                <span className="header-current-view">{NAV_TAB_LABELS[tab]}</span>
              </>
            )}
          </div>
          <button
            ref={menuButtonRef}
            type="button"
            className="icon-btn"
            aria-expanded={navOpen}
            aria-controls="studio-drawer"
            aria-label={navOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setNavOpen((open) => !open)}
          >
            <Menu size={18} />
          </button>
        </div>
      </header>

      <NavigationDrawer
        open={navOpen}
        activeTab={tab}
        vaultCount={vault.length}
        onSelect={navigateTab}
        onClose={closeNav}
        triggerRef={menuButtonRef}
      />

      <main className="studio-main">
        {tab === 'dashboard' && (
          <Dashboard creationType={creationType} onChangeCreationType={setCreationType}
            selectedModel={selectedModel} onSelectModel={setSelectedModel}
            selectedImageModel={selectedImageModel} onSelectImageModel={setSelectedImageModel}
            onOpenBuilder={() => { setCreationType('video'); setTab('studio'); }}
            onOpenImageBuilder={() => { setCreationType('image'); setTab('imageStudio'); }}
            onOpenGallery={() => setTab('gallery')} onOpenImageGallery={() => setTab('imageGallery')} onOpenStoryboard={() => setTab('storyboard')} onOpenVault={() => setTab('vault')} />
        )}

        {tab === 'studio' && <div className="video-builder-page">
          <div className="page-heading">
            <div>
              <span className="launchpad-eyebrow">VIDEO WORKSPACE</span>
              <h1>Create a video prompt</h1>
              <p className="muted">Choose a model, shape the shot details, and copy or save your formatted prompt.</p>
            </div>
          </div>
          <ModelSelector selectedModel={selectedModel} onSelect={setSelectedModel} />
          <ShotBuilder selectedModel={selectedModel} draft={draft} activeSampleTitle={activeSampleTitle}
            onChangeDraft={setDraft} onReset={() => { setDraft(EMPTY_DRAFT); setActiveSampleTitle(null); }}
            onSaveToVault={handleSaveVideo} />
        </div>}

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

      <footer className="studio-footer">
        <div className="studio-footer-inner">
          <span>© 2026 Justin Marc</span>
          <button
            type="button"
            className="footer-top-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Back to top ↑
          </button>
        </div>
      </footer>
    </div>
  );
};
