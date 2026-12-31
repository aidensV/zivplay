/* ZivPlay — Dapur Zivi: penyimpanan autosave lokal aman & tervalidasi */
import {
  RECIPES,
  RECIPE_ORDER,
  SAUCE_COLORS,
  STAGES_PER_RECIPE,
  TOPPING_ORDER
} from './kitchenData';
import {
  MAX_DECORATIONS_PER_PLATE,
  clampDecorationPoint,
  createInitialKitchenProgress,
  getStageTargetActions,
  getTotalMeaningfulActions
} from './kitchenRules';
import type {
  KitchenProgressState,
  KitchenScreen,
  PlacedDecoration,
  RecipeId,
  SauceColorId,
  SavedDishSnapshot,
  ToppingId
} from './types';

export const KITCHEN_STORAGE_KEY = 'zivplay:dapur-zivi:v1';

const VALID_SCREENS = new Set<KitchenScreen>([
  'intro',
  'recipes',
  'book',
  'play',
  'dish-complete',
  'complete'
]);
const VALID_RECIPES = new Set<RecipeId>(RECIPE_ORDER);
const VALID_TOPPINGS = new Set<ToppingId>(TOPPING_ORDER);
const VALID_SAUCES = new Set<SauceColorId>(Object.keys(SAUCE_COLORS) as SauceColorId[]);
const VALID_STAGE_KEYS = new Set<string>(
  RECIPES.flatMap((r) => Array.from({ length: STAGES_PER_RECIPE }, (_, s) => `${r.id}:${s}`))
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

function sanitizeRecipes(raw: unknown): RecipeId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<RecipeId>();
  const out: RecipeId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_RECIPES.has(item as RecipeId) && !seen.has(item as RecipeId)) {
      seen.add(item as RecipeId);
      out.push(item as RecipeId);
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

function sanitizeDecorations(raw: unknown): PlacedDecoration[] {
  if (!Array.isArray(raw)) return [];
  const out: PlacedDecoration[] = [];
  for (let i = 0; i < raw.length && out.length < MAX_DECORATIONS_PER_PLATE; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    if (typeof obj.topping !== 'string' || !VALID_TOPPINGS.has(obj.topping as ToppingId)) continue;
    const pt = clampDecorationPoint(
      clampNum(obj.xPct, 10, 90, 50),
      clampNum(obj.yPct, 10, 90, 50)
    );
    out.push({
      id: typeof obj.id === 'string' && obj.id.length > 0 ? obj.id.slice(0, 48) : `dec-${i}`,
      topping: obj.topping as ToppingId,
      xPct: pt.xPct,
      yPct: pt.yPct,
      scale: clampNum(obj.scale, 0.7, 1.35, 1),
      rotation: clampNum(obj.rotation, -45, 45, 0)
    });
  }
  return out;
}

function sanitizeSavedDishes(raw: unknown): Partial<Record<RecipeId, SavedDishSnapshot>> {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<RecipeId, SavedDishSnapshot>> = {};
  for (const recipeId of RECIPE_ORDER) {
    const entry = obj[recipeId];
    if (!entry || typeof entry !== 'object') continue;
    const d = entry as Record<string, unknown>;
    const sauceColor =
      typeof d.sauceColor === 'string' && VALID_SAUCES.has(d.sauceColor as SauceColorId)
        ? (d.sauceColor as SauceColorId)
        : RECIPES.find((r) => r.id === recipeId)?.sauceColor ?? 'honey';
    out[recipeId] = {
      recipeId,
      decorations: sanitizeDecorations(d.decorations),
      sauceColor,
      completedAt:
        typeof d.completedAt === 'number' && Number.isFinite(d.completedAt) ? d.completedAt : 0,
      cookCount: clampInt(d.cookCount, 1, 999)
    };
  }
  return out;
}

export function parseKitchenProgress(rawJson: string | null): KitchenProgressState | null {
  if (!rawJson) return null;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) return null;

    const base = createInitialKitchenProgress(0);
    const screen =
      typeof obj.screen === 'string' && VALID_SCREENS.has(obj.screen as KitchenScreen)
        ? (obj.screen as KitchenScreen)
        : 'intro';
    const recipeIndex = clampInt(obj.recipeIndex, 0, RECIPES.length - 1);
    const stageIndex = clampInt(obj.stageIndex, 0, STAGES_PER_RECIPE - 1);
    const maxActions = getStageTargetActions(recipeIndex, stageIndex);
    const stageCompletedIds = sanitizeStringList(obj.stageCompletedIds, maxActions);
    const draftDecorations = sanitizeDecorations(obj.draftDecorations);
    const rawStep = clampInt(obj.stageStep, 0, maxActions);
    const selectedTopping =
      typeof obj.selectedTopping === 'string' && VALID_TOPPINGS.has(obj.selectedTopping as ToppingId)
        ? (obj.selectedTopping as ToppingId)
        : RECIPES[recipeIndex].toppings[0] ?? null;

    return {
      ...base,
      version: 1,
      screen,
      recipeIndex,
      stageIndex,
      stageStep: Math.min(maxActions, Math.max(rawStep, stageCompletedIds.length)),
      stageCompletedIds,
      draftDecorations,
      selectedTopping,
      completedRecipes: sanitizeRecipes(obj.completedRecipes),
      completedStages: sanitizeStageKeys(obj.completedStages),
      savedDishes: sanitizeSavedDishes(obj.savedDishes),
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

export function loadKitchenProgress(explicitStorage?: Storage | null): KitchenProgressState | null {
  const storage = getStorage(explicitStorage);
  if (!storage) return null;
  try {
    return parseKitchenProgress(storage.getItem(KITCHEN_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveKitchenProgress(
  state: KitchenProgressState,
  explicitStorage?: Storage | null
): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.setItem(KITCHEN_STORAGE_KEY, JSON.stringify({ ...state, version: 1 }));
    return true;
  } catch {
    return false;
  }
}

export function clearKitchenProgress(explicitStorage?: Storage | null): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.removeItem(KITCHEN_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
