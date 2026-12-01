import { useState } from 'react';
import { Check, Copy, Plus, Trash2, UserPlus } from 'lucide-react';
import { CAST_RIBBON_PALETTE } from '../data/presets';
import type { Character, CharacterRole } from '../types/dracin';
import { buildCharacterAnchor } from '../utils/promptCompiler';

interface CastBibleViewProps {
  characters: Character[];
  onChange: (characters: Character[]) => void;
}

const ROLE_OPTIONS: Array<{ value: CharacterRole; label: string }> = [
  { value: 'ML', label: 'Male Lead (ML / CEO / Pendekar)' },
  { value: 'FL', label: 'Female Lead (FL)' },
  { value: 'Antagonist', label: 'Antagonis / Rival' },
  { value: 'Supporting', label: 'Pendukung / Tetua / Pelayan' },
];

export function CastBibleView({ characters, onChange }: CastBibleViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleAdd = () => {
    const color =
      CAST_RIBBON_PALETTE[characters.length % CAST_RIBBON_PALETTE.length];
    const next: Character = {
      id: `char-${Date.now()}`,
      name: `Karakter ${characters.length + 1}`,
      role: 'Supporting',
      ribbonColor: color,
      ageEthnicity: '25yo Chinese character',
      faceHair: 'expressive dark eyes, neat traditional or modern hairstyle',
      wardrobe: 'tailored period or modern luxury outfit',
      consistencyRef: '',
      notes: '',
    };
    onChange([...characters, next]);
  };

  const handleUpdate = (id: string, patch: Partial<Character>) => {
    onChange(characters.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleRemove = (id: string) => {
    onChange(characters.filter((c) => c.id !== id));
  };

  const handleCopyAnchor = async (char: Character) => {
    const anchor = buildCharacterAnchor(char);
    const full = char.consistencyRef.trim().startsWith('http')
      ? `${anchor} --cref ${char.consistencyRef.trim()} --cw 85`
      : anchor;
    await navigator.clipboard.writeText(full);
    setCopiedId(char.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="section-heading">Bible Karakter &amp; Konsistensi Wajah</h1>
          <p className="section-desc">
            Kunci ciri wajah, gaya rambut, busana, serta tautan referensi{' '}
            <span className="mono">--cref</span> sekali saja di sini. Setiap kali karakter dipilih
            di dalam shot, deskripsi fisiknya otomatis masuk ke prompt agar wajah tidak berubah-ubah.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleAdd}>
          <UserPlus size={15} />
          Tambah Karakter
        </button>
      </div>

      {characters.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Belum ada karakter. Tambahkan Male Lead, Female Lead, atau Antagonis terlebih dahulu.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleAdd}>
            <Plus size={14} /> Tambah Karakter Pertama
          </button>
        </div>
      ) : (
        <div className="roster-grid">
          {characters.map((char) => (
            <article key={char.id} className="character-card">
              <div
                className="character-ribbon-bar"
                style={{ backgroundColor: char.ribbonColor }}
              />
              <div className="character-card-body">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      className="cast-dot"
                      style={{ backgroundColor: char.ribbonColor, width: 10, height: 10 }}
                    />
                    <strong style={{ fontSize: 15 }}>{char.name || 'Tanpa Nama'}</strong>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      className={`btn btn-xs ${
                        copiedId === char.id ? 'btn-copied' : ''
                      }`}
                      onClick={() => handleCopyAnchor(char)}
                      title="Salin string konsistensi karakter ini"
                    >
                      {copiedId === char.id ? (
                        <>
                          <Check size={12} /> Disalin
                        </>
                      ) : (
                        <>
                          <Copy size={12} /> Salin Anchor
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn btn-xs btn-danger"
                      onClick={() => handleRemove(char.id)}
                      aria-label={`Hapus ${char.name}`}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label className="field-label">Nama Karakter</label>
                    <input
                      className="input"
                      value={char.name}
                      onChange={(e) =>
                        handleUpdate(char.id, { name: e.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Peran</label>
                    <select
                      className="select"
                      value={char.role}
                      onChange={(e) =>
                        handleUpdate(char.id, {
                          role: e.target.value as CharacterRole,
                        })
                      }
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label className="field-label">
                    Usia, Etnis &amp; Postur (English Prompt)
                  </label>
                  <input
                    className="input"
                    value={char.ageEthnicity}
                    onChange={(e) =>
                      handleUpdate(char.id, { ageEthnicity: e.target.value })
                    }
                    placeholder="28yo tall Chinese male billionaire CEO"
                  />
                </div>

                <div className="field">
                  <label className="field-label">
                    Wajah &amp; Rambut Terkunci (English Prompt)
                  </label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 58 }}
                    value={char.faceHair}
                    onChange={(e) =>
                      handleUpdate(char.id, { faceHair: e.target.value })
                    }
                  />
                </div>

                <div className="field">
                  <label className="field-label">
                    Kostum / Busana Episode Ini (English Prompt)
                  </label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 58 }}
                    value={char.wardrobe}
                    onChange={(e) =>
                      handleUpdate(char.id, { wardrobe: e.target.value })
                    }
                  />
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label className="field-label">
                      Link --cref / Ref Gambar (Opsional)
                    </label>
                    <input
                      className="input mono"
                      value={char.consistencyRef}
                      onChange={(e) =>
                        handleUpdate(char.id, { consistencyRef: e.target.value })
                      }
                      placeholder="https://... (Midjourney --cref)"
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Warna Pita Timeline</label>
                    <div className="chip-wrap" style={{ paddingTop: 4 }}>
                      {CAST_RIBBON_PALETTE.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() =>
                            handleUpdate(char.id, { ribbonColor: hex })
                          }
                          aria-label={`Pilih warna ${hex}`}
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: '50%',
                            border:
                              char.ribbonColor === hex
                                ? '2px solid var(--text-primary)'
                                : '1px solid var(--border-strong)',
                            backgroundColor: hex,
                            cursor: 'pointer',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
