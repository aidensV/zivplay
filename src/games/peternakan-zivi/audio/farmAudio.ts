/* ZivPlay — Peternakan Zivi
 * Sintesis lokal suara khas hewan & efek peternakan (PCM 16-bit WAV di memori)
 * menggunakan Howler.js tanpa aset eksternal / jaringan.
 */
import { Howl, Howler } from 'howler';
import { audioManager } from '../../../shared/audio/audioManager';
import { encodeWavBytes } from '../../../shared/audio/sfx';
import type { AnimalId } from '../logic/types';

export type FarmSfxName = AnimalId | 'chew' | 'heart' | 'lullaby' | 'splash';

const SAMPLE_RATE = 22050;
const BASE_VOLUME = 0.62;
const DUCKED_VOLUME = 0.24;
const GAP_SAMPLES = Math.round(SAMPLE_RATE * 0.05);

function biquadBandpass(
  input: Float32Array,
  centerFreq: number,
  q: number
): Float32Array {
  const out = new Float32Array(input.length);
  const w0 = (2 * Math.PI * centerFreq) / SAMPLE_RATE;
  const alpha = Math.sin(w0) / (2 * q);
  const cosw0 = Math.cos(w0);
  const b0 = alpha;
  const b1 = 0;
  const b2 = -alpha;
  const a0 = 1 + alpha;
  const a1 = -2 * cosw0;
  const a2 = 1 - alpha;

  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < input.length; i += 1) {
    const x0 = input[i];
    const y0 = (b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    out[i] = y0;
  }
  return out;
}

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

function makeCowSamples(): Float32Array {
  // "Mooo" hangat rendah dengan formant lembut
  const dur = 0.88;
  const len = Math.round(SAMPLE_RATE * dur);
  const raw = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const freq =
      t < 0.2
        ? 122 + (148 - 122) * (t / 0.2)
        : 148 - 34 * Math.pow((t - 0.2) / 0.8, 1.35) + Math.sin(2 * Math.PI * 4.5 * t) * 2.2;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const norm = (phase / (2 * Math.PI)) % 1;
    const saw = norm * 2 - 1;
    const sub = Math.sin(phase);
    const env =
      t < 0.14
        ? t / 0.14
        : t < 0.65
          ? 1
          : Math.pow(1 - (t - 0.65) / 0.35, 1.7);
    raw[i] = (saw * 0.68 + sub * 0.42) * env;
  }
  const f1 = biquadBandpass(raw, 340, 2.2);
  const f2 = biquadBandpass(raw, 720, 3.0);
  const mixed = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    mixed[i] = f1[i] * 0.8 + f2[i] * 0.32 + raw[i] * 0.18;
  }
  return normalizePeak(lowpassSimple(mixed, 0.28), 0.72);
}

function makeDuckQuackBurst(dur: number, fStart: number, fEnd: number): Float32Array {
  const len = Math.round(SAMPLE_RATE * dur);
  const raw = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const freq = fStart + (fEnd - fStart) * t;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const norm = (phase / (2 * Math.PI)) % 1;
    const saw = norm * 2 - 1;
    const env = t < 0.1 ? t / 0.1 : Math.pow(1 - (t - 0.1) / 0.9, 1.25);
    raw[i] = saw * env;
  }
  const q1 = biquadBandpass(raw, 940, 2.6);
  const q2 = biquadBandpass(raw, 1680, 3.2);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    out[i] = q1[i] * 0.9 + q2[i] * 0.55;
  }
  return normalizePeak(out, 0.68);
}

function makeDuckSamples(): Float32Array {
  // "Kwek! Kwek! Kwek!"
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.72));
  mixInto(out, makeDuckQuackBurst(0.16, 255, 195), 0.0, 0.95);
  mixInto(out, makeDuckQuackBurst(0.15, 270, 200), 0.22, 1.0);
  mixInto(out, makeDuckQuackBurst(0.19, 250, 175), 0.43, 0.92);
  return normalizePeak(out, 0.72);
}

function makeChickenCluck(fStart: number, fPeak: number, dur: number): Float32Array {
  const len = Math.round(SAMPLE_RATE * dur);
  const raw = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const freq =
      t < 0.35
        ? fStart + (fPeak - fStart) * (t / 0.35)
        : fPeak - (fPeak - fStart * 0.85) * ((t - 0.35) / 0.65);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const norm = (phase / (2 * Math.PI)) % 1;
    const wave = norm < 0.5 ? norm * 4 - 1 : 3 - norm * 4;
    const env = Math.sin(t * Math.PI);
    raw[i] = (wave * 0.65 + Math.sin(phase) * 0.35) * env;
  }
  return normalizePeak(biquadBandpass(raw, 1180, 1.5), 0.7);
}

function makeChickenSamples(): Float32Array {
  // "Petok-petok-kok!" ceria khas ayam
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.78));
  mixInto(out, makeChickenCluck(420, 740, 0.095), 0.0, 0.85);
  mixInto(out, makeChickenCluck(460, 820, 0.095), 0.13, 0.9);
  mixInto(out, makeChickenCluck(510, 960, 0.13), 0.27, 1.0);
  // Nada akhir naik sedikit seperti "kok!"
  const tailLen = Math.round(SAMPLE_RATE * 0.24);
  const tail = new Float32Array(tailLen);
  let phase = 0;
  for (let i = 0; i < tailLen; i += 1) {
    const t = i / tailLen;
    const freq = 580 + 340 * Math.sin(t * Math.PI * 0.85) - 180 * t;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const saw = ((phase / (2 * Math.PI)) % 1) * 2 - 1;
    const env = t < 0.12 ? t / 0.12 : Math.pow(1 - (t - 0.12) / 0.88, 1.45);
    tail[i] = saw * env;
  }
  mixInto(out, normalizePeak(biquadBandpass(tail, 1320, 2.0), 0.72), 0.45, 0.95);
  return normalizePeak(out, 0.72);
}

function makeGoatSamples(): Float32Array {
  // "Mbeeeek!" vibrato cepat khas kambing
  const dur = 0.72;
  const len = Math.round(SAMPLE_RATE * dur);
  const raw = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const sec = i / SAMPLE_RATE;
    const vibrato = Math.sin(2 * Math.PI * 22 * sec);
    const freq = 305 - 32 * t + vibrato * 24;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const saw = ((phase / (2 * Math.PI)) % 1) * 2 - 1;
    const ampMod = 0.68 + 0.32 * Math.sin(2 * Math.PI * 22 * sec);
    const env =
      t < 0.08
        ? t / 0.08
        : t < 0.72
          ? 1
          : Math.pow(1 - (t - 0.72) / 0.28, 1.6);
    raw[i] = saw * env * ampMod;
  }
  const f1 = biquadBandpass(raw, 760, 2.4);
  const f2 = biquadBandpass(raw, 1850, 3.0);
  const mixed = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    mixed[i] = f1[i] * 0.8 + f2[i] * 0.45 + raw[i] * 0.14;
  }
  return normalizePeak(mixed, 0.7);
}

function makeSheepSamples(): Float32Array {
  // "Beeee..." lebih lembut dan rendah dari kambing
  const dur = 0.78;
  const len = Math.round(SAMPLE_RATE * dur);
  const raw = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const sec = i / SAMPLE_RATE;
    const vibrato = Math.sin(2 * Math.PI * 11 * sec);
    const freq = 235 - 48 * t + vibrato * 10;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const norm = (phase / (2 * Math.PI)) % 1;
    const tri = norm < 0.5 ? norm * 4 - 1 : 3 - norm * 4;
    const saw = norm * 2 - 1;
    const ampMod = 0.78 + 0.22 * vibrato;
    const env =
      t < 0.12
        ? t / 0.12
        : t < 0.65
          ? 1
          : Math.pow(1 - (t - 0.65) / 0.35, 1.8);
    raw[i] = (tri * 0.6 + saw * 0.4) * env * ampMod;
  }
  const warm = biquadBandpass(raw, 560, 1.8);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    out[i] = warm[i] * 0.85 + raw[i] * 0.2;
  }
  return normalizePeak(lowpassSimple(out, 0.35), 0.7);
}

function makeHorseSamples(): Float32Array {
  // "Hiii-hihi!" meringkik naik lalu turun melompat
  const dur = 0.84;
  const len = Math.round(SAMPLE_RATE * dur);
  const raw = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const sec = i / SAMPLE_RATE;
    const base =
      t < 0.25
        ? 620 + (1160 - 620) * (t / 0.25)
        : 1160 - 580 * Math.pow((t - 0.25) / 0.75, 0.85);
    const flutter = Math.sin(2 * Math.PI * 15 * sec) * (t > 0.22 ? 95 : 25);
    const freq = Math.max(260, base + flutter);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const saw = ((phase / (2 * Math.PI)) % 1) * 2 - 1;
    const pulse = t < 0.28 ? 1 : 0.6 + 0.4 * Math.sin(2 * Math.PI * 14 * sec);
    const env =
      t < 0.08
        ? t / 0.08
        : t < 0.76
          ? 1
          : Math.pow(1 - (t - 0.76) / 0.24, 1.5);
    raw[i] = saw * env * pulse;
  }
  const f1 = biquadBandpass(raw, 1300, 2.2);
  const f2 = biquadBandpass(raw, 2350, 2.8);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    out[i] = f1[i] * 0.75 + f2[i] * 0.42;
  }
  return normalizePeak(out, 0.68);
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

function makeChewSamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.46));
  mixInto(out, makeNoiseBurst(0.095, 0x1337, 0.22), 0.0, 0.9);
  mixInto(out, makeNoiseBurst(0.09, 0x4211, 0.26), 0.14, 1.0);
  mixInto(out, makeNoiseBurst(0.11, 0x9931, 0.2), 0.29, 0.85);
  return normalizePeak(out, 0.55);
}

function makeChimeNote(freq: number, dur: number, peak = 0.32): Float32Array {
  const len = Math.round(SAMPLE_RATE * dur);
  const out = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = t < 0.03 ? t / 0.03 : Math.pow(1 - (t - 0.03) / 0.97, 2.0);
    out[i] = (Math.sin(phase) * 0.78 + Math.sin(phase * 2) * 0.22) * env * peak;
  }
  return out;
}

function makeHeartSamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.62));
  mixInto(out, makeChimeNote(523.25, 0.28, 0.4), 0.0);
  mixInto(out, makeChimeNote(659.25, 0.3, 0.42), 0.09);
  mixInto(out, makeChimeNote(783.99, 0.38, 0.45), 0.18);
  return normalizePeak(out, 0.6);
}

function makeLullabySamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.92));
  mixInto(out, makeChimeNote(587.33, 0.34, 0.34), 0.0); // D5
  mixInto(out, makeChimeNote(493.88, 0.34, 0.32), 0.22); // B4
  mixInto(out, makeChimeNote(392.0, 0.48, 0.34), 0.44); // G4
  return normalizePeak(out, 0.5);
}

function makeSplashSamples(): Float32Array {
  const out = new Float32Array(Math.round(SAMPLE_RATE * 0.42));
  mixInto(out, makeNoiseBurst(0.24, 0x77b2, 0.14), 0.0, 0.85);
  mixInto(out, makeChimeNote(540, 0.14, 0.25), 0.04);
  mixInto(out, makeChimeNote(720, 0.12, 0.2), 0.12);
  return normalizePeak(out, 0.52);
}

export function buildFarmAudioSegments(): Record<FarmSfxName, Float32Array> {
  return {
    cow: makeCowSamples(),
    chicken: makeChickenSamples(),
    duck: makeDuckSamples(),
    goat: makeGoatSamples(),
    sheep: makeSheepSamples(),
    horse: makeHorseSamples(),
    chew: makeChewSamples(),
    heart: makeHeartSamples(),
    lullaby: makeLullabySamples(),
    splash: makeSplashSamples()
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

export interface BuiltFarmAudioSprite {
  dataUri: string;
  sprite: Record<FarmSfxName, [number, number]>;
  byteLength: number;
}

export function buildFarmAudioSprite(): BuiltFarmAudioSprite {
  const segments = buildFarmAudioSegments();
  const names = Object.keys(segments) as FarmSfxName[];

  let totalSamples = 0;
  for (const name of names) {
    totalSamples += segments[name].length + GAP_SAMPLES;
  }

  const combined = new Float32Array(totalSamples);
  const sprite = {} as Record<FarmSfxName, [number, number]>;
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

class FarmAudioEngine {
  private howl: Howl | null = null;
  private muted = false;
  private ducked = false;
  private failed = false;
  private unsubscribeAudio: (() => void) | null = null;
  private listeners = new Set<(failed: boolean) => void>();

  init(): void {
    if (!this.unsubscribeAudio) {
      this.unsubscribeAudio = audioManager.subscribe((snap) => {
        this.setMuted(snap.muted);
        this.setDucking(snap.speaking);
      });
    }
  }

  subscribe(listener: (failed: boolean) => void): () => void {
    this.listeners.add(listener);
    listener(this.failed);
    return () => {
      this.listeners.delete(listener);
    };
  }

  hasFailed(): boolean {
    return this.failed;
  }

  private setFailed(nextFailed: boolean): void {
    if (this.failed === nextFailed) return;
    this.failed = nextFailed;
    for (const listener of this.listeners) {
      listener(this.failed);
    }
  }

  private ensureHowl(forceRetry = false): Howl | null {
    if (forceRetry && this.howl) {
      try {
        this.howl.unload();
      } catch {
        // abaikan
      }
      this.howl = null;
      this.setFailed(false);
    }
    if (this.howl) return this.howl;
    if (typeof window === 'undefined') {
      this.setFailed(true);
      return null;
    }

    try {
      const built = buildFarmAudioSprite();
      this.setFailed(false);
      this.howl = new Howl({
        src: [built.dataUri],
        format: ['wav'],
        sprite: built.sprite,
        volume: this.ducked ? DUCKED_VOLUME : BASE_VOLUME,
        mute: this.muted,
        html5: false,
        preload: true,
        onloaderror: () => {
          this.setFailed(true);
        },
        onplayerror: () => {
          this.setFailed(true);
        }
      });
      return this.howl;
    } catch {
      this.howl = null;
      this.setFailed(true);
      return null;
    }
  }

  setMuted(muted: boolean): void {
    this.muted = Boolean(muted);
    if (this.howl) {
      try {
        this.howl.mute(this.muted);
        if (this.muted) {
          this.howl.stop();
        }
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

  play(name: FarmSfxName, options?: { retry?: boolean }): boolean {
    if (this.muted || audioManager.isMuted()) return false;
    const howl = this.ensureHowl(Boolean(options?.retry && this.failed));
    if (!howl || this.failed) return false;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume().catch(() => undefined);
      }
      howl.play(name);
      return !this.failed;
    } catch {
      this.setFailed(true);
      return false;
    }
  }

  playAnimal(id: AnimalId, options?: { retry?: boolean }): boolean {
    return this.play(id, options);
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
    this.setFailed(false);
  }
}

export const farmAudio = new FarmAudioEngine();
