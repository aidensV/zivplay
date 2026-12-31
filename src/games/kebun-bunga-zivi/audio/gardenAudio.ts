/* ZivPlay — Kebun Bunga Zivi
 * Sintesis lokal suara kebun, air, bunga mekar & kupu-kupu (PCM 16-bit WAV) via Howler.js
 */
import { Howl, Howler } from 'howler';
import { audioManager } from '../../../shared/audio/audioManager';
import { encodeWavBytes } from '../../../shared/audio/sfx';

export type GardenSfxName =
  | 'dig'
  | 'seed'
  | 'water'
  | 'bloom'
  | 'flutter'
  | 'pollen'
  | 'clip'
  | 'ribbon'
  | 'chime';

const SAMPLE_RATE = 22050;
const BASE_VOLUME = 0.56;
const DUCKED_VOLUME = 0.22;
const GAP_SAMPLES = Math.round(SAMPLE_RATE * 0.045);

function normalizePeak(samples: Float32Array, targetPeak: number): Float32Array {
  let max = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const a = Math.abs(samples[i]);
    if (a > max) max = a;
  }
  if (max < 1e-6) return samples;
  const scale = targetPeak / max;
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i += 1) out[i] = samples[i] * scale;
  return out;
}

function mixInto(target: Float32Array, part: Float32Array, startSec: number, gain = 1): void {
  const offset = Math.round(startSec * SAMPLE_RATE);
  for (let i = 0; i < part.length; i += 1) {
    const idx = offset + i;
    if (idx >= target.length) break;
    target[idx] += part[i] * gain;
  }
}

function makeNoise(dur: number, seedInit: number, alpha: number): Float32Array {
  const len = Math.round(SAMPLE_RATE * dur);
  const out = new Float32Array(len);
  let seed = seedInit >>> 0;
  let prev = 0;
  for (let i = 0; i < len; i += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    prev += alpha * (white - prev);
    out[i] = prev * Math.sin((i / len) * Math.PI);
  }
  return normalizePeak(out, 0.55);
}

function makeTone(fStart: number, fEnd: number, dur: number, harmonic = 0.16): Float32Array {
  const len = Math.round(SAMPLE_RATE * dur);
  const out = new Float32Array(len);
  let p = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const f = fStart + (fEnd - fStart) * t;
    p += (2 * Math.PI * f) / SAMPLE_RATE;
    const env = t < 0.04 ? t / 0.04 : Math.pow(1 - (t - 0.04) / 0.96, 1.9);
    out[i] = (Math.sin(p) * (1 - harmonic) + Math.sin(p * 2) * harmonic) * env;
  }
  return normalizePeak(out, 0.72);
}

export function buildGardenAudioSegments(): Record<GardenSfxName, Float32Array> {
  // dig: sekop tanah lembut
  const dig = new Float32Array(Math.round(SAMPLE_RATE * 0.22));
  mixInto(dig, makeNoise(0.14, 0x2231, 0.2), 0, 0.68);
  mixInto(dig, makeTone(240, 140, 0.12, 0.15), 0.02, 0.65);

  // seed: plop benih mungil
  const seed = new Float32Array(Math.round(SAMPLE_RATE * 0.16));
  mixInto(seed, makeTone(460, 740, 0.12, 0.12), 0, 0.8);

  // water: gemericik air siram
  const water = new Float32Array(Math.round(SAMPLE_RATE * 0.36));
  mixInto(water, makeNoise(0.32, 0x6789, 0.14), 0, 0.52);
  mixInto(water, makeTone(520, 880, 0.1, 0.1), 0.04, 0.45);
  mixInto(water, makeTone(620, 1020, 0.1, 0.1), 0.16, 0.42);

  // bloom: nada naik bunga mekar!
  const bloom = new Float32Array(Math.round(SAMPLE_RATE * 0.44));
  [523.25, 659.25, 783.99].forEach((f, i) => {
    mixInto(bloom, makeTone(f, f * 1.03, 0.22, 0.18), i * 0.075, 0.65);
  });

  // flutter: kepak sayap kupu-kupu lembut
  const flutter = new Float32Array(Math.round(SAMPLE_RATE * 0.26));
  mixInto(flutter, makeNoise(0.1, 0x1145, 0.32), 0, 0.38);
  mixInto(flutter, makeNoise(0.1, 0x2266, 0.32), 0.09, 0.38);
  mixInto(flutter, makeTone(880, 1180, 0.12, 0.12), 0.04, 0.38);

  // pollen: kilau serbuk sari emas
  const pollen = new Float32Array(Math.round(SAMPLE_RATE * 0.34));
  [987.77, 1318.5, 1567.98].forEach((f, i) => {
    mixInto(pollen, makeTone(f, f, 0.16, 0.14), i * 0.055, 0.58);
  });

  // clip: petik tangkai bunga
  const clip = new Float32Array(Math.round(SAMPLE_RATE * 0.14));
  mixInto(clip, makeTone(920, 480, 0.06, 0.22), 0, 0.7);
  mixInto(clip, makeNoise(0.05, 0x8a1b, 0.4), 0.01, 0.45);

  // ribbon: ikat pita manis
  const ribbon = new Float32Array(Math.round(SAMPLE_RATE * 0.3));
  mixInto(ribbon, makeTone(659.25, 987.77, 0.16, 0.16), 0, 0.65);
  mixInto(ribbon, makeTone(987.77, 1318.5, 0.18, 0.14), 0.1, 0.62);

  // chime: buket selesai disimpan!
  const chime = new Float32Array(Math.round(SAMPLE_RATE * 0.76));
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
    mixInto(chime, makeTone(f, f, i === 4 ? 0.34 : 0.16, 0.2), i * 0.09, i === 4 ? 0.78 : 0.58);
  });

  return {
    dig: normalizePeak(dig, 0.58),
    seed: normalizePeak(seed, 0.6),
    water: normalizePeak(water, 0.52),
    bloom: normalizePeak(bloom, 0.62),
    flutter: normalizePeak(flutter, 0.46),
    pollen: normalizePeak(pollen, 0.56),
    clip: normalizePeak(clip, 0.56),
    ribbon: normalizePeak(ribbon, 0.58),
    chime: normalizePeak(chime, 0.68)
  };
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof btoa === 'function') {
    const chunkSize = 0x8000;
    let binary = '';
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }
  return Buffer.from(bytes).toString('base64');
}

export interface BuiltGardenAudioSprite {
  dataUri: string;
  sprite: Record<GardenSfxName, [number, number]>;
  byteLength: number;
}

export function buildGardenAudioSprite(): BuiltGardenAudioSprite {
  const segs = buildGardenAudioSegments();
  const names = Object.keys(segs) as GardenSfxName[];
  let total = 0;
  for (const name of names) total += segs[name].length + GAP_SAMPLES;

  const combined = new Float32Array(total);
  const sprite = {} as Record<GardenSfxName, [number, number]>;
  let cursor = 0;
  for (const name of names) {
    const seg = segs[name];
    combined.set(seg, cursor);
    sprite[name] = [
      Math.round((cursor / SAMPLE_RATE) * 1000),
      Math.max(20, Math.round((seg.length / SAMPLE_RATE) * 1000))
    ];
    cursor += seg.length + GAP_SAMPLES;
  }

  const wavBytes = encodeWavBytes(combined, SAMPLE_RATE);
  return {
    dataUri: `data:audio/wav;base64,${bytesToBase64(wavBytes)}`,
    sprite,
    byteLength: wavBytes.byteLength
  };
}

class GardenAudioEngine {
  private howl: Howl | null = null;
  private muted = false;
  private ducked = false;
  private unsubscribe: (() => void) | null = null;

  init(): void {
    if (!this.unsubscribe) {
      this.unsubscribe = audioManager.subscribe((snap) => {
        this.setMuted(snap.muted);
        this.setDucking(snap.speaking);
      });
    }
  }

  private ensureHowl(): Howl | null {
    if (this.howl) return this.howl;
    if (typeof window === 'undefined') return null;
    try {
      const built = buildGardenAudioSprite();
      this.howl = new Howl({
        src: [built.dataUri],
        format: ['wav'],
        sprite: built.sprite,
        volume: this.ducked ? DUCKED_VOLUME : BASE_VOLUME,
        mute: this.muted,
        html5: false,
        preload: true
      });
      return this.howl;
    } catch {
      this.howl = null;
      return null;
    }
  }

  setMuted(muted: boolean): void {
    this.muted = Boolean(muted);
    if (this.howl) {
      try {
        this.howl.mute(this.muted);
        if (this.muted) this.howl.stop();
      } catch {
        // abaikan
      }
    }
  }

  setDucking(active: boolean): void {
    if (this.ducked === active) return;
    this.ducked = active;
    if (!this.howl) return;
    try {
      this.howl.volume(active ? DUCKED_VOLUME : BASE_VOLUME);
    } catch {
      // abaikan
    }
  }

  play(name: GardenSfxName): boolean {
    if (this.muted || audioManager.isMuted()) return false;
    const howl = this.ensureHowl();
    if (!howl) return false;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume().catch(() => undefined);
      }
      howl.play(name);
      return true;
    } catch {
      return false;
    }
  }

  stopAll(): void {
    if (this.howl) {
      try {
        this.howl.stop();
      } catch {
        // abaikan
      }
    }
  }

  dispose(): void {
    this.stopAll();
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
    if (this.howl) {
      try {
        this.howl.unload();
      } catch {
        // abaikan
      }
      this.howl = null;
    }
  }
}

export const gardenAudio = new GardenAudioEngine();
