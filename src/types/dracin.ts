export type AspectRatio = '9:16' | '16:9' | '3:4' | '1:1';

export type GenrePresetId =
  | 'modern_ceo'
  | 'historical_palace'
  | 'xianxia'
  | 'wuxia'
  | 'rebirth_revenge'
  | 'republic_era';

export type VisualStyleId =
  | 'cdrama_live'
  | 'douyin_gloss'
  | 'donghua_3d'
  | 'guofeng_ink'
  | 'wongkarwai';

export type ImageTargetId =
  | 'midjourney'
  | 'flux'
  | 'seedream'
  | 'nano_banana'
  | 'ideogram';

export type VideoTargetId =
  | 'kling'
  | 'veo'
  | 'hailuo'
  | 'runway'
  | 'wan'
  | 'seedance';

export type CharacterRole = 'ML' | 'FL' | 'Antagonist' | 'Supporting';

export type FramingId =
  | 'ECU'
  | 'CU'
  | 'MCU'
  | 'MS'
  | 'TWO_SHOT'
  | 'OTS'
  | 'WIDE'
  | 'LOW_ANGLE'
  | 'HIGH_ANGLE'
  | 'DUTCH';

export type CameraMoveId =
  | 'STATIC'
  | 'DOLLY_IN'
  | 'DOLLY_OUT'
  | 'PAN_LEFT'
  | 'PAN_RIGHT'
  | 'ORBIT'
  | 'CRANE_UP'
  | 'TRACKING'
  | 'HANDHELD'
  | 'WHIP_PAN';

export type BeatType =
  | 'hook'
  | 'confrontation'
  | 'dialogue'
  | 'twist'
  | 'cliffhanger'
  | 'transition';

export type ShotStatus = 'draft' | 'image_copied' | 'video_copied' | 'done';

export interface Character {
  id: string;
  name: string;
  role: CharacterRole;
  ribbonColor: string;
  ageEthnicity: string;
  faceHair: string;
  wardrobe: string;
  consistencyRef: string;
  notes: string;
}

export interface LocationSet {
  id: string;
  name: string;
  eraTag: string;
  environment: string;
  lightingWeather: string;
  colorPalette: string;
}

export interface Shot {
  id: string;
  code: string;
  sceneTitle: string;
  durationSec: number;
  beatType: BeatType;
  characterIds: string[];
  locationId: string | null;
  actionId: string;
  actionEnOverride: string;
  dialogue: string;
  dialogueLang: 'id' | 'zh' | 'en';
  sfxAudio: string;
  framing: FramingId;
  cameraMove: CameraMoveId;
  motionIntensity: 'subtle' | 'moderate' | 'dramatic';
  motionSpeed: 'slowmo' | 'normal' | 'fast';
  videoMode: 'i2v' | 't2v';
  lightingOverride: string;
  customImagePrompt: string;
  customVideoPrompt: string;
  copiedImage: boolean;
  copiedVideo: boolean;
  status: ShotStatus;
}

export interface Episode {
  id: string;
  episodeNumber: number;
  title: string;
  notes: string;
  rawScript: string;
  shots: Shot[];
  updatedAt: string;
}

export interface DracinProject {
  id: string;
  title: string;
  synopsis: string;
  genre: GenrePresetId;
  visualStyle: VisualStyleId;
  aspectRatio: AspectRatio;
  imageTarget: ImageTargetId;
  videoTarget: VideoTargetId;
  characters: Character[];
  locations: LocationSet[];
  episodes: Episode[];
  updatedAt: string;
}

export interface CompiledPrompts {
  imagePrompt: string;
  negativePrompt: string;
  videoPrompt: string;
  audioCue: string;
  characterTokensUsed: string[];
  translatedActionPreview: string;
}

export interface ByokConfig {
  enabled: boolean;
  provider: 'gemini' | 'openai_compatible';
  endpoint: string;
  model: string;
  apiKey: string;
}
