import type {
  CameraMoveId,
  FramingId,
  GenrePresetId,
  ImageTargetId,
  VideoTargetId,
  VisualStyleId,
} from '../types/dracin';

export interface SelectOption<T extends string> {
  id: T;
  label: string;
  shortLabel: string;
  promptFragment: string;
  hint: string;
}

export const GENRE_PRESETS: SelectOption<GenrePresetId>[] = [
  {
    id: 'modern_ceo',
    label: 'Modern CEO & Pernikahan Kontrak',
    shortLabel: 'Modern CEO',
    promptFragment:
      'modern Chinese urban billionaire romance drama, luxury Shanghai penthouse and corporate tower setting, tailored designer wardrobe',
    hint: 'Jas mewah, penthouse malam, konfrontasi keluarga kaya',
  },
  {
    id: 'historical_palace',
    label: 'Istana Kekaisaran & Intrik Selir',
    shortLabel: 'Istana / Harem',
    promptFragment:
      'Chinese imperial palace historical drama, Tang-Qing dynasty Forbidden City architecture, silk hanfu and ornate jade hairpins, dramatic court intrigue',
    hint: 'Hanfu sutra, aula kaisar, lentera malam, racun & pengkhianatan',
  },
  {
    id: 'xianxia',
    label: 'Xianxia / Kultivasi Sekte Abadi',
    shortLabel: 'Xianxia',
    promptFragment:
      'epic Chinese xianxia immortal cultivation fantasy, floating mountain peaks, glowing spiritual sword qi aura, ethereal flowing white and jade silk robes',
    hint: 'Pedang terbang, aura spiritual, sekte puncak awan',
  },
  {
    id: 'wuxia',
    label: 'Wuxia / Pendekar Jianghu',
    shortLabel: 'Wuxia',
    promptFragment:
      'gritty Chinese wuxia martial arts cinema, bamboo forest mist and ancient tea inn, dynamic swordplay, weathered linen and leather armor',
    hint: 'Hutan bambu, kedai teh kuno, duel pedang cepat',
  },
  {
    id: 'rebirth_revenge',
    label: 'Rebirth / Balas Dendam Kota',
    shortLabel: 'Rebirth / Balas Dendam',
    promptFragment:
      'high-stakes Chinese urban rebirth revenge short drama, stark emotional contrast, high-fashion gala and courtroom confrontation, razor-sharp tension',
    hint: 'Kembali ke masa lalu, tamparan balik, pengungkapan pewaris asli',
  },
  {
    id: 'republic_era',
    label: 'Era Republik / Shanghai 1930-an',
    shortLabel: 'Minguo 1930',
    promptFragment:
      '1930s Republican-era Shanghai noir drama, vintage cheongsam qipao and military trench coat, wet cobblestones, art deco ballroom lights',
    hint: 'Qipao klasik, jenderal muda, hujan lampu neon retro',
  },
];

export const VISUAL_STYLES: SelectOption<VisualStyleId>[] = [
  {
    id: 'cdrama_live',
    label: 'Live-Action C-Drama Sinematik',
    shortLabel: 'C-Drama Live',
    promptFragment:
      'photorealistic Chinese television drama film still, shot on ARRI Alexa Mini LF, 50mm anamorphic prime lens, natural skin texture, filmic dynamic range, crisp East Asian casting',
    hint: 'Realistis ala serial Tencent / iQIYI / Youku',
  },
  {
    id: 'douyin_gloss',
    label: 'Vertical Short Drama Gloss (Douyin)',
    shortLabel: 'Douyin Gloss',
    promptFragment:
      'ultra-sharp vertical Chinese short drama aesthetic, commercial beauty rim lighting, high-contrast shadow separation, shallow depth of field, glossy editorial color grade',
    hint: 'Kontras tajam, pencahayaan wajah menonjol untuk layar HP 9:16',
  },
  {
    id: 'donghua_3d',
    label: 'Donghua 3D Stylized (UE5)',
    shortLabel: 'Donghua 3D',
    promptFragment:
      'high-end 3D Chinese donghua animation style, Unreal Engine 5 cinematic render, luminous subsurface scattering skin, intricate metallic and silk cloth physics, volumetric particle glow',
    hint: 'Gaya animasi 3D Yuewen / Battle Through the Heavens',
  },
  {
    id: 'guofeng_ink',
    label: 'Guofeng Lukisan Sutra & Tinta',
    shortLabel: 'Guofeng Ink',
    promptFragment:
      'Guofeng traditional Chinese silk painting meets cinema, cinnabar red and mineral jade pigments, delicate ink-wash mist atmosphere, poetic lighting',
    hint: 'Estetika lukisan klasik Tiongkok & palet merah cinnabar',
  },
  {
    id: 'wongkarwai',
    label: 'Neo-Noir Melankolis (35mm Grain)',
    shortLabel: 'Noir 35mm',
    promptFragment:
      'Wong Kar-wai inspired moody Hong Kong neo-noir cinematography, neon emerald and tungsten amber color cast, rain-streaked reflections, subtle 35mm film grain',
    hint: 'Atmosfer hujan malam, lampu neon zamrud & tungsten',
  },
];

export const IMAGE_TARGETS: SelectOption<ImageTargetId>[] = [
  {
    id: 'midjourney',
    label: 'Midjourney v6.1 / v7',
    shortLabel: 'Midjourney',
    promptFragment: '--style raw --v 6.1',
    hint: 'Menambahkan flag --ar, --style raw, --v 6.1 & --cref otomatis',
  },
  {
    id: 'flux',
    label: 'Flux.1 / Whisk / ImageFX',
    shortLabel: 'Flux / Whisk',
    promptFragment: '',
    hint: 'Kalimat deskriptif natural tanpa flag teknis, optimal untuk Flux & Whisk',
  },
  {
    id: 'seedream',
    label: 'Seedream / Jimeng AI',
    shortLabel: 'Seedream',
    promptFragment: 'ultra-detailed East Asian facial fidelity, sharp fabric weave',
    hint: 'Fokus detail wajah Asia Timur & tekstur kain ala ByteDance Jimeng',
  },
  {
    id: 'nano_banana',
    label: 'Nano Banana / Imagen',
    shortLabel: 'Nano Banana',
    promptFragment: 'cinematic composition, coherent lighting and anatomy',
    hint: 'Struktur klausa visual bersih untuk Gemini / Imagen',
  },
  {
    id: 'ideogram',
    label: 'Ideogram 2.0 / Poster',
    shortLabel: 'Ideogram',
    promptFragment: 'cinematic drama key visual framing',
    hint: 'Cocok untuk keyframe sekaligus poster judul episode',
  },
];

export const VIDEO_TARGETS: SelectOption<VideoTargetId>[] = [
  {
    id: 'kling',
    label: 'Kling AI 1.6 / 2.0',
    shortLabel: 'Kling AI',
    promptFragment: 'smooth realistic human motion, stable facial identity',
    hint: 'Prioritas Image-to-Video, gerak kain & ekspresi mikro stabil',
  },
  {
    id: 'veo',
    label: 'Google Veo 2 / Veo 3',
    shortLabel: 'Veo 3',
    promptFragment: 'cinematic continuity, physically accurate motion',
    hint: 'Mendukung instruksi audio/dialog & efek suara langsung',
  },
  {
    id: 'hailuo',
    label: 'Hailuo / MiniMax',
    shortLabel: 'Hailuo',
    promptFragment: 'expressive subtle emotion, fluid hair and cloth movement',
    hint: 'Kuat di ekspresi emosional wajah & drama jarak dekat',
  },
  {
    id: 'runway',
    label: 'Runway Gen-4 Turbo',
    shortLabel: 'Runway Gen-4',
    promptFragment: 'precise camera trajectory, consistent lighting',
    hint: 'Struktur kamera di awal prompt untuk kontrol gerak maksimal',
  },
  {
    id: 'wan',
    label: 'Wan 2.1 / 2.2',
    shortLabel: 'Wan 2.2',
    promptFragment: 'natural Chinese drama pacing, coherent physics',
    hint: 'Sangat akurat untuk gestur & busana Tiongkok modern/klasik',
  },
  {
    id: 'seedance',
    label: 'Seedance 1.0',
    shortLabel: 'Seedance',
    promptFragment: 'multi-beat dramatic action, crisp micro-expression',
    hint: 'Optimal untuk aksi beruntun & transisi emosi cepat',
  },
];

export const FRAMING_OPTIONS: SelectOption<FramingId>[] = [
  { id: 'ECU', label: 'Extreme Close-Up (ECU)', shortLabel: 'ECU Mata/Tangan', promptFragment: 'extreme close-up shot focusing tightly on eyes or trembling hand', hint: 'Mata berkaca, cincin, atau surat rahasia' },
  { id: 'CU', label: 'Close-Up (CU)', shortLabel: 'CU Wajah', promptFragment: 'tight close-up portrait framing head and shoulders', hint: 'Ekspresi emosi intens & dialog utama' },
  { id: 'MCU', label: 'Medium Close-Up (MCU)', shortLabel: 'MCU Dada-Kepala', promptFragment: 'medium close-up framing from chest up', hint: 'Standar dialog dracin 9:16 paling aman' },
  { id: 'MS', label: 'Medium Shot (MS)', shortLabel: 'MS Pinggang', promptFragment: 'medium shot from waist up showing hand gestures and posture', hint: 'Menangkap bahasa tubuh & interaksi dua orang' },
  { id: 'TWO_SHOT', label: 'Two-Shot Konfrontasi', shortLabel: 'Two-Shot', promptFragment: 'dramatic two-shot framing both characters facing each other in tense proximity', hint: 'Tatapan berhadapan CEO & FL atau rival' },
  { id: 'OTS', label: 'Over-the-Shoulder (OTS)', shortLabel: 'OTS Bahu', promptFragment: 'over-the-shoulder shot creating foreground depth and tension', hint: 'Sudut pandang penindas atau saksi' },
  { id: 'WIDE', label: 'Wide Establishing', shortLabel: 'Wide Shot', promptFragment: 'wide establishing shot revealing full architecture and scale', hint: 'Pembuka adegan istana, lobi, atau tebing' },
  { id: 'LOW_ANGLE', label: 'Low-Angle Power Shot', shortLabel: 'Low-Angle', promptFragment: 'dramatic low-angle hero shot looking upward to emphasize dominance and authority', hint: 'CEO masuk ruangan atau kultivator murka' },
  { id: 'HIGH_ANGLE', label: 'High-Angle Vulnerable', shortLabel: 'High-Angle', promptFragment: 'high-angle shot looking down emphasizing vulnerability and isolation', hint: 'Karakter berlutut, terpojok, atau jatuh' },
  { id: 'DUTCH', label: 'Dutch Angle (Miring)', shortLabel: 'Dutch Tilt', promptFragment: 'tilted Dutch angle composition conveying psychological shock and betrayal', hint: 'Momen pengkhianatan atau plot twist mendadak' },
];

export const CAMERA_MOVES: SelectOption<CameraMoveId>[] = [
  { id: 'STATIC', label: 'Static Tripod Lock', shortLabel: 'Static', promptFragment: 'locked-off static camera with subtle breathing realism', hint: 'Fokus penuh pada akting wajah' },
  { id: 'DOLLY_IN', label: 'Slow Push-In (Dolly In)', shortLabel: 'Push-In', promptFragment: 'slow smooth dolly push-in toward the subject face', hint: 'Membangun ketegangan & momen sadar' },
  { id: 'DOLLY_OUT', label: 'Pull-Back Reveal', shortLabel: 'Pull-Back', promptFragment: 'gradual camera pull-back revealing the surrounding crowd or setting', hint: 'Mengungkap saksi atau skala ruangan' },
  { id: 'PAN_LEFT', label: 'Slow Pan Left', shortLabel: 'Pan Kiri', promptFragment: 'controlled horizontal pan left across the scene', hint: 'Mengikuti lirikan atau masuknya karakter' },
  { id: 'PAN_RIGHT', label: 'Slow Pan Right', shortLabel: 'Pan Kanan', promptFragment: 'controlled horizontal pan right across the scene', hint: 'Mengikuti reaksi karakter lain' },
  { id: 'ORBIT', label: 'Cinematic Orbit 180°', shortLabel: 'Orbit', promptFragment: 'cinematic arc orbit circling around the characters', hint: 'Momen romantis hujan atau duel puncak' },
  { id: 'CRANE_UP', label: 'Crane Up / Rising', shortLabel: 'Crane Up', promptFragment: 'majestic upward crane rise expanding into the skyline or palace roof', hint: 'Penutup episode / cliffhanger epik' },
  { id: 'TRACKING', label: 'Tracking Follow', shortLabel: 'Tracking', promptFragment: 'steady tracking camera moving alongside the walking character', hint: 'Jalan gagah di koridor atau hujan' },
  { id: 'HANDHELD', label: 'Handheld Shake', shortLabel: 'Handheld', promptFragment: 'urgent handheld camera micro-shake heightening panic and conflict', hint: 'Pertengkaran sengit, tamparan, kejar-kejaran' },
  { id: 'WHIP_PAN', label: 'Whip Pan Impact', shortLabel: 'Whip Pan', promptFragment: 'fast whip pan snapping onto the shock reaction', hint: 'Potongan twist & pergantian ekspresi cepat' },
];

export const CAST_RIBBON_PALETTE = [
  '#E5A93C', // Tungsten Amber
  '#38BDF8', // Cyan Slate
  '#E85D75', // Rose Crimson
  '#2FA883', // Jade Celadon
  '#A78BFA', // Violet Dusk
  '#FB923C', // Copper Rust
];

export interface QuickTropeChip {
  id: string;
  label: string;
  actionId: string;
  framing: FramingId;
  cameraMove: CameraMoveId;
  sfx: string;
}

export const DRACIN_TROPE_CHIPS: QuickTropeChip[] = [
  {
    id: 'slap',
    label: 'Tamparan Aula Pesta',
    actionId: 'Antagonis menampar wajah pemeran utama dengan keras di tengah aula pesta mewah, tamu terkejut menahan napas, rambut berantakan',
    framing: 'MCU',
    cameraMove: 'HANDHELD',
    sfx: 'sharp echoing slap, shocked gasps from banquet crowd, tense low bass sting',
  },
  {
    id: 'ceo_entry',
    label: 'CEO Masuk Melindungi',
    actionId: 'CEO dingin melangkah masuk dengan jas hitam berkibar, menatap tajam mengintimidasi dan berdiri melindungi pemeran wanita di belakangnya',
    framing: 'LOW_ANGLE',
    cameraMove: 'DOLLY_IN',
    sfx: 'heavy leather footsteps on marble floor, dramatic orchestral swell',
  },
  {
    id: 'rain_umbrella',
    label: 'Payung di Tengah Hujan',
    actionId: 'Pemeran wanita berlutut basah kuyup di bawah hujan malam deras, tiba-tiba payung hitam menaungi kepalanya dari atas saat pria misterius berhenti',
    framing: 'MS',
    cameraMove: 'CRANE_UP',
    sfx: 'pouring night rain, umbrella snapping open, melancholic guzheng note',
  },
  {
    id: 'smirk_reveal',
    label: 'Senyum Dingin & Kartu Hitam',
    actionId: 'Mengeluarkan kartu hitam VIP / segel giok kekaisaran ke atas meja, senyum tipis penuh kemenangan sementara wajah lawan memucat panik',
    framing: 'CU',
    cameraMove: 'WHIP_PAN',
    sfx: 'crisp card slap on glass table, sudden silence, heartbeat thump',
  },
  {
    id: 'palace_poison',
    label: 'Cangkir Teh Beracun',
    actionId: 'Menyodorkan cangkir teh porselen dengan senyum licik di aula istana berlentera merah, tatapan mata penuh niat jahat terselubung',
    framing: 'OTS',
    cameraMove: 'DOLLY_IN',
    sfx: 'porcelain teacup clink, eerie wind chime, quiet palace murmur',
  },
  {
    id: 'sword_qi',
    label: 'Ledakan Aura Pedang',
    actionId: 'Menghunus pedang spiritual bercahaya giok biru di puncak tebing berkabut, gelombang energi meniup jubah dan rambut putih berkibar dramatis',
    framing: 'WIDE',
    cameraMove: 'ORBIT',
    sfx: 'resonant sword unsheathe ring, roaring spiritual wind burst, thunderous gong',
  },
];

export const ID_EN_DRACIN_DICTIONARY: Array<[RegExp, string]> = [
  // Multi-word dracin idioms & phrases first (longest match first)
  [/\bberdiri terpojok\b/gi, 'standing cornered and vulnerable'],
  [/\bberdiri melindungi\b/gi, 'standing protectively in front of'],
  [/\bmelangkah masuk\b/gi, 'striding confidently through the entrance'],
  [/\bmenoleh ke samping\b/gi, 'head snapping sideways from impact'],
  [/\bmemegang kotak kado\b/gi, 'clutching a modest gift box tightly'],
  [/\btumpahan anggur merah\b/gi, 'crimson red wine spilled across the fabric'],
  [/\bgaun malam putih\b/gi, 'white satin evening gown'],
  [/\bgaun malam\b/gi, 'elegant evening gown'],
  [/\bmata berkaca menahan malu\b/gi, 'glistening tear-filled eyes holding back humiliation'],
  [/\bmata berkaca\b/gi, 'glistening tear-filled eyes'],
  [/\bmenahan malu\b/gi, 'enduring quiet humiliation'],
  [/\brambut berantakan\b/gi, 'disheveled loose strands of hair'],
  [/\btamu terkejut\b/gi, 'shocked wealthy guests gasping in the background'],
  [/\bke arah kerumunan\b/gi, 'toward the stunned crowd'],
  [/\bke meja kaca\b/gi, 'onto the glass table'],
  [/\bmelempar kartu hitam\b/gi, 'tossing a matte black unlimited VIP card'],
  [/\bmengeluarkan kartu hitam\b/gi, 'pulling out a matte black unlimited VIP card'],
  [/\bwajah ([\w\s]+) memucat panik\b/gi, '$1 turning pale in sheer panic'],
  [/\bmemucat panik\b/gi, 'turning pale in sheer panic'],
  [/\bpenuh tekad balas dendam\b/gi, 'burning with quiet resolve for vengeance'],
  [/\bmenatap dari atas tangga\b/gi, 'looking down coldly from the top of the stone steps'],
  [/\bdi bawah payung sutra merah\b/gi, 'beneath an ornate crimson silk umbrella'],
  [/\bpayung sutra merah\b/gi, 'ornate crimson silk umbrella'],
  [/\bsegel giok patah\b/gi, 'cracked imperial jade seal'],
  [/\blantai batu\b/gi, 'wet carved stone courtyard tiles'],
  [/\bpuncak tebing\b/gi, 'mist-shrouded mountain cliff peak'],
  [/\bmembelah awan\b/gi, 'splitting the storm clouds across the sky'],
  [/\bluka darah di bibir\b/gi, 'crimson bloodstain at the corner of the lip'],
  [/\bmenghunus pedang spiritual\b/gi, 'unsheathing a glowing spiritual sword'],
  [/\bledakan aura biru\b/gi, 'explosive surge of azure spiritual sword qi'],
  [/\bmenerbangkan jubah putih\b/gi, 'billowing white silk robes violently upward'],

  // Single / core words
  [/\bmenampar wajah\b/gi, 'delivering a sharp slap across the face of'],
  [/\bmenampar\b/gi, 'delivering a sharp dramatic slap across the cheek of'],
  [/\btamparan\b/gi, 'dramatic slap impact'],
  [/\bberlutut\b/gi, 'kneeling helplessly'],
  [/\bmenangis\b/gi, 'weeping silently with glistening tears'],
  [/\bair mata\b/gi, 'tears streaming down cheeks'],
  [/\btatapan dingin mengintimidasi\b/gi, 'an icy intimidating glare'],
  [/\btatapan dingin\b/gi, 'icy piercing cold gaze'],
  [/\bmenatap tajam\b/gi, 'glaring intensely with narrowed eyes'],
  [/\bsenyum dingin\b/gi, 'cold triumphant smirk'],
  [/\bsenyum licik\b/gi, 'scheming veiled smile'],
  [/\bterkejut\b/gi, 'widening eyes in stunned shock'],
  [/\bmemucat\b/gi, 'turning pale in panic'],
  [/\bmelindungi\b/gi, 'stepping forward protectively in front of'],
  [/\bjas hitam\b/gi, 'tailored black luxury suit'],
  [/\bhanfu sutra\b/gi, 'flowing embroidered silk hanfu'],
  [/\bjubah putih\b/gi, 'flowing white immortal silk robes'],
  [/\bhujan deras\b/gi, 'pouring night rain with glistening wet reflections'],
  [/\bpayung hitam\b/gi, 'sleek black umbrella'],
  [/\baula pesta\b/gi, 'grand crystal-chandelier banquet hall'],
  [/\baula istana\b/gi, 'ornate imperial palace throne hall with crimson pillars'],
  [/\bkantor ceo\b/gi, 'minimalist high-rise glass CEO executive office overlooking city skyline'],
  [/\bpedang\b/gi, 'gleaming spiritual sword'],
  [/\baura\b/gi, 'luminous swirling energy aura'],
  [/\bluka darah\b/gi, 'crimson bloodstain on the corner of the lip'],
  [/\bmendorong\b/gi, 'forcefully shoving'],
  [/\bmemeluk\b/gi, 'holding tightly in an emotional embrace'],
  [/\bberbalik pergi\b/gi, 'turning away coldly without looking back'],
  [/\bmobil mewah\b/gi, 'sleek black luxury Maybach sedan'],
  [/\brumah sakit\b/gi, 'sterile dimly lit VIP hospital room'],
  [/\bkontrak pernikahan\b/gi, 'signed marriage contract papers'],
  [/\bkartu hitam\b/gi, 'matte black unlimited VIP bank card'],
  [/\bsegel giok\b/gi, 'engraved imperial jade seal'],
  [/\bmalam hari\b/gi, 'dramatic nighttime'],
  [/\bsiang hari\b/gi, 'crisp daylight'],
  [/\bberkibar\b/gi, 'billowing dramatically in the wind'],
  [/\bbasah kuyup\b/gi, 'drenched from head to toe'],
  [/\bbasah oleh\b/gi, 'soaked with'],
  [/\bmemegang\b/gi, 'gripping firmly'],
  [/\bberbisik\b/gi, 'leaning in to whisper menacingly'],
  [/\bwajah\b/gi, 'face of'],
  [/\bkeras\b/gi, 'hard'],
];
