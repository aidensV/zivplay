/* ZivPlay — Laut Zivi: tipe data petualangan bawah laut prabaca */

export type OceanScreen =
  | 'intro'
  | 'map'
  | 'garden'
  | 'play'
  | 'zone-complete'
  | 'complete';

export type OceanRegionId =
  | 'laguna'
  | 'padang-lamun'
  | 'terumbu-pelangi'
  | 'gua-mutiara'
  | 'teluk-lentera'
  | 'istana-karang';

export type OceanZoneId =
  | 'teluk-bintang'
  | 'kebun-koral'
  | 'padang-lamun'
  | 'hutan-rumput'
  | 'tebing-pelangi'
  | 'celah-anemon'
  | 'gua-mutiara'
  | 'lembah-kerang'
  | 'teluk-lentera'
  | 'taman-ubur'
  | 'gerbang-pasir'
  | 'istana-karang';

export type OceanStageMode = 'peek' | 'clean' | 'guide' | 'care' | 'garden';

export type SeaCreatureId =
  | 'clownfish'
  | 'starfish'
  | 'seahorse'
  | 'turtle'
  | 'octopus'
  | 'manta'
  | 'crab'
  | 'pearl-clam'
  | 'jellyfish'
  | 'whale'
  | 'dolphin'
  | 'narwhal';

export type GardenDecorId =
  | 'fan-coral'
  | 'kelp'
  | 'staghorn'
  | 'anemone'
  | 'lantern-rock'
  | 'sandcastle'
  | 'shell-arch'
  | 'bubble-pipe'
  | 'pearl-chest'
  | 'sea-tulip'
  | 'brain-coral'
  | 'star-pillar';

export type GardenItemId = SeaCreatureId | GardenDecorId;

export type HidingSpotKind =
  | 'coral-pink'
  | 'coral-gold'
  | 'kelp-bush'
  | 'giant-shell'
  | 'rock-arch'
  | 'anemone-puff'
  | 'amphora'
  | 'pearl-rock';

export type TrashKind =
  | 'bottle'
  | 'bag'
  | 'cup'
  | 'can'
  | 'tin'
  | 'jar';

export type TrashBinId = 'plastic' | 'metal' | 'glass';

export type CareToolId = 'bubble' | 'sponge' | 'feed' | 'light';

export type CareTargetKind =
  | 'coral-bud'
  | 'muddy-shell'
  | 'sleepy-fish'
  | 'dim-lantern';

export type GardenThemeId = 'turquoise' | 'rainbow' | 'pearl' | 'sunrise';

export interface OceanRegionDef {
  id: OceanRegionId;
  name: string;
  skyTop: string;
  waterMid: string;
  waterDeep: string;
  sandLight: string;
  sandDark: string;
  accent: string;
  rayColor: string;
}

export interface OceanZoneDef {
  index: number;
  id: OceanZoneId;
  regionId: OceanRegionId;
  name: string;
  shortName: string;
  introVoice: string;
  rewardCreature: SeaCreatureId;
  rewardDecor: GardenDecorId;
  guideAnimal: SeaCreatureId;
  mapX: number;
  mapY: number;
  binIds: TrashBinId[];
  careTools: CareToolId[];
  gardenTheme: GardenThemeId;
}

export interface PeekSpotSpec {
  spotId: string;
  kind: HidingSpotKind;
  xPct: number;
  yPct: number;
  scale: number;
  creature: SeaCreatureId | null;
}

export interface PeekStageData {
  mode: 'peek';
  spots: PeekSpotSpec[];
  targetIds: string[];
  targetCount: number;
}

export interface TrashItemSpec {
  itemId: string;
  kind: TrashKind;
  binId: TrashBinId;
  xPct: number;
  yPct: number;
  rotation: number;
}

export interface CleanStageData {
  mode: 'clean';
  items: TrashItemSpec[];
  bins: TrashBinId[];
}

export interface GuideNodeSpec {
  nodeId: string;
  xPct: number;
  yPct: number;
  isPath: boolean;
  stepIndex: number; // -1 bila batu buntu/karang penghalang
}

export interface GuideStageData {
  mode: 'guide';
  animal: SeaCreatureId;
  nodes: GuideNodeSpec[];
  pathNodeIds: string[];
  homeKind: 'anemone' | 'shell' | 'kelp' | 'castle' | 'lantern';
}

export interface CareObjectSpec {
  objId: string;
  kind: CareTargetKind;
  requiredTool: CareToolId;
  creatureHint: SeaCreatureId;
  xPct: number;
  yPct: number;
}

export interface CareStageData {
  mode: 'care';
  tools: CareToolId[];
  objects: CareObjectSpec[];
}

export interface GardenStageData {
  mode: 'garden';
  targetActions: number;
  rewardCreature: SeaCreatureId;
  rewardDecor: GardenDecorId;
  suggestedTheme: GardenThemeId;
}

export type OceanStageData =
  | PeekStageData
  | CleanStageData
  | GuideStageData
  | CareStageData
  | GardenStageData;

export interface GardenPlacedItem {
  uid: string;
  itemId: GardenItemId;
  kind: 'creature' | 'decor';
  xPct: number;
  yPct: number;
  scale: number;
  flipX: boolean;
}

export interface OceanProgressState {
  version: 1;
  screen: OceanScreen;
  zoneIndex: number;
  stageIndex: number;
  stageStep: number;
  stageCompletedIds: string[];
  completedZones: OceanZoneId[];
  completedStages: string[];
  discoveredItems: GardenItemId[];
  gardenItems: GardenPlacedItem[];
  gardenTheme: GardenThemeId;
  gardenActionsInStage: number;
  selectedGardenItem: GardenItemId | null;
  totalActionsCompleted: number;
  gentleMissStreak: number;
  completedOnce: boolean;
  playthroughCount: number;
  updatedAt: number;
}

export interface OceanProgressSummary {
  completedZoneCount: number;
  totalZones: number;
  completedStageCount: number;
  totalStages: number;
  discoveredCount: number;
  totalCollectibles: number;
  totalActionsCompleted: number;
  totalTargetActions: number;
  currentZoneNumber: number;
  currentStageNumber: number;
  percent: number;
  hasInProgress: boolean;
  completedOnce: boolean;
}
