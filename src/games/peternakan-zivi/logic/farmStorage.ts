import { ANIMAL_ORDER, FARM_ACTIVITY_ORDER, TIME_OF_DAY_ORDER } from './farmData';
import {
  FEED_ROUNDS,
  GUESS_ROUNDS,
  TOTAL_MEANINGFUL_ACTIONS,
  createInitialProgress
} from './farmRules';
import type { AnimalId, FarmActivityId, FarmProgressState, FarmScreen, TimeOfDay } from './types';

export const FARM_STORAGE_KEY = 'zivplay:peternakan-zivi:v1';

const VALID_SCREENS = new Set<FarmScreen>(['intro', 'play', 'complete', 'explore']);
const VALID_ANIMALS = new Set<AnimalId>(ANIMAL_ORDER);
const VALID_TIMES = new Set<TimeOfDay>(TIME_OF_DAY_ORDER);
const VALID_FEED_SLOTS = new Set<string>(FEED_ROUNDS.flatMap((r) => r.map((entry) => entry.slotId)));
const TOTAL_GUESS = GUESS_ROUNDS.reduce((sum, r) => sum + r.length, 0);

function getStorage(explicit?: Storage | null): Storage | null {
  if (explicit !== undefined) return explicit;
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function sanitizeAnimals(raw: unknown): AnimalId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<AnimalId>();
  const out: AnimalId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_ANIMALS.has(item as AnimalId) && !seen.has(item as AnimalId)) {
      seen.add(item as AnimalId);
      out.push(item as AnimalId);
    }
  }
  return out;
}

function sanitizeFeedSlots(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_FEED_SLOTS.has(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function sanitizeCompleted(raw: unknown): Partial<Record<FarmActivityId, boolean>> {
  const out: Partial<Record<FarmActivityId, boolean>> = {};
  if (!raw || typeof raw !== 'object') return out;
  const rec = raw as Record<string, unknown>;
  for (const id of FARM_ACTIVITY_ORDER) {
    if (rec[id] === true) {
      out[id] = true;
    }
  }
  return out;
}

function clampInt(raw: unknown, min: number, max: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return min;
  return Math.max(min, Math.min(max, Math.floor(raw)));
}

export function parseFarmProgress(rawJson: string | null): FarmProgressState | null {
  if (!rawJson) return null;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) return null;

    const base = createInitialProgress(0);
    const screen =
      typeof obj.screen === 'string' && VALID_SCREENS.has(obj.screen as FarmScreen)
        ? (obj.screen as FarmScreen)
        : 'intro';
    const activityIndex = clampInt(obj.activityIndex, 0, FARM_ACTIVITY_ORDER.length - 1);
    const activityId = FARM_ACTIVITY_ORDER[activityIndex];
    const maxRound = activityId === 'guess' ? GUESS_ROUNDS.length - 1 : 1;
    const roundIndex = clampInt(obj.roundIndex, 0, maxRound);
    const guessMaxIdx =
      activityId === 'guess' ? Math.max(0, GUESS_ROUNDS[roundIndex].length - 1) : 0;

    return {
      ...base,
      version: 1,
      screen,
      activityIndex,
      roundIndex,
      completedActivities: sanitizeCompleted(obj.completedActivities),
      metAnimals: sanitizeAnimals(obj.metAnimals),
      guessIndex: clampInt(obj.guessIndex, 0, guessMaxIdx),
      guessSolved: clampInt(obj.guessSolved, 0, TOTAL_GUESS),
      fedSlots: sanitizeFeedSlots(obj.fedSlots),
      matchedFamilies: sanitizeAnimals(obj.matchedFamilies),
      sleepingAnimals: sanitizeAnimals(obj.sleepingAnimals),
      completedOnce: obj.completedOnce === true,
      exploreTime:
        typeof obj.exploreTime === 'string' && VALID_TIMES.has(obj.exploreTime as TimeOfDay)
          ? (obj.exploreTime as TimeOfDay)
          : 'morning',
      updatedAt:
        typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) ? obj.updatedAt : 0
    };
  } catch {
    return null;
  }
}

export function loadFarmProgress(explicitStorage?: Storage | null): FarmProgressState | null {
  const storage = getStorage(explicitStorage);
  if (!storage) return null;
  try {
    return parseFarmProgress(storage.getItem(FARM_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveFarmProgress(
  state: FarmProgressState,
  explicitStorage?: Storage | null
): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    const safeTotal = Math.max(0, TOTAL_MEANINGFUL_ACTIONS);
    if (safeTotal === 0) return false;
    storage.setItem(FARM_STORAGE_KEY, JSON.stringify({ ...state, version: 1 }));
    return true;
  } catch {
    return false;
  }
}

export function clearFarmProgress(explicitStorage?: Storage | null): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.removeItem(FARM_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
