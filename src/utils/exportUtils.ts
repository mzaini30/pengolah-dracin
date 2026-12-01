import type { DracinProject } from '../types/dracin';
import { compileShotPrompts } from './promptCompiler';

export function buildBatchImagePromptsText(project: DracinProject): string {
  return project.shots
    .map((shot) => {
      const compiled = compileShotPrompts(project, shot);
      return `=== ${shot.code} (${shot.sceneTitle} · ${shot.durationSec}s) ===\n${compiled.imagePrompt}`;
    })
    .join('\n\n');
}

export function buildBatchVideoPromptsText(project: DracinProject): string {
  return project.shots
    .map((shot) => {
      const compiled = compileShotPrompts(project, shot);
      return `=== ${shot.code} (${shot.videoMode.toUpperCase()} · ${shot.cameraMove} · ${shot.durationSec}s) ===\n${compiled.videoPrompt}`;
    })
    .join('\n\n');
}

export function buildMarkdownProductionSheet(project: DracinProject): string {
  const lines: string[] = [
    `# ${project.title} — ${project.episodeLabel}`,
    '',
    `- **Genre:** ${project.genre}`,
    `- **Visual Style:** ${project.visualStyle}`,
    `- **Aspect Ratio:** ${project.aspectRatio}`,
    `- **Target Image AI:** ${project.imageTarget}`,
    `- **Target Video AI:** ${project.videoTarget}`,
    '',
    '## Cast Bible',
    '',
    ...project.characters.map(
      (c) => `- **${c.name}** (${c.role}): ${c.ageEthnicity}, ${c.faceHair}, ${c.wardrobe}`,
    ),
    '',
    '## Shot List & Prompts',
    '',
  ];

  for (const shot of project.shots) {
    const compiled = compileShotPrompts(project, shot);
    lines.push(`### ${shot.code} — ${shot.sceneTitle} (${shot.durationSec}s | ${shot.framing} | ${shot.cameraMove})`);
    lines.push(`- **Aksi (ID):** ${shot.actionId}`);
    if (shot.dialogue) lines.push(`- **Dialog (${shot.dialogueLang.toUpperCase()}):** "${shot.dialogue}"`);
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

  return lines.join('\n');
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildCsvProductionSheet(project: DracinProject): string {
  const headers = [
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
  const rows = project.shots.map((shot) => {
    const compiled = compileShotPrompts(project, shot);
    return [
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
      .join(',');
  });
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
