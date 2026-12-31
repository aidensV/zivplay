/* ZivPlay — Kebun Bunga Zivi: definisi tipe */

export type FlowerId =
  | 'mawar'
  | 'matahari'
  | 'tulip'
  | 'melati'
  | 'lavender'
  | 'daisy'
  | 'sepatu'
  | 'anggrek'
  | 'teratai'
  | 'kosmos'
  | 'marigold'
  | 'pelangi';

export type GardenStageMode = 'design' | 'plant' | 'water' | 'pollinate' | 'bouquet';

export type BedStyleId = 'terracotta' | 'wood' | 'stone' | 'bamboo';

export type PlotDecoKind = 'soil' | 'stone-path' | 'fence' | 'lantern' | 'mushroom' | 'birdhouse';

export type GrowthStage = 'empty' | 'seed' | 'sprout' | 'bud' | 'bloom';

export type WrapColorId = 'kraft' | 'mint' | 'blush' | 'lavender' | 'sky' | 'cream';

export type RibbonColorId = 'coral' | 'gold' | 'teal' | 'berry' | 'navy' | 'sage';

export type BouquetCharmId = 'leaf' | 'fern' | 'baby-breath' | 'butterfly' | 'heart-tag' | 'sparkle';

export interface FlowerDef {
  id: FlowerId;
  order: number;
  name: string;
  shortName: string;
  skyTop: string;
  skyBottom: string;
  petalColor: string;
  petalShade: string;
  centerColor: string;
  accent: string;
  defaultWrap: WrapColorId;
  defaultRibbon: RibbonColorId;
  welcomeVoice: string;
  shape: 'rose' | 'sunflower' | 'tulip' | 'star' | 'spike' | 'daisy' | 'hibiscus' | 'orchid' | 'lotus' | 'cosmos' | 'marigold' | 'rainbow';
}

export interface DesignSlotSpec {
  slotId: string;
  kind: PlotDecoKind;
  label: string;
  row: number;
  col: number;
}

export interface DesignStageData {
  mode: 'design';
  slots: DesignSlotSpec[];
  bedStyles: BedStyleId[];
}

export interface PlantSlotSpec {
  slotId: string;
  flower: FlowerId;
  label: string;
}

export interface PlantStageData {
  mode: 'plant';
  plots: PlantSlotSpec[];
}

export interface WaterPlotSpec {
  slotId: string;
  flower: FlowerId;
  label: string;
}

export interface WaterStageData {
  mode: 'water';
  plots: WaterPlotSpec[];
}

export interface PollinateFlightSpec {
  flightId: string;
  fromSlot: number;
  toSlot: number;
  butterflyColor: string;
  label: string;
}

export interface PollinateStageData {
  mode: 'pollinate';
  flowers: FlowerId[];
  flights: PollinateFlightSpec[];
}

export interface BouquetStageData {
  mode: 'bouquet';
  minItems: number;
  maxItems: number;
  availableFlowers: FlowerId[];
  availableCharms: BouquetCharmId[];
  wraps: WrapColorId[];
  ribbons: RibbonColorId[];
}

export type GardenStageData =
  | DesignStageData
  | PlantStageData
  | WaterStageData
  | PollinateStageData
  | BouquetStageData;

export interface PlacedBouquetItem {
  id: string;
  kind: 'flower' | 'charm';
  itemId: FlowerId | BouquetCharmId;
  xPct: number;
  yPct: number;
  scale: number;
  rotation: number;
}

export interface SavedBouquetSnapshot {
  chapterId: FlowerId;
  wrapColor: WrapColorId;
  ribbonColor: RibbonColorId;
  items: PlacedBouquetItem[];
  completedAt: number;
  makeCount: number;
}

export type GardenScreen =
  | 'intro'
  | 'chapters'
  | 'gallery'
  | 'play'
  | 'chapter-complete'
  | 'complete';

export interface GardenProgressState {
  version: 1;
  screen: GardenScreen;
  chapterIndex: number;
  stageIndex: number;
  stageStep: number;
  stageCompletedIds: string[];
  selectedBedStyle: BedStyleId;
  /** Bunga / hiasan terpilih di baki buket */
  selectedBouquetPick: { kind: 'flower' | 'charm'; itemId: FlowerId | BouquetCharmId } | null;
  draftWrapColor: WrapColorId;
  draftRibbonColor: RibbonColorId;
  draftBouquetItems: PlacedBouquetItem[];
  completedChapters: FlowerId[];
  completedStages: string[];
  savedBouquets: Partial<Record<FlowerId, SavedBouquetSnapshot>>;
  totalActionsCompleted: number;
  gentleMissStreak: number;
  completedOnce: boolean;
  playthroughCount: number;
  updatedAt: number;
}

export interface GardenProgressSummary {
  completedChapterCount: number;
  totalChapters: number;
  completedStageCount: number;
  totalStages: number;
  savedBouquetCount: number;
  totalActionsCompleted: number;
  totalMeaningfulActions: number;
  hasInProgress: boolean;
  completedOnce: boolean;
  currentChapterName: string;
  currentChapterIndex: number;
}
