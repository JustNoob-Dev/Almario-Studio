import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Clapperboard,
  Film,
  LayoutDashboard,
  SlidersHorizontal
} from 'lucide-react';
import { MODEL_BY_ID, type VideoModelId } from './data/models';
import { SAMPLE_SHOTS, type SampleShot } from './data/samples';
import type { ShotDraft } from './data/promptEngine';
import { Dashboard } from './components/Dashboard';
import { ModelSelector } from './components/ModelSelector';
import { SampleGallery } from './components/SampleGallery';
import { ShotBuilder } from './components/ShotBuilder';
import { PromptVault, type SavedPromptItem } from './components/PromptVault';

type Tab = 'dashboard' | 'gallery' | 'studio' | 'vault';

const VAULT_STORAGE_KEY = 'almario_studio_vault_v1';
const LEGACY_VAULT_STORAGE_KEY = 'jmprompts_vault_v1';

const EMPTY_DRAFT: ShotDraft = {
  subjectAction: '',
  environment: '',
  cameraId: 'dolly-in',
  lensId: '35mm-anamorphic',
  lightingId: 'golden-hour',
  pacingId: 'realtime-24',
  gradeId: 'kodak-film',
  aspectRatio: '16:9',
  audioCue: '',
  negativePrompt: ''
};

function sampleToDraft(sample: SampleShot): ShotDraft {
  return {
    subjectAction: sample.subjectAction,
    environment: sample.environment,
    cameraId: sample.cameraId,
    lensId: sample.lensId,
    lightingId: sample.lightingId,
    pacingId: sample.pacingId,
    gradeId: sample.gradeId,
    aspectRatio: sample.aspectRatio,
    audioCue: sample.audioCue,
    negativePrompt: sample.negativePrompt
  };
}

export const App: React.FC = () => {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [selectedModel, setSelectedModel] = useState<VideoModelId>('veo3');
  const [draft, setDraft] = useState<ShotDraft>(() => sampleToDraft(SAMPLE_SHOTS[0]));
  const [activeSampleTitle, setActiveSampleTitle] = useState<string | null>(
    SAMPLE_SHOTS[0].title
  );
  const [vault, setVault] = useState<SavedPromptItem[]>(() => {
    try {
      const raw =
        localStorage.getItem(VAULT_STORAGE_KEY) ??
        localStorage.getItem(LEGACY_VAULT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedPromptItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vault));
    } catch {
      // Ignore browser storage quota and privacy-mode errors.
    }
  }, [vault]);

  const handleRemixSample = (sample: SampleShot) => {
    setDraft(sampleToDraft(sample));
    setActiveSampleTitle(sample.title);
    setTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveToVault = (
    title: string,
    prompt: string,
    negativePrompt: string | null
  ) => {
    const newItem: SavedPromptItem = {
      id: crypto.randomUUID(),
      title,
      modelId: selectedModel,
      prompt,
      negativePrompt,
      draft: { ...draft },
      savedAt: new Date().toISOString()
    };
    setVault((prev) => [newItem, ...prev]);
  };

  return (
    <div className="studio-shell">
      <header className="studio-header">
        <div className="studio-header-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => setTab('dashboard')}
            aria-label="Almario Studio home"
          >
            <span className="brand-icon" aria-hidden="true">AS</span>
            <div style={{ textAlign: 'left' }}>
              <div className="font-display" style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                Almario Studio
              </div>
              <div className="faint" style={{ fontSize: '0.74rem' }}>
                Your creative AI workspace
              </div>
            </div>
          </button>

          <nav className="flex-row" aria-label="Studio views">
            <button
              type="button"
              className={`btn btn-ghost btn-sm ${tab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setTab('dashboard')}
            >
              <LayoutDashboard size={15} /> Overview
            </button>
            <button
              type="button"
              className={`btn btn-ghost btn-sm ${tab === 'gallery' ? 'active' : ''}`}
              onClick={() => setTab('gallery')}
            >
              <Film size={15} /> Sample Gallery
            </button>
            <button
              type="button"
              className={`btn btn-ghost btn-sm ${tab === 'studio' ? 'active' : ''}`}
              onClick={() => setTab('studio')}
            >
              <SlidersHorizontal size={15} /> Shot Builder
            </button>
            <button
              type="button"
              className={`btn btn-ghost btn-sm ${tab === 'vault' ? 'active' : ''}`}
              onClick={() => setTab('vault')}
            >
              <Bookmark size={15} /> Vault ({vault.length})
            </button>
            <span className="pill pill-amber">
              <Clapperboard size={11} /> {MODEL_BY_ID[selectedModel].name}
            </span>
          </nav>
        </div>
      </header>

      <main className="studio-main">
        {tab === 'dashboard' && (
          <Dashboard
            savedPromptCount={vault.length}
            sampleCount={SAMPLE_SHOTS.length}
            modelCount={Object.keys(MODEL_BY_ID).length}
            onOpenBuilder={() => setTab('studio')}
            onOpenGallery={() => setTab('gallery')}
            onOpenVault={() => setTab('vault')}
          />
        )}

        {tab !== 'dashboard' && (
          <ModelSelector
            selectedModel={selectedModel}
            onSelect={setSelectedModel}
          />
        )}

        {tab === 'gallery' && (
          <SampleGallery
            selectedModel={selectedModel}
            onRemixSample={handleRemixSample}
          />
        )}

        {tab === 'studio' && (
          <ShotBuilder
            selectedModel={selectedModel}
            draft={draft}
            activeSampleTitle={activeSampleTitle}
            onChangeDraft={setDraft}
            onReset={() => {
              setDraft(EMPTY_DRAFT);
              setActiveSampleTitle(null);
            }}
            onSaveToVault={handleSaveToVault}
          />
        )}

        {tab === 'vault' && (
          <PromptVault
            items={vault}
            onLoadItem={(item) => {
              setSelectedModel(item.modelId);
              setDraft(item.draft);
              setActiveSampleTitle(item.title);
              setTab('studio');
            }}
            onDeleteItem={(id) =>
              setVault((prev) => prev.filter((item) => item.id !== id))
            }
          />
        )}
      </main>
    </div>
  );
};
