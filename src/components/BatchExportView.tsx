import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Upload,
} from 'lucide-react';
import type { DracinProject } from '../types/dracin';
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
  onImportProject: (imported: DracinProject) => void;
  onResetCopyFlags: () => void;
}

export function BatchExportView({
  project,
  onImportProject,
  onResetCopyFlags,
}: BatchExportViewProps) {
  const [copiedMode, setCopiedMode] = useState<'img' | 'vid' | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const safeSlug = project.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'dracin-project';

  const handleCopyBatch = async (kind: 'img' | 'vid') => {
    const text =
      kind === 'img'
        ? buildBatchImagePromptsText(project)
        : buildBatchVideoPromptsText(project);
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
      if (!parsed || !Array.isArray(parsed.shots) || !Array.isArray(parsed.characters)) {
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
          <h1 className="section-heading">Ekspor Massal &amp; Lembar Produksi</h1>
          <p className="section-desc">
            Salin seluruh antrean prompt gambar atau video sekaligus, unduh lembar produksi (.md /
            .csv) untuk tim editing CapCut, atau simpan backup proyek (.json).
          </p>
        </div>
        <div className="chip-wrap">
          <button
            type="button"
            className={`btn ${copiedMode === 'img' ? 'btn-copied' : 'btn-primary'}`}
            onClick={() => handleCopyBatch('img')}
          >
            {copiedMode === 'img' ? (
              <>
                <Check size={14} /> Semua Prompt Gambar Disalin
              </>
            ) : (
              <>
                <Copy size={14} /> Salin Semua Prompt Gambar
              </>
            )}
          </button>
          <button
            type="button"
            className={`btn ${copiedMode === 'vid' ? 'btn-copied' : 'btn-primary'}`}
            onClick={() => handleCopyBatch('vid')}
          >
            {copiedMode === 'vid' ? (
              <>
                <Check size={14} /> Semua Prompt Video Disalin
              </>
            ) : (
              <>
                <Copy size={14} /> Salin Semua Prompt Video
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
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn"
              onClick={() =>
                triggerFileDownload(
                  `${safeSlug}-production.md`,
                  buildMarkdownProductionSheet(project),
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
                  `${safeSlug}-shots.csv`,
                  buildCsvProductionSheet(project),
                  'text/csv;charset=utf-8',
                )
              }
            >
              <FileSpreadsheet size={14} /> Unduh CSV (Excel / Sheets)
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
              <Download size={14} /> Backup Proyek (.json)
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
            onClick={onResetCopyFlags}
          >
            Reset Status Salin Semua Shot
          </button>
        </div>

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
              {project.shots.map((shot) => {
                const compiled = compileShotPrompts(project, shot);
                return (
                  <tr
                    key={shot.id}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      verticalAlign: 'top',
                    }}
                  >
                    <td className="mono tabular" style={{ padding: '10px 8px', color: 'var(--accent-amber)', fontWeight: 600 }}>
                      {shot.code}
                    </td>
                    <td className="mono tabular" style={{ padding: '10px 8px' }}>
                      {shot.durationSec}s
                    </td>
                    <td className="mono" style={{ padding: '10px 8px', color: 'var(--text-secondary)' }}>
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
      </div>
    </div>
  );
}
