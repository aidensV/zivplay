/* ZivPlay — Bengkel Zivi: generator tahap deterministik & aturan progres */
import {
  ALL_PART_KINDS,
  PAINT_COLORS,
  PAINT_COLOR_ORDER,
  PART_LABELS,
  STAGES_PER_VEHICLE,
  STICKER_ORDER,
  TUNE_ACTION_LABELS,
  VEHICLES,
  VEHICLE_MAP,
  WHEEL_STYLE_ORDER,
  createSeededRng,
  getVehicleByIndex,
  makeWorkshopStageKey,
  shuffleSeeded
} from './workshopData';
import type {
  AssembleSlotSpec,
  AssembleStageData,
  DirtSpotSpec,
  PaintColorId,
  PaintStageData,
  PartKind,
  PlacedSticker,
  SavedVehicleSnapshot,
  StickerId,
  TuneActionKind,
  TuneStageData,
  VehicleId,
  WashStageData,
  WheelsStageData,
  WorkshopProgressState,
  WorkshopProgressSummary,
  WorkshopStageData,
  WorkshopStageMode
} from './types';

export const MIN_ACTIONS_PER_STAGE = 5;
export const MAX_ACTIONS_PER_STAGE = 6;
export const MAX_STICKERS_PER_VEHICLE = 14;

/** Estimasi realistis anak 4 tahun bermain santai tanpa timer */
export const SECONDS_PER_ACTION_FAST = 5.5;
export const SECONDS_PER_ACTION_TYPICAL = 6.5;
export const SECONDS_PER_ACTION_SLOW = 7.2;

/** 6 kendaraan x 28 + 6 kendaraan x 27 = 330 aksi bermakna */
export function getWorkshopStageTargetActions(vehicleIndex: number, stageIndex: number): 5 | 6 {
  return (vehicleIndex + stageIndex) % 2 === 0 ? 6 : 5;
}

const SLOT_COORDS: Record<PartKind, { xPct: number; yPct: number }> = {
  body: { xPct: 24, yPct: 58 },
  cabin: { xPct: 50, yPct: 30 },
  window: { xPct: 60, yPct: 33 },
  hood: { xPct: 78, yPct: 48 },
  bumper: { xPct: 86, yPct: 70 },
  headlight: { xPct: 86, yPct: 48 },
  'roof-gear': { xPct: 39, yPct: 16 },
  exhaust: { xPct: 14, yPct: 68 },
  'rear-box': { xPct: 24, yPct: 40 },
  door: { xPct: 48, yPct: 58 },
  wing: { xPct: 16, yPct: 28 },
  beacon: { xPct: 54, yPct: 15 }
};

function buildAssembleStage(vehicleIndex: number, count: 5 | 6): AssembleStageData {
  const rng = createSeededRng(2111 + vehicleIndex * 97);
  const v = getVehicleByIndex(vehicleIndex);
  const paintHex = PAINT_COLORS[v.defaultPaint].fill;

  const baseParts: PartKind[] =
    v.bodyShape === 'racer'
      ? ['body', 'window', 'wing', 'headlight', 'bumper', 'exhaust']
      : v.bodyShape === 'truck'
        ? ['cabin', 'rear-box', 'roof-gear', 'window', 'headlight', 'bumper']
        : v.bodyShape === 'tractor'
          ? ['body', 'cabin', 'roof-gear', 'exhaust', 'headlight', 'hood']
          : v.bodyShape === 'train'
            ? ['body', 'cabin', 'roof-gear', 'window', 'headlight', 'bumper']
            : ['body', 'window', 'door', 'roof-gear', 'headlight', 'bumper'];

  const chosen = baseParts.slice(0, count);
  const slots: AssembleSlotSpec[] = chosen.map((part, idx) => ({
    slotId: `slot-${vehicleIndex}-${idx}`,
    part,
    label: PART_LABELS[part],
    xPct: SLOT_COORDS[part].xPct,
    yPct: SLOT_COORDS[part].yPct,
    colorHex: part === 'window' ? '#9EE5FF' : part === 'headlight' ? '#FFE87C' : part === 'exhaust' ? '#B8C4CF' : paintHex
  }));

  const distractors = shuffleSeeded(
    ALL_PART_KINDS.filter((p) => !chosen.includes(p)),
    rng
  ).slice(0, vehicleIndex < 3 ? 2 : 3);

  const tray = shuffleSeeded(
    [
      ...slots.map((s) => ({
        partId: `tray-${s.part}`,
        part: s.part,
        label: s.label,
        colorHex: s.colorHex,
        isDistractor: false
      })),
      ...distractors.map((p) => ({
        partId: `tray-d-${p}`,
        part: p,
        label: PART_LABELS[p],
        colorHex: '#C5C8CF',
        isDistractor: true
      }))
    ],
    rng
  );

  return { mode: 'assemble', slots, tray };
}

function buildWheelsStage(vehicleIndex: number, count: 5 | 6): WheelsStageData {
  const v = getVehicleByIndex(vehicleIndex);
  const steps: WheelsStageData['steps'] = [];

  if (v.axlePositions.length === 3) {
    // 3 roda x (pasang + kencangkan) = 6; jika target 5 ambil 3 pasang + 2 kencangkan
    v.axlePositions.forEach((ax, i) => {
      steps.push({
        stepId: `wh-${vehicleIndex}-m-${i}`,
        axleId: ax.id,
        action: 'mount',
        label: `Pasang Roda ${i + 1}`,
        x: ax.x,
        y: ax.y,
        r: ax.r
      });
    });
    v.axlePositions.forEach((ax, i) => {
      if (steps.length < count) {
        steps.push({
          stepId: `wh-${vehicleIndex}-t-${i}`,
          axleId: ax.id,
          action: 'tighten',
          label: `Putar Baut ${i + 1}`,
          x: ax.x,
          y: ax.y,
          r: ax.r
        });
      }
    });
  } else {
    // 2 roda: pasang masing-masing + kencangkan baut berulang agar pas 5 atau 6 aksi
    const pattern: Array<{ axIdx: 0 | 1; action: 'mount' | 'tighten'; label: string }> = [
      { axIdx: 0, action: 'mount', label: 'Pasang Roda Kiri' },
      { axIdx: 1, action: 'mount', label: 'Pasang Roda Kanan' },
      { axIdx: 0, action: 'tighten', label: 'Baut Kiri Atas' },
      { axIdx: 1, action: 'tighten', label: 'Baut Kanan Atas' },
      { axIdx: 0, action: 'tighten', label: 'Kencangkan Lagi!' },
      { axIdx: 1, action: 'tighten', label: 'Cek Roda Kanan!' }
    ];
    for (let i = 0; i < count; i += 1) {
      const p = pattern[i];
      const ax = v.axlePositions[p.axIdx];
      steps.push({
        stepId: `wh-${vehicleIndex}-${i}`,
        axleId: ax.id,
        action: p.action,
        label: p.label,
        x: ax.x,
        y: ax.y,
        r: ax.r
      });
    }
  }

  return {
    mode: 'wheels',
    steps: steps.slice(0, count),
    availableStyles: [...WHEEL_STYLE_ORDER]
  };
}

function buildWashStage(vehicleIndex: number, count: 5 | 6): WashStageData {
  const rng = createSeededRng(3301 + vehicleIndex * 131);
  const kinds: DirtSpotSpec['kind'][] = ['mud', 'dust', 'leaf', 'splash'];
  const anchors = [
    { xPct: 24, yPct: 50 },
    { xPct: 40, yPct: 40 },
    { xPct: 54, yPct: 58 },
    { xPct: 72, yPct: 52 },
    { xPct: 36, yPct: 68 },
    { xPct: 64, yPct: 38 }
  ];
  const shuffled = shuffleSeeded(anchors, rng).slice(0, count);
  const spots: DirtSpotSpec[] = shuffled.map((pt, idx) => ({
    spotId: `dirt-${vehicleIndex}-${idx}`,
    kind: kinds[(idx + vehicleIndex) % kinds.length],
    xPct: Math.max(18, Math.min(82, Math.round(pt.xPct + (rng() * 6 - 3)))),
    yPct: Math.max(28, Math.min(72, Math.round(pt.yPct + (rng() * 6 - 3)))),
    size: 26 + Math.floor(rng() * 10),
    rotation: Math.round(rng() * 50 - 25)
  }));
  return { mode: 'wash', spots };
}

function buildPaintStage(_vehicleIndex: number, count: 5 | 6): PaintStageData {
  return {
    mode: 'paint',
    minActions: count,
    maxStickers: MAX_STICKERS_PER_VEHICLE,
    colors: [...PAINT_COLOR_ORDER],
    stickers: [...STICKER_ORDER]
  };
}

function buildTuneStage(vehicleIndex: number, count: 5 | 6): TuneStageData {
  const order: TuneActionKind[] = ['horn', 'lights', 'air', 'fuel', 'shine', 'roll'];
  const steps = order.slice(0, count).map((kind, idx) => ({
    stepId: `tune-${vehicleIndex}-${idx}`,
    kind,
    label: TUNE_ACTION_LABELS[kind]
  }));
  return { mode: 'tune', steps };
}

const STAGE_CACHE = new Map<string, WorkshopStageData>();

export function getWorkshopStageMode(_vehicleIndex: number, stageIndex: number): WorkshopStageMode {
  const safe = Math.max(0, Math.min(STAGES_PER_VEHICLE - 1, Math.floor(stageIndex)));
  return (['assemble', 'wheels', 'wash', 'paint', 'tune'] as const)[safe];
}

export function getWorkshopStageData(vehicleIndex: number, stageIndex: number): WorkshopStageData {
  const vIdx = Math.max(0, Math.min(VEHICLES.length - 1, Math.floor(vehicleIndex)));
  const sIdx = Math.max(0, Math.min(STAGES_PER_VEHICLE - 1, Math.floor(stageIndex)));
  const key = `${vIdx}:${sIdx}`;
  const cached = STAGE_CACHE.get(key);
  if (cached) return cached;

  const mode = getWorkshopStageMode(vIdx, sIdx);
  const count = getWorkshopStageTargetActions(vIdx, sIdx);
  let data: WorkshopStageData;

  switch (mode) {
    case 'assemble':
      data = buildAssembleStage(vIdx, count);
      break;
    case 'wheels':
      data = buildWheelsStage(vIdx, count);
      break;
    case 'wash':
      data = buildWashStage(vIdx, count);
      break;
    case 'paint':
      data = buildPaintStage(vIdx, count);
      break;
    case 'tune':
      data = buildTuneStage(vIdx, count);
      break;
  }

  STAGE_CACHE.set(key, data);
  return data;
}

export function getTotalWorkshopStages(): number {
  return VEHICLES.length * STAGES_PER_VEHICLE;
}

export function getTotalWorkshopMeaningfulActions(): number {
  let total = 0;
  for (let v = 0; v < VEHICLES.length; v += 1) {
    for (let s = 0; s < STAGES_PER_VEHICLE; s += 1) {
      total += getWorkshopStageTargetActions(v, s);
    }
  }
  return total;
}

export interface WorkshopDurationEstimate {
  totalVehicles: number;
  totalStages: number;
  totalActions: number;
  minActionsPerStage: number;
  maxActionsPerStage: number;
  stageCounts: Record<WorkshopStageMode, number>;
  estimatedMinutesFast: number;
  estimatedMinutesTypical: number;
  estimatedMinutesSlow: number;
}

export function estimateWorkshopPlayDuration(): WorkshopDurationEstimate {
  const stageCounts: Record<WorkshopStageMode, number> = {
    assemble: 0,
    wheels: 0,
    wash: 0,
    paint: 0,
    tune: 0
  };
  let minActionsPerStage = Infinity;
  let maxActionsPerStage = 0;
  let totalActions = 0;

  for (let v = 0; v < VEHICLES.length; v += 1) {
    for (let s = 0; s < STAGES_PER_VEHICLE; s += 1) {
      const m = getWorkshopStageMode(v, s);
      const c = getWorkshopStageTargetActions(v, s);
      stageCounts[m] += 1;
      totalActions += c;
      if (c < minActionsPerStage) minActionsPerStage = c;
      if (c > maxActionsPerStage) maxActionsPerStage = c;
    }
  }

  return {
    totalVehicles: VEHICLES.length,
    totalStages: getTotalWorkshopStages(),
    totalActions,
    minActionsPerStage,
    maxActionsPerStage,
    stageCounts,
    estimatedMinutesFast: Math.round(((totalActions * SECONDS_PER_ACTION_FAST) / 60) * 10) / 10,
    estimatedMinutesTypical: Math.round(((totalActions * SECONDS_PER_ACTION_TYPICAL) / 60) * 10) / 10,
    estimatedMinutesSlow: Math.round(((totalActions * SECONDS_PER_ACTION_SLOW) / 60) * 10) / 10
  };
}

export function createInitialWorkshopProgress(now = Date.now()): WorkshopProgressState {
  const first = getVehicleByIndex(0);
  return {
    version: 1,
    screen: 'intro',
    vehicleIndex: 0,
    stageIndex: 0,
    stageStep: 0,
    stageCompletedIds: [],
    selectedWheelStyle: first.defaultWheel,
    selectedWashTool: 'sponge',
    draftPaintColor: first.defaultPaint,
    draftPaintedColors: [],
    draftStickers: [],
    selectedSticker: 'star',
    completedVehicles: [],
    completedStages: [],
    savedVehicles: {},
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

export function clampStickerPoint(xPct: number, yPct: number): { xPct: number; yPct: number } {
  return {
    xPct: Math.round(Math.max(16, Math.min(84, xPct)) * 10) / 10,
    yPct: Math.round(Math.max(26, Math.min(68, yPct)) * 10) / 10
  };
}

export function countPaintActions(state: WorkshopProgressState): number {
  return state.draftPaintedColors.length + state.draftStickers.length;
}

export function countCompletedWorkshopActions(state: WorkshopProgressState): number {
  let sum = 0;
  const doneSet = new Set(state.completedStages);
  for (let v = 0; v < VEHICLES.length; v += 1) {
    const vId = VEHICLES[v].id;
    for (let s = 0; s < STAGES_PER_VEHICLE; s += 1) {
      if (doneSet.has(makeWorkshopStageKey(vId, s))) {
        sum += getWorkshopStageTargetActions(v, s);
      } else if (v === state.vehicleIndex && s === state.stageIndex && state.screen === 'play') {
        const cap = getWorkshopStageTargetActions(v, s);
        const mode = getWorkshopStageMode(v, s);
        const raw = mode === 'paint' ? Math.max(state.stageStep, countPaintActions(state)) : state.stageStep;
        sum += Math.min(cap, Math.max(0, raw));
      }
    }
  }
  return sum;
}

export interface WorkshopStepResult {
  next: WorkshopProgressState;
  stageCompleted: boolean;
  vehicleCompleted: boolean;
  journeyCompleted: boolean;
}

export function recordWorkshopStageStep(
  state: WorkshopProgressState,
  stepId: string,
  now = Date.now()
): WorkshopStepResult {
  const vehicle = getVehicleByIndex(state.vehicleIndex);
  const target = getWorkshopStageTargetActions(state.vehicleIndex, state.stageIndex);
  const updatedIds = addUnique(state.stageCompletedIds, stepId);
  const isNew = updatedIds.length > state.stageCompletedIds.length;
  const nextStep = Math.min(target, isNew ? state.stageStep + 1 : state.stageStep);

  const baseNext: WorkshopProgressState = {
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
          countCompletedWorkshopActions(baseNext)
        )
      },
      stageCompleted: false,
      vehicleCompleted: false,
      journeyCompleted: false
    };
  }

  const stageKey = makeWorkshopStageKey(vehicle.id, state.stageIndex);
  const completedStages = addUnique(state.completedStages, stageKey);
  const isLastStage = state.stageIndex >= STAGES_PER_VEHICLE - 1;

  if (!isLastStage) {
    const afterStage: WorkshopProgressState = {
      ...baseNext,
      stageIndex: state.stageIndex + 1,
      stageStep: 0,
      stageCompletedIds: [],
      completedStages,
      updatedAt: now
    };
    return {
      next: {
        ...afterStage,
        totalActionsCompleted: Math.max(
          state.totalActionsCompleted,
          countCompletedWorkshopActions(afterStage)
        )
      },
      stageCompleted: true,
      vehicleCompleted: false,
      journeyCompleted: false
    };
  }

  return finalizeWorkshopVehicle(state, now);
}

export function applyPaintColor(
  state: WorkshopProgressState,
  color: PaintColorId,
  now = Date.now()
): WorkshopProgressState {
  const draftPaintedColors = addUnique(state.draftPaintedColors, color);
  const target = getWorkshopStageTargetActions(state.vehicleIndex, state.stageIndex);
  const paintCount = draftPaintedColors.length + state.draftStickers.length;
  const baseNext: WorkshopProgressState = {
    ...state,
    draftPaintColor: color,
    draftPaintedColors,
    stageStep: Math.min(target, paintCount),
    gentleMissStreak: 0,
    updatedAt: now
  };
  return {
    ...baseNext,
    totalActionsCompleted: Math.max(
      state.totalActionsCompleted,
      countCompletedWorkshopActions(baseNext)
    )
  };
}

export function addDraftSticker(
  state: WorkshopProgressState,
  sticker: StickerId,
  xPct: number,
  yPct: number,
  now = Date.now()
): WorkshopProgressState {
  if (state.draftStickers.length >= MAX_STICKERS_PER_VEHICLE) {
    return { ...state, updatedAt: now };
  }
  const safe = clampStickerPoint(xPct, yPct);
  const idx = state.draftStickers.length;
  const rotation = (((idx * 29 + Math.round(safe.xPct)) % 28) - 14) * 1.1;
  const scale = 0.92 + ((idx * 5) % 4) * 0.06;

  const newSticker: PlacedSticker = {
    id: `stk-${now}-${idx}`,
    sticker,
    xPct: safe.xPct,
    yPct: safe.yPct,
    scale: Math.round(scale * 100) / 100,
    rotation: Math.round(rotation * 10) / 10
  };
  const draftStickers = [...state.draftStickers, newSticker];
  const target = getWorkshopStageTargetActions(state.vehicleIndex, state.stageIndex);
  const paintCount = state.draftPaintedColors.length + draftStickers.length;
  const baseNext: WorkshopProgressState = {
    ...state,
    draftStickers,
    selectedSticker: sticker,
    stageStep: Math.min(target, paintCount),
    gentleMissStreak: 0,
    updatedAt: now
  };
  return {
    ...baseNext,
    totalActionsCompleted: Math.max(
      state.totalActionsCompleted,
      countCompletedWorkshopActions(baseNext)
    )
  };
}

export function undoDraftSticker(
  state: WorkshopProgressState,
  now = Date.now()
): WorkshopProgressState {
  if (state.draftStickers.length === 0) return state;
  const draftStickers = state.draftStickers.slice(0, -1);
  const target = getWorkshopStageTargetActions(state.vehicleIndex, state.stageIndex);
  const paintCount = state.draftPaintedColors.length + draftStickers.length;
  return {
    ...state,
    draftStickers,
    stageStep: Math.min(target, paintCount),
    updatedAt: now
  };
}

export function completePaintStage(
  state: WorkshopProgressState,
  now = Date.now()
): WorkshopStepResult {
  const vehicle = getVehicleByIndex(state.vehicleIndex);
  const stageKey = makeWorkshopStageKey(vehicle.id, state.stageIndex);
  const completedStages = addUnique(state.completedStages, stageKey);
  const afterStage: WorkshopProgressState = {
    ...state,
    stageIndex: Math.min(STAGES_PER_VEHICLE - 1, state.stageIndex + 1),
    stageStep: 0,
    stageCompletedIds: [],
    completedStages,
    gentleMissStreak: 0,
    updatedAt: now
  };
  return {
    next: {
      ...afterStage,
      totalActionsCompleted: Math.max(
        state.totalActionsCompleted,
        countCompletedWorkshopActions(afterStage)
      )
    },
    stageCompleted: true,
    vehicleCompleted: false,
    journeyCompleted: false
  };
}

export function finalizeWorkshopVehicle(
  state: WorkshopProgressState,
  now = Date.now()
): WorkshopStepResult {
  const vehicle = getVehicleByIndex(state.vehicleIndex);
  const target = getWorkshopStageTargetActions(state.vehicleIndex, state.stageIndex);
  const stageKey = makeWorkshopStageKey(vehicle.id, state.stageIndex);
  const completedStages = addUnique(state.completedStages, stageKey);
  const completedVehicles = addUnique(state.completedVehicles, vehicle.id);

  const prev = state.savedVehicles[vehicle.id];
  const savedSnapshot: SavedVehicleSnapshot = {
    vehicleId: vehicle.id,
    paintColor: state.draftPaintColor,
    wheelStyle: state.selectedWheelStyle,
    stickers: state.draftStickers.map((s) => ({ ...s })),
    completedAt: now,
    buildCount: (prev?.buildCount ?? 0) + 1
  };

  const allDone = completedVehicles.length >= VEHICLES.length;
  const isFinal = state.vehicleIndex >= VEHICLES.length - 1;
  const journeyCompleted = isFinal && allDone && !state.completedOnce;

  const afterVehicle: WorkshopProgressState = {
    ...state,
    screen: 'vehicle-complete',
    stageStep: target,
    completedStages,
    completedVehicles,
    savedVehicles: {
      ...state.savedVehicles,
      [vehicle.id]: savedSnapshot
    },
    gentleMissStreak: 0,
    completedOnce: state.completedOnce || (isFinal && allDone),
    playthroughCount: isFinal && allDone ? state.playthroughCount + 1 : state.playthroughCount,
    updatedAt: now
  };

  return {
    next: {
      ...afterVehicle,
      totalActionsCompleted: Math.max(
        state.totalActionsCompleted,
        countCompletedWorkshopActions(afterVehicle)
      )
    },
    stageCompleted: true,
    vehicleCompleted: true,
    journeyCompleted
  };
}

export function recordWorkshopGentleMiss(
  state: WorkshopProgressState,
  now = Date.now()
): WorkshopProgressState {
  return {
    ...state,
    gentleMissStreak: state.gentleMissStreak + 1,
    updatedAt: now
  };
}

export function advanceAfterVehicleComplete(
  state: WorkshopProgressState,
  now = Date.now()
): WorkshopProgressState {
  if (state.vehicleIndex >= VEHICLES.length - 1) {
    return {
      ...state,
      screen: 'complete',
      completedOnce: true,
      updatedAt: now
    };
  }
  const nextIndex = state.vehicleIndex + 1;
  const nextVehicle = getVehicleByIndex(nextIndex);
  return {
    ...state,
    screen: 'play',
    vehicleIndex: nextIndex,
    stageIndex: 0,
    stageStep: 0,
    stageCompletedIds: [],
    selectedWheelStyle: nextVehicle.defaultWheel,
    selectedWashTool: 'sponge',
    draftPaintColor: nextVehicle.defaultPaint,
    draftPaintedColors: [],
    draftStickers: [],
    selectedSticker: 'star',
    gentleMissStreak: 0,
    updatedAt: now
  };
}

export function startVehiclePlay(
  state: WorkshopProgressState,
  vehicleIndex: number,
  now = Date.now(),
  forceRestart = false
): WorkshopProgressState {
  const safeIdx = Math.max(0, Math.min(VEHICLES.length - 1, Math.floor(vehicleIndex)));
  const v = getVehicleByIndex(safeIdx);
  const done = state.completedVehicles.includes(v.id);
  const target = getWorkshopStageTargetActions(safeIdx, state.stageIndex);

  const sameInProgress =
    !forceRestart &&
    state.vehicleIndex === safeIdx &&
    !done &&
    (state.stageStep < target || getWorkshopStageMode(safeIdx, state.stageIndex) === 'paint');

  if (sameInProgress) {
    return {
      ...state,
      screen: 'play',
      gentleMissStreak: 0,
      updatedAt: now
    };
  }

  let startStage = 0;
  if (!done && !forceRestart) {
    const firstOpen = Array.from({ length: STAGES_PER_VEHICLE }, (_, s) => s).find(
      (s) => !state.completedStages.includes(makeWorkshopStageKey(v.id, s))
    );
    startStage = firstOpen ?? 0;
  }

  const saved = state.savedVehicles[v.id];
  return {
    ...state,
    screen: 'play',
    vehicleIndex: safeIdx,
    stageIndex: startStage,
    stageStep: 0,
    stageCompletedIds: [],
    selectedWheelStyle: saved?.wheelStyle ?? v.defaultWheel,
    selectedWashTool: 'sponge',
    draftPaintColor: saved?.paintColor ?? v.defaultPaint,
    draftPaintedColors: [],
    draftStickers: forceRestart ? [] : [],
    selectedSticker: 'star',
    gentleMissStreak: 0,
    updatedAt: now
  };
}

export function restartWorkshopJourney(
  now = Date.now(),
  preserveGarage?: Partial<Record<VehicleId, SavedVehicleSnapshot>>
): WorkshopProgressState {
  return {
    ...createInitialWorkshopProgress(now),
    screen: 'play',
    savedVehicles: preserveGarage ? { ...preserveGarage } : {}
  };
}

export function canAcceptWorkshopTap(params: {
  busy: boolean;
  now: number;
  lastTapAt: number;
  cooldownMs?: number;
}): boolean {
  if (params.busy) return false;
  return params.now - params.lastTapAt >= (params.cooldownMs ?? 120);
}

export function isVehicleUnlocked(state: WorkshopProgressState, vehicleIndex: number): boolean {
  if (vehicleIndex <= 0) return true;
  if (state.completedOnce) return true;
  const prev = getVehicleByIndex(vehicleIndex - 1);
  return (
    vehicleIndex <= state.vehicleIndex ||
    state.completedVehicles.includes(prev.id) ||
    state.completedVehicles.includes(getVehicleByIndex(vehicleIndex).id)
  );
}

export function summarizeWorkshopProgress(state: WorkshopProgressState): WorkshopProgressSummary {
  const totalMeaningfulActions = getTotalWorkshopMeaningfulActions();
  const totalStages = getTotalWorkshopStages();
  const vehicle = getVehicleByIndex(state.vehicleIndex);
  const completedVehicleCount = state.completedVehicles.filter((id) => Boolean(VEHICLE_MAP[id])).length;
  const savedVehicleCount = Object.keys(state.savedVehicles).filter((id) =>
    Boolean(VEHICLE_MAP[id as VehicleId])
  ).length;

  const hasAny =
    state.completedStages.length > 0 ||
    state.completedVehicles.length > 0 ||
    state.stageStep > 0 ||
    state.draftStickers.length > 0 ||
    state.draftPaintedColors.length > 0 ||
    state.vehicleIndex > 0 ||
    state.stageIndex > 0;

  return {
    completedVehicleCount,
    totalVehicles: VEHICLES.length,
    completedStageCount: state.completedStages.length,
    totalStages,
    savedVehicleCount,
    totalActionsCompleted: Math.min(
      totalMeaningfulActions,
      Math.max(state.totalActionsCompleted, countCompletedWorkshopActions(state))
    ),
    totalMeaningfulActions,
    hasInProgress: hasAny && !state.completedOnce,
    completedOnce: state.completedOnce,
    currentVehicleName: vehicle.name,
    currentVehicleIndex: state.vehicleIndex
  };
}
