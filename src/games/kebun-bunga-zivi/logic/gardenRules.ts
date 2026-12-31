/* ZivPlay — Kebun Bunga Zivi: generator tahap deterministik & aturan progres */
import {
  BED_STYLE_ORDER,
  CHARM_ORDER,
  FLOWERS,
  FLOWER_MAP,
  FLOWER_ORDER,
  PLOT_DECO_LABELS,
  RIBBON_COLOR_ORDER,
  STAGES_PER_CHAPTER,
  WRAP_COLOR_ORDER,
  createSeededRng,
  getFlowerByIndex,
  makeGardenStageKey
} from './gardenData';
import type {
  BedStyleId,
  BouquetCharmId,
  BouquetStageData,
  DesignStageData,
  FlowerId,
  GardenProgressState,
  GardenProgressSummary,
  GardenStageData,
  GardenStageMode,
  PlacedBouquetItem,
  PlantStageData,
  PlotDecoKind,
  PollinateStageData,
  RibbonColorId,
  SavedBouquetSnapshot,
  WaterStageData,
  WrapColorId
} from './types';

export const MIN_GARDEN_ACTIONS_PER_STAGE = 5;
export const MAX_GARDEN_ACTIONS_PER_STAGE = 6;
export const MAX_BOUQUET_ITEMS = 14;

/** Estimasi realistis anak 4 tahun bermain santai tanpa timer */
export const SECONDS_PER_ACTION_FAST = 5.5;
export const SECONDS_PER_ACTION_TYPICAL = 6.5;
export const SECONDS_PER_ACTION_SLOW = 7.2;

/** 6 babak x 28 + 6 babak x 27 = 330 aksi bermakna */
export function getGardenStageTargetActions(chapterIndex: number, stageIndex: number): 5 | 6 {
  return (chapterIndex + stageIndex) % 2 === 0 ? 6 : 5;
}

function buildDesignStage(chapterIndex: number, count: 5 | 6): DesignStageData {
  const kinds: PlotDecoKind[] = ['soil', 'soil', 'soil', 'stone-path', 'mushroom', 'lantern'];
  const altKinds: PlotDecoKind[] = ['soil', 'fence', 'soil', 'birdhouse', 'soil', 'stone-path'];
  const source = chapterIndex % 2 === 0 ? kinds : altKinds;
  const slots = Array.from({ length: count }, (_, idx) => ({
    slotId: `des-${chapterIndex}-${idx}`,
    kind: source[idx],
    label: PLOT_DECO_LABELS[source[idx]],
    row: Math.floor(idx / 3),
    col: idx % 3
  }));
  return { mode: 'design', slots, bedStyles: [...BED_STYLE_ORDER] };
}

function buildPlantStage(chapterIndex: number, count: 5 | 6): PlantStageData {
  const primary = getFlowerByIndex(chapterIndex);
  const friend = getFlowerByIndex((chapterIndex + 1) % FLOWERS.length);
  const plots = Array.from({ length: count }, (_, idx) => {
    const f = idx % 3 === 2 ? friend : primary;
    return {
      slotId: `plt-${chapterIndex}-${idx}`,
      flower: f.id,
      label: `Tanam ${f.shortName}`
    };
  });
  return { mode: 'plant', plots };
}

function buildWaterStage(chapterIndex: number, count: 5 | 6): WaterStageData {
  const primary = getFlowerByIndex(chapterIndex);
  const friend = getFlowerByIndex((chapterIndex + 2) % FLOWERS.length);
  const plots = Array.from({ length: count }, (_, idx) => {
    const f = idx % 2 === 1 && idx > 2 ? friend : primary;
    return {
      slotId: `wat-${chapterIndex}-${idx}`,
      flower: f.id,
      label: `Siram ${f.shortName}`
    };
  });
  return { mode: 'water', plots };
}

function buildPollinateStage(chapterIndex: number, count: 5 | 6): PollinateStageData {
  const rng = createSeededRng(4109 + chapterIndex * 73);
  const bfColors = ['#FFB833', '#66C7F4', '#FF8AB8', '#B894FF', '#7BE1B8', '#FFE05C'];
  const primary = getFlowerByIndex(chapterIndex);
  const pool = [
    primary.id,
    getFlowerByIndex((chapterIndex + 1) % FLOWERS.length).id,
    getFlowerByIndex((chapterIndex + 3) % FLOWERS.length).id,
    getFlowerByIndex((chapterIndex + 5) % FLOWERS.length).id,
    primary.id,
    getFlowerByIndex((chapterIndex + 7) % FLOWERS.length).id
  ];

  const flights = Array.from({ length: count }, (_, idx) => {
    const fromSlot = idx % 6;
    const toSlot = (idx + 1 + Math.floor(rng() * 2)) % 6;
    return {
      flightId: `pol-${chapterIndex}-${idx}`,
      fromSlot,
      toSlot: toSlot === fromSlot ? (fromSlot + 1) % 6 : toSlot,
      butterflyColor: bfColors[(idx + chapterIndex) % bfColors.length],
      label: `Kupu ke Bunga ${(toSlot === fromSlot ? (fromSlot + 1) % 6 : toSlot) + 1}`
    };
  });

  return { mode: 'pollinate', flowers: pool, flights };
}

function buildBouquetStage(chapterIndex: number, count: 5 | 6): BouquetStageData {
  const unlockedMax = Math.min(FLOWERS.length, Math.max(4, chapterIndex + 3));
  const availableFlowers = FLOWER_ORDER.slice(0, unlockedMax);
  // Pastikan bunga babak saat ini selalu ada di awal
  const currentId = getFlowerByIndex(chapterIndex).id;
  const sortedFlowers = [currentId, ...availableFlowers.filter((id) => id !== currentId)];

  return {
    mode: 'bouquet',
    minItems: count,
    maxItems: MAX_BOUQUET_ITEMS,
    availableFlowers: sortedFlowers,
    availableCharms: [...CHARM_ORDER],
    wraps: [...WRAP_COLOR_ORDER],
    ribbons: [...RIBBON_COLOR_ORDER]
  };
}

const STAGE_CACHE = new Map<string, GardenStageData>();

export function getGardenStageMode(_chapterIndex: number, stageIndex: number): GardenStageMode {
  const safe = Math.max(0, Math.min(STAGES_PER_CHAPTER - 1, Math.floor(stageIndex)));
  return (['design', 'plant', 'water', 'pollinate', 'bouquet'] as const)[safe];
}

export function getGardenStageData(chapterIndex: number, stageIndex: number): GardenStageData {
  const cIdx = Math.max(0, Math.min(FLOWERS.length - 1, Math.floor(chapterIndex)));
  const sIdx = Math.max(0, Math.min(STAGES_PER_CHAPTER - 1, Math.floor(stageIndex)));
  const key = `${cIdx}:${sIdx}`;
  const cached = STAGE_CACHE.get(key);
  if (cached) return cached;

  const mode = getGardenStageMode(cIdx, sIdx);
  const count = getGardenStageTargetActions(cIdx, sIdx);
  let data: GardenStageData;
  switch (mode) {
    case 'design':
      data = buildDesignStage(cIdx, count);
      break;
    case 'plant':
      data = buildPlantStage(cIdx, count);
      break;
    case 'water':
      data = buildWaterStage(cIdx, count);
      break;
    case 'pollinate':
      data = buildPollinateStage(cIdx, count);
      break;
    case 'bouquet':
      data = buildBouquetStage(cIdx, count);
      break;
  }
  STAGE_CACHE.set(key, data);
  return data;
}

export function getTotalGardenStages(): number {
  return FLOWERS.length * STAGES_PER_CHAPTER;
}

export function getTotalGardenMeaningfulActions(): number {
  let total = 0;
  for (let c = 0; c < FLOWERS.length; c += 1) {
    for (let s = 0; s < STAGES_PER_CHAPTER; s += 1) {
      total += getGardenStageTargetActions(c, s);
    }
  }
  return total;
}

export interface GardenDurationEstimate {
  totalChapters: number;
  totalStages: number;
  totalActions: number;
  minActionsPerStage: number;
  maxActionsPerStage: number;
  stageCounts: Record<GardenStageMode, number>;
  estimatedMinutesFast: number;
  estimatedMinutesTypical: number;
  estimatedMinutesSlow: number;
}

export function estimateGardenPlayDuration(): GardenDurationEstimate {
  const stageCounts: Record<GardenStageMode, number> = {
    design: 0,
    plant: 0,
    water: 0,
    pollinate: 0,
    bouquet: 0
  };
  let minActionsPerStage = Infinity;
  let maxActionsPerStage = 0;
  let totalActions = 0;

  for (let c = 0; c < FLOWERS.length; c += 1) {
    for (let s = 0; s < STAGES_PER_CHAPTER; s += 1) {
      const m = getGardenStageMode(c, s);
      const n = getGardenStageTargetActions(c, s);
      stageCounts[m] += 1;
      totalActions += n;
      if (n < minActionsPerStage) minActionsPerStage = n;
      if (n > maxActionsPerStage) maxActionsPerStage = n;
    }
  }

  return {
    totalChapters: FLOWERS.length,
    totalStages: getTotalGardenStages(),
    totalActions,
    minActionsPerStage,
    maxActionsPerStage,
    stageCounts,
    estimatedMinutesFast: Math.round(((totalActions * SECONDS_PER_ACTION_FAST) / 60) * 10) / 10,
    estimatedMinutesTypical: Math.round(((totalActions * SECONDS_PER_ACTION_TYPICAL) / 60) * 10) / 10,
    estimatedMinutesSlow: Math.round(((totalActions * SECONDS_PER_ACTION_SLOW) / 60) * 10) / 10
  };
}

export function createInitialGardenProgress(now = Date.now()): GardenProgressState {
  const first = getFlowerByIndex(0);
  return {
    version: 1,
    screen: 'intro',
    chapterIndex: 0,
    stageIndex: 0,
    stageStep: 0,
    stageCompletedIds: [],
    selectedBedStyle: 'terracotta',
    selectedBouquetPick: { kind: 'flower', itemId: first.id },
    draftWrapColor: first.defaultWrap,
    draftRibbonColor: first.defaultRibbon,
    draftBouquetItems: [],
    completedChapters: [],
    completedStages: [],
    savedBouquets: {},
    totalActionsCompleted: 0,
    gentleMissStreak: 0,
    completedOnce: false,
    playthroughCount: 0,
    updatedAt: now
  };
}

function addUnique<T extends string>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? [...list] : [...list, value];
}

export function clampBouquetPoint(xPct: number, yPct: number): { xPct: number; yPct: number } {
  return {
    xPct: Math.round(Math.max(18, Math.min(82, xPct)) * 10) / 10,
    yPct: Math.round(Math.max(14, Math.min(62, yPct)) * 10) / 10
  };
}

export function countCompletedGardenActions(state: GardenProgressState): number {
  let sum = 0;
  const doneSet = new Set(state.completedStages);
  for (let c = 0; c < FLOWERS.length; c += 1) {
    const fId = FLOWERS[c].id;
    for (let s = 0; s < STAGES_PER_CHAPTER; s += 1) {
      if (doneSet.has(makeGardenStageKey(fId, s))) {
        sum += getGardenStageTargetActions(c, s);
      } else if (c === state.chapterIndex && s === state.stageIndex && state.screen === 'play') {
        const cap = getGardenStageTargetActions(c, s);
        const mode = getGardenStageMode(c, s);
        const raw = mode === 'bouquet' ? Math.max(state.stageStep, state.draftBouquetItems.length) : state.stageStep;
        sum += Math.min(cap, Math.max(0, raw));
      }
    }
  }
  return sum;
}

export interface GardenStepResult {
  next: GardenProgressState;
  stageCompleted: boolean;
  chapterCompleted: boolean;
  journeyCompleted: boolean;
}

export function recordGardenStageStep(
  state: GardenProgressState,
  stepId: string,
  now = Date.now()
): GardenStepResult {
  const flower = getFlowerByIndex(state.chapterIndex);
  const target = getGardenStageTargetActions(state.chapterIndex, state.stageIndex);
  const updatedIds = addUnique(state.stageCompletedIds, stepId);
  const isNew = updatedIds.length > state.stageCompletedIds.length;
  const nextStep = Math.min(target, isNew ? state.stageStep + 1 : state.stageStep);

  const baseNext: GardenProgressState = {
    ...state,
    stageStep: nextStep,
    stageCompletedIds: updatedIds,
    gentleMissStreak: 0,
    updatedAt: now
  };

  if (nextStep < target) {
    return {
      next: {
        ...baseNext,
        totalActionsCompleted: Math.max(
          state.totalActionsCompleted,
          countCompletedGardenActions(baseNext)
        )
      },
      stageCompleted: false,
      chapterCompleted: false,
      journeyCompleted: false
    };
  }

  const stageKey = makeGardenStageKey(flower.id, state.stageIndex);
  const completedStages = addUnique(state.completedStages, stageKey);
  const isLast = state.stageIndex >= STAGES_PER_CHAPTER - 1;

  if (!isLast) {
    const afterStage: GardenProgressState = {
      ...baseNext,
      stageIndex: state.stageIndex + 1,
      stageStep: 0,
      stageCompletedIds: [],
      selectedBouquetPick:
        state.stageIndex + 1 === 4 ? { kind: 'flower', itemId: flower.id } : state.selectedBouquetPick,
      completedStages,
      updatedAt: now
    };
    return {
      next: {
        ...afterStage,
        totalActionsCompleted: Math.max(
          state.totalActionsCompleted,
          countCompletedGardenActions(afterStage)
        )
      },
      stageCompleted: true,
      chapterCompleted: false,
      journeyCompleted: false
    };
  }

  return finalizeBouquetChapter(state, now);
}

export function addDraftBouquetItem(
  state: GardenProgressState,
  kind: 'flower' | 'charm',
  itemId: FlowerId | BouquetCharmId,
  xPct: number,
  yPct: number,
  now = Date.now()
): GardenProgressState {
  if (state.draftBouquetItems.length >= MAX_BOUQUET_ITEMS) {
    return { ...state, updatedAt: now };
  }
  const safe = clampBouquetPoint(xPct, yPct);
  const idx = state.draftBouquetItems.length;
  const rotation = (((idx * 31 + Math.round(safe.xPct * 2)) % 36) - 18) * 1.1;
  const scale = 0.92 + ((idx * 5) % 5) * 0.05;

  const item: PlacedBouquetItem = {
    id: `bq-${now}-${idx}`,
    kind,
    itemId,
    xPct: safe.xPct,
    yPct: safe.yPct,
    scale: Math.round(scale * 100) / 100,
    rotation: Math.round(rotation * 10) / 10
  };
  const draftBouquetItems = [...state.draftBouquetItems, item];
  const target = getGardenStageTargetActions(state.chapterIndex, state.stageIndex);

  const nextBase: GardenProgressState = {
    ...state,
    draftBouquetItems,
    selectedBouquetPick: { kind, itemId },
    stageStep: Math.min(target, draftBouquetItems.length),
    gentleMissStreak: 0,
    updatedAt: now
  };
  return {
    ...nextBase,
    totalActionsCompleted: Math.max(
      state.totalActionsCompleted,
      countCompletedGardenActions(nextBase)
    )
  };
}

export function undoDraftBouquetItem(
  state: GardenProgressState,
  now = Date.now()
): GardenProgressState {
  if (state.draftBouquetItems.length === 0) return state;
  const draftBouquetItems = state.draftBouquetItems.slice(0, -1);
  const target = getGardenStageTargetActions(state.chapterIndex, state.stageIndex);
  return {
    ...state,
    draftBouquetItems,
    stageStep: Math.min(target, draftBouquetItems.length),
    updatedAt: now
  };
}

export function finalizeBouquetChapter(
  state: GardenProgressState,
  now = Date.now()
): GardenStepResult {
  const flower = getFlowerByIndex(state.chapterIndex);
  const target = getGardenStageTargetActions(state.chapterIndex, state.stageIndex);
  const stageKey = makeGardenStageKey(flower.id, state.stageIndex);
  const completedStages = addUnique(state.completedStages, stageKey);
  const completedChapters = addUnique(state.completedChapters, flower.id);

  const prev = state.savedBouquets[flower.id];
  const snap: SavedBouquetSnapshot = {
    chapterId: flower.id,
    wrapColor: state.draftWrapColor,
    ribbonColor: state.draftRibbonColor,
    items: state.draftBouquetItems.map((it) => ({ ...it })),
    completedAt: now,
    makeCount: (prev?.makeCount ?? 0) + 1
  };

  const allDone = completedChapters.length >= FLOWERS.length;
  const isFinal = state.chapterIndex >= FLOWERS.length - 1;
  const journeyCompleted = isFinal && allDone && !state.completedOnce;

  const afterChapter: GardenProgressState = {
    ...state,
    screen: 'chapter-complete',
    stageStep: target,
    completedStages,
    completedChapters,
    savedBouquets: {
      ...state.savedBouquets,
      [flower.id]: snap
    },
    gentleMissStreak: 0,
    completedOnce: state.completedOnce || (isFinal && allDone),
    playthroughCount: isFinal && allDone ? state.playthroughCount + 1 : state.playthroughCount,
    updatedAt: now
  };

  return {
    next: {
      ...afterChapter,
      totalActionsCompleted: Math.max(
        state.totalActionsCompleted,
        countCompletedGardenActions(afterChapter)
      )
    },
    stageCompleted: true,
    chapterCompleted: true,
    journeyCompleted
  };
}

export function recordGardenGentleMiss(
  state: GardenProgressState,
  now = Date.now()
): GardenProgressState {
  return {
    ...state,
    gentleMissStreak: state.gentleMissStreak + 1,
    updatedAt: now
  };
}

export function advanceAfterChapterComplete(
  state: GardenProgressState,
  now = Date.now()
): GardenProgressState {
  if (state.chapterIndex >= FLOWERS.length - 1) {
    return {
      ...state,
      screen: 'complete',
      completedOnce: true,
      updatedAt: now
    };
  }
  const nextIndex = state.chapterIndex + 1;
  const nextFlower = getFlowerByIndex(nextIndex);
  return {
    ...state,
    screen: 'play',
    chapterIndex: nextIndex,
    stageIndex: 0,
    stageStep: 0,
    stageCompletedIds: [],
    selectedBouquetPick: { kind: 'flower', itemId: nextFlower.id },
    draftWrapColor: nextFlower.defaultWrap,
    draftRibbonColor: nextFlower.defaultRibbon,
    draftBouquetItems: [],
    gentleMissStreak: 0,
    updatedAt: now
  };
}

export function startChapterPlay(
  state: GardenProgressState,
  chapterIndex: number,
  now = Date.now(),
  forceRestart = false
): GardenProgressState {
  const safeIdx = Math.max(0, Math.min(FLOWERS.length - 1, Math.floor(chapterIndex)));
  const f = getFlowerByIndex(safeIdx);
  const done = state.completedChapters.includes(f.id);
  const target = getGardenStageTargetActions(safeIdx, state.stageIndex);

  const sameInProgress =
    !forceRestart &&
    state.chapterIndex === safeIdx &&
    !done &&
    (state.stageStep < target || getGardenStageMode(safeIdx, state.stageIndex) === 'bouquet');

  if (sameInProgress) {
    return {
      ...state,
      screen: 'play',
      selectedBouquetPick: state.selectedBouquetPick ?? { kind: 'flower', itemId: f.id },
      gentleMissStreak: 0,
      updatedAt: now
    };
  }

  let startStage = 0;
  if (!done && !forceRestart) {
    const firstOpen = Array.from({ length: STAGES_PER_CHAPTER }, (_, s) => s).find(
      (s) => !state.completedStages.includes(makeGardenStageKey(f.id, s))
    );
    startStage = firstOpen ?? 0;
  }

  return {
    ...state,
    screen: 'play',
    chapterIndex: safeIdx,
    stageIndex: startStage,
    stageStep: 0,
    stageCompletedIds: [],
    selectedBouquetPick: { kind: 'flower', itemId: f.id },
    draftWrapColor: f.defaultWrap,
    draftRibbonColor: f.defaultRibbon,
    draftBouquetItems: [],
    gentleMissStreak: 0,
    updatedAt: now
  };
}

export function restartGardenJourney(
  now = Date.now(),
  preserveBouquets?: Partial<Record<FlowerId, SavedBouquetSnapshot>>
): GardenProgressState {
  return {
    ...createInitialGardenProgress(now),
    screen: 'play',
    savedBouquets: preserveBouquets ? { ...preserveBouquets } : {}
  };
}

export function canAcceptGardenTap(params: {
  busy: boolean;
  now: number;
  lastTapAt: number;
  cooldownMs?: number;
}): boolean {
  if (params.busy) return false;
  return params.now - params.lastTapAt >= (params.cooldownMs ?? 120);
}

export function isChapterUnlocked(state: GardenProgressState, chapterIndex: number): boolean {
  if (chapterIndex <= 0) return true;
  if (state.completedOnce) return true;
  const prev = getFlowerByIndex(chapterIndex - 1);
  return (
    chapterIndex <= state.chapterIndex ||
    state.completedChapters.includes(prev.id) ||
    state.completedChapters.includes(getFlowerByIndex(chapterIndex).id)
  );
}

export function setGardenBedStyle(state: GardenProgressState, style: BedStyleId, now = Date.now()): GardenProgressState {
  return { ...state, selectedBedStyle: style, updatedAt: now };
}

export function setBouquetWrap(state: GardenProgressState, wrap: WrapColorId, now = Date.now()): GardenProgressState {
  return { ...state, draftWrapColor: wrap, updatedAt: now };
}

export function setBouquetRibbon(state: GardenProgressState, ribbon: RibbonColorId, now = Date.now()): GardenProgressState {
  return { ...state, draftRibbonColor: ribbon, updatedAt: now };
}

export function summarizeGardenProgress(state: GardenProgressState): GardenProgressSummary {
  const totalMeaningfulActions = getTotalGardenMeaningfulActions();
  const totalStages = getTotalGardenStages();
  const f = getFlowerByIndex(state.chapterIndex);
  const completedChapterCount = state.completedChapters.filter((id) => Boolean(FLOWER_MAP[id])).length;
  const savedBouquetCount = Object.keys(state.savedBouquets).filter((id) =>
    Boolean(FLOWER_MAP[id as FlowerId])
  ).length;

  const hasAny =
    state.completedStages.length > 0 ||
    state.completedChapters.length > 0 ||
    state.stageStep > 0 ||
    state.draftBouquetItems.length > 0 ||
    state.chapterIndex > 0 ||
    state.stageIndex > 0;

  return {
    completedChapterCount,
    totalChapters: FLOWERS.length,
    completedStageCount: state.completedStages.length,
    totalStages,
    savedBouquetCount,
    totalActionsCompleted: Math.min(
      totalMeaningfulActions,
      Math.max(state.totalActionsCompleted, countCompletedGardenActions(state))
    ),
    totalMeaningfulActions,
    hasInProgress: hasAny && !state.completedOnce,
    completedOnce: state.completedOnce,
    currentChapterName: f.name,
    currentChapterIndex: state.chapterIndex
  };
}
