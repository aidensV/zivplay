/* ZivPlay — Angkasa Zivi: definisi tipe */

export type PlanetId =
  | 'bulan-madu'
  | 'planet-jeruk'
  | 'nebula-stroberi'
  | 'saturnus-cincin'
  | 'planet-mint'
  | 'awan-pelangi'
  | 'komet-biru'
  | 'planet-madu-emas'
  | 'lembah-kristal'
  | 'pulau-lavendel'
  | 'bintang-musik'
  | 'galaksi-zivi';

export type SpaceStageMode =
  | 'launch'
  | 'fly'
  | 'constellation'
  | 'creature'
  | 'collect';

export type CargoItemId =
  | 'fuel'
  | 'crystal'
  | 'star-battery'
  | 'snack-box'
  | 'compass'
  | 'music-pod'
  | 'shield-orb'
  | 'seed-jar';

export type CareItemId =
  | 'star-fruit'
  | 'cloud-blanket'
  | 'moon-lamp'
  | 'bell-music'
  | 'glow-flower'
  | 'dew-drop'
  | 'sun-glasses'
  | 'star-pillow';

export type TreasureId =
  | 'mini-moon'
  | 'glow-crystal'
  | 'light-ring'
  | 'zivi-flag'
  | 'star-seed'
  | 'comet-gem'
  | 'music-note'
  | 'planet-badge';

export type ConstellationShapeId =
  | 'fish'
  | 'heart'
  | 'rocket'
  | 'crown'
  | 'butterfly'
  | 'moon'
  | 'whale'
  | 'bird'
  | 'flower'
  | 'kite'
  | 'bear'
  | 'cup';

export type SpaceScreen =
  | 'intro'
  | 'planets'
  | 'collection'
  | 'play'
  | 'planet-complete'
  | 'complete';

export interface PlanetDef {
  id: PlanetId;
  order: number;
  name: string;
  shortName: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  nebulaA: string;
  nebulaB: string;
  surfaceColor: string;
  surfaceShade: string;
  accent: string;
  accentLight: string;
  ringColor?: string;
  hasRing: boolean;
  creatureName: string;
  creatureColor: string;
  creatureBelly: string;
  creatureKind:
    | 'bunny-moon'
    | 'citrus-orb'
    | 'berry-puff'
    | 'ring-worm'
    | 'star-frog'
    | 'rainbow-bird'
    | 'blue-whale'
    | 'cosmic-bee'
    | 'gem-sprite'
    | 'dream-octo'
    | 'note-snail'
    | 'galaxy-fairy';
  constellation: ConstellationShapeId;
  constellationName: string;
  careNeeds: CareItemId[];
  treasures: TreasureId[];
  welcomeVoice: string;
  pattern: 'craters' | 'stripes' | 'spots' | 'swirls';
}

export interface LaunchStageData {
  mode: 'launch';
  cargoSlots: CargoItemId[];
  /** Item di rak muatan (target + pengecoh lembut) */
  dockItems: CargoItemId[];
}

export interface FlyGate {
  gateId: string;
  /** Posisi X dalam ruang SVG 0..100 */
  xPct: number;
  /** Posisi Y dalam ruang SVG 0..100 */
  yPct: number;
  kind: 'ring' | 'star' | 'gem';
}

export interface FlyHazard {
  id: string;
  xPct: number;
  yPct: number;
  radius: number;
}

export interface FlyStageData {
  mode: 'fly';
  gates: FlyGate[];
  hazards: FlyHazard[];
  startPos: { xPct: number; yPct: number };
}

export interface StarNode {
  starId: string;
  order: number;
  xPct: number;
  yPct: number;
}

export interface ConstellationStageData {
  mode: 'constellation';
  shape: ConstellationShapeId;
  shapeName: string;
  stars: StarNode[];
  /** Total koneksi segmen = target aksi bermakna (5 atau 6) */
  segmentsRequired: number;
}

export interface CreatureStep {
  stepId: string;
  kind: 'find' | 'care';
  /** Posisi tempat bersembunyi atau balon permintaan */
  spotIndex: number;
  need?: CareItemId;
  hintLabel: string;
}

export interface CreatureStageData {
  mode: 'creature';
  creatureName: string;
  spots: Array<{ id: string; xPct: number; yPct: number; cover: 'rock' | 'cloud' | 'crystal' | 'bush' }>;
  careChoices: CareItemId[];
  steps: CreatureStep[];
}

export interface CollectStageData {
  mode: 'collect';
  targetCount: number;
  availableTreasures: TreasureId[];
}

export type SpaceStageData =
  | LaunchStageData
  | FlyStageData
  | ConstellationStageData
  | CreatureStageData
  | CollectStageData;

export interface PlacedTreasure {
  id: string;
  treasure: TreasureId;
  xPct: number;
  yPct: number;
  scale: number;
  rotation: number;
}

export interface SavedPlanetSnapshot {
  planetId: PlanetId;
  treasures: PlacedTreasure[];
  creatureHelped: boolean;
  constellationLit: boolean;
  visitedAt: number;
  visitCount: number;
}

export interface SpaceProgressState {
  version: 1;
  screen: SpaceScreen;
  planetIndex: number;
  stageIndex: number;
  stageStep: number;
  stageCompletedIds: string[];
  /** Posisi roket pada tahap terbang (tidak dihitung sebagai aksi bermakna) */
  rocketPos: { xPct: number; yPct: number };
  /** Harta karun yang sedang dipasang di orbit planet */
  draftTreasures: PlacedTreasure[];
  selectedTreasure: TreasureId | null;
  completedPlanets: PlanetId[];
  completedStages: string[];
  helpedCreatures: PlanetId[];
  savedPlanets: Partial<Record<PlanetId, SavedPlanetSnapshot>>;
  totalActionsCompleted: number;
  gentleMissStreak: number;
  completedOnce: boolean;
  playthroughCount: number;
  updatedAt: number;
}

export interface SpaceProgressSummary {
  completedPlanetCount: number;
  totalPlanets: number;
  completedStageCount: number;
  totalStages: number;
  collectedCount: number;
  helpedCreatureCount: number;
  totalActionsCompleted: number;
  totalMeaningfulActions: number;
  hasInProgress: boolean;
  completedOnce: boolean;
  currentPlanetName: string;
  currentPlanetIndex: number;
}
