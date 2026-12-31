/* ZivPlay — Studio Lukis Zivi: logika kanvas, simplifikasi goresan, undo & progres */
import {
  ART_THEMES,
  ART_THEME_MAP,
  BADGE_LIST,
  BRUSH_SIZES,
  FRAME_STYLES,
  STAGES_PER_THEME,
  STAMP_LIST,
  STICKER_LIST,
  STUDIO_PALETTE,
  STUDIO_STAGE_ORDER,
  getThemeByIndex,
  makeStudioStageKey
} from './studioData';
import type {
  ArtThemeId,
  CompactStamp,
  CompactSticker,
  CompactStroke,
  SavedArtwork,
  StudioProgressState,
  StudioProgressSummary,
  StudioStageMode,
  UndoEntry
} from './types';

export const CANVAS_W = 400;
export const CANVAS_H = 300;
export const MAX_STROKES_PER_ART = 32;
export const MAX_POINTS_PER_STROKE = 28;
export const MAX_STAMPS_PER_ART = 24;
export const MAX_STICKERS_PER_ART = 20;
export const MAX_UNDO_STACK = 60;
export const MIN_STROKE_LENGTH = 14;

/** Estimasi santai anak 4 tahun berkarya tanpa timer: 5.5–7.5 detik per aksi bermakna */
export const SECONDS_PER_ACTION_FAST = 5.5;
export const SECONDS_PER_ACTION_TYPICAL = 6.5;
export const SECONDS_PER_ACTION_SLOW = 7.5;

/** Jumlah aksi bermakna per tahap (5 atau 6) -> total 336 aksi (~36.4 menit khas) */
export function getStudioStageTargetActions(themeIndex: number, stageIndex: number): 5 | 6 {
  if (themeIndex <= 1) return stageIndex === 4 ? 6 : 5;
  return (themeIndex + stageIndex) % 2 === 0 ? 6 : 5;
}

export function getStudioStageMode(stageIndex: number): StudioStageMode {
  const safe = Math.max(0, Math.min(STAGES_PER_THEME - 1, Math.floor(stageIndex)));
  return STUDIO_STAGE_ORDER[safe];
}

export function getTotalStudioStages(): number {
  return ART_THEMES.length * STAGES_PER_THEME;
}

export function getTotalStudioMeaningfulActions(): number {
  let total = 0;
  for (let t = 0; t < ART_THEMES.length; t += 1) {
    for (let s = 0; s < STAGES_PER_THEME; s += 1) {
      total += getStudioStageTargetActions(t, s);
    }
  }
  return total;
}

export interface StudioDurationEstimate {
  totalThemes: number;
  totalStages: number;
  totalActions: number;
  minActionsPerStage: number;
  maxActionsPerStage: number;
  stageCounts: Record<StudioStageMode, number>;
  estimatedMinutesFast: number;
  estimatedMinutesTypical: number;
  estimatedMinutesSlow: number;
}

export function estimateStudioPlayDuration(): StudioDurationEstimate {
  const stageCounts: Record<StudioStageMode, number> = {
    fill: 0,
    draw: 0,
    stamp: 0,
    sticker: 0,
    frame: 0
  };
  let minActionsPerStage = Infinity;
  let maxActionsPerStage = 0;
  let totalActions = 0;

  for (let t = 0; t < ART_THEMES.length; t += 1) {
    for (let s = 0; s < STAGES_PER_THEME; s += 1) {
      const m = getStudioStageMode(s);
      const count = getStudioStageTargetActions(t, s);
      stageCounts[m] += 1;
      totalActions += count;
      if (count < minActionsPerStage) minActionsPerStage = count;
      if (count > maxActionsPerStage) maxActionsPerStage = count;
    }
  }

  return {
    totalThemes: ART_THEMES.length,
    totalStages: getTotalStudioStages(),
    totalActions,
    minActionsPerStage,
    maxActionsPerStage,
    stageCounts,
    estimatedMinutesFast: Math.round(((totalActions * SECONDS_PER_ACTION_FAST) / 60) * 10) / 10,
    estimatedMinutesTypical: Math.round(((totalActions * SECONDS_PER_ACTION_TYPICAL) / 60) * 10) / 10,
    estimatedMinutesSlow: Math.round(((totalActions * SECONDS_PER_ACTION_SLOW) / 60) * 10) / 10
  };
}

export function createEmptyArtwork(themeId: ArtThemeId, now = Date.now()): SavedArtwork {
  return {
    themeId,
    fills: {},
    strokes: [],
    stamps: [],
    stickers: [],
    frameIdx: 0,
    badgeIdx: null,
    savedAt: now,
    editCount: 0
  };
}

export function createInitialStudioProgress(now = Date.now()): StudioProgressState {
  const firstTheme = getThemeByIndex(0);
  return {
    version: 1,
    screen: 'intro',
    themeIndex: 0,
    stageIndex: 0,
    draft: createEmptyArtwork(firstTheme.id, now),
    undoStack: [],
    selectedColorIdx: firstTheme.recommendedPalette[0] ?? 0,
    selectedBrushIdx: 1,
    selectedStampIdx: Math.max(0, STAMP_LIST.findIndex((s) => s.id === firstTheme.stamps[0])),
    selectedStickerIdx: Math.max(0, STICKER_LIST.findIndex((s) => s.id === firstTheme.stickers[0])),
    stageStep: 0,
    stageCompletedIds: [],
    completedThemes: [],
    completedStages: [],
    gallery: {},
    totalActionsCompleted: 0,
    completedOnce: false,
    playthroughCount: 0,
    updatedAt: now
  };
}

function addUniqueId<T extends string>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? [...list] : [...list, value];
}

function clampInt(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

/** Hitung panjang total polyline */
export function computePolylineLength(points: ReadonlyArray<{ x: number; y: number }>): number {
  let len = 0;
  for (let i = 1; i < points.length; i += 1) {
    len += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return len;
}

/**
 * Sederhanakan daftar titik sentuh menjadi koordinat integer datar yang ringkas.
 * Mencegah penyimpanan boros & memastikan 1 goresan = 1 aksi bermakna!
 */
export function simplifyAndCompactPoints(
  points: ReadonlyArray<{ x: number; y: number }>,
  minDist = 6,
  maxPoints = MAX_POINTS_PER_STROKE
): number[] {
  if (points.length === 0) return [];
  const filtered: Array<{ x: number; y: number }> = [
    { x: clampInt(points[0].x, 0, CANVAS_W), y: clampInt(points[0].y, 0, CANVAS_H) }
  ];

  for (let i = 1; i < points.length; i += 1) {
    const cx = clampInt(points[i].x, 0, CANVAS_W);
    const cy = clampInt(points[i].y, 0, CANVAS_H);
    const last = filtered[filtered.length - 1];
    if (Math.hypot(cx - last.x, cy - last.y) >= minDist || i === points.length - 1) {
      filtered.push({ x: cx, y: cy });
    }
  }

  // Uniform downsample jika melebihi maxPoints
  let finalPts = filtered;
  if (filtered.length > maxPoints) {
    finalPts = [];
    for (let i = 0; i < maxPoints; i += 1) {
      const idx = Math.round((i / (maxPoints - 1)) * (filtered.length - 1));
      finalPts.push(filtered[idx]);
    }
  }

  const flat: number[] = [];
  for (const pt of finalPts) {
    flat.push(pt.x, pt.y);
  }
  return flat;
}

/** Konversi CompactStroke ke SVG path `d` dengan kurva halus */
export function strokeToSvgPath(flatPoints: readonly number[]): string {
  if (flatPoints.length < 2) return '';
  if (flatPoints.length === 2) {
    const x = flatPoints[0];
    const y = flatPoints[1];
    return `M ${x} ${y} L ${x + 0.1} ${y + 0.1}`;
  }
  let d = `M ${flatPoints[0]} ${flatPoints[1]}`;
  for (let i = 2; i < flatPoints.length - 2; i += 2) {
    const mx = (flatPoints[i] + flatPoints[i + 2]) / 2;
    const my = (flatPoints[i + 1] + flatPoints[i + 3]) / 2;
    d += ` Q ${flatPoints[i]} ${flatPoints[i + 1]} ${mx} ${my}`;
  }
  const lastX = flatPoints[flatPoints.length - 2];
  const lastY = flatPoints[flatPoints.length - 1];
  d += ` L ${lastX} ${lastY}`;
  return d;
}

export function isThemeUnlocked(state: StudioProgressState, themeIndex: number): boolean {
  if (themeIndex <= 0) return true;
  if (state.completedOnce) return true;
  if (themeIndex <= state.themeIndex) return true;
  const prev = getThemeByIndex(themeIndex - 1);
  return state.completedThemes.includes(prev.id);
}

export function startThemePlay(
  state: StudioProgressState,
  themeIndex: number,
  now = Date.now(),
  forceRestart = false
): StudioProgressState {
  const safeIndex = Math.max(0, Math.min(ART_THEMES.length - 1, Math.floor(themeIndex)));
  const theme = getThemeByIndex(safeIndex);
  const existing = state.gallery[theme.id];
  const resumeSame =
    !forceRestart &&
    state.themeIndex === safeIndex &&
    !state.completedThemes.includes(theme.id) &&
    (state.stageIndex > 0 || state.stageStep > 0 || Object.keys(state.draft.fills).length > 0);

  if (resumeSame) {
    return {
      ...state,
      screen: 'play',
      updatedAt: now
    };
  }

  return {
    ...state,
    screen: 'play',
    themeIndex: safeIndex,
    stageIndex: 0,
    draft: forceRestart || !existing ? createEmptyArtwork(theme.id, now) : { ...existing, fills: { ...existing.fills }, strokes: [...existing.strokes], stamps: [...existing.stamps], stickers: [...existing.stickers] },
    undoStack: [],
    selectedColorIdx: theme.recommendedPalette[0] ?? 0,
    selectedStampIdx: Math.max(0, STAMP_LIST.findIndex((s) => s.id === theme.stamps[0])),
    selectedStickerIdx: Math.max(0, STICKER_LIST.findIndex((s) => s.id === theme.stickers[0])),
    stageStep: 0,
    stageCompletedIds: [],
    updatedAt: now
  };
}

function pushUndo(stack: readonly UndoEntry[], entry: UndoEntry): UndoEntry[] {
  const next = [...stack, entry];
  return next.length > MAX_UNDO_STACK ? next.slice(next.length - MAX_UNDO_STACK) : next;
}

function registerStageAction(
  state: StudioProgressState,
  actionId: string,
  now: number
): StudioProgressState {
  if (state.stageCompletedIds.includes(actionId)) {
    return { ...state, updatedAt: now };
  }
  const target = getStudioStageTargetActions(state.themeIndex, state.stageIndex);
  const nextIds = [...state.stageCompletedIds, actionId];
  const nextStep = Math.min(target, nextIds.length);
  const addCount = nextIds.length <= target ? 1 : 0;
  return {
    ...state,
    stageCompletedIds: nextIds,
    stageStep: nextStep,
    totalActionsCompleted: Math.min(
      getTotalStudioMeaningfulActions(),
      state.totalActionsCompleted + addCount
    ),
    updatedAt: now
  };
}

/** 1. Warnai bidang SVG */
export function applyFillRegion(
  state: StudioProgressState,
  regionIdx: number,
  colorIdx: number,
  now = Date.now()
): StudioProgressState {
  const safeR = clampInt(regionIdx, 0, 5);
  const safeC = clampInt(colorIdx, 0, STUDIO_PALETTE.length - 1);
  const prev = state.draft.fills[safeR] ?? null;
  if (prev === safeC) return state;

  const updated: StudioProgressState = {
    ...state,
    draft: {
      ...state.draft,
      fills: { ...state.draft.fills, [safeR]: safeC },
      savedAt: now
    },
    undoStack: pushUndo(state.undoStack, { t: 'fill', r: safeR, prev }),
    updatedAt: now
  };

  return state.stageIndex === 0
    ? registerStageAction(updated, `fill-${safeR}`, now)
    : updated;
}

/** 2. Tambahkan goresan bebas nyata (1 goresan selesai = 1 aksi bermakna, bukan titik!) */
export function commitFreehandStroke(
  state: StudioProgressState,
  rawPoints: ReadonlyArray<{ x: number; y: number }>,
  colorIdx: number,
  brushIdx: number,
  now = Date.now()
): { next: StudioProgressState; accepted: boolean } {
  if (rawPoints.length < 2) return { next: state, accepted: false };
  if (computePolylineLength(rawPoints) < MIN_STROKE_LENGTH) {
    return { next: state, accepted: false };
  }
  const compactPts = simplifyAndCompactPoints(rawPoints);
  if (compactPts.length < 4) return { next: state, accepted: false };

  const stroke: CompactStroke = {
    c: clampInt(colorIdx, 0, STUDIO_PALETTE.length - 1),
    w: clampInt(brushIdx, 0, BRUSH_SIZES.length - 1),
    p: compactPts
  };

  const nextStrokes =
    state.draft.strokes.length >= MAX_STROKES_PER_ART
      ? [...state.draft.strokes.slice(1), stroke]
      : [...state.draft.strokes, stroke];

  const updated: StudioProgressState = {
    ...state,
    draft: {
      ...state.draft,
      strokes: nextStrokes,
      savedAt: now
    },
    undoStack: pushUndo(state.undoStack, { t: 'stroke' }),
    updatedAt: now
  };

  const actionId = `stroke-${nextStrokes.length}-${now}`;
  return {
    next: state.stageIndex === 1 ? registerStageAction(updated, actionId, now) : updated,
    accepted: true
  };
}

/** 3. Tempel cap pola */
export function placeStamp(
  state: StudioProgressState,
  stampIdx: number,
  colorIdx: number,
  xPct: number,
  yPct: number,
  now = Date.now()
): StudioProgressState {
  if (state.draft.stamps.length >= MAX_STAMPS_PER_ART) return state;
  const sIdx = clampInt(stampIdx, 0, STAMP_LIST.length - 1);
  const cIdx = clampInt(colorIdx, 0, STUDIO_PALETTE.length - 1);
  const rot = ((state.draft.stamps.length * 29) % 36) - 18;
  const item: CompactStamp = [sIdx, cIdx, clampInt(xPct, 6, 94), clampInt(yPct, 6, 94), rot];
  const nextStamps = [...state.draft.stamps, item];

  const updated: StudioProgressState = {
    ...state,
    draft: {
      ...state.draft,
      stamps: nextStamps,
      savedAt: now
    },
    undoStack: pushUndo(state.undoStack, { t: 'stamp' }),
    updatedAt: now
  };

  return state.stageIndex === 2
    ? registerStageAction(updated, `stamp-${nextStamps.length}-${now}`, now)
    : updated;
}

/** 4. Tempel stiker karakter */
export function placeSticker(
  state: StudioProgressState,
  stickerIdx: number,
  xPct: number,
  yPct: number,
  sizeIdx = 1,
  now = Date.now()
): StudioProgressState {
  if (state.draft.stickers.length >= MAX_STICKERS_PER_ART) return state;
  const sIdx = clampInt(stickerIdx, 0, STICKER_LIST.length - 1);
  const item: CompactSticker = [
    sIdx,
    clampInt(xPct, 8, 92),
    clampInt(yPct, 8, 92),
    clampInt(sizeIdx, 0, 2)
  ];
  const nextStickers = [...state.draft.stickers, item];

  const updated: StudioProgressState = {
    ...state,
    draft: {
      ...state.draft,
      stickers: nextStickers,
      savedAt: now
    },
    undoStack: pushUndo(state.undoStack, { t: 'sticker' }),
    updatedAt: now
  };

  return state.stageIndex === 3
    ? registerStageAction(updated, `sticker-${nextStickers.length}-${now}`, now)
    : updated;
}

/** 5. Pilih bingkai atau lencana */
export function selectFrameStyle(
  state: StudioProgressState,
  frameIdx: number,
  now = Date.now()
): StudioProgressState {
  const safe = clampInt(frameIdx, 0, FRAME_STYLES.length - 1);
  const prev = state.draft.frameIdx;
  if (prev === safe && state.stageCompletedIds.includes(`frame-${safe}`)) return state;
  const updated: StudioProgressState = {
    ...state,
    draft: { ...state.draft, frameIdx: safe, savedAt: now },
    undoStack: prev !== safe ? pushUndo(state.undoStack, { t: 'frame', prev }) : state.undoStack,
    updatedAt: now
  };
  return state.stageIndex === 4
    ? registerStageAction(updated, `frame-${safe}`, now)
    : updated;
}

export function selectBadge(
  state: StudioProgressState,
  badgeIdx: number,
  now = Date.now()
): StudioProgressState {
  const safe = clampInt(badgeIdx, 0, BADGE_LIST.length - 1);
  const prev = state.draft.badgeIdx;
  const updated: StudioProgressState = {
    ...state,
    draft: { ...state.draft, badgeIdx: safe, savedAt: now },
    undoStack: prev !== safe ? pushUndo(state.undoStack, { t: 'badge', prev }) : state.undoStack,
    updatedAt: now
  };
  return state.stageIndex === 4
    ? registerStageAction(updated, `badge-${safe}`, now)
    : updated;
}

/** Undo aksi terakhir di kanvas (lintas semua alat!) */
export function undoLastCanvasAction(
  state: StudioProgressState,
  now = Date.now()
): StudioProgressState {
  if (state.undoStack.length === 0) return state;
  const last = state.undoStack[state.undoStack.length - 1];
  const nextStack = state.undoStack.slice(0, -1);
  let draft = { ...state.draft, savedAt: now };

  switch (last.t) {
    case 'fill': {
      const fills = { ...draft.fills };
      if (last.prev === null) delete fills[last.r];
      else fills[last.r] = last.prev;
      draft = { ...draft, fills };
      break;
    }
    case 'stroke':
      draft = { ...draft, strokes: draft.strokes.slice(0, -1) };
      break;
    case 'stamp':
      draft = { ...draft, stamps: draft.stamps.slice(0, -1) };
      break;
    case 'sticker':
      draft = { ...draft, stickers: draft.stickers.slice(0, -1) };
      break;
    case 'frame':
      draft = { ...draft, frameIdx: last.prev };
      break;
    case 'badge':
      draft = { ...draft, badgeIdx: last.prev };
      break;
  }

  return {
    ...state,
    draft,
    undoStack: nextStack,
    updatedAt: now
  };
}

/** Lanjut ke tahap berikutnya (0..3 -> stageIndex + 1) */
export function advanceStudioStage(
  state: StudioProgressState,
  now = Date.now()
): StudioProgressState {
  const theme = getThemeByIndex(state.themeIndex);
  const stageKey = makeStudioStageKey(theme.id, state.stageIndex);
  const completedStages = addUniqueId(state.completedStages, stageKey);
  const nextIdx = Math.min(STAGES_PER_THEME - 1, state.stageIndex + 1);
  return {
    ...state,
    stageIndex: nextIdx,
    stageStep: 0,
    stageCompletedIds: [],
    completedStages,
    updatedAt: now
  };
}

/** Simpan karya saat ini ke Galeri Karya Anak */
export function finalizeArtworkToGallery(
  state: StudioProgressState,
  now = Date.now()
): StudioProgressState {
  const theme = getThemeByIndex(state.themeIndex);
  const prevSaved = state.gallery[theme.id];
  const saved: SavedArtwork = {
    themeId: theme.id,
    fills: { ...state.draft.fills },
    strokes: state.draft.strokes.map((s) => ({ ...s, p: [...s.p] })),
    stamps: state.draft.stamps.map((s) => [...s] as CompactStamp),
    stickers: state.draft.stickers.map((s) => [...s] as CompactSticker),
    frameIdx: state.draft.frameIdx,
    badgeIdx: state.draft.badgeIdx,
    savedAt: now,
    editCount: (prevSaved?.editCount ?? 0) + 1
  };

  // Hitung langkah simpan final bila tahap bingkai belum penuh
  const target = getStudioStageTargetActions(state.themeIndex, 4);
  const withFinal =
    state.stageCompletedIds.length < target
      ? registerStageAction(state, `save-${theme.id}`, now)
      : state;

  const stageKey = makeStudioStageKey(theme.id, 4);
  const completedStages = addUniqueId(withFinal.completedStages, stageKey);
  const completedThemes = addUniqueId(withFinal.completedThemes, theme.id);
  const allDone = completedThemes.length >= ART_THEMES.length;

  return {
    ...withFinal,
    screen: 'art-complete',
    draft: saved,
    completedStages,
    completedThemes,
    gallery: { ...withFinal.gallery, [theme.id]: saved },
    completedOnce: withFinal.completedOnce || allDone,
    playthroughCount:
      allDone && !state.completedThemes.includes(theme.id)
        ? withFinal.playthroughCount + 1
        : withFinal.playthroughCount,
    updatedAt: now
  };
}

export function advanceAfterArtComplete(
  state: StudioProgressState,
  now = Date.now()
): StudioProgressState {
  if (state.completedThemes.length >= ART_THEMES.length && state.themeIndex >= ART_THEMES.length - 1) {
    return {
      ...state,
      screen: 'complete',
      completedOnce: true,
      updatedAt: now
    };
  }
  const nextIdx = Math.min(ART_THEMES.length - 1, state.themeIndex + 1);
  return startThemePlay(state, nextIdx, now, true);
}

export function restartStudioJourney(
  now = Date.now(),
  keepGallery: Partial<Record<ArtThemeId, SavedArtwork>> = {}
): StudioProgressState {
  const fresh = createInitialStudioProgress(now);
  return {
    ...fresh,
    screen: 'play',
    gallery: { ...keepGallery },
    completedOnce: Object.keys(keepGallery).length >= ART_THEMES.length,
    updatedAt: now
  };
}

export function estimateSerializedBytes(state: StudioProgressState): number {
  try {
    return new TextEncoder().encode(JSON.stringify(state)).byteLength;
  } catch {
    return JSON.stringify(state).length;
  }
}

export function summarizeStudioProgress(state: StudioProgressState): StudioProgressSummary {
  const theme = getThemeByIndex(state.themeIndex);
  return {
    completedThemeCount: state.completedThemes.length,
    totalThemes: ART_THEMES.length,
    completedStageCount: state.completedStages.length,
    totalStages: getTotalStudioStages(),
    galleryCount: Object.keys(state.gallery).length,
    totalActionsCompleted: state.totalActionsCompleted,
    totalMeaningfulActions: getTotalStudioMeaningfulActions(),
    hasInProgress:
      state.completedThemes.length > 0 ||
      state.stageIndex > 0 ||
      state.stageStep > 0 ||
      Object.keys(state.draft.fills).length > 0 ||
      state.draft.strokes.length > 0,
    completedOnce: state.completedOnce,
    currentThemeName: ART_THEME_MAP[theme.id].name,
    currentThemeIndex: state.themeIndex,
    storageBytes: estimateSerializedBytes(state)
  };
}
