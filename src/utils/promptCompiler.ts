import {
  CAMERA_MOVES,
  FRAMING_OPTIONS,
  GENRE_PRESETS,
  ID_EN_DRACIN_DICTIONARY,
  IMAGE_TARGETS,
  VIDEO_TARGETS,
  VISUAL_STYLES,
} from '../data/presets';
import type {
  Character,
  CompiledPrompts,
  DracinProject,
  LocationSet,
  Shot,
} from '../types/dracin';

function findOption<T extends string>(
  list: Array<{ id: T; promptFragment: string; shortLabel: string }>,
  id: T,
) {
  return list.find((item) => item.id === id) ?? list[0];
}

export function translateIndonesianActionToEnglish(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'characters locked in a tense dramatic confrontation';

  let result = trimmed;
  for (const [pattern, replacement] of ID_EN_DRACIN_DICTIONARY) {
    result = result.replace(pattern, replacement);
  }

  // Clean minor Indonesian connecting words when mixed with translated phrases
  result = result
    .replace(/\bdi tengah\b/gi, 'in the middle of')
    .replace(/\bdi dalam\b/gi, 'inside')
    .replace(/\bdi bawah\b/gi, 'beneath')
    .replace(/\bdi atas\b/gi, 'on')
    .replace(/\bdi depan\b/gi, 'in front of')
    .replace(/\bdi\b/gi, 'in')
    .replace(/\bdari\b/gi, 'from')
    .replace(/\bke\b/gi, 'to')
    .replace(/\bdengan\b/gi, 'with')
    .replace(/\blalu\b/gi, 'then')
    .replace(/\bsecara tiba-tiba\b/gi, 'suddenly')
    .replace(/\btiba-tiba\b/gi, 'suddenly')
    .replace(/\bsambil\b/gi, 'while')
    .replace(/\bdan\b/gi, 'and')
    .replace(/\byang\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return result;
}

export function buildCharacterAnchor(char: Character): string {
  const parts = [
    char.name,
    char.ageEthnicity.trim(),
    char.faceHair.trim(),
    char.wardrobe.trim(),
  ].filter(Boolean);
  return parts.join(', ');
}

export function compileShotPrompts(
  project: DracinProject,
  shot: Shot,
): CompiledPrompts {
  const genre = findOption(GENRE_PRESETS, project.genre);
  const style = findOption(VISUAL_STYLES, project.visualStyle);
  const framing = findOption(FRAMING_OPTIONS, shot.framing);
  const cameraMove = findOption(CAMERA_MOVES, shot.cameraMove);
  const imgTarget = findOption(IMAGE_TARGETS, project.imageTarget);
  const vidTarget = findOption(VIDEO_TARGETS, project.videoTarget);

  const selectedChars = project.characters.filter((c) =>
    shot.characterIds.includes(c.id),
  );
  const location: LocationSet | undefined = project.locations.find(
    (l) => l.id === shot.locationId,
  );

  const actionEnglish = shot.actionEnOverride.trim()
    ? shot.actionEnOverride.trim()
    : translateIndonesianActionToEnglish(shot.actionId);

  const characterTokensUsed = selectedChars.map((c) => c.name);
  const characterBlock =
    selectedChars.length > 0
      ? selectedChars.map((c) => `[${buildCharacterAnchor(c)}]`).join('; ')
      : 'East Asian drama lead character';

  const crefList = selectedChars
    .map((c) => c.consistencyRef.trim())
    .filter((ref) => ref.startsWith('http'));

  const locationBlock = location
    ? `${location.environment.trim()}, ${
        shot.lightingOverride.trim() || location.lightingWeather.trim()
      }, color palette: ${location.colorPalette.trim()}`
    : shot.lightingOverride.trim() || 'cinematic dramatic key lighting';

  const emotionCue = shot.dialogue.trim()
    ? `emotional intensity matching dialogue: "${shot.dialogue.trim()}"`
    : '';

  // 1. IMAGE PROMPT COMPILATION
  let compiledImage = '';
  if (shot.customImagePrompt.trim()) {
    compiledImage = shot.customImagePrompt.trim();
  } else if (project.imageTarget === 'midjourney') {
    const core = [
      `${framing.promptFragment}`,
      characterBlock,
      actionEnglish,
      locationBlock,
      genre.promptFragment,
      style.promptFragment,
    ]
      .filter(Boolean)
      .join(', ');
    const crefFlag = crefList.length > 0 ? ` --cref ${crefList.join(' ')} --cw 85` : '';
    compiledImage = `${core} --ar ${project.aspectRatio} --style raw --v 6.1${crefFlag}`;
  } else {
    const aspectNote =
      project.aspectRatio === '9:16'
        ? 'vertical 9:16 mobile cinema composition'
        : project.aspectRatio === '16:9'
          ? 'widescreen 16:9 cinema composition'
          : `framed in ${project.aspectRatio} aspect ratio`;

    const clauses = [
      `${framing.promptFragment}, ${aspectNote}.`,
      `Subject: ${characterBlock}.`,
      `Action & Expression: ${actionEnglish}${emotionCue ? `, ${emotionCue}` : ''}.`,
      `Environment & Lighting: ${locationBlock}.`,
      `Genre & Aesthetic: ${genre.promptFragment}, ${style.promptFragment}${
        imgTarget.promptFragment ? `, ${imgTarget.promptFragment}` : ''
      }.`,
    ];
    compiledImage = clauses.join(' ');
  }

  // 2. NEGATIVE PROMPT
  const eraNegative =
    project.genre === 'historical_palace' ||
    project.genre === 'xianxia' ||
    project.genre === 'wuxia'
      ? 'modern clothing, wristwatch, smartphone, modern streetlights, skyscraper, '
      : '';
  const negativePrompt = `${eraNegative}deformed hands, extra fingers, mutated anatomy, cross-eyed, plastic waxy skin, westernized facial features, watermark, subtitle text, logo, blurry face, low resolution, jpeg artifacts`;

  // 3. VIDEO PROMPT COMPILATION
  const speedText =
    shot.motionSpeed === 'slowmo'
      ? 'dramatic 0.5x slow-motion pacing'
      : shot.motionSpeed === 'fast'
        ? 'snappy fast-cut impact pacing'
        : 'natural cinematic real-time pacing';

  const intensityText =
    shot.motionIntensity === 'dramatic'
      ? 'high-intensity expressive facial reaction, dynamic cloth and hair motion'
      : shot.motionIntensity === 'subtle'
        ? 'subtle restrained micro-expressions, gentle breathing and eye blink'
        : 'natural expressive body language and steady gesture motion';

  let compiledVideo = '';
  if (shot.customVideoPrompt.trim()) {
    compiledVideo = shot.customVideoPrompt.trim();
  } else if (shot.videoMode === 'i2v') {
    // Image-to-Video focuses cleanly on camera + motion + micro-expression from the start frame
    if (project.videoTarget === 'runway') {
      compiledVideo = `Camera: ${cameraMove.promptFragment}. Subject motion: ${actionEnglish}, ${intensityText}, ${speedText}. ${vidTarget.promptFragment}.`;
    } else if (project.videoTarget === 'veo') {
      const audioPart =
        shot.dialogue.trim() || shot.sfxAudio.trim()
          ? ` Audio: ${[
              shot.dialogue.trim()
                ? `spoken line (${shot.dialogueLang.toUpperCase()}): "${shot.dialogue.trim()}"`
                : '',
              shot.sfxAudio.trim(),
            ]
              .filter(Boolean)
              .join('; ')}.`
          : '';
      compiledVideo = `From the start frame, ${cameraMove.promptFragment}. ${actionEnglish}. ${intensityText}, ${speedText}. ${vidTarget.promptFragment}.${audioPart}`;
    } else {
      // Kling, Hailuo, Wan, Seedance
      const charNames =
        selectedChars.length > 0
          ? selectedChars.map((c) => c.name).join(' and ')
          : 'the subject';
      compiledVideo = `${cameraMove.promptFragment}. ${charNames}: ${actionEnglish}, ${intensityText}, ${speedText}. Maintain exact facial identity and outfit continuity from start frame. ${vidTarget.promptFragment}.`;
    }
  } else {
    // Text-to-Video needs full scene context
    const audioPart =
      project.videoTarget === 'veo' && (shot.dialogue.trim() || shot.sfxAudio.trim())
        ? ` Audio: ${[shot.dialogue.trim(), shot.sfxAudio.trim()].filter(Boolean).join('; ')}.`
        : '';
    compiledVideo = `[${project.aspectRatio}] ${framing.promptFragment}, ${cameraMove.promptFragment}. ${characterBlock} — ${actionEnglish}. ${locationBlock}. ${intensityText}, ${speedText}. ${style.promptFragment}. ${vidTarget.promptFragment}.${audioPart}`;
  }

  const audioCueParts = [
    shot.dialogue.trim()
      ? `[DIALOGUE ${shot.dialogueLang.toUpperCase()}] "${shot.dialogue.trim()}"`
      : '',
    shot.sfxAudio.trim() ? `[SFX/BGM] ${shot.sfxAudio.trim()}` : '',
  ].filter(Boolean);

  return {
    imagePrompt: compiledImage,
    negativePrompt,
    videoPrompt: compiledVideo,
    audioCue: audioCueParts.join('  |  '),
    characterTokensUsed,
    translatedActionPreview: actionEnglish,
  };
}
