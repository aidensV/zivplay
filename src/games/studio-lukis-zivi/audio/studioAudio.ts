/* ZivPlay — Studio Lukis Zivi
 * Sintesis lokal suara studio melukis (PCM 16-bit WAV di memori)
 * menggunakan Howler.js tanpa aset eksternal / jaringan.
 */
import { Howl, Howler } from 'howler';
import { audioManager } from '../../../shared/audio/audioManager';
import { encodeWavBytes } from '../../../shared/audio/sfx';

export type StudioSfxName =
  | 'dip'
  | 'fill'
  | 'brush'
  | 'stamp'
  | 'sticker'
  | 'undo'
  | 'frame'
  | 'save';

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

function tone(f1: number, f2: number, dur: number, harmonic = 0.14): Float32Array {
  const len = Math.round(SAMPLE_RATE * dur);
  const out = new Float32Array(len);
  let p = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const f = f1 + (f2 - f1) * t;
    p += (2 * Math.PI * f) / SAMPLE_RATE;
    const env = t < 0.04 ? t / 0.04 : Math.pow(1 - (t - 0.04) / 0.96, 1.9);
    out[i] = (Math.sin(p) + Math.sin(p * 2) * harmonic) * env;
  }
  return out;
}

function softNoise(dur: number, seedInit: number, alpha: number): Float32Array {
  const len = Math.round(SAMPLE_RATE * dur);
  const out = new Float32Array(len);
  let s = seedInit >>> 0;
  let prev = 0;
  for (let i = 0; i < len; i += 1) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const w = (s / 0xffffffff) * 2 - 1;
    prev += alpha * (w - prev);
    out[i] = prev * Math.sin((i / len) * Math.PI);
  }
  return normalizePeak(out, 0.52);
}

export function buildStudioAudioSegments(): Record<StudioSfxName, Float32Array> {
  const dip = tone(360, 580, 0.12, 0.12);

  const fill = new Float32Array(Math.round(SAMPLE_RATE * 0.28));
  mixInto(fill, tone(320, 660, 0.15, 0.14), 0.0, 0.72);
  mixInto(fill, tone(540, 880, 0.16, 0.12), 0.09, 0.58);

  const brush = new Float32Array(Math.round(SAMPLE_RATE * 0.24));
  mixInto(brush, softNoise(0.2, 0x22cc, 0.22), 0.0, 0.65);
  mixInto(brush, tone(480, 620, 0.12, 0.08), 0.06, 0.32);

  const stamp = new Float32Array(Math.round(SAMPLE_RATE * 0.2));
  mixInto(stamp, tone(240, 120, 0.09, 0.08), 0.0, 0.8);
  mixInto(stamp, tone(620, 880, 0.11, 0.16), 0.04, 0.52);

  const sticker = new Float32Array(Math.round(SAMPLE_RATE * 0.26));
  mixInto(sticker, tone(520, 980, 0.12, 0.18), 0.0, 0.68);
  mixInto(sticker, tone(1046.5, 1318.5, 0.16, 0.2), 0.07, 0.62);

  const undo = tone(520, 290, 0.14, 0.1);

  const frame = new Float32Array(Math.round(SAMPLE_RATE * 0.2));
  mixInto(frame, tone(420, 320, 0.08, 0.12), 0.0, 0.78);
  mixInto(frame, tone(680, 740, 0.1, 0.12), 0.07, 0.5);

  const save = new Float32Array(Math.round(SAMPLE_RATE * 0.68));
  [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
    mixInto(save, tone(f, f, idx === 3 ? 0.34 : 0.16, 0.22), idx * 0.09, idx === 3 ? 0.78 : 0.62);
  });

  return {
    dip: normalizePeak(dip, 0.56),
    fill: normalizePeak(fill, 0.6),
    brush: normalizePeak(brush, 0.48),
    stamp: normalizePeak(stamp, 0.6),
    sticker: normalizePeak(sticker, 0.58),
    undo: normalizePeak(undo, 0.5),
    frame: normalizePeak(frame, 0.56),
    save: normalizePeak(save, 0.66)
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

export interface BuiltStudioAudioSprite {
  dataUri: string;
  sprite: Record<StudioSfxName, [number, number]>;
  byteLength: number;
}

export function buildStudioAudioSprite(): BuiltStudioAudioSprite {
  const segments = buildStudioAudioSegments();
  const names = Object.keys(segments) as StudioSfxName[];
  let totalSamples = 0;
  for (const name of names) totalSamples += segments[name].length + GAP_SAMPLES;

  const combined = new Float32Array(totalSamples);
  const sprite = {} as Record<StudioSfxName, [number, number]>;
  let cursor = 0;

  for (const name of names) {
    const seg = segments[name];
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

class StudioAudioEngine {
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
      const built = buildStudioAudioSprite();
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

  play(name: StudioSfxName): boolean {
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

export const studioAudio = new StudioAudioEngine();
