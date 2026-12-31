/* ZivPlay — Laut Zivi
 * Sintesis audio bawah laut lokal (PCM 16-bit WAV di memori)
 * menggunakan Howler.js tanpa aset eksternal / jaringan.
 */
import { Howl, Howler } from 'howler';
import { audioManager } from '../../../shared/audio/audioManager';
import { encodeWavBytes } from '../../../shared/audio/sfx';

export type OceanSfxName =
  | 'bubble'
  | 'splash'
  | 'scoop'
  | 'swim'
  | 'chime'
  | 'place'
  | 'zoneClear'
  | 'nudge';

const SAMPLE_RATE = 22050;
const BASE_VOLUME = 0.56;
const DUCKED_VOLUME = 0.2;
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
  for (let i = 0; i < samples.length; i += 1) {
    out[i] = samples[i] * scale;
  }
  return out;
}

function mixInto(
  target: Float32Array,
  part: Float32Array,
  startSec: number,
  gain = 1
): void {
  const offset = Math.round(startSec * SAMPLE_RATE);
  for (let i = 0; i < part.length; i += 1) {
    const idx = offset + i;
    if (idx >= target.length) break;
    target[idx] += part[i] * gain;
  }
}

function makeSweepPop(f1: number, f2: number, durSec: number): Float32Array {
  const len = Math.round(SAMPLE_RATE * durSec);
  const out = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const freq = f1 + (f2 - f1) * Math.pow(t, 0.72);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.sin(t * Math.PI);
    out[i] = Math.sin(phase) * env;
  }
  return normalizePeak(out, 0.7);
}

function makeSoftNoise(durSec: number, seedInit: number, alpha: number): Float32Array {
  const len = Math.round(SAMPLE_RATE * durSec);
  const out = new Float32Array(len);
  let seed = seedInit >>> 0;
  let prev = 0;
  for (let i = 0; i < len; i += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    prev = prev + alpha * (white - prev);
    const env = Math.sin((i / len) * Math.PI);
    out[i] = prev * env;
  }
  return normalizePeak(out, 0.48);
}

function makeBubbleSamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.28));
  mixInto(out, makeSweepPop(320, 740, 0.11), 0.0, 0.72);
  mixInto(out, makeSweepPop(420, 920, 0.1), 0.12, 0.65);
  return normalizePeak(out, 0.64);
}

function makeSplashSamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.36));
  mixInto(out, makeSoftNoise(0.28, 0x2f81, 0.22), 0.0, 0.56);
  mixInto(out, makeSweepPop(380, 980, 0.16), 0.03, 0.6);
  mixInto(out, makeSweepPop(660, 1220, 0.14), 0.14, 0.42);
  return normalizePeak(out, 0.62);
}

function makeScoopSamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.24));
  mixInto(out, makeSweepPop(260, 560, 0.13), 0.0, 0.72);
  mixInto(out, makeSweepPop(520, 780, 0.12), 0.08, 0.58);
  return normalizePeak(out, 0.62);
}

function makeSwimSamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.3));
  mixInto(out, makeSoftNoise(0.26, 0x8d42, 0.12), 0.0, 0.54);
  mixInto(out, makeSweepPop(290, 540, 0.18), 0.04, 0.48);
  return normalizePeak(out, 0.56);
}

function makeChimeSamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.58));
  const notes = [659.25, 880, 1318.5];
  notes.forEach((f, idx) => {
    const len = Math.round(SAMPLE_RATE * 0.36);
    const seg = new Float32Array(len);
    let p = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / len;
      p += (2 * Math.PI * f) / SAMPLE_RATE;
      const env = t < 0.025 ? t / 0.025 : Math.pow(1 - (t - 0.025) / 0.975, 2.2);
      seg[i] = (Math.sin(p) * 0.8 + Math.sin(p * 2) * 0.2) * env;
    }
    mixInto(out, seg, idx * 0.08, 0.64);
  });
  return normalizePeak(out, 0.62);
}

function makePlaceSamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.22));
  mixInto(out, makeSweepPop(240, 480, 0.12), 0.0, 0.72);
  mixInto(out, makeSweepPop(660, 880, 0.1), 0.07, 0.48);
  return normalizePeak(out, 0.6);
}

function makeZoneClearSamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.86));
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((f, idx) => {
    const len = Math.round(SAMPLE_RATE * (idx === notes.length - 1 ? 0.38 : 0.18));
    const seg = new Float32Array(len);
    let p = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / len;
      p += (2 * Math.PI * f) / SAMPLE_RATE;
      const env = t < 0.03 ? t / 0.03 : Math.pow(1 - (t - 0.03) / 0.97, 1.9);
      seg[i] = (Math.sin(p) * 0.76 + Math.sin(p * 2) * 0.18) * env;
    }
    mixInto(out, seg, idx * 0.095, idx === notes.length - 1 ? 0.78 : 0.62);
  });
  return normalizePeak(out, 0.68);
}

function makeNudgeSamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.22));
  mixInto(out, makeSweepPop(360, 260, 0.14), 0.0, 0.66);
  return normalizePeak(out, 0.48);
}

export function buildOceanAudioSegments(): Record<OceanSfxName, Float32Array> {
  return {
    bubble: makeBubbleSamples(),
    splash: makeSplashSamples(),
    scoop: makeScoopSamples(),
    swim: makeSwimSamples(),
    chime: makeChimeSamples(),
    place: makePlaceSamples(),
    zoneClear: makeZoneClearSamples(),
    nudge: makeNudgeSamples()
  };
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof btoa === 'function') {
    const chunkSize = 0x8000;
    let binary = '';
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode(...slice);
    }
    return btoa(binary);
  }
  return Buffer.from(bytes).toString('base64');
}

export interface BuiltOceanAudioSprite {
  dataUri: string;
  sprite: Record<OceanSfxName, [number, number]>;
  byteLength: number;
}

export function buildOceanAudioSprite(): BuiltOceanAudioSprite {
  const segments = buildOceanAudioSegments();
  const names = Object.keys(segments) as OceanSfxName[];

  let totalSamples = 0;
  for (const name of names) {
    totalSamples += segments[name].length + GAP_SAMPLES;
  }

  const combined = new Float32Array(totalSamples);
  const sprite = {} as Record<OceanSfxName, [number, number]>;
  let cursor = 0;

  for (const name of names) {
    const seg = segments[name];
    combined.set(seg, cursor);
    const startMs = Math.round((cursor / SAMPLE_RATE) * 1000);
    const durMs = Math.round((seg.length / SAMPLE_RATE) * 1000);
    sprite[name] = [startMs, Math.max(20, durMs)];
    cursor += seg.length + GAP_SAMPLES;
  }

  const wavBytes = encodeWavBytes(combined, SAMPLE_RATE);
  return {
    dataUri: `data:audio/wav;base64,${bytesToBase64(wavBytes)}`,
    sprite,
    byteLength: wavBytes.byteLength
  };
}

class OceanAudioEngine {
  private howl: Howl | null = null;
  private muted = false;
  private ducked = false;
  private unsubscribeAudio: (() => void) | null = null;

  init(): void {
    if (!this.unsubscribeAudio) {
      this.unsubscribeAudio = audioManager.subscribe((snap) => {
        this.setMuted(snap.muted);
        this.setDucking(snap.speaking);
      });
    }
  }

  private ensureHowl(): Howl | null {
    if (this.howl) return this.howl;
    if (typeof window === 'undefined') return null;
    try {
      const built = buildOceanAudioSprite();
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

  play(name: OceanSfxName): boolean {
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
    if (this.unsubscribeAudio) {
      this.unsubscribeAudio();
      this.unsubscribeAudio = null;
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

export const oceanAudio = new OceanAudioEngine();
