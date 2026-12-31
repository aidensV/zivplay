/* ZivPlay — Angkasa Zivi: generator tahap deterministik & aturan progres */
import {
  CARE_ORDER,
  CARGO_ORDER,
  CONSTELLATION_POINTS,
  PLANETS,
  PLANET_MAP,
  SPACE_STAGE_ORDER,
  STAGES_PER_PLANET,
  createSeededRng,
  getPlanetByIndex,
  makeSpaceStageKey,
  shuffleSeeded
} from './spaceData';
import type {
  CollectStageData,
  ConstellationStageData,
  CreatureStageData,
  CreatureStep,
  FlyGate,
  FlyHazard,
  FlyStageData,
  LaunchStageData,
  PlacedTreasure,
  PlanetId,
  SavedPlanetSnapshot,
  SpaceProgressState,
  SpaceProgressSummary,
  SpaceStageData,
  SpaceStageMode,
  TreasureId
} from './types';

export const MIN_DECISIONS_PER_STAGE = 5;
export const MAX_DECISIONS_PER_STAGE = 6;
export const MAX_TREASURES_PER_PLANET = 14;

/** Estimasi santai anak 4 tahun tanpa timer: 5.5–7.5 detik per aksi bermakna */
export const SECONDS_PER_ACTION_FAST = 5.5;
export const SECONDS_PER_ACTION_TYPICAL = 6.5;
export const SECONDS_PER_ACTION_SLOW = 7.5;

/** Jumlah aksi bermakna per tahap (5 atau 6) -> total 336 aksi (~36 menit khas) */
export function getSpaceStageTargetActions(planetIndex: number, stageIndex: number): 5 | 6 {
  if (planetIndex <= 1) return stageIndex === 4 ? 6 : 5;
  return (planetIndex + stageIndex) % 2 === 0 ? 6 : 5;
}

function buildLaunchStage(planetIndex: number, count: 5 | 6): LaunchStageData {
  const rng = createSeededRng(2101 + planetIndex * 97);
  // slotCount = count - 1 karena langkah terakhir adalah menekan tombol LUNCUR!
  const slotCount = count - 1;
  const cargoSlots = shuffleSeeded(CARGO_ORDER, rng).slice(0, slotCount);
  const distractors = shuffleSeeded(
    CARGO_ORDER.filter((id) => !cargoSlots.includes(id)),
    rng
  ).slice(0, 2);
  const dockItems = shuffleSeeded([...cargoSlots, ...distractors], rng);
  return {
    mode: 'launch',
    cargoSlots,
    dockItems
  };
}

function buildFlyStage(planetIndex: number, count: 5 | 6): FlyStageData {
  const rng = createSeededRng(3203 + planetIndex * 131);
  const kinds: Array<'ring' | 'star' | 'gem'> = ['ring', 'star', 'gem'];
  const gates: FlyGate[] = [];
  const laneMinX = 18;
  const laneMaxX = 86;

  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    const xPct = Math.round(laneMinX + t * (laneMaxX - laneMinX));
    const wave = Math.sin(t * Math.PI * 1.8 + planetIndex * 0.7) * 24;
    const jitter = (rng() - 0.5) * 10;
    const yPct = Math.max(20, Math.min(80, Math.round(50 + wave + jitter)));
    gates.push({
      gateId: `gate-${planetIndex}-${i}`,
      xPct,
      yPct,
      kind: kinds[(planetIndex + i) % kinds.length]
    });
  }

  const hazardCount = planetIndex < 3 ? 2 : 3;
  const hazards: FlyHazard[] = [];
  for (let h = 0; h < hazardCount; h += 1) {
    const refGate = gates[Math.min(gates.length - 1, h + 1)];
    const yOffset = refGate.yPct > 50 ? -24 : 24;
    hazards.push({
      id: `haz-${planetIndex}-${h}`,
      xPct: Math.max(22, Math.min(80, refGate.xPct + (h % 2 === 0 ? -5 : 5))),
      yPct: Math.max(16, Math.min(84, refGate.yPct + yOffset)),
      radius: 7
    });
  }

  return {
    mode: 'fly',
    gates,
    hazards,
    startPos: { xPct: 10, yPct: 50 }
  };
}

function buildConstellationStage(planetIndex: number, count: 5 | 6): ConstellationStageData {
  const planet = getPlanetByIndex(planetIndex);
  const rawPts = CONSTELLATION_POINTS[planet.constellation];
  const nodeCount = Math.min(rawPts.length, count + 1);
  const stars = rawPts.slice(0, nodeCount).map((pt, idx) => ({
    starId: `star-${planetIndex}-${idx}`,
    order: idx,
    xPct: pt.xPct,
    yPct: pt.yPct
  }));
  return {
    mode: 'constellation',
    shape: planet.constellation,
    shapeName: planet.constellationName,
    stars,
    segmentsRequired: stars.length - 1
  };
}

function buildCreatureStage(planetIndex: number, count: 5 | 6): CreatureStageData {
  const rng = createSeededRng(4409 + planetIndex * 73);
  const planet = getPlanetByIndex(planetIndex);
  const covers: Array<'rock' | 'cloud' | 'crystal' | 'bush'> = ['rock', 'cloud', 'crystal', 'bush'];

  const spots = [
    { id: `spot-${planetIndex}-0`, xPct: 22, yPct: 38, cover: covers[planetIndex % 4] },
    { id: `spot-${planetIndex}-1`, xPct: 50, yPct: 28, cover: covers[(planetIndex + 1) % 4] },
    { id: `spot-${planetIndex}-2`, xPct: 78, yPct: 40, cover: covers[(planetIndex + 2) % 4] },
    { id: `spot-${planetIndex}-3`, xPct: 34, yPct: 68, cover: covers[(planetIndex + 3) % 4] },
    { id: `spot-${planetIndex}-4`, xPct: 68, yPct: 66, cover: covers[(planetIndex + 1) % 4] }
  ];

  // Pola: temukan -> bantu -> temukan -> bantu -> temukan (-> bantu)
  const steps: CreatureStep[] = [];
  let needIdx = 0;
  for (let i = 0; i < count; i += 1) {
    const isFind = i % 2 === 0;
    if (isFind) {
      steps.push({
        stepId: `cr-${planetIndex}-${i}`,
        kind: 'find',
        spotIndex: (i + planetIndex) % spots.length,
        hintLabel: `Cari ${planet.creatureName}!`
      });
    } else {
      const need = planet.careNeeds[needIdx % planet.careNeeds.length];
      needIdx += 1;
      steps.push({
        stepId: `cr-${planetIndex}-${i}`,
        kind: 'care',
        spotIndex: (i - 1 + planetIndex) % spots.length,
        need,
        hintLabel: `Beri hadiah untuk ${planet.creatureName}!`
      });
    }
  }

  const neededSet = new Set(steps.filter((s) => s.need).map((s) => s.need!));
  const extraChoices = shuffleSeeded(
    CARE_ORDER.filter((c) => !neededSet.has(c)),
    rng
  ).slice(0, 2);
  const careChoices = shuffleSeeded([...neededSet, ...extraChoices], rng);

  return {
    mode: 'creature',
    creatureName: planet.creatureName,
    spots,
    careChoices,
    steps
  };
}

function buildCollectStage(planetIndex: number, count: 5 | 6): CollectStageData {
  const planet = getPlanetByIndex(planetIndex);
  return {
    mode: 'collect',
    targetCount: count,
    availableTreasures: [...planet.treasures]
  };
}

const STAGE_CACHE = new Map<string, SpaceStageData>();

export function getSpaceStageMode(stageIndex: number): SpaceStageMode {
  const safe = Math.max(0, Math.min(STAGES_PER_PLANET - 1, Math.floor(stageIndex)));
  return SPACE_STAGE_ORDER[safe];
}

export function getSpaceStageData(planetIndex: number, stageIndex: number): SpaceStageData {
  const pIdx = Math.max(0, Math.min(PLANETS.length - 1, Math.floor(planetIndex)));
  const sIdx = Math.max(0, Math.min(STAGES_PER_PLANET - 1, Math.floor(stageIndex)));
  const key = `${pIdx}:${sIdx}`;
  const cached = STAGE_CACHE.get(key);
  if (cached) return cached;

  const mode = getSpaceStageMode(sIdx);
  const count = getSpaceStageTargetActions(pIdx, sIdx);
  let data: SpaceStageData;

  switch (mode) {
    case 'launch':
      data = buildLaunchStage(pIdx, count);
      break;
    case 'fly':
      data = buildFlyStage(pIdx, count);
      break;
    case 'constellation':
      data = buildConstellationStage(pIdx, count);
      break;
    case 'creature':
      data = buildCreatureStage(pIdx, count);
      break;
    case 'collect':
      data = buildCollectStage(pIdx, count);
      break;
  }

  STAGE_CACHE.set(key, data);
  return data;
}

export function getTotalSpaceStages(): number {
  return PLANETS.length * STAGES_PER_PLANET;
}

export function getTotalSpaceMeaningfulActions(): number {
  let total = 0;
  for (let p = 0; p < PLANETS.length; p += 1) {
    for (let s = 0; s < STAGES_PER_PLANET; s += 1) {
      total += getSpaceStageTargetActions(p, s);
    }
  }
  return total;
}

export interface SpaceDurationEstimate {
  totalPlanets: number;
  totalStages: number;
  totalActions: number;
  minActionsPerStage: number;
  maxActionsPerStage: number;
  stageCounts: Record<SpaceStageMode, number>;
  estimatedMinutesFast: number;
  estimatedMinutesTypical: number;
  estimatedMinutesSlow: number;
}

export function estimateSpacePlayDuration(): SpaceDurationEstimate {
  const stageCounts: Record<SpaceStageMode, number> = {
    launch: 0,
    fly: 0,
    constellation: 0,
    creature: 0,
    collect: 0
  };
  let minActionsPerStage = Infinity;
  let maxActionsPerStage = 0;
  let totalActions = 0;

  for (let p = 0; p < PLANETS.length; p += 1) {
    for (let s = 0; s < STAGES_PER_PLANET; s += 1) {
      const m = getSpaceStageMode(s);
      const count = getSpaceStageTargetActions(p, s);
      stageCounts[m] += 1;
      totalActions += count;
      if (count < minActionsPerStage) minActionsPerStage = count;
      if (count > maxActionsPerStage) maxActionsPerStage = count;
    }
  }

  return {
    totalPlanets: PLANETS.length,
    totalStages: getTotalSpaceStages(),
    totalActions,
    minActionsPerStage,
    maxActionsPerStage,
    stageCounts,
    estimatedMinutesFast: Math.round(((totalActions * SECONDS_PER_ACTION_FAST) / 60) * 10) / 10,
    estimatedMinutesTypical: Math.round(((totalActions * SECONDS_PER_ACTION_TYPICAL) / 60) * 10) / 10,
    estimatedMinutesSlow: Math.round(((totalActions * SECONDS_PER_ACTION_SLOW) / 60) * 10) / 10
  };
}

export function createInitialSpaceProgress(now = Date.now()): SpaceProgressState {
  const firstPlanet = getPlanetByIndex(0);
  return {
    version: 1,
    screen: 'intro',
    planetIndex: 0,
    stageIndex: 0,
    stageStep: 0,
    stageCompletedIds: [],
    rocketPos: { xPct: 10, yPct: 50 },
    draftTreasures: [],
    selectedTreasure: firstPlanet.treasures[0] ?? null,
    completedPlanets: [],
    completedStages: [],
    helpedCreatures: [],
    savedPlanets: {},
    totalActionsCompleted: 0,
    gentleMissStreak: 0,
    completedOnce: false,
    playthroughCount: 0,
    updatedAt: now
  };
}

function addUniqueId<T extends string>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? [...list] : [...list, value];
}

export function clampOrbitPoint(xPct: number, yPct: number): { xPct: number; yPct: number } {
  const dx = xPct - 50;
  const dy = yPct - 50;
  const dist = Math.hypot(dx, dy);
  const maxR = 40;
  if (dist <= maxR) {
    return {
      xPct: Math.max(10, Math.min(90, Math.round(xPct * 10) / 10)),
      yPct: Math.max(12, Math.min(88, Math.round(yPct * 10) / 10))
    };
  }
  const ratio = maxR / (dist || 1);
  return {
    xPct: Math.round((50 + dx * ratio) * 10) / 10,
    yPct: Math.round((50 + dy * ratio) * 10) / 10
  };
}

export function clampRocketPos(xPct: number, yPct: number): { xPct: number; yPct: number } {
  return {
    xPct: Math.max(8, Math.min(92, Math.round(xPct * 10) / 10)),
    yPct: Math.max(12, Math.min(88, Math.round(yPct * 10) / 10))
  };
}

export function hitTestFlyGate(
  rocketPos: { xPct: number; yPct: number },
  gate: FlyGate,
  radius = 12
): boolean {
  return Math.hypot(rocketPos.xPct - gate.xPct, rocketPos.yPct - gate.yPct) <= radius;
}

export function canAcceptSpaceTap(params: {
  busy: boolean;
  now: number;
  lastTapAt: number;
  cooldownMs?: number;
}): boolean {
  if (params.busy) return false;
  return params.now - params.lastTapAt >= (params.cooldownMs ?? 120);
}

export function isPlanetUnlocked(state: SpaceProgressState, planetIndex: number): boolean {
  if (planetIndex <= 0) return true;
  if (state.completedOnce) return true;
  if (planetIndex <= state.planetIndex) return true;
  const prev = getPlanetByIndex(planetIndex - 1);
  return state.completedPlanets.includes(prev.id);
}

export function startPlanetPlay(
  state: SpaceProgressState,
  planetIndex: number,
  now = Date.now(),
  forceRestart = false
): SpaceProgressState {
  const safeIndex = Math.max(0, Math.min(PLANETS.length - 1, Math.floor(planetIndex)));
  const planet = getPlanetByIndex(safeIndex);
  const resumeSame =
    !forceRestart &&
    state.planetIndex === safeIndex &&
    !state.completedPlanets.includes(planet.id) &&
    (state.stageIndex > 0 || state.stageStep > 0 || state.draftTreasures.length > 0);

  if (resumeSame) {
    return {
      ...state,
      screen: 'play',
      selectedTreasure: state.selectedTreasure ?? planet.treasures[0] ?? null,
      gentleMissStreak: 0,
      updatedAt: now
    };
  }

  return {
    ...state,
    screen: 'play',
    planetIndex: safeIndex,
    stageIndex: 0,
    stageStep: 0,
    stageCompletedIds: [],
    rocketPos: { xPct: 10, yPct: 50 },
    draftTreasures: [],
    selectedTreasure: planet.treasures[0] ?? null,
    gentleMissStreak: 0,
    updatedAt: now
  };
}

export function recordSpaceGentleMiss(
  state: SpaceProgressState,
  now = Date.now()
): SpaceProgressState {
  return {
    ...state,
    gentleMissStreak: Math.min(20, state.gentleMissStreak + 1),
    updatedAt: now
  };
}

export function moveRocketOnly(
  state: SpaceProgressState,
  xPct: number,
  yPct: number,
  now = Date.now()
): SpaceProgressState {
  // Gerakan roket tidak menambah totalActionsCompleted (hindari inflasi titik gerak!)
  return {
    ...state,
    rocketPos: clampRocketPos(xPct, yPct),
    updatedAt: now
  };
}

export interface SpaceStepResult {
  next: SpaceProgressState;
  accepted: boolean;
  stageCompleted: boolean;
}

export function recordSpaceStageStep(
  state: SpaceProgressState,
  stepId: string,
  now = Date.now()
): SpaceStepResult {
  if (state.stageCompletedIds.includes(stepId)) {
    return { next: state, accepted: false, stageCompleted: false };
  }

  const planet = getPlanetByIndex(state.planetIndex);
  const mode = getSpaceStageMode(state.stageIndex);
  const target = getSpaceStageTargetActions(state.planetIndex, state.stageIndex);
  const nextIds = [...state.stageCompletedIds, stepId];
  const nextStep = Math.min(target, nextIds.length);
  const totalActionsCompleted = Math.min(
    getTotalSpaceMeaningfulActions(),
    state.totalActionsCompleted + 1
  );

  if (nextStep < target) {
    return {
      next: {
        ...state,
        stageStep: nextStep,
        stageCompletedIds: nextIds,
        totalActionsCompleted,
        gentleMissStreak: 0,
        updatedAt: now
      },
      accepted: true,
      stageCompleted: false
    };
  }

  const stageKey = makeSpaceStageKey(planet.id, state.stageIndex);
  const completedStages = addUniqueId(state.completedStages, stageKey);
  const helpedCreatures =
    mode === 'creature' ? addUniqueId(state.helpedCreatures, planet.id) : state.helpedCreatures;

  const nextStageIndex = Math.min(STAGES_PER_PLANET - 1, state.stageIndex + 1);
  return {
    next: {
      ...state,
      stageIndex: nextStageIndex,
      stageStep: 0,
      stageCompletedIds: [],
      rocketPos: { xPct: 10, yPct: 50 },
      completedStages,
      helpedCreatures,
      totalActionsCompleted,
      gentleMissStreak: 0,
      updatedAt: now
    },
    accepted: true,
    stageCompleted: true
  };
}

export function addDraftTreasure(
  state: SpaceProgressState,
  treasure: TreasureId,
  xPct: number,
  yPct: number,
  now = Date.now()
): SpaceProgressState {
  if (state.draftTreasures.length >= MAX_TREASURES_PER_PLANET) return state;
  const pt = clampOrbitPoint(xPct, yPct);
  const idx = state.draftTreasures.length;
  const item: PlacedTreasure = {
    id: `tr-${state.planetIndex}-${now}-${idx}`,
    treasure,
    xPct: pt.xPct,
    yPct: pt.yPct,
    scale: 0.94 + ((idx * 17) % 18) / 100,
    rotation: ((idx * 23) % 30) - 15
  };
  const draftTreasures = [...state.draftTreasures, item];
  const target = getSpaceStageTargetActions(state.planetIndex, 4);
  const nextStep = Math.min(target, draftTreasures.length);
  const totalActionsCompleted = Math.min(
    getTotalSpaceMeaningfulActions(),
    state.totalActionsCompleted + (draftTreasures.length <= target ? 1 : 0)
  );
  return {
    ...state,
    draftTreasures,
    selectedTreasure: treasure,
    stageStep: nextStep,
    totalActionsCompleted,
    gentleMissStreak: 0,
    updatedAt: now
  };
}

export function undoDraftTreasure(
  state: SpaceProgressState,
  now = Date.now()
): SpaceProgressState {
  if (state.draftTreasures.length === 0) return state;
  const prevLen = state.draftTreasures.length;
  const draftTreasures = state.draftTreasures.slice(0, -1);
  const target = getSpaceStageTargetActions(state.planetIndex, 4);
  const nextStep = Math.min(target, draftTreasures.length);
  const totalActionsCompleted =
    prevLen <= target ? Math.max(0, state.totalActionsCompleted - 1) : state.totalActionsCompleted;
  return {
    ...state,
    draftTreasures,
    stageStep: nextStep,
    totalActionsCompleted,
    updatedAt: now
  };
}

export function finalizePlanetCollection(
  state: SpaceProgressState,
  now = Date.now()
): { next: SpaceProgressState; planetCompleted: boolean } {
  const planet = getPlanetByIndex(state.planetIndex);
  const target = getSpaceStageTargetActions(state.planetIndex, 4);
  if (state.draftTreasures.length < target) {
    return { next: state, planetCompleted: false };
  }

  const stageKey = makeSpaceStageKey(planet.id, 4);
  const completedStages = addUniqueId(state.completedStages, stageKey);
  const completedPlanets = addUniqueId(state.completedPlanets, planet.id);
  const helpedCreatures = addUniqueId(state.helpedCreatures, planet.id);
  const prevSaved = state.savedPlanets[planet.id];
  const snapshot: SavedPlanetSnapshot = {
    planetId: planet.id,
    treasures: [...state.draftTreasures],
    creatureHelped: true,
    constellationLit: true,
    visitedAt: now,
    visitCount: (prevSaved?.visitCount ?? 0) + 1
  };
  const savedPlanets: Partial<Record<PlanetId, SavedPlanetSnapshot>> = {
    ...state.savedPlanets,
    [planet.id]: snapshot
  };
  const allDone = completedPlanets.length >= PLANETS.length;

  return {
    next: {
      ...state,
      screen: 'planet-complete',
      completedStages,
      completedPlanets,
      helpedCreatures,
      savedPlanets,
      completedOnce: state.completedOnce || allDone,
      playthroughCount:
        allDone && !state.completedPlanets.includes(planet.id)
          ? state.playthroughCount + 1
          : state.playthroughCount,
      updatedAt: now
    },
    planetCompleted: true
  };
}

export function advanceAfterPlanetComplete(
  state: SpaceProgressState,
  now = Date.now()
): SpaceProgressState {
  if (state.completedPlanets.length >= PLANETS.length && state.planetIndex >= PLANETS.length - 1) {
    return {
      ...state,
      screen: 'complete',
      completedOnce: true,
      updatedAt: now
    };
  }
  const nextIndex = Math.min(PLANETS.length - 1, state.planetIndex + 1);
  return startPlanetPlay(
    {
      ...state,
      draftTreasures: []
    },
    nextIndex,
    now,
    true
  );
}

export function restartSpaceJourney(
  now = Date.now(),
  keepSavedPlanets: Partial<Record<PlanetId, SavedPlanetSnapshot>> = {}
): SpaceProgressState {
  const fresh = createInitialSpaceProgress(now);
  return {
    ...fresh,
    screen: 'play',
    savedPlanets: { ...keepSavedPlanets },
    completedOnce: Object.keys(keepSavedPlanets).length >= PLANETS.length,
    updatedAt: now
  };
}

export function summarizeSpaceProgress(state: SpaceProgressState): SpaceProgressSummary {
  const planet = getPlanetByIndex(state.planetIndex);
  return {
    completedPlanetCount: state.completedPlanets.length,
    totalPlanets: PLANETS.length,
    completedStageCount: state.completedStages.length,
    totalStages: getTotalSpaceStages(),
    collectedCount: Object.keys(state.savedPlanets).length,
    helpedCreatureCount: state.helpedCreatures.length,
    totalActionsCompleted: state.totalActionsCompleted,
    totalMeaningfulActions: getTotalSpaceMeaningfulActions(),
    hasInProgress:
      state.completedPlanets.length > 0 ||
      state.stageIndex > 0 ||
      state.stageStep > 0 ||
      state.draftTreasures.length > 0,
    completedOnce: state.completedOnce,
    currentPlanetName: PLANET_MAP[planet.id].name,
    currentPlanetIndex: state.planetIndex
  };
}
