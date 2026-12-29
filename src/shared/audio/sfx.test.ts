import { describe, expect, it } from 'vitest';
import { buildSfxSprite, encodeWavBytes } from './sfx';

describe('Howler in-memory SFX sprite generator', () => {
  it('encodes valid RIFF/WAVE PCM mono bytes', () => {
    const pcm = new Float32Array([0, 0.25, -0.25, 0.5, -0.5]);
    const bytes = encodeWavBytes(pcm, 22050);
    const header = String.fromCharCode(...bytes.subarray(0, 4));
    const wave = String.fromCharCode(...bytes.subarray(8, 12));
    expect(header).toBe('RIFF');
    expect(wave).toBe('WAVE');
    expect(bytes.byteLength).toBe(44 + pcm.length * 2);
  });

  it('builds a single WAV data URI sprite with all interactive cues and no external URLs', () => {
    const built = buildSfxSprite();
    expect(built.dataUri.startsWith('data:audio/wav;base64,')).toBe(true);
    expect(built.byteLength).toBeGreaterThan(1000);
    expect(built.sprite).toHaveProperty('tap');
    expect(built.sprite).toHaveProperty('pop');
    expect(built.sprite).toHaveProperty('whoosh');
    expect(built.sprite).toHaveProperty('basket');
    expect(built.sprite).toHaveProperty('count1');
    expect(built.sprite).toHaveProperty('count2');
    expect(built.sprite).toHaveProperty('success');
    expect(built.sprite).toHaveProperty('hint');
    expect(built.sprite).toHaveProperty('fanfare');

    for (const [start, duration] of Object.values(built.sprite)) {
      expect(start).toBeGreaterThanOrEqual(0);
      expect(duration).toBeGreaterThanOrEqual(10);
    }
  });
});
