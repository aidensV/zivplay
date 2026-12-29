/* ZivPlay — Pengelola narasi Web Speech API bahasa Indonesia lokal (tanpa MP3 / cloud). */

export interface SpeakOptions {
  onDone?: (completed: boolean) => void;
  onStart?: () => void;
  rate?: number;
  pitch?: number;
  startTimeoutMs?: number;
  keepAsLast?: boolean;
}

export interface VoiceLike {
  lang?: string;
  name?: string;
  localService?: boolean;
}

export function normalizeLang(lang: string | undefined | null): string {
  return String(lang ?? '')
    .trim()
    .replace(/_/g, '-')
    .toLowerCase();
}

export function isExcludedRegionalVoice(voice: VoiceLike | null | undefined): boolean {
  if (!voice) return true;
  const lang = normalizeLang(voice.lang);
  const name = String(voice.name ?? '').trim().toLowerCase();
  if (/^(jv|jav|su|sun)(-|$)/.test(lang)) return true;
  if (/\b(javanese|sundanese|jawa|sunda)\b/.test(name)) return true;
  return false;
}

export function isLocalIndonesianVoice(voice: VoiceLike | null | undefined): boolean {
  if (!voice || voice.localService !== true) return false;
  if (isExcludedRegionalVoice(voice)) return false;
  const lang = normalizeLang(voice.lang);
  return lang === 'id-id' || lang === 'in-id' || lang === 'id' || lang === 'in';
}

/**
 * Pilih suara Indonesia lokal terbaik dari daftar getVoices().
 * Prioritas: id-ID (atau id_ID) lokal -> in-ID (atau in_ID) lokal -> id/in lokal.
 * Menolak suara remote dan bahasa daerah/asing.
 */
export function selectLocalIndonesianVoice<T extends VoiceLike>(voices: readonly T[]): T | null {
  if (!voices.length) return null;

  const exactId = voices.find(
    (v) => v && v.localService === true && !isExcludedRegionalVoice(v) && normalizeLang(v.lang) === 'id-id'
  );
  if (exactId) return exactId;

  const exactLegacyIn = voices.find(
    (v) => v && v.localService === true && !isExcludedRegionalVoice(v) && normalizeLang(v.lang) === 'in-id'
  );
  if (exactLegacyIn) return exactLegacyIn;

  const anyId = voices.find((v) => isLocalIndonesianVoice(v));
  return anyId ?? null;
}

export type VoiceAvailability = 'unknown' | 'available' | 'unavailable';

export class LocalIndonesianVoice {
  private voice: SpeechSynthesisVoice | null = null;
  private voicesReady = false;
  private speakToken = 0;
  private speakTimer: ReturnType<typeof setTimeout> | null = null;
  private startWatchdogTimer: ReturnType<typeof setTimeout> | null = null;
  private muted = false;
  private lastText = '';
  private ttsStartTimeoutMs = 1200;
  private voicesChangedListener: (() => void) | null = null;
  private onSpeakingChange?: (speaking: boolean) => void;
  private onAvailabilityChange?: (status: VoiceAvailability) => void;
  private initialized = false;

  constructor(callbacks?: {
    onSpeakingChange?: (speaking: boolean) => void;
    onAvailabilityChange?: (status: VoiceAvailability) => void;
  }) {
    this.onSpeakingChange = callbacks?.onSpeakingChange;
    this.onAvailabilityChange = callbacks?.onAvailabilityChange;
  }

  init(): void {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;
    this.refreshVoice();

    const synth = window.speechSynthesis;
    if (synth) {
      const handleVoicesChanged = () => {
        this.refreshVoice();
      };
      this.voicesChangedListener = handleVoicesChanged;
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', handleVoicesChanged);
      } else {
        synth.onvoiceschanged = handleVoicesChanged;
      }
    }
  }

  dispose(): void {
    this.stop();
    if (typeof window !== 'undefined' && window.speechSynthesis && this.voicesChangedListener) {
      const synth = window.speechSynthesis;
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', this.voicesChangedListener);
      } else if (synth.onvoiceschanged === this.voicesChangedListener) {
        synth.onvoiceschanged = null;
      }
    }
    this.voicesChangedListener = null;
    this.initialized = false;
  }

  getLastText(): string {
    return this.lastText;
  }

  setLastText(text: string): void {
    this.lastText = String(text ?? '').trim();
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(nextMuted: boolean): void {
    this.muted = Boolean(nextMuted);
    if (this.muted) {
      this.stop();
    }
  }

  getAvailability(): VoiceAvailability {
    if (!this.voicesReady) return 'unknown';
    return this.voice ? 'available' : 'unavailable';
  }

  hasLocalVoice(): boolean {
    return Boolean(this.refreshVoice());
  }

  refreshVoice(): SpeechSynthesisVoice | null {
    const prevStatus = this.getAvailability();
    this.voice = null;
    this.voicesReady = false;

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.voicesReady = true;
      if (prevStatus !== 'unavailable') {
        this.onAvailabilityChange?.('unavailable');
      }
      return null;
    }

    const synth = window.speechSynthesis;
    if (typeof synth.getVoices !== 'function') {
      this.voicesReady = true;
      if (prevStatus !== 'unavailable') {
        this.onAvailabilityChange?.('unavailable');
      }
      return null;
    }

    let voices: SpeechSynthesisVoice[] = [];
    try {
      voices = synth.getVoices() || [];
    } catch {
      voices = [];
    }

    if (!voices.length) {
      if (prevStatus !== 'unknown') {
        this.onAvailabilityChange?.('unknown');
      }
      return null;
    }

    this.voicesReady = true;
    this.voice = selectLocalIndonesianVoice(voices);
    const nextStatus = this.getAvailability();
    if (prevStatus !== nextStatus) {
      this.onAvailabilityChange?.(nextStatus);
    }
    return this.voice;
  }

  private clearTimers(): void {
    if (this.speakTimer !== null) {
      clearTimeout(this.speakTimer);
      this.speakTimer = null;
    }
    if (this.startWatchdogTimer !== null) {
      clearTimeout(this.startWatchdogTimer);
      this.startWatchdogTimer = null;
    }
  }

  stop(): void {
    this.speakToken += 1;
    this.clearTimers();
    this.onSpeakingChange?.(false);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const synth = window.speechSynthesis;
      if (typeof synth.cancel === 'function') {
        try {
          synth.cancel();
        } catch {
          // Abaikan error cancel pada browser tertentu saat antrean kosong
        }
      }
    }
  }

  speak(text: string, options: SpeakOptions = {}): boolean {
    const clean = String(text ?? '').trim();
    const onDone = typeof options.onDone === 'function' ? options.onDone : undefined;

    if (!clean) {
      onDone?.(false);
      return false;
    }
    if (!options.keepAsLast) {
      this.lastText = clean;
    }
    if (this.muted) {
      onDone?.(false);
      return false;
    }

    const localVoice = this.refreshVoice();
    const canTryTts = Boolean(
      typeof window !== 'undefined' &&
        localVoice &&
        'speechSynthesis' in window &&
        typeof window.speechSynthesis.speak === 'function' &&
        typeof window.SpeechSynthesisUtterance === 'function'
    );

    this.stop();

    if (!canTryTts) {
      onDone?.(false);
      return false;
    }

    const token = this.speakToken;
    let settled = false;
    let ttsStarted = false;
    let utter: SpeechSynthesisUtterance | null = null;

    const clearUtterHandlers = () => {
      if (!utter) return;
      utter.onstart = null;
      utter.onend = null;
      utter.onerror = null;
    };

    const finish = (completed: boolean) => {
      if (settled) return;
      settled = true;
      clearUtterHandlers();
      if (token === this.speakToken) {
        this.clearTimers();
        this.onSpeakingChange?.(false);
      }
      if (token !== this.speakToken || this.muted) return;
      onDone?.(completed);
    };

    try {
      utter = new window.SpeechSynthesisUtterance(clean);
      utter.voice = localVoice;
      utter.lang = 'id-ID';
      utter.rate = typeof options.rate === 'number' ? options.rate : 0.94;
      utter.pitch = typeof options.pitch === 'number' ? options.pitch : 1.06;
      utter.volume = 1;
    } catch {
      finish(false);
      return false;
    }

    utter.onstart = () => {
      if (token !== this.speakToken || this.muted || settled) return;
      ttsStarted = true;
      if (this.startWatchdogTimer !== null) {
        clearTimeout(this.startWatchdogTimer);
        this.startWatchdogTimer = null;
      }
      this.onSpeakingChange?.(true);
      options.onStart?.();
    };

    utter.onend = () => {
      if (token !== this.speakToken || this.muted || settled) return;
      ttsStarted = true;
      finish(true);
    };

    utter.onerror = () => {
      if (token !== this.speakToken || this.muted || settled) return;
      finish(false);
    };

    // Jeda mikro setelah cancel() agar antrean Chrome/Firefox tidak menelan narasi baru
    this.speakTimer = setTimeout(() => {
      this.speakTimer = null;
      if (token !== this.speakToken || this.muted || settled || !utter) return;

      const currentVoice = this.refreshVoice();
      if (!currentVoice) {
        finish(false);
        return;
      }

      try {
        utter.voice = currentVoice;
        utter.lang = 'id-ID';
        window.speechSynthesis.speak(utter);
      } catch {
        finish(false);
        return;
      }

      if (!ttsStarted && !settled) {
        const timeoutMs =
          typeof options.startTimeoutMs === 'number'
            ? options.startTimeoutMs
            : this.ttsStartTimeoutMs;
        this.startWatchdogTimer = setTimeout(() => {
          this.startWatchdogTimer = null;
          if (token !== this.speakToken || this.muted || settled || ttsStarted) return;
          if (window.speechSynthesis && window.speechSynthesis.speaking === true) {
            // Browser berbicara tanpa memicu onstart; hindari pemutusan prematur
            ttsStarted = true;
            this.onSpeakingChange?.(true);
            options.onStart?.();
            return;
          }
          try {
            window.speechSynthesis.cancel();
          } catch {
            // abaikan
          }
          finish(false);
        }, timeoutMs);
      }
    }, 40);

    return true;
  }

  replay(options: SpeakOptions = {}): boolean {
    if (!this.lastText || this.muted) return false;
    return this.speak(this.lastText, {
      ...options,
      keepAsLast: true
    });
  }
}
