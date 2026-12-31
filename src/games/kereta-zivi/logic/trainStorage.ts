/* ZivPlay — Kereta Jelajah Zivi: penyimpanan autosave lokal aman & tervalidasi */
import { ROUNDS_PER_STATION, STATIONS, STATION_ORDER } from './trainData';
import {
  createInitialTrainProgress,
  getRoundTargetActions,
  getTotalMeaningfulActions
} from './trainRules';
import type { StationId, TrainProgressState, TrainScreen } from './types';

export const TRAIN_STORAGE_KEY = 'zivplay:kereta-zivi:v1';

const VALID_SCREENS = new Set<TrainScreen>([
  'intro',
  'map',
  'play',
  'station-complete',
  'complete'
]);
const VALID_STATIONS = new Set<StationId>(STATION_ORDER);
const VALID_ROUND_KEYS = new Set<string>(
  STATIONS.flatMap((s) => Array.from({ length: ROUNDS_PER_STATION }, (_, r) => `${s.id}:${r}`))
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

function sanitizeStations(raw: unknown): StationId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<StationId>();
  const out: StationId[] = [];
  for (const item of raw) {
    if (
      typeof item === 'string' &&
      VALID_STATIONS.has(item as StationId) &&
      !seen.has(item as StationId)
    ) {
      seen.add(item as StationId);
      out.push(item as StationId);
    }
  }
  return out;
}

function sanitizeRoundKeys(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_ROUND_KEYS.has(item) && !seen.has(item)) {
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

export function parseTrainProgress(rawJson: string | null): TrainProgressState | null {
  if (!rawJson) return null;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) return null;

    const base = createInitialTrainProgress(0);
    const screen =
      typeof obj.screen === 'string' && VALID_SCREENS.has(obj.screen as TrainScreen)
        ? (obj.screen as TrainScreen)
        : 'intro';
    const stationIndex = clampInt(obj.stationIndex, 0, STATIONS.length - 1);
    const roundIndex = clampInt(obj.roundIndex, 0, ROUNDS_PER_STATION - 1);
    const maxActions = getRoundTargetActions(stationIndex, roundIndex);
    const roundCompletedIds = sanitizeStringList(obj.roundCompletedIds, maxActions);
    const roundStep = Math.min(maxActions, clampInt(obj.roundStep, 0, maxActions));
    const maxTotalActions = getTotalMeaningfulActions();

    return {
      ...base,
      version: 1,
      screen,
      stationIndex,
      roundIndex,
      roundStep: Math.max(roundStep, roundCompletedIds.length > maxActions ? maxActions : roundCompletedIds.length),
      roundCompletedIds,
      completedStations: sanitizeStations(obj.completedStations),
      completedRounds: sanitizeRoundKeys(obj.completedRounds),
      totalActionsCompleted: clampInt(obj.totalActionsCompleted, 0, maxTotalActions),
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

export function loadTrainProgress(explicitStorage?: Storage | null): TrainProgressState | null {
  const storage = getStorage(explicitStorage);
  if (!storage) return null;
  try {
    return parseTrainProgress(storage.getItem(TRAIN_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveTrainProgress(
  state: TrainProgressState,
  explicitStorage?: Storage | null
): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.setItem(TRAIN_STORAGE_KEY, JSON.stringify({ ...state, version: 1 }));
    return true;
  } catch {
    return false;
  }
}

export function clearTrainProgress(explicitStorage?: Storage | null): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.removeItem(TRAIN_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
