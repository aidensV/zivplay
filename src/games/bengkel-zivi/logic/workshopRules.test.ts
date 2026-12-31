import { describe, expect, it } from 'vitest';
import { STAGES_PER_VEHICLE, VEHICLES } from './workshopData';
import {
  MAX_STICKERS_PER_VEHICLE,
  addDraftSticker,
  advanceAfterVehicleComplete,
  applyPaintColor,
  canAcceptWorkshopTap,
  clampStickerPoint,
  completePaintStage,
  createInitialWorkshopProgress,
  estimateWorkshopPlayDuration,
  finalizeWorkshopVehicle,
  getWorkshopStageData,
  getWorkshopStageTargetActions,
  recordWorkshopGentleMiss,
  recordWorkshopStageStep,
  restartWorkshopJourney,
  startVehiclePlay,
  summarizeWorkshopProgress,
  undoDraftSticker
} from './workshopRules';
import {
  WORKSHOP_STORAGE_KEY,
  clearWorkshopProgress,
  loadWorkshopProgress,
  parseWorkshopProgress,
  saveWorkshopProgress
} from './workshopStorage';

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

describe('Bengkel Zivi — struktur 12 kendaraan & estimasi durasi 30-40 menit', () => {
  it('menyediakan 12 kendaraan x 5 tahap dengan 320-360 aksi bermakna', () => {
    const est = estimateWorkshopPlayDuration();
    expect(est.totalVehicles).toBe(12);
    expect(est.totalStages).toBe(60);
    expect(est.minActionsPerStage).toBe(5);
    expect(est.maxActionsPerStage).toBe(6);
    expect(est.totalActions).toBeGreaterThanOrEqual(320);
    expect(est.totalActions).toBeLessThanOrEqual(360);
    expect(est.estimatedMinutesTypical).toBeGreaterThanOrEqual(30);
    expect(est.estimatedMinutesTypical).toBeLessThanOrEqual(40);
    expect(est.stageCounts.assemble).toBe(12);
    expect(est.stageCounts.wheels).toBe(12);
    expect(est.stageCounts.wash).toBe(12);
    expect(est.stageCounts.paint).toBe(12);
    expect(est.stageCounts.tune).toBe(12);
  });

  it('menghasilkan data tahap valid untuk seluruh 60 tahap', () => {
    for (let v = 0; v < VEHICLES.length; v += 1) {
      for (let s = 0; s < STAGES_PER_VEHICLE; s += 1) {
        const count = getWorkshopStageTargetActions(v, s);
        const data = getWorkshopStageData(v, s);
        switch (data.mode) {
          case 'assemble':
            expect(data.slots).toHaveLength(count);
            expect(data.tray.length).toBeGreaterThanOrEqual(count + 2);
            break;
          case 'wheels':
            expect(data.steps).toHaveLength(count);
            expect(data.availableStyles.length).toBeGreaterThanOrEqual(4);
            break;
          case 'wash':
            expect(data.spots).toHaveLength(count);
            break;
          case 'paint':
            expect(data.minActions).toBe(count);
            expect(data.maxStickers).toBe(MAX_STICKERS_PER_VEHICLE);
            expect(data.colors.length).toBeGreaterThanOrEqual(8);
            expect(data.stickers.length).toBeGreaterThanOrEqual(8);
            break;
          case 'tune':
            expect(data.steps).toHaveLength(count);
            break;
        }
      }
    }
  });
});

describe('Bengkel Zivi — alur penuh 12 kendaraan, simpan koleksi & ulang', () => {
  it('menyelesaikan seluruh 12 kendaraan dan menyimpan ke garasi bergerak', () => {
    let state = startVehiclePlay(createInitialWorkshopProgress(10), 0, 10);

    // Idempotensi double-step
    const first = recordWorkshopStageStep(state, 'dup-1', 20);
    expect(first.next.stageStep).toBe(1);
    const dup = recordWorkshopStageStep(first.next, 'dup-1', 25);
    expect(dup.next.stageStep).toBe(1);
    state = first.next;

    for (let vIdx = 0; vIdx < VEHICLES.length; vIdx += 1) {
      const v = VEHICLES[vIdx];
      expect(state.vehicleIndex).toBe(vIdx);

      // Tahap 0..2: assemble, wheels, wash
      while (state.stageIndex < 3) {
        const curStage = state.stageIndex;
        const target = getWorkshopStageTargetActions(vIdx, curStage);
        while (state.stageIndex === curStage && state.stageStep < target) {
          state = recordWorkshopStageStep(state, `v${vIdx}-s${curStage}-${state.stageStep}`, 100 + vIdx * 10 + curStage).next;
        }
      }

      // Tahap 3: cat & stiker
      expect(state.stageIndex).toBe(3);
      state = applyPaintColor(state, 'teal', 200);
      const minPaint = getWorkshopStageTargetActions(vIdx, 3);
      for (let k = 0; k < minPaint; k += 1) {
        state = addDraftSticker(state, 'star', 30 + k * 5, 45, 210 + k);
      }
      state = completePaintStage(state, 250).next;

      // Tahap 4: tune / uji
      expect(state.stageIndex).toBe(4);
      const tuneCount = getWorkshopStageTargetActions(vIdx, 4);
      for (let t = 0; t < tuneCount; t += 1) {
        state = recordWorkshopStageStep(state, `v${vIdx}-tune-${t}`, 300 + t).next;
      }

      expect(state.screen).toBe('vehicle-complete');
      expect(state.savedVehicles[v.id]?.paintColor).toBe('teal');
      expect(state.savedVehicles[v.id]?.stickers).toHaveLength(minPaint);

      state = advanceAfterVehicleComplete(state, 400 + vIdx);
    }

    expect(state.screen).toBe('complete');
    expect(state.completedVehicles).toHaveLength(12);
    expect(state.completedStages).toHaveLength(60);
    expect(Object.keys(state.savedVehicles)).toHaveLength(12);
    expect(state.completedOnce).toBe(true);
    expect(state.playthroughCount).toBe(1);

    const replayed = restartWorkshopJourney(900, state.savedVehicles);
    expect(replayed.screen).toBe('play');
    expect(replayed.completedVehicles).toEqual([]);
    expect(Object.keys(replayed.savedVehicles)).toHaveLength(12);
  });

  it('mendukung clamp stiker, undo, gentle miss, dan finalize langsung', () => {
    const pt = clampStickerPoint(120, -10);
    expect(pt.xPct).toBeLessThanOrEqual(84);
    expect(pt.yPct).toBeGreaterThanOrEqual(26);

    let s = { ...startVehiclePlay(createInitialWorkshopProgress(0), 0, 0), stageIndex: 3 };
    s = addDraftSticker(s, 'heart', 50, 50, 1);
    s = addDraftSticker(s, 'star', 60, 50, 2);
    expect(s.draftStickers).toHaveLength(2);
    s = undoDraftSticker(s, 3);
    expect(s.draftStickers).toHaveLength(1);

    const miss = recordWorkshopGentleMiss(s, 4);
    expect(miss.gentleMissStreak).toBe(1);
    expect(canAcceptWorkshopTap({ busy: false, now: 1000, lastTapAt: 0 })).toBe(true);
    expect(canAcceptWorkshopTap({ busy: false, now: 1050, lastTapAt: 1000 })).toBe(false);

    const fin = finalizeWorkshopVehicle(s, 5);
    expect(fin.vehicleCompleted).toBe(true);
  });
});

describe('Bengkel Zivi — autosave & sanitasi storage rusak', () => {
  it('menyimpan, memuat ulang, dan membersihkan progres', () => {
    const storage = createMockStorage();
    let s = startVehiclePlay(createInitialWorkshopProgress(5), 2, 5);
    s = applyPaintColor(s, 'sky', 6);
    s = addDraftSticker(s, 'lightning', 45, 50, 7);
    expect(saveWorkshopProgress(s, storage)).toBe(true);

    const loaded = loadWorkshopProgress(storage);
    expect(loaded?.vehicleIndex).toBe(2);
    expect(loaded?.draftPaintColor).toBe('sky');
    expect(loaded?.draftStickers).toHaveLength(1);

    const sum = summarizeWorkshopProgress(loaded!);
    expect(sum.hasInProgress).toBe(true);
    expect(sum.totalVehicles).toBe(12);

    expect(clearWorkshopProgress(storage)).toBe(true);
    expect(storage.getItem(WORKSHOP_STORAGE_KEY)).toBeNull();
  });

  it('menangani JSON rusak dan error storage dengan aman', () => {
    expect(parseWorkshopProgress('{bad')).toBeNull();
    expect(parseWorkshopProgress(JSON.stringify({ version: 2 }))).toBeNull();

    const clean = parseWorkshopProgress(
      JSON.stringify({
        version: 1,
        screen: 'unknown',
        vehicleIndex: 999,
        stageIndex: -5,
        completedVehicles: ['mobil-merah', 'invalid', 'mobil-merah'],
        draftStickers: [
          { id: 'ok', sticker: 'star', xPct: 999, yPct: -20, scale: 9, rotation: 999 },
          { id: 'bad', sticker: 'nope', xPct: 50, yPct: 50 }
        ]
      })
    );
    expect(clean?.screen).toBe('intro');
    expect(clean?.vehicleIndex).toBe(11);
    expect(clean?.stageIndex).toBe(0);
    expect(clean?.completedVehicles).toEqual(['mobil-merah']);
    expect(clean?.draftStickers).toHaveLength(1);
    expect(clean?.draftStickers[0].scale).toBeLessThanOrEqual(1.35);

    expect(saveWorkshopProgress(createInitialWorkshopProgress(0), createMockStorage('set'))).toBe(false);
    expect(loadWorkshopProgress(createMockStorage('get'))).toBeNull();
    expect(clearWorkshopProgress(createMockStorage('remove'))).toBe(false);
  });
});
