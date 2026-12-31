/* ZivPlay — Kereta Jelajah Zivi: data 12 stasiun tematik, warna, dan helper deterministik */
import type {
  CargoItemId,
  HatColorId,
  PassengerId,
  PatternSymbolId,
  RoundMode,
  SignalColorId,
  StationDef,
  StationId,
  TrackPieceId
} from './types';

export const ROUNDS_PER_STATION = 5;

export const SIGNAL_COLORS: Record<SignalColorId, { hex: string; dark: string; light: string; name: string }> = {
  red: { hex: '#E64D3E', dark: '#B32E22', light: '#FFD0CA', name: 'merah' },
  gold: { hex: '#F7C234', dark: '#C48A0D', light: '#FFF2C0', name: 'kuning' },
  teal: { hex: '#28A68F', dark: '#197564', light: '#C8F4EA', name: 'toska' },
  blue: { hex: '#3B91E8', dark: '#1F64B0', light: '#CBE4FF', name: 'biru' },
  purple: { hex: '#9462DE', dark: '#6638AE', light: '#E6D8FF', name: 'ungu' },
  orange: { hex: '#F28630', dark: '#BF5D14', light: '#FFE0C2', name: 'oranye' }
};

export const HAT_COLORS: Record<HatColorId, { hex: string; name: string }> = {
  red: { hex: '#E64D3E', name: 'merah' },
  gold: { hex: '#F7C234', name: 'kuning' },
  teal: { hex: '#28A68F', name: 'toska' },
  blue: { hex: '#3B91E8', name: 'biru' },
  pink: { hex: '#F0759A', name: 'merah muda' },
  green: { hex: '#5FB84E', name: 'hijau' }
};

export const PASSENGER_ORDER: PassengerId[] = [
  'rabbit',
  'cat',
  'bear',
  'duck',
  'frog',
  'owl',
  'fox',
  'elephant',
  'penguin',
  'panda',
  'monkey',
  'lion'
];

export const PASSENGER_NAMES: Record<PassengerId, string> = {
  rabbit: 'kelinci',
  cat: 'kucing',
  bear: 'beruang',
  duck: 'bebek',
  frog: 'katak',
  owl: 'burung hantu',
  fox: 'rubah',
  elephant: 'gajah',
  penguin: 'penguin',
  panda: 'panda',
  monkey: 'monyet',
  lion: 'singa'
};

export const CARGO_ORDER: CargoItemId[] = [
  'crate',
  'barrel',
  'gift',
  'apple-box',
  'hay',
  'lantern',
  'log',
  'ice',
  'gem',
  'mail',
  'star-box',
  'bell-box'
];

export const CARGO_NAMES: Record<CargoItemId, string> = {
  crate: 'peti kayu',
  barrel: 'tong',
  gift: 'kado',
  'apple-box': 'kotak apel',
  hay: 'jerami',
  lantern: 'lentera',
  log: 'kayu bulat',
  ice: 'balok es',
  gem: 'peti permata',
  mail: 'tas surat',
  'star-box': 'kotak bintang',
  'bell-box': 'kotak lonceng'
};

export const TRACK_PIECE_ORDER: TrackPieceId[] = [
  'straight-h',
  'straight-v',
  'curve-rd',
  'curve-ld',
  'curve-ur',
  'curve-ul',
  'bridge',
  'crossing'
];

export const TRACK_NAMES: Record<TrackPieceId, string> = {
  'straight-h': 'rel lurus',
  'straight-v': 'rel tegak',
  'curve-rd': 'rel belok',
  'curve-ld': 'rel belok',
  'curve-ur': 'rel belok',
  'curve-ul': 'rel belok',
  bridge: 'jembatan rel',
  crossing: 'rel silang'
};

export const PATTERN_SYMBOLS: PatternSymbolId[] = [
  'circle',
  'star',
  'heart',
  'triangle',
  'flower',
  'diamond',
  'leaf',
  'sun'
];

export const MODE_META: Record<RoundMode, { label: string; shortLabel: string; voice: string }> = {
  track: {
    label: 'Susun Rel',
    shortLabel: 'Rel',
    voice: 'Ayo susun rel yang cocok!'
  },
  passenger: {
    label: 'Cari Penumpang',
    shortLabel: 'Penumpang',
    voice: 'Ayo cari penumpang sesuai tiket!'
  },
  cargo: {
    label: 'Muat Barang',
    shortLabel: 'Barang',
    voice: 'Ayo muat barang yang sama ke gerbong!'
  },
  pattern: {
    label: 'Pola Gerbong',
    shortLabel: 'Pola',
    voice: 'Ayo lanjutkan pola gerbong!'
  },
  count: {
    label: 'Tiket Hitung',
    shortLabel: 'Hitung',
    voice: 'Hitung titiknya, lalu pilih tiket yang sama!'
  },
  signal: {
    label: 'Sinyal Jalur',
    shortLabel: 'Sinyal',
    voice: 'Ketuk lampu sinyal yang sama dengan kereta kecil!'
  }
};

export const STATIONS: StationDef[] = [
  {
    id: 'desa',
    order: 0,
    name: 'Stasiun Desa Hijau',
    shortName: 'Desa Hijau',
    skyTop: '#78CEF8',
    skyBottom: '#D6F3FF',
    hillFar: '#A8E27E',
    hillNear: '#74C456',
    ground: '#59A640',
    accent: '#E45340',
    accentDark: '#B33224',
    badgeColor: '#76C956',
    modes: ['track', 'passenger', 'cargo', 'pattern', 'count'],
    featuredCargo: ['crate', 'hay', 'apple-box', 'mail', 'barrel', 'gift'],
    signalColors: ['red', 'gold', 'teal'],
    welcomeVoice: 'Selamat datang di Stasiun Desa Hijau!'
  },
  {
    id: 'kebun-buah',
    order: 1,
    name: 'Stasiun Kebun Buah',
    shortName: 'Kebun Buah',
    skyTop: '#7FD6FA',
    skyBottom: '#FFF1CA',
    hillFar: '#B4E176',
    hillNear: '#7DC34D',
    ground: '#5E9D3B',
    accent: '#F27D32',
    accentDark: '#BC5314',
    badgeColor: '#F59342',
    modes: ['passenger', 'cargo', 'track', 'signal', 'pattern'],
    featuredCargo: ['apple-box', 'crate', 'barrel', 'gift', 'mail', 'star-box'],
    signalColors: ['orange', 'red', 'teal'],
    welcomeVoice: 'Hore! Kita tiba di Kebun Buah!'
  },
  {
    id: 'sawah',
    order: 2,
    name: 'Stasiun Sawah Emas',
    shortName: 'Sawah Emas',
    skyTop: '#75C9F7',
    skyBottom: '#FFF0BA',
    hillFar: '#E3D56E',
    hillNear: '#C8B848',
    ground: '#9A9632',
    accent: '#F0B62A',
    accentDark: '#B5800F',
    badgeColor: '#F2C138',
    modes: ['cargo', 'track', 'count', 'passenger', 'signal'],
    featuredCargo: ['hay', 'crate', 'barrel', 'apple-box', 'bell-box', 'mail'],
    signalColors: ['gold', 'teal', 'orange'],
    welcomeVoice: 'Wah, Sawah Emas berkilau!'
  },
  {
    id: 'sungai',
    order: 3,
    name: 'Stasiun Jembatan Sungai',
    shortName: 'Sungai',
    skyTop: '#6EC8F5',
    skyBottom: '#CCF1FF',
    hillFar: '#86D6A6',
    hillNear: '#58B685',
    ground: '#3E9CD0',
    accent: '#28A68F',
    accentDark: '#197564',
    badgeColor: '#3AAFE6',
    modes: ['track', 'signal', 'pattern', 'cargo', 'passenger'],
    featuredCargo: ['log', 'crate', 'barrel', 'mail', 'gift', 'lantern'],
    signalColors: ['blue', 'gold', 'red'],
    welcomeVoice: 'Tuut tuut! Ayo menyeberang Jembatan Sungai!'
  },
  {
    id: 'hutan',
    order: 4,
    name: 'Stasiun Hutan Cemara',
    shortName: 'Hutan',
    skyTop: '#7CC6DF',
    skyBottom: '#D3F0DE',
    hillFar: '#6AB283',
    hillNear: '#478E61',
    ground: '#326F49',
    accent: '#C96D3B',
    accentDark: '#924822',
    badgeColor: '#4BA169',
    modes: ['passenger', 'pattern', 'track', 'count', 'cargo'],
    featuredCargo: ['log', 'lantern', 'apple-box', 'crate', 'bell-box', 'hay'],
    signalColors: ['teal', 'orange', 'gold'],
    welcomeVoice: 'Selamat datang di Hutan Cemara yang sejuk!'
  },
  {
    id: 'danau',
    order: 5,
    name: 'Stasiun Danau Teratai',
    shortName: 'Danau',
    skyTop: '#81D4FA',
    skyBottom: '#E0F7FF',
    hillFar: '#8CD1BE',
    hillNear: '#5EB3AA',
    ground: '#4396B5',
    accent: '#ED739A',
    accentDark: '#BA456D',
    badgeColor: '#EE86A7',
    modes: ['count', 'passenger', 'signal', 'track', 'pattern'],
    featuredCargo: ['gift', 'lantern', 'bell-box', 'mail', 'gem', 'crate'],
    signalColors: ['teal', 'purple', 'gold'],
    welcomeVoice: 'Indahnya Danau Teratai!'
  },
  {
    id: 'pantai',
    order: 6,
    name: 'Stasiun Pantai Cerah',
    shortName: 'Pantai',
    skyTop: '#56BFF5',
    skyBottom: '#C9F2FF',
    hillFar: '#39B2D9',
    hillNear: '#F2DA96',
    ground: '#E7C474',
    accent: '#E64D3E',
    accentDark: '#AD2E22',
    badgeColor: '#40B5DB',
    modes: ['cargo', 'signal', 'track', 'passenger', 'count'],
    featuredCargo: ['barrel', 'gift', 'mail', 'crate', 'gem', 'star-box'],
    signalColors: ['blue', 'orange', 'red'],
    welcomeVoice: 'Asyik! Sampai di Pantai Cerah!'
  },
  {
    id: 'gunung',
    order: 7,
    name: 'Stasiun Bukit Pelangi',
    shortName: 'Pelangi',
    skyTop: '#87D1FF',
    skyBottom: '#FFEAF4',
    hillFar: '#B49EE8',
    hillNear: '#85CA8C',
    ground: '#61AE6B',
    accent: '#9462DE',
    accentDark: '#6638AE',
    badgeColor: '#A174E6',
    modes: ['pattern', 'track', 'cargo', 'signal', 'passenger'],
    featuredCargo: ['gem', 'gift', 'star-box', 'bell-box', 'lantern', 'apple-box'],
    signalColors: ['purple', 'red', 'gold'],
    welcomeVoice: 'Lihat pelangi di Bukit Pelangi!'
  },
  {
    id: 'gurun',
    order: 8,
    name: 'Stasiun Taman Kaktus',
    shortName: 'Kaktus',
    skyTop: '#7BC8FA',
    skyBottom: '#FFE2B3',
    hillFar: '#E6A76C',
    hillNear: '#D98F50',
    ground: '#C4773B',
    accent: '#4EB06B',
    accentDark: '#2E8048',
    badgeColor: '#E59753',
    modes: ['signal', 'count', 'track', 'cargo', 'pattern'],
    featuredCargo: ['crate', 'barrel', 'gem', 'mail', 'lantern', 'log'],
    signalColors: ['orange', 'teal', 'gold'],
    welcomeVoice: 'Halo Taman Kaktus yang hangat!'
  },
  {
    id: 'salju',
    order: 9,
    name: 'Stasiun Lembah Salju',
    shortName: 'Salju',
    skyTop: '#81C1F2',
    skyBottom: '#EDF7FF',
    hillFar: '#CFE6F7',
    hillNear: '#E9F4FC',
    ground: '#D5E9F7',
    accent: '#3B91E8',
    accentDark: '#1E61AD',
    badgeColor: '#5DA7F0',
    modes: ['track', 'cargo', 'passenger', 'count', 'signal'],
    featuredCargo: ['ice', 'gift', 'bell-box', 'lantern', 'star-box', 'log'],
    signalColors: ['blue', 'red', 'teal'],
    welcomeVoice: 'Brrr! Selamat datang di Lembah Salju!'
  },
  {
    id: 'kota-warna',
    order: 10,
    name: 'Stasiun Kota Warna',
    shortName: 'Kota Warna',
    skyTop: '#75C9F7',
    skyBottom: '#FFEBC2',
    hillFar: '#A3D1B8',
    hillNear: '#7FB896',
    ground: '#9A9086',
    accent: '#E64D3E',
    accentDark: '#AD2E22',
    badgeColor: '#E85E50',
    modes: ['passenger', 'signal', 'pattern', 'cargo', 'track'],
    featuredCargo: ['mail', 'gift', 'star-box', 'bell-box', 'crate', 'gem'],
    signalColors: ['red', 'purple', 'blue'],
    welcomeVoice: 'Ramainya Stasiun Kota Warna!'
  },
  {
    id: 'pesta-bintang',
    order: 11,
    name: 'Stasiun Taman Bintang',
    shortName: 'Bintang',
    skyTop: '#24316B',
    skyBottom: '#574F9C',
    hillFar: '#394682',
    hillNear: '#2D3A6E',
    ground: '#26315B',
    accent: '#FFD147',
    accentDark: '#C48A0D',
    badgeColor: '#FFD147',
    isNight: true,
    modes: ['pattern', 'count', 'cargo', 'passenger', 'track'],
    featuredCargo: ['star-box', 'lantern', 'gift', 'bell-box', 'gem', 'mail'],
    signalColors: ['gold', 'purple', 'teal'],
    welcomeVoice: 'Selamat datang di Stasiun Taman Bintang!'
  }
];

export const STATION_ORDER: StationId[] = STATIONS.map((s) => s.id);

export const STATION_MAP: Record<StationId, StationDef> = STATIONS.reduce(
  (acc, station) => {
    acc[station.id] = station;
    return acc;
  },
  {} as Record<StationId, StationDef>
);

export function getStationByIndex(index: number): StationDef {
  const clamped = Math.max(0, Math.min(STATIONS.length - 1, Math.floor(index)));
  return STATIONS[clamped];
}

export function makeRoundKey(stationId: StationId, roundIndex: number): string {
  return `${stationId}:${roundIndex}`;
}

/** PRNG deterministik sederhana (Mulberry32) agar tiap stasiun/ronde selalu konsisten saat autosave & resume */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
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
