import { describe, expect, it } from 'vitest';
import { buildSpaceAudioSegments, buildSpaceAudioSprite } from './spaceAudio';

describe('Angkasa Zivi — sintesis audio lokal WAV offline', () => {
  it('membangun seluruh segmen efek suara ruang angkasa tanpa clipping', () => {
    const segs = buildSpaceAudioSegments();
    const expected = ['load', 'launch', 'ring', 'bump', 'twinkle', 'reveal', 'care', 'collect', 'fanfare'] as const;
    for (const key of expected) {
      const arr = segs[key];
      expect(arr.length).toBeGreaterThan(500);
      let peak = 0;
      for (let i = 0; i < arr.length; i += 1) {
        const a = Math.abs(arr[i]);
        if (a > peak) peak = a;
      }
      expect(peak).toBeGreaterThan(0.1);
      expect(peak).toBeLessThanOrEqual(0.95);
    }
  });

  it('menghasilkan audio sprite data URI WAV valid', () => {
    const built = buildSpaceAudioSprite();
    expect(built.dataUri.startsWith('data:audio/wav;base64,')).toBe(true);
    expect(built.byteLength).toBeGreaterThan(20000);
    expect(built.sprite.launch[1]).toBeGreaterThan(100);
    expect(built.sprite.fanfare[1]).toBeGreaterThan(200);
  });
});
