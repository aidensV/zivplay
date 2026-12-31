/* ZivPlay — Studio Lukis Zivi: definisi tipe & representasi karya ringkas */

export type ArtThemeId =
  | 'taman-bunga'
  | 'rumah-zivi'
  | 'kupu-ceria'
  | 'perahu-laut'
  | 'pelangi-awan'
  | 'pohon-apel'
  | 'mobil-mini'
  | 'ikan-karang'
  | 'kue-ultah'
  | 'balon-udara'
  | 'kucing-tidur'
  | 'pesta-zivi';

export type StudioStageMode = 'fill' | 'draw' | 'stamp' | 'sticker' | 'frame';

export type StampId =
  | 'star'
  | 'heart'
  | 'flower'
  | 'cloud'
  | 'leaf'
  | 'butterfly'
  | 'paw'
  | 'moon'
  | 'sun'
  | 'berry'
  | 'bubble'
  | 'note';

export type StickerId =
  | 'zivi'
  | 'cat'
  | 'bee'
  | 'bird'
  | 'rainbow'
  | 'cake'
  | 'car'
  | 'boat'
  | 'tree'
  | 'balloon'
  | 'crown'
  | 'rocket'
  | 'fish'
  | 'butterfly'
  | 'flower'
  | 'star';

export type FrameStyleId =
  | 'wood'
  | 'rainbow'
  | 'polka'
  | 'leaf'
  | 'gold'
  | 'sky';

export type BadgeId = 'smile' | 'star' | 'heart' | 'crown' | 'flower' | 'sparkle';

/**
 * Representasi ringkas garis gambar bebas (SVG virtual 400x300).
 * Hanya koordinat integer yang disederhanakan yang disimpan agar localStorage super efisien!
 */
export interface CompactStroke {
  /** Indeks warna di STUDIO_PALETTE (0..11) */
  c: number;
  /** Indeks ukuran kuas (0=halus, 1=sedang, 2=tebal) */
  w: number;
  /** Daftar koordinat datar [x0, y0, x1, y1, ...] integer pada 0..400 x 0..300 */
  p: number[];
}

/** Tuple cap ringkas: [stampIdx, colorIdx, xPctInt, yPctInt, rotDegInt] */
export type CompactStamp = [number, number, number, number, number];

/** Tuple stiker ringkas: [stickerIdx, xPctInt, yPctInt, sizeIdx] */
export type CompactSticker = [number, number, number, number];

/** Riwayat undo untuk semua alat dalam 1 karya */
export type UndoEntry =
  | { t: 'fill'; r: number; prev: number | null }
  | { t: 'stroke' }
  | { t: 'stamp' }
  | { t: 'sticker' }
  | { t: 'frame'; prev: number }
  | { t: 'badge'; prev: number | null };

export interface SavedArtwork {
  themeId: ArtThemeId;
  /** Peta indeks bidang (0..5) -> indeks warna palet (0..11) */
  fills: Record<number, number>;
  /** Maks 32 goresan disederhanakan */
  strokes: CompactStroke[];
  /** Maks 24 cap pola */
  stamps: CompactStamp[];
  /** Maks 20 stiker karakter */
  stickers: CompactSticker[];
  /** Indeks bingkai (0..5) */
  frameIdx: number;
  /** Indeks lencana sudut (0..5) atau null */
  badgeIdx: number | null;
  savedAt: number;
  editCount: number;
}

export interface ArtThemeDef {
  id: ArtThemeId;
  order: number;
  name: string;
  shortName: string;
  paperBg: string;
  wallTop: string;
  wallBottom: string;
  accent: string;
  accentDark: string;
  recommendedPalette: number[];
  stamps: StampId[];
  stickers: StickerId[];
  regionNames: [string, string, string, string, string, string];
  welcomeVoice: string;
}

export type StudioScreen =
  | 'intro'
  | 'themes'
  | 'gallery'
  | 'play'
  | 'art-complete'
  | 'complete';

export interface StudioProgressState {
  version: 1;
  screen: StudioScreen;
  themeIndex: number;
  stageIndex: number;
  /** Karya yang sedang dikerjakan */
  draft: SavedArtwork;
  /** Tumpukan undo lokal untuk karya aktif */
  undoStack: UndoEntry[];
  /** Alat aktif & pilihan warna/ukuran */
  selectedColorIdx: number;
  selectedBrushIdx: number;
  selectedStampIdx: number;
  selectedStickerIdx: number;
  /** Jumlah aksi bermakna yang sudah dicapai pada tahap aktif */
  stageStep: number;
  /** ID unik langkah tahap aktif (mis. region id / pilihan frame) */
  stageCompletedIds: string[];
  completedThemes: ArtThemeId[];
  completedStages: string[];
  gallery: Partial<Record<ArtThemeId, SavedArtwork>>;
  totalActionsCompleted: number;
  completedOnce: boolean;
  playthroughCount: number;
  updatedAt: number;
}

export interface StudioProgressSummary {
  completedThemeCount: number;
  totalThemes: number;
  completedStageCount: number;
  totalStages: number;
  galleryCount: number;
  totalActionsCompleted: number;
  totalMeaningfulActions: number;
  hasInProgress: boolean;
  completedOnce: boolean;
  currentThemeName: string;
  currentThemeIndex: number;
  storageBytes: number;
}
