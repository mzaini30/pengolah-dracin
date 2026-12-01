import type { DracinProject, Episode } from '../types/dracin';
import { compileShotPrompts } from './promptCompiler';

export function buildBatchImagePromptsText(
  project: DracinProject,
  episode: Episode,
): string {
  return episode.shots
    .map((shot) => {
      const compiled = compileShotPrompts(project, shot);
      return `=== EP ${String(episode.episodeNumber).padStart(2, '0')} · ${shot.code} (${shot.sceneTitle} · ${shot.durationSec}s) ===\n${compiled.imagePrompt}`;
    })
    .join('\n\n');
}

export function buildBatchVideoPromptsText(
  project: DracinProject,
  episode: Episode,
): string {
  return episode.shots
    .map((shot) => {
      const compiled = compileShotPrompts(project, shot);
      return `=== EP ${String(episode.episodeNumber).padStart(2, '0')} · ${shot.code} (${shot.videoMode.toUpperCase()} · ${shot.cameraMove} · ${shot.durationSec}s) ===\n${compiled.videoPrompt}`;
    })
    .join('\n\n');
}

export function buildMarkdownProductionSheet(
  project: DracinProject,
  episodesToExport?: Episode[],
): string {
  const episodes = episodesToExport ?? project.episodes;
  const lines: string[] = [
    `# ${project.title}`,
    '',
    project.synopsis ? `> ${project.synopsis}\n` : '',
    `- **Genre:** ${project.genre}`,
    `- **Visual Style:** ${project.visualStyle}`,
    `- **Aspect Ratio:** ${project.aspectRatio}`,
    `- **Target Image AI:** ${project.imageTarget}`,
    `- **Target Video AI:** ${project.videoTarget}`,
    '',
    '## Cast Bible (Konsistensi Lintas Episode)',
    '',
    ...(project.characters.length > 0
      ? project.characters.map(
          (c) => `- **${c.name}** (${c.role}): ${c.ageEthnicity}, ${c.faceHair}, ${c.wardrobe}`,
        )
      : ['- (Belum ada karakter)']),
    '',
  ];

  for (const ep of episodes) {
    lines.push(`## Episode ${String(ep.episodeNumber).padStart(2, '0')} — ${ep.title}`);
    if (ep.notes) lines.push(`_Catatan:_ ${ep.notes}`);
    lines.push('');

    if (ep.shots.length === 0) {
      lines.push('_(Belum ada shot pada episode ini)_\n');
      continue;
    }

    for (const shot of ep.shots) {
      const compiled = compileShotPrompts(project, shot);
      lines.push(
        `### ${shot.code} — ${shot.sceneTitle} (${shot.durationSec}s | ${shot.framing} | ${shot.cameraMove})`,
      );
      lines.push(`- **Aksi (ID):** ${shot.actionId}`);
      if (shot.dialogue)
        lines.push(`- **Dialog (${shot.dialogueLang.toUpperCase()}):** "${shot.dialogue}"`);
      if (shot.sfxAudio) lines.push(`- **SFX/Audio:** ${shot.sfxAudio}`);
      lines.push('');
      lines.push('**Image Prompt:**');
      lines.push('```text');
      lines.push(compiled.imagePrompt);
      lines.push('```');
      lines.push('**Negative Prompt:**');
      lines.push('```text');
      lines.push(compiled.negativePrompt);
      lines.push('```');
      lines.push('**Video Prompt:**');
      lines.push('```text');
      lines.push(compiled.videoPrompt);
      lines.push('```');
      lines.push('');
    }
  }

  return lines.filter((l) => l !== undefined).join('\n');
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildCsvProductionSheet(
  project: DracinProject,
  episodesToExport?: Episode[],
): string {
  const episodes = episodesToExport ?? project.episodes;
  const headers = [
    'Episode',
    'Code',
    'Scene',
    'Duration_Sec',
    'Framing',
    'Camera_Move',
    'Video_Mode',
    'Cast',
    'Action_ID',
    'Dialogue',
    'SFX_Audio',
    'Image_Prompt',
    'Negative_Prompt',
    'Video_Prompt',
  ];
  const rows: string[] = [];
  for (const ep of episodes) {
    for (const shot of ep.shots) {
      const compiled = compileShotPrompts(project, shot);
      rows.push(
        [
          `EP ${String(ep.episodeNumber).padStart(2, '0')} - ${ep.title}`,
          shot.code,
          shot.sceneTitle,
          String(shot.durationSec),
          shot.framing,
          shot.cameraMove,
          shot.videoMode.toUpperCase(),
          compiled.characterTokensUsed.join('; '),
          shot.actionId,
          shot.dialogue,
          shot.sfxAudio,
          compiled.imagePrompt,
          compiled.negativePrompt,
          compiled.videoPrompt,
        ]
          .map(escapeCsvCell)
          .join(','),
      );
    }
  }
  return [headers.join(','), ...rows].join('\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
