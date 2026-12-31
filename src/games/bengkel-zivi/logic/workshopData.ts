/* ZivPlay — Bengkel Zivi: data 12 kendaraan, warna cat, roda, stiker & meta tahap */
import type {
  PaintColorId,
  PartKind,
  StickerId,
  TuneActionKind,
  VehicleDef,
  VehicleId,
  WheelStyleId,
  WorkshopStageMode
} from './types';

export const STAGES_PER_VEHICLE = 5;

export const STAGE_ORDER: readonly WorkshopStageMode[] = [
  'assemble',
  'wheels',
  'wash',
  'paint',
  'tune'
];

export const STAGE_META: Record<
  WorkshopStageMode,
  { shortLabel: string; voice: string; color: string; hintIcon: string }
> = {
  assemble: {
    shortLabel: 'Rakit',
    voice: 'Ayo pasang bagian kendaraan ke bayangan yang cocok!',
    color: '#FF9852',
    hintIcon: 'wrench'
  },
  wheels: {
    shortLabel: 'Roda',
    voice: 'Pasang roda di poros, lalu kencangkan bautnya!',
    color: '#3E8EDE',
    hintIcon: 'wheel'
  },
  wash: {
    shortLabel: 'Cuci',
    voice: 'Gosok atau ketuk bercak lumpur sampai bersih berkilau!',
    color: '#2FB5C9',
    hintIcon: 'sponge'
  },
  paint: {
    shortLabel: 'Cat',
    voice: 'Pilih warna cat sesukamu dan tempel stiker ceria!',
    color: '#E65A8E',
    hintIcon: 'brush'
  },
  tune: {
    shortLabel: 'Uji',
    voice: 'Ayo cek klakson, lampu, dan pompa ban sebelum jalan!',
    color: '#46B976',
    hintIcon: 'flag'
  }
};

export const PAINT_COLORS: Record<
  PaintColorId,
  { label: string; fill: string; shade: string; highlight: string }
> = {
  coral: { label: 'Merah Ceria', fill: '#EF5B4B', shade: '#BE362A', highlight: '#FF9285' },
  sun: { label: 'Kuning Mentari', fill: '#FFD147', shade: '#D69412', highlight: '#FFF09A' },
  teal: { label: 'Hijau Toska', fill: '#2EB39C', shade: '#1D7D6D', highlight: '#7BE1CE' },
  sky: { label: 'Biru Langit', fill: '#4BA4F2', shade: '#286EB3', highlight: '#9BD0FF' },
  mint: { label: 'Hijau Daun', fill: '#69C96E', shade: '#3F9444', highlight: '#ACEB9F' },
  grape: { label: 'Ungu Manis', fill: '#9C6CE0', shade: '#6A40A8', highlight: '#CFB2FA' },
  tangerine: { label: 'Jingga Hangat', fill: '#F7933B', shade: '#C46418', highlight: '#FFC585' },
  berry: { label: 'Merah Muda', fill: '#F26B9E', shade: '#BF3E6E', highlight: '#FFB0CE' }
};

export const PAINT_COLOR_ORDER: readonly PaintColorId[] = [
  'coral',
  'sun',
  'teal',
  'sky',
  'mint',
  'grape',
  'tangerine',
  'berry'
];

export const WHEEL_STYLES: Record<
  WheelStyleId,
  { label: string; rim: string; hub: string; ring: string }
> = {
  classic: { label: 'Klasik', rim: '#DFE7EF', hub: '#738294', ring: '#343A42' },
  chunky: { label: 'Gagah', rim: '#FFD147', hub: '#C97B18', ring: '#2C3036' },
  star: { label: 'Bintang', rim: '#5CC2FF', hub: '#FFF8DE', ring: '#323842' },
  whitewall: { label: 'Manis', rim: '#EF5B4B', hub: '#FFF8EC', ring: '#36363C' },
  sunny: { label: 'Pelangi', rim: '#69C96E', hub: '#FFD147', ring: '#32363E' }
};

export const WHEEL_STYLE_ORDER: readonly WheelStyleId[] = [
  'classic',
  'chunky',
  'star',
  'whitewall',
  'sunny'
];

export const STICKER_LABELS: Record<StickerId, string> = {
  star: 'Bintang',
  heart: 'Hati',
  lightning: 'Kilat',
  flower: 'Bunga',
  rainbow: 'Pelangi',
  stripe: 'Garis',
  smile: 'Senyum',
  paw: 'Jejak',
  sparkle: 'Kilau',
  leaf: 'Daun'
};

export const STICKER_ORDER: readonly StickerId[] = [
  'star',
  'heart',
  'lightning',
  'flower',
  'rainbow',
  'stripe',
  'smile',
  'paw',
  'sparkle',
  'leaf'
];

export const PART_LABELS: Record<PartKind, string> = {
  body: 'Bodi',
  cabin: 'Kabin',
  window: 'Jendela',
  hood: 'Kap',
  bumper: 'Bemper',
  headlight: 'Lampu',
  'roof-gear': 'Atap',
  exhaust: 'Knalpot',
  'rear-box': 'Bak',
  door: 'Pintu',
  wing: 'Sayap',
  beacon: 'Sirine'
};

export const ALL_PART_KINDS: readonly PartKind[] = Object.keys(PART_LABELS) as PartKind[];

export const TUNE_ACTION_LABELS: Record<TuneActionKind, string> = {
  horn: 'Bunyikan Klakson',
  lights: 'Nyalakan Lampu',
  air: 'Pompa Ban',
  fuel: 'Isi Energi',
  shine: 'Lap Mengilap',
  roll: 'Coba Putar!'
};

export const VEHICLES: readonly VehicleDef[] = [
  {
    id: 'mobil-merah',
    order: 0,
    name: 'Mobil Kecil',
    shortName: 'Sedan',
    wallTop: '#CDEEFF',
    wallBottom: '#FFF1D4',
    accent: '#EF5B4B',
    accentDark: '#BE362A',
    defaultPaint: 'coral',
    secondaryColor: '#FFF7E2',
    roofGearType: 'rack',
    defaultWheel: 'classic',
    wheelCount: 2,
    axlePositions: [
      { id: 'w-left', x: 70, y: 112, r: 22 },
      { id: 'w-right', x: 174, y: 112, r: 22 }
    ],
    welcomeVoice: 'Ayo rakit Mobil Kecil di Bengkel Zivi!',
    bodyShape: 'sedan'
  },
  {
    id: 'bus-kuning',
    order: 1,
    name: 'Bus Sekolah',
    shortName: 'Bus',
    wallTop: '#DDF2C8',
    wallBottom: '#FFF3CC',
    accent: '#F6B83B',
    accentDark: '#C98312',
    defaultPaint: 'sun',
    secondaryColor: '#4BA4F2',
    roofGearType: 'school-sign',
    defaultWheel: 'whitewall',
    wheelCount: 2,
    axlePositions: [
      { id: 'w-left', x: 64, y: 112, r: 22 },
      { id: 'w-right', x: 180, y: 112, r: 22 }
    ],
    welcomeVoice: 'Bus Sekolah mau dirapikan! Ayo mulai!',
    bodyShape: 'bus'
  },
  {
    id: 'truk-pasir',
    order: 2,
    name: 'Truk Pasir',
    shortName: 'Truk',
    wallTop: '#FDE8C8',
    wallBottom: '#FFF4DE',
    accent: '#F7933B',
    accentDark: '#C46418',
    defaultPaint: 'tangerine',
    secondaryColor: '#FFD147',
    roofGearType: 'dump-bed',
    defaultWheel: 'chunky',
    wheelCount: 2,
    axlePositions: [
      { id: 'w-left', x: 68, y: 111, r: 24 },
      { id: 'w-right', x: 178, y: 111, r: 24 }
    ],
    welcomeVoice: 'Truk Pasir kuat sekali! Pasang bagiannya ya!',
    bodyShape: 'truck'
  },
  {
    id: 'pemadam',
    order: 3,
    name: 'Mobil Pemadam',
    shortName: 'Pemadam',
    wallTop: '#FFDAD4',
    wallBottom: '#FFF1E2',
    accent: '#E2453B',
    accentDark: '#A8261E',
    defaultPaint: 'coral',
    secondaryColor: '#FFFDF7',
    roofGearType: 'ladder',
    defaultWheel: 'classic',
    wheelCount: 2,
    axlePositions: [
      { id: 'w-left', x: 68, y: 112, r: 22 },
      { id: 'w-right', x: 176, y: 112, r: 22 }
    ],
    welcomeVoice: 'Wiu wiu! Ayo bantu Mobil Pemadam siap bertugas!',
    bodyShape: 'truck'
  },
  {
    id: 'ambulans',
    order: 4,
    name: 'Ambulans Ceria',
    shortName: 'Ambulans',
    wallTop: '#D3F4F0',
    wallBottom: '#FFF6E6',
    accent: '#2EB39C',
    accentDark: '#1D7D6D',
    defaultPaint: 'teal',
    secondaryColor: '#EF5B4B',
    roofGearType: 'cross-beacon',
    defaultWheel: 'whitewall',
    wheelCount: 2,
    axlePositions: [
      { id: 'w-left', x: 68, y: 112, r: 22 },
      { id: 'w-right', x: 176, y: 112, r: 22 }
    ],
    welcomeVoice: 'Ambulans Ceria siap dibersihkan dan dihias!',
    bodyShape: 'van'
  },
  {
    id: 'traktor',
    order: 5,
    name: 'Traktor Ladang',
    shortName: 'Traktor',
    wallTop: '#D4F0C8',
    wallBottom: '#FCF0C4',
    accent: '#5FB85C',
    accentDark: '#3B8239',
    defaultPaint: 'mint',
    secondaryColor: '#FFD147',
    roofGearType: 'canopy',
    defaultWheel: 'chunky',
    wheelCount: 2,
    axlePositions: [
      { id: 'w-left', x: 76, y: 106, r: 29 },
      { id: 'w-right', x: 176, y: 115, r: 19 }
    ],
    welcomeVoice: 'Brum brum! Traktor Ladang punya roda besar!',
    bodyShape: 'tractor'
  },
  {
    id: 'ekskavator',
    order: 6,
    name: 'Mobil Keruk',
    shortName: 'Keruk',
    wallTop: '#F9EBC4',
    wallBottom: '#FFF5DD',
    accent: '#E8A528',
    accentDark: '#AD7211',
    defaultPaint: 'sun',
    secondaryColor: '#5B6C7D',
    roofGearType: 'scoop',
    defaultWheel: 'chunky',
    wheelCount: 2,
    axlePositions: [
      { id: 'w-left', x: 72, y: 112, r: 23 },
      { id: 'w-right', x: 168, y: 112, r: 23 }
    ],
    welcomeVoice: 'Ayo rakit Mobil Keruk yang tangguh!',
    bodyShape: 'truck'
  },
  {
    id: 'mobil-es',
    order: 7,
    name: 'Truk Es Krim',
    shortName: 'Es Krim',
    wallTop: '#FFE0EE',
    wallBottom: '#FFF5E0',
    accent: '#F26B9E',
    accentDark: '#BF3E6E',
    defaultPaint: 'berry',
    secondaryColor: '#FFF5D6',
    roofGearType: 'ice-cone',
    defaultWheel: 'sunny',
    wheelCount: 2,
    axlePositions: [
      { id: 'w-left', x: 66, y: 112, r: 22 },
      { id: 'w-right', x: 176, y: 112, r: 22 }
    ],
    welcomeVoice: 'Ting ting! Truk Es Krim manis siap dihias!',
    bodyShape: 'van'
  },
  {
    id: 'kereta-mini',
    order: 8,
    name: 'Kereta Mini',
    shortName: 'Kereta',
    wallTop: '#D4E6FF',
    wallBottom: '#FFF1D6',
    accent: '#4BA4F2',
    accentDark: '#286EB3',
    defaultPaint: 'sky',
    secondaryColor: '#FFD147',
    roofGearType: 'funnel',
    defaultWheel: 'star',
    wheelCount: 3,
    axlePositions: [
      { id: 'w-left', x: 60, y: 114, r: 20 },
      { id: 'w-mid', x: 120, y: 114, r: 20 },
      { id: 'w-right', x: 180, y: 114, r: 20 }
    ],
    welcomeVoice: 'Tut tut! Kereta Mini punya tiga roda keren!',
    bodyShape: 'train'
  },
  {
    id: 'van-piknik',
    order: 9,
    name: 'Van Piknik',
    shortName: 'Van',
    wallTop: '#E5DCFF',
    wallBottom: '#FFF2DC',
    accent: '#9C6CE0',
    accentDark: '#6A40A8',
    defaultPaint: 'grape',
    secondaryColor: '#7BE1CE',
    roofGearType: 'surfboard',
    defaultWheel: 'whitewall',
    wheelCount: 2,
    axlePositions: [
      { id: 'w-left', x: 66, y: 112, r: 22 },
      { id: 'w-right', x: 176, y: 112, r: 22 }
    ],
    welcomeVoice: 'Ayo siapkan Van Piknik untuk jalan-jalan!',
    bodyShape: 'van'
  },
  {
    id: 'mobil-balap',
    order: 10,
    name: 'Mobil Balap',
    shortName: 'Balap',
    wallTop: '#CFEFFF',
    wallBottom: '#FFF1CC',
    accent: '#2D8FD8',
    accentDark: '#1C5F94',
    defaultPaint: 'sky',
    secondaryColor: '#EF5B4B',
    roofGearType: 'spoiler',
    defaultWheel: 'star',
    wheelCount: 2,
    axlePositions: [
      { id: 'w-left', x: 68, y: 114, r: 21 },
      { id: 'w-right', x: 180, y: 114, r: 21 }
    ],
    welcomeVoice: 'Wuss! Ayo bangun Mobil Balap terkeren!',
    bodyShape: 'racer'
  },
  {
    id: 'truk-bersih',
    order: 11,
    name: 'Truk Bersih',
    shortName: 'Bersih',
    wallTop: '#CCF2E0',
    wallBottom: '#FFF5DA',
    accent: '#39A86B',
    accentDark: '#237347',
    defaultPaint: 'mint',
    secondaryColor: '#4BA4F2',
    roofGearType: 'recycle',
    defaultWheel: 'sunny',
    wheelCount: 2,
    axlePositions: [
      { id: 'w-left', x: 68, y: 112, r: 22 },
      { id: 'w-right', x: 178, y: 112, r: 22 }
    ],
    welcomeVoice: 'Kendaraan terakhir! Ayo buat Truk Bersih mengilap!',
    bodyShape: 'truck'
  }
];

export const VEHICLE_ORDER: readonly VehicleId[] = VEHICLES.map((v) => v.id);

export const VEHICLE_MAP: Record<VehicleId, VehicleDef> = VEHICLES.reduce(
  (acc, v) => {
    acc[v.id] = v;
    return acc;
  },
  {} as Record<VehicleId, VehicleDef>
);

export function getVehicleByIndex(index: number): VehicleDef {
  const safe = Math.max(0, Math.min(VEHICLES.length - 1, Math.floor(index)));
  return VEHICLES[safe];
}

export function makeWorkshopStageKey(vehicleId: VehicleId, stageIndex: number): string {
  return `${vehicleId}:${stageIndex}`;
}

export function createSeededRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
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
