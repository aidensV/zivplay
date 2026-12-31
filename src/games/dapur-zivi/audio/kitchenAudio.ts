/* ZivPlay — Dapur Zivi
 * Sintesis lokal suara dapur & efek memasak (PCM 16-bit WAV di memori)
 * menggunakan Howler.js tanpa aset eksternal / jaringan.
 */
import { Howl, Howler } from 'howler';
import { audioManager } from '../../../shared/audio/audioManager';
import { encodeWavBytes } from '../../../shared/audio/sfx';

export type KitchenSfxName =
  | 'chop'
  | 'stir'
  | 'sizzle'
  | 'boil'
  | 'ding'
  | 'sprinkle'
  | 'scoop'
  | 'serve';

const SAMPLE_RATE = 22050;
const BASE_VOLUME = 0.58;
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

function makeNoiseBurst(dur: number, seedInit: number, alpha: number): Float32Array {
  const len = Math.round(SAMPLE_RATE * dur);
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
  return normalizePeak(out, 0.55);
}

function makeWoodTap(freqStart: number, dur = 0.09): Float32Array {
  const len = Math.round(SAMPLE_RATE * dur);
  const out = new Float32Array(len);
  let p = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const freq = freqStart * (1 - 0.38 * t);
    p += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.pow(1 - t, 3.0);
    out[i] = Math.sin(p) * env;
  }
  return normalizePeak(out, 0.72);
}

function makeChopSamples(): Float32Array {
  // Suara talenan kayu renyah "tuk-tuk!"
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.24));
  mixInto(out, makeWoodTap(420, 0.085), 0.0, 0.95);
  mixInto(out, makeNoiseBurst(0.035, 0x1a2b, 0.38), 0.0, 0.32);
  mixInto(out, makeWoodTap(520, 0.085), 0.1, 0.85);
  mixInto(out, makeNoiseBurst(0.03, 0x3c4d, 0.38), 0.1, 0.28);
  return normalizePeak(out, 0.68);
}

function makeStirSamples(): Float32Array {
  // Adukan sendok lembut + riak halus
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.32));
  mixInto(out, makeNoiseBurst(0.24, 0x55aa, 0.14), 0.02, 0.48);
  const len = Math.round(SAMPLE_RATE * 0.18);
  const swirl = new Float32Array(len);
  let p = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    p += (2 * Math.PI * (340 + 210 * Math.sin(t * Math.PI))) / SAMPLE_RATE;
    swirl[i] = Math.sin(p) * Math.sin(t * Math.PI);
  }
  mixInto(out, swirl, 0.06, 0.52);
  return normalizePeak(out, 0.58);
}

function makeSizzleSamples(): Float32Array {
  // Desis hangat wajan lembut
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.42));
  mixInto(out, makeNoiseBurst(0.36, 0x7711, 0.28), 0.0, 0.65);
  mixInto(out, makeWoodTap(620, 0.09), 0.08, 0.26);
  return normalizePeak(out, 0.46);
}

function makeBoilSamples(): Float32Array {
  // Gelembung sup "blup-blup-blup"
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.36));
  const pops = [
    { start: 0.0, f1: 280, f2: 520 },
    { start: 0.11, f1: 340, f2: 660 },
    { start: 0.22, f1: 310, f2: 600 }
  ];
  for (const pop of pops) {
    const len = Math.round(SAMPLE_RATE * 0.1);
    const seg = new Float32Array(len);
    let p = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / len;
      const f = pop.f1 + (pop.f2 - pop.f1) * t;
      p += (2 * Math.PI * f) / SAMPLE_RATE;
      seg[i] = Math.sin(p) * Math.sin(t * Math.PI);
    }
    mixInto(out, seg, pop.start, 0.72);
  }
  return normalizePeak(out, 0.58);
}

function makeDingSamples(): Float32Array {
  // Lonceng oven hangat "ting!"
  const len = Math.round(SAMPLE_RATE * 0.62);
  const out = new Float32Array(len);
  let p1 = 0;
  let p2 = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    p1 += (2 * Math.PI * 1174.66) / SAMPLE_RATE;
    p2 += (2 * Math.PI * 2349.32) / SAMPLE_RATE;
    const env = t < 0.015 ? t / 0.015 : Math.pow(1 - (t - 0.015) / 0.985, 2.2);
    out[i] = (Math.sin(p1) * 0.74 + Math.sin(p2) * 0.26) * env;
  }
  return normalizePeak(out, 0.62);
}

function makeSprinkleSamples(): Float32Array {
  // Kilau taburan hiasan ceria
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.34));
  const notes = [880, 1174.66, 1567.98];
  notes.forEach((f, idx) => {
    const len = Math.round(SAMPLE_RATE * 0.14);
    const seg = new Float32Array(len);
    let p = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / len;
      p += (2 * Math.PI * f) / SAMPLE_RATE;
      seg[i] = Math.sin(p) * (t < 0.04 ? t / 0.04 : Math.pow(1 - (t - 0.04) / 0.96, 2.1));
    }
    mixInto(out, seg, idx * 0.06, 0.68);
  });
  return normalizePeak(out, 0.56);
}

function makeScoopSamples(): Float32Array {
  // Plop lembut saat menyendok / menumpuk
  const len = Math.round(SAMPLE_RATE * 0.16);
  const out = new Float32Array(len);
  let p = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const f = 260 + 280 * Math.pow(t, 0.75);
    p += (2 * Math.PI * f) / SAMPLE_RATE;
    out[i] = Math.sin(p) * Math.sin(t * Math.PI);
  }
  return normalizePeak(out, 0.62);
}

function makeServeSamples(): Float32Array {
  // Melodi saji ceria "ting-tada!"
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.72));
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, idx) => {
    const len = Math.round(SAMPLE_RATE * (idx === 3 ? 0.34 : 0.16));
    const seg = new Float32Array(len);
    let p = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / len;
      p += (2 * Math.PI * f) / SAMPLE_RATE;
      seg[i] =
        (Math.sin(p) * 0.78 + Math.sin(p * 2) * 0.16) *
        (t < 0.03 ? t / 0.03 : Math.pow(1 - (t - 0.03) / 0.97, 1.9));
    }
    mixInto(out, seg, idx * 0.095, idx === 3 ? 0.78 : 0.64);
  });
  return normalizePeak(out, 0.68);
}

export function buildKitchenAudioSegments(): Record<KitchenSfxName, Float32Array> {
  return {
    chop: makeChopSamples(),
    stir: makeStirSamples(),
    sizzle: makeSizzleSamples(),
    boil: makeBoilSamples(),
    ding: makeDingSamples(),
    sprinkle: makeSprinkleSamples(),
    scoop: makeScoopSamples(),
    serve: makeServeSamples()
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

export interface BuiltKitchenAudioSprite {
  dataUri: string;
  sprite: Record<KitchenSfxName, [number, number]>;
  byteLength: number;
}

export function buildKitchenAudioSprite(): BuiltKitchenAudioSprite {
  const segments = buildKitchenAudioSegments();
  const names = Object.keys(segments) as KitchenSfxName[];

  let totalSamples = 0;
  for (const name of names) {
    totalSamples += segments[name].length + GAP_SAMPLES;
  }

  const combined = new Float32Array(totalSamples);
  const sprite = {} as Record<KitchenSfxName, [number, number]>;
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

class KitchenAudioEngine {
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
      const built = buildKitchenAudioSprite();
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

  play(name: KitchenSfxName): boolean {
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

export const kitchenAudio = new KitchenAudioEngine();
