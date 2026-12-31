import { describe, expect, it } from 'vitest';
import { STAGES_PER_ZONE, ZONES } from './oceanData';
import {
  advanceFromZoneComplete,
  buildStageData,
  createInitialOceanProgress,
  estimateActivePlayMinutes,
  getStageTargetActions,
  getTotalMeaningfulActions,
  moveGardenItem,
  placeItemInGarden,
  recordStageAction,
  removeGardenItem,
  startZone,
  summarizeOceanProgress
} from './oceanRules';

describe('laut-zivi oceanRules', () => {
  it('memiliki 12 lokasi, 60 babak, dan total 336 aksi bermakna (30–40 menit aktif)', () => {
    expect(ZONES).toHaveLength(12);
    const total = getTotalMeaningfulActions();
    expect(total).toBe(336);
    expect(total).toBeGreaterThanOrEqual(320);
    expect(total).toBeLessThanOrEqual(360);

    const est = estimateActivePlayMinutes(total);
    expect(est.fast).toBeGreaterThanOrEqual(30);
    expect(est.slow).toBeLessThanOrEqual(41);
  });

  it('menghasilkan data tahap valid untuk seluruh 12 lokasi x 5 aktivitas', () => {
    for (let z = 0; z < ZONES.length; z += 1) {
      for (let s = 0; s < STAGES_PER_ZONE; s += 1) {
        const expected = getStageTargetActions(z, s);
        const data = buildStageData(z, s);
        if (data.mode === 'peek') {
          expect(data.targetCount).toBe(expected);
          expect(data.targetIds).toHaveLength(expected);
          expect(data.spots.length).toBeGreaterThan(expected);
        } else if (data.mode === 'clean') {
          expect(data.items).toHaveLength(expected);
          for (const item of data.items) {
            expect(data.bins).toContain(item.binId);
          }
        } else if (data.mode === 'guide') {
          expect(data.pathNodeIds).toHaveLength(expected);
          const pathNodes = data.nodes.filter((n) => n.isPath);
          expect(pathNodes).toHaveLength(expected);
        } else if (data.mode === 'care') {
          expect(data.objects).toHaveLength(expected);
          for (const obj of data.objects) {
            expect(data.tools).toContain(obj.requiredTool);
          }
        } else if (data.mode === 'garden') {
          expect(data.targetActions).toBe(expected);
        }
      }
    }
  });

  it('menjalankan alur penuh 12 lokasi sampai complete tanpa celah', () => {
    let state = startZone(createInitialOceanProgress(100), 0, 100);
    let actionCount = 0;

    for (let z = 0; z < ZONES.length; z += 1) {
      expect(state.zoneIndex).toBe(z);
      for (let s = 0; s < STAGES_PER_ZONE; s += 1) {
        expect(state.stageIndex).toBe(s);
        const target = getStageTargetActions(z, s);
        for (let a = 0; a < target; a += 1) {
          const res = recordStageAction(state, `act-${z}-${s}-${a}`, 200 + actionCount);
          state = res.state;
          actionCount += 1;
        }
      }
      if (z < ZONES.length - 1) {
        expect(state.screen).toBe('zone-complete');
        state = advanceFromZoneComplete(state, 9999 + z);
      } else {
        expect(state.screen).toBe('complete');
        expect(state.completedOnce).toBe(true);
      }
    }

    const summary = summarizeOceanProgress(state);
    expect(actionCount).toBe(336);
    expect(summary.completedZoneCount).toBe(12);
    expect(summary.completedStageCount).toBe(60);
    expect(summary.discoveredCount).toBe(summary.totalCollectibles);
    expect(summary.totalActionsCompleted).toBe(336);
    expect(summary.percent).toBe(100);
  });

  it('menghindari duplikasi aksi dan mendukung tata taman (taruh, pindah, hapus)', () => {
    let state = startZone(createInitialOceanProgress(100), 0, 100);
    const first = recordStageAction(state, 'dup-1', 110);
    const second = recordStageAction(first.state, 'dup-1', 120);
    expect(second.state.stageStep).toBe(1);
    expect(second.state.totalActionsCompleted).toBe(1);

    const beforeCount = state.gardenItems.length;
    state = placeItemInGarden(state, 'seahorse', 5, 95, 200);
    expect(state.gardenItems).toHaveLength(beforeCount + 1);
    const added = state.gardenItems[state.gardenItems.length - 1];
    expect(added.xPct).toBeGreaterThanOrEqual(10);
    expect(added.yPct).toBeLessThanOrEqual(86);

    state = moveGardenItem(state, added.uid, 72, 44, 210);
    const moved = state.gardenItems.find((i) => i.uid === added.uid);
    expect(moved?.xPct).toBe(72);
    expect(moved?.yPct).toBe(44);

    state = removeGardenItem(state, added.uid, 220);
    expect(state.gardenItems.find((i) => i.uid === added.uid)).toBeUndefined();
  });
});
