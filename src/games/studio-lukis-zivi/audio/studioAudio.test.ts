import { describe, expect, it } from 'vitest';
import { buildStudioAudioSegments, buildStudioAudioSprite } from './studioAudio';

describe('Studio Lukis Zivi — sintesis audio lokal WAV offline', () => {
  it('membangun seluruh segmen efek suara studio tanpa clipping', () => {
    const segs = buildStudioAudioSegments();
    const expected = ['dip', 'fill', 'brush', 'stamp', 'sticker', 'undo', 'frame', 'save'] as const;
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
    const built = buildStudioAudioSprite();
    expect(built.dataUri.startsWith('data:audio/wav;base64,')).toBe(true);
    expect(built.byteLength).toBeGreaterThan(15000);
    expect(built.sprite.save[1]).toBeGreaterThan(200);
    expect(built.sprite.stamp[1]).toBeGreaterThan(100);
  });
});
