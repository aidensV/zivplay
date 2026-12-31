/* ZivPlay — Angkasa Zivi
 * Sintesis lokal efek suara luar angkasa (PCM 16-bit WAV di memori)
 * menggunakan Howler.js tanpa aset eksternal / jaringan.
 */
import { Howl, Howler } from 'howler';
import { audioManager } from '../../../shared/audio/audioManager';
import { encodeWavBytes } from '../../../shared/audio/sfx';

export type SpaceSfxName =
  | 'load'
  | 'launch'
  | 'ring'
  | 'bump'
  | 'twinkle'
  | 'reveal'
  | 'care'
  | 'collect'
  | 'fanfare';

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

function tone(freqA: number, freqB: number, dur: number, harmonic = 0.15): Float32Array {
  const len = Math.round(SAMPLE_RATE * dur);
  const out = new Float32Array(len);
  let p = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const f = freqA + (freqB - freqA) * t;
    p += (2 * Math.PI * f) / SAMPLE_RATE;
    const env = t < 0.04 ? t / 0.04 : Math.pow(1 - (t - 0.04) / 0.96, 1.85);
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
  return normalizePeak(out, 0.55);
}

export function buildSpaceAudioSegments(): Record<SpaceSfxName, Float32Array> {
  const load = new Float32Array(Math.round(SAMPLE_RATE * 0.22));
  mixInto(load, tone(320, 560, 0.14, 0.12), 0, 0.85);
  mixInto(load, tone(640, 820, 0.12, 0.1), 0.08, 0.55);

  const launch = new Float32Array(Math.round(SAMPLE_RATE * 0.68));
  mixInto(launch, softNoise(0.56, 0x99ab, 0.18), 0.02, 0.72);
  mixInto(launch, tone(180, 740, 0.52, 0.22), 0.0, 0.68);
  mixInto(launch, tone(523.25, 1046.5, 0.24, 0.14), 0.4, 0.5);

  const ring = new Float32Array(Math.round(SAMPLE_RATE * 0.34));
  mixInto(ring, tone(783.99, 783.99, 0.16, 0.2), 0.0, 0.7);
  mixInto(ring, tone(1174.66, 1318.5, 0.22, 0.22), 0.08, 0.75);

  const bump = new Float32Array(Math.round(SAMPLE_RATE * 0.18));
  mixInto(bump, tone(210, 120, 0.16, 0.08), 0, 0.72);

  const twinkle = new Float32Array(Math.round(SAMPLE_RATE * 0.46));
  [987.77, 1318.5, 1567.98].forEach((f, idx) => {
    mixInto(twinkle, tone(f, f, 0.22, 0.25), idx * 0.065, 0.64);
  });

  const reveal = new Float32Array(Math.round(SAMPLE_RATE * 0.36));
  mixInto(reveal, tone(420, 680, 0.14, 0.16), 0.0, 0.72);
  mixInto(reveal, tone(680, 960, 0.18, 0.18), 0.11, 0.76);

  const care = new Float32Array(Math.round(SAMPLE_RATE * 0.42));
  mixInto(care, tone(523.25, 659.25, 0.18, 0.16), 0.0, 0.68);
  mixInto(care, tone(659.25, 783.99, 0.22, 0.18), 0.12, 0.72);

  const collect = new Float32Array(Math.round(SAMPLE_RATE * 0.44));
  [659.25, 880, 1318.5].forEach((f, idx) => {
    mixInto(collect, tone(f, f, 0.2, 0.22), idx * 0.07, 0.65);
  });

  const fanfare = new Float32Array(Math.round(SAMPLE_RATE * 0.86));
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
    mixInto(fanfare, tone(f, f, idx === 4 ? 0.38 : 0.18, 0.2), idx * 0.095, idx === 4 ? 0.8 : 0.6);
  });

  return {
    load: normalizePeak(load, 0.6),
    launch: normalizePeak(launch, 0.62),
    ring: normalizePeak(ring, 0.6),
    bump: normalizePeak(bump, 0.44),
    twinkle: normalizePeak(twinkle, 0.58),
    reveal: normalizePeak(reveal, 0.6),
    care: normalizePeak(care, 0.6),
    collect: normalizePeak(collect, 0.62),
    fanfare: normalizePeak(fanfare, 0.68)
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

export interface BuiltSpaceAudioSprite {
  dataUri: string;
  sprite: Record<SpaceSfxName, [number, number]>;
  byteLength: number;
}

export function buildSpaceAudioSprite(): BuiltSpaceAudioSprite {
  const segments = buildSpaceAudioSegments();
  const names = Object.keys(segments) as SpaceSfxName[];
  let totalSamples = 0;
  for (const name of names) totalSamples += segments[name].length + GAP_SAMPLES;

  const combined = new Float32Array(totalSamples);
  const sprite = {} as Record<SpaceSfxName, [number, number]>;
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

class SpaceAudioEngine {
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
      const built = buildSpaceAudioSprite();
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

  play(name: SpaceSfxName): boolean {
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

export const spaceAudio = new SpaceAudioEngine();
