/* ZivPlay — Kereta Jelajah Zivi: definisi tipe */

export type StationId =
  | 'desa'
  | 'kebun-buah'
  | 'sawah'
  | 'sungai'
  | 'hutan'
  | 'danau'
  | 'pantai'
  | 'gunung'
  | 'gurun'
  | 'salju'
  | 'kota-warna'
  | 'pesta-bintang';

export type RoundMode =
  | 'track'
  | 'passenger'
  | 'cargo'
  | 'pattern'
  | 'count'
  | 'signal';

export type TrackPieceId =
  | 'straight-h'
  | 'straight-v'
  | 'curve-rd'
  | 'curve-ld'
  | 'curve-ur'
  | 'curve-ul'
  | 'bridge'
  | 'crossing';

export type PassengerId =
  | 'rabbit'
  | 'cat'
  | 'bear'
  | 'duck'
  | 'frog'
  | 'owl'
  | 'fox'
  | 'elephant'
  | 'penguin'
  | 'panda'
  | 'monkey'
  | 'lion';

export type HatColorId = 'red' | 'gold' | 'teal' | 'blue' | 'pink' | 'green';

export type CargoItemId =
  | 'crate'
  | 'barrel'
  | 'gift'
  | 'apple-box'
  | 'hay'
  | 'lantern'
  | 'log'
  | 'ice'
  | 'gem'
  | 'mail'
  | 'star-box'
  | 'bell-box';

export type PatternSymbolId =
  | 'circle'
  | 'star'
  | 'heart'
  | 'triangle'
  | 'flower'
  | 'diamond'
  | 'leaf'
  | 'sun';

export type SignalColorId = 'red' | 'gold' | 'teal' | 'blue' | 'purple' | 'orange';

export interface StationDef {
  id: StationId;
  order: number;
  name: string;
  shortName: string;
  skyTop: string;
  skyBottom: string;
  hillFar: string;
  hillNear: string;
  ground: string;
  accent: string;
  accentDark: string;
  badgeColor: string;
  isNight?: boolean;
  /** 5 mode interaksi yang dimainkan di stasiun ini */
  modes: [RoundMode, RoundMode, RoundMode, RoundMode, RoundMode];
  /** Tema barang unggulan di stasiun ini */
  featuredCargo: CargoItemId[];
  /** Warna sinyal unggulan */
  signalColors: [SignalColorId, SignalColorId, SignalColorId];
  /** Prompt suara sambutan singkat bahasa Indonesia */
  welcomeVoice: string;
}

export interface TrackSlot {
  slotIndex: number;
  expected: TrackPieceId;
  /** Koordinat grid opsional untuk visual jalur berliku */
  row: number;
  col: number;
  choices: TrackPieceId[];
}

export interface TrackRoundData {
  mode: 'track';
  slots: TrackSlot[];
}

export interface PassengerSpec {
  id: string;
  animal: PassengerId;
  hatColor: HatColorId;
}

export interface PassengerRoundData {
  mode: 'passenger';
  targets: PassengerSpec[];
  crowd: PassengerSpec[];
}

export interface CargoWagonSpec {
  wagonId: string;
  item: CargoItemId;
  color: SignalColorId;
}

export interface CargoRoundData {
  mode: 'cargo';
  wagons: CargoWagonSpec[];
  dock: Array<{ dockId: string; item: CargoItemId; color: SignalColorId }>;
}

export interface PatternToken {
  symbol: PatternSymbolId;
  color: SignalColorId;
}

export interface PatternRoundData {
  mode: 'pattern';
  patternLabel: 'AB' | 'AAB' | 'ABB' | 'ABC';
  starter: PatternToken[];
  targets: PatternToken[];
  choices: PatternToken[];
}

export interface CountCarSpec {
  carId: string;
  count: 1 | 2 | 3 | 4;
  color: SignalColorId;
  symbol: PatternSymbolId;
}

export interface CountRoundData {
  mode: 'count';
  cars: CountCarSpec[];
  ticketOptions: Array<1 | 2 | 3 | 4>;
}

export interface SignalCartSpec {
  cartId: string;
  color: SignalColorId;
  symbol: PatternSymbolId;
}

export interface SignalRoundData {
  mode: 'signal';
  gates: Array<{ color: SignalColorId; symbol: PatternSymbolId }>;
  carts: SignalCartSpec[];
}

export type RoundData =
  | TrackRoundData
  | PassengerRoundData
  | CargoRoundData
  | PatternRoundData
  | CountRoundData
  | SignalRoundData;

export type TrainScreen = 'intro' | 'map' | 'play' | 'station-complete' | 'complete';

export interface TrainProgressState {
  version: 1;
  screen: TrainScreen;
  /** Indeks stasiun aktif (0..11) */
  stationIndex: number;
  /** Indeks ronde di dalam stasiun aktif (0..4) */
  roundIndex: number;
  /** Jumlah keputusan/aksi selesai pada ronde aktif (0..targetActions) */
  roundStep: number;
  /** Daftar ID slot/item yang sudah diselesaikan pada ronde aktif */
  roundCompletedIds: string[];
  /** Daftar stasiun yang sudah selesai (minimal 1 kali) */
  completedStations: StationId[];
  /** Daftar kunci ronde "stationId:roundIdx" yang sudah selesai */
  completedRounds: string[];
  /** Total aksi bermakna yang pernah diselesaikan pada perjalanan aktif */
  totalActionsCompleted: number;
  /** Jumlah percobaan meleset beruntun pada langkah aktif untuk memunculkan petunjuk visual */
  gentleMissStreak: number;
  /** Sudah pernah menamatkan seluruh 12 stasiun */
  completedOnce: boolean;
  /** Total berapa kali perjalanan ditamatkan */
  playthroughCount: number;
  /** Timestamp pembaruan terakhir */
  updatedAt: number;
}

export interface TrainProgressSummary {
  completedStationCount: number;
  totalStations: number;
  completedRoundCount: number;
  totalRounds: number;
  totalActionsCompleted: number;
  totalMeaningfulActions: number;
  hasInProgress: boolean;
  completedOnce: boolean;
  currentStationName: string;
  currentStationIndex: number;
}
