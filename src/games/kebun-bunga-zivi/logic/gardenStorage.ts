/* ZivPlay — Kebun Bunga Zivi: penyimpanan autosave lokal aman & tervalidasi */
import {
  BED_STYLE_ORDER,
  CHARM_ORDER,
  FLOWERS,
  FLOWER_ORDER,
  RIBBON_COLOR_ORDER,
  STAGES_PER_CHAPTER,
  WRAP_COLOR_ORDER
} from './gardenData';
import {
  MAX_BOUQUET_ITEMS,
  clampBouquetPoint,
  createInitialGardenProgress,
  getGardenStageTargetActions,
  getTotalGardenMeaningfulActions
} from './gardenRules';
import type {
  BedStyleId,
  BouquetCharmId,
  FlowerId,
  GardenProgressState,
  GardenScreen,
  PlacedBouquetItem,
  RibbonColorId,
  SavedBouquetSnapshot,
  WrapColorId
} from './types';

export const GARDEN_STORAGE_KEY = 'zivplay:kebun-bunga-zivi:v1';

const VALID_SCREENS = new Set<GardenScreen>([
  'intro',
  'chapters',
  'gallery',
  'play',
  'chapter-complete',
  'complete'
]);
const VALID_FLOWERS = new Set<FlowerId>(FLOWER_ORDER);
const VALID_CHARMS = new Set<BouquetCharmId>(CHARM_ORDER);
const VALID_BEDS = new Set<BedStyleId>(BED_STYLE_ORDER);
const VALID_WRAPS = new Set<WrapColorId>(WRAP_COLOR_ORDER);
const VALID_RIBBONS = new Set<RibbonColorId>(RIBBON_COLOR_ORDER);
const VALID_STAGE_KEYS = new Set<string>(
  FLOWERS.flatMap((f) => Array.from({ length: STAGES_PER_CHAPTER }, (_, s) => `${f.id}:${s}`))
);

function getStorage(explicit?: Storage | null): Storage | null {
  if (explicit !== undefined) return explicit;
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function clampInt(raw: unknown, min: number, max: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return min;
  return Math.max(min, Math.min(max, Math.floor(raw)));
}

function clampNum(raw: unknown, min: number, max: number, fallback: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
  return Math.max(min, Math.min(max, raw));
}

function sanitizeUnique<T extends string>(raw: unknown, valid: Set<T>): T[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<T>();
  const out: T[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && valid.has(item as T) && !seen.has(item as T)) {
      seen.add(item as T);
      out.push(item as T);
    }
  }
  return out;
}

function sanitizeStrings(raw: unknown, maxLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.length > 0 && item.length <= 64 && !seen.has(item)) {
      seen.add(item);
      out.push(item);
      if (out.length >= maxLen) break;
    }
  }
  return out;
}

function sanitizeBouquetItems(raw: unknown): PlacedBouquetItem[] {
  if (!Array.isArray(raw)) return [];
  const out: PlacedBouquetItem[] = [];
  for (let i = 0; i < raw.length && out.length < MAX_BOUQUET_ITEMS; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const kind = obj.kind === 'charm' ? 'charm' : obj.kind === 'flower' ? 'flower' : null;
    if (!kind || typeof obj.itemId !== 'string') continue;
    if (kind === 'flower' && !VALID_FLOWERS.has(obj.itemId as FlowerId)) continue;
    if (kind === 'charm' && !VALID_CHARMS.has(obj.itemId as BouquetCharmId)) continue;
    const pt = clampBouquetPoint(
      clampNum(obj.xPct, 10, 90, 50),
      clampNum(obj.yPct, 10, 90, 40)
    );
    out.push({
      id: typeof obj.id === 'string' && obj.id.length > 0 ? obj.id.slice(0, 48) : `bq-${i}`,
      kind,
      itemId: obj.itemId as FlowerId | BouquetCharmId,
      xPct: pt.xPct,
      yPct: pt.yPct,
      scale: clampNum(obj.scale, 0.7, 1.35, 1),
      rotation: clampNum(obj.rotation, -45, 45, 0)
    });
  }
  return out;
}

function sanitizeSavedBouquets(raw: unknown): Partial<Record<FlowerId, SavedBouquetSnapshot>> {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<FlowerId, SavedBouquetSnapshot>> = {};
  for (const fId of FLOWER_ORDER) {
    const entry = obj[fId];
    if (!entry || typeof entry !== 'object') continue;
    const d = entry as Record<string, unknown>;
    const def = FLOWERS.find((f) => f.id === fId)!;
    out[fId] = {
      chapterId: fId,
      wrapColor:
        typeof d.wrapColor === 'string' && VALID_WRAPS.has(d.wrapColor as WrapColorId)
          ? (d.wrapColor as WrapColorId)
          : def.defaultWrap,
      ribbonColor:
        typeof d.ribbonColor === 'string' && VALID_RIBBONS.has(d.ribbonColor as RibbonColorId)
          ? (d.ribbonColor as RibbonColorId)
          : def.defaultRibbon,
      items: sanitizeBouquetItems(d.items),
      completedAt:
        typeof d.completedAt === 'number' && Number.isFinite(d.completedAt) ? d.completedAt : 0,
      makeCount: clampInt(d.makeCount, 1, 999)
    };
  }
  return out;
}

export function parseGardenProgress(rawJson: string | null): GardenProgressState | null {
  if (!rawJson) return null;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) return null;

    const base = createInitialGardenProgress(0);
    const screen =
      typeof obj.screen === 'string' && VALID_SCREENS.has(obj.screen as GardenScreen)
        ? (obj.screen as GardenScreen)
        : 'intro';
    const chapterIndex = clampInt(obj.chapterIndex, 0, FLOWERS.length - 1);
    const stageIndex = clampInt(obj.stageIndex, 0, STAGES_PER_CHAPTER - 1);
    const maxActions = getGardenStageTargetActions(chapterIndex, stageIndex);
    const stageCompletedIds = sanitizeStrings(obj.stageCompletedIds, maxActions);
    const def = FLOWERS[chapterIndex];

    let selectedBouquetPick = base.selectedBouquetPick;
    if (obj.selectedBouquetPick && typeof obj.selectedBouquetPick === 'object') {
      const p = obj.selectedBouquetPick as Record<string, unknown>;
      if (p.kind === 'flower' && typeof p.itemId === 'string' && VALID_FLOWERS.has(p.itemId as FlowerId)) {
        selectedBouquetPick = { kind: 'flower', itemId: p.itemId as FlowerId };
      } else if (p.kind === 'charm' && typeof p.itemId === 'string' && VALID_CHARMS.has(p.itemId as BouquetCharmId)) {
        selectedBouquetPick = { kind: 'charm', itemId: p.itemId as BouquetCharmId };
      }
    } else {
      selectedBouquetPick = { kind: 'flower', itemId: def.id };
    }

    return {
      ...base,
      version: 1,
      screen,
      chapterIndex,
      stageIndex,
      stageStep: Math.min(maxActions, Math.max(clampInt(obj.stageStep, 0, maxActions), stageCompletedIds.length)),
      stageCompletedIds,
      selectedBedStyle:
        typeof obj.selectedBedStyle === 'string' && VALID_BEDS.has(obj.selectedBedStyle as BedStyleId)
          ? (obj.selectedBedStyle as BedStyleId)
          : 'terracotta',
      selectedBouquetPick,
      draftWrapColor:
        typeof obj.draftWrapColor === 'string' && VALID_WRAPS.has(obj.draftWrapColor as WrapColorId)
          ? (obj.draftWrapColor as WrapColorId)
          : def.defaultWrap,
      draftRibbonColor:
        typeof obj.draftRibbonColor === 'string' && VALID_RIBBONS.has(obj.draftRibbonColor as RibbonColorId)
          ? (obj.draftRibbonColor as RibbonColorId)
          : def.defaultRibbon,
      draftBouquetItems: sanitizeBouquetItems(obj.draftBouquetItems),
      completedChapters: sanitizeUnique(obj.completedChapters, VALID_FLOWERS),
      completedStages: sanitizeUnique(obj.completedStages, VALID_STAGE_KEYS),
      savedBouquets: sanitizeSavedBouquets(obj.savedBouquets),
      totalActionsCompleted: clampInt(obj.totalActionsCompleted, 0, getTotalGardenMeaningfulActions()),
      gentleMissStreak: clampInt(obj.gentleMissStreak, 0, 20),
      completedOnce: obj.completedOnce === true,
      playthroughCount: clampInt(obj.playthroughCount, 0, 999),
      updatedAt:
        typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) ? obj.updatedAt : 0
    };
  } catch {
    return null;
  }
}

export function loadGardenProgress(explicitStorage?: Storage | null): GardenProgressState | null {
  const storage = getStorage(explicitStorage);
  if (!storage) return null;
  try {
    return parseGardenProgress(storage.getItem(GARDEN_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveGardenProgress(
  state: GardenProgressState,
  explicitStorage?: Storage | null
): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.setItem(GARDEN_STORAGE_KEY, JSON.stringify({ ...state, version: 1 }));
    return true;
  } catch {
    return false;
  }
}

export function clearGardenProgress(explicitStorage?: Storage | null): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.removeItem(GARDEN_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
