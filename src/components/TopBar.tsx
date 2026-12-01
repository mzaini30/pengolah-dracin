import { Clapperboard, Plus, Settings2, Trash2 } from 'lucide-react';
import {
  GENRE_PRESETS,
  IMAGE_TARGETS,
  VIDEO_TARGETS,
  VISUAL_STYLES,
} from '../data/presets';
import type {
  AspectRatio,
  DracinProject,
  Episode,
  GenrePresetId,
  ImageTargetId,
  VideoTargetId,
  VisualStyleId,
} from '../types/dracin';

interface TopBarProps {
  projects: DracinProject[];
  activeProject: DracinProject;
  activeEpisode: Episode;
  onSelectProject: (id: string) => void;
  onSelectEpisode: (id: string) => void;
  onCreateProject: () => void;
  onCreateEpisode: () => void;
  onDeleteProject: (id: string) => void;
  onUpdateProject: (patch: Partial<DracinProject>) => void;
  onOpenByok: () => void;
  byokActive: boolean;
}

const ASPECT_RATIOS: AspectRatio[] = ['9:16', '16:9', '3:4', '1:1'];

export function TopBar({
  projects,
  activeProject,
  activeEpisode,
  onSelectProject,
  onSelectEpisode,
  onCreateProject,
  onCreateEpisode,
  onDeleteProject,
  onUpdateProject,
  onOpenByok,
  byokActive,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-brand">
        <div className="brand-mark" aria-hidden="true">
          <Clapperboard size={17} strokeWidth={2.1} />
        </div>
        <div className="brand-title-group">
          <span className="brand-name">Dracin Prompt Studio</span>
          <span className="brand-sub">
            {activeProject.title} · EP {String(activeEpisode.episodeNumber).padStart(2, '0')}
          </span>
        </div>
      </div>

      <div className="topbar-controls">
        <div className="control-group">
          <span className="control-group-label">Proyek</span>
          <select
            aria-label="Pilih proyek dracin"
            className="select-inline"
            value={activeProject.id}
            onChange={(e) => onSelectProject(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-xs"
            onClick={onCreateProject}
            title="Buat proyek dracin baru"
          >
            <Plus size={13} /> Proyek
          </button>
          <button
            type="button"
            className="btn btn-xs btn-danger"
            onClick={() => onDeleteProject(activeProject.id)}
            title="Hapus proyek ini"
            aria-label="Hapus proyek ini"
          >
            <Trash2 size={12} />
          </button>
        </div>

        <div className="control-group">
          <span className="control-group-label">Episode</span>
          <select
            aria-label="Pilih episode"
            className="select-inline"
            value={activeEpisode.id}
            onChange={(e) => onSelectEpisode(e.target.value)}
          >
            {activeProject.episodes.map((ep) => (
              <option key={ep.id} value={ep.id}>
                EP {String(ep.episodeNumber).padStart(2, '0')} — {ep.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-xs"
            onClick={onCreateEpisode}
            title="Tambah episode baru di proyek ini"
          >
            <Plus size={13} /> Ep
          </button>
        </div>

        <div className="control-group">
          <span className="control-group-label">Genre</span>
          <select
            aria-label="Genre dracin"
            className="select-inline"
            value={activeProject.genre}
            onChange={(e) =>
              onUpdateProject({ genre: e.target.value as GenrePresetId })
            }
          >
            {GENRE_PRESETS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.shortLabel}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <span className="control-group-label">Gaya</span>
          <select
            aria-label="Gaya visual"
            className="select-inline"
            value={activeProject.visualStyle}
            onChange={(e) =>
              onUpdateProject({ visualStyle: e.target.value as VisualStyleId })
            }
          >
            {VISUAL_STYLES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.shortLabel}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <span className="control-group-label">Rasio</span>
          <select
            aria-label="Rasio aspek"
            className="select-inline mono"
            value={activeProject.aspectRatio}
            onChange={(e) =>
              onUpdateProject({ aspectRatio: e.target.value as AspectRatio })
            }
          >
            {ASPECT_RATIOS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <span className="control-group-label">AI Gambar</span>
          <select
            aria-label="Target AI gambar"
            className="select-inline"
            value={activeProject.imageTarget}
            onChange={(e) =>
              onUpdateProject({ imageTarget: e.target.value as ImageTargetId })
            }
          >
            {IMAGE_TARGETS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.shortLabel}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <span className="control-group-label">AI Video</span>
          <select
            aria-label="Target AI video"
            className="select-inline"
            value={activeProject.videoTarget}
            onChange={(e) =>
              onUpdateProject({ videoTarget: e.target.value as VideoTargetId })
            }
          >
            {VIDEO_TARGETS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.shortLabel}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className={`btn btn-sm ${byokActive ? 'btn-copied' : ''}`}
          onClick={onOpenByok}
          title="Pengaturan AI Opsional (BYOK)"
        >
          <Settings2 size={14} />
          {byokActive ? 'AI Key Aktif' : 'AI Key'}
        </button>
      </div>
    </header>
  );
}
