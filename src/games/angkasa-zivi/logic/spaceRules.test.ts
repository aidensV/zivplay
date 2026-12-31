import { describe, expect, it } from 'vitest';
import { PLANETS, STAGES_PER_PLANET } from './spaceData';
import {
  addDraftTreasure,
  advanceAfterPlanetComplete,
  canAcceptSpaceTap,
  clampOrbitPoint,
  createInitialSpaceProgress,
  estimateSpacePlayDuration,
  finalizePlanetCollection,
  getSpaceStageData,
  getSpaceStageTargetActions,
  hitTestFlyGate,
  moveRocketOnly,
  recordSpaceGentleMiss,
  recordSpaceStageStep,
  restartSpaceJourney,
  startPlanetPlay,
  summarizeSpaceProgress,
  undoDraftTreasure
} from './spaceRules';
import {
  SPACE_STORAGE_KEY,
  clearSpaceProgress,
  loadSpaceProgress,
  parseSpaceProgress,
  saveSpaceProgress
} from './spaceStorage';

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

describe('Angkasa Zivi — struktur 12 planet & estimasi durasi 30-40 menit', () => {
  it('memiliki 12 planet x 5 tahap dengan 320-360 aksi bermakna (~30-40 menit)', () => {
    const est = estimateSpacePlayDuration();
    expect(est.totalPlanets).toBe(12);
    expect(est.totalStages).toBe(60);
    expect(est.minActionsPerStage).toBe(5);
    expect(est.maxActionsPerStage).toBe(6);
    expect(est.totalActions).toBeGreaterThanOrEqual(320);
    expect(est.totalActions).toBeLessThanOrEqual(360);
    expect(est.estimatedMinutesTypical).toBeGreaterThanOrEqual(30);
    expect(est.estimatedMinutesTypical).toBeLessThanOrEqual(40);
    expect(est.stageCounts.launch).toBe(12);
    expect(est.stageCounts.fly).toBe(12);
    expect(est.stageCounts.constellation).toBe(12);
    expect(est.stageCounts.creature).toBe(12);
    expect(est.stageCounts.collect).toBe(12);
  });

  it('menghasilkan data valid untuk seluruh 60 tahap', () => {
    for (let p = 0; p < PLANETS.length; p += 1) {
      for (let s = 0; s < STAGES_PER_PLANET; s += 1) {
        const expected = getSpaceStageTargetActions(p, s);
        const data = getSpaceStageData(p, s);
        switch (data.mode) {
          case 'launch':
            expect(data.cargoSlots.length).toBe(expected - 1);
            expect(data.dockItems.length).toBeGreaterThanOrEqual(expected + 1);
            break;
          case 'fly':
            expect(data.gates).toHaveLength(expected);
            break;
          case 'constellation':
            expect(data.segmentsRequired).toBe(expected);
            expect(data.stars.length).toBe(expected + 1);
            break;
          case 'creature':
            expect(data.steps).toHaveLength(expected);
            break;
          case 'collect':
            expect(data.targetCount).toBe(expected);
            expect(data.availableTreasures.length).toBeGreaterThanOrEqual(6);
            break;
        }
      }
    }
  });
});

describe('Angkasa Zivi — alur penuh 12 planet, tidak hitung titik gerak roket & undo', () => {
  it('tidak menambah totalActionsCompleted saat roket hanya digerakkan', () => {
    let state = startPlanetPlay(createInitialSpaceProgress(10), 0, 10);
    state = { ...state, stageIndex: 1 };
    for (let i = 0; i < 40; i += 1) {
      state = moveRocketOnly(state, 15 + i, 30 + (i % 20), 20 + i);
    }
    expect(state.totalActionsCompleted).toBe(0);
    expect(hitTestFlyGate({ xPct: 50, yPct: 50 }, { gateId: 'g1', xPct: 54, yPct: 53, kind: 'ring' })).toBe(true);
    expect(hitTestFlyGate({ xPct: 10, yPct: 10 }, { gateId: 'g1', xPct: 54, yPct: 53, kind: 'ring' })).toBe(false);
  });

  it('menyelesaikan 12 planet lengkap hingga tamat dan menyimpan koleksi orbit', () => {
    let state = startPlanetPlay(createInitialSpaceProgress(100), 0, 100);

    // Cek idempotensi langkah duplikat
    const first = recordSpaceStageStep(state, 'cargo-0', 110);
    expect(first.next.stageStep).toBe(1);
    const dup = recordSpaceStageStep(first.next, 'cargo-0', 120);
    expect(dup.next.stageStep).toBe(1);
    state = first.next;

    for (let pIdx = 0; pIdx < PLANETS.length; pIdx += 1) {
      const planet = PLANETS[pIdx];
      expect(state.planetIndex).toBe(pIdx);

      while (state.stageIndex < 4) {
        const curStage = state.stageIndex;
        const target = getSpaceStageTargetActions(pIdx, curStage);
        while (state.stageIndex === curStage && state.stageStep < target) {
          state = recordSpaceStageStep(
            state,
            `p${pIdx}-s${curStage}-i${state.stageStep}`,
            200 + pIdx * 100 + curStage * 10 + state.stageStep
          ).next;
        }
      }

      const targetCollect = getSpaceStageTargetActions(pIdx, 4);
      for (let t = 0; t < targetCollect; t += 1) {
        state = addDraftTreasure(
          state,
          planet.treasures[t % planet.treasures.length],
          30 + (t * 9) % 40,
          28 + (t * 11) % 42,
          500 + pIdx * 50 + t
        );
      }

      const saved = finalizePlanetCollection(state, 900 + pIdx);
      expect(saved.planetCompleted).toBe(true);
      state = saved.next;
      expect(state.screen).toBe('planet-complete');
      expect(state.savedPlanets[planet.id]?.treasures).toHaveLength(targetCollect);
      expect(state.savedPlanets[planet.id]?.creatureHelped).toBe(true);

      state = advanceAfterPlanetComplete(state, 1000 + pIdx);
    }

    expect(state.screen).toBe('complete');
    expect(state.completedPlanets).toHaveLength(12);
    expect(state.completedStages).toHaveLength(60);
    expect(state.helpedCreatures).toHaveLength(12);
    expect(Object.keys(state.savedPlanets)).toHaveLength(12);
    expect(state.completedOnce).toBe(true);
    expect(state.playthroughCount).toBe(1);

    const replay = restartSpaceJourney(2000, state.savedPlanets);
    expect(replay.screen).toBe('play');
    expect(replay.planetIndex).toBe(0);
    expect(replay.completedPlanets).toEqual([]);
    expect(Object.keys(replay.savedPlanets)).toHaveLength(12);
  });

  it('membatasi titik orbit, mendukung undo harta, dan menolak double-tap cepat', () => {
    const clamped = clampOrbitPoint(99, 1);
    expect(Math.hypot(clamped.xPct - 50, clamped.yPct - 50)).toBeLessThanOrEqual(40.1);

    let state = { ...startPlanetPlay(createInitialSpaceProgress(10), 0, 10), stageIndex: 4 };
    state = addDraftTreasure(state, 'mini-moon', 40, 45, 20);
    state = addDraftTreasure(state, 'zivi-flag', 60, 50, 30);
    expect(state.draftTreasures).toHaveLength(2);
    state = undoDraftTreasure(state, 40);
    expect(state.draftTreasures).toHaveLength(1);
    expect(state.draftTreasures[0].treasure).toBe('mini-moon');

    expect(recordSpaceGentleMiss(state, 50).gentleMissStreak).toBe(1);
    expect(canAcceptSpaceTap({ busy: false, now: 1000, lastTapAt: 0 })).toBe(true);
    expect(canAcceptSpaceTap({ busy: false, now: 1050, lastTapAt: 1000 })).toBe(false);
    expect(canAcceptSpaceTap({ busy: true, now: 2000, lastTapAt: 1000 })).toBe(false);
  });
});

describe('Angkasa Zivi — autosave & pemulihan aman', () => {
  it('menyimpan, memuat ulang, dan menangani storage rusak/diblokir', () => {
    const storage = createMockStorage();
    let state = startPlanetPlay(createInitialSpaceProgress(100), 1, 100);
    state = recordSpaceStageStep(state, 'step-a', 110).next;
    expect(saveSpaceProgress(state, storage)).toBe(true);

    const loaded = loadSpaceProgress(storage);
    expect(loaded).not.toBeNull();
    expect(loaded?.planetIndex).toBe(1);
    expect(loaded?.stageStep).toBe(1);
    const sum = summarizeSpaceProgress(loaded!);
    expect(sum.hasInProgress).toBe(true);

    expect(clearSpaceProgress(storage)).toBe(true);
    expect(storage.getItem(SPACE_STORAGE_KEY)).toBeNull();

    expect(parseSpaceProgress('{rusak')).toBeNull();
    expect(parseSpaceProgress('{"version":99}')).toBeNull();
    expect(saveSpaceProgress(state, createMockStorage('set'))).toBe(false);
    expect(loadSpaceProgress(createMockStorage('get'))).toBeNull();
  });
});
