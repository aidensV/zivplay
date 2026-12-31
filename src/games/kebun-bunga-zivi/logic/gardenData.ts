/* ZivPlay — Kebun Bunga Zivi: data 12 bunga, gaya petak, kertas buket & meta tahap */
import type {
  BedStyleId,
  BouquetCharmId,
  FlowerDef,
  FlowerId,
  GardenStageMode,
  PlotDecoKind,
  RibbonColorId,
  WrapColorId
} from './types';

export const STAGES_PER_CHAPTER = 5;

export const GARDEN_STAGE_ORDER: readonly GardenStageMode[] = [
  'design',
  'plant',
  'water',
  'pollinate',
  'bouquet'
];

export const GARDEN_STAGE_META: Record<
  GardenStageMode,
  { shortLabel: string; voice: string; color: string; icon: string }
> = {
  design: {
    shortLabel: 'Petak',
    voice: 'Ayo rancang petak kebunmu dengan tanah dan hiasan cantik!',
    color: '#D98B43',
    icon: 'trowel'
  },
  plant: {
    shortLabel: 'Tanam',
    voice: 'Masukkan benih ke setiap lubang tanah yang siap!',
    color: '#6BB858',
    icon: 'seed'
  },
  water: {
    shortLabel: 'Siram',
    voice: 'Siram tunas dengan air segar dan lihat bunganya mekar!',
    color: '#46B3E6',
    icon: 'water'
  },
  pollinate: {
    shortLabel: 'Kupu',
    voice: 'Bantu kupu-kupu terbang ke bunga yang berkilau!',
    color: '#F59E42',
    icon: 'butterfly'
  },
  bouquet: {
    shortLabel: 'Buket',
    voice: 'Pilih kertas dan susun buket bunga kreatifmu!',
    color: '#E86CA0',
    icon: 'bouquet'
  }
};

export const BED_STYLES: Record<BedStyleId, { label: string; frame: string; lip: string; soil: string }> = {
  terracotta: { label: 'Terakota', frame: '#D67C52', lip: '#B05A34', soil: '#7A5236' },
  wood: { label: 'Kayu', frame: '#C9965B', lip: '#996A36', soil: '#6E492F' },
  stone: { label: 'Batu', frame: '#B5BFC7', lip: '#838F99', soil: '#6D4D35' },
  bamboo: { label: 'Bambu', frame: '#C7C26A', lip: '#969141', soil: '#785234' }
};

export const BED_STYLE_ORDER: readonly BedStyleId[] = ['terracotta', 'wood', 'stone', 'bamboo'];

export const PLOT_DECO_LABELS: Record<PlotDecoKind, string> = {
  soil: 'Petak Tanah',
  'stone-path': 'Batu Jalan',
  fence: 'Pagar Kayu',
  lantern: 'Lentera',
  mushroom: 'Jamur Lucu',
  birdhouse: 'Rumah Burung'
};

export const WRAP_COLORS: Record<WrapColorId, { label: string; main: string; fold: string; rim: string }> = {
  kraft: { label: 'Kertas Cokelat', main: '#E5C39A', fold: '#C9A072', rim: '#F2DAC0' },
  mint: { label: 'Mint Segar', main: '#B7EAD6', fold: '#88CCA9', rim: '#DFF9EE' },
  blush: { label: 'Merah Muda', main: '#FAD0DD', fold: '#E6A4B9', rim: '#FFE8F0' },
  lavender: { label: 'Ungu Lembut', main: '#DECFF7', fold: '#B9A0E0', rim: '#F2EBFC' },
  sky: { label: 'Biru Langit', main: '#CBE8FA', fold: '#9CC7E6', rim: '#E6F5FF' },
  cream: { label: 'Krem Manis', main: '#FFF1CF', fold: '#E6D2A2', rim: '#FFFAED' }
};

export const WRAP_COLOR_ORDER: readonly WrapColorId[] = ['kraft', 'mint', 'blush', 'lavender', 'sky', 'cream'];

export const RIBBON_COLORS: Record<RibbonColorId, { label: string; fill: string; shade: string }> = {
  coral: { label: 'Koral', fill: '#EF5B4B', shade: '#BE362A' },
  gold: { label: 'Emas', fill: '#FFD147', shade: '#D69412' },
  teal: { label: 'Toska', fill: '#2EB39C', shade: '#1D7D6D' },
  berry: { label: 'Beri', fill: '#E86CA0', shade: '#B54173' },
  navy: { label: 'Biru', fill: '#4A7BC7', shade: '#2F5591' },
  sage: { label: 'Hijau', fill: '#69B86D', shade: '#438A47' }
};

export const RIBBON_COLOR_ORDER: readonly RibbonColorId[] = ['coral', 'gold', 'teal', 'berry', 'navy', 'sage'];

export const CHARM_LABELS: Record<BouquetCharmId, string> = {
  leaf: 'Daun',
  fern: 'Pakis',
  'baby-breath': 'Bunga Mini',
  butterfly: 'Kupu-kupu',
  'heart-tag': 'Kartu Hati',
  sparkle: 'Kilau'
};

export const CHARM_ORDER: readonly BouquetCharmId[] = [
  'leaf',
  'fern',
  'baby-breath',
  'butterfly',
  'heart-tag',
  'sparkle'
];

export const FLOWERS: readonly FlowerDef[] = [
  {
    id: 'mawar',
    order: 0,
    name: 'Mawar Merah',
    shortName: 'Mawar',
    skyTop: '#A4E2FF',
    skyBottom: '#FFF2CC',
    petalColor: '#EF5B6E',
    petalShade: '#BF3449',
    centerColor: '#FFD147',
    accent: '#EF5B6E',
    defaultWrap: 'kraft',
    defaultRibbon: 'gold',
    welcomeVoice: 'Ayo tanam Mawar Merah di Kebun Zivi!',
    shape: 'rose'
  },
  {
    id: 'matahari',
    order: 1,
    name: 'Bunga Matahari',
    shortName: 'Matahari',
    skyTop: '#9BE0FF',
    skyBottom: '#FFF5BE',
    petalColor: '#FFD147',
    petalShade: '#E09D19',
    centerColor: '#7A4B2B',
    accent: '#F5B027',
    defaultWrap: 'mint',
    defaultRibbon: 'coral',
    welcomeVoice: 'Bunga Matahari suka sinar pagi! Ayo siram!',
    shape: 'sunflower'
  },
  {
    id: 'tulip',
    order: 2,
    name: 'Tulip Ceria',
    shortName: 'Tulip',
    skyTop: '#BEE8FF',
    skyBottom: '#FFEEDB',
    petalColor: '#F585B3',
    petalShade: '#C95484',
    centerColor: '#FFE875',
    accent: '#E86CA0',
    defaultWrap: 'cream',
    defaultRibbon: 'teal',
    welcomeVoice: 'Tulip Ceria siap mekar di kebunmu!',
    shape: 'tulip'
  },
  {
    id: 'melati',
    order: 3,
    name: 'Melati Putih',
    shortName: 'Melati',
    skyTop: '#B8ECDF',
    skyBottom: '#FFF9DE',
    petalColor: '#FFFDF7',
    petalShade: '#DDE5DF',
    centerColor: '#FFD65C',
    accent: '#2EB39C',
    defaultWrap: 'lavender',
    defaultRibbon: 'sage',
    welcomeVoice: 'Harum sekali! Ayo rawat Melati Putih!',
    shape: 'star'
  },
  {
    id: 'lavender',
    order: 4,
    name: 'Lavender Ungu',
    shortName: 'Lavender',
    skyTop: '#D2D9FF',
    skyBottom: '#FFF0F5',
    petalColor: '#9E7AE0',
    petalShade: '#704EAD',
    centerColor: '#E2D0FF',
    accent: '#8E68D4',
    defaultWrap: 'cream',
    defaultRibbon: 'navy',
    welcomeVoice: 'Kupu-kupu suka Lavender Ungu!',
    shape: 'spike'
  },
  {
    id: 'daisy',
    order: 5,
    name: 'Aster Ceria',
    shortName: 'Aster',
    skyTop: '#AEE6FF',
    skyBottom: '#F5FFDB',
    petalColor: '#FFF8EC',
    petalShade: '#E2E8D5',
    centerColor: '#FFB833',
    accent: '#6BB858',
    defaultWrap: 'sky',
    defaultRibbon: 'gold',
    welcomeVoice: 'Ayo tanam Aster Ceria yang manis!',
    shape: 'daisy'
  },
  {
    id: 'sepatu',
    order: 6,
    name: 'Kembang Sepatu',
    shortName: 'Sepatu',
    skyTop: '#C2F0E2',
    skyBottom: '#FFF1D4',
    petalColor: '#F2644B',
    petalShade: '#BD3D28',
    centerColor: '#FFE066',
    accent: '#E85D43',
    defaultWrap: 'cream',
    defaultRibbon: 'teal',
    welcomeVoice: 'Kembang Sepatu warna-warni siap tumbuh!',
    shape: 'hibiscus'
  },
  {
    id: 'anggrek',
    order: 7,
    name: 'Anggrek Mini',
    shortName: 'Anggrek',
    skyTop: '#E5DBFF',
    skyBottom: '#FFF0E6',
    petalColor: '#D67BD6',
    petalShade: '#A24DA2',
    centerColor: '#FFD65C',
    accent: '#C466C4',
    defaultWrap: 'mint',
    defaultRibbon: 'berry',
    welcomeVoice: 'Cantik sekali Anggrek Mini di kebun Zivi!',
    shape: 'orchid'
  },
  {
    id: 'teratai',
    order: 8,
    name: 'Teratai Segar',
    shortName: 'Teratai',
    skyTop: '#B5ECFA',
    skyBottom: '#E9FCEB',
    petalColor: '#FF9EBA',
    petalShade: '#D6698A',
    centerColor: '#FFE05C',
    accent: '#46B3E6',
    defaultWrap: 'sky',
    defaultRibbon: 'coral',
    welcomeVoice: 'Teratai Segar suka air bersih! Ayo siram!',
    shape: 'lotus'
  },
  {
    id: 'kosmos',
    order: 9,
    name: 'Kosmos Manis',
    shortName: 'Kosmos',
    skyTop: '#FFDDEE',
    skyBottom: '#FFF6D8',
    petalColor: '#FF85B3',
    petalShade: '#CF5382',
    centerColor: '#FFD147',
    accent: '#EB6E9E',
    defaultWrap: 'mint',
    defaultRibbon: 'navy',
    welcomeVoice: 'Kosmos Manis menari bersama kupu-kupu!',
    shape: 'cosmos'
  },
  {
    id: 'marigold',
    order: 10,
    name: 'Marigold Jingga',
    shortName: 'Marigold',
    skyTop: '#D4ECFF',
    skyBottom: '#FFECC2',
    petalColor: '#F7933B',
    petalShade: '#C76514',
    centerColor: '#FFE066',
    accent: '#EB8328',
    defaultWrap: 'kraft',
    defaultRibbon: 'teal',
    welcomeVoice: 'Marigold Jingga terang seperti matahari!',
    shape: 'marigold'
  },
  {
    id: 'pelangi',
    order: 11,
    name: 'Bunga Pelangi',
    shortName: 'Pelangi',
    skyTop: '#B5E8FF',
    skyBottom: '#FFE8F4',
    petalColor: '#FF7D9E',
    petalShade: '#7B6FE0',
    centerColor: '#FFE45E',
    accent: '#E86CA0',
    defaultWrap: 'lavender',
    defaultRibbon: 'gold',
    welcomeVoice: 'Bunga terakhir! Bunga Pelangi ajaib Zivi!',
    shape: 'rainbow'
  }
];

export const FLOWER_ORDER: readonly FlowerId[] = FLOWERS.map((f) => f.id);

export const FLOWER_MAP: Record<FlowerId, FlowerDef> = FLOWERS.reduce(
  (acc, f) => {
    acc[f.id] = f;
    return acc;
  },
  {} as Record<FlowerId, FlowerDef>
);

export function getFlowerByIndex(index: number): FlowerDef {
  const safe = Math.max(0, Math.min(FLOWERS.length - 1, Math.floor(index)));
  return FLOWERS[safe];
}

export function makeGardenStageKey(chapterId: FlowerId, stageIndex: number): string {
  return `${chapterId}:${stageIndex}`;
}

export function createSeededRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}
