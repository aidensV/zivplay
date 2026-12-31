/* ZivPlay — Laut Zivi: autosave lokal aman & tervalidasi */
import {
  ALL_COLLECTIBLES,
  GARDEN_THEME_ORDER,
  STAGES_PER_ZONE,
  ZONES,
  ZONE_ORDER
} from './oceanData';
import {
  MAX_GARDEN_ITEMS,
  clampGardenPoint,
  createInitialOceanProgress,
  createStarterGardenItems,
  getStageTargetActions,
  getTotalMeaningfulActions
} from './oceanRules';
import type {
  GardenItemId,
  GardenPlacedItem,
  GardenThemeId,
  OceanProgressState,
  OceanScreen,
  OceanZoneId
} from './types';

export const OCEAN_STORAGE_KEY = 'zivplay:laut-zivi:v1';

const VALID_SCREENS = new Set<OceanScreen>([
  'intro',
  'map',
  'garden',
  'play',
  'zone-complete',
  'complete'
]);
const VALID_ZONES = new Set<OceanZoneId>(ZONE_ORDER);
const VALID_ITEMS = new Set<GardenItemId>(ALL_COLLECTIBLES);
const VALID_THEMES = new Set<GardenThemeId>(GARDEN_THEME_ORDER);
const VALID_STAGE_KEYS = new Set<string>(
  ZONES.flatMap((z) => Array.from({ length: STAGES_PER_ZONE }, (_, s) => `${z.id}:${s}`))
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

function sanitizeZones(raw: unknown): OceanZoneId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<OceanZoneId>();
  const out: OceanZoneId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_ZONES.has(item as OceanZoneId) && !seen.has(item as OceanZoneId)) {
      seen.add(item as OceanZoneId);
      out.push(item as OceanZoneId);
    }
  }
  return out;
}

function sanitizeStageKeys(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_STAGE_KEYS.has(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function sanitizeStringList(raw: unknown, maxLen: number): string[] {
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

function sanitizeDiscovered(raw: unknown): GardenItemId[] {
  const base: GardenItemId[] = ['clownfish', 'fan-coral', 'kelp'];
  if (!Array.isArray(raw)) return base;
  const seen = new Set<GardenItemId>();
  const out: GardenItemId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_ITEMS.has(item as GardenItemId) && !seen.has(item as GardenItemId)) {
      seen.add(item as GardenItemId);
      out.push(item as GardenItemId);
    }
  }
  for (const starter of base) {
    if (!seen.has(starter)) out.push(starter);
  }
  return out;
}

function sanitizeGardenItems(raw: unknown): GardenPlacedItem[] {
  if (!Array.isArray(raw)) return createStarterGardenItems();
  const out: GardenPlacedItem[] = [];
  for (let i = 0; i < raw.length && out.length < MAX_GARDEN_ITEMS; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    if (typeof obj.itemId !== 'string' || !VALID_ITEMS.has(obj.itemId as GardenItemId)) continue;
    const pt = clampGardenPoint(
      clampNum(obj.xPct, 10, 90, 50),
      clampNum(obj.yPct, 18, 86, 60)
    );
    out.push({
      uid: typeof obj.uid === 'string' && obj.uid.length > 0 ? obj.uid.slice(0, 48) : `gi-${i}`,
      itemId: obj.itemId as GardenItemId,
      kind: obj.kind === 'creature' ? 'creature' : 'decor',
      xPct: pt.xPct,
      yPct: pt.yPct,
      scale: clampNum(obj.scale, 0.65, 1.4, 1),
      flipX: obj.flipX === true
    });
  }
  return out;
}

export function parseOceanProgress(rawJson: string | null): OceanProgressState | null {
  if (!rawJson) return null;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) return null;

    const base = createInitialOceanProgress(0);
    const screen =
      typeof obj.screen === 'string' && VALID_SCREENS.has(obj.screen as OceanScreen)
        ? (obj.screen as OceanScreen)
        : 'intro';
    const zoneIndex = clampInt(obj.zoneIndex, 0, ZONES.length - 1);
    const stageIndex = clampInt(obj.stageIndex, 0, STAGES_PER_ZONE - 1);
    const maxActions = getStageTargetActions(zoneIndex, stageIndex);
    const stageCompletedIds = sanitizeStringList(obj.stageCompletedIds, maxActions);
    const stageStep = Math.min(maxActions, Math.max(clampInt(obj.stageStep, 0, maxActions), stageCompletedIds.length));
    const discoveredItems = sanitizeDiscovered(obj.discoveredItems);
    const selectedGardenItem =
      typeof obj.selectedGardenItem === 'string' &&
      VALID_ITEMS.has(obj.selectedGardenItem as GardenItemId)
        ? (obj.selectedGardenItem as GardenItemId)
        : discoveredItems[0] ?? 'clownfish';
    const gardenTheme =
      typeof obj.gardenTheme === 'string' && VALID_THEMES.has(obj.gardenTheme as GardenThemeId)
        ? (obj.gardenTheme as GardenThemeId)
        : 'turquoise';

    return {
      ...base,
      version: 1,
      screen,
      zoneIndex,
      stageIndex,
      stageStep,
      stageCompletedIds,
      completedZones: sanitizeZones(obj.completedZones),
      completedStages: sanitizeStageKeys(obj.completedStages),
      discoveredItems,
      gardenItems: sanitizeGardenItems(obj.gardenItems),
      gardenTheme,
      gardenActionsInStage: clampInt(obj.gardenActionsInStage, 0, maxActions),
      selectedGardenItem,
      totalActionsCompleted: clampInt(obj.totalActionsCompleted, 0, getTotalMeaningfulActions()),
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

export function loadOceanProgress(explicitStorage?: Storage | null): OceanProgressState | null {
  const storage = getStorage(explicitStorage);
  if (!storage) return null;
  try {
    return parseOceanProgress(storage.getItem(OCEAN_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveOceanProgress(
  state: OceanProgressState,
  explicitStorage?: Storage | null
): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.setItem(OCEAN_STORAGE_KEY, JSON.stringify({ ...state, version: 1 }));
    return true;
  } catch {
    return false;
  }
}

export function clearOceanProgress(explicitStorage?: Storage | null): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.removeItem(OCEAN_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
