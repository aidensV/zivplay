/* ZivPlay — Kereta Jelajah Zivi
 * Sintesis lokal suara kereta & efek stasiun (PCM 16-bit WAV di memori)
 * menggunakan Howler.js tanpa aset eksternal / jaringan.
 */
import { Howl, Howler } from 'howler';
import { audioManager } from '../../../shared/audio/audioManager';
import { encodeWavBytes } from '../../../shared/audio/sfx';

export type TrainSfxName =
  | 'whistle'
  | 'chug'
  | 'clack'
  | 'bell'
  | 'punch'
  | 'switch'
  | 'stamp'
  | 'horn';

const SAMPLE_RATE = 22050;
const BASE_VOLUME = 0.58;
const DUCKED_VOLUME = 0.22;
const GAP_SAMPLES = Math.round(SAMPLE_RATE * 0.045);

function lowpassSimple(input: Float32Array, alpha: number): Float32Array {
  const out = new Float32Array(input.length);
  let y = 0;
  for (let i = 0; i < input.length; i += 1) {
    y += alpha * (input[i] - y);
    out[i] = y;
  }
  return out;
}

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

function makeWhistleBlast(dur: number, f1: number, f2: number): Float32Array {
  const len = Math.round(SAMPLE_RATE * dur);
  const out = new Float32Array(len);
  let p1 = 0;
  let p2 = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const bend = t < 0.12 ? 0.96 + 0.04 * (t / 0.12) : 1 - 0.015 * Math.sin(t * Math.PI);
    p1 += (2 * Math.PI * f1 * bend) / SAMPLE_RATE;
    p2 += (2 * Math.PI * f2 * bend) / SAMPLE_RATE;
    const breath =
      (Math.sin(p1) * 0.6 + Math.sin(p1 * 2) * 0.12) +
      (Math.sin(p2) * 0.55 + Math.sin(p2 * 2) * 0.1);
    const env =
      t < 0.08 ? t / 0.08 : t < 0.78 ? 1 : Math.pow(1 - (t - 0.78) / 0.22, 1.5);
    out[i] = breath * env;
  }
  return normalizePeak(lowpassSimple(out, 0.45), 0.7);
}

function makeWhistleSamples(): Float32Array {
  // "Tuut! Tuuuut!" hangat & ceria
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.86));
  mixInto(out, makeWhistleBlast(0.24, 523.25, 659.25), 0.0, 0.92);
  mixInto(out, makeWhistleBlast(0.46, 523.25, 659.25), 0.34, 1.0);
  // Sedikit uap halus
  mixInto(out, makeNoiseBurst(0.24, 0x33ab, 0.18), 0.02, 0.12);
  mixInto(out, makeNoiseBurst(0.42, 0x71cd, 0.15), 0.36, 0.14);
  return normalizePeak(out, 0.68);
}

function makeChugSamples(): Float32Array {
  // "Jes-jes-jes!" uap lembut
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.62));
  mixInto(out, makeNoiseBurst(0.14, 0x11aa, 0.16), 0.0, 0.88);
  mixInto(out, makeNoiseBurst(0.13, 0x22bb, 0.2), 0.19, 0.72);
  mixInto(out, makeNoiseBurst(0.16, 0x33cc, 0.16), 0.36, 0.95);
  return normalizePeak(out, 0.56);
}

function makeClackSamples(): Float32Array {
  // Klik rel kayu/besi yang mantap saat potongan terpasang
  const len = Math.round(SAMPLE_RATE * 0.2);
  const out = new Float32Array(len);
  let p = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const freq = t < 0.25 ? 360 - 120 * (t / 0.25) : 180;
    p += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.pow(1 - t, 3.2);
    out[i] = Math.sin(p) * env;
  }
  mixInto(out, makeNoiseBurst(0.05, 0x4567, 0.35), 0.0, 0.45);
  const ding = new Float32Array(Math.round(SAMPLE_RATE * 0.12));
  let pd = 0;
  for (let i = 0; i < ding.length; i += 1) {
    const t = i / ding.length;
    pd += (2 * Math.PI * 784) / SAMPLE_RATE;
    ding[i] = Math.sin(pd) * Math.pow(1 - t, 2.1);
  }
  mixInto(out, ding, 0.06, 0.35);
  return normalizePeak(out, 0.68);
}

function makeBellSamples(): Float32Array {
  // Lonceng stasiun cerah
  const len = Math.round(SAMPLE_RATE * 0.52);
  const out = new Float32Array(len);
  let p1 = 0;
  let p2 = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    p1 += (2 * Math.PI * 1046.5) / SAMPLE_RATE;
    p2 += (2 * Math.PI * 2093.0) / SAMPLE_RATE;
    const env = t < 0.02 ? t / 0.02 : Math.pow(1 - (t - 0.02) / 0.98, 2.4);
    out[i] = (Math.sin(p1) * 0.72 + Math.sin(p2) * 0.28) * env;
  }
  return normalizePeak(out, 0.62);
}

function makePunchSamples(): Float32Array {
  // Suara pembolong tiket "cek-tik!"
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.22));
  mixInto(out, makeNoiseBurst(0.045, 0x89ab, 0.42), 0.0, 0.9);
  const snapLen = Math.round(SAMPLE_RATE * 0.14);
  const snap = new Float32Array(snapLen);
  let p = 0;
  for (let i = 0; i < snapLen; i += 1) {
    const t = i / snapLen;
    p += (2 * Math.PI * (640 + 280 * t)) / SAMPLE_RATE;
    snap[i] = Math.sin(p) * Math.pow(1 - t, 2.3);
  }
  mixInto(out, snap, 0.05, 0.75);
  return normalizePeak(out, 0.6);
}

function makeSwitchSamples(): Float32Array {
  // Tuas sinyal berubah jalur
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.28));
  mixInto(out, makeNoiseBurst(0.05, 0x9abc, 0.3), 0.0, 0.55);
  const toneLen = Math.round(SAMPLE_RATE * 0.18);
  const tone = new Float32Array(toneLen);
  let p = 0;
  for (let i = 0; i < toneLen; i += 1) {
    const t = i / toneLen;
    const freq = t < 0.45 ? 493.88 : 659.25;
    p += (2 * Math.PI * freq) / SAMPLE_RATE;
    tone[i] = Math.sin(p) * Math.pow(1 - t, 1.8);
  }
  mixInto(out, tone, 0.05, 0.75);
  return normalizePeak(out, 0.62);
}

function makeStampSamples(): Float32Array {
  // Stempel stasiun "duk!" + kilau ceria
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.56));
  const thumpLen = Math.round(SAMPLE_RATE * 0.16);
  const thump = new Float32Array(thumpLen);
  let p = 0;
  for (let i = 0; i < thumpLen; i += 1) {
    const t = i / thumpLen;
    p += (2 * Math.PI * (190 - 95 * t)) / SAMPLE_RATE;
    thump[i] = Math.sin(p) * Math.pow(1 - t, 2.8);
  }
  mixInto(out, thump, 0.0, 0.9);
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, idx) => {
    const len = Math.round(SAMPLE_RATE * 0.2);
    const n = new Float32Array(len);
    let pn = 0;
    for (let i = 0; i < len; i += 1) {
      const t = i / len;
      pn += (2 * Math.PI * f) / SAMPLE_RATE;
      n[i] = Math.sin(pn) * (t < 0.04 ? t / 0.04 : Math.pow(1 - (t - 0.04) / 0.96, 1.9));
    }
    mixInto(out, n, 0.1 + idx * 0.075, 0.58);
  });
  return normalizePeak(out, 0.68);
}

function makeHornSamples(): Float32Array {
  // Klakson keberangkatan hangat
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.55));
  mixInto(out, makeWhistleBlast(0.42, 392.0, 523.25), 0.0, 0.95);
  return normalizePeak(out, 0.65);
}

export function buildTrainAudioSegments(): Record<TrainSfxName, Float32Array> {
  return {
    whistle: makeWhistleSamples(),
    chug: makeChugSamples(),
    clack: makeClackSamples(),
    bell: makeBellSamples(),
    punch: makePunchSamples(),
    switch: makeSwitchSamples(),
    stamp: makeStampSamples(),
    horn: makeHornSamples()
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

export interface BuiltTrainAudioSprite {
  dataUri: string;
  sprite: Record<TrainSfxName, [number, number]>;
  byteLength: number;
}

export function buildTrainAudioSprite(): BuiltTrainAudioSprite {
  const segments = buildTrainAudioSegments();
  const names = Object.keys(segments) as TrainSfxName[];

  let totalSamples = 0;
  for (const name of names) {
    totalSamples += segments[name].length + GAP_SAMPLES;
  }

  const combined = new Float32Array(totalSamples);
  const sprite = {} as Record<TrainSfxName, [number, number]>;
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

class TrainAudioEngine {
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
      const built = buildTrainAudioSprite();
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

  play(name: TrainSfxName): boolean {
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

export const trainAudio = new TrainAudioEngine();
