import { describe, expect, it } from 'vitest';
import { buildWorkshopAudioSegments, buildWorkshopAudioSprite } from './workshopAudio';

describe('Bengkel Zivi — sintesis audio lokal', () => {
  it('membangun sprite SFX bengkel valid tanpa NaN atau clipping', () => {
    const segs = buildWorkshopAudioSegments();
    const names = Object.keys(segs) as Array<keyof typeof segs>;
    expect(names).toEqual([
      'clank',
      'ratchet',
      'scrub',
      'splash',
      'spray',
      'sticker',
      'honk',
      'rev',
      'tada'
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
    const built = buildWorkshopAudioSprite();
    expect(built.dataUri.startsWith('data:audio/wav;base64,')).toBe(true);
    expect(built.byteLength).toBeGreaterThan(10000);
    expect(Object.keys(built.sprite)).toHaveLength(9);
  });
});
