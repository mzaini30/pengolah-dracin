import type {
  BeatType,
  ByokConfig,
  CameraMoveId,
  Character,
  DracinProject,
  FramingId,
  LocationSet,
  Shot,
} from '../types/dracin';

function inferCinematography(text: string): {
  beatType: BeatType;
  framing: FramingId;
  cameraMove: CameraMoveId;
  motionIntensity: 'subtle' | 'moderate' | 'dramatic';
  motionSpeed: 'slowmo' | 'normal' | 'fast';
  sfxAudio: string;
} {
  const lower = text.toLowerCase();

  if (/(tampar|dorong|pecah|banting|teriak|marah|perang|duel|serang)/.test(lower)) {
    return {
      beatType: 'confrontation',
      framing: 'MCU',
      cameraMove: 'HANDHELD',
      motionIntensity: 'dramatic',
      motionSpeed: 'fast',
      sfxAudio: 'sharp dramatic impact, tense low percussive hit, shocked background gasps',
    };
  }
  if (/(kartu hitam|pewaris|rahasia|terbongkar|segel|bukti|surat|ternyata|kaget|terkejut)/.test(lower)) {
    return {
      beatType: 'twist',
      framing: 'CU',
      cameraMove: 'WHIP_PAN',
      motionIntensity: 'dramatic',
      motionSpeed: 'normal',
      sfxAudio: 'sudden silence, sharp metallic reveal chime, rising suspense strings',
    };
  }
  if (/(berlutut|menangis|air mata|memohon|hujan|payung|luka)/.test(lower)) {
    return {
      beatType: 'hook',
      framing: 'MS',
      cameraMove: 'DOLLY_IN',
      motionIntensity: 'moderate',
      motionSpeed: 'slowmo',
      sfxAudio: 'soft falling rain, melancholic guzheng and cello melody',
    };
  }
  if (/(pedang|aura|terbang|tebing|petir|ledakan|sihir|kultivasi)/.test(lower)) {
    return {
      beatType: 'cliffhanger',
      framing: 'WIDE',
      cameraMove: 'ORBIT',
      motionIntensity: 'dramatic',
      motionSpeed: 'slowmo',
      sfxAudio: 'resonant blade hum, roaring wind aura burst, deep war drum',
    };
  }
  if (/(tatap|senyum dingin|berbisik|masuk|berdiri|melindungi)/.test(lower)) {
    return {
      beatType: 'dialogue',
      framing: 'TWO_SHOT',
      cameraMove: 'DOLLY_IN',
      motionIntensity: 'subtle',
      motionSpeed: 'normal',
      sfxAudio: 'low atmospheric tension drone, crisp footsteps',
    };
  }

  return {
    beatType: 'dialogue',
    framing: 'MCU',
    cameraMove: 'DOLLY_IN',
    motionIntensity: 'moderate',
    motionSpeed: 'normal',
    sfxAudio: 'subtle dramatic score, room tone ambience',
  };
}

function detectCharacters(text: string, characters: Character[]): string[] {
  const lower = text.toLowerCase();
  const matched = characters
    .filter((c) => {
      const firstWord = c.name.toLowerCase().split(/\s+/)[0];
      return lower.includes(c.name.toLowerCase()) || (firstWord.length > 2 && lower.includes(firstWord));
    })
    .map((c) => c.id);
  return matched;
}

function detectLocation(text: string, locations: LocationSet[]): string | null {
  const lower = text.toLowerCase();
  for (const loc of locations) {
    const tokens = loc.name
      .toLowerCase()
      .split(/[\s/\-·]+/)
      .filter((t) => t.length > 3);
    if (tokens.some((tok) => lower.includes(tok))) {
      return loc.id;
    }
  }
  return locations[0]?.id ?? null;
}

export function parseIndonesianScriptToShots(
  rawScript: string,
  characters: Character[],
  locations: LocationSet[],
  startIndex = 1,
): Shot[] {
  const lines = rawScript
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  let currentScene = 'Adegan 1';
  const shots: Shot[] = [];

  for (const line of lines) {
    // Scene header detection e.g. [ADEGAN 1 - Lobi] or SCENE 2: ...
    if (/^(\[?(adegan|scene|ep|bagian)\s*\d+[^\]]*\]?|#{1,3}\s+)/i.test(line)) {
      currentScene = line.replace(/^\[|\]$|^#{1,3}\s*/g, '').trim();
      continue;
    }

    // Extract dialogue if format is: Name: "dialogue" or Action ("dialogue")
    let dialogue = '';
    let actionText = line;
    const quoteMatch = line.match(/"([^"]+)"/);
    if (quoteMatch) {
      dialogue = quoteMatch[1].trim();
    }

    const colonSpeaker = line.match(/^([A-Za-z\u4e00-\u9fff\s]{2,24}):\s*(.+)$/);
    if (colonSpeaker && !line.toLowerCase().startsWith('http')) {
      const speaker = colonSpeaker[1].trim();
      const rest = colonSpeaker[2].trim();
      if (!dialogue) dialogue = rest.replace(/^["']|["']$/g, '');
      actionText = `${speaker} berbicara dengan ekspresi penuh emosi: ${rest}`;
    }

    const num = startIndex + shots.length;
    const code = `SH-${String(num).padStart(2, '0')}`;
    const inferred = inferCinematography(actionText);
    const charIds = detectCharacters(actionText, characters);
    const locId = detectLocation(actionText + ' ' + currentScene, locations);

    shots.push({
      id: `shot-${Date.now()}-${num}-${Math.random().toString(36).slice(2, 6)}`,
      code,
      sceneTitle: currentScene,
      durationSec: inferred.motionSpeed === 'fast' ? 4 : 5,
      beatType: inferred.beatType,
      characterIds: charIds.length > 0 ? charIds : characters.slice(0, 1).map((c) => c.id),
      locationId: locId,
      actionId: actionText,
      actionEnOverride: '',
      dialogue,
      dialogueLang: 'id',
      sfxAudio: inferred.sfxAudio,
      framing: inferred.framing,
      cameraMove: inferred.cameraMove,
      motionIntensity: inferred.motionIntensity,
      motionSpeed: inferred.motionSpeed,
      videoMode: 'i2v',
      lightingOverride: '',
      customImagePrompt: '',
      customVideoPrompt: '',
      copiedImage: false,
      copiedVideo: false,
      status: 'draft',
    });
  }

  return shots;
}

export async function enhanceScriptWithByok(
  project: DracinProject,
  rawScript: string,
  config: ByokConfig,
): Promise<Array<{ sceneTitle: string; actionId: string; actionEn: string; dialogue: string; framing: FramingId; cameraMove: CameraMoveId }>> {
  const systemPrompt = `You are a Chinese short-drama (dracin) storyboard director. Convert the Indonesian script/synopsis into JSON array of shots. Each item MUST have: sceneTitle, actionId (Indonesian summary), actionEn (cinematic English action description), dialogue (if any), framing (one of ECU, CU, MCU, MS, TWO_SHOT, OTS, WIDE, LOW_ANGLE, HIGH_ANGLE, DUTCH), cameraMove (one of STATIC, DOLLY_IN, DOLLY_OUT, PAN_LEFT, PAN_RIGHT, ORBIT, CRANE_UP, TRACKING, HANDHELD, WHIP_PAN). Return ONLY raw JSON array.`;

  const userPrompt = `Genre: ${project.genre}\nCharacters: ${project.characters.map((c) => c.name).join(', ')}\nScript:\n${rawScript}`;

  if (config.provider === 'gemini') {
    const model = config.model || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) {
      throw new Error(`Gemini API gagal (${res.status})`);
    }
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '[]';
    return JSON.parse(rawText);
  }

  // OpenAI-compatible endpoint
  const endpoint = config.endpoint.trim() || 'https://api.openai.com/v1/chat/completions';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: config.model || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.4,
    }),
  });
  if (!res.ok) {
    throw new Error(`Endpoint API gagal (${res.status})`);
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content ?? '[]';
  const cleaned = content.replace(/^```json\s*|\s*```$/g, '').trim();
  return JSON.parse(cleaned);
}
