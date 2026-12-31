import { describe, expect, it } from 'vitest';
import { ART_THEMES, STAGES_PER_THEME } from './studioData';
import {
  advanceAfterArtComplete,
  advanceStudioStage,
  applyFillRegion,
  commitFreehandStroke,
  createInitialStudioProgress,
  estimateSerializedBytes,
  estimateStudioPlayDuration,
  finalizeArtworkToGallery,
  getStudioStageTargetActions,
  placeStamp,
  placeSticker,
  restartStudioJourney,
  selectBadge,
  selectFrameStyle,
  simplifyAndCompactPoints,
  startThemePlay,
  strokeToSvgPath,
  summarizeStudioProgress,
  undoLastCanvasAction
} from './studioRules';
import {
  STUDIO_STORAGE_KEY,
  clearStudioProgress,
  loadStudioProgress,
  parseStudioProgress,
  saveStudioProgress
} from './studioStorage';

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

describe('Studio Lukis Zivi — struktur 12 tema & estimasi durasi 30-40 menit', () => {
  it('memiliki 12 tema x 5 tahap dengan 320-360 aksi bermakna (~30-40 menit)', () => {
    const est = estimateStudioPlayDuration();
    expect(est.totalThemes).toBe(12);
    expect(est.totalStages).toBe(60);
    expect(est.minActionsPerStage).toBe(5);
    expect(est.maxActionsPerStage).toBe(6);
    expect(est.totalActions).toBeGreaterThanOrEqual(320);
    expect(est.totalActions).toBeLessThanOrEqual(360);
    expect(est.estimatedMinutesTypical).toBeGreaterThanOrEqual(30);
    expect(est.estimatedMinutesTypical).toBeLessThanOrEqual(40);
    expect(est.stageCounts.fill).toBe(12);
    expect(est.stageCounts.draw).toBe(12);
    expect(est.stageCounts.stamp).toBe(12);
    expect(est.stageCounts.sticker).toBe(12);
    expect(est.stageCounts.frame).toBe(12);
  });

  it('menyederhanakan goresan panjang & menghitung 1 goresan = 1 aksi bermakna', () => {
    const densePts = Array.from({ length: 120 }, (_, i) => ({
      x: 20 + i * 2.5,
      y: 120 + Math.sin(i * 0.2) * 40
    }));
    const compact = simplifyAndCompactPoints(densePts);
    expect(compact.length).toBeLessThanOrEqual(56); // <= 28 pasangan x,y
    expect(strokeToSvgPath(compact).startsWith('M ')).toBe(true);

    let state = { ...startThemePlay(createInitialStudioProgress(10), 0, 10), stageIndex: 1 };
    const tiny = commitFreehandStroke(state, [{ x: 10, y: 10 }, { x: 12, y: 11 }], 0, 1, 20);
    expect(tiny.accepted).toBe(false);
    expect(tiny.next.totalActionsCompleted).toBe(0);

    const res = commitFreehandStroke(state, densePts, 2, 1, 30);
    expect(res.accepted).toBe(true);
    state = res.next;
    expect(state.totalActionsCompleted).toBe(1); // BUKAN 120!
    expect(state.stageStep).toBe(1);
    expect(state.draft.strokes).toHaveLength(1);
  });
});

describe('Studio Lukis Zivi — undo lintas alat, alur 12 karya & efisiensi penyimpanan', () => {
  it('mendukung undo pada fill, stroke, stamp, sticker, frame, dan badge', () => {
    let state = startThemePlay(createInitialStudioProgress(10), 0, 10);
    state = applyFillRegion(state, 0, 5, 20);
    expect(state.draft.fills[0]).toBe(5);
    state = undoLastCanvasAction(state, 25);
    expect(state.draft.fills[0]).toBeUndefined();

    state = commitFreehandStroke(state, [{ x: 10, y: 10 }, { x: 120, y: 80 }], 1, 2, 30).next;
    state = placeStamp(state, 0, 2, 50, 50, 35);
    state = placeSticker(state, 1, 60, 40, 1, 40);
    state = selectFrameStyle(state, 3, 45);
    state = selectBadge(state, 2, 50);

    expect(state.draft.badgeIdx).toBe(2);
    state = undoLastCanvasAction(state, 55);
    expect(state.draft.badgeIdx).toBeNull();
    state = undoLastCanvasAction(state, 60);
    expect(state.draft.frameIdx).toBe(0);
    state = undoLastCanvasAction(state, 65);
    expect(state.draft.stickers).toHaveLength(0);
    state = undoLastCanvasAction(state, 70);
    expect(state.draft.stamps).toHaveLength(0);
    state = undoLastCanvasAction(state, 75);
    expect(state.draft.strokes).toHaveLength(0);
  });

  it('menyelesaikan 12 lukisan lengkap & ukuran localStorage tetap sangat efisien (< 40 KB)', () => {
    let state = startThemePlay(createInitialStudioProgress(100), 0, 100);

    for (let tIdx = 0; tIdx < ART_THEMES.length; tIdx += 1) {
      expect(state.themeIndex).toBe(tIdx);

      // 0: Fill
      const nFill = getStudioStageTargetActions(tIdx, 0);
      for (let r = 0; r < nFill; r += 1) {
        state = applyFillRegion(state, r, (tIdx + r) % 12, 200 + tIdx * 100 + r);
      }
      state = advanceStudioStage(state, 220 + tIdx * 100);

      // 1: Draw (goresan bebas padat yang disederhanakan)
      const nDraw = getStudioStageTargetActions(tIdx, 1);
      for (let d = 0; d < nDraw; d += 1) {
        const pts = Array.from({ length: 40 }, (_, k) => ({ x: 20 + k * 8, y: 40 + d * 35 + Math.sin(k * 0.4) * 18 }));
        state = commitFreehandStroke(state, pts, d % 12, d % 3, 240 + tIdx * 100 + d).next;
      }
      state = advanceStudioStage(state, 260 + tIdx * 100);

      // 2: Stamp
      const nStamp = getStudioStageTargetActions(tIdx, 2);
      for (let s = 0; s < nStamp; s += 1) {
        state = placeStamp(state, s % 12, (s + 2) % 12, 18 + s * 12, 25 + (s % 3) * 20, 280 + tIdx * 100 + s);
      }
      state = advanceStudioStage(state, 300 + tIdx * 100);

      // 3: Sticker
      const nSticker = getStudioStageTargetActions(tIdx, 3);
      for (let k = 0; k < nSticker; k += 1) {
        state = placeSticker(state, k % 16, 20 + k * 11, 60 - (k % 2) * 20, 1, 320 + tIdx * 100 + k);
      }
      state = advanceStudioStage(state, 340 + tIdx * 100);

      // 4: Frame & Save
      state = selectFrameStyle(state, tIdx % 6, 360 + tIdx * 100);
      state = selectBadge(state, tIdx % 6, 370 + tIdx * 100);
      state = finalizeArtworkToGallery(state, 380 + tIdx * 100);
      expect(state.screen).toBe('art-complete');

      state = advanceAfterArtComplete(state, 390 + tIdx * 100);
    }

    expect(state.screen).toBe('complete');
    expect(state.completedThemes).toHaveLength(12);
    expect(state.completedStages).toHaveLength(ART_THEMES.length * STAGES_PER_THEME);
    expect(Object.keys(state.gallery)).toHaveLength(12);
    expect(state.completedOnce).toBe(true);
    expect(state.playthroughCount).toBe(1);

    // Uji efisiensi ukuran simpan untuk 12 lukisan penuh!
    const storage = createMockStorage();
    expect(saveStudioProgress(state, storage)).toBe(true);
    const bytes = estimateSerializedBytes({ ...state, undoStack: [] });
    expect(bytes).toBeLessThan(40000);

    const loaded = loadStudioProgress(storage);
    expect(loaded).not.toBeNull();
    expect(Object.keys(loaded!.gallery)).toHaveLength(12);
    expect(loaded!.gallery['taman-bunga']?.strokes.length).toBeGreaterThanOrEqual(5);
    const sum = summarizeStudioProgress(loaded!);
    expect(sum.galleryCount).toBe(12);
    expect(sum.storageBytes).toBeLessThan(40000);

    // Replay mempertahankan galeri karya
    const replay = restartStudioJourney(2000, state.gallery);
    expect(replay.screen).toBe('play');
    expect(replay.themeIndex).toBe(0);
    expect(Object.keys(replay.gallery)).toHaveLength(12);
  });

  it('menangani storage rusak, diblokir & hapus data', () => {
    const storage = createMockStorage();
    const state = applyFillRegion(startThemePlay(createInitialStudioProgress(10), 0, 10), 0, 2, 20);
    expect(saveStudioProgress(state, storage)).toBe(true);
    expect(clearStudioProgress(storage)).toBe(true);
    expect(storage.getItem(STUDIO_STORAGE_KEY)).toBeNull();
    expect(parseStudioProgress('{rusak')).toBeNull();
    expect(parseStudioProgress('{"version":5}')).toBeNull();
    expect(saveStudioProgress(state, createMockStorage('set'))).toBe(false);
    expect(loadStudioProgress(createMockStorage('get'))).toBeNull();
  });
});
