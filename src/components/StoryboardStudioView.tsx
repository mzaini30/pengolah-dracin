import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  CopyPlus,
  Film,
  Image as ImageIcon,
  Layers,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  CAMERA_MOVES,
  DRACIN_TROPE_CHIPS,
  FRAMING_OPTIONS,
  IMAGE_TARGETS,
  VIDEO_TARGETS,
} from '../data/presets';
import type {
  BeatType,
  CameraMoveId,
  DracinProject,
  Episode,
  FramingId,
  Shot,
} from '../types/dracin';
import { compileShotPrompts } from '../utils/promptCompiler';

interface StoryboardStudioViewProps {
  project: DracinProject;
  episode: Episode;
  selectedShotId: string;
  onSelectShot: (id: string) => void;
  onUpdateShot: (shotId: string, patch: Partial<Shot>) => void;
  onAddShot: () => void;
  onDuplicateShot: (shotId: string) => void;
  onDeleteShot: (shotId: string) => void;
  onMoveShot: (shotId: string, direction: -1 | 1) => void;
  onGoToScript: () => void;
}

const BEAT_LABELS: Record<BeatType, string> = {
  hook: 'Hook Pembuka',
  confrontation: 'Konfrontasi',
  dialogue: 'Dialog Emosi',
  twist: 'Plot Twist',
  cliffhanger: 'Cliffhanger',
  transition: 'Transisi',
};

export function StoryboardStudioView({
  project,
  episode,
  selectedShotId,
  onSelectShot,
  onUpdateShot,
  onAddShot,
  onDuplicateShot,
  onDeleteShot,
  onMoveShot,
  onGoToScript,
}: StoryboardStudioViewProps) {
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'done'>('all');
  const [recentCopy, setRecentCopy] = useState<
    'image' | 'negative' | 'video' | 'bundle' | null
  >(null);

  const filteredShots = useMemo(() => {
    return episode.shots.filter((s) => {
      const isDone = s.copiedImage && s.copiedVideo;
      if (filterStatus === 'pending') return !isDone;
      if (filterStatus === 'done') return isDone;
      return true;
    });
  }, [episode.shots, filterStatus]);

  const activeShot =
    episode.shots.find((s) => s.id === selectedShotId) ?? episode.shots[0];

  const compiled = useMemo(() => {
    if (!activeShot) return null;
    return compileShotPrompts(project, activeShot);
  }, [project, activeShot]);

  const imgTargetMeta = IMAGE_TARGETS.find((t) => t.id === project.imageTarget);
  const vidTargetMeta = VIDEO_TARGETS.find((t) => t.id === project.videoTarget);

  const handleCopy = async (
    kind: 'image' | 'negative' | 'video' | 'bundle',
    text: string,
  ) => {
    if (!activeShot) return;
    await navigator.clipboard.writeText(text);
    setRecentCopy(kind);
    setTimeout(() => setRecentCopy(null), 1800);

    if (kind === 'image') {
      onUpdateShot(activeShot.id, {
        copiedImage: true,
        status: activeShot.copiedVideo ? 'done' : 'image_copied',
      });
    } else if (kind === 'video') {
      onUpdateShot(activeShot.id, {
        copiedVideo: true,
        status: activeShot.copiedImage ? 'done' : 'video_copied',
      });
    } else if (kind === 'bundle') {
      onUpdateShot(activeShot.id, {
        copiedImage: true,
        copiedVideo: true,
        status: 'done',
      });
    }
  };

  const toggleCharacter = (charId: string) => {
    if (!activeShot) return;
    const exists = activeShot.characterIds.includes(charId);
    const nextIds = exists
      ? activeShot.characterIds.filter((id) => id !== charId)
      : [...activeShot.characterIds, charId];
    onUpdateShot(activeShot.id, { characterIds: nextIds });
  };

  const ratioClass =
    project.aspectRatio === '9:16'
      ? 'ratio-9-16'
      : project.aspectRatio === '16:9'
        ? 'ratio-16-9'
        : project.aspectRatio === '3:4'
          ? 'ratio-3-4'
          : 'ratio-1-1';

  if (!activeShot || !compiled) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <strong style={{ fontSize: 16 }}>
            EP {String(episode.episodeNumber).padStart(2, '0')} — {episode.title} belum memiliki shot
          </strong>
          <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: '56ch' }}>
            Mulai dengan menulis atau menempel naskah di Pengolah Naskah untuk memecah adegan
            otomatis, atau tambah shot pertama secara manual di sini.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
            <button type="button" className="btn btn-primary" onClick={onGoToScript}>
              Buka Pengolah Naskah
            </button>
            <button type="button" className="btn" onClick={onAddShot}>
              <Plus size={15} /> Tambah Shot Manual
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeIndex = episode.shots.findIndex((s) => s.id === activeShot.id);

  return (
    <div className="studio-grid">
      {/* LEFT RAIL: SHOT SEQUENCE */}
      <aside className="rail-column" aria-label="Urutan Shot">
        <div className="pane-header">
          <h2 className="pane-title">
            <Layers size={15} />
            Urutan Shot ({episode.shots.length})
          </h2>
          <button
            type="button"
            className="btn btn-primary btn-xs"
            onClick={onAddShot}
          >
            <Plus size={13} /> Shot
          </button>
        </div>

        <div
          style={{
            padding: '8px 10px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            gap: '4px',
          }}
        >
          {(['all', 'pending', 'done'] as const).map((key) => (
            <button
              key={key}
              type="button"
              className={`segmented-btn ${filterStatus === key ? 'is-active' : ''}`}
              aria-pressed={filterStatus === key}
              onClick={() => setFilterStatus(key)}
              style={{ flex: 1, fontSize: 11 }}
            >
              {key === 'all' ? 'Semua' : key === 'pending' ? 'Antri' : 'Disalin'}
            </button>
          ))}
        </div>

        <div className="shot-list">
          {filteredShots.map((shot) => {
            const isActive = shot.id === activeShot.id;
            const castList = project.characters.filter((c) =>
              shot.characterIds.includes(c.id),
            );
            return (
              <button
                key={shot.id}
                type="button"
                className={`shot-item ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelectShot(shot.id)}
              >
                <div className="shot-item-top">
                  <span className="shot-code">{shot.code}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span className="shot-meta-mono">
                      {shot.framing} · {shot.durationSec}s
                    </span>
                    <span
                      className={`copy-flag ${shot.copiedImage ? 'is-done' : ''}`}
                      title="Status salin prompt gambar"
                    >
                      IMG
                    </span>
                    <span
                      className={`copy-flag ${shot.copiedVideo ? 'is-done' : ''}`}
                      title="Status salin prompt video"
                    >
                      VID
                    </span>
                  </div>
                </div>

                <div className="shot-snippet">
                  {shot.actionId || 'Belum ada deskripsi adegan...'}
                </div>

                {castList.length > 0 && (
                  <div className="shot-badges">
                    {castList.map((c) => (
                      <span key={c.id} className="cast-pill">
                        <span
                          className="cast-dot"
                          style={{ backgroundColor: c.ribbonColor }}
                        />
                        {c.name}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {/* CENTER INSPECTOR: SHOT DIRECTION & CONTINUITY */}
      <section className="inspector-column" aria-label="Inspektor Shot">
        <div className="pane-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="shot-code" style={{ fontSize: 14 }}>
              {activeShot.code}
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
              {activeShot.sceneTitle}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="btn btn-xs"
              disabled={activeIndex <= 0}
              onClick={() => onMoveShot(activeShot.id, -1)}
              title="Naikkan urutan shot"
              aria-label="Naikkan urutan shot"
            >
              <ArrowUp size={12} />
            </button>
            <button
              type="button"
              className="btn btn-xs"
              disabled={activeIndex >= episode.shots.length - 1}
              onClick={() => onMoveShot(activeShot.id, 1)}
              title="Turunkan urutan shot"
              aria-label="Turunkan urutan shot"
            >
              <ArrowDown size={12} />
            </button>
            <button
              type="button"
              className="btn btn-xs"
              onClick={() => onDuplicateShot(activeShot.id)}
              title="Duplikasi shot"
              aria-label="Duplikasi shot"
            >
              <CopyPlus size={12} />
            </button>
            {episode.shots.length > 1 && (
              <button
                type="button"
                className="btn btn-xs btn-danger"
                onClick={() => onDeleteShot(activeShot.id)}
                title="Hapus shot"
                aria-label="Hapus shot"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        </div>

        <div className="pane-scroll">
          {/* Monitor Guide */}
          <div className="monitor-card">
            <div className={`aspect-frame-box ${ratioClass}`}>
              <div className="safe-guide-grid" />
              <span className="aspect-frame-label">{project.aspectRatio}</span>
              <span
                className="mono"
                style={{ fontSize: 9, color: 'var(--text-secondary)', zIndex: 1 }}
              >
                {activeShot.framing}
              </span>
            </div>
            <div className="monitor-summary">
              <div className="monitor-summary-title">
                {FRAMING_OPTIONS.find((f) => f.id === activeShot.framing)?.label} ·{' '}
                {CAMERA_MOVES.find((c) => c.id === activeShot.cameraMove)?.shortLabel}
              </div>
              <div className="monitor-summary-sub">
                {activeShot.videoMode === 'i2v'
                  ? 'Mode Video: Image-to-Video (gerakkan frame gambar hasil AI)'
                  : 'Mode Video: Text-to-Video (bangun adegan penuh dari teks)'}
              </div>
              <div className="shot-badges" style={{ marginTop: 4 }}>
                <span className="target-tag">{BEAT_LABELS[activeShot.beatType]}</span>
                <span className="target-tag tabular">{activeShot.durationSec}s</span>
              </div>
            </div>
          </div>

          {/* Scene & Beat Row */}
          <div className="form-row-3">
            <div className="field">
              <label className="field-label" htmlFor="shot-scene">
                Nama Adegan
              </label>
              <input
                id="shot-scene"
                className="input"
                value={activeShot.sceneTitle}
                onChange={(e) =>
                  onUpdateShot(activeShot.id, { sceneTitle: e.target.value })
                }
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="shot-beat">
                Jenis Beat
              </label>
              <select
                id="shot-beat"
                className="select"
                value={activeShot.beatType}
                onChange={(e) =>
                  onUpdateShot(activeShot.id, {
                    beatType: e.target.value as BeatType,
                  })
                }
              >
                {Object.entries(BEAT_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="shot-dur">
                Durasi (detik)
              </label>
              <input
                id="shot-dur"
                type="number"
                min={2}
                max={15}
                className="input mono tabular"
                value={activeShot.durationSec}
                onChange={(e) =>
                  onUpdateShot(activeShot.id, {
                    durationSec: Math.max(2, Math.min(15, Number(e.target.value) || 5)),
                  })
                }
              />
            </div>
          </div>

          {/* Cast & Location Continuity */}
          <div className="field">
            <span className="field-label">
              <span>Pemeran dalam Shot (Kunci Wajah &amp; Kostum)</span>
              <span className="field-hint">Klik untuk aktif/nonaktif</span>
            </span>
            <div className="chip-wrap">
              {project.characters.map((char) => {
                const selected = activeShot.characterIds.includes(char.id);
                return (
                  <button
                    key={char.id}
                    type="button"
                    className={`toggle-chip ${selected ? 'is-selected' : ''}`}
                    onClick={() => toggleCharacter(char.id)}
                  >
                    <span
                      className="cast-dot"
                      style={{ backgroundColor: char.ribbonColor }}
                    />
                    {char.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label className="field-label" htmlFor="shot-location">
                Set Lokasi
              </label>
              <select
                id="shot-location"
                className="select"
                value={activeShot.locationId ?? ''}
                onChange={(e) =>
                  onUpdateShot(activeShot.id, {
                    locationId: e.target.value || null,
                  })
                }
              >
                <option value="">-- Tanpa set khusus --</option>
                {project.locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="shot-light">
                Override Cahaya (Opsional)
              </label>
              <input
                id="shot-light"
                className="input"
                value={activeShot.lightingOverride}
                onChange={(e) =>
                  onUpdateShot(activeShot.id, { lightingOverride: e.target.value })
                }
                placeholder="Kosongkan untuk ikuti Set Lokasi"
              />
            </div>
          </div>

          {/* Quick Dracin Trope Chips */}
          <div className="field">
            <span className="field-label">
              <span>Preset Trope Dracin Cepat</span>
              <span className="field-hint">Isi aksi &amp; kamera 1 klik</span>
            </span>
            <div className="chip-wrap">
              {DRACIN_TROPE_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  className="btn btn-xs"
                  onClick={() =>
                    onUpdateShot(activeShot.id, {
                      actionId: chip.actionId,
                      framing: chip.framing,
                      cameraMove: chip.cameraMove,
                      sfxAudio: chip.sfx,
                      actionEnOverride: '',
                    })
                  }
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Description */}
          <div className="field">
            <label className="field-label" htmlFor="shot-action-id">
              <span>Aksi &amp; Ekspresi Adegan (Bahasa Indonesia)</span>
              <span className="field-hint">Otomatis diterjemahkan ke Inggris</span>
            </label>
            <textarea
              id="shot-action-id"
              className="textarea"
              value={activeShot.actionId}
              onChange={(e) =>
                onUpdateShot(activeShot.id, { actionId: e.target.value })
              }
              placeholder="Contoh: CEO menatap tajam lalu melempar kartu hitam ke meja..."
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="shot-action-en">
              <span>Aksi Inggris (Opsional — Override Manual)</span>
              <span className="field-hint">
                Otomatis: {compiled.translatedActionPreview.slice(0, 42)}...
              </span>
            </label>
            <input
              id="shot-action-en"
              className="input"
              value={activeShot.actionEnOverride}
              onChange={(e) =>
                onUpdateShot(activeShot.id, { actionEnOverride: e.target.value })
              }
              placeholder="Biarkan kosong untuk terjemahan otomatis kamus dracin"
            />
          </div>

          {/* Camera & Video Motion */}
          <div className="form-row-2">
            <div className="field">
              <label className="field-label" htmlFor="shot-framing">
                Framing / Sudut Kamera
              </label>
              <select
                id="shot-framing"
                className="select"
                value={activeShot.framing}
                onChange={(e) =>
                  onUpdateShot(activeShot.id, {
                    framing: e.target.value as FramingId,
                  })
                }
              >
                {FRAMING_OPTIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="shot-move">
                Gerakan Kamera (Video AI)
              </label>
              <select
                id="shot-move"
                className="select"
                value={activeShot.cameraMove}
                onChange={(e) =>
                  onUpdateShot(activeShot.id, {
                    cameraMove: e.target.value as CameraMoveId,
                  })
                }
              >
                {CAMERA_MOVES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row-3">
            <div className="field">
              <span className="field-label">Mode Video AI</span>
              <div className="segmented">
                <button
                  type="button"
                  className="segmented-btn"
                  aria-pressed={activeShot.videoMode === 'i2v'}
                  onClick={() => onUpdateShot(activeShot.id, { videoMode: 'i2v' })}
                >
                  I2V (Start Frame)
                </button>
                <button
                  type="button"
                  className="segmented-btn"
                  aria-pressed={activeShot.videoMode === 't2v'}
                  onClick={() => onUpdateShot(activeShot.id, { videoMode: 't2v' })}
                >
                  T2V
                </button>
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="shot-intensity">
                Intensitas Gerak
              </label>
              <select
                id="shot-intensity"
                className="select"
                value={activeShot.motionIntensity}
                onChange={(e) =>
                  onUpdateShot(activeShot.id, {
                    motionIntensity: e.target.value as
                      | 'subtle'
                      | 'moderate'
                      | 'dramatic',
                  })
                }
              >
                <option value="subtle">Halus (Mikro Ekspresi)</option>
                <option value="moderate">Sedang (Natural)</option>
                <option value="dramatic">Dramatis (Aksi Kuat)</option>
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="shot-speed">
                Tempo Video
              </label>
              <select
                id="shot-speed"
                className="select"
                value={activeShot.motionSpeed}
                onChange={(e) =>
                  onUpdateShot(activeShot.id, {
                    motionSpeed: e.target.value as 'slowmo' | 'normal' | 'fast',
                  })
                }
              >
                <option value="slowmo">Slow-Mo 0.5x</option>
                <option value="normal">Normal 1x</option>
                <option value="fast">Cepat / Impact</option>
              </select>
            </div>
          </div>

          {/* Dialogue & Audio */}
          <div className="form-row-2">
            <div className="field">
              <label className="field-label" htmlFor="shot-dialogue">
                Dialog / Voiceover (Opsional)
              </label>
              <input
                id="shot-dialogue"
                className="input"
                value={activeShot.dialogue}
                onChange={(e) =>
                  onUpdateShot(activeShot.id, { dialogue: e.target.value })
                }
                placeholder="Kalimat dialog untuk lip-sync / Veo 3..."
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="shot-sfx">
                SFX / Musik Latar (Opsional)
              </label>
              <input
                id="shot-sfx"
                className="input"
                value={activeShot.sfxAudio}
                onChange={(e) =>
                  onUpdateShot(activeShot.id, { sfxAudio: e.target.value })
                }
                placeholder="Contoh: rain, echoing slap, guzheng..."
              />
            </div>
          </div>
        </div>
      </section>

      {/* RIGHT OUTPUT BAY: DUAL PROMPT GENERATOR */}
      <aside className="output-column" aria-label="Output Prompt Gambar dan Video">
        <div className="pane-header">
          <h2 className="pane-title">Output Prompt Siap Salin</h2>
          <button
            type="button"
            className={`btn btn-sm ${
              recentCopy === 'bundle' ? 'btn-copied' : 'btn-primary'
            }`}
            onClick={() =>
              handleCopy(
                'bundle',
                `[IMAGE PROMPT - ${imgTargetMeta?.shortLabel}]\n${compiled.imagePrompt}\n\n[NEGATIVE PROMPT]\n${compiled.negativePrompt}\n\n[VIDEO PROMPT - ${vidTargetMeta?.shortLabel} (${activeShot.videoMode.toUpperCase()})]\n${compiled.videoPrompt}${
                  compiled.audioCue ? `\n\n[AUDIO/DIALOGUE]\n${compiled.audioCue}` : ''
                }`,
              )
            }
          >
            {recentCopy === 'bundle' ? (
              <>
                <Check size={14} /> Paket Disalin
              </>
            ) : (
              <>
                <Copy size={14} /> Salin Paket Lengkap
              </>
            )}
          </button>
        </div>

        <div className="pane-scroll">
          {/* 1. IMAGE PROMPT BAY */}
          <div className={`prompt-bay ${activeShot.copiedImage ? 'is-copied' : ''}`}>
            <div className="prompt-bay-header">
              <span className="prompt-bay-title">
                <ImageIcon size={15} />
                1. Prompt AI Gambar
                <span className="target-tag">{imgTargetMeta?.shortLabel}</span>
              </span>
              <button
                type="button"
                className={`btn btn-sm ${
                  recentCopy === 'image'
                    ? 'btn-copied'
                    : activeShot.copiedImage
                      ? 'btn-copied'
                      : 'btn-primary'
                }`}
                onClick={() => handleCopy('image', compiled.imagePrompt)}
              >
                {recentCopy === 'image' ? (
                  <>
                    <Check size={14} /> Tersalin!
                  </>
                ) : activeShot.copiedImage ? (
                  <>
                    <Check size={14} /> Salin Ulang
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Salin Gambar
                  </>
                )}
              </button>
            </div>

            <pre className="prompt-code-box">{compiled.imagePrompt}</pre>

            <div className="prompt-bay-footer">
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                {imgTargetMeta?.hint}
              </span>
              {activeShot.customImagePrompt && (
                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() =>
                    onUpdateShot(activeShot.id, { customImagePrompt: '' })
                  }
                >
                  <RotateCcw size={11} /> Reset Otomatis
                </button>
              )}
            </div>
          </div>

          {/* 2. NEGATIVE PROMPT BAY */}
          <div className="prompt-bay">
            <div className="prompt-bay-header">
              <span className="prompt-bay-title">
                Negative Prompt (Anti-Cacat Wajah/Era)
              </span>
              <button
                type="button"
                className={`btn btn-xs ${
                  recentCopy === 'negative' ? 'btn-copied' : ''
                }`}
                onClick={() => handleCopy('negative', compiled.negativePrompt)}
              >
                {recentCopy === 'negative' ? (
                  <>
                    <Check size={12} /> Tersalin
                  </>
                ) : (
                  <>
                    <Copy size={12} /> Salin Negative
                  </>
                )}
              </button>
            </div>
            <pre
              className="prompt-code-box"
              style={{ color: 'var(--text-secondary)', fontSize: 11.5 }}
            >
              {compiled.negativePrompt}
            </pre>
          </div>

          {/* 3. VIDEO PROMPT BAY */}
          <div className={`prompt-bay ${activeShot.copiedVideo ? 'is-copied' : ''}`}>
            <div className="prompt-bay-header">
              <span className="prompt-bay-title">
                <Film size={15} />
                2. Prompt AI Video
                <span className="target-tag">
                  {vidTargetMeta?.shortLabel} · {activeShot.videoMode.toUpperCase()}
                </span>
              </span>
              <button
                type="button"
                className={`btn btn-sm ${
                  recentCopy === 'video'
                    ? 'btn-copied'
                    : activeShot.copiedVideo
                      ? 'btn-copied'
                      : 'btn-primary'
                }`}
                onClick={() => handleCopy('video', compiled.videoPrompt)}
              >
                {recentCopy === 'video' ? (
                  <>
                    <Check size={14} /> Tersalin!
                  </>
                ) : activeShot.copiedVideo ? (
                  <>
                    <Check size={14} /> Salin Ulang
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Salin Video
                  </>
                )}
              </button>
            </div>

            <pre className="prompt-code-box">{compiled.videoPrompt}</pre>

            <div className="prompt-bay-footer">
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                {vidTargetMeta?.hint}
              </span>
              {activeShot.customVideoPrompt && (
                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() =>
                    onUpdateShot(activeShot.id, { customVideoPrompt: '' })
                  }
                >
                  <RotateCcw size={11} /> Reset Otomatis
                </button>
              )}
            </div>
          </div>

          {/* 4. DIALOGUE & AUDIO CUE */}
          {compiled.audioCue && (
            <div className="prompt-bay">
              <div className="prompt-bay-header">
                <span className="prompt-bay-title">
                  <Volume2 size={15} />
                  Catatan Dialog &amp; SFX (CapCut / Dubbing)
                </span>
              </div>
              <pre className="prompt-code-box" style={{ fontSize: 12 }}>
                {compiled.audioCue}
              </pre>
            </div>
          )}

          {/* Optional Direct Edit Override */}
          <details className="surface-panel" style={{ padding: '12px 14px' }}>
            <summary
              style={{
                cursor: 'pointer',
                fontSize: 12.5,
                fontWeight: 600,
                color: 'var(--text-secondary)',
              }}
            >
              Sunting Manual Prompt Gambar / Video (Kunci Kustom)
            </summary>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                marginTop: 12,
              }}
            >
              <div className="field">
                <label className="field-label">Override Prompt Gambar</label>
                <textarea
                  className="textarea textarea-mono"
                  value={activeShot.customImagePrompt}
                  onChange={(e) =>
                    onUpdateShot(activeShot.id, {
                      customImagePrompt: e.target.value,
                    })
                  }
                  placeholder="Kosongkan agar selalu terkompilasi otomatis dari inspektor..."
                />
              </div>
              <div className="field">
                <label className="field-label">Override Prompt Video</label>
                <textarea
                  className="textarea textarea-mono"
                  value={activeShot.customVideoPrompt}
                  onChange={(e) =>
                    onUpdateShot(activeShot.id, {
                      customVideoPrompt: e.target.value,
                    })
                  }
                  placeholder="Kosongkan agar selalu terkompilasi otomatis dari inspektor..."
                />
              </div>
            </div>
          </details>
        </div>
      </aside>
    </div>
  );
}
