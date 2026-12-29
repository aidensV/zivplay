/* ZivPlay — Facade audio bersama: koordinasi narasi TTS lokal + SFX Howler.js */
import { HowlerSfxEngine, type SfxSpriteName } from './sfx';
import { LocalIndonesianVoice, type SpeakOptions, type VoiceAvailability } from './voice';

export interface AudioSnapshot {
  muted: boolean;
  speaking: boolean;
  voiceAvailability: VoiceAvailability;
}

type Listener = (snapshot: AudioSnapshot) => void;

class SharedAudioManager {
  private sfx: HowlerSfxEngine;
  private voice: LocalIndonesianVoice;
  private muted = false;
  private speaking = false;
  private voiceAvailability: VoiceAvailability = 'unknown';
  private listeners = new Set<Listener>();
  private initialized = false;

  constructor() {
    this.sfx = new HowlerSfxEngine();
    this.voice = new LocalIndonesianVoice({
      onSpeakingChange: (isSpeaking) => {
        this.speaking = isSpeaking;
        this.sfx.setDucking(isSpeaking);
        this.emit();
      },
      onAvailabilityChange: (status) => {
        this.voiceAvailability = status;
        this.emit();
      }
    });
  }

  init(): void {
    if (this.initialized) return;
    this.initialized = true;
    this.voice.init();
    this.voiceAvailability = this.voice.getAvailability();
    this.emit();
  }

  dispose(): void {
    this.voice.dispose();
    this.sfx.dispose();
    this.speaking = false;
    this.initialized = false;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): AudioSnapshot {
    return {
      muted: this.muted,
      speaking: this.speaking,
      voiceAvailability: this.voiceAvailability
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  unlock(): void {
    this.init();
    this.sfx.unlock();
    this.voice.refreshVoice();
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(nextMuted: boolean): boolean {
    this.muted = Boolean(nextMuted);
    this.voice.setMuted(this.muted);
    this.sfx.setMuted(this.muted);
    if (this.muted) {
      this.speaking = false;
      this.sfx.setDucking(false);
    }
    this.emit();
    return this.muted;
  }

  toggleMute(): boolean {
    return this.setMuted(!this.muted);
  }

  setLastText(text: string): void {
    this.voice.setLastText(text);
  }

  hasLocalIndonesianVoice(): boolean {
    return this.voice.hasLocalVoice();
  }

  stopSpeech(): void {
    this.voice.stop();
  }

  stopAll(): void {
    this.voice.stop();
    this.sfx.stopAll();
  }

  speak(text: string, options?: SpeakOptions): boolean {
    return this.voice.speak(text, options);
  }

  replay(options?: SpeakOptions): boolean {
    if (this.muted) return false;
    this.sfx.play('tap');
    return this.voice.replay(options);
  }

  playSfx(name: SfxSpriteName): void {
    this.sfx.play(name);
  }

  playTap(): void {
    this.sfx.play('tap');
  }

  playPop(): void {
    this.sfx.play('pop');
  }

  playWhoosh(): void {
    this.sfx.play('whoosh');
  }

  playBasket(): void {
    this.sfx.play('basket');
  }

  playCount(n: number): void {
    this.sfx.playCount(n);
  }

  playSuccess(): void {
    this.sfx.play('success');
  }

  playGentleHint(): void {
    this.sfx.play('hint');
  }

  playFanfare(): void {
    this.sfx.play('fanfare');
  }
}

export const audioManager = new SharedAudioManager();
