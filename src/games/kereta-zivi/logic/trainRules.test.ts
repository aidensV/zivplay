import { describe, expect, it } from 'vitest';
import { ROUNDS_PER_STATION, STATIONS } from './trainData';
import {
  advanceAfterStationComplete,
  canAcceptTrainTap,
  createInitialTrainProgress,
  estimateActivePlayDuration,
  getRoundData,
  getRoundTargetActions,
  recordCorrectStep,
  recordGentleMiss,
  restartFullJourney,
  startStationPlay,
  summarizeTrainProgress,
  tokensEqual
} from './trainRules';
import {
  TRAIN_STORAGE_KEY,
  clearTrainProgress,
  loadTrainProgress,
  parseTrainProgress,
  saveTrainProgress
} from './trainStorage';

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

describe('Kereta Jelajah Zivi — struktur & durasi berbasis aksi', () => {
  it('menyediakan 12 stasiun x 5 ronde dengan 5-6 keputusan bermakna per ronde (target 30-40 menit aktif)', () => {
    const est = estimateActivePlayDuration();
    expect(est.totalStations).toBe(12);
    expect(est.totalRounds).toBe(60);
    expect(est.minActionsPerRound).toBe(5);
    expect(est.maxActionsPerRound).toBe(6);
    expect(est.totalActions).toBeGreaterThanOrEqual(300);
    expect(est.totalActions).toBeLessThanOrEqual(360);

    // Estimasi kecepatan tipikal anak 4 tahun (6.5 dtk/aksi) harus berada di rentang 30-40 menit
    expect(est.estimatedMinutesTypical).toBeGreaterThanOrEqual(30);
    expect(est.estimatedMinutesTypical).toBeLessThanOrEqual(40);

    // Keenam jenis interaksi harus terdistribusi merata (setiap mode muncul >= 8 ronde)
    expect(est.modeCounts.track).toBeGreaterThanOrEqual(8);
    expect(est.modeCounts.passenger).toBeGreaterThanOrEqual(8);
    expect(est.modeCounts.cargo).toBeGreaterThanOrEqual(8);
    expect(est.modeCounts.pattern).toBeGreaterThanOrEqual(8);
    expect(est.modeCounts.count).toBeGreaterThanOrEqual(8);
    expect(est.modeCounts.signal).toBeGreaterThanOrEqual(8);
  });

  it('menghasilkan data valid dan dapat diselesaikan di seluruh 60 ronde', () => {
    for (let s = 0; s < STATIONS.length; s += 1) {
      for (let r = 0; r < ROUNDS_PER_STATION; r += 1) {
        const expectedCount = getRoundTargetActions(s, r);
        const data = getRoundData(s, r);

        switch (data.mode) {
          case 'track':
            expect(data.slots).toHaveLength(expectedCount);
            for (const slot of data.slots) {
              expect(slot.choices.length).toBeGreaterThanOrEqual(3);
              expect(slot.choices).toContain(slot.expected);
            }
            break;
          case 'passenger':
            expect(data.targets).toHaveLength(expectedCount);
            expect(data.crowd.length).toBeGreaterThanOrEqual(expectedCount + 3);
            for (const t of data.targets) {
              expect(data.crowd.some((c) => c.id === t.id)).toBe(true);
            }
            break;
          case 'cargo':
            expect(data.wagons).toHaveLength(expectedCount);
            expect(data.dock.length).toBeGreaterThanOrEqual(expectedCount + 2);
            for (const w of data.wagons) {
              expect(data.dock.some((d) => d.item === w.item && d.color === w.color)).toBe(true);
            }
            break;
          case 'pattern':
            expect(data.targets).toHaveLength(expectedCount);
            expect(data.starter.length).toBeGreaterThanOrEqual(3);
            for (const t of data.targets) {
              expect(data.choices.some((c) => tokensEqual(c, t))).toBe(true);
            }
            break;
          case 'count':
            expect(data.cars).toHaveLength(expectedCount);
            for (const car of data.cars) {
              expect(data.ticketOptions).toContain(car.count);
            }
            break;
          case 'signal':
            expect(data.carts).toHaveLength(expectedCount);
            expect(data.gates).toHaveLength(3);
            for (const cart of data.carts) {
              expect(data.gates.some((g) => g.color === cart.color)).toBe(true);
            }
            break;
        }
      }
    }
  });
});

describe('Kereta Jelajah Zivi — progres, tamat, & ulang', () => {
  it('memajukan langkah, ronde, stasiun, hingga tamat penuh tanpa double counting', () => {
    let state = startStationPlay(createInitialTrainProgress(100), 0, 100);

    // Langkah duplikat harus idempoten
    const first = recordCorrectStep(state, 'step-0', 110);
    expect(first.next.roundStep).toBe(1);
    const dup = recordCorrectStep(first.next, 'step-0', 115);
    expect(dup.next.roundStep).toBe(1);

    // Simulasikan seluruh 12 stasiun sampai selesai
    let totalStepsExecuted = 1;
    state = first.next;

    for (let guard = 0; guard < 500; guard += 1) {
      if (state.screen === 'station-complete') {
        if (state.stationIndex === STATIONS.length - 1) break;
        state = advanceAfterStationComplete(state, 200 + guard);
      }
      const stepRes = recordCorrectStep(state, `s${state.stationIndex}-r${state.roundIndex}-i${state.roundStep}`, 300 + guard);
      totalStepsExecuted += 1;
      state = stepRes.next;
    }

    const est = estimateActivePlayDuration();
    expect(totalStepsExecuted).toBe(est.totalActions);
    expect(state.completedStations).toHaveLength(12);
    expect(state.completedRounds).toHaveLength(60);
    expect(state.completedOnce).toBe(true);
    expect(state.playthroughCount).toBe(1);

    const finale = advanceAfterStationComplete(state, 999);
    expect(finale.screen).toBe('complete');

    // Ulang perjalanan penuh
    const restarted = restartFullJourney(1200);
    expect(restarted.screen).toBe('play');
    expect(restarted.stationIndex).toBe(0);
    expect(restarted.roundIndex).toBe(0);
    expect(restarted.completedStations).toEqual([]);
    expect(restarted.completedRounds).toEqual([]);
  });

  it('mencatat salah lembut untuk memicu petunjuk visual & melindungi double tap', () => {
    const start = createInitialTrainProgress(0);
    const miss1 = recordGentleMiss(start, 10);
    const miss2 = recordGentleMiss(miss1, 20);
    expect(miss2.gentleMissStreak).toBe(2);

    const hit = recordCorrectStep({ ...miss2, screen: 'play' }, 'ok-1', 30);
    expect(hit.next.gentleMissStreak).toBe(0);

    expect(canAcceptTrainTap({ busy: false, now: 1000, lastTapAt: 0 })).toBe(true);
    expect(canAcceptTrainTap({ busy: false, now: 1050, lastTapAt: 1000 })).toBe(false);
    expect(canAcceptTrainTap({ busy: true, now: 2000, lastTapAt: 1000 })).toBe(false);
  });
});

describe('Kereta Jelajah Zivi — autosave & pemulihan aman', () => {
  it('menyimpan, memuat, merangkum, dan menghapus progres dengan benar', () => {
    const storage = createMockStorage();
    const state = {
      ...createInitialTrainProgress(1000),
      screen: 'play' as const,
      stationIndex: 3,
      roundIndex: 2,
      roundStep: 2,
      roundCompletedIds: ['slot-0', 'slot-1'],
      completedStations: ['desa', 'kebun-buah', 'sawah'] as const,
      completedRounds: ['desa:0', 'desa:1', 'desa:2', 'desa:3', 'desa:4']
    };

    expect(
      saveTrainProgress({ ...state, completedStations: [...state.completedStations] }, storage)
    ).toBe(true);

    const loaded = loadTrainProgress(storage);
    expect(loaded).not.toBeNull();
    expect(loaded?.stationIndex).toBe(3);
    expect(loaded?.roundIndex).toBe(2);
    expect(loaded?.roundStep).toBe(2);
    expect(loaded?.roundCompletedIds).toEqual(['slot-0', 'slot-1']);

    const summary = summarizeTrainProgress(loaded!);
    expect(summary.completedStationCount).toBe(3);
    expect(summary.hasInProgress).toBe(true);
    expect(summary.totalStations).toBe(12);

    expect(clearTrainProgress(storage)).toBe(true);
    expect(loadTrainProgress(storage)).toBeNull();
  });

  it('menangani JSON rusak, versi salah, dan storage terblokir tanpa error', () => {
    expect(parseTrainProgress('{{bad-json')).toBeNull();
    expect(parseTrainProgress(JSON.stringify({ version: 2 }))).toBeNull();

    const sanitized = parseTrainProgress(
      JSON.stringify({
        version: 1,
        screen: 'unknown-screen',
        stationIndex: 99,
        roundIndex: -3,
        completedStations: ['desa', 'desa', 'mars'],
        completedRounds: ['desa:0', 'desa:0', 'bad:key'],
        roundCompletedIds: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
      })
    );
    expect(sanitized).not.toBeNull();
    expect(sanitized?.screen).toBe('intro');
    expect(sanitized?.stationIndex).toBe(11);
    expect(sanitized?.roundIndex).toBe(0);
    expect(sanitized?.completedStations).toEqual(['desa']);
    expect(sanitized?.completedRounds).toEqual(['desa:0']);
    expect(sanitized?.roundCompletedIds.length).toBeLessThanOrEqual(6);

    const getFail = createMockStorage('get');
    const setFail = createMockStorage('set');
    const remFail = createMockStorage('remove');
    expect(loadTrainProgress(getFail)).toBeNull();
    expect(saveTrainProgress(createInitialTrainProgress(), setFail)).toBe(false);
    expect(clearTrainProgress(remFail)).toBe(false);
    expect(TRAIN_STORAGE_KEY).toContain('kereta-zivi');
  });
});
