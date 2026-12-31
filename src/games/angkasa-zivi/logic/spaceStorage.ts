/* ZivPlay — Angkasa Zivi: autosave lokal aman & tervalidasi */
import { PLANETS, PLANET_ORDER, STAGES_PER_PLANET, TREASURE_ORDER } from './spaceData';
import {
  MAX_TREASURES_PER_PLANET,
  clampOrbitPoint,
  clampRocketPos,
  createInitialSpaceProgress,
  getSpaceStageTargetActions,
  getTotalSpaceMeaningfulActions
} from './spaceRules';
import type {
  PlacedTreasure,
  PlanetId,
  SavedPlanetSnapshot,
  SpaceProgressState,
  SpaceScreen,
  TreasureId
} from './types';

export const SPACE_STORAGE_KEY = 'zivplay:angkasa-zivi:v1';

const VALID_SCREENS = new Set<SpaceScreen>([
  'intro',
  'planets',
  'collection',
  'play',
  'planet-complete',
  'complete'
]);
const VALID_PLANETS = new Set<PlanetId>(PLANET_ORDER);
const VALID_TREASURES = new Set<TreasureId>(TREASURE_ORDER);
const VALID_STAGE_KEYS = new Set<string>(
  PLANETS.flatMap((p) => Array.from({ length: STAGES_PER_PLANET }, (_, s) => `${p.id}:${s}`))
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

function sanitizePlanets(raw: unknown): PlanetId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<PlanetId>();
  const out: PlanetId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_PLANETS.has(item as PlanetId) && !seen.has(item as PlanetId)) {
      seen.add(item as PlanetId);
      out.push(item as PlanetId);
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

function sanitizeTreasures(raw: unknown): PlacedTreasure[] {
  if (!Array.isArray(raw)) return [];
  const out: PlacedTreasure[] = [];
  for (let i = 0; i < raw.length && out.length < MAX_TREASURES_PER_PLANET; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    if (typeof obj.treasure !== 'string' || !VALID_TREASURES.has(obj.treasure as TreasureId)) continue;
    const pt = clampOrbitPoint(
      clampNum(obj.xPct, 10, 90, 50),
      clampNum(obj.yPct, 12, 88, 50)
    );
    out.push({
      id: typeof obj.id === 'string' && obj.id.length > 0 ? obj.id.slice(0, 48) : `tr-${i}`,
      treasure: obj.treasure as TreasureId,
      xPct: pt.xPct,
      yPct: pt.yPct,
      scale: clampNum(obj.scale, 0.7, 1.35, 1),
      rotation: clampNum(obj.rotation, -45, 45, 0)
    });
  }
  return out;
}

function sanitizeSavedPlanets(raw: unknown): Partial<Record<PlanetId, SavedPlanetSnapshot>> {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<PlanetId, SavedPlanetSnapshot>> = {};
  for (const planetId of PLANET_ORDER) {
    const entry = obj[planetId];
    if (!entry || typeof entry !== 'object') continue;
    const p = entry as Record<string, unknown>;
    out[planetId] = {
      planetId,
      treasures: sanitizeTreasures(p.treasures),
      creatureHelped: p.creatureHelped === true,
      constellationLit: p.constellationLit === true,
      visitedAt: typeof p.visitedAt === 'number' && Number.isFinite(p.visitedAt) ? p.visitedAt : 0,
      visitCount: clampInt(p.visitCount, 1, 999)
    };
  }
  return out;
}

export function parseSpaceProgress(rawJson: string | null): SpaceProgressState | null {
  if (!rawJson) return null;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) return null;

    const base = createInitialSpaceProgress(0);
    const screen =
      typeof obj.screen === 'string' && VALID_SCREENS.has(obj.screen as SpaceScreen)
        ? (obj.screen as SpaceScreen)
        : 'intro';
    const planetIndex = clampInt(obj.planetIndex, 0, PLANETS.length - 1);
    const stageIndex = clampInt(obj.stageIndex, 0, STAGES_PER_PLANET - 1);
    const maxActions = getSpaceStageTargetActions(planetIndex, stageIndex);
    const stageCompletedIds = sanitizeStringList(obj.stageCompletedIds, maxActions);
    const draftTreasures = sanitizeTreasures(obj.draftTreasures);
    const rawStep = clampInt(obj.stageStep, 0, maxActions);
    const selectedTreasure =
      typeof obj.selectedTreasure === 'string' && VALID_TREASURES.has(obj.selectedTreasure as TreasureId)
        ? (obj.selectedTreasure as TreasureId)
        : PLANETS[planetIndex].treasures[0] ?? null;

    const rawRocket =
      obj.rocketPos && typeof obj.rocketPos === 'object'
        ? (obj.rocketPos as Record<string, unknown>)
        : {};
    const rocketPos = clampRocketPos(
      clampNum(rawRocket.xPct, 8, 92, 10),
      clampNum(rawRocket.yPct, 12, 88, 50)
    );

    return {
      ...base,
      version: 1,
      screen,
      planetIndex,
      stageIndex,
      stageStep: Math.min(maxActions, Math.max(rawStep, stageCompletedIds.length)),
      stageCompletedIds,
      rocketPos,
      draftTreasures,
      selectedTreasure,
      completedPlanets: sanitizePlanets(obj.completedPlanets),
      completedStages: sanitizeStageKeys(obj.completedStages),
      helpedCreatures: sanitizePlanets(obj.helpedCreatures),
      savedPlanets: sanitizeSavedPlanets(obj.savedPlanets),
      totalActionsCompleted: clampInt(obj.totalActionsCompleted, 0, getTotalSpaceMeaningfulActions()),
      gentleMissStreak: clampInt(obj.gentleMissStreak, 0, 20),
      completedOnce: obj.completedOnce === true,
      playthroughCount: clampInt(obj.playthroughCount, 0, 999),
      updatedAt: typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) ? obj.updatedAt : 0
    };
  } catch {
    return null;
  }
}

export function loadSpaceProgress(explicitStorage?: Storage | null): SpaceProgressState | null {
  const storage = getStorage(explicitStorage);
  if (!storage) return null;
  try {
    return parseSpaceProgress(storage.getItem(SPACE_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveSpaceProgress(
  state: SpaceProgressState,
  explicitStorage?: Storage | null
): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.setItem(SPACE_STORAGE_KEY, JSON.stringify({ ...state, version: 1 }));
    return true;
  } catch {
    return false;
  }
}

export function clearSpaceProgress(explicitStorage?: Storage | null): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.removeItem(SPACE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
