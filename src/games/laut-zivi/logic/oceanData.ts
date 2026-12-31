/* ZivPlay — Laut Zivi: data 6 wilayah, 12 lokasi, 12 hewan laut, 12 hiasan taman karang */
import type {
  CareToolId,
  GardenDecorId,
  GardenItemId,
  GardenThemeId,
  OceanRegionDef,
  OceanRegionId,
  OceanStageMode,
  OceanZoneDef,
  OceanZoneId,
  SeaCreatureId,
  TrashBinId,
  TrashKind
} from './types';

export const STAGES_PER_ZONE = 5;

export const STAGE_ORDER: OceanStageMode[] = ['peek', 'clean', 'guide', 'care', 'garden'];

export const STAGE_META: Record<
  OceanStageMode,
  { shortLabel: string; voice: string; color: string; bg: string }
> = {
  peek: {
    shortLabel: 'Cari',
    voice: 'Ketuk karang dan lamun untuk mencari teman laut yang bersembunyi!',
    color: '#22A8B8',
    bg: '#E2FAFD'
  },
  clean: {
    shortLabel: 'Bersih',
    voice: 'Pilih sampah di laut lalu masukkan ke jaring yang sama!',
    color: '#2DA37B',
    bg: '#E2FAF0'
  },
  guide: {
    shortLabel: 'Tuntun',
    voice: 'Ketuk gelembung arus berkilau untuk menuntun teman pulang!',
    color: '#3B82D6',
    bg: '#E5F2FF'
  },
  care: {
    shortLabel: 'Rawat',
    voice: 'Pilih alat yang sama lalu ketuk karang atau teman laut!',
    color: '#E57A4B',
    bg: '#FFF0E6'
  },
  garden: {
    shortLabel: 'Taman',
    voice: 'Hias taman karangmu sesukamu! Pilih teman lalu ketuk taman!',
    color: '#C65BA8',
    bg: '#FCEBF7'
  }
};

export const REGIONS: Record<OceanRegionId, OceanRegionDef> = {
  laguna: {
    id: 'laguna',
    name: 'Laguna Cerah',
    skyTop: '#64D7F5',
    waterMid: '#24A8C7',
    waterDeep: '#127394',
    sandLight: '#FBE5B0',
    sandDark: '#DFB66F',
    accent: '#FF9852',
    rayColor: '#DDFBFF'
  },
  'padang-lamun': {
    id: 'padang-lamun',
    name: 'Padang Lamun',
    skyTop: '#6EE2D4',
    waterMid: '#20A895',
    waterDeep: '#116E66',
    sandLight: '#EFE3B5',
    sandDark: '#C9B374',
    accent: '#7BD858',
    rayColor: '#E1FFF6'
  },
  'terumbu-pelangi': {
    id: 'terumbu-pelangi',
    name: 'Terumbu Pelangi',
    skyTop: '#75C9FA',
    waterMid: '#2A90D6',
    waterDeep: '#1B5D9E',
    sandLight: '#F8DFBF',
    sandDark: '#D8A878',
    accent: '#F06A9C',
    rayColor: '#E3F6FF'
  },
  'gua-mutiara': {
    id: 'gua-mutiara',
    name: 'Gua Mutiara',
    skyTop: '#8FA9F5',
    waterMid: '#486EC2',
    waterDeep: '#2A438A',
    sandLight: '#E8DFF2',
    sandDark: '#B9AAD2',
    accent: '#F79CE0',
    rayColor: '#EBE8FF'
  },
  'teluk-lentera': {
    id: 'teluk-lentera',
    name: 'Teluk Lentera',
    skyTop: '#56A4E6',
    waterMid: '#285CA8',
    waterDeep: '#183770',
    sandLight: '#C5D8F0',
    sandDark: '#8AA4C7',
    accent: '#FFD858',
    rayColor: '#B8F3FF'
  },
  'istana-karang': {
    id: 'istana-karang',
    name: 'Istana Karang',
    skyTop: '#79E3EB',
    waterMid: '#2BA2C8',
    waterDeep: '#1A6296',
    sandLight: '#FFEAB8',
    sandDark: '#DFBA73',
    accent: '#FFD147',
    rayColor: '#FFF7CE'
  }
};

export const CREATURE_ORDER: SeaCreatureId[] = [
  'clownfish',
  'starfish',
  'seahorse',
  'turtle',
  'octopus',
  'manta',
  'crab',
  'pearl-clam',
  'jellyfish',
  'whale',
  'dolphin',
  'narwhal'
];

export const DECOR_ORDER: GardenDecorId[] = [
  'fan-coral',
  'kelp',
  'staghorn',
  'anemone',
  'lantern-rock',
  'sandcastle',
  'shell-arch',
  'bubble-pipe',
  'pearl-chest',
  'sea-tulip',
  'brain-coral',
  'star-pillar'
];

export const ALL_COLLECTIBLES: GardenItemId[] = [...CREATURE_ORDER, ...DECOR_ORDER];

export const CREATURE_LABELS: Record<SeaCreatureId, string> = {
  clownfish: 'Ikan Badut',
  starfish: 'Bintang Laut',
  seahorse: 'Kuda Laut',
  turtle: 'Penyu Kecil',
  octopus: 'Gurita Ceria',
  manta: 'Ikan Pari',
  crab: 'Kepiting Merah',
  'pearl-clam': 'Kerang Mutiara',
  jellyfish: 'Ubur-ubur',
  whale: 'Paus Kecil',
  dolphin: 'Lumba-lumba',
  narwhal: 'Narwal Lucu'
};

export const DECOR_LABELS: Record<GardenDecorId, string> = {
  'fan-coral': 'Karang Kipas',
  kelp: 'Lamun Hijau',
  staghorn: 'Karang Mahkota',
  anemone: 'Anemon Pink',
  'lantern-rock': 'Batu Lentera',
  sandcastle: 'Istana Pasir',
  'shell-arch': 'Gapura Kerang',
  'bubble-pipe': 'Pipa Gelembung',
  'pearl-chest': 'Peti Mutiara',
  'sea-tulip': 'Bunga Laut',
  'brain-coral': 'Karang Bulat',
  'star-pillar': 'Tiang Bintang'
};

export const GARDEN_ITEM_LABELS: Record<GardenItemId, string> = {
  ...CREATURE_LABELS,
  ...DECOR_LABELS
};

export const TRASH_LABELS: Record<TrashKind, string> = {
  bottle: 'Botol Plastik',
  bag: 'Kantong Plastik',
  cup: 'Gelas Plastik',
  can: 'Kaleng',
  tin: 'Tutup Kaleng',
  jar: 'Botol Kaca'
};

export const BIN_META: Record<TrashBinId, { label: string; color: string; rim: string; iconKind: TrashKind }> = {
  plastic: { label: 'Plastik', color: '#2FA6D6', rim: '#7AD9F7', iconKind: 'bottle' },
  metal: { label: 'Kaleng', color: '#E88C34', rim: '#FFD07A', iconKind: 'can' },
  glass: { label: 'Kaca', color: '#41B384', rim: '#9BE9C5', iconKind: 'jar' }
};

export const CARE_TOOL_META: Record<CareToolId, { label: string; color: string; voice: string }> = {
  bubble: { label: 'Gelembung', color: '#49B8EC', voice: 'Tiup gelembung ceria!' },
  sponge: { label: 'Spons', color: '#F5C445', voice: 'Gosok lembut sampai bersih!' },
  feed: { label: 'Makan', color: '#58C46A', voice: 'Beri camilan laut!' },
  light: { label: 'Lentera', color: '#FF9E44', voice: 'Nyalakan cahaya hangat!' }
};

export const GARDEN_THEMES: Record<
  GardenThemeId,
  { label: string; top: string; mid: string; deep: string; sand: string; swatch: string }
> = {
  turquoise: {
    label: 'Pirus',
    top: '#75E2FA',
    mid: '#23AAC8',
    deep: '#106F90',
    sand: '#F9E3AE',
    swatch: '#23AAC8'
  },
  rainbow: {
    label: 'Pelangi',
    top: '#90D7FF',
    mid: '#428BD4',
    deep: '#245299',
    sand: '#F8DFBF',
    swatch: '#E574B0'
  },
  pearl: {
    label: 'Mutiara',
    top: '#9CB2FA',
    mid: '#5268BC',
    deep: '#293C82',
    sand: '#E8DDF5',
    swatch: '#7B74E0'
  },
  sunrise: {
    label: 'Fajar',
    top: '#96ECF0',
    mid: '#38A2B8',
    deep: '#1C5B85',
    sand: '#FFE8B0',
    swatch: '#F7C245'
  }
};

export const GARDEN_THEME_ORDER: GardenThemeId[] = ['turquoise', 'rainbow', 'pearl', 'sunrise'];

export const ZONES: OceanZoneDef[] = [
  {
    index: 0,
    id: 'teluk-bintang',
    regionId: 'laguna',
    name: 'Teluk Bintang',
    shortName: 'Bintang',
    introVoice: 'Selamat datang di Teluk Bintang! Ayo cari ikan badut dan bersihkan laguna.',
    rewardCreature: 'clownfish',
    rewardDecor: 'fan-coral',
    guideAnimal: 'clownfish',
    mapX: 11,
    mapY: 72,
    binIds: ['plastic', 'metal'],
    careTools: ['bubble', 'sponge'],
    gardenTheme: 'turquoise'
  },
  {
    index: 1,
    id: 'kebun-koral',
    regionId: 'laguna',
    name: 'Kebun Koral',
    shortName: 'Koral',
    introVoice: 'Kita tiba di Kebun Koral! Bintang laut sedang bermain petak umpet.',
    rewardCreature: 'starfish',
    rewardDecor: 'brain-coral',
    guideAnimal: 'starfish',
    mapX: 20,
    mapY: 42,
    binIds: ['plastic', 'metal'],
    careTools: ['bubble', 'feed'],
    gardenTheme: 'turquoise'
  },
  {
    index: 2,
    id: 'padang-lamun',
    regionId: 'padang-lamun',
    name: 'Padang Lamun',
    shortName: 'Lamun',
    introVoice: 'Lihat daun lamun yang bergoyang! Kuda laut menunggumu.',
    rewardCreature: 'seahorse',
    rewardDecor: 'kelp',
    guideAnimal: 'seahorse',
    mapX: 30,
    mapY: 66,
    binIds: ['plastic', 'metal'],
    careTools: ['sponge', 'feed'],
    gardenTheme: 'turquoise'
  },
  {
    index: 3,
    id: 'hutan-rumput',
    regionId: 'padang-lamun',
    name: 'Hutan Rumput',
    shortName: 'Penyu',
    introVoice: 'Ayo bantu penyu kecil berenang aman di Hutan Rumput.',
    rewardCreature: 'turtle',
    rewardDecor: 'bubble-pipe',
    guideAnimal: 'turtle',
    mapX: 39,
    mapY: 36,
    binIds: ['plastic', 'metal', 'glass'],
    careTools: ['bubble', 'sponge', 'feed'],
    gardenTheme: 'turquoise'
  },
  {
    index: 4,
    id: 'tebing-pelangi',
    regionId: 'terumbu-pelangi',
    name: 'Tebing Pelangi',
    shortName: 'Gurita',
    introVoice: 'Indahnya Tebing Pelangi! Gurita ceria suka warna-warni karang.',
    rewardCreature: 'octopus',
    rewardDecor: 'staghorn',
    guideAnimal: 'octopus',
    mapX: 48,
    mapY: 68,
    binIds: ['plastic', 'metal', 'glass'],
    careTools: ['bubble', 'sponge', 'feed'],
    gardenTheme: 'rainbow'
  },
  {
    index: 5,
    id: 'celah-anemon',
    regionId: 'terumbu-pelangi',
    name: 'Celah Anemon',
    shortName: 'Pari',
    introVoice: 'Ikan pari melayang lembut di atas anemon. Ayo kita rawat bersama!',
    rewardCreature: 'manta',
    rewardDecor: 'anemone',
    guideAnimal: 'manta',
    mapX: 56,
    mapY: 38,
    binIds: ['plastic', 'metal', 'glass'],
    careTools: ['bubble', 'feed', 'light'],
    gardenTheme: 'rainbow'
  },
  {
    index: 6,
    id: 'gua-mutiara',
    regionId: 'gua-mutiara',
    name: 'Gua Mutiara',
    shortName: 'Kepiting',
    introVoice: 'Gua Mutiara berkilau lembut! Kepiting merah siap bermain.',
    rewardCreature: 'crab',
    rewardDecor: 'pearl-chest',
    guideAnimal: 'crab',
    mapX: 64,
    mapY: 70,
    binIds: ['plastic', 'metal', 'glass'],
    careTools: ['sponge', 'feed', 'light'],
    gardenTheme: 'pearl'
  },
  {
    index: 7,
    id: 'lembah-kerang',
    regionId: 'gua-mutiara',
    name: 'Lembah Kerang',
    shortName: 'Kerang',
    introVoice: 'Di Lembah Kerang ada mutiara cantik. Ayo cari dan bersihkan!',
    rewardCreature: 'pearl-clam',
    rewardDecor: 'shell-arch',
    guideAnimal: 'pearl-clam',
    mapX: 72,
    mapY: 38,
    binIds: ['plastic', 'metal', 'glass'],
    careTools: ['bubble', 'sponge', 'light'],
    gardenTheme: 'pearl'
  },
  {
    index: 8,
    id: 'teluk-lentera',
    regionId: 'teluk-lentera',
    name: 'Teluk Lentera',
    shortName: 'Ubur',
    introVoice: 'Wah, ubur-ubur bercahaya di Teluk Lentera!',
    rewardCreature: 'jellyfish',
    rewardDecor: 'lantern-rock',
    guideAnimal: 'jellyfish',
    mapX: 79,
    mapY: 68,
    binIds: ['plastic', 'metal', 'glass'],
    careTools: ['bubble', 'sponge', 'feed', 'light'],
    gardenTheme: 'pearl'
  },
  {
    index: 9,
    id: 'taman-ubur',
    regionId: 'teluk-lentera',
    name: 'Taman Cahaya',
    shortName: 'Paus',
    introVoice: 'Paus kecil bernyanyi lembut di Taman Cahaya!',
    rewardCreature: 'whale',
    rewardDecor: 'sea-tulip',
    guideAnimal: 'whale',
    mapX: 86,
    mapY: 36,
    binIds: ['plastic', 'metal', 'glass'],
    careTools: ['bubble', 'sponge', 'feed', 'light'],
    gardenTheme: 'sunrise'
  },
  {
    index: 10,
    id: 'gerbang-pasir',
    regionId: 'istana-karang',
    name: 'Gerbang Pasir',
    shortName: 'Lumba',
    introVoice: 'Lumba-lumba mengajak kita menuju Istana Karang!',
    rewardCreature: 'dolphin',
    rewardDecor: 'star-pillar',
    guideAnimal: 'dolphin',
    mapX: 90,
    mapY: 68,
    binIds: ['plastic', 'metal', 'glass'],
    careTools: ['bubble', 'sponge', 'feed', 'light'],
    gardenTheme: 'sunrise'
  },
  {
    index: 11,
    id: 'istana-karang',
    regionId: 'istana-karang',
    name: 'Istana Karang',
    shortName: 'Istana',
    introVoice: 'Hore! Kita sampai di Istana Karang bersama narwal lucu!',
    rewardCreature: 'narwhal',
    rewardDecor: 'sandcastle',
    guideAnimal: 'narwhal',
    mapX: 94,
    mapY: 42,
    binIds: ['plastic', 'metal', 'glass'],
    careTools: ['bubble', 'sponge', 'feed', 'light'],
    gardenTheme: 'sunrise'
  }
];

export const ZONE_ORDER: OceanZoneId[] = ZONES.map((z) => z.id);

export const ZONE_MAP: Record<OceanZoneId, OceanZoneDef> = Object.fromEntries(
  ZONES.map((z) => [z.id, z])
) as Record<OceanZoneId, OceanZoneDef>;

export function getZoneByIndex(index: number): OceanZoneDef {
  const clamped = Math.max(0, Math.min(ZONES.length - 1, Math.floor(index)));
  return ZONES[clamped];
}

export function getStageMode(stageIndex: number): OceanStageMode {
  const clamped = Math.max(0, Math.min(STAGES_PER_ZONE - 1, Math.floor(stageIndex)));
  return STAGE_ORDER[clamped];
}

export function makeStageKey(zoneId: OceanZoneId, stageIndex: number): string {
  return `${zoneId}:${stageIndex}`;
}

export function isCreatureItem(itemId: GardenItemId): itemId is SeaCreatureId {
  return (CREATURE_ORDER as string[]).includes(itemId);
}

/** PRNG deterministik Mulberry32 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleSeeded<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
