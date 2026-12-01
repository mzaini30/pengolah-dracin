import { useState } from 'react';
import { FileText, Sparkles, Wand2 } from 'lucide-react';
import type { ByokConfig, DracinProject, Episode, Shot } from '../types/dracin';
import {
  enhanceScriptWithByok,
  parseIndonesianScriptToShots,
} from '../utils/scriptParser';

interface ScriptProcessorViewProps {
  project: DracinProject;
  episode: Episode;
  byokConfig: ByokConfig;
  onUpdateEpisode: (patch: Partial<Episode>) => void;
  onApplyShots: (shots: Shot[], mode: 'replace' | 'append') => void;
  onOpenByok: () => void;
}

const SCRIPT_TEMPLATES = [
  {
    label: 'Contoh: CEO Gala',
    text: `[ADEGAN 1 - Aula Pesta Hotel]
Lin Yue berdiri terpojok sambil memegang kontrak pernikahan, gaun malam putihnya basah terkena anggur merah.
Su Wan menampar wajah Lin Yue di depan tamu VIP. Su Wan: "Perempuan murahan sepertimu tidak pantas menginjakkan kaki di pesta ini!"
Pintu aula terbuka, Gu Chen melangkah masuk dengan jas hitam dan tatapan dingin menghentikan semua orang.`,
  },
  {
    label: 'Contoh: Istana Hujan',
    text: `[ADEGAN 1 - Paviliun Lentera Merah]
Selir Mei berlutut di lantai batu di tengah hujan deras sambil menggenggam segel giok patah.
Permaisuri Zhou berdiri di balik payung sutra merah dengan senyum licik. Permaisuri Zhou: "Tidak ada yang akan mempercayaimu di istana ini."`,
  },
];

export function ScriptProcessorView({
  project,
  episode,
  byokConfig,
  onUpdateEpisode,
  onApplyShots,
  onOpenByok,
}: ScriptProcessorViewProps) {
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleLocalParse = (mode: 'replace' | 'append') => {
    const startIdx = mode === 'append' ? episode.shots.length + 1 : 1;
    const generated = parseIndonesianScriptToShots(
      episode.rawScript,
      project.characters,
      project.locations,
      startIdx,
    );
    if (generated.length === 0) {
      setStatusMsg({
        type: 'error',
        text: 'Naskah episode masih kosong. Tulis atau tempel sinopsis/dialog terlebih dahulu.',
      });
      return;
    }
    onApplyShots(generated, mode);
    setStatusMsg({
      type: 'success',
      text: `${generated.length} shot berhasil dipecah ke EP ${String(episode.episodeNumber).padStart(2, '0')} dan otomatis dikaitkan ke Bible Karakter & Lokasi project.`,
    });
  };

  const handleAiParse = async (mode: 'replace' | 'append') => {
    if (!byokConfig.enabled || !byokConfig.apiKey.trim()) {
      onOpenByok();
      return;
    }
    setIsAiLoading(true);
    setStatusMsg(null);
    try {
      const items = await enhanceScriptWithByok(
        project,
        episode.rawScript,
        byokConfig,
      );
      if (!Array.isArray(items) || items.length === 0) {
        throw new Error('Respons AI tidak menghasilkan daftar shot.');
      }
      const startIdx = mode === 'append' ? episode.shots.length + 1 : 1;
      const mapped: Shot[] = items.map((item, idx) => {
        const num = startIdx + idx;
        return {
          id: `shot-${Date.now()}-${num}`,
          code: `SH-${String(num).padStart(2, '0')}`,
          sceneTitle: item.sceneTitle || 'Adegan 1',
          durationSec: 5,
          beatType: 'dialogue',
          characterIds: project.characters
            .filter((c) =>
              (item.actionId + ' ' + item.dialogue)
                .toLowerCase()
                .includes(c.name.toLowerCase()),
            )
            .map((c) => c.id),
          locationId: project.locations[0]?.id ?? null,
          actionId: item.actionId || '',
          actionEnOverride: item.actionEn || '',
          dialogue: item.dialogue || '',
          dialogueLang: 'id',
          sfxAudio: '',
          framing: item.framing || 'MCU',
          cameraMove: item.cameraMove || 'DOLLY_IN',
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
      });
      onApplyShots(mapped, mode);
      setStatusMsg({
        type: 'success',
        text: `AI Breakdown selesai: ${mapped.length} shot dengan terjemahan sinematik siap dipakai.`,
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memproses naskah dengan AI.',
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  const epTag = `EP ${String(episode.episodeNumber).padStart(2, '0')}`;

  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="section-heading">
            Pengolah Naskah — {epTag} ({episode.title})
          </h1>
          <p className="section-desc">
            Tulis atau tempel naskah untuk episode ini. Pemecah adegan otomatis memakai Bible
            Karakter &amp; Set Lokasi milik project <strong>{project.title}</strong> agar tetap
            konsisten di semua episode.
          </p>
        </div>
        <div className="chip-wrap">
          {SCRIPT_TEMPLATES.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              className="btn btn-sm"
              onClick={() => onUpdateEpisode({ rawScript: tpl.text })}
            >
              <FileText size={13} />
              {tpl.label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div
          className={`banner-notice ${
            statusMsg.type === 'error' ? 'is-error' : 'is-success'
          }`}
          role="status"
        >
          <span>{statusMsg.text}</span>
          <button
            type="button"
            className="btn btn-xs"
            onClick={() => setStatusMsg(null)}
          >
            Tutup
          </button>
        </div>
      )}

      <div className="surface-panel">
        <div className="form-row-2">
          <div className="field">
            <label className="field-label" htmlFor="ep-title-input">
              Judul {epTag}
            </label>
            <input
              id="ep-title-input"
              className="input"
              value={episode.title}
              onChange={(e) => onUpdateEpisode({ title: e.target.value })}
              placeholder="Contoh: Tamparan di Gala Amal"
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="ep-notes-input">
              Catatan Sambungan / Cliffhanger
            </label>
            <input
              id="ep-notes-input"
              className="input"
              value={episode.notes}
              onChange={(e) => onUpdateEpisode({ notes: e.target.value })}
              placeholder="Catatan kesinambungan dengan episode sebelumnya..."
            />
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="raw-script">
            <span>Naskah / Sinopsis / Dialog {epTag} (Bahasa Indonesia)</span>
            <span className="field-hint">
              Gunakan [ADEGAN 1 - Nama Tempat] untuk memisah babak &amp; Nama: &quot;Dialog&quot;
              untuk ucapan.
            </span>
          </label>
          <textarea
            id="raw-script"
            className="textarea"
            style={{ minHeight: '230px' }}
            value={episode.rawScript}
            onChange={(e) => onUpdateEpisode({ rawScript: e.target.value })}
            placeholder="Tempel cerita atau skrip episode ini per baris..."
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleLocalParse('append')}
            >
              <Wand2 size={15} />
              Pecah Jadi Shot (Tambah ke {epTag})
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => handleLocalParse('replace')}
            >
              Ganti Shot {epTag} dari Naskah Ini
            </button>
          </div>

          <button
            type="button"
            className="btn"
            disabled={isAiLoading}
            onClick={() => handleAiParse('append')}
            title="Opsional: gunakan Gemini / OpenAI API Key Anda sendiri"
          >
            <Sparkles size={14} />
            {isAiLoading
              ? 'Memproses dengan AI...'
              : byokConfig.enabled && byokConfig.apiKey
                ? 'AI Smart Breakdown (BYOK)'
                : 'Aktifkan AI Breakdown (Opsional)'}
          </button>
        </div>
      </div>
    </div>
  );
}
