import {
  Clapperboard,
  CopyPlus,
  FileText,
  Film,
  Plus,
  Trash2,
} from 'lucide-react';
import type { DracinProject, Episode } from '../types/dracin';

interface EpisodesViewProps {
  project: DracinProject;
  activeEpisodeId: string;
  onSelectEpisode: (episodeId: string, goToTab?: 'storyboard' | 'script') => void;
  onAddEpisode: () => void;
  onUpdateEpisode: (episodeId: string, patch: Partial<Episode>) => void;
  onDuplicateEpisode: (episodeId: string) => void;
  onDeleteEpisode: (episodeId: string) => void;
  onUpdateProject: (patch: Partial<DracinProject>) => void;
}

export function EpisodesView({
  project,
  activeEpisodeId,
  onSelectEpisode,
  onAddEpisode,
  onUpdateEpisode,
  onDuplicateEpisode,
  onDeleteEpisode,
  onUpdateProject,
}: EpisodesViewProps) {
  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="section-heading">Daftar Episode — {project.title}</h1>
          <p className="section-desc">
            Semua episode dalam project ini otomatis memakai{' '}
            <strong>{project.characters.length} karakter</strong> di Bible Karakter dan{' '}
            <strong>{project.locations.length} set lokasi</strong> yang sama agar wajah, kostum,
            serta atmosfer tetap konsisten dari Episode 1 hingga tamat.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onAddEpisode}>
          <Plus size={15} /> Tambah Episode Baru
        </button>
      </div>

      {/* Project Summary / Continuity Header */}
      <div className="surface-panel">
        <div className="form-row-2">
          <div className="field">
            <label className="field-label" htmlFor="ep-view-proj-title">
              Judul Project / Seri
            </label>
            <input
              id="ep-view-proj-title"
              className="input"
              value={project.title}
              onChange={(e) => onUpdateProject({ title: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="ep-view-proj-syn">
              Premis Utama Project
            </label>
            <input
              id="ep-view-proj-syn"
              className="input"
              value={project.synopsis}
              onChange={(e) => onUpdateProject({ synopsis: e.target.value })}
              placeholder="Ringkasan konflik utama lintas episode..."
            />
          </div>
        </div>
      </div>

      <div className="roster-grid">
        {project.episodes.map((ep) => {
          const isActive = ep.id === activeEpisodeId;
          const doneShots = ep.shots.filter(
            (s) => s.copiedImage && s.copiedVideo,
          ).length;
          const totalSec = ep.shots.reduce((acc, s) => acc + s.durationSec, 0);
          const epTag = `EP ${String(ep.episodeNumber).padStart(2, '0')}`;

          return (
            <article
              key={ep.id}
              className="character-card"
              style={
                isActive
                  ? {
                      borderColor: 'var(--accent-amber)',
                      boxShadow: '0 3px 10px rgba(24, 22, 20, 0.08)',
                    }
                  : undefined
              }
            >
              <div
                className="character-ribbon-bar"
                style={{
                  backgroundColor: isActive
                    ? 'var(--accent-amber)'
                    : 'var(--border-subtle)',
                }}
              />
              <div className="character-card-body">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="target-tag mono tabular">{epTag}</span>
                    {isActive && (
                      <span
                        className="copy-flag is-done"
                        style={{ fontSize: 10.5 }}
                      >
                        AKTIF
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 5 }}>
                    <button
                      type="button"
                      className="btn btn-xs"
                      onClick={() => onDuplicateEpisode(ep.id)}
                      title="Duplikasi episode ini"
                      aria-label={`Duplikasi ${epTag}`}
                    >
                      <CopyPlus size={12} />
                    </button>
                    {project.episodes.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-xs btn-danger"
                        onClick={() => onDeleteEpisode(ep.id)}
                        title="Hapus episode ini"
                        aria-label={`Hapus ${epTag}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="field">
                  <label className="field-label">Judul Episode</label>
                  <input
                    className="input"
                    value={ep.title}
                    onChange={(e) =>
                      onUpdateEpisode(ep.id, { title: e.target.value })
                    }
                  />
                </div>

                <div className="field">
                  <label className="field-label">
                    Catatan Sambungan / Cliffhanger
                  </label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 54 }}
                    value={ep.notes}
                    onChange={(e) =>
                      onUpdateEpisode(ep.id, { notes: e.target.value })
                    }
                    placeholder="Contoh: Sambungan setelah tamparan di aula, Gu Chen baru tiba..."
                  />
                </div>

                <div
                  className="mono tabular"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Film size={13} /> {ep.shots.length} Shot
                  </span>
                  <span>·</span>
                  <span>Est. {totalSec}s</span>
                  <span>·</span>
                  <span>
                    {doneShots}/{ep.shots.length} Disalin
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => onSelectEpisode(ep.id, 'storyboard')}
                  >
                    <Clapperboard size={13} /> Buka Storyboard
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => onSelectEpisode(ep.id, 'script')}
                  >
                    <FileText size={13} /> Olah Naskah
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
