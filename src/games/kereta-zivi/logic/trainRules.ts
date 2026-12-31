/* ZivPlay — Kereta Jelajah Zivi: generator ronde deterministik & aturan progres */
import {
  CARGO_ORDER,
  PASSENGER_ORDER,
  PATTERN_SYMBOLS,
  ROUNDS_PER_STATION,
  SIGNAL_COLORS,
  STATIONS,
  STATION_MAP,
  TRACK_PIECE_ORDER,
  createSeededRng,
  getStationByIndex,
  makeRoundKey,
  shuffleSeeded
} from './trainData';
import type {
  CargoRoundData,
  CountRoundData,
  HatColorId,
  PassengerRoundData,
  PassengerSpec,
  PatternRoundData,
  PatternSymbolId,
  PatternToken,
  RoundData,
  RoundMode,
  SignalColorId,
  SignalRoundData,
  StationId,
  TrackPieceId,
  TrackRoundData,
  TrackSlot,
  TrainProgressState,
  TrainProgressSummary
} from './types';

export const MIN_DECISIONS_PER_ROUND = 5;
export const MAX_DECISIONS_PER_ROUND = 6;
/** Estimasi kecepatan anak usia 4 tahun bermain santai tanpa timer: 5.5–7.5 detik per aksi bermakna */
export const SECONDS_PER_ACTION_FAST = 5.5;
export const SECONDS_PER_ACTION_TYPICAL = 6.5;
export const SECONDS_PER_ACTION_SLOW = 7.5;

const ALL_HAT_COLORS: HatColorId[] = ['red', 'gold', 'teal', 'blue', 'pink', 'green'];
const ALL_SIGNAL_COLORS = Object.keys(SIGNAL_COLORS) as SignalColorId[];

/** Jumlah keputusan bermakna (5 atau 6) pada suatu stasiun & ronde */
export function getRoundTargetActions(stationIndex: number, roundIndex: number): 5 | 6 {
  // Stasiun awal (0–2) sedikit lebih ringan (kebanyakan 5), makin jauh bervariasi 5–6
  if (stationIndex <= 1) return roundIndex === 4 ? 6 : 5;
  return (stationIndex + roundIndex) % 2 === 0 ? 6 : 5;
}

function buildTrackRound(stationIndex: number, roundIndex: number, count: 5 | 6): TrackRoundData {
  const rng = createSeededRng(1001 + stationIndex * 131 + roundIndex * 37);
  // Jalur rel berliku 2x3 yang tetap rapi & jelas secara visual
  const pathPatterns: Array<Array<{ row: number; col: number; expected: TrackPieceId }>> = [
    // Pola A: lurus + belok atas-bawah + jembatan
    [
      { row: 0, col: 0, expected: 'straight-h' },
      { row: 0, col: 1, expected: 'bridge' },
      { row: 0, col: 2, expected: 'curve-ld' },
      { row: 1, col: 2, expected: 'curve-ul' },
      { row: 1, col: 1, expected: 'straight-h' },
      { row: 1, col: 0, expected: 'crossing' }
    ],
    // Pola B: jembatan + belok kanan
    [
      { row: 0, col: 0, expected: 'bridge' },
      { row: 0, col: 1, expected: 'straight-h' },
      { row: 0, col: 2, expected: 'curve-ld' },
      { row: 1, col: 2, expected: 'straight-v' },
      { row: 1, col: 1, expected: 'curve-ur' },
      { row: 1, col: 0, expected: 'straight-h' }
    ],
    // Pola C: lurus menyilang
    [
      { row: 0, col: 0, expected: 'straight-h' },
      { row: 0, col: 1, expected: 'crossing' },
      { row: 0, col: 2, expected: 'bridge' },
      { row: 1, col: 2, expected: 'curve-ul' },
      { row: 1, col: 1, expected: 'curve-rd' },
      { row: 1, col: 0, expected: 'straight-h' }
    ]
  ];

  const chosenPath = pathPatterns[(stationIndex + roundIndex) % pathPatterns.length].slice(0, count);
  const slotCountForEasy = stationIndex < 3 ? 3 : 4;

  const slots: TrackSlot[] = chosenPath.map((step, slotIndex) => {
    const distractors = shuffleSeeded(
      TRACK_PIECE_ORDER.filter((p) => p !== step.expected),
      rng
    ).slice(0, slotCountForEasy - 1);
    const choices = shuffleSeeded([step.expected, ...distractors], rng);
    return {
      slotIndex,
      expected: step.expected,
      row: step.row,
      col: step.col,
      choices
    };
  });

  return { mode: 'track', slots };
}

function buildPassengerRound(
  stationIndex: number,
  roundIndex: number,
  count: 5 | 6
): PassengerRoundData {
  const rng = createSeededRng(2027 + stationIndex * 157 + roundIndex * 43);
  const crowdSize = stationIndex < 3 ? 9 : 12;

  // Buat kombinasi unik (hewan + warna topi) sehingga tidak pernah ambigu bagi anak 4 tahun
  const allCombos: Array<{ animal: PassengerSpec['animal']; hatColor: HatColorId }> = [];
  for (const animal of PASSENGER_ORDER) {
    for (const hatColor of ALL_HAT_COLORS) {
      allCombos.push({ animal, hatColor });
    }
  }

  // Utamakan variasi hewan berbeda dahulu agar mudah dikenali secara visual
  const shuffledAnimals = shuffleSeeded(PASSENGER_ORDER, rng);
  const shuffledHats = shuffleSeeded(ALL_HAT_COLORS, rng);
  const crowd: PassengerSpec[] = [];
  const usedKey = new Set<string>();

  for (let i = 0; i < crowdSize; i += 1) {
    const animal = shuffledAnimals[i % shuffledAnimals.length];
    const hatColor = shuffledHats[(i + stationIndex) % shuffledHats.length];
    const key = `${animal}:${hatColor}`;
    if (!usedKey.has(key)) {
      usedKey.add(key);
      crowd.push({ id: `p-${stationIndex}-${roundIndex}-${i}`, animal, hatColor });
    }
  }

  // Pastikan ukuran kerumunan terpenuhi
  for (const combo of shuffleSeeded(allCombos, rng)) {
    if (crowd.length >= crowdSize) break;
    const key = `${combo.animal}:${combo.hatColor}`;
    if (!usedKey.has(key)) {
      usedKey.add(key);
      crowd.push({ id: `p-${stationIndex}-${roundIndex}-x${crowd.length}`, ...combo });
    }
  }

  const targets = shuffleSeeded(crowd, rng).slice(0, count);
  return { mode: 'passenger', targets, crowd };
}

function buildCargoRound(stationIndex: number, roundIndex: number, count: 5 | 6): CargoRoundData {
  const rng = createSeededRng(3083 + stationIndex * 179 + roundIndex * 53);
  const station = getStationByIndex(stationIndex);

  const pool = [...station.featuredCargo];
  for (const item of CARGO_ORDER) {
    if (!pool.includes(item)) pool.push(item);
  }

  const selectedItems = shuffleSeeded(pool.slice(0, Math.max(count, 6)), rng).slice(0, count);
  const colors = shuffleSeeded(ALL_SIGNAL_COLORS, rng);

  const wagons = selectedItems.map((item, idx) => ({
    wagonId: `w-${stationIndex}-${roundIndex}-${idx}`,
    item,
    color: colors[idx % colors.length]
  }));

  // Tambahkan 2 barang pengecoh yang berbeda agar ada pilihan nyata di dermaga
  const distractorItems = shuffleSeeded(
    CARGO_ORDER.filter((c) => !selectedItems.includes(c)),
    rng
  ).slice(0, 2);

  const dock = shuffleSeeded(
    [
      ...wagons.map((w, idx) => ({
        dockId: `d-${stationIndex}-${roundIndex}-${idx}`,
        item: w.item,
        color: w.color
      })),
      ...distractorItems.map((item, idx) => ({
        dockId: `dx-${stationIndex}-${roundIndex}-${idx}`,
        item,
        color: colors[(idx + 2) % colors.length]
      }))
    ],
    rng
  );

  return { mode: 'cargo', wagons, dock };
}

function buildPatternRound(
  stationIndex: number,
  roundIndex: number,
  count: 5 | 6
): PatternRoundData {
  const rng = createSeededRng(4111 + stationIndex * 193 + roundIndex * 61);
  const station = getStationByIndex(stationIndex);

  const patternKinds: Array<'AB' | 'AAB' | 'ABB' | 'ABC'> =
    stationIndex < 2
      ? ['AB', 'AB', 'AAB']
      : stationIndex < 6
        ? ['AB', 'AAB', 'ABB', 'ABC']
        : ['AAB', 'ABB', 'ABC'];
  const patternLabel = patternKinds[(stationIndex + roundIndex) % patternKinds.length];

  const symbols = shuffleSeeded(PATTERN_SYMBOLS, rng);
  const palette = shuffleSeeded(
    [...station.signalColors, ...ALL_SIGNAL_COLORS.filter((c) => !station.signalColors.includes(c))],
    rng
  );

  const tokA: PatternToken = { symbol: symbols[0], color: palette[0] };
  const tokB: PatternToken = { symbol: symbols[1], color: palette[1] };
  const tokC: PatternToken = { symbol: symbols[2], color: palette[2] };
  const distractor: PatternToken = { symbol: symbols[3], color: palette[3] };

  let unit: PatternToken[];
  let starter: PatternToken[];
  let choices: PatternToken[];

  switch (patternLabel) {
    case 'AB':
      unit = [tokA, tokB];
      starter = [tokA, tokB, tokA, tokB];
      choices = shuffleSeeded([tokA, tokB, tokC], rng);
      break;
    case 'AAB':
      unit = [tokA, tokA, tokB];
      starter = [tokA, tokA, tokB];
      choices = shuffleSeeded([tokA, tokB, tokC], rng);
      break;
    case 'ABB':
      unit = [tokA, tokB, tokB];
      starter = [tokA, tokB, tokB];
      choices = shuffleSeeded([tokA, tokB, tokC], rng);
      break;
    case 'ABC':
      unit = [tokA, tokB, tokC];
      starter = [tokA, tokB, tokC];
      choices = shuffleSeeded([tokA, tokB, tokC, distractor], rng);
      break;
  }

  const targets: PatternToken[] = [];
  for (let i = 0; i < count; i += 1) {
    targets.push(unit[i % unit.length]);
  }

  return { mode: 'pattern', patternLabel, starter, targets, choices };
}

function buildCountRound(stationIndex: number, roundIndex: number, count: 5 | 6): CountRoundData {
  const rng = createSeededRng(5209 + stationIndex * 211 + roundIndex * 71);
  const station = getStationByIndex(stationIndex);
  const maxNum = stationIndex < 2 ? 3 : 4;
  const ticketOptions: Array<1 | 2 | 3 | 4> = maxNum === 3 ? [1, 2, 3] : [1, 2, 3, 4];

  // Pastikan setiap angka muncul merata dan tidak monoton berturut-turut
  const pool: Array<1 | 2 | 3 | 4> = [];
  for (let i = 0; i < count; i += 1) {
    pool.push(ticketOptions[i % ticketOptions.length]);
  }
  const shuffledCounts = shuffleSeeded(pool, rng);
  const symbols = shuffleSeeded(PATTERN_SYMBOLS, rng);
  const colors = shuffleSeeded(
    [...station.signalColors, ...ALL_SIGNAL_COLORS.filter((c) => !station.signalColors.includes(c))],
    rng
  );

  const cars = shuffledCounts.map((num, idx) => ({
    carId: `c-${stationIndex}-${roundIndex}-${idx}`,
    count: num,
    color: colors[idx % colors.length],
    symbol: symbols[idx % symbols.length]
  }));

  return { mode: 'count', cars, ticketOptions };
}

function buildSignalRound(stationIndex: number, roundIndex: number, count: 5 | 6): SignalRoundData {
  const rng = createSeededRng(6317 + stationIndex * 229 + roundIndex * 83);
  const station = getStationByIndex(stationIndex);
  const symbols = shuffleSeeded(PATTERN_SYMBOLS, rng);
  const gateColors = station.signalColors;

  const gates = gateColors.map((color, idx) => ({
    color,
    symbol: symbols[idx]
  }));

  const cartOrder: Array<{ color: SignalColorId; symbol: PatternSymbolId }> = [];
  for (let i = 0; i < count; i += 1) {
    cartOrder.push(gates[i % gates.length]);
  }
  const shuffledCarts = shuffleSeeded(cartOrder, rng);

  const carts = shuffledCarts.map((g, idx) => ({
    cartId: `s-${stationIndex}-${roundIndex}-${idx}`,
    color: g.color,
    symbol: g.symbol
  }));

  return { mode: 'signal', gates, carts };
}

const ROUND_CACHE = new Map<string, RoundData>();

export function getRoundMode(stationIndex: number, roundIndex: number): RoundMode {
  const station = getStationByIndex(stationIndex);
  const safeRound = Math.max(0, Math.min(ROUNDS_PER_STATION - 1, Math.floor(roundIndex)));
  return station.modes[safeRound];
}

export function getRoundData(stationIndex: number, roundIndex: number): RoundData {
  const sIdx = Math.max(0, Math.min(STATIONS.length - 1, Math.floor(stationIndex)));
  const rIdx = Math.max(0, Math.min(ROUNDS_PER_STATION - 1, Math.floor(roundIndex)));
  const cacheKey = `${sIdx}:${rIdx}`;
  const cached = ROUND_CACHE.get(cacheKey);
  if (cached) return cached;

  const mode = getRoundMode(sIdx, rIdx);
  const count = getRoundTargetActions(sIdx, rIdx);
  let data: RoundData;

  switch (mode) {
    case 'track':
      data = buildTrackRound(sIdx, rIdx, count);
      break;
    case 'passenger':
      data = buildPassengerRound(sIdx, rIdx, count);
      break;
    case 'cargo':
      data = buildCargoRound(sIdx, rIdx, count);
      break;
    case 'pattern':
      data = buildPatternRound(sIdx, rIdx, count);
      break;
    case 'count':
      data = buildCountRound(sIdx, rIdx, count);
      break;
    case 'signal':
      data = buildSignalRound(sIdx, rIdx, count);
      break;
  }

  ROUND_CACHE.set(cacheKey, data);
  return data;
}

export function getTotalRounds(): number {
  return STATIONS.length * ROUNDS_PER_STATION;
}

export function getTotalMeaningfulActions(): number {
  let total = 0;
  for (let s = 0; s < STATIONS.length; s += 1) {
    for (let r = 0; r < ROUNDS_PER_STATION; r += 1) {
      total += getRoundTargetActions(s, r);
    }
  }
  return total;
}

export interface PlayDurationEstimate {
  totalStations: number;
  totalRounds: number;
  totalActions: number;
  minActionsPerRound: number;
  maxActionsPerRound: number;
  modeCounts: Record<RoundMode, number>;
  estimatedMinutesFast: number;
  estimatedMinutesTypical: number;
  estimatedMinutesSlow: number;
}

export function estimateActivePlayDuration(): PlayDurationEstimate {
  const modeCounts: Record<RoundMode, number> = {
    track: 0,
    passenger: 0,
    cargo: 0,
    pattern: 0,
    count: 0,
    signal: 0
  };
  let minActionsPerRound = Infinity;
  let maxActionsPerRound = 0;
  let totalActions = 0;

  for (let s = 0; s < STATIONS.length; s += 1) {
    for (let r = 0; r < ROUNDS_PER_STATION; r += 1) {
      const m = getRoundMode(s, r);
      const count = getRoundTargetActions(s, r);
      modeCounts[m] += 1;
      totalActions += count;
      if (count < minActionsPerRound) minActionsPerRound = count;
      if (count > maxActionsPerRound) maxActionsPerRound = count;
    }
  }

  return {
    totalStations: STATIONS.length,
    totalRounds: getTotalRounds(),
    totalActions,
    minActionsPerRound,
    maxActionsPerRound,
    modeCounts,
    estimatedMinutesFast: Math.round(((totalActions * SECONDS_PER_ACTION_FAST) / 60) * 10) / 10,
    estimatedMinutesTypical: Math.round(((totalActions * SECONDS_PER_ACTION_TYPICAL) / 60) * 10) / 10,
    estimatedMinutesSlow: Math.round(((totalActions * SECONDS_PER_ACTION_SLOW) / 60) * 10) / 10
  };
}

export function createInitialTrainProgress(now = Date.now()): TrainProgressState {
  return {
    version: 1,
    screen: 'intro',
    stationIndex: 0,
    roundIndex: 0,
    roundStep: 0,
    roundCompletedIds: [],
    completedStations: [],
    completedRounds: [],
    totalActionsCompleted: 0,
    gentleMissStreak: 0,
    completedOnce: false,
    playthroughCount: 0,
    updatedAt: now
  };
}

export function addUniqueId<T extends string>(list: readonly T[], value: T): T[] {
  if (list.includes(value)) return [...list];
  return [...list, value];
}

export function countCompletedActionsFromState(state: TrainProgressState): number {
  let sum = 0;
  const completedSet = new Set(state.completedRounds);
  for (let s = 0; s < STATIONS.length; s += 1) {
    const stationId = STATIONS[s].id;
    for (let r = 0; r < ROUNDS_PER_STATION; r += 1) {
      if (completedSet.has(makeRoundKey(stationId, r))) {
        sum += getRoundTargetActions(s, r);
      } else if (s === state.stationIndex && r === state.roundIndex && state.screen === 'play') {
        const cap = getRoundTargetActions(s, r);
        sum += Math.min(cap, Math.max(0, state.roundStep));
      }
    }
  }
  return sum;
}

export interface StepAdvanceResult {
  next: TrainProgressState;
  roundCompleted: boolean;
  stationCompleted: boolean;
  journeyCompleted: boolean;
}

/** Memajukan progres 1 keputusan bermakna dengan aman (idempoten bila stepId sudah tercatat) */
export function recordCorrectStep(
  state: TrainProgressState,
  stepId: string,
  now = Date.now()
): StepAdvanceResult {
  const station = getStationByIndex(state.stationIndex);
  const targetActions = getRoundTargetActions(state.stationIndex, state.roundIndex);
  const updatedIds = addUniqueId(state.roundCompletedIds, stepId);
  const isNewStep = updatedIds.length > state.roundCompletedIds.length;
  const nextStep = Math.min(targetActions, isNewStep ? state.roundStep + 1 : state.roundStep);

  const baseNext: TrainProgressState = {
    ...state,
    roundStep: nextStep,
    roundCompletedIds: updatedIds,
    gentleMissStreak: 0,
    updatedAt: now
  };

  if (nextStep < targetActions) {
    return {
      next: {
        ...baseNext,
        totalActionsCompleted: Math.max(
          state.totalActionsCompleted,
          countCompletedActionsFromState(baseNext)
        )
      },
      roundCompleted: false,
      stationCompleted: false,
      journeyCompleted: false
    };
  }

  // Ronde selesai!
  const roundKey = makeRoundKey(station.id, state.roundIndex);
  const completedRounds = addUniqueId(state.completedRounds, roundKey);
  const isLastRoundInStation = state.roundIndex >= ROUNDS_PER_STATION - 1;

  if (!isLastRoundInStation) {
    const afterRound: TrainProgressState = {
      ...baseNext,
      roundIndex: state.roundIndex + 1,
      roundStep: 0,
      roundCompletedIds: [],
      completedRounds,
      updatedAt: now
    };
    return {
      next: {
        ...afterRound,
        totalActionsCompleted: Math.max(
          state.totalActionsCompleted,
          countCompletedActionsFromState(afterRound)
        )
      },
      roundCompleted: true,
      stationCompleted: false,
      journeyCompleted: false
    };
  }

  // Stasiun selesai!
  const completedStations = addUniqueId(state.completedStations, station.id);
  const allStationsDone = completedStations.length >= STATIONS.length;
  const isFinalStation = state.stationIndex >= STATIONS.length - 1;
  const journeyCompleted = isFinalStation && allStationsDone;

  const afterStation: TrainProgressState = {
    ...baseNext,
    screen: 'station-complete',
    roundStep: targetActions,
    completedRounds,
    completedStations,
    completedOnce: state.completedOnce || journeyCompleted,
    playthroughCount: journeyCompleted ? state.playthroughCount + 1 : state.playthroughCount,
    updatedAt: now
  };

  return {
    next: {
      ...afterStation,
      totalActionsCompleted: Math.max(
        state.totalActionsCompleted,
        countCompletedActionsFromState(afterStation)
      )
    },
    roundCompleted: true,
    stationCompleted: true,
    journeyCompleted
  };
}

export function recordGentleMiss(state: TrainProgressState, now = Date.now()): TrainProgressState {
  return {
    ...state,
    gentleMissStreak: state.gentleMissStreak + 1,
    updatedAt: now
  };
}

export function advanceAfterStationComplete(
  state: TrainProgressState,
  now = Date.now()
): TrainProgressState {
  const isLastStation = state.stationIndex >= STATIONS.length - 1;
  if (isLastStation) {
    return {
      ...state,
      screen: 'complete',
      completedOnce: true,
      updatedAt: now
    };
  }

  return {
    ...state,
    screen: 'play',
    stationIndex: state.stationIndex + 1,
    roundIndex: 0,
    roundStep: 0,
    roundCompletedIds: [],
    gentleMissStreak: 0,
    updatedAt: now
  };
}

export function startStationPlay(
  state: TrainProgressState,
  stationIndex: number,
  now = Date.now()
): TrainProgressState {
  const safeIdx = Math.max(0, Math.min(STATIONS.length - 1, Math.floor(stationIndex)));
  const isSameStation = state.stationIndex === safeIdx && state.roundStep < getRoundTargetActions(safeIdx, state.roundIndex);
  const station = getStationByIndex(safeIdx);
  const stationDone = state.completedStations.includes(station.id);

  // Jika melanjutkan stasiun aktif yang belum selesai, pertahankan ronde & langkah saat ini
  if (isSameStation && !stationDone) {
    return {
      ...state,
      screen: 'play',
      gentleMissStreak: 0,
      updatedAt: now
    };
  }

  // Mulai dari ronde pertama yang belum selesai, atau ronde 0 bila mengulang stasiun
  let startRound = 0;
  if (!stationDone) {
    const firstOpen = Array.from({ length: ROUNDS_PER_STATION }, (_, r) => r).find(
      (r) => !state.completedRounds.includes(makeRoundKey(station.id, r))
    );
    startRound = firstOpen ?? 0;
  }

  return {
    ...state,
    screen: 'play',
    stationIndex: safeIdx,
    roundIndex: startRound,
    roundStep: 0,
    roundCompletedIds: [],
    gentleMissStreak: 0,
    updatedAt: now
  };
}

export function restartFullJourney(now = Date.now()): TrainProgressState {
  return {
    ...createInitialTrainProgress(now),
    screen: 'play'
  };
}

export function canAcceptTrainTap(params: {
  busy: boolean;
  now: number;
  lastTapAt: number;
  cooldownMs?: number;
}): boolean {
  if (params.busy) return false;
  const minGap = params.cooldownMs ?? 120;
  return params.now - params.lastTapAt >= minGap;
}

export function summarizeTrainProgress(state: TrainProgressState): TrainProgressSummary {
  const totalMeaningfulActions = getTotalMeaningfulActions();
  const totalRounds = getTotalRounds();
  const station = getStationByIndex(state.stationIndex);
  const completedStationCount = state.completedStations.filter((id) => Boolean(STATION_MAP[id])).length;
  const hasAnyProgress =
    state.completedRounds.length > 0 ||
    state.completedStations.length > 0 ||
    state.roundStep > 0 ||
    state.stationIndex > 0 ||
    state.roundIndex > 0;

  return {
    completedStationCount,
    totalStations: STATIONS.length,
    completedRoundCount: state.completedRounds.length,
    totalRounds,
    totalActionsCompleted: Math.min(
      totalMeaningfulActions,
      Math.max(state.totalActionsCompleted, countCompletedActionsFromState(state))
    ),
    totalMeaningfulActions,
    hasInProgress: hasAnyProgress && !state.completedOnce,
    completedOnce: state.completedOnce,
    currentStationName: station.name,
    currentStationIndex: state.stationIndex
  };
}

export function isStationUnlocked(state: TrainProgressState, stationIndex: number): boolean {
  if (stationIndex <= 0) return true;
  if (state.completedOnce) return true;
  const prevStation = getStationByIndex(stationIndex - 1);
  return (
    stationIndex <= state.stationIndex ||
    state.completedStations.includes(prevStation.id) ||
    state.completedStations.includes(getStationByIndex(stationIndex).id)
  );
}

export function getStationRoundStatus(
  state: TrainProgressState,
  stationId: StationId,
  roundIndex: number
): boolean {
  return state.completedRounds.includes(makeRoundKey(stationId, roundIndex));
}

export function tokensEqual(a: PatternToken, b: PatternToken): boolean {
  return a.symbol === b.symbol && a.color === b.color;
}
