import { describe, expect, it } from 'vitest';
import { buildTrainAudioSprite } from './trainAudio';

describe('Kereta Jelajah Zivi local WAV audio sprite', () => {
  it('membangun data URI WAV lokal berisi seluruh efek suara kereta tanpa URL eksternal', () => {
    const built = buildTrainAudioSprite();
    expect(built.dataUri.startsWith('data:audio/wav;base64,')).toBe(true);
    expect(built.byteLength).toBeGreaterThan(2000);

    const expectedKeys = [
      'whistle',
      'chug',
      'clack',
      'bell',
      'punch',
      'switch',
      'stamp',
      'horn'
    ] as const;

    for (const key of expectedKeys) {
      expect(built.sprite).toHaveProperty(key);
      const [start, duration] = built.sprite[key];
      expect(start).toBeGreaterThanOrEqual(0);
      expect(duration).toBeGreaterThanOrEqual(20);
    }
  });
});
