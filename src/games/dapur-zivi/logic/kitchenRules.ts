/* ZivPlay — Dapur Zivi: generator tahap deterministik & aturan progres */
import {
  INGREDIENT_LABELS,
  INGREDIENT_ORDER,
  RECIPES,
  RECIPE_MAP,
  STAGES_PER_RECIPE,
  createSeededRng,
  getRecipeByIndex,
  makeStageKey,
  shuffleSeeded
} from './kitchenData';
import type {
  CookActionSpec,
  CookStageData,
  DecorateStageData,
  KitchenProgressState,
  KitchenProgressSummary,
  MixStageData,
  PickStageData,
  PlacedDecoration,
  PrepStageData,
  RecipeId,
  SavedDishSnapshot,
  StageData,
  StageMode,
  ToppingId
} from './types';

export const MIN_DECISIONS_PER_STAGE = 5;
export const MAX_DECISIONS_PER_STAGE = 6;
export const MAX_DECORATIONS_PER_PLATE = 14;

/** Estimasi realistis anak 4 tahun bermain santai tanpa timer: 5.5–7.5 detik per aksi bermakna */
export const SECONDS_PER_ACTION_FAST = 5.5;
export const SECONDS_PER_ACTION_TYPICAL = 6.5;
export const SECONDS_PER_ACTION_SLOW = 7.5;

/** Jumlah keputusan bermakna (5 atau 6) pada suatu resep & tahap */
export function getStageTargetActions(recipeIndex: number, stageIndex: number): 5 | 6 {
  if (recipeIndex <= 1) return stageIndex === 4 ? 6 : 5;
  return (recipeIndex + stageIndex) % 2 === 0 ? 6 : 5;
}

function buildPickStage(recipeIndex: number, count: 5 | 6): PickStageData {
  const rng = createSeededRng(1409 + recipeIndex * 113);
  const recipe = getRecipeByIndex(recipeIndex);
  const basePool = [...recipe.ingredients];
  const targets = basePool.slice(0, count);

  const distractorCount = recipeIndex < 3 ? 3 : 4;
  const distractors = shuffleSeeded(
    INGREDIENT_ORDER.filter((id) => !targets.includes(id)),
    rng
  ).slice(0, distractorCount);

  const shelf = shuffleSeeded([...targets, ...distractors], rng);
  return { mode: 'pick', targets, shelf };
}

function buildPrepStage(recipeIndex: number, count: 5 | 6): PrepStageData {
  const recipe = getRecipeByIndex(recipeIndex);
  // Setiap item di talenan dipotong / disiapkan (2–3 ketuk/geser terasa seru & memuaskan)
  const items = Array.from({ length: count }, (_, idx) => {
    const ingredient = recipe.ingredients[idx % recipe.ingredients.length];
    return {
      itemId: `prep-${recipeIndex}-${idx}`,
      ingredient,
      cutsRequired: idx === 0 && recipeIndex === 0 ? 2 : 2
    };
  });
  return { mode: 'prep', items };
}

function interpolateColor(hexA: string, hexB: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const parse = (hex: string) => {
    const clean = hex.replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const r = Math.round(r1 + (r2 - r1) * clamped);
  const g = Math.round(g1 + (g2 - g1) * clamped);
  const b = Math.round(b1 + (b2 - b1) * clamped);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function buildMixStage(recipeIndex: number, count: 5 | 6): MixStageData {
  const recipe = getRecipeByIndex(recipeIndex);
  const steps = Array.from({ length: count }, (_, idx) => {
    const ingredient = recipe.ingredients[idx % recipe.ingredients.length];
    const ratio = (idx + 1) / count;
    return {
      stepId: `mix-${recipeIndex}-${idx}`,
      ingredient,
      label: idx === count - 1 ? 'Aduk rata!' : `Campur ${INGREDIENT_LABELS[ingredient]}`,
      colorHex: interpolateColor(recipe.mixColorStart, recipe.mixColorEnd, ratio)
    };
  });
  return { mode: 'mix', steps };
}

function buildCookStage(recipeIndex: number, count: 5 | 6): CookStageData {
  const recipe = getRecipeByIndex(recipeIndex);
  const app = recipe.apparatus;

  const templates: Record<typeof app, CookActionSpec[]> = {
    pan: [
      { actionId: 'ck-0', kind: 'heat', targetLevel: 1, label: 'Nyalakan api kecil' },
      { actionId: 'ck-1', kind: 'stir', targetLevel: 2, label: 'Aduk hangat' },
      { actionId: 'ck-2', kind: 'flip', targetLevel: 2, label: 'Balik pelan!' },
      { actionId: 'ck-3', kind: 'season', targetLevel: 3, label: 'Beri rasa' },
      { actionId: 'ck-4', kind: 'heat', targetLevel: 2, label: 'Matangkan rata' },
      { actionId: 'ck-5', kind: 'steam', targetLevel: 1, label: 'Siap angkat!' }
    ],
    pot: [
      { actionId: 'ck-0', kind: 'heat', targetLevel: 1, label: 'Hangatkan panci' },
      { actionId: 'ck-1', kind: 'steam', targetLevel: 2, label: 'Tutup sebentar' },
      { actionId: 'ck-2', kind: 'stir', targetLevel: 2, label: 'Aduk kuah' },
      { actionId: 'ck-3', kind: 'season', targetLevel: 3, label: 'Tambah bumbu' },
      { actionId: 'ck-4', kind: 'steam', targetLevel: 3, label: 'Gelembung wangi' },
      { actionId: 'ck-5', kind: 'heat', targetLevel: 1, label: 'Siap sajikan!' }
    ],
    oven: [
      { actionId: 'ck-0', kind: 'heat', targetLevel: 1, label: 'Hangatkan oven' },
      { actionId: 'ck-1', kind: 'bake', targetLevel: 2, label: 'Masukkan loyang' },
      { actionId: 'ck-2', kind: 'bake', targetLevel: 2, label: 'Putar suhu sedang' },
      { actionId: 'ck-3', kind: 'steam', targetLevel: 3, label: 'Mengembang!' },
      { actionId: 'ck-4', kind: 'bake', targetLevel: 3, label: 'Cokelat keemasan' },
      { actionId: 'ck-5', kind: 'heat', targetLevel: 1, label: 'Keluarkan kue!' }
    ],
    freezer: [
      { actionId: 'ck-0', kind: 'chill', targetLevel: 1, label: 'Nyalakan dingin' },
      { actionId: 'ck-1', kind: 'stir', targetLevel: 2, label: 'Aduk lembut' },
      { actionId: 'ck-2', kind: 'chill', targetLevel: 2, label: 'Dinginkan lagi' },
      { actionId: 'ck-3', kind: 'scoop', targetLevel: 3, label: 'Ambil sendok es' },
      { actionId: 'ck-4', kind: 'scoop', targetLevel: 3, label: 'Tumpuk rapi' },
      { actionId: 'ck-5', kind: 'chill', targetLevel: 1, label: 'Es krim siap!' }
    ],
    grill: [
      { actionId: 'ck-0', kind: 'scoop', targetLevel: 1, label: 'Siapkan piring' },
      { actionId: 'ck-1', kind: 'season', targetLevel: 2, label: 'Susun rapi' },
      { actionId: 'ck-2', kind: 'flip', targetLevel: 2, label: 'Tukar posisi' },
      { actionId: 'ck-3', kind: 'season', targetLevel: 3, label: 'Percik saus' },
      { actionId: 'ck-4', kind: 'scoop', targetLevel: 3, label: 'Tambah warna' },
      { actionId: 'ck-5', kind: 'steam', targetLevel: 1, label: 'Cantik sekali!' }
    ]
  };

  const actions = templates[app].slice(0, count).map((a, idx) => ({
    ...a,
    actionId: `cook-${recipeIndex}-${idx}`,
    ingredientHint: recipe.ingredients[idx % recipe.ingredients.length]
  }));

  return { mode: 'cook', apparatus: app, actions };
}

function buildDecorateStage(recipeIndex: number, count: 5 | 6): DecorateStageData {
  const recipe = getRecipeByIndex(recipeIndex);
  return {
    mode: 'decorate',
    minToppings: count,
    maxToppings: MAX_DECORATIONS_PER_PLATE,
    availableToppings: [...recipe.toppings]
  };
}

const STAGE_CACHE = new Map<string, StageData>();

export function getStageMode(recipeIndex: number, stageIndex: number): StageMode {
  const recipe = getRecipeByIndex(recipeIndex);
  const safeStage = Math.max(0, Math.min(STAGES_PER_RECIPE - 1, Math.floor(stageIndex)));
  return recipe.stages[safeStage];
}

export function getStageData(recipeIndex: number, stageIndex: number): StageData {
  const rIdx = Math.max(0, Math.min(RECIPES.length - 1, Math.floor(recipeIndex)));
  const sIdx = Math.max(0, Math.min(STAGES_PER_RECIPE - 1, Math.floor(stageIndex)));
  const cacheKey = `${rIdx}:${sIdx}`;
  const cached = STAGE_CACHE.get(cacheKey);
  if (cached) return cached;

  const mode = getStageMode(rIdx, sIdx);
  const count = getStageTargetActions(rIdx, sIdx);
  let data: StageData;

  switch (mode) {
    case 'pick':
      data = buildPickStage(rIdx, count);
      break;
    case 'prep':
      data = buildPrepStage(rIdx, count);
      break;
    case 'mix':
      data = buildMixStage(rIdx, count);
      break;
    case 'cook':
      data = buildCookStage(rIdx, count);
      break;
    case 'decorate':
      data = buildDecorateStage(rIdx, count);
      break;
  }

  STAGE_CACHE.set(cacheKey, data);
  return data;
}

export function getTotalStages(): number {
  return RECIPES.length * STAGES_PER_RECIPE;
}

export function getTotalMeaningfulActions(): number {
  let total = 0;
  for (let r = 0; r < RECIPES.length; r += 1) {
    for (let s = 0; s < STAGES_PER_RECIPE; s += 1) {
      total += getStageTargetActions(r, s);
    }
  }
  return total;
}

export interface KitchenDurationEstimate {
  totalRecipes: number;
  totalStages: number;
  totalActions: number;
  minActionsPerStage: number;
  maxActionsPerStage: number;
  stageCounts: Record<StageMode, number>;
  estimatedMinutesFast: number;
  estimatedMinutesTypical: number;
  estimatedMinutesSlow: number;
}

export function estimateKitchenPlayDuration(): KitchenDurationEstimate {
  const stageCounts: Record<StageMode, number> = {
    pick: 0,
    prep: 0,
    mix: 0,
    cook: 0,
    decorate: 0
  };
  let minActionsPerStage = Infinity;
  let maxActionsPerStage = 0;
  let totalActions = 0;

  for (let r = 0; r < RECIPES.length; r += 1) {
    for (let s = 0; s < STAGES_PER_RECIPE; s += 1) {
      const m = getStageMode(r, s);
      const count = getStageTargetActions(r, s);
      stageCounts[m] += 1;
      totalActions += count;
      if (count < minActionsPerStage) minActionsPerStage = count;
      if (count > maxActionsPerStage) maxActionsPerStage = count;
    }
  }

  return {
    totalRecipes: RECIPES.length,
    totalStages: getTotalStages(),
    totalActions,
    minActionsPerStage,
    maxActionsPerStage,
    stageCounts,
    estimatedMinutesFast: Math.round(((totalActions * SECONDS_PER_ACTION_FAST) / 60) * 10) / 10,
    estimatedMinutesTypical: Math.round(((totalActions * SECONDS_PER_ACTION_TYPICAL) / 60) * 10) / 10,
    estimatedMinutesSlow: Math.round(((totalActions * SECONDS_PER_ACTION_SLOW) / 60) * 10) / 10
  };
}

export function createInitialKitchenProgress(now = Date.now()): KitchenProgressState {
  const firstRecipe = getRecipeByIndex(0);
  return {
    version: 1,
    screen: 'intro',
    recipeIndex: 0,
    stageIndex: 0,
    stageStep: 0,
    stageCompletedIds: [],
    draftDecorations: [],
    selectedTopping: firstRecipe.toppings[0] ?? null,
    completedRecipes: [],
    completedStages: [],
    savedDishes: {},
    totalActionsCompleted: 0,
    gentleMissStreak: 0,
    completedOnce: false,
    playthroughCount: 0,
    updatedAt: now
  };
}

export function addUniqueId<T extends string>(list: readonly T[], value: T): T[] {
  if (list.includes(value)) return [...list];
  return [...list, value];
}

export function clampDecorationPoint(xPct: number, yPct: number): { xPct: number; yPct: number } {
  // Pastikan hiasan tetap aman di dalam area piring (radius maks ~36% dari pusat 50,50)
  const dx = xPct - 50;
  const dy = yPct - 50;
  const dist = Math.hypot(dx, dy);
  const maxR = 35;
  if (dist <= maxR) {
    return {
      xPct: Math.round(xPct * 10) / 10,
      yPct: Math.round(yPct * 10) / 10
    };
  }
  const ratio = maxR / (dist || 1);
  return {
    xPct: Math.round((50 + dx * ratio) * 10) / 10,
    yPct: Math.round((50 + dy * ratio) * 10) / 10
  };
}

export function countCompletedActionsFromState(state: KitchenProgressState): number {
  let sum = 0;
  const completedSet = new Set(state.completedStages);
  for (let r = 0; r < RECIPES.length; r += 1) {
    const recipeId = RECIPES[r].id;
    for (let s = 0; s < STAGES_PER_RECIPE; s += 1) {
      if (completedSet.has(makeStageKey(recipeId, s))) {
        sum += getStageTargetActions(r, s);
      } else if (r === state.recipeIndex && s === state.stageIndex && state.screen === 'play') {
        const cap = getStageTargetActions(r, s);
        const rawStep =
          getStageMode(r, s) === 'decorate'
            ? Math.max(state.stageStep, state.draftDecorations.length)
            : state.stageStep;
        sum += Math.min(cap, Math.max(0, rawStep));
      }
    }
  }
  return sum;
}

export interface KitchenStepResult {
  next: KitchenProgressState;
  stageCompleted: boolean;
  recipeCompleted: boolean;
  journeyCompleted: boolean;
}

/** Memajukan progres 1 aksi pada tahap pick/prep/mix/cook secara idempoten */
export function recordCorrectStageStep(
  state: KitchenProgressState,
  stepId: string,
  now = Date.now()
): KitchenStepResult {
  const recipe = getRecipeByIndex(state.recipeIndex);
  const targetActions = getStageTargetActions(state.recipeIndex, state.stageIndex);
  const updatedIds = addUniqueId(state.stageCompletedIds, stepId);
  const isNew = updatedIds.length > state.stageCompletedIds.length;
  const nextStep = Math.min(targetActions, isNew ? state.stageStep + 1 : state.stageStep);

  const baseNext: KitchenProgressState = {
    ...state,
    stageStep: nextStep,
    stageCompletedIds: updatedIds,
    gentleMissStreak: 0,
    updatedAt: now
  };

  if (nextStep < targetActions) {
    return {
      next: {
        ...baseNext,
        totalActionsCompleted: Math.max(
          state.totalActionsCompleted,
          countCompletedActionsFromState(baseNext)
        )
      },
      stageCompleted: false,
      recipeCompleted: false,
      journeyCompleted: false
    };
  }

  // Tahap selesai!
  const stageKey = makeStageKey(recipe.id, state.stageIndex);
  const completedStages = addUniqueId(state.completedStages, stageKey);
  const isLastStage = state.stageIndex >= STAGES_PER_RECIPE - 1;

  if (!isLastStage) {
    const nextStageIdx = state.stageIndex + 1;
    const enteringDecorate = getStageMode(state.recipeIndex, nextStageIdx) === 'decorate';
    const afterStage: KitchenProgressState = {
      ...baseNext,
      stageIndex: nextStageIdx,
      stageStep: 0,
      stageCompletedIds: [],
      draftDecorations: enteringDecorate ? [] : state.draftDecorations,
      selectedTopping: enteringDecorate ? recipe.toppings[0] ?? null : state.selectedTopping,
      completedStages,
      updatedAt: now
    };
    return {
      next: {
        ...afterStage,
        totalActionsCompleted: Math.max(
          state.totalActionsCompleted,
          countCompletedActionsFromState(afterStage)
        )
      },
      stageCompleted: true,
      recipeCompleted: false,
      journeyCompleted: false
    };
  }

  // Jika dipanggil pada tahap akhir (decorate), delegasikan ke finalizeDecoratedDish
  return finalizeDecoratedDish(state, now);
}

/** Menambahkan 1 hiasan bebas ke piring dan autosave */
export function addDraftDecoration(
  state: KitchenProgressState,
  topping: ToppingId,
  xPct: number,
  yPct: number,
  now = Date.now()
): KitchenProgressState {
  if (state.draftDecorations.length >= MAX_DECORATIONS_PER_PLATE) {
    return { ...state, updatedAt: now };
  }
  const safe = clampDecorationPoint(xPct, yPct);
  const idx = state.draftDecorations.length;
  const seed = (idx * 37 + Math.round(safe.xPct * 3 + safe.yPct * 5)) % 24;
  const rotation = (seed - 12) * 1.4;
  const scale = 0.94 + ((idx * 7) % 5) * 0.04;

  const newDeco: PlacedDecoration = {
    id: `dec-${now}-${idx}`,
    topping,
    xPct: safe.xPct,
    yPct: safe.yPct,
    scale: Math.round(scale * 100) / 100,
    rotation: Math.round(rotation * 10) / 10
  };

  const draftDecorations = [...state.draftDecorations, newDeco];
  const target = getStageTargetActions(state.recipeIndex, state.stageIndex);
  const nextBase: KitchenProgressState = {
    ...state,
    draftDecorations,
    stageStep: Math.min(target, draftDecorations.length),
    selectedTopping: topping,
    gentleMissStreak: 0,
    updatedAt: now
  };
  return {
    ...nextBase,
    totalActionsCompleted: Math.max(
      state.totalActionsCompleted,
      countCompletedActionsFromState(nextBase)
    )
  };
}

/** Menghapus hiasan terakhir (Undo ramah anak 4 tahun) */
export function undoDraftDecoration(
  state: KitchenProgressState,
  now = Date.now()
): KitchenProgressState {
  if (state.draftDecorations.length === 0) return state;
  const draftDecorations = state.draftDecorations.slice(0, -1);
  const target = getStageTargetActions(state.recipeIndex, state.stageIndex);
  return {
    ...state,
    draftDecorations,
    stageStep: Math.min(target, draftDecorations.length),
    updatedAt: now
  };
}

/** Menyajikan sajian & menyimpan hasil hiasan anak ke Buku Resep */
export function finalizeDecoratedDish(
  state: KitchenProgressState,
  now = Date.now()
): KitchenStepResult {
  const recipe = getRecipeByIndex(state.recipeIndex);
  const targetActions = getStageTargetActions(state.recipeIndex, state.stageIndex);
  const stageKey = makeStageKey(recipe.id, state.stageIndex);
  const completedStages = addUniqueId(state.completedStages, stageKey);
  const completedRecipes = addUniqueId(state.completedRecipes, recipe.id);

  const prevDish = state.savedDishes[recipe.id];
  const savedSnapshot: SavedDishSnapshot = {
    recipeId: recipe.id,
    decorations: state.draftDecorations.map((d) => ({ ...d })),
    sauceColor: recipe.sauceColor,
    completedAt: now,
    cookCount: (prevDish?.cookCount ?? 0) + 1
  };

  const allRecipesDone = completedRecipes.length >= RECIPES.length;
  const isFinalRecipe = state.recipeIndex >= RECIPES.length - 1;
  const journeyCompleted = isFinalRecipe && allRecipesDone && !state.completedOnce;

  const afterRecipe: KitchenProgressState = {
    ...state,
    screen: 'dish-complete',
    stageStep: targetActions,
    completedStages,
    completedRecipes,
    savedDishes: {
      ...state.savedDishes,
      [recipe.id]: savedSnapshot
    },
    gentleMissStreak: 0,
    completedOnce: state.completedOnce || (isFinalRecipe && allRecipesDone),
    playthroughCount:
      isFinalRecipe && allRecipesDone ? state.playthroughCount + 1 : state.playthroughCount,
    updatedAt: now
  };

  return {
    next: {
      ...afterRecipe,
      totalActionsCompleted: Math.max(
        state.totalActionsCompleted,
        countCompletedActionsFromState(afterRecipe)
      )
    },
    stageCompleted: true,
    recipeCompleted: true,
    journeyCompleted
  };
}

export function recordKitchenGentleMiss(
  state: KitchenProgressState,
  now = Date.now()
): KitchenProgressState {
  return {
    ...state,
    gentleMissStreak: state.gentleMissStreak + 1,
    updatedAt: now
  };
}

export function advanceAfterDishComplete(
  state: KitchenProgressState,
  now = Date.now()
): KitchenProgressState {
  const isLastRecipe = state.recipeIndex >= RECIPES.length - 1;
  if (isLastRecipe) {
    return {
      ...state,
      screen: 'complete',
      completedOnce: true,
      updatedAt: now
    };
  }
  const nextIndex = state.recipeIndex + 1;
  const nextRecipe = getRecipeByIndex(nextIndex);
  return {
    ...state,
    screen: 'play',
    recipeIndex: nextIndex,
    stageIndex: 0,
    stageStep: 0,
    stageCompletedIds: [],
    draftDecorations: [],
    selectedTopping: nextRecipe.toppings[0] ?? null,
    gentleMissStreak: 0,
    updatedAt: now
  };
}

export function startRecipePlay(
  state: KitchenProgressState,
  recipeIndex: number,
  now = Date.now(),
  forceRestartRecipe = false
): KitchenProgressState {
  const safeIdx = Math.max(0, Math.min(RECIPES.length - 1, Math.floor(recipeIndex)));
  const recipe = getRecipeByIndex(safeIdx);
  const target = getStageTargetActions(safeIdx, state.stageIndex);
  const recipeDone = state.completedRecipes.includes(recipe.id);
  const isSameInProgress =
    !forceRestartRecipe &&
    state.recipeIndex === safeIdx &&
    !recipeDone &&
    (state.stageStep < target || getStageMode(safeIdx, state.stageIndex) === 'decorate');

  if (isSameInProgress) {
    return {
      ...state,
      screen: 'play',
      selectedTopping: state.selectedTopping ?? recipe.toppings[0] ?? null,
      gentleMissStreak: 0,
      updatedAt: now
    };
  }

  let startStage = 0;
  if (!recipeDone && !forceRestartRecipe) {
    const firstOpen = Array.from({ length: STAGES_PER_RECIPE }, (_, s) => s).find(
      (s) => !state.completedStages.includes(makeStageKey(recipe.id, s))
    );
    startStage = firstOpen ?? 0;
  }

  return {
    ...state,
    screen: 'play',
    recipeIndex: safeIdx,
    stageIndex: startStage,
    stageStep: 0,
    stageCompletedIds: [],
    draftDecorations: [],
    selectedTopping: recipe.toppings[0] ?? null,
    gentleMissStreak: 0,
    updatedAt: now
  };
}

/** Main lagi perjalanan baru (tetap mempertahankan opsi: reset progres tapi bisa simpan buku resep bila diminta) */
export function restartKitchenJourney(
  now = Date.now(),
  preserveSavedDishes?: Partial<Record<RecipeId, SavedDishSnapshot>>
): KitchenProgressState {
  return {
    ...createInitialKitchenProgress(now),
    screen: 'play',
    savedDishes: preserveSavedDishes ? { ...preserveSavedDishes } : {}
  };
}

export function canAcceptKitchenTap(params: {
  busy: boolean;
  now: number;
  lastTapAt: number;
  cooldownMs?: number;
}): boolean {
  if (params.busy) return false;
  const minGap = params.cooldownMs ?? 120;
  return params.now - params.lastTapAt >= minGap;
}

export function isRecipeUnlocked(state: KitchenProgressState, recipeIndex: number): boolean {
  if (recipeIndex <= 0) return true;
  if (state.completedOnce) return true;
  const prev = getRecipeByIndex(recipeIndex - 1);
  return (
    recipeIndex <= state.recipeIndex ||
    state.completedRecipes.includes(prev.id) ||
    state.completedRecipes.includes(getRecipeByIndex(recipeIndex).id)
  );
}

export function summarizeKitchenProgress(state: KitchenProgressState): KitchenProgressSummary {
  const totalMeaningfulActions = getTotalMeaningfulActions();
  const totalStages = getTotalStages();
  const recipe = getRecipeByIndex(state.recipeIndex);
  const completedRecipeCount = state.completedRecipes.filter((id) => Boolean(RECIPE_MAP[id])).length;
  const savedDishCount = Object.keys(state.savedDishes).filter((id) =>
    Boolean(RECIPE_MAP[id as RecipeId])
  ).length;

  const hasAnyProgress =
    state.completedStages.length > 0 ||
    state.completedRecipes.length > 0 ||
    state.stageStep > 0 ||
    state.draftDecorations.length > 0 ||
    state.recipeIndex > 0 ||
    state.stageIndex > 0;

  return {
    completedRecipeCount,
    totalRecipes: RECIPES.length,
    completedStageCount: state.completedStages.length,
    totalStages,
    savedDishCount,
    totalActionsCompleted: Math.min(
      totalMeaningfulActions,
      Math.max(state.totalActionsCompleted, countCompletedActionsFromState(state))
    ),
    totalMeaningfulActions,
    hasInProgress: hasAnyProgress && !state.completedOnce,
    completedOnce: state.completedOnce,
    currentRecipeName: recipe.name,
    currentRecipeIndex: state.recipeIndex
  };
}
