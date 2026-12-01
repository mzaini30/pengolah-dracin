import { X } from 'lucide-react';
import type { ByokConfig } from '../types/dracin';

interface ByokModalProps {
  open: boolean;
  config: ByokConfig;
  onChange: (next: ByokConfig) => void;
  onClose: () => void;
}

export function ByokModal({ open, config, onChange, onClose }: ByokModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="byok-title">
      <div className="modal-panel">
        <div className="pane-header">
          <h2 id="byok-title" className="pane-title">
            Pengaturan AI Breakdown Opsional (BYOK)
          </h2>
          <button
            type="button"
            className="btn btn-xs"
            onClick={onClose}
            aria-label="Tutup dialog"
          >
            <X size={14} />
          </button>
        </div>

        <div className="pane-scroll">
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Website ini bekerja <strong>100% tanpa API key</strong> memakai kamus dracin &amp;
            mesin kompilasi lokal. Jika ingin menerjemahkan novel/naskah panjang secara otomatis
            memakai LLM sendiri, masukkan kunci API Anda di sini (hanya tersimpan di browser lokal).
          </p>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => onChange({ ...config, enabled: e.target.checked })}
            />
            <span style={{ fontSize: 13, fontWeight: 600 }}>
              Aktifkan AI Smart Breakdown (BYOK)
            </span>
          </label>

          <div className="field">
            <label className="field-label" htmlFor="byok-provider">
              Provider API
            </label>
            <select
              id="byok-provider"
              className="select"
              value={config.provider}
              onChange={(e) =>
                onChange({
                  ...config,
                  provider: e.target.value as 'gemini' | 'openai_compatible',
                })
              }
            >
              <option value="gemini">Google Gemini API</option>
              <option value="openai_compatible">OpenAI-Compatible (OpenAI / Groq / DeepSeek)</option>
            </select>
          </div>

          {config.provider === 'openai_compatible' && (
            <div className="field">
              <label className="field-label" htmlFor="byok-endpoint">
                Endpoint URL
              </label>
              <input
                id="byok-endpoint"
                className="input mono"
                value={config.endpoint}
                onChange={(e) => onChange({ ...config, endpoint: e.target.value })}
                placeholder="https://api.openai.com/v1/chat/completions"
              />
            </div>
          )}

          <div className="field">
            <label className="field-label" htmlFor="byok-model">
              Nama Model
            </label>
            <input
              id="byok-model"
              className="input mono"
              value={config.model}
              onChange={(e) => onChange({ ...config, model: e.target.value })}
              placeholder={
                config.provider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini'
              }
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="byok-key">
              API Key
            </label>
            <input
              id="byok-key"
              type="password"
              className="input mono"
              value={config.apiKey}
              onChange={(e) => onChange({ ...config, apiKey: e.target.value })}
              placeholder="Tempel API key di sini..."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Simpan &amp; Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
