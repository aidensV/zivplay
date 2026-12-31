/* ZivPlay — Angkasa Zivi: data 12 planet, rasi bintang, makhluk lucu & harta orbit */
import type {
  CareItemId,
  CargoItemId,
  ConstellationShapeId,
  PlanetDef,
  PlanetId,
  SpaceStageMode,
  TreasureId
} from './types';

export const STAGES_PER_PLANET = 5;

export const SPACE_STAGE_ORDER: SpaceStageMode[] = [
  'launch',
  'fly',
  'constellation',
  'creature',
  'collect'
];

export const SPACE_STAGE_META: Record<
  SpaceStageMode,
  { shortLabel: string; voice: string; color: string; badge: string }
> = {
  launch: {
    shortLabel: 'Roket',
    voice: 'Isi bekal yang berkilau lalu luncurkan roket!',
    color: '#FF914D',
    badge: '#FFF0E2'
  },
  fly: {
    shortLabel: 'Terbang',
    voice: 'Arahkan roket melewati cincin bintang!',
    color: '#46C7E8',
    badge: '#E4F9FF'
  },
  constellation: {
    shortLabel: 'Rasi',
    voice: 'Sambungkan bintang yang berkilau berurutan!',
    color: '#FFD147',
    badge: '#FFF9DF'
  },
  creature: {
    shortLabel: 'Teman',
    voice: 'Cari teman kecil lalu bantu dengan hadiah!',
    color: '#FF7EB6',
    badge: '#FFECF5'
  },
  collect: {
    shortLabel: 'Koleksi',
    voice: 'Tempel harta bintang di sekitar planetmu!',
    color: '#6CE0A0',
    badge: '#E6FFF1'
  }
};

export const CARGO_LABELS: Record<CargoItemId, string> = {
  fuel: 'Baterai Surya',
  crystal: 'Kristal',
  'star-battery': 'Daya Bintang',
  'snack-box': 'Bekal',
  compass: 'Kompas',
  'music-pod': 'Musik',
  'shield-orb': 'Pelindung',
  'seed-jar': 'Benih'
};

export const CARGO_ORDER: CargoItemId[] = Object.keys(CARGO_LABELS) as CargoItemId[];

export const CARE_LABELS: Record<CareItemId, string> = {
  'star-fruit': 'Buah Bintang',
  'cloud-blanket': 'Selimut Awan',
  'moon-lamp': 'Lampu Bulan',
  'bell-music': 'Lonceng Musik',
  'glow-flower': 'Bunga Cahaya',
  'dew-drop': 'Tetes Embun',
  'sun-glasses': 'Kacamata',
  'star-pillow': 'Bantal Awan'
};

export const CARE_ORDER: CareItemId[] = Object.keys(CARE_LABELS) as CareItemId[];

export const TREASURE_LABELS: Record<TreasureId, string> = {
  'mini-moon': 'Bulan Mini',
  'glow-crystal': 'Kristal',
  'light-ring': 'Cincin Cahaya',
  'zivi-flag': 'Bendera Zivi',
  'star-seed': 'Benih Bintang',
  'comet-gem': 'Permata Komet',
  'music-note': 'Nada Ajaib',
  'planet-badge': 'Lencana'
};

export const TREASURE_ORDER: TreasureId[] = Object.keys(TREASURE_LABELS) as TreasureId[];

/** Titik-titik bintang (xPct, yPct dalam kanvas 100x100) untuk 12 bentuk rasi bintang */
export const CONSTELLATION_POINTS: Record<
  ConstellationShapeId,
  Array<{ xPct: number; yPct: number }>
> = {
  fish: [
    { xPct: 18, yPct: 50 },
    { xPct: 38, yPct: 26 },
    { xPct: 64, yPct: 34 },
    { xPct: 84, yPct: 50 },
    { xPct: 64, yPct: 68 },
    { xPct: 38, yPct: 74 },
    { xPct: 18, yPct: 50 }
  ],
  heart: [
    { xPct: 50, yPct: 78 },
    { xPct: 22, yPct: 50 },
    { xPct: 28, yPct: 26 },
    { xPct: 50, yPct: 38 },
    { xPct: 72, yPct: 26 },
    { xPct: 78, yPct: 50 },
    { xPct: 50, yPct: 78 }
  ],
  rocket: [
    { xPct: 50, yPct: 16 },
    { xPct: 68, yPct: 40 },
    { xPct: 66, yPct: 70 },
    { xPct: 50, yPct: 82 },
    { xPct: 34, yPct: 70 },
    { xPct: 32, yPct: 40 },
    { xPct: 50, yPct: 16 }
  ],
  crown: [
    { xPct: 18, yPct: 70 },
    { xPct: 22, yPct: 30 },
    { xPct: 38, yPct: 54 },
    { xPct: 50, yPct: 22 },
    { xPct: 62, yPct: 54 },
    { xPct: 78, yPct: 30 },
    { xPct: 82, yPct: 70 }
  ],
  butterfly: [
    { xPct: 50, yPct: 50 },
    { xPct: 26, yPct: 24 },
    { xPct: 20, yPct: 58 },
    { xPct: 50, yPct: 68 },
    { xPct: 80, yPct: 58 },
    { xPct: 74, yPct: 24 },
    { xPct: 50, yPct: 50 }
  ],
  moon: [
    { xPct: 62, yPct: 18 },
    { xPct: 36, yPct: 26 },
    { xPct: 24, yPct: 50 },
    { xPct: 36, yPct: 74 },
    { xPct: 64, yPct: 80 },
    { xPct: 50, yPct: 58 },
    { xPct: 62, yPct: 18 }
  ],
  whale: [
    { xPct: 16, yPct: 58 },
    { xPct: 34, yPct: 34 },
    { xPct: 64, yPct: 36 },
    { xPct: 82, yPct: 56 },
    { xPct: 66, yPct: 70 },
    { xPct: 36, yPct: 70 },
    { xPct: 16, yPct: 58 }
  ],
  bird: [
    { xPct: 18, yPct: 56 },
    { xPct: 38, yPct: 28 },
    { xPct: 54, yPct: 48 },
    { xPct: 74, yPct: 26 },
    { xPct: 82, yPct: 56 },
    { xPct: 50, yPct: 74 },
    { xPct: 18, yPct: 56 }
  ],
  flower: [
    { xPct: 50, yPct: 18 },
    { xPct: 74, yPct: 34 },
    { xPct: 74, yPct: 64 },
    { xPct: 50, yPct: 80 },
    { xPct: 26, yPct: 64 },
    { xPct: 26, yPct: 34 },
    { xPct: 50, yPct: 18 }
  ],
  kite: [
    { xPct: 50, yPct: 16 },
    { xPct: 78, yPct: 44 },
    { xPct: 50, yPct: 70 },
    { xPct: 22, yPct: 44 },
    { xPct: 50, yPct: 16 },
    { xPct: 56, yPct: 84 },
    { xPct: 42, yPct: 86 }
  ],
  bear: [
    { xPct: 24, yPct: 30 },
    { xPct: 38, yPct: 24 },
    { xPct: 62, yPct: 24 },
    { xPct: 76, yPct: 30 },
    { xPct: 70, yPct: 70 },
    { xPct: 30, yPct: 70 },
    { xPct: 24, yPct: 30 }
  ],
  cup: [
    { xPct: 26, yPct: 24 },
    { xPct: 74, yPct: 24 },
    { xPct: 66, yPct: 58 },
    { xPct: 50, yPct: 68 },
    { xPct: 50, yPct: 82 },
    { xPct: 34, yPct: 58 },
    { xPct: 26, yPct: 24 }
  ]
};

export const PLANETS: PlanetDef[] = [
  {
    id: 'bulan-madu',
    order: 1,
    name: 'Bulan Madu',
    shortName: 'Bulan Madu',
    skyTop: '#16204A',
    skyMid: '#243570',
    skyBottom: '#3E4C91',
    nebulaA: '#6E8EFB',
    nebulaB: '#FFD166',
    surfaceColor: '#FFE082',
    surfaceShade: '#E0A83A',
    accent: '#FFD147',
    accentLight: '#FFF2B2',
    hasRing: false,
    creatureName: 'Kiki',
    creatureColor: '#FFF4D6',
    creatureBelly: '#FFD166',
    creatureKind: 'bunny-moon',
    constellation: 'moon',
    constellationName: 'Bulan Sabit',
    careNeeds: ['star-fruit', 'moon-lamp', 'cloud-blanket'],
    treasures: ['mini-moon', 'glow-crystal', 'zivi-flag', 'star-seed', 'planet-badge', 'comet-gem'],
    welcomeVoice: 'Ayo terbang ke Bulan Madu bertemu Kiki!',
    pattern: 'craters'
  },
  {
    id: 'planet-jeruk',
    order: 2,
    name: 'Planet Jeruk',
    shortName: 'Jeruk',
    skyTop: '#1E1A48',
    skyMid: '#3C2A6E',
    skyBottom: '#6D3E78',
    nebulaA: '#FF914D',
    nebulaB: '#FFD166',
    surfaceColor: '#FF9F43',
    surfaceShade: '#D86C1F',
    accent: '#FF8A3D',
    accentLight: '#FFD2AD',
    hasRing: false,
    creatureName: 'Pipi',
    creatureColor: '#FFB35C',
    creatureBelly: '#FFF2C8',
    creatureKind: 'citrus-orb',
    constellation: 'fish',
    constellationName: 'Ikan Bintang',
    careNeeds: ['dew-drop', 'sun-glasses', 'star-fruit'],
    treasures: ['glow-crystal', 'light-ring', 'zivi-flag', 'star-seed', 'comet-gem', 'planet-badge'],
    welcomeVoice: 'Wuss! Ayo menuju Planet Jeruk yang hangat!',
    pattern: 'stripes'
  },
  {
    id: 'nebula-stroberi',
    order: 3,
    name: 'Nebula Stroberi',
    shortName: 'Stroberi',
    skyTop: '#241545',
    skyMid: '#4A2166',
    skyBottom: '#82347A',
    nebulaA: '#FF7EB6',
    nebulaB: '#FFB3D9',
    surfaceColor: '#FF7A9E',
    surfaceShade: '#D14872',
    accent: '#FF6B9A',
    accentLight: '#FFC9DA',
    hasRing: false,
    creatureName: 'Mimi',
    creatureColor: '#FFA1BD',
    creatureBelly: '#FFF1F6',
    creatureKind: 'berry-puff',
    constellation: 'heart',
    constellationName: 'Hati Ajaib',
    careNeeds: ['glow-flower', 'bell-music', 'star-pillow'],
    treasures: ['mini-moon', 'star-seed', 'music-note', 'zivi-flag', 'glow-crystal', 'planet-badge'],
    welcomeVoice: 'Wah, Nebula Stroberi harum dan manis!',
    pattern: 'spots'
  },
  {
    id: 'saturnus-cincin',
    order: 4,
    name: 'Saturnus Cincin',
    shortName: 'Saturnus',
    skyTop: '#11253E',
    skyMid: '#1C4366',
    skyBottom: '#326A88',
    nebulaA: '#5BE0D0',
    nebulaB: '#FFD166',
    surfaceColor: '#F3C77B',
    surfaceShade: '#C78E43',
    accent: '#4DD8C8',
    accentLight: '#C5FBF4',
    ringColor: '#FFE599',
    hasRing: true,
    creatureName: 'Riko',
    creatureColor: '#72E6D2',
    creatureBelly: '#FFF6D6',
    creatureKind: 'ring-worm',
    constellation: 'crown',
    constellationName: 'Mahkota',
    careNeeds: ['bell-music', 'star-fruit', 'moon-lamp'],
    treasures: ['light-ring', 'comet-gem', 'zivi-flag', 'mini-moon', 'glow-crystal', 'planet-badge'],
    welcomeVoice: 'Ayo meluncur melewati cincin Saturnus!',
    pattern: 'stripes'
  },
  {
    id: 'planet-mint',
    order: 5,
    name: 'Planet Mint',
    shortName: 'Mint',
    skyTop: '#0E2936',
    skyMid: '#174E5E',
    skyBottom: '#287A7C',
    nebulaA: '#64F2C8',
    nebulaB: '#8EDBFF',
    surfaceColor: '#6CE3AE',
    surfaceShade: '#2EA879',
    accent: '#59E8AC',
    accentLight: '#D2FCE8',
    hasRing: false,
    creatureName: 'Lolo',
    creatureColor: '#74F0B7',
    creatureBelly: '#F4FFE0',
    creatureKind: 'star-frog',
    constellation: 'flower',
    constellationName: 'Bunga Cahaya',
    careNeeds: ['dew-drop', 'glow-flower', 'cloud-blanket'],
    treasures: ['star-seed', 'glow-crystal', 'zivi-flag', 'mini-moon', 'music-note', 'planet-badge'],
    welcomeVoice: 'Segarnya Planet Mint bersama Lolo!',
    pattern: 'spots'
  },
  {
    id: 'awan-pelangi',
    order: 6,
    name: 'Awan Pelangi',
    shortName: 'Pelangi',
    skyTop: '#1E2561',
    skyMid: '#374896',
    skyBottom: '#5D6FC2',
    nebulaA: '#FF9BD2',
    nebulaB: '#6EE7FF',
    surfaceColor: '#A0D8FF',
    surfaceShade: '#5FA8E5',
    accent: '#FF85C0',
    accentLight: '#D9F3FF',
    ringColor: '#FF9ED2',
    hasRing: true,
    creatureName: 'Nori',
    creatureColor: '#7CD3FF',
    creatureBelly: '#FFF4B8',
    creatureKind: 'rainbow-bird',
    constellation: 'butterfly',
    constellationName: 'Kupu-Kupu',
    careNeeds: ['bell-music', 'cloud-blanket', 'sun-glasses'],
    treasures: ['light-ring', 'music-note', 'star-seed', 'zivi-flag', 'comet-gem', 'planet-badge'],
    welcomeVoice: 'Terbang tinggi ke Awan Pelangi!',
    pattern: 'swirls'
  },
  {
    id: 'komet-biru',
    order: 7,
    name: 'Komet Biru',
    shortName: 'Komet Biru',
    skyTop: '#0F1F47',
    skyMid: '#1C3F7D',
    skyBottom: '#2F69A8',
    nebulaA: '#62C8FF',
    nebulaB: '#A5F3FF',
    surfaceColor: '#62B6FF',
    surfaceShade: '#2E78C7',
    accent: '#63D2FF',
    accentLight: '#CCF1FF',
    hasRing: false,
    creatureName: 'Tobi',
    creatureColor: '#7AC8FF',
    creatureBelly: '#EBF9FF',
    creatureKind: 'blue-whale',
    constellation: 'whale',
    constellationName: 'Paus Biru',
    careNeeds: ['dew-drop', 'star-pillow', 'moon-lamp'],
    treasures: ['comet-gem', 'mini-moon', 'glow-crystal', 'zivi-flag', 'light-ring', 'planet-badge'],
    welcomeVoice: 'Halo Tobi di Komet Biru!',
    pattern: 'swirls'
  },
  {
    id: 'planet-madu-emas',
    order: 8,
    name: 'Madu Emas',
    shortName: 'Madu Emas',
    skyTop: '#241B40',
    skyMid: '#4D3263',
    skyBottom: '#82526B',
    nebulaA: '#FFD147',
    nebulaB: '#FF9E64',
    surfaceColor: '#FFD24C',
    surfaceShade: '#D1931B',
    accent: '#FFD147',
    accentLight: '#FFF0B8',
    ringColor: '#FFE88A',
    hasRing: true,
    creatureName: 'Bibo',
    creatureColor: '#FFE066',
    creatureBelly: '#593A22',
    creatureKind: 'cosmic-bee',
    constellation: 'kite',
    constellationName: 'Layang-Layang',
    careNeeds: ['glow-flower', 'star-fruit', 'bell-music'],
    treasures: ['star-seed', 'glow-crystal', 'comet-gem', 'zivi-flag', 'mini-moon', 'planet-badge'],
    welcomeVoice: 'Bzz! Ayo temani Bibo di Madu Emas!',
    pattern: 'stripes'
  },
  {
    id: 'lembah-kristal',
    order: 9,
    name: 'Lembah Kristal',
    shortName: 'Kristal',
    skyTop: '#161B44',
    skyMid: '#2E2F75',
    skyBottom: '#4D55A6',
    nebulaA: '#A69BFF',
    nebulaB: '#66E8FF',
    surfaceColor: '#90E0EF',
    surfaceShade: '#48A3C7',
    accent: '#B197FC',
    accentLight: '#E5DCFF',
    hasRing: false,
    creatureName: 'Cica',
    creatureColor: '#9BF6FF',
    creatureBelly: '#FFFFFF',
    creatureKind: 'gem-sprite',
    constellation: 'rocket',
    constellationName: 'Roket Zivi',
    careNeeds: ['moon-lamp', 'glow-flower', 'dew-drop'],
    treasures: ['glow-crystal', 'comet-gem', 'light-ring', 'zivi-flag', 'star-seed', 'planet-badge'],
    welcomeVoice: 'Berkilaunya Lembah Kristal!',
    pattern: 'craters'
  },
  {
    id: 'pulau-lavendel',
    order: 10,
    name: 'Pulau Lavendel',
    shortName: 'Lavendel',
    skyTop: '#1F163E',
    skyMid: '#3E2A6E',
    skyBottom: '#6E459C',
    nebulaA: '#C792FF',
    nebulaB: '#FF9CE3',
    surfaceColor: '#C59CFF',
    surfaceShade: '#8856CC',
    accent: '#D0A9FF',
    accentLight: '#F0E3FF',
    ringColor: '#F3B8FF',
    hasRing: true,
    creatureName: 'Upi',
    creatureColor: '#D6A4FF',
    creatureBelly: '#FFF0FC',
    creatureKind: 'dream-octo',
    constellation: 'bear',
    constellationName: 'Beruang Kecil',
    careNeeds: ['cloud-blanket', 'star-pillow', 'moon-lamp'],
    treasures: ['mini-moon', 'music-note', 'glow-crystal', 'zivi-flag', 'star-seed', 'planet-badge'],
    welcomeVoice: 'Lembutnya Pulau Lavendel bersama Upi!',
    pattern: 'spots'
  },
  {
    id: 'bintang-musik',
    order: 11,
    name: 'Bintang Musik',
    shortName: 'Musik',
    skyTop: '#132442',
    skyMid: '#244A73',
    skyBottom: '#3D7B91',
    nebulaA: '#70F0DE',
    nebulaB: '#FF9BB8',
    surfaceColor: '#FF9E6D',
    surfaceShade: '#D16542',
    accent: '#78F2D6',
    accentLight: '#DBFFF6',
    hasRing: false,
    creatureName: 'Dodo',
    creatureColor: '#FFBA85',
    creatureBelly: '#FFF4D8',
    creatureKind: 'note-snail',
    constellation: 'bird',
    constellationName: 'Burung Nada',
    careNeeds: ['bell-music', 'star-fruit', 'sun-glasses'],
    treasures: ['music-note', 'light-ring', 'comet-gem', 'zivi-flag', 'glow-crystal', 'planet-badge'],
    welcomeVoice: 'Ting-tong! Ayo bernyanyi di Bintang Musik!',
    pattern: 'swirls'
  },
  {
    id: 'galaksi-zivi',
    order: 12,
    name: 'Galaksi Zivi',
    shortName: 'Galaksi Zivi',
    skyTop: '#141740',
    skyMid: '#31236B',
    skyBottom: '#5D368F',
    nebulaA: '#FFD147',
    nebulaB: '#5EEAD4',
    surfaceColor: '#7BE8D6',
    surfaceShade: '#34A89B',
    accent: '#FFD147',
    accentLight: '#FFF5C4',
    ringColor: '#FFD86B',
    hasRing: true,
    creatureName: 'Zora',
    creatureColor: '#FFF3C4',
    creatureBelly: '#FF99C8',
    creatureKind: 'galaxy-fairy',
    constellation: 'cup',
    constellationName: 'Piala Bintang',
    careNeeds: ['glow-flower', 'bell-music', 'star-fruit'],
    treasures: ['planet-badge', 'light-ring', 'glow-crystal', 'comet-gem', 'music-note', 'zivi-flag'],
    welcomeVoice: 'Hore! Kita sampai di Galaksi Zivi!',
    pattern: 'swirls'
  }
];

export const PLANET_ORDER: PlanetId[] = PLANETS.map((p) => p.id);

export const PLANET_MAP: Record<PlanetId, PlanetDef> = PLANETS.reduce(
  (acc, planet) => {
    acc[planet.id] = planet;
    return acc;
  },
  {} as Record<PlanetId, PlanetDef>
);

export function getPlanetByIndex(index: number): PlanetDef {
  const safe = Math.max(0, Math.min(PLANETS.length - 1, Math.floor(index)));
  return PLANETS[safe];
}

export function makeSpaceStageKey(planetId: PlanetId, stageIndex: number): string {
  return `${planetId}:${stageIndex}`;
}

export function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

export function shuffleSeeded<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
