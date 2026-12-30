import { describe, expect, it } from 'vitest';
import { ANIMAL_ORDER } from '../logic/farmData';
import { buildFarmAudioSegments, buildFarmAudioSprite, farmAudio, type FarmSfxName } from './farmAudio';

describe('Peternakan Zivi synthesized audio', () => {
  it('builds distinct non-silent PCM waveforms for every animal and farm sound', () => {
    const segments = buildFarmAudioSegments();
    const expected: FarmSfxName[] = [...ANIMAL_ORDER, 'chew', 'heart', 'lullaby', 'splash'];

    for (const key of expected) {
      const seg = segments[key];
      expect(seg).toBeDefined();
      expect(seg.length).toBeGreaterThan(2000);
      let maxAbs = 0;
      for (let i = 0; i < seg.length; i += 1) {
        const a = Math.abs(seg[i]);
        if (a > maxAbs) maxAbs = a;
      }
      expect(maxAbs).toBeGreaterThan(0.2);
      expect(maxAbs).toBeLessThanOrEqual(1);
    }

    // Pastikan tiap hewan memiliki panjang/pola sinyal yang unik
    const signatures = new Set(
      ANIMAL_ORDER.map((id) => {
        const s = segments[id];
        return `${s.length}:${s[Math.floor(s.length * 0.25)].toFixed(3)}:${s[Math.floor(s.length * 0.6)].toFixed(3)}`;
      })
    );
    expect(signatures.size).toBe(ANIMAL_ORDER.length);
  });

  it('encodes a valid RIFF WAVE data URI sprite for Howler', () => {
    const built = buildFarmAudioSprite();
    expect(built.dataUri.startsWith('data:audio/wav;base64,')).toBe(true);
    expect(built.byteLength).toBeGreaterThan(50000);
    for (const id of ANIMAL_ORDER) {
      const [startMs, durMs] = built.sprite[id];
      expect(startMs).toBeGreaterThanOrEqual(0);
      expect(durMs).toBeGreaterThan(300);
    }
    const base64 = built.dataUri.replace('data:audio/wav;base64,', '');
    const header = Buffer.from(base64, 'base64').subarray(0, 12).toString('ascii');
    expect(header.slice(0, 4)).toBe('RIFF');
    expect(header.slice(8, 12)).toBe('WAVE');
  });

  it('reports muted playback as false without flagging audio error', () => {
    farmAudio.setMuted(true);
    expect(farmAudio.playAnimal('cow')).toBe(false);
    expect(farmAudio.hasFailed()).toBe(false);
    farmAudio.setMuted(false);
  });
});
