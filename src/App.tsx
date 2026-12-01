import { useEffect, useMemo, useState } from 'react';
import {
  Clapperboard,
  FileSpreadsheet,
  FileText,
  Film,
  MapPin,
  Users,
} from 'lucide-react';
import { BatchExportView } from './components/BatchExportView';
import { ByokModal } from './components/ByokModal';
import { CastBibleView } from './components/CastBibleView';
import { EpisodesView } from './components/EpisodesView';
import { LocationsView } from './components/LocationsView';
import {
  NewProjectFlow,
  type NewProjectDraft,
} from './components/NewProjectModal';
import { ScriptProcessorView } from './components/ScriptProcessorView';
import { StoryboardStudioView } from './components/StoryboardStudioView';
import { TopBar } from './components/TopBar';
import type {
  ByokConfig,
  DracinProject,
  Episode,
  Shot,
} from './types/dracin';

type StudioTab =
  | 'episodes'
  | 'cast'
  | 'locations'
  | 'script'
  | 'storyboard'
  | 'export';

const STORAGE_PROJECTS_KEY = 'dracin_studio_series_v2';
const STORAGE_ACTIVE_PROJECT_KEY = 'dracin_studio_active_series_v2';
const STORAGE_ACTIVE_EPISODE_KEY = 'dracin_studio_active_ep_v2';
const STORAGE_BYOK_KEY = 'dracin_studio_byok_v1';

const DEFAULT_BYOK: ByokConfig = {
  enabled: false,
  provider: 'gemini',
  endpoint: 'https://api.openai.com/v1/chat/completions',
  model: 'gemini-2.5-flash',
  apiKey: '',
};

function renumberShots(shots: Shot[]): Shot[] {
  return shots.map((s, idx) => ({
    ...s,
    code: `SH-${String(idx + 1).padStart(2, '0')}`,
  }));
}

function loadInitialProjects(): DracinProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DracinProject[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to empty workspace
  }
  return [];
}

function loadInitialByok(): ByokConfig {
  try {
    const raw = localStorage.getItem(STORAGE_BYOK_KEY);
    if (raw) return { ...DEFAULT_BYOK, ...JSON.parse(raw) };
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_BYOK;
}

export function App() {
  const [projects, setProjects] = useState<DracinProject[]>(loadInitialProjects);
  const [activeProjectId, setActiveProjectId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_ACTIVE_PROJECT_KEY) || '';
  });
  const [activeEpisodeId, setActiveEpisodeId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_ACTIVE_EPISODE_KEY) || '';
  });
  const [byokConfig, setByokConfig] = useState<ByokConfig>(loadInitialByok);
  const [activeTab, setActiveTab] = useState<StudioTab>('cast');
  const [selectedShotId, setSelectedShotId] = useState<string>('');
  const [newProjectModalOpen, setNewProjectModalOpen] = useState(false);
  const [byokOpen, setByokOpen] = useState(false);

  const activeProject = useMemo(() => {
    if (projects.length === 0) return null;
    return projects.find((p) => p.id === activeProjectId) ?? projects[0];
  }, [projects, activeProjectId]);

  const activeEpisode = useMemo(() => {
    if (!activeProject || activeProject.episodes.length === 0) return null;
    return (
      activeProject.episodes.find((ep) => ep.id === activeEpisodeId) ??
      activeProject.episodes[0]
    );
  }, [activeProject, activeEpisodeId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    if (activeProject) {
      localStorage.setItem(STORAGE_ACTIVE_PROJECT_KEY, activeProject.id);
    } else {
      localStorage.removeItem(STORAGE_ACTIVE_PROJECT_KEY);
    }
  }, [activeProject]);

  useEffect(() => {
    if (activeEpisode) {
      localStorage.setItem(STORAGE_ACTIVE_EPISODE_KEY, activeEpisode.id);
    } else {
      localStorage.removeItem(STORAGE_ACTIVE_EPISODE_KEY);
    }
  }, [activeEpisode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_BYOK_KEY, JSON.stringify(byokConfig));
  }, [byokConfig]);

  useEffect(() => {
    if (!activeEpisode) {
      setSelectedShotId('');
      return;
    }
    const stillExists = activeEpisode.shots.some((s) => s.id === selectedShotId);
    if (!stillExists) {
      setSelectedShotId(activeEpisode.shots[0]?.id ?? '');
    }
  }, [activeEpisode, selectedShotId]);

  const handleCreateProject = (draft: NewProjectDraft) => {
    const now = new Date().toISOString();
    const ep1: Episode = {
      id: `ep-${Date.now()}-1`,
      episodeNumber: 1,
      title: draft.firstEpisodeTitle,
      notes: '',
      rawScript: '',
      shots: [],
      updatedAt: now,
    };
    const nextProj: DracinProject = {
      id: `proj-${Date.now()}`,
      title: draft.title,
      synopsis: draft.synopsis,
      genre: draft.genre,
      visualStyle: draft.visualStyle,
      aspectRatio: draft.aspectRatio,
      imageTarget: draft.imageTarget,
      videoTarget: draft.videoTarget,
      characters: [],
      locations: [],
      episodes: [ep1],
      updatedAt: now,
    };
    setProjects((prev) => [nextProj, ...prev]);
    setActiveProjectId(nextProj.id);
    setActiveEpisodeId(ep1.id);
    setSelectedShotId('');
    setNewProjectModalOpen(false);
    setActiveTab('cast');
  };

  const handleImportProject = (imported: DracinProject) => {
    setProjects((prev) => [imported, ...prev]);
    setActiveProjectId(imported.id);
    setActiveEpisodeId(imported.episodes[0]?.id ?? '');
    setNewProjectModalOpen(false);
    setActiveTab('storyboard');
  };

  // Start completely blank when no projects exist
  if (!activeProject || !activeEpisode) {
    return (
      <NewProjectFlow
        mode="empty-screen"
        onCreate={handleCreateProject}
        onImportProject={handleImportProject}
      />
    );
  }

  const updateActiveProject = (patch: Partial<DracinProject>) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...p, ...patch, updatedAt: new Date().toISOString() }
          : p,
      ),
    );
  };

  const updateEpisode = (episodeId: string, patch: Partial<Episode>) => {
    updateActiveProject({
      episodes: activeProject.episodes.map((ep) =>
        ep.id === episodeId
          ? { ...ep, ...patch, updatedAt: new Date().toISOString() }
          : ep,
      ),
    });
  };

  const handleDeleteProject = (id: string) => {
    const next = projects.filter((p) => p.id !== id);
    setProjects(next);
    if (next.length > 0) {
      setActiveProjectId(next[0].id);
      setActiveEpisodeId(next[0].episodes[0]?.id ?? '');
    } else {
      setActiveProjectId('');
      setActiveEpisodeId('');
    }
  };

  const handleAddEpisode = () => {
    const maxNum = activeProject.episodes.reduce(
      (max, ep) => Math.max(max, ep.episodeNumber),
      0,
    );
    const nextNum = maxNum + 1;
    const newEp: Episode = {
      id: `ep-${Date.now()}-${nextNum}`,
      episodeNumber: nextNum,
      title: `Episode ${nextNum}`,
      notes: '',
      rawScript: '',
      shots: [],
      updatedAt: new Date().toISOString(),
    };
    updateActiveProject({
      episodes: [...activeProject.episodes, newEp],
    });
    setActiveEpisodeId(newEp.id);
    setSelectedShotId('');
    setActiveTab('script');
  };

  const handleDuplicateEpisode = (episodeId: string) => {
    const src = activeProject.episodes.find((ep) => ep.id === episodeId);
    if (!src) return;
    const maxNum = activeProject.episodes.reduce(
      (max, ep) => Math.max(max, ep.episodeNumber),
      0,
    );
    const nextNum = maxNum + 1;
    const dup: Episode = {
      ...src,
      id: `ep-${Date.now()}-${nextNum}`,
      episodeNumber: nextNum,
      title: `${src.title} (Salinan)`,
      shots: src.shots.map((s, idx) => ({
        ...s,
        id: `shot-${Date.now()}-${idx}`,
        copiedImage: false,
        copiedVideo: false,
        status: 'draft',
      })),
      updatedAt: new Date().toISOString(),
    };
    updateActiveProject({
      episodes: [...activeProject.episodes, dup],
    });
    setActiveEpisodeId(dup.id);
  };

  const handleDeleteEpisode = (episodeId: string) => {
    if (activeProject.episodes.length <= 1) return;
    const nextEps = activeProject.episodes.filter((ep) => ep.id !== episodeId);
    updateActiveProject({ episodes: nextEps });
    if (activeEpisodeId === episodeId) {
      setActiveEpisodeId(nextEps[0]?.id ?? '');
    }
  };

  const handleUpdateShot = (shotId: string, patch: Partial<Shot>) => {
    updateEpisode(activeEpisode.id, {
      shots: activeEpisode.shots.map((s) =>
        s.id === shotId ? { ...s, ...patch } : s,
      ),
    });
  };

  const handleAddShot = () => {
    const idx = activeEpisode.shots.length + 1;
    const lastShot = activeEpisode.shots[activeEpisode.shots.length - 1];
    const nextShot: Shot = {
      id: `shot-${Date.now()}-${idx}`,
      code: `SH-${String(idx).padStart(2, '0')}`,
      sceneTitle: lastShot?.sceneTitle || 'Adegan 1',
      durationSec: 5,
      beatType: 'dialogue',
      characterIds: lastShot?.characterIds ?? [],
      locationId: lastShot?.locationId ?? activeProject.locations[0]?.id ?? null,
      actionId: '',
      actionEnOverride: '',
      dialogue: '',
      dialogueLang: 'id',
      sfxAudio: '',
      framing: 'MCU',
      cameraMove: 'DOLLY_IN',
      motionIntensity: 'moderate',
      motionSpeed: 'normal',
      videoMode: 'i2v',
      lightingOverride: '',
      customImagePrompt: '',
      customVideoPrompt: '',
      copiedImage: false,
      copiedVideo: false,
      status: 'draft',
    };
    updateEpisode(activeEpisode.id, {
      shots: [...activeEpisode.shots, nextShot],
    });
    setSelectedShotId(nextShot.id);
  };

  const handleDuplicateShot = (shotId: string) => {
    const idx = activeEpisode.shots.findIndex((s) => s.id === shotId);
    if (idx === -1) return;
    const src = activeEpisode.shots[idx];
    const copy: Shot = {
      ...src,
      id: `shot-${Date.now()}-dup`,
      copiedImage: false,
      copiedVideo: false,
      status: 'draft',
    };
    const next = [...activeEpisode.shots];
    next.splice(idx + 1, 0, copy);
    updateEpisode(activeEpisode.id, { shots: renumberShots(next) });
    setSelectedShotId(copy.id);
  };

  const handleDeleteShot = (shotId: string) => {
    if (activeEpisode.shots.length <= 1) return;
    const next = renumberShots(
      activeEpisode.shots.filter((s) => s.id !== shotId),
    );
    updateEpisode(activeEpisode.id, { shots: next });
    if (selectedShotId === shotId) {
      setSelectedShotId(next[0]?.id ?? '');
    }
  };

  const handleMoveShot = (shotId: string, direction: -1 | 1) => {
    const idx = activeEpisode.shots.findIndex((s) => s.id === shotId);
    const target = idx + direction;
    if (idx < 0 || target < 0 || target >= activeEpisode.shots.length) return;
    const next = [...activeEpisode.shots];
    const [removed] = next.splice(idx, 1);
    next.splice(target, 0, removed);
    updateEpisode(activeEpisode.id, { shots: renumberShots(next) });
  };

  const handleApplyParsedShots = (shots: Shot[], mode: 'replace' | 'append') => {
    const combined =
      mode === 'replace' ? shots : [...activeEpisode.shots, ...shots];
    const numbered = renumberShots(combined);
    updateEpisode(activeEpisode.id, { shots: numbered });
    if (shots[0]) {
      setSelectedShotId(shots[0].id);
      setActiveTab('storyboard');
    }
  };

  const completedCount = activeEpisode.shots.filter(
    (s) => s.copiedImage && s.copiedVideo,
  ).length;
  const totalShots = activeEpisode.shots.length;
  const totalSec = activeEpisode.shots.reduce((acc, s) => acc + s.durationSec, 0);
  const pct = totalShots > 0 ? Math.round((completedCount / totalShots) * 100) : 0;

  return (
    <div className="app-shell">
      <TopBar
        projects={projects}
        activeProject={activeProject}
        activeEpisode={activeEpisode}
        onSelectProject={(id) => {
          setActiveProjectId(id);
          const proj = projects.find((p) => p.id === id);
          setActiveEpisodeId(proj?.episodes[0]?.id ?? '');
        }}
        onSelectEpisode={setActiveEpisodeId}
        onCreateProject={() => setNewProjectModalOpen(true)}
        onCreateEpisode={handleAddEpisode}
        onDeleteProject={handleDeleteProject}
        onUpdateProject={updateActiveProject}
        onOpenByok={() => setByokOpen(true)}
        byokActive={Boolean(byokConfig.enabled && byokConfig.apiKey.trim())}
      />

      <nav className="mode-tabs" aria-label="Navigasi modul studio">
        <div className="mode-tab-list" role="tablist">
          <button
            type="button"
            role="tab"
            className="mode-tab"
            aria-selected={activeTab === 'episodes'}
            onClick={() => setActiveTab('episodes')}
          >
            <Film size={15} />
            Episode
            <span className="tab-count">{activeProject.episodes.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            className="mode-tab"
            aria-selected={activeTab === 'cast'}
            onClick={() => setActiveTab('cast')}
          >
            <Users size={15} />
            Bible Karakter
            <span className="tab-count">{activeProject.characters.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            className="mode-tab"
            aria-selected={activeTab === 'locations'}
            onClick={() => setActiveTab('locations')}
          >
            <MapPin size={15} />
            Set Lokasi
            <span className="tab-count">{activeProject.locations.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            className="mode-tab"
            aria-selected={activeTab === 'script'}
            onClick={() => setActiveTab('script')}
          >
            <FileText size={15} />
            Pengolah Naskah
          </button>

          <button
            type="button"
            role="tab"
            className="mode-tab"
            aria-selected={activeTab === 'storyboard'}
            onClick={() => setActiveTab('storyboard')}
          >
            <Clapperboard size={15} />
            Storyboard &amp; Prompt
            <span className="tab-count">{totalShots}</span>
          </button>

          <button
            type="button"
            role="tab"
            className="mode-tab"
            aria-selected={activeTab === 'export'}
            onClick={() => setActiveTab('export')}
          >
            <FileSpreadsheet size={15} />
            Ekspor Massal
          </button>
        </div>

        <div className="progress-strip" aria-label="Progres penyalinan prompt">
          <span className="progress-label">
            EP {String(activeEpisode.episodeNumber).padStart(2, '0')} · {totalSec}s ·{' '}
            {completedCount}/{totalShots} Lengkap
          </span>
          <div
            className="progress-bar-track"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="progress-bar-fill"
              style={{ transform: `scaleX(${pct / 100})` }}
            />
          </div>
        </div>
      </nav>

      <main className="workspace-main">
        {activeTab === 'episodes' && (
          <EpisodesView
            project={activeProject}
            activeEpisodeId={activeEpisode.id}
            onSelectEpisode={(epId, targetTab) => {
              setActiveEpisodeId(epId);
              if (targetTab) setActiveTab(targetTab);
            }}
            onAddEpisode={handleAddEpisode}
            onUpdateEpisode={updateEpisode}
            onDuplicateEpisode={handleDuplicateEpisode}
            onDeleteEpisode={handleDeleteEpisode}
            onUpdateProject={updateActiveProject}
          />
        )}

        {activeTab === 'cast' && (
          <CastBibleView
            characters={activeProject.characters}
            onChange={(characters) => updateActiveProject({ characters })}
          />
        )}

        {activeTab === 'locations' && (
          <LocationsView
            locations={activeProject.locations}
            onChange={(locations) => updateActiveProject({ locations })}
          />
        )}

        {activeTab === 'script' && (
          <ScriptProcessorView
            project={activeProject}
            episode={activeEpisode}
            byokConfig={byokConfig}
            onUpdateEpisode={(patch) => updateEpisode(activeEpisode.id, patch)}
            onApplyShots={handleApplyParsedShots}
            onOpenByok={() => setByokOpen(true)}
          />
        )}

        {activeTab === 'storyboard' && (
          <StoryboardStudioView
            project={activeProject}
            episode={activeEpisode}
            selectedShotId={selectedShotId}
            onSelectShot={setSelectedShotId}
            onUpdateShot={handleUpdateShot}
            onAddShot={handleAddShot}
            onDuplicateShot={handleDuplicateShot}
            onDeleteShot={handleDeleteShot}
            onMoveShot={handleMoveShot}
            onGoToScript={() => setActiveTab('script')}
          />
        )}

        {activeTab === 'export' && (
          <BatchExportView
            project={activeProject}
            episode={activeEpisode}
            onImportProject={handleImportProject}
            onResetCopyFlags={() =>
              updateEpisode(activeEpisode.id, {
                shots: activeEpisode.shots.map((s) => ({
                  ...s,
                  copiedImage: false,
                  copiedVideo: false,
                  status: 'draft',
                })),
              })
            }
          />
        )}
      </main>

      {newProjectModalOpen && (
        <NewProjectFlow
          mode="modal"
          onCreate={handleCreateProject}
          onImportProject={handleImportProject}
          onCancel={() => setNewProjectModalOpen(false)}
        />
      )}

      <ByokModal
        open={byokOpen}
        config={byokConfig}
        onChange={setByokConfig}
        onClose={() => setByokOpen(false)}
      />
    </div>
  );
}
