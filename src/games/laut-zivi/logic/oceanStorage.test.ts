import { describe, expect, it } from 'vitest';
import { createInitialOceanProgress, placeItemInGarden, recordStageAction, startZone } from './oceanRules';
import {
  OCEAN_STORAGE_KEY,
  clearOceanProgress,
  loadOceanProgress,
  parseOceanProgress,
  saveOceanProgress
} from './oceanStorage';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(k: string) {
      return map.get(k) ?? null;
    },
    key(i: number) {
      return Array.from(map.keys())[i] ?? null;
    },
    removeItem(k: string) {
      map.delete(k);
    },
    setItem(k: string, v: string) {
      map.set(k, v);
    }
  };
}

describe('laut-zivi oceanStorage', () => {
  it('menyimpan, memuat ulang, dan menghapus progres beserta isi taman karang', () => {
    const store = createMemoryStorage();
    let state = startZone(createInitialOceanProgress(500), 2, 500);
    state = recordStageAction(state, 'pk-2-0', 510).state;
    state = placeItemInGarden(state, 'turtle', 52, 61, 520);
    state = { ...state, gardenTheme: 'pearl' };

    expect(saveOceanProgress(state, store)).toBe(true);
    expect(store.getItem(OCEAN_STORAGE_KEY)).toBeTruthy();

    const loaded = loadOceanProgress(store);
    expect(loaded).not.toBeNull();
    expect(loaded?.zoneIndex).toBe(2);
    expect(loaded?.stageStep).toBe(1);
    expect(loaded?.gardenTheme).toBe('pearl');
    expect(loaded?.gardenItems.some((i) => i.itemId === 'turtle')).toBe(true);

    expect(clearOceanProgress(store)).toBe(true);
    expect(loadOceanProgress(store)).toBeNull();
  });

  it('menolak JSON rusak atau versi salah dan menyanitasi data liar', () => {
    expect(parseOceanProgress('{broken')).toBeNull();
    expect(parseOceanProgress(JSON.stringify({ version: 99 }))).toBeNull();

    const sanitized = parseOceanProgress(
      JSON.stringify({
        version: 1,
        screen: 'invalid-screen',
        zoneIndex: 999,
        stageIndex: -5,
        gardenTheme: 'mars',
        completedZones: ['teluk-bintang', 'palsu', 'teluk-bintang'],
        discoveredItems: ['narwhal', 'alien'],
        gardenItems: [{ uid: 'x', itemId: 'narwhal', kind: 'creature', xPct: -20, yPct: 200 }]
      })
    );
    expect(sanitized).not.toBeNull();
    expect(sanitized?.screen).toBe('intro');
    expect(sanitized?.zoneIndex).toBe(11);
    expect(sanitized?.stageIndex).toBe(0);
    expect(sanitized?.gardenTheme).toBe('turquoise');
    expect(sanitized?.completedZones).toEqual(['teluk-bintang']);
    expect(sanitized?.discoveredItems).toContain('narwhal');
    expect(sanitized?.discoveredItems).toContain('clownfish');
    expect(sanitized?.gardenItems[0].xPct).toBe(10);
    expect(sanitized?.gardenItems[0].yPct).toBe(86);
  });
});
