import { useEffect, useMemo, useState } from 'react';
import {
  Clapperboard,
  FileSpreadsheet,
  FileText,
  MapPin,
  Users,
} from 'lucide-react';
import { BatchExportView } from './components/BatchExportView';
import { ByokModal } from './components/ByokModal';
import { CastBibleView } from './components/CastBibleView';
import { LocationsView } from './components/LocationsView';
import { ScriptProcessorView } from './components/ScriptProcessorView';
import { StoryboardStudioView } from './components/StoryboardStudioView';
import { TopBar } from './components/TopBar';
import { SAMPLE_PROJECTS } from './data/samples';
import type { ByokConfig, DracinProject, Shot } from './types/dracin';

type StudioTab = 'storyboard' | 'script' | 'cast' | 'locations' | 'export';

const STORAGE_PROJECTS_KEY = 'dracin_studio_projects_v1';
const STORAGE_ACTIVE_ID_KEY = 'dracin_studio_active_project_v1';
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
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to sample projects
  }
  return SAMPLE_PROJECTS;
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
    const saved = localStorage.getItem(STORAGE_ACTIVE_ID_KEY);
    return saved || SAMPLE_PROJECTS[0].id;
  });
  const [byokConfig, setByokConfig] = useState<ByokConfig>(loadInitialByok);
  const [activeTab, setActiveTab] = useState<StudioTab>('storyboard');
  const [selectedShotId, setSelectedShotId] = useState<string>('');
  const [byokOpen, setByokOpen] = useState(false);

  const activeProject = useMemo(() => {
    return projects.find((p) => p.id === activeProjectId) ?? projects[0];
  }, [projects, activeProjectId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    if (activeProject) {
      localStorage.setItem(STORAGE_ACTIVE_ID_KEY, activeProject.id);
    }
  }, [activeProject]);

  useEffect(() => {
    localStorage.setItem(STORAGE_BYOK_KEY, JSON.stringify(byokConfig));
  }, [byokConfig]);

  useEffect(() => {
    if (!activeProject) return;
    const stillExists = activeProject.shots.some((s) => s.id === selectedShotId);
    if (!stillExists) {
      setSelectedShotId(activeProject.shots[0]?.id ?? '');
    }
  }, [activeProject, selectedShotId]);

  const updateActiveProject = (patch: Partial<DracinProject>) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...p, ...patch, updatedAt: new Date().toISOString() }
          : p,
      ),
    );
  };

  const handleCreateProject = () => {
    const num = projects.length + 1;
    const newShot: Shot = {
      id: `shot-${Date.now()}-1`,
      code: 'SH-01',
      sceneTitle: 'Adegan 1 — Pembuka',
      durationSec: 5,
      beatType: 'hook',
      characterIds: [],
      locationId: null,
      actionId: 'Pemeran utama berdiri di bawah lampu malam yang dramatis dengan tatapan penuh tekad',
      actionEnOverride: '',
      dialogue: '',
      dialogueLang: 'id',
      sfxAudio: 'tense atmospheric drone',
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
    const nextProj: DracinProject = {
      id: `proj-${Date.now()}`,
      title: `Proyek Dracin Baru #${num}`,
      episodeLabel: 'EP 01 — Draft',
      genre: 'modern_ceo',
      visualStyle: 'douyin_gloss',
      aspectRatio: '9:16',
      imageTarget: 'midjourney',
      videoTarget: 'kling',
      rawScript: '',
      characters: [],
      locations: [],
      shots: [newShot],
      updatedAt: new Date().toISOString(),
    };
    setProjects((prev) => [nextProj, ...prev]);
    setActiveProjectId(nextProj.id);
    setSelectedShotId(newShot.id);
    setActiveTab('script');
  };

  const handleDeleteProject = (id: string) => {
    if (projects.length <= 1) return;
    const next = projects.filter((p) => p.id !== id);
    setProjects(next);
    if (activeProjectId === id) {
      setActiveProjectId(next[0].id);
    }
  };

  const handleUpdateShot = (shotId: string, patch: Partial<Shot>) => {
    updateActiveProject({
      shots: activeProject.shots.map((s) =>
        s.id === shotId ? { ...s, ...patch } : s,
      ),
    });
  };

  const handleAddShot = () => {
    const idx = activeProject.shots.length + 1;
    const lastShot = activeProject.shots[activeProject.shots.length - 1];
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
    updateActiveProject({ shots: [...activeProject.shots, nextShot] });
    setSelectedShotId(nextShot.id);
  };

  const handleDuplicateShot = (shotId: string) => {
    const idx = activeProject.shots.findIndex((s) => s.id === shotId);
    if (idx === -1) return;
    const src = activeProject.shots[idx];
    const copy: Shot = {
      ...src,
      id: `shot-${Date.now()}-dup`,
      copiedImage: false,
      copiedVideo: false,
      status: 'draft',
    };
    const next = [...activeProject.shots];
    next.splice(idx + 1, 0, copy);
    updateActiveProject({ shots: renumberShots(next) });
    setSelectedShotId(copy.id);
  };

  const handleDeleteShot = (shotId: string) => {
    if (activeProject.shots.length <= 1) return;
    const next = renumberShots(
      activeProject.shots.filter((s) => s.id !== shotId),
    );
    updateActiveProject({ shots: next });
    if (selectedShotId === shotId) {
      setSelectedShotId(next[0]?.id ?? '');
    }
  };

  const handleMoveShot = (shotId: string, direction: -1 | 1) => {
    const idx = activeProject.shots.findIndex((s) => s.id === shotId);
    const target = idx + direction;
    if (idx < 0 || target < 0 || target >= activeProject.shots.length) return;
    const next = [...activeProject.shots];
    const [removed] = next.splice(idx, 1);
    next.splice(target, 0, removed);
    updateActiveProject({ shots: renumberShots(next) });
  };

  const handleApplyParsedShots = (shots: Shot[], mode: 'replace' | 'append') => {
    const combined =
      mode === 'replace' ? shots : [...activeProject.shots, ...shots];
    const numbered = renumberShots(combined);
    updateActiveProject({ shots: numbered });
    if (shots[0]) {
      setSelectedShotId(shots[0].id);
      setActiveTab('storyboard');
    }
  };

  const completedCount = activeProject.shots.filter(
    (s) => s.copiedImage && s.copiedVideo,
  ).length;
  const totalShots = activeProject.shots.length;
  const totalSec = activeProject.shots.reduce((acc, s) => acc + s.durationSec, 0);
  const pct = totalShots > 0 ? Math.round((completedCount / totalShots) * 100) : 0;

  return (
    <div className="app-shell">
      <TopBar
        projects={projects}
        activeProject={activeProject}
        onSelectProject={setActiveProjectId}
        onCreateProject={handleCreateProject}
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
            aria-selected={activeTab === 'export'}
            onClick={() => setActiveTab('export')}
          >
            <FileSpreadsheet size={15} />
            Ekspor Massal
          </button>
        </div>

        <div className="progress-strip" aria-label="Progres penyalinan prompt">
          <span className="progress-label">
            Est. {totalSec}s · {completedCount}/{totalShots} Shot Lengkap
          </span>
          <div className="progress-bar-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="progress-bar-fill"
              style={{ transform: `scaleX(${pct / 100})` }}
            />
          </div>
        </div>
      </nav>

      <main className="workspace-main">
        {activeTab === 'storyboard' && (
          <StoryboardStudioView
            project={activeProject}
            selectedShotId={selectedShotId}
            onSelectShot={setSelectedShotId}
            onUpdateShot={handleUpdateShot}
            onAddShot={handleAddShot}
            onDuplicateShot={handleDuplicateShot}
            onDeleteShot={handleDeleteShot}
            onMoveShot={handleMoveShot}
          />
        )}

        {activeTab === 'script' && (
          <ScriptProcessorView
            project={activeProject}
            byokConfig={byokConfig}
            onUpdateProject={updateActiveProject}
            onApplyShots={handleApplyParsedShots}
            onOpenByok={() => setByokOpen(true)}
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

        {activeTab === 'export' && (
          <BatchExportView
            project={activeProject}
            onImportProject={(imported) => {
              setProjects((prev) => [imported, ...prev]);
              setActiveProjectId(imported.id);
              setActiveTab('storyboard');
            }}
            onResetCopyFlags={() =>
              updateActiveProject({
                shots: activeProject.shots.map((s) => ({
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

      <ByokModal
        open={byokOpen}
        config={byokConfig}
        onChange={setByokConfig}
        onClose={() => setByokOpen(false)}
      />
    </div>
  );
}
