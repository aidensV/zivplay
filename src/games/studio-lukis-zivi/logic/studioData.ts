/* ZivPlay — Studio Lukis Zivi: data 12 lembar lukis, palet, cap, stiker & bingkai */
import type {
  ArtThemeDef,
  ArtThemeId,
  BadgeId,
  FrameStyleId,
  StampId,
  StickerId,
  StudioStageMode
} from './types';

export const STAGES_PER_THEME = 5;

export const STUDIO_STAGE_ORDER: StudioStageMode[] = [
  'fill',
  'draw',
  'stamp',
  'sticker',
  'frame'
];

export const STUDIO_STAGE_META: Record<
  StudioStageMode,
  { shortLabel: string; voice: string; color: string; badge: string }
> = {
  fill: {
    shortLabel: 'Warnai',
    voice: 'Pilih warna lalu ketuk gambar untuk mewarnai!',
    color: '#FF7D5C',
    badge: '#FFEDE8'
  },
  draw: {
    shortLabel: 'Gambar',
    voice: 'Seret jarimu di kertas untuk menggambar bebas!',
    color: '#4AA8FF',
    badge: '#E8F4FF'
  },
  stamp: {
    shortLabel: 'Cap',
    voice: 'Pilih cap lucu lalu ketuk kertas!',
    color: '#FFB83D',
    badge: '#FFF6DF'
  },
  sticker: {
    shortLabel: 'Stiker',
    voice: 'Tempel stiker favoritmu sesukamu!',
    color: '#D86BC8',
    badge: '#FCEBFA'
  },
  frame: {
    shortLabel: 'Bingkai',
    voice: 'Pilih bingkai & lencana lalu simpan ke galeri!',
    color: '#34B888',
    badge: '#E5FAF2'
  }
};

/** 12 warna cerah ramah anak usia 4 tahun */
export const STUDIO_PALETTE: Array<{ hex: string; name: string }> = [
  { hex: '#F25C54', name: 'Merah' },
  { hex: '#FF9838', name: 'Oranye' },
  { hex: '#FFD447', name: 'Kuning' },
  { hex: '#63D471', name: 'Hijau' },
  { hex: '#39BFA8', name: 'Toska' },
  { hex: '#4AA8FF', name: 'Biru' },
  { hex: '#8F7BFF', name: 'Ungu' },
  { hex: '#FF82C4', name: 'Pink' },
  { hex: '#A46D48', name: 'Cokelat' },
  { hex: '#FFE7C2', name: 'Krem' },
  { hex: '#9EEAF9', name: 'Langit' },
  { hex: '#4A2C1D', name: 'Tinta' }
];

export const BRUSH_SIZES: Array<{ width: number; label: string }> = [
  { width: 5, label: 'Kecil' },
  { width: 10, label: 'Sedang' },
  { width: 17, label: 'Besar' }
];

export const STAMP_LIST: Array<{ id: StampId; label: string }> = [
  { id: 'star', label: 'Bintang' },
  { id: 'heart', label: 'Hati' },
  { id: 'flower', label: 'Bunga' },
  { id: 'cloud', label: 'Awan' },
  { id: 'leaf', label: 'Daun' },
  { id: 'butterfly', label: 'Kupu' },
  { id: 'paw', label: 'Jejak' },
  { id: 'moon', label: 'Bulan' },
  { id: 'sun', label: 'Surya' },
  { id: 'berry', label: 'Beri' },
  { id: 'bubble', label: 'Busa' },
  { id: 'note', label: 'Nada' }
];

export const STICKER_LIST: Array<{ id: StickerId; label: string }> = [
  { id: 'zivi', label: 'Zivi' },
  { id: 'cat', label: 'Kucing' },
  { id: 'bee', label: 'Lebah' },
  { id: 'bird', label: 'Burung' },
  { id: 'rainbow', label: 'Pelangi' },
  { id: 'cake', label: 'Kue' },
  { id: 'car', label: 'Mobil' },
  { id: 'boat', label: 'Perahu' },
  { id: 'tree', label: 'Pohon' },
  { id: 'balloon', label: 'Balon' },
  { id: 'crown', label: 'Mahkota' },
  { id: 'rocket', label: 'Roket' },
  { id: 'fish', label: 'Ikan' },
  { id: 'butterfly', label: 'Kupu' },
  { id: 'flower', label: 'Bunga' },
  { id: 'star', label: 'Bintang' }
];

export const FRAME_STYLES: Array<{
  id: FrameStyleId;
  label: string;
  borderColor: string;
  innerColor: string;
  bgPattern: string;
}> = [
  { id: 'wood', label: 'Kayu', borderColor: '#B87B45', innerColor: '#F3D2A2', bgPattern: 'solid' },
  { id: 'rainbow', label: 'Pelangi', borderColor: '#FF7D9C', innerColor: '#FFE882', bgPattern: 'rainbow' },
  { id: 'polka', label: 'Polka', borderColor: '#4AA8FF', innerColor: '#D6EEFF', bgPattern: 'polka' },
  { id: 'leaf', label: 'Daun', borderColor: '#3DAA76', innerColor: '#D1F7E3', bgPattern: 'leaf' },
  { id: 'gold', label: 'Emas', borderColor: '#E8AC25', innerColor: '#FFF3BF', bgPattern: 'gold' },
  { id: 'sky', label: 'Awan', borderColor: '#8F7BFF', innerColor: '#E6E1FF', bgPattern: 'sky' }
];

export const BADGE_LIST: Array<{ id: BadgeId; label: string }> = [
  { id: 'smile', label: 'Senyum' },
  { id: 'star', label: 'Bintang' },
  { id: 'heart', label: 'Hati' },
  { id: 'crown', label: 'Mahkota' },
  { id: 'flower', label: 'Bunga' },
  { id: 'sparkle', label: 'Kilau' }
];

export const ART_THEMES: ArtThemeDef[] = [
  {
    id: 'taman-bunga',
    order: 1,
    name: 'Taman Bunga',
    shortName: 'Taman',
    paperBg: '#FFFDF7',
    wallTop: '#FFE9C9',
    wallBottom: '#FFF6E6',
    accent: '#F26A6A',
    accentDark: '#C44545',
    recommendedPalette: [0, 2, 3, 7, 10, 1],
    stamps: ['flower', 'butterfly', 'sun', 'leaf', 'heart', 'bee' as unknown as StampId].filter(
      (x): x is StampId => STAMP_LIST.some((s) => s.id === x)
    ),
    stickers: ['bee', 'butterfly', 'flower', 'bird', 'zivi', 'rainbow'],
    regionNames: ['Langit', 'Rumput', 'Kelopak Kiri', 'Kelopak Kanan', 'Bunga Tengah', 'Matahari'],
    welcomeVoice: 'Ayo melukis Taman Bunga yang cerah!'
  },
  {
    id: 'rumah-zivi',
    order: 2,
    name: 'Rumah Zivi',
    shortName: 'Rumah Zivi',
    paperBg: '#FFFDF7',
    wallTop: '#DDF2FF',
    wallBottom: '#FFF5E0',
    accent: '#FF9838',
    accentDark: '#C86D18',
    recommendedPalette: [0, 1, 2, 3, 5, 8],
    stamps: ['cloud', 'heart', 'flower', 'sun', 'star', 'leaf'],
    stickers: ['zivi', 'tree', 'bird', 'balloon', 'flower', 'star'],
    regionNames: ['Langit', 'Atap', 'Dinding', 'Pintu', 'Jendela', 'Halaman'],
    welcomeVoice: 'Ayo warnai Rumah Zivi yang hangat!'
  },
  {
    id: 'kupu-ceria',
    order: 3,
    name: 'Kupu-Kupu Ceria',
    shortName: 'Kupu-Kupu',
    paperBg: '#FFFDF9',
    wallTop: '#FDE8F7',
    wallBottom: '#FFF4E6',
    accent: '#D86BC8',
    accentDark: '#A04294',
    recommendedPalette: [7, 6, 2, 4, 5, 0],
    stamps: ['butterfly', 'flower', 'heart', 'star', 'berry', 'bubble'],
    stickers: ['butterfly', 'flower', 'bee', 'rainbow', 'crown', 'star'],
    regionNames: ['Sayap Atas Kiri', 'Sayap Atas Kanan', 'Sayap Bawah Kiri', 'Sayap Bawah Kanan', 'Badan', 'Latar'],
    welcomeVoice: 'Cantiknya Kupu-Kupu Ceria!'
  },
  {
    id: 'perahu-laut',
    order: 4,
    name: 'Perahu Laut',
    shortName: 'Perahu',
    paperBg: '#F9FDFF',
    wallTop: '#CFF0FF',
    wallBottom: '#FFF7E4',
    accent: '#39A7E6',
    accentDark: '#2274A8',
    recommendedPalette: [5, 10, 0, 2, 8, 4],
    stamps: ['cloud', 'bubble', 'sun', 'star', 'moon', 'note'],
    stickers: ['boat', 'fish', 'bird', 'zivi', 'rainbow', 'star'],
    regionNames: ['Langit', 'Laut', 'Lambung Perahu', 'Layar Kiri', 'Layar Kanan', 'Matahari'],
    welcomeVoice: 'Ayo berlayar dengan Perahu Laut!'
  },
  {
    id: 'pelangi-awan',
    order: 5,
    name: 'Pelangi Awan',
    shortName: 'Pelangi',
    paperBg: '#FFFDF7',
    wallTop: '#E4E9FF',
    wallBottom: '#FFF4EC',
    accent: '#8F7BFF',
    accentDark: '#5F4BC2',
    recommendedPalette: [0, 1, 2, 3, 5, 6],
    stamps: ['cloud', 'star', 'heart', 'sun', 'bubble', 'note'],
    stickers: ['rainbow', 'bird', 'balloon', 'butterfly', 'zivi', 'crown'],
    regionNames: ['Lengkung 1', 'Lengkung 2', 'Lengkung 3', 'Lengkung 4', 'Awan Kiri', 'Awan Kanan'],
    welcomeVoice: 'Warna-warni Pelangi Awan!'
  },
  {
    id: 'pohon-apel',
    order: 6,
    name: 'Pohon Apel',
    shortName: 'Pohon Apel',
    paperBg: '#FFFDF7',
    wallTop: '#DDF7E4',
    wallBottom: '#FFF5DD',
    accent: '#59C26A',
    accentDark: '#368E45',
    recommendedPalette: [3, 0, 8, 2, 10, 1],
    stamps: ['leaf', 'berry', 'flower', 'sun', 'cloud', 'paw'],
    stickers: ['tree', 'bird', 'bee', 'cat', 'zivi', 'flower'],
    regionNames: ['Langit', 'Rumput', 'Batang', 'Daun Atas', 'Apel Kiri', 'Apel Kanan'],
    welcomeVoice: 'Ayo lukis Pohon Apel segar!'
  },
  {
    id: 'mobil-mini',
    order: 7,
    name: 'Mobil Mini',
    shortName: 'Mobil',
    paperBg: '#FFFDF7',
    wallTop: '#FFE9D2',
    wallBottom: '#F5F0E6',
    accent: '#F25C54',
    accentDark: '#B83630',
    recommendedPalette: [0, 1, 2, 5, 10, 11],
    stamps: ['star', 'cloud', 'sun', 'bubble', 'note', 'heart'],
    stickers: ['car', 'balloon', 'tree', 'zivi', 'star', 'rainbow'],
    regionNames: ['Langit', 'Jalan', 'Badan Mobil', 'Atap Mobil', 'Jendela', 'Roda'],
    welcomeVoice: 'Brmm! Ayo warnai Mobil Mini!'
  },
  {
    id: 'ikan-karang',
    order: 8,
    name: 'Ikan Karang',
    shortName: 'Ikan',
    paperBg: '#F4FCFF',
    wallTop: '#C8F4FA',
    wallBottom: '#FFF0DC',
    accent: '#2EB8A6',
    accentDark: '#1C8274',
    recommendedPalette: [4, 5, 1, 2, 7, 3],
    stamps: ['bubble', 'star', 'leaf', 'heart', 'shell' as unknown as StampId, 'flower'].filter(
      (x): x is StampId => STAMP_LIST.some((s) => s.id === x)
    ),
    stickers: ['fish', 'boat', 'star', 'flower', 'butterfly', 'bubble' as unknown as StickerId].filter(
      (x): x is StickerId => STICKER_LIST.some((s) => s.id === x)
    ),
    regionNames: ['Air', 'Pasir', 'Badan Ikan', 'Ekor', 'Sirip', 'Terumbu'],
    welcomeVoice: 'Blub-blub! Cantiknya Ikan Karang!'
  },
  {
    id: 'kue-ultah',
    order: 9,
    name: 'Kue Ulang Tahun',
    shortName: 'Kue',
    paperBg: '#FFFDF9',
    wallTop: '#FFE3EE',
    wallBottom: '#FFF6E2',
    accent: '#FF7EB6',
    accentDark: '#C84A84',
    recommendedPalette: [7, 2, 9, 0, 4, 6],
    stamps: ['heart', 'star', 'berry', 'note', 'flower', 'bubble'],
    stickers: ['cake', 'balloon', 'crown', 'zivi', 'star', 'flower'],
    regionNames: ['Latar', 'Piring', 'Kue Bawah', 'Kue Atas', 'Krim', 'Lilin'],
    welcomeVoice: 'Hore! Hias Kue Ulang Tahunmu!'
  },
  {
    id: 'balon-udara',
    order: 10,
    name: 'Balon Udara',
    shortName: 'Balon',
    paperBg: '#FFFDF7',
    wallTop: '#D9ECFF',
    wallBottom: '#FFF1DF',
    accent: '#FF914D',
    accentDark: '#C45F24',
    recommendedPalette: [1, 2, 5, 7, 6, 8],
    stamps: ['cloud', 'star', 'sun', 'heart', 'note', 'moon'],
    stickers: ['balloon', 'bird', 'rainbow', 'rocket', 'zivi', 'star'],
    regionNames: ['Langit', 'Awan', 'Balon Kiri', 'Balon Tengah', 'Balon Kanan', 'Keranjang'],
    welcomeVoice: 'Terbang tinggi bersama Balon Udara!'
  },
  {
    id: 'kucing-tidur',
    order: 11,
    name: 'Kucing Tidur',
    shortName: 'Kucing',
    paperBg: '#FFFDF9',
    wallTop: '#E9E0FF',
    wallBottom: '#FFF3E4',
    accent: '#9C7BFF',
    accentDark: '#6A4EC2',
    recommendedPalette: [6, 9, 7, 1, 2, 10],
    stamps: ['paw', 'moon', 'star', 'heart', 'cloud', 'note'],
    stickers: ['cat', 'crown', 'flower', 'balloon', 'zivi', 'star'],
    regionNames: ['Latar', 'Bantal', 'Badan Kucing', 'Kepala', 'Ekor', 'Bulan'],
    welcomeVoice: 'Meong lembut! Warnai Kucing Tidur!'
  },
  {
    id: 'pesta-zivi',
    order: 12,
    name: 'Pesta Zivi',
    shortName: 'Pesta Zivi',
    paperBg: '#FFFDF7',
    wallTop: '#FFF0B8',
    wallBottom: '#FFE4F0',
    accent: '#F59E0B',
    accentDark: '#B45309',
    recommendedPalette: [2, 0, 7, 4, 5, 6],
    stamps: ['star', 'heart', 'note', 'flower', 'butterfly', 'bubble'],
    stickers: ['zivi', 'cake', 'balloon', 'crown', 'rainbow', 'rocket'],
    regionNames: ['Latar', 'Panggung', 'Bendera Kiri', 'Bendera Kanan', 'Kue', 'Topi Pesta'],
    welcomeVoice: 'Hore! Selamat melukis Pesta Zivi!'
  }
];

// Lengkapi agar tiap tema punya tepat 6 cap & 6 stiker unik
const DEFAULT_STAMPS: StampId[] = ['star', 'heart', 'flower', 'cloud', 'leaf', 'sun'];
const DEFAULT_STICKERS: StickerId[] = ['zivi', 'star', 'flower', 'balloon', 'rainbow', 'crown'];
for (const theme of ART_THEMES) {
  for (const s of DEFAULT_STAMPS) {
    if (theme.stamps.length >= 6) break;
    if (!theme.stamps.includes(s)) theme.stamps.push(s);
  }
  for (const st of DEFAULT_STICKERS) {
    if (theme.stickers.length >= 6) break;
    if (!theme.stickers.includes(st)) theme.stickers.push(st);
  }
}

export const ART_THEME_ORDER: ArtThemeId[] = ART_THEMES.map((t) => t.id);

export const ART_THEME_MAP: Record<ArtThemeId, ArtThemeDef> = ART_THEMES.reduce(
  (acc, t) => {
    acc[t.id] = t;
    return acc;
  },
  {} as Record<ArtThemeId, ArtThemeDef>
);

export function getThemeByIndex(index: number): ArtThemeDef {
  const safe = Math.max(0, Math.min(ART_THEMES.length - 1, Math.floor(index)));
  return ART_THEMES[safe];
}

export function makeStudioStageKey(themeId: ArtThemeId, stageIndex: number): string {
  return `${themeId}:${stageIndex}`;
}
