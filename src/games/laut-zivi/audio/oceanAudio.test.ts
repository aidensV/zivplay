import { describe, expect, it } from 'vitest';
import { buildOceanAudioSegments, buildOceanAudioSprite } from './oceanAudio';

describe('laut-zivi oceanAudio', () => {
  it('membangun semua segmen suara bawah laut lokal yang valid & tidak clipping', () => {
    const segs = buildOceanAudioSegments();
    const keys = Object.keys(segs) as Array<keyof typeof segs>;
    expect(keys.length).toBeGreaterThanOrEqual(8);
    for (const key of keys) {
      const s = segs[key];
      expect(s.length).toBeGreaterThan(1000);
      let maxAbs = 0;
      for (let i = 0; i < s.length; i += 1) {
        const a = Math.abs(s[i]);
        expect(Number.isFinite(a)).toBe(true);
        if (a > maxAbs) maxAbs = a;
      }
      expect(maxAbs).toBeGreaterThan(0.05);
      expect(maxAbs).toBeLessThanOrEqual(1);
    }
  });

  it('membangun WAV sprite data URI luring tanpa URL eksternal', () => {
    const built = buildOceanAudioSprite();
    expect(built.dataUri.startsWith('data:audio/wav;base64,')).toBe(true);
    expect(built.byteLength).toBeGreaterThan(20000);
    expect(built.sprite.bubble[1]).toBeGreaterThan(100);
    expect(built.sprite.zoneClear[1]).toBeGreaterThan(300);
  });
});
