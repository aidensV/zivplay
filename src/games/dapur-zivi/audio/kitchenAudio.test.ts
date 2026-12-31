import { describe, expect, it } from 'vitest';
import { buildKitchenAudioSegments, buildKitchenAudioSprite } from './kitchenAudio';

describe('Dapur Zivi — sintesis audio lokal', () => {
  it('membangun seluruh sprite SFX dapur tanpa nilai NaN atau clipping', () => {
    const segs = buildKitchenAudioSegments();
    const names = Object.keys(segs) as Array<keyof typeof segs>;
    expect(names).toEqual(['chop', 'stir', 'sizzle', 'boil', 'ding', 'sprinkle', 'scoop', 'serve']);

    for (const name of names) {
      const samples = segs[name];
      expect(samples.length).toBeGreaterThan(500);
      for (let i = 0; i < samples.length; i += 1) {
        expect(Number.isFinite(samples[i])).toBe(true);
        expect(Math.abs(samples[i])).toBeLessThanOrEqual(1);
      }
    }
  });

  it('mengemas WAV base64 data URI valid dengan metadata sprite', () => {
    const built = buildKitchenAudioSprite();
    expect(built.dataUri.startsWith('data:audio/wav;base64,')).toBe(true);
    expect(built.byteLength).toBeGreaterThan(10000);
    expect(Object.keys(built.sprite)).toHaveLength(8);
    for (const [start, dur] of Object.values(built.sprite)) {
      expect(start).toBeGreaterThanOrEqual(0);
      expect(dur).toBeGreaterThanOrEqual(20);
    }
  });
});
