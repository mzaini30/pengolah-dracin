import { useState } from 'react';
import { Check, Copy, MapPinPlus, Plus, Trash2 } from 'lucide-react';
import type { LocationSet } from '../types/dracin';

interface LocationsViewProps {
  locations: LocationSet[];
  onChange: (locations: LocationSet[]) => void;
}

const LOCATION_PRESETS: Array<Omit<LocationSet, 'id'>> = [
  {
    name: 'Kantor CEO Malam Hujan',
    eraTag: 'Modern Luxury',
    environment:
      'sleek minimalist high-rise executive office, dark mahogany desk, rain-streaked glass curtain wall overlooking glowing Shanghai city skyline',
    lightingWeather: 'cool rain blue ambient mixed with warm tungsten desk lamp',
    colorPalette: 'charcoal, slate blue, warm amber',
  },
  {
    name: 'Kamar Rumah Sakit VIP',
    eraTag: 'Modern Drama',
    environment:
      'quiet luxury VIP hospital room, crisp white linen bed, glass vase with lilies, subtle medical monitor glow by bedside',
    lightingWeather: 'soft overcast daylight through sheer curtains',
    colorPalette: 'sterile ivory, muted sage, cool silver',
  },
  {
    name: 'Aula Takhta Istana Malam',
    eraTag: 'Historical Palace',
    environment:
      'grand imperial Chinese throne hall, towering crimson lacquered pillars, carved golden dragon screens, flickering silk lanterns',
    lightingWeather: 'dramatic warm candlelight and smoky incense haze',
    colorPalette: 'cinnabar red, imperial gold, deep shadow',
  },
];

export function LocationsView({ locations, onChange }: LocationsViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleAddBlank = () => {
    const next: LocationSet = {
      id: `loc-${Date.now()}`,
      name: `Lokasi Baru ${locations.length + 1}`,
      eraTag: 'Modern / Period',
      environment: 'detailed Chinese drama interior or exterior setting',
      lightingWeather: 'dramatic cinematic key lighting with soft rim highlight',
      colorPalette: 'deep slate, warm amber highlights',
    };
    onChange([...locations, next]);
  };

  const handleAddPreset = (preset: Omit<LocationSet, 'id'>) => {
    onChange([...locations, { ...preset, id: `loc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` }]);
  };

  const handleUpdate = (id: string, patch: Partial<LocationSet>) => {
    onChange(locations.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const handleDelete = (id: string) => {
    onChange(locations.filter((l) => l.id !== id));
  };

  const handleCopyLoc = async (loc: LocationSet) => {
    const text = `${loc.environment}, ${loc.lightingWeather}, color palette: ${loc.colorPalette}`;
    await navigator.clipboard.writeText(text);
    setCopiedId(loc.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="section-heading">Set Lokasi &amp; Pencahayaan</h1>
          <p className="section-desc">
            Simpan latar adegan yang sering dipakai ulang (Aula Gala, Penthouse, Istana, Tebing)
            agar pencahayaan dan arsitektur tetap seragam di seluruh shot.
          </p>
        </div>
        <div className="chip-wrap">
          {LOCATION_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              className="btn btn-sm"
              onClick={() => handleAddPreset(preset)}
            >
              <Plus size={13} /> {preset.name}
            </button>
          ))}
          <button type="button" className="btn btn-primary" onClick={handleAddBlank}>
            <MapPinPlus size={15} /> Lokasi Kustom
          </button>
        </div>
      </div>

      {locations.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Belum ada lokasi tersimpan. Gunakan preset di atas atau buat lokasi baru.
          </p>
        </div>
      ) : (
        <div className="roster-grid">
          {locations.map((loc) => (
            <article key={loc.id} className="surface-panel">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <strong style={{ fontSize: 15 }}>{loc.name}</strong>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className={`btn btn-xs ${copiedId === loc.id ? 'btn-copied' : ''}`}
                    onClick={() => handleCopyLoc(loc)}
                  >
                    {copiedId === loc.id ? (
                      <>
                        <Check size={12} /> Disalin
                      </>
                    ) : (
                      <>
                        <Copy size={12} /> Salin Set
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-xs btn-danger"
                    onClick={() => handleDelete(loc.id)}
                    aria-label={`Hapus lokasi ${loc.name}`}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              <div className="form-row-2">
                <div className="field">
                  <label className="field-label">Nama Set Lokasi</label>
                  <input
                    className="input"
                    value={loc.name}
                    onChange={(e) => handleUpdate(loc.id, { name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label">Tag Era</label>
                  <input
                    className="input"
                    value={loc.eraTag}
                    onChange={(e) => handleUpdate(loc.id, { eraTag: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label">
                  Detail Arsitektur &amp; Properti (English Prompt)
                </label>
                <textarea
                  className="textarea"
                  value={loc.environment}
                  onChange={(e) =>
                    handleUpdate(loc.id, { environment: e.target.value })
                  }
                />
              </div>

              <div className="field">
                <label className="field-label">
                  Pencahayaan &amp; Cuaca (English Prompt)
                </label>
                <input
                  className="input"
                  value={loc.lightingWeather}
                  onChange={(e) =>
                    handleUpdate(loc.id, { lightingWeather: e.target.value })
                  }
                />
              </div>

              <div className="field">
                <label className="field-label">Palet Warna</label>
                <input
                  className="input"
                  value={loc.colorPalette}
                  onChange={(e) =>
                    handleUpdate(loc.id, { colorPalette: e.target.value })
                  }
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
