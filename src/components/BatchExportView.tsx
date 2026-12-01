import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Upload,
} from 'lucide-react';
import type { DracinProject, Episode } from '../types/dracin';
import {
  buildBatchImagePromptsText,
  buildBatchVideoPromptsText,
  buildCsvProductionSheet,
  buildMarkdownProductionSheet,
  triggerFileDownload,
} from '../utils/exportUtils';
import { compileShotPrompts } from '../utils/promptCompiler';

interface BatchExportViewProps {
  project: DracinProject;
  episode: Episode;
  onImportProject: (imported: DracinProject) => void;
  onResetCopyFlags: () => void;
}

export function BatchExportView({
  project,
  episode,
  onImportProject,
  onResetCopyFlags,
}: BatchExportViewProps) {
  const [copiedMode, setCopiedMode] = useState<'img' | 'vid' | null>(null);
  const [exportScope, setExportScope] = useState<'episode' | 'project'>('episode');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const safeSlug =
    project.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'dracin-project';

  const epTag = `EP ${String(episode.episodeNumber).padStart(2, '0')}`;
  const episodesToExport =
    exportScope === 'project' ? project.episodes : [episode];

  const handleCopyBatch = async (kind: 'img' | 'vid') => {
    const text =
      kind === 'img'
        ? buildBatchImagePromptsText(project, episode)
        : buildBatchVideoPromptsText(project, episode);
    await navigator.clipboard.writeText(text);
    setCopiedMode(kind);
    setTimeout(() => setCopiedMode(null), 2000);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as DracinProject;
      if (
        !parsed ||
        !Array.isArray(parsed.episodes) ||
        !Array.isArray(parsed.characters)
      ) {
        throw new Error('Format JSON tidak valid untuk proyek Dracin Prompt Studio.');
      }
      onImportProject({
        ...parsed,
        id: `proj-imp-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Gagal membaca file JSON.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="section-heading">
            Ekspor Massal &amp; Lembar Produksi ({epTag})
          </h1>
          <p className="section-desc">
            Salin semua prompt gambar atau video di {epTag} sekaligus, atau ekspor lembar produksi
            (.md / .csv) untuk episode aktif maupun seluruh episode dalam project ini.
          </p>
        </div>
        <div className="chip-wrap">
          <button
            type="button"
            className={`btn ${copiedMode === 'img' ? 'btn-copied' : 'btn-primary'}`}
            disabled={episode.shots.length === 0}
            onClick={() => handleCopyBatch('img')}
          >
            {copiedMode === 'img' ? (
              <>
                <Check size={14} /> Prompt Gambar {epTag} Disalin
              </>
            ) : (
              <>
                <Copy size={14} /> Salin Semua Gambar ({epTag})
              </>
            )}
          </button>
          <button
            type="button"
            className={`btn ${copiedMode === 'vid' ? 'btn-copied' : 'btn-primary'}`}
            disabled={episode.shots.length === 0}
            onClick={() => handleCopyBatch('vid')}
          >
            {copiedMode === 'vid' ? (
              <>
                <Check size={14} /> Prompt Video {epTag} Disalin
              </>
            ) : (
              <>
                <Copy size={14} /> Salin Semua Video ({epTag})
              </>
            )}
          </button>
        </div>
      </div>

      {importError && (
        <div className="banner-notice is-error" role="alert">
          <span>{importError}</span>
        </div>
      )}

      <div className="surface-panel">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <div className="segmented">
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={exportScope === 'episode'}
                onClick={() => setExportScope('episode')}
              >
                Hanya {epTag}
              </button>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={exportScope === 'project'}
                onClick={() => setExportScope('project')}
              >
                Semua Episode ({project.episodes.length})
              </button>
            </div>

            <button
              type="button"
              className="btn"
              onClick={() =>
                triggerFileDownload(
                  `${safeSlug}-${exportScope}.md`,
                  buildMarkdownProductionSheet(project, episodesToExport),
                  'text/markdown;charset=utf-8',
                )
              }
            >
              <FileText size={14} /> Unduh Markdown (.md)
            </button>
            <button
              type="button"
              className="btn"
              onClick={() =>
                triggerFileDownload(
                  `${safeSlug}-${exportScope}.csv`,
                  buildCsvProductionSheet(project, episodesToExport),
                  'text/csv;charset=utf-8',
                )
              }
            >
              <FileSpreadsheet size={14} /> Unduh CSV
            </button>
            <button
              type="button"
              className="btn"
              onClick={() =>
                triggerFileDownload(
                  `${safeSlug}-backup.json`,
                  JSON.stringify(project, null, 2),
                  'application/json;charset=utf-8',
                )
              }
            >
              <Download size={14} /> Backup Project (.json)
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} /> Impor JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
          </div>

          <button
            type="button"
            className="btn btn-sm btn-danger"
            disabled={episode.shots.length === 0}
            onClick={onResetCopyFlags}
          >
            Reset Status Salin {epTag}
          </button>
        </div>

        {episode.shots.length === 0 ? (
          <div className="empty-state">
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              Belum ada shot di {epTag}. Tambahkan shot atau pecah naskah terlebih dahulu.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: 12.5,
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: '1px solid var(--border-strong)',
                    color: 'var(--text-muted)',
                    textAlign: 'left',
                  }}
                >
                  <th style={{ padding: '10px 8px' }}>Shot</th>
                  <th style={{ padding: '10px 8px' }}>Durasi</th>
                  <th style={{ padding: '10px 8px' }}>Framing / Kamera</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                  <th style={{ padding: '10px 8px' }}>Pratinjau Prompt Gambar</th>
                  <th style={{ padding: '10px 8px' }}>Pratinjau Prompt Video</th>
                </tr>
              </thead>
              <tbody>
                {episode.shots.map((shot) => {
                  const compiled = compileShotPrompts(project, shot);
                  return (
                    <tr
                      key={shot.id}
                      style={{
                        borderBottom: '1px solid var(--border-subtle)',
                        verticalAlign: 'top',
                      }}
                    >
                      <td
                        className="mono tabular"
                        style={{
                          padding: '10px 8px',
                          color: 'var(--accent-amber)',
                          fontWeight: 600,
                        }}
                      >
                        {shot.code}
                      </td>
                      <td className="mono tabular" style={{ padding: '10px 8px' }}>
                        {shot.durationSec}s
                      </td>
                      <td
                        className="mono"
                        style={{ padding: '10px 8px', color: 'var(--text-secondary)' }}
                      >
                        {shot.framing} · {shot.cameraMove}
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <span className={`copy-flag ${shot.copiedImage ? 'is-done' : ''}`}>
                            IMG
                          </span>
                          <span className={`copy-flag ${shot.copiedVideo ? 'is-done' : ''}`}>
                            VID
                          </span>
                        </div>
                      </td>
                      <td
                        className="mono"
                        style={{
                          padding: '10px 8px',
                          maxWidth: 320,
                          color: 'var(--text-secondary)',
                          fontSize: 11.5,
                        }}
                      >
                        {compiled.imagePrompt.slice(0, 150)}...
                      </td>
                      <td
                        className="mono"
                        style={{
                          padding: '10px 8px',
                          maxWidth: 320,
                          color: 'var(--text-secondary)',
                          fontSize: 11.5,
                        }}
                      >
                        {compiled.videoPrompt.slice(0, 150)}...
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
