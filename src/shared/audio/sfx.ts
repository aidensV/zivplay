/* ZivPlay — Generator sampel SFX orisinal di memori (PCM 16-bit WAV)
 * yang dikelola & diputar melalui Howler.js tanpa aset eksternal/jaringan.
 */
import { Howl, Howler } from 'howler';

export type SfxSpriteName =
  | 'tap'
  | 'pop'
  | 'whoosh'
  | 'basket'
  | 'count1'
  | 'count2'
  | 'count3'
  | 'count4'
  | 'success'
  | 'hint'
  | 'fanfare';

interface SegmentDef {
  samples: Float32Array;
}

const SAMPLE_RATE = 22050;
const BASE_VOLUME = 0.56;
const DUCKED_VOLUME = 0.2;
const GAP_SAMPLES = Math.round(SAMPLE_RATE * 0.04); // jeda 40ms antar sprite agar bersih

function makeToneSamples(
  freqStart: number,
  durationSec: number,
  type: 'sine' | 'triangle',
  peak: number,
  freqEnd?: number
): Float32Array {
  const len = Math.max(1, Math.round(SAMPLE_RATE * durationSec));
  const out = new Float32Array(len);
  const attack = Math.min(len, Math.round(SAMPLE_RATE * 0.012));
  let phase = 0;

  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const freq =
      freqEnd && freqEnd > 0
        ? freqStart * Math.pow(freqEnd / freqStart, t)
        : freqStart;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;

    let wave: number;
    if (type === 'triangle') {
      const norm = (phase / (2 * Math.PI)) % 1;
      wave = norm < 0.5 ? norm * 4 - 1 : 3 - norm * 4;
    } else {
      wave = Math.sin(phase);
    }

    const env =
      i < attack
        ? i / attack
        : Math.pow(1 - (i - attack) / Math.max(1, len - attack), 1.9);
    out[i] = wave * env * peak;
  }

  return out;
}

function mixSegments(
  durationSec: number,
  parts: Array<{ startSec: number; samples: Float32Array }>
): Float32Array {
  const len = Math.max(1, Math.round(SAMPLE_RATE * durationSec));
  const out = new Float32Array(len);
  for (const part of parts) {
    const offset = Math.round(part.startSec * SAMPLE_RATE);
    for (let i = 0; i < part.samples.length; i += 1) {
      const idx = offset + i;
      if (idx >= len) break;
      out[idx] += part.samples[i];
    }
  }
  for (let i = 0; i < len; i += 1) {
    if (out[i] > 0.95) out[i] = 0.95;
    if (out[i] < -0.95) out[i] = -0.95;
  }
  return out;
}

function makeWhooshSamples(durationSec = 0.14, peak = 0.16): Float32Array {
  const len = Math.max(1, Math.round(SAMPLE_RATE * durationSec));
  const out = new Float32Array(len);
  // Deterministic PRNG agar sprite identik di setiap load & pengujian
  let seed = 0x5a17f2;
  let prev = 0;
  for (let i = 0; i < len; i += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    // Low-pass filter lembut agar terdengar seperti desis kain/angin, bukan statik keras
    const alpha = 0.08 + 0.18 * Math.sin((i / len) * Math.PI);
    prev = prev + alpha * (white - prev);
    const env = Math.sin((i / len) * Math.PI);
    out[i] = prev * env * peak;
  }
  return out;
}

function makeCountSegment(freq: number): Float32Array {
  return mixSegments(0.28, [
    { startSec: 0, samples: makeToneSamples(freq, 0.16, 'triangle', 0.34, freq * 1.04) },
    { startSec: 0.08, samples: makeToneSamples(freq * 1.5, 0.18, 'sine', 0.16) }
  ]);
}

export function buildSfxSegments(): Record<SfxSpriteName, SegmentDef> {
  return {
    tap: {
      samples: makeToneSamples(520, 0.09, 'triangle', 0.28, 680)
    },
    pop: {
      samples: makeToneSamples(420, 0.11, 'sine', 0.34, 760)
    },
    whoosh: {
      samples: makeWhooshSamples(0.14, 0.2)
    },
    basket: {
      samples: mixSegments(0.16, [
        { startSec: 0, samples: makeToneSamples(260, 0.09, 'triangle', 0.26, 360) },
        { startSec: 0.04, samples: makeToneSamples(420, 0.1, 'sine', 0.16, 310) }
      ])
    },
    count1: { samples: makeCountSegment(523.25) },
    count2: { samples: makeCountSegment(659.25) },
    count3: { samples: makeCountSegment(783.99) },
    count4: { samples: makeCountSegment(880.0) },
    success: {
      samples: mixSegments(0.44, [
        { startSec: 0, samples: makeToneSamples(523.25, 0.14, 'triangle', 0.3) },
        { startSec: 0.09, samples: makeToneSamples(659.25, 0.14, 'triangle', 0.3) },
        { startSec: 0.18, samples: makeToneSamples(783.99, 0.24, 'triangle', 0.34) }
      ])
    },
    hint: {
      samples: mixSegments(0.3, [
        { startSec: 0, samples: makeToneSamples(370, 0.13, 'sine', 0.24, 330) },
        { startSec: 0.1, samples: makeToneSamples(310, 0.18, 'sine', 0.2, 290) }
      ])
    },
    fanfare: {
      samples: mixSegments(0.7, [
        { startSec: 0, samples: makeToneSamples(523.25, 0.14, 'triangle', 0.26) },
        { startSec: 0.095, samples: makeToneSamples(659.25, 0.14, 'triangle', 0.26) },
        { startSec: 0.19, samples: makeToneSamples(783.99, 0.14, 'triangle', 0.28) },
        { startSec: 0.285, samples: makeToneSamples(1046.5, 0.36, 'triangle', 0.3) }
      ])
    }
  };
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i += 1) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

export function encodeWavBytes(pcmSamples: Float32Array, sampleRate = SAMPLE_RATE): Uint8Array {
  const byteLength = 44 + pcmSamples.length * 2;
  const buffer = new ArrayBuffer(byteLength);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, byteLength - 8, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeAscii(view, 36, 'data');
  view.setUint32(40, pcmSamples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < pcmSamples.length; i += 1) {
    const s = Math.max(-1, Math.min(1, pcmSamples[i]));
    const int16 = s < 0 ? s * 0x8000 : s * 0x7fff;
    view.setInt16(offset, Math.round(int16), true);
    offset += 2;
  }

  return new Uint8Array(buffer);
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

export interface BuiltSfxSprite {
  dataUri: string;
  sprite: Record<SfxSpriteName, [number, number]>;
  totalSamples: number;
  byteLength: number;
}

export function buildSfxSprite(): BuiltSfxSprite {
  const segments = buildSfxSegments();
  const names = Object.keys(segments) as SfxSpriteName[];

  let totalSamples = 0;
  for (const name of names) {
    totalSamples += segments[name].samples.length + GAP_SAMPLES;
  }

  const combined = new Float32Array(totalSamples);
  const sprite = {} as Record<SfxSpriteName, [number, number]>;
  let cursor = 0;

  for (const name of names) {
    const seg = segments[name].samples;
    combined.set(seg, cursor);
    const startMs = Math.round((cursor / SAMPLE_RATE) * 1000);
    const durMs = Math.round((seg.length / SAMPLE_RATE) * 1000);
    sprite[name] = [startMs, Math.max(10, durMs)];
    cursor += seg.length + GAP_SAMPLES;
  }

  const wavBytes = encodeWavBytes(combined, SAMPLE_RATE);
  const dataUri = `data:audio/wav;base64,${bytesToBase64(wavBytes)}`;

  return {
    dataUri,
    sprite,
    totalSamples,
    byteLength: wavBytes.byteLength
  };
}

export class HowlerSfxEngine {
  private howl: Howl | null = null;
  private muted = false;
  private ducked = false;
  private unlocked = false;

  private ensureHowl(): Howl | null {
    if (this.howl) return this.howl;
    if (typeof window === 'undefined') return null;

    try {
      const built = buildSfxSprite();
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

  unlock(): void {
    const howl = this.ensureHowl();
    if (this.unlocked) return;

    try {
      const ctx = Howler.ctx;
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
      }
      if (howl) {
        this.unlocked = true;
      }
    } catch {
      // Abaikan jika browser membatasi AudioContext sebelum interaksi penuh
    }
  }

  setMuted(nextMuted: boolean): void {
    this.muted = Boolean(nextMuted);
    try {
      Howler.mute(this.muted);
    } catch {
      // abaikan
    }
    if (this.howl) {
      this.howl.mute(this.muted);
      if (this.muted) {
        this.howl.stop();
      }
    }
  }

  setDucking(active: boolean): void {
    if (this.ducked === active) return;
    this.ducked = active;
    if (!this.howl) return;
    const target = active ? DUCKED_VOLUME : BASE_VOLUME;
    try {
      this.howl.volume(target);
    } catch {
      // abaikan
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

  play(name: SfxSpriteName): void {
    if (this.muted) return;
    const howl = this.ensureHowl();
    if (!howl) return;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume().catch(() => undefined);
      }
      howl.play(name);
    } catch {
      // Jangan sampai kegagalan audio menghentikan permainan
    }
  }

  playCount(n: number): void {
    const clamped = Math.min(Math.max(1, Math.round(n || 1)), 4);
    this.play(`count${clamped}` as SfxSpriteName);
  }

  dispose(): void {
    if (this.howl) {
      try {
        this.howl.stop();
        this.howl.unload();
      } catch {
        // abaikan
      }
      this.howl = null;
    }
    this.unlocked = false;
  }
}
