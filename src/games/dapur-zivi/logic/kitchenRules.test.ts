import { describe, expect, it } from 'vitest';
import type { KitchenProgressState } from './types';
import { RECIPES, STAGES_PER_RECIPE } from './kitchenData';
import {
  MAX_DECORATIONS_PER_PLATE,
  addDraftDecoration,
  advanceAfterDishComplete,
  canAcceptKitchenTap,
  clampDecorationPoint,
  createInitialKitchenProgress,
  estimateKitchenPlayDuration,
  finalizeDecoratedDish,
  getStageData,
  getStageTargetActions,
  recordCorrectStageStep,
  recordKitchenGentleMiss,
  restartKitchenJourney,
  startRecipePlay,
  summarizeKitchenProgress,
  undoDraftDecoration
} from './kitchenRules';
import {
  KITCHEN_STORAGE_KEY,
  clearKitchenProgress,
  loadKitchenProgress,
  parseKitchenProgress,
  saveKitchenProgress
} from './kitchenStorage';

function createMockStorage(throwOn?: 'get' | 'set' | 'remove'): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      if (throwOn === 'get') throw new Error('storage blocked');
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      if (throwOn === 'remove') throw new Error('storage blocked');
      map.delete(key);
    },
    setItem(key: string, value: string) {
      if (throwOn === 'set') throw new Error('quota exceeded');
      map.set(key, value);
    }
  };
}

describe('Dapur Zivi — struktur 12 resep & estimasi durasi 30-40 menit aktif', () => {
  it('menyediakan 12 resep x 5 tahap dengan 5-6 keputusan per tahap', () => {
    const est = estimateKitchenPlayDuration();
    expect(est.totalRecipes).toBe(12);
    expect(est.totalStages).toBe(60);
    expect(est.minActionsPerStage).toBe(5);
    expect(est.maxActionsPerStage).toBe(6);
    expect(est.totalActions).toBeGreaterThanOrEqual(300);
    expect(est.totalActions).toBeLessThanOrEqual(360);

    // Estimasi realistis anak 4 tahun (6.5 dtk/aksi tanpa timer buatan) -> 30-40 menit
    expect(est.estimatedMinutesTypical).toBeGreaterThanOrEqual(30);
    expect(est.estimatedMinutesTypical).toBeLessThanOrEqual(40);

    expect(est.stageCounts.pick).toBe(12);
    expect(est.stageCounts.prep).toBe(12);
    expect(est.stageCounts.mix).toBe(12);
    expect(est.stageCounts.cook).toBe(12);
    expect(est.stageCounts.decorate).toBe(12);
  });

  it('menghasilkan data tahap valid untuk seluruh 60 tahap', () => {
    for (let r = 0; r < RECIPES.length; r += 1) {
      for (let s = 0; s < STAGES_PER_RECIPE; s += 1) {
        const expectedCount = getStageTargetActions(r, s);
        const data = getStageData(r, s);

        switch (data.mode) {
          case 'pick':
            expect(data.targets).toHaveLength(expectedCount);
            expect(data.shelf.length).toBeGreaterThanOrEqual(expectedCount + 3);
            for (const target of data.targets) {
              expect(data.shelf).toContain(target);
            }
            break;
          case 'prep':
            expect(data.items).toHaveLength(expectedCount);
            break;
          case 'mix':
            expect(data.steps).toHaveLength(expectedCount);
            break;
          case 'cook':
            expect(data.actions).toHaveLength(expectedCount);
            break;
          case 'decorate':
            expect(data.minToppings).toBe(expectedCount);
            expect(data.availableToppings.length).toBeGreaterThanOrEqual(8);
            expect(data.maxToppings).toBe(MAX_DECORATIONS_PER_PLATE);
            break;
        }
      }
    }
  });
});

describe('Dapur Zivi — alur penuh memasak, menghias bebas, tamat & main lagi', () => {
  it('menyelesaikan 12 resep lengkap hingga tamat dan menyimpan hasil hiasan anak', () => {
    let state = startRecipePlay(createInitialKitchenProgress(100), 0, 100);

    // Cek idempotensi langkah duplikat
    const first = recordCorrectStageStep(state, 'pick-0', 110);
    expect(first.next.stageStep).toBe(1);
    const dup = recordCorrectStageStep(first.next, 'pick-0', 115);
    expect(dup.next.stageStep).toBe(1);
    state = first.next;

    for (let recipeIdx = 0; recipeIdx < RECIPES.length; recipeIdx += 1) {
      const recipe = RECIPES[recipeIdx];
      expect(state.recipeIndex).toBe(recipeIdx);

      // Tahap 0..3: pick, prep, mix, cook
      while (state.stageIndex < 4) {
        const curStage = state.stageIndex;
        const target = getStageTargetActions(recipeIdx, curStage);
        while (state.stageIndex === curStage && state.stageStep < target) {
          const res = recordCorrectStageStep(
            state,
            `r${recipeIdx}-s${curStage}-i${state.stageStep}`,
            200 + recipeIdx * 100 + curStage * 10 + state.stageStep
          );
          state = res.next;
        }
      }

      // Tahap 4: hias bebas dengan posisi berbeda tiap resep
      expect(state.stageIndex).toBe(4);
      const minTop = getStageTargetActions(recipeIdx, 4);
      for (let d = 0; d < minTop; d += 1) {
        state = addDraftDecoration(
          state,
          recipe.toppings[d % recipe.toppings.length],
          32 + (d * 7) % 36,
          30 + (d * 11) % 36,
          500 + recipeIdx * 50 + d
        );
      }

      // Pastikan posisi hiasan dan jumlah tepat
      expect(state.draftDecorations).toHaveLength(minTop);

      // Sajikan & simpan ke Buku Resep
      const served = finalizeDecoratedDish(state, 900 + recipeIdx);
      expect(served.recipeCompleted).toBe(true);
      state = served.next;
      expect(state.screen).toBe('dish-complete');

      const saved = state.savedDishes[recipe.id];
      expect(saved).toBeDefined();
      expect(saved?.decorations).toHaveLength(minTop);
      expect(saved?.decorations[0].topping).toBe(recipe.toppings[0]);
      expect(saved?.cookCount).toBe(1);

      state = advanceAfterDishComplete(state, 1000 + recipeIdx);
    }

    expect(state.screen).toBe('complete');
    expect(state.completedRecipes).toHaveLength(12);
    expect(state.completedStages).toHaveLength(60);
    expect(Object.keys(state.savedDishes)).toHaveLength(12);
    expect(state.completedOnce).toBe(true);
    expect(state.playthroughCount).toBe(1);

    // Main lagi sambil mempertahankan koleksi buku resep (atau kosong)
    const replayKeepBook = restartKitchenJourney(2000, state.savedDishes);
    expect(replayKeepBook.screen).toBe('play');
    expect(replayKeepBook.recipeIndex).toBe(0);
    expect(replayKeepBook.completedRecipes).toEqual([]);
    expect(Object.keys(replayKeepBook.savedDishes)).toHaveLength(12);
  });

  it('membatasi hiasan di dalam area piring, mendukung undo, dan melindungi double tap', () => {
    const clamped = clampDecorationPoint(98, 2);
    const dist = Math.hypot(clamped.xPct - 50, clamped.yPct - 50);
    expect(dist).toBeLessThanOrEqual(35.1);

    let state = {
      ...startRecipePlay(createInitialKitchenProgress(10), 0, 10),
      stageIndex: 4,
      stageStep: 0
    };
    state = addDraftDecoration(state, 'top-strawberry', 42, 46, 20);
    state = addDraftDecoration(state, 'top-star', 60, 52, 30);
    expect(state.draftDecorations).toHaveLength(2);
    state = undoDraftDecoration(state, 40);
    expect(state.draftDecorations).toHaveLength(1);
    expect(state.draftDecorations[0].topping).toBe('top-strawberry');

    const miss1 = recordKitchenGentleMiss(state, 50);
    expect(miss1.gentleMissStreak).toBe(1);
    expect(canAcceptKitchenTap({ busy: false, now: 1000, lastTapAt: 0 })).toBe(true);
    expect(canAcceptKitchenTap({ busy: false, now: 1050, lastTapAt: 1000 })).toBe(false);
    expect(canAcceptKitchenTap({ busy: true, now: 2000, lastTapAt: 1000 })).toBe(false);
  });
});

describe('Dapur Zivi — autosave, pemulihan, dan proteksi storage rusak', () => {
  it('menyimpan dan memuat ulang progres beserta hiasan anak di Buku Resep', () => {
    const storage = createMockStorage();
    let state: KitchenProgressState = {
      ...startRecipePlay(createInitialKitchenProgress(100), 2, 100),
      stageIndex: 4,
      stageStep: 0,
      completedRecipes: ['sate-buah', 'salad-kebun'],
      completedStages: ['sate-buah:0', 'sate-buah:1', 'sate-buah:2', 'sate-buah:3', 'sate-buah:4']
    };
    state = addDraftDecoration(state, 'top-cheese', 44, 48, 120);
    state = addDraftDecoration(state, 'top-heart', 58, 54, 130);
    const savedDish = {
      recipeId: 'sate-buah' as const,
      decorations: [
        { id: 'd1', topping: 'top-strawberry' as const, xPct: 40, yPct: 45, scale: 1.02, rotation: -6 }
      ],
      sauceColor: 'honey' as const,
      completedAt: 99,
      cookCount: 2
    };
    const toSave = {
      ...state,
      completedRecipes: [...state.completedRecipes],
      completedStages: [...state.completedStages],
      savedDishes: { 'sate-buah': savedDish }
    };

    expect(saveKitchenProgress(toSave, storage)).toBe(true);
    const loaded = loadKitchenProgress(storage);
    expect(loaded).not.toBeNull();
    expect(loaded?.recipeIndex).toBe(2);
    expect(loaded?.stageIndex).toBe(4);
    expect(loaded?.draftDecorations).toHaveLength(2);
    expect(loaded?.savedDishes['sate-buah']?.decorations[0].xPct).toBe(40);
    expect(loaded?.savedDishes['sate-buah']?.decorations[0].topping).toBe('top-strawberry');

    const summary = summarizeKitchenProgress(loaded!);
    expect(summary.completedRecipeCount).toBe(2);
    expect(summary.savedDishCount).toBe(1);
    expect(summary.hasInProgress).toBe(true);

    expect(clearKitchenProgress(storage)).toBe(true);
    expect(storage.getItem(KITCHEN_STORAGE_KEY)).toBeNull();
  });

  it('menangani JSON rusak, versi salah, dan error storage dengan aman', () => {
    expect(parseKitchenProgress('not json{')).toBeNull();
    expect(parseKitchenProgress(JSON.stringify({ version: 99 }))).toBeNull();

    const sanitized = parseKitchenProgress(
      JSON.stringify({
        version: 1,
        screen: 'invalid-screen',
        recipeIndex: 99,
        stageIndex: -4,
        completedRecipes: ['sate-buah', 'unknown-dish', 'sate-buah'],
        draftDecorations: [
          { id: 'ok', topping: 'top-star', xPct: 999, yPct: -50, scale: 9, rotation: 999 },
          { id: 'bad', topping: 'not-a-topping', xPct: 50, yPct: 50 }
        ]
      })
    );
    expect(sanitized).not.toBeNull();
    expect(sanitized?.screen).toBe('intro');
    expect(sanitized?.recipeIndex).toBe(11);
    expect(sanitized?.stageIndex).toBe(0);
    expect(sanitized?.completedRecipes).toEqual(['sate-buah']);
    expect(sanitized?.draftDecorations).toHaveLength(1);
    expect(sanitized?.draftDecorations[0].topping).toBe('top-star');
    expect(sanitized?.draftDecorations[0].scale).toBeLessThanOrEqual(1.35);

    expect(saveKitchenProgress(createInitialKitchenProgress(0), createMockStorage('set'))).toBe(false);
    expect(loadKitchenProgress(createMockStorage('get'))).toBeNull();
    expect(clearKitchenProgress(createMockStorage('remove'))).toBe(false);
  });
});
