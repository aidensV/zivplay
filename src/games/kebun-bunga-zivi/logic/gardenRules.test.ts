import { describe, expect, it } from 'vitest';
import { FLOWERS, STAGES_PER_CHAPTER } from './gardenData';
import {
  MAX_BOUQUET_ITEMS,
  addDraftBouquetItem,
  advanceAfterChapterComplete,
  canAcceptGardenTap,
  clampBouquetPoint,
  createInitialGardenProgress,
  estimateGardenPlayDuration,
  finalizeBouquetChapter,
  getGardenStageData,
  getGardenStageTargetActions,
  recordGardenGentleMiss,
  recordGardenStageStep,
  restartGardenJourney,
  setBouquetRibbon,
  setBouquetWrap,
  setGardenBedStyle,
  startChapterPlay,
  summarizeGardenProgress,
  undoDraftBouquetItem
} from './gardenRules';
import {
  GARDEN_STORAGE_KEY,
  clearGardenProgress,
  loadGardenProgress,
  parseGardenProgress,
  saveGardenProgress
} from './gardenStorage';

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
      if (throwOn === 'get') throw new Error('blocked');
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      if (throwOn === 'remove') throw new Error('blocked');
      map.delete(key);
    },
    setItem(key: string, value: string) {
      if (throwOn === 'set') throw new Error('quota');
      map.set(key, value);
    }
  };
}

describe('Kebun Bunga Zivi — struktur 12 bunga & estimasi durasi 30-40 menit', () => {
  it('menyediakan 12 bunga x 5 tahap dengan 320-360 aksi bermakna', () => {
    const est = estimateGardenPlayDuration();
    expect(est.totalChapters).toBe(12);
    expect(est.totalStages).toBe(60);
    expect(est.minActionsPerStage).toBe(5);
    expect(est.maxActionsPerStage).toBe(6);
    expect(est.totalActions).toBeGreaterThanOrEqual(320);
    expect(est.totalActions).toBeLessThanOrEqual(360);
    expect(est.estimatedMinutesTypical).toBeGreaterThanOrEqual(30);
    expect(est.estimatedMinutesTypical).toBeLessThanOrEqual(40);
    expect(est.stageCounts.design).toBe(12);
    expect(est.stageCounts.plant).toBe(12);
    expect(est.stageCounts.water).toBe(12);
    expect(est.stageCounts.pollinate).toBe(12);
    expect(est.stageCounts.bouquet).toBe(12);
  });

  it('menghasilkan data tahap valid untuk seluruh 60 tahap', () => {
    for (let c = 0; c < FLOWERS.length; c += 1) {
      for (let s = 0; s < STAGES_PER_CHAPTER; s += 1) {
        const count = getGardenStageTargetActions(c, s);
        const data = getGardenStageData(c, s);
        switch (data.mode) {
          case 'design':
            expect(data.slots).toHaveLength(count);
            break;
          case 'plant':
            expect(data.plots).toHaveLength(count);
            break;
          case 'water':
            expect(data.plots).toHaveLength(count);
            break;
          case 'pollinate':
            expect(data.flights).toHaveLength(count);
            expect(data.flowers).toHaveLength(6);
            break;
          case 'bouquet':
            expect(data.minItems).toBe(count);
            expect(data.maxItems).toBe(MAX_BOUQUET_ITEMS);
            expect(data.availableFlowers.length).toBeGreaterThanOrEqual(4);
            break;
        }
      }
    }
  });
});

describe('Kebun Bunga Zivi — alur penuh 12 bunga, buket tersimpan & ulang', () => {
  it('menyelesaikan seluruh 12 bunga dan menyimpan buket ke galeri', () => {
    let state = startChapterPlay(createInitialGardenProgress(10), 0, 10);

    // Idempotensi double-step
    const first = recordGardenStageStep(state, 'dup-1', 20);
    expect(first.next.stageStep).toBe(1);
    const dup = recordGardenStageStep(first.next, 'dup-1', 25);
    expect(dup.next.stageStep).toBe(1);
    state = first.next;

    for (let cIdx = 0; cIdx < FLOWERS.length; cIdx += 1) {
      const f = FLOWERS[cIdx];
      expect(state.chapterIndex).toBe(cIdx);

      // Tahap 0..3: design, plant, water, pollinate
      while (state.stageIndex < 4) {
        const curStage = state.stageIndex;
        const target = getGardenStageTargetActions(cIdx, curStage);
        while (state.stageIndex === curStage && state.stageStep < target) {
          state = recordGardenStageStep(state, `c${cIdx}-s${curStage}-${state.stageStep}`, 100 + cIdx * 10 + curStage).next;
        }
      }

      // Tahap 4: rangkai buket
      expect(state.stageIndex).toBe(4);
      state = setBouquetWrap(state, 'blush', 200);
      state = setBouquetRibbon(state, 'gold', 205);
      const minItems = getGardenStageTargetActions(cIdx, 4);
      for (let i = 0; i < minItems; i += 1) {
        state = addDraftBouquetItem(state, i === 0 ? 'charm' : 'flower', i === 0 ? 'leaf' : f.id, 30 + i * 7, 30 + (i % 3) * 8, 220 + i);
      }
      const saved = finalizeBouquetChapter(state, 300 + cIdx);
      expect(saved.chapterCompleted).toBe(true);
      state = saved.next;
      expect(state.screen).toBe('chapter-complete');
      expect(state.savedBouquets[f.id]?.wrapColor).toBe('blush');
      expect(state.savedBouquets[f.id]?.items).toHaveLength(minItems);

      state = advanceAfterChapterComplete(state, 400 + cIdx);
    }

    expect(state.screen).toBe('complete');
    expect(state.completedChapters).toHaveLength(12);
    expect(state.completedStages).toHaveLength(60);
    expect(Object.keys(state.savedBouquets)).toHaveLength(12);
    expect(state.completedOnce).toBe(true);
    expect(state.playthroughCount).toBe(1);

    const replayed = restartGardenJourney(900, state.savedBouquets);
    expect(replayed.screen).toBe('play');
    expect(replayed.completedChapters).toEqual([]);
    expect(Object.keys(replayed.savedBouquets)).toHaveLength(12);
  });

  it('mendukung clamp buket, undo, ganti bingkai petak, gentle miss', () => {
    const pt = clampBouquetPoint(120, -10);
    expect(pt.xPct).toBeLessThanOrEqual(82);
    expect(pt.yPct).toBeGreaterThanOrEqual(14);

    let s = { ...startChapterPlay(createInitialGardenProgress(0), 0, 0), stageIndex: 4 };
    s = setGardenBedStyle(s, 'bamboo', 1);
    expect(s.selectedBedStyle).toBe('bamboo');
    s = addDraftBouquetItem(s, 'flower', 'mawar', 50, 40, 2);
    s = addDraftBouquetItem(s, 'charm', 'butterfly', 60, 32, 3);
    expect(s.draftBouquetItems).toHaveLength(2);
    s = undoDraftBouquetItem(s, 4);
    expect(s.draftBouquetItems).toHaveLength(1);

    const miss = recordGardenGentleMiss(s, 5);
    expect(miss.gentleMissStreak).toBe(1);
    expect(canAcceptGardenTap({ busy: false, now: 1000, lastTapAt: 0 })).toBe(true);
    expect(canAcceptGardenTap({ busy: false, now: 1050, lastTapAt: 1000 })).toBe(false);
  });
});

describe('Kebun Bunga Zivi — autosave & sanitasi storage rusak', () => {
  it('menyimpan, memuat ulang, dan membersihkan progres', () => {
    const storage = createMockStorage();
    let s = startChapterPlay(createInitialGardenProgress(5), 3, 5);
    s = setBouquetWrap(s, 'lavender', 6);
    s = addDraftBouquetItem(s, 'flower', 'melati', 50, 38, 7);
    expect(saveGardenProgress(s, storage)).toBe(true);

    const loaded = loadGardenProgress(storage);
    expect(loaded?.chapterIndex).toBe(3);
    expect(loaded?.draftWrapColor).toBe('lavender');
    expect(loaded?.draftBouquetItems).toHaveLength(1);

    const sum = summarizeGardenProgress(loaded!);
    expect(sum.hasInProgress).toBe(true);
    expect(sum.totalChapters).toBe(12);

    expect(clearGardenProgress(storage)).toBe(true);
    expect(storage.getItem(GARDEN_STORAGE_KEY)).toBeNull();
  });

  it('menangani JSON rusak dan error storage dengan aman', () => {
    expect(parseGardenProgress('{bad')).toBeNull();
    expect(parseGardenProgress(JSON.stringify({ version: 2 }))).toBeNull();

    const clean = parseGardenProgress(
      JSON.stringify({
        version: 1,
        screen: 'unknown',
        chapterIndex: 999,
        stageIndex: -5,
        completedChapters: ['mawar', 'invalid', 'mawar'],
        draftBouquetItems: [
          { id: 'ok', kind: 'flower', itemId: 'tulip', xPct: 999, yPct: -20, scale: 9, rotation: 999 },
          { id: 'bad', kind: 'flower', itemId: 'not-a-flower', xPct: 50, yPct: 40 }
        ]
      })
    );
    expect(clean?.screen).toBe('intro');
    expect(clean?.chapterIndex).toBe(11);
    expect(clean?.stageIndex).toBe(0);
    expect(clean?.completedChapters).toEqual(['mawar']);
    expect(clean?.draftBouquetItems).toHaveLength(1);
    expect(clean?.draftBouquetItems[0].scale).toBeLessThanOrEqual(1.35);

    expect(saveGardenProgress(createInitialGardenProgress(0), createMockStorage('set'))).toBe(false);
    expect(loadGardenProgress(createMockStorage('get'))).toBeNull();
    expect(clearGardenProgress(createMockStorage('remove'))).toBe(false);
  });
});
