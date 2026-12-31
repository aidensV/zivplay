/* ZivPlay — Bengkel Zivi: definisi tipe */

export type VehicleId =
  | 'mobil-merah'
  | 'bus-kuning'
  | 'truk-pasir'
  | 'pemadam'
  | 'ambulans'
  | 'traktor'
  | 'ekskavator'
  | 'mobil-es'
  | 'kereta-mini'
  | 'van-piknik'
  | 'mobil-balap'
  | 'truk-bersih';

export type WorkshopStageMode = 'assemble' | 'wheels' | 'wash' | 'paint' | 'tune';

export type PartKind =
  | 'body'
  | 'cabin'
  | 'window'
  | 'hood'
  | 'bumper'
  | 'headlight'
  | 'roof-gear'
  | 'exhaust'
  | 'rear-box'
  | 'door'
  | 'wing'
  | 'beacon';

export type WheelStyleId = 'classic' | 'chunky' | 'star' | 'whitewall' | 'sunny';

export type PaintColorId =
  | 'coral'
  | 'sun'
  | 'teal'
  | 'sky'
  | 'mint'
  | 'grape'
  | 'tangerine'
  | 'berry';

export type StickerId =
  | 'star'
  | 'heart'
  | 'lightning'
  | 'flower'
  | 'rainbow'
  | 'stripe'
  | 'smile'
  | 'paw'
  | 'sparkle'
  | 'leaf';

export type WashToolId = 'sponge' | 'soap' | 'hose';

export type TuneActionKind = 'horn' | 'lights' | 'air' | 'fuel' | 'shine' | 'roll';

export interface VehicleDef {
  id: VehicleId;
  order: number;
  name: string;
  shortName: string;
  /** Tema warna dinding bengkel & kartu */
  wallTop: string;
  wallBottom: string;
  accent: string;
  accentDark: string;
  defaultPaint: PaintColorId;
  secondaryColor: string;
  roofGearType:
    | 'rack'
    | 'school-sign'
    | 'dump-bed'
    | 'ladder'
    | 'cross-beacon'
    | 'canopy'
    | 'scoop'
    | 'ice-cone'
    | 'funnel'
    | 'surfboard'
    | 'spoiler'
    | 'recycle';
  defaultWheel: WheelStyleId;
  wheelCount: 2 | 3;
  /** Posisi sumbu roda pada viewBox 240x150 */
  axlePositions: Array<{ id: string; x: number; y: number; r: number }>;
  welcomeVoice: string;
  bodyShape: 'sedan' | 'bus' | 'truck' | 'tractor' | 'van' | 'racer' | 'train';
}

export interface AssembleSlotSpec {
  slotId: string;
  part: PartKind;
  label: string;
  xPct: number;
  yPct: number;
  colorHex: string;
}

export interface AssembleStageData {
  mode: 'assemble';
  slots: AssembleSlotSpec[];
  tray: Array<{ partId: string; part: PartKind; label: string; colorHex: string; isDistractor: boolean }>;
}

export interface WheelStepSpec {
  stepId: string;
  axleId: string;
  action: 'mount' | 'tighten';
  label: string;
  x: number;
  y: number;
  r: number;
}

export interface WheelsStageData {
  mode: 'wheels';
  steps: WheelStepSpec[];
  availableStyles: WheelStyleId[];
}

export interface DirtSpotSpec {
  spotId: string;
  kind: 'mud' | 'dust' | 'leaf' | 'splash';
  xPct: number;
  yPct: number;
  size: number;
  rotation: number;
}

export interface WashStageData {
  mode: 'wash';
  spots: DirtSpotSpec[];
}

export interface PaintStageData {
  mode: 'paint';
  minActions: number;
  maxStickers: number;
  colors: PaintColorId[];
  stickers: StickerId[];
}

export interface TuneStepSpec {
  stepId: string;
  kind: TuneActionKind;
  label: string;
}

export interface TuneStageData {
  mode: 'tune';
  steps: TuneStepSpec[];
}

export type WorkshopStageData =
  | AssembleStageData
  | WheelsStageData
  | WashStageData
  | PaintStageData
  | TuneStageData;

export interface PlacedSticker {
  id: string;
  sticker: StickerId;
  xPct: number;
  yPct: number;
  scale: number;
  rotation: number;
}

export interface SavedVehicleSnapshot {
  vehicleId: VehicleId;
  paintColor: PaintColorId;
  wheelStyle: WheelStyleId;
  stickers: PlacedSticker[];
  completedAt: number;
  buildCount: number;
}

export type WorkshopScreen =
  | 'intro'
  | 'vehicles'
  | 'garage'
  | 'play'
  | 'vehicle-complete'
  | 'complete';

export interface WorkshopProgressState {
  version: 1;
  screen: WorkshopScreen;
  vehicleIndex: number;
  stageIndex: number;
  stageStep: number;
  stageCompletedIds: string[];
  /** Gaya roda terpilih saat tahap pasang roda */
  selectedWheelStyle: WheelStyleId;
  /** Alat cuci aktif saat tahap cuci */
  selectedWashTool: WashToolId;
  /** Warna cat bodi kendaraan aktif */
  draftPaintColor: PaintColorId;
  /** Daftar warna unik yang sudah dicoba pada kendaraan aktif */
  draftPaintedColors: PaintColorId[];
  /** Stiker yang ditempel pada bodi kendaraan aktif */
  draftStickers: PlacedSticker[];
  /** Stiker terpilih di baki */
  selectedSticker: StickerId | null;
  /** ID kendaraan yang selesai */
  completedVehicles: VehicleId[];
  /** Kunci tahap "vehicleId:stageIndex" yang selesai */
  completedStages: string[];
  /** Koleksi kendaraan buatan anak yang tampil bergerak di Garasi */
  savedVehicles: Partial<Record<VehicleId, SavedVehicleSnapshot>>;
  totalActionsCompleted: number;
  gentleMissStreak: number;
  completedOnce: boolean;
  playthroughCount: number;
  updatedAt: number;
}

export interface WorkshopProgressSummary {
  completedVehicleCount: number;
  totalVehicles: number;
  completedStageCount: number;
  totalStages: number;
  savedVehicleCount: number;
  totalActionsCompleted: number;
  totalMeaningfulActions: number;
  hasInProgress: boolean;
  completedOnce: boolean;
  currentVehicleName: string;
  currentVehicleIndex: number;
}
