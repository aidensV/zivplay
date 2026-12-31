import { describe, expect, it } from 'vitest';
import { buildGardenAudioSegments, buildGardenAudioSprite } from './gardenAudio';

describe('Kebun Bunga Zivi — sintesis audio lokal', () => {
  it('membangun sprite SFX kebun valid tanpa NaN atau clipping', () => {
    const segs = buildGardenAudioSegments();
    const names = Object.keys(segs) as Array<keyof typeof segs>;
    expect(names).toEqual([
      'dig',
      'seed',
      'water',
      'bloom',
      'flutter',
      'pollen',
      'clip',
      'ribbon',
      'chime'
    ]);
    for (const name of names) {
      const s = segs[name];
      expect(s.length).toBeGreaterThan(500);
      for (let i = 0; i < s.length; i += 1) {
        expect(Number.isFinite(s[i])).toBe(true);
        expect(Math.abs(s[i])).toBeLessThanOrEqual(1);
      }
    }
  });

  it('menghasilkan WAV data URI valid', () => {
    const built = buildGardenAudioSprite();
    expect(built.dataUri.startsWith('data:audio/wav;base64,')).toBe(true);
    expect(built.byteLength).toBeGreaterThan(10000);
    expect(Object.keys(built.sprite)).toHaveLength(9);
  });
});
