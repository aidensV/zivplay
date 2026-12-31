/* ZivPlay — Bengkel Zivi
 * Sintesis lokal suara bengkel & kendaraan (PCM 16-bit WAV di memori) via Howler.js
 */
import { Howl, Howler } from 'howler';
import { audioManager } from '../../../shared/audio/audioManager';
import { encodeWavBytes } from '../../../shared/audio/sfx';

export type WorkshopSfxName =
  | 'clank'
  | 'ratchet'
  | 'scrub'
  | 'splash'
  | 'spray'
  | 'sticker'
  | 'honk'
  | 'rev'
  | 'tada';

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

function makeTone(fStart: number, fEnd: number, dur: number, harmonic = 0.2): Float32Array {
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

export function buildWorkshopAudioSegments(): Record<WorkshopSfxName, Float32Array> {
  // clank: pasang komponen logam empuk
  const clank = new Float32Array(Math.round(SAMPLE_RATE * 0.22));
  mixInto(clank, makeTone(540, 290, 0.14, 0.35), 0, 0.9);
  mixInto(clank, makeTone(880, 620, 0.11, 0.25), 0.04, 0.55);

  // ratchet: putar baut kunci inggris "klik-klik-klik"
  const ratchet = new Float32Array(Math.round(SAMPLE_RATE * 0.26));
  mixInto(ratchet, makeTone(1040, 740, 0.055, 0.35), 0, 0.78);
  mixInto(ratchet, makeTone(1160, 820, 0.055, 0.35), 0.075, 0.85);
  mixInto(ratchet, makeTone(1320, 960, 0.065, 0.35), 0.15, 0.9);

  // scrub: busa spons lembut
  const scrub = new Float32Array(Math.round(SAMPLE_RATE * 0.26));
  mixInto(scrub, makeNoise(0.22, 0x3b71, 0.25), 0.01, 0.65);
  mixInto(scrub, makeTone(520, 840, 0.12, 0.1), 0.08, 0.32);

  // splash: semprot air & gelembung
  const splash = new Float32Array(Math.round(SAMPLE_RATE * 0.34));
  mixInto(splash, makeNoise(0.28, 0x9921, 0.18), 0.0, 0.55);
  mixInto(splash, makeTone(360, 720, 0.11, 0.12), 0.05, 0.55);
  mixInto(splash, makeTone(460, 920, 0.11, 0.12), 0.16, 0.55);

  // spray: cat semprot lembut
  const spray = new Float32Array(Math.round(SAMPLE_RATE * 0.3));
  mixInto(spray, makeNoise(0.26, 0x44aa, 0.42), 0.0, 0.52);
  mixInto(spray, makeTone(620, 940, 0.16, 0.15), 0.06, 0.35);

  // sticker: plop kilau
  const sticker = new Float32Array(Math.round(SAMPLE_RATE * 0.26));
  mixInto(sticker, makeTone(784, 1175, 0.12, 0.18), 0, 0.7);
  mixInto(sticker, makeTone(1046.5, 1568, 0.14, 0.15), 0.08, 0.65);

  // honk: klakson mobil lucu "tin-tin!"
  const honk = new Float32Array(Math.round(SAMPLE_RATE * 0.38));
  mixInto(honk, makeTone(466, 480, 0.13, 0.38), 0, 0.85);
  mixInto(honk, makeTone(587, 600, 0.16, 0.34), 0.16, 0.88);

  // rev: mesin brum ramah
  const rev = new Float32Array(Math.round(SAMPLE_RATE * 0.42));
  mixInto(rev, makeTone(145, 295, 0.28, 0.42), 0, 0.72);
  mixInto(rev, makeTone(295, 210, 0.18, 0.32), 0.22, 0.55);

  // tada: selesai merakit kendaraan!
  const tada = new Float32Array(Math.round(SAMPLE_RATE * 0.72));
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    mixInto(tada, makeTone(f, f * 1.01, i === 3 ? 0.34 : 0.16, 0.22), i * 0.095, i === 3 ? 0.82 : 0.62);
  });

  return {
    clank: normalizePeak(clank, 0.66),
    ratchet: normalizePeak(ratchet, 0.64),
    scrub: normalizePeak(scrub, 0.52),
    splash: normalizePeak(splash, 0.56),
    spray: normalizePeak(spray, 0.5),
    sticker: normalizePeak(sticker, 0.6),
    honk: normalizePeak(honk, 0.62),
    rev: normalizePeak(rev, 0.58),
    tada: normalizePeak(tada, 0.68)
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

export interface BuiltWorkshopAudioSprite {
  dataUri: string;
  sprite: Record<WorkshopSfxName, [number, number]>;
  byteLength: number;
}

export function buildWorkshopAudioSprite(): BuiltWorkshopAudioSprite {
  const segs = buildWorkshopAudioSegments();
  const names = Object.keys(segs) as WorkshopSfxName[];
  let total = 0;
  for (const name of names) total += segs[name].length + GAP_SAMPLES;

  const combined = new Float32Array(total);
  const sprite = {} as Record<WorkshopSfxName, [number, number]>;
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

class WorkshopAudioEngine {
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
      const built = buildWorkshopAudioSprite();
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

  play(name: WorkshopSfxName): boolean {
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

export const workshopAudio = new WorkshopAudioEngine();
