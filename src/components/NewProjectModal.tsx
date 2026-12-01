import { useRef, useState } from 'react';
import { Clapperboard, Plus, Upload, X } from 'lucide-react';
import {
  GENRE_PRESETS,
  IMAGE_TARGETS,
  VIDEO_TARGETS,
  VISUAL_STYLES,
} from '../data/presets';
import type {
  AspectRatio,
  DracinProject,
  GenrePresetId,
  ImageTargetId,
  VideoTargetId,
  VisualStyleId,
} from '../types/dracin';

export interface NewProjectDraft {
  title: string;
  synopsis: string;
  firstEpisodeTitle: string;
  genre: GenrePresetId;
  visualStyle: VisualStyleId;
  aspectRatio: AspectRatio;
  imageTarget: ImageTargetId;
  videoTarget: VideoTargetId;
}

interface NewProjectFlowProps {
  mode: 'empty-screen' | 'modal';
  onCreate: (draft: NewProjectDraft) => void;
  onImportProject: (project: DracinProject) => void;
  onCancel?: () => void;
}

const ASPECT_RATIOS: AspectRatio[] = ['9:16', '16:9', '3:4', '1:1'];

export function NewProjectFlow({
  mode,
  onCreate,
  onImportProject,
  onCancel,
}: NewProjectFlowProps) {
  const [title, setTitle] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [firstEpisodeTitle, setFirstEpisodeTitle] = useState('Episode 1');
  const [genre, setGenre] = useState<GenrePresetId>('modern_ceo');
  const [visualStyle, setVisualStyle] = useState<VisualStyleId>('douyin_gloss');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [imageTarget, setImageTarget] = useState<ImageTargetId>('midjourney');
  const [videoTarget, setVideoTarget] = useState<VideoTargetId>('kling');
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Masukkan judul project / seri dracin terlebih dahulu.');
      return;
    }
    onCreate({
      title: title.trim(),
      synopsis: synopsis.trim(),
      firstEpisodeTitle: firstEpisodeTitle.trim() || 'Episode 1',
      genre,
      visualStyle,
      aspectRatio,
      imageTarget,
      videoTarget,
    });
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as DracinProject;
      if (!parsed || !parsed.title || !Array.isArray(parsed.episodes)) {
        throw new Error('File JSON tidak valid untuk format proyek multi-episode.');
      }
      onImportProject({
        ...parsed,
        id: `proj-imp-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membaca file JSON.');
    } finally {
      e.target.value = '';
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit} className="surface-panel" style={{ gap: 16 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="brand-mark" aria-hidden="true">
            <Clapperboard size={17} strokeWidth={2.1} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
              Buat Project Dracin Baru
            </h1>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
              Satu project memiliki Bible Karakter &amp; Set Lokasi yang konsisten untuk banyak episode.
            </p>
          </div>
        </div>
        {mode === 'modal' && onCancel && (
          <button
            type="button"
            className="btn btn-xs"
            onClick={onCancel}
            aria-label="Tutup dialog"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {error && (
        <div className="banner-notice is-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="form-row-2">
        <div className="field">
          <label className="field-label" htmlFor="new-proj-title">
            Judul Seri / Project Dracin
          </label>
          <input
            id="new-proj-title"
            className="input"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Contoh: Rahasia Pewaris Grup Lin"
            autoFocus
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="new-proj-ep1">
            Judul Episode Pertama
          </label>
          <input
            id="new-proj-ep1"
            className="input"
            value={firstEpisodeTitle}
            onChange={(e) => setFirstEpisodeTitle(e.target.value)}
            placeholder="Contoh: Pertemuan di Gala Malam"
          />
        </div>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="new-proj-synopsis">
          Premis / Ringkasan Cerita Project (Opsional)
        </label>
        <textarea
          id="new-proj-synopsis"
          className="textarea"
          style={{ minHeight: 68 }}
          value={synopsis}
          onChange={(e) => setSynopsis(e.target.value)}
          placeholder="Catatan alur besar drama untuk menjaga konsistensi antar episode..."
        />
      </div>

      <div className="form-row-3">
        <div className="field">
          <label className="field-label" htmlFor="new-proj-genre">
            Genre Dracin
          </label>
          <select
            id="new-proj-genre"
            className="select"
            value={genre}
            onChange={(e) => setGenre(e.target.value as GenrePresetId)}
          >
            {GENRE_PRESETS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="new-proj-style">
            Gaya Visual Utama
          </label>
          <select
            id="new-proj-style"
            className="select"
            value={visualStyle}
            onChange={(e) => setVisualStyle(e.target.value as VisualStyleId)}
          >
            {VISUAL_STYLES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="new-proj-ratio">
            Rasio Frame
          </label>
          <select
            id="new-proj-ratio"
            className="select mono"
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
          >
            {ASPECT_RATIOS.map((r) => (
              <option key={r} value={r}>
                {r === '9:16'
                  ? '9:16 (Vertical Reels / TikTok)'
                  : r === '16:9'
                    ? '16:9 (Widescreen)'
                    : r}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row-2">
        <div className="field">
          <label className="field-label" htmlFor="new-proj-img">
            Target AI Generator Gambar
          </label>
          <select
            id="new-proj-img"
            className="select"
            value={imageTarget}
            onChange={(e) => setImageTarget(e.target.value as ImageTargetId)}
          >
            {IMAGE_TARGETS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="new-proj-vid">
            Target AI Generator Video
          </label>
          <select
            id="new-proj-vid"
            className="select"
            value={videoTarget}
            onChange={(e) => setVideoTarget(e.target.value as VideoTargetId)}
          >
            {VIDEO_TARGETS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          paddingTop: 4,
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={14} /> Impor Backup (.json)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={handleImportJson}
          />
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {mode === 'modal' && onCancel && (
            <button type="button" className="btn" onClick={onCancel}>
              Batal
            </button>
          )}
          <button type="submit" className="btn btn-primary">
            <Plus size={15} /> Buat Project &amp; Mulai Episode 1
          </button>
        </div>
      </div>
    </form>
  );

  if (mode === 'modal') {
    return (
      <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Buat Project Baru">
        <div style={{ width: '100%', maxWidth: 720 }}>{formContent}</div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-well)',
        display: 'grid',
        placeItems: 'center',
        padding: '24px 16px',
      }}
    >
      <div style={{ width: '100%', maxWidth: 740 }}>{formContent}</div>
    </div>
  );
}
