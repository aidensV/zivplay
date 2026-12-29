/* ZivPlay — Pasar Ceria
 * Pengelola suara lokal tanpa jaringan:
 * - Prioritas 1: speechSynthesis bahasa Indonesia lokal (localService === true),
 *   mengenali kode in_ID, in-ID, id_ID, id-ID (tanpa suara daerah Javanese/Sundanese)
 *   dan memakai lang standar 'id-ID' dengan objek voice yang tepat.
 * - Prioritas 2 (lazy fallback): putar SATU rekaman MP3 lokal yang diminta
 *   (assets/voice/id/<id>.mp3) via HTMLAudioElement hanya bila tidak ada voice
 *   Indonesia lokal, API error, atau voice tidak mulai berbicara sebelum start.
 * - Tidak memuat MP3 apa pun saat membuka game atau pada jalur TTS yang sukses.
 * - Peta teks -> id dimuat dari skrip klasik js/voice-manifest.js (tanpa fetch, aman di file://).
 * - Efek sentuh & perayaan lembut melalui Web Audio API (tanpa musik/file eksternal).
 */
(function (global) {
  'use strict';

  var SILENT_WAV_DATA_URI =
    'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';

  var AudioEngine = {
    muted: false,
    lastText: '',
    ctx: null,
    voice: null,
    speakToken: 0,
    voicesReady: false,
    ttsStartTimeoutMs: 1200,
    _clip: null,
    _clipUnlocked: false,
    _currentClipSrc: '',
    _isClipPlaying: false,
    _speakTimer: null,
    _startWatchdogTimer: null,

    init: function () {
      this._pickIndonesianVoice();
      if ('speechSynthesis' in global) {
        var onChange = function () {
          this._pickIndonesianVoice();
        }.bind(this);
        if (typeof global.speechSynthesis.addEventListener === 'function') {
          global.speechSynthesis.addEventListener('voiceschanged', onChange);
        } else {
          global.speechSynthesis.onvoiceschanged = onChange;
        }
      }
    },

    _getManifest: function () {
      var manifest = global.ZivVoiceManifest;
      if (!manifest || !manifest.cues) return null;
      return manifest;
    },

    getClipPath: function (text) {
      var clean = String(text || '').trim();
      var manifest = this._getManifest();
      if (!clean || !manifest) return '';
      var cues = manifest.cues;
      if (!Object.prototype.hasOwnProperty.call(cues, clean)) return '';
      var id = String(cues[clean] || '').trim();
      if (!id) return '';
      var base = typeof manifest.basePath === 'string' ? manifest.basePath : 'assets/voice/id/';
      var ext = typeof manifest.extension === 'string' ? manifest.extension : '.mp3';
      return base + id + ext;
    },

    hasRecordedClip: function (text) {
      return Boolean(this.getClipPath(text));
    },

    _ensureClip: function () {
      if (this._clip) return this._clip;
      if (typeof global.Audio !== 'function') return null;
      try {
        var el = new global.Audio();
        el.preload = 'none';
        this._clip = el;
        return el;
      } catch (_err) {
        this._clip = null;
        return null;
      }
    },

    _clearClipHandlers: function () {
      if (!this._clip) return;
      this._clip.onended = null;
      this._clip.onerror = null;
    },

    _clearSpeakTimer: function () {
      if (this._speakTimer !== null) {
        global.clearTimeout(this._speakTimer);
        this._speakTimer = null;
      }
    },

    _clearStartWatchdog: function () {
      if (this._startWatchdogTimer !== null) {
        global.clearTimeout(this._startWatchdogTimer);
        this._startWatchdogTimer = null;
      }
    },

    _clearTimers: function () {
      this._clearSpeakTimer();
      this._clearStartWatchdog();
    },

    _normalizeLang: function (lang) {
      return String(lang || '')
        .trim()
        .replace(/_/g, '-')
        .toLowerCase();
    },

    _isExcludedRegionalVoice: function (v) {
      if (!v) return true;
      var lang = this._normalizeLang(v.lang);
      var name = String(v.name || '').trim().toLowerCase();
      if (/^(jv|jav|su|sun)(-|$)/.test(lang)) return true;
      if (/\b(javanese|sundanese|jawa|sunda)\b/.test(name)) return true;
      return false;
    },

    _isIndonesianVoice: function (v) {
      if (!v || v.localService !== true) return false;
      if (this._isExcludedRegionalVoice(v)) return false;
      var lang = this._normalizeLang(v.lang);
      return lang === 'id-id' || lang === 'in-id' || lang === 'id' || lang === 'in';
    },

    _pickIndonesianVoice: function () {
      this.voice = null;
      this.voicesReady = false;
      if (!('speechSynthesis' in global) || typeof global.speechSynthesis.getVoices !== 'function') {
        return null;
      }
      var voices = [];
      try {
        voices = global.speechSynthesis.getVoices() || [];
      } catch (_err) {
        return null;
      }
      if (!voices.length) return null;
      this.voicesReady = true;

      var exactId = voices.find(
        function (v) {
          return (
            v &&
            v.localService === true &&
            !this._isExcludedRegionalVoice(v) &&
            this._normalizeLang(v.lang) === 'id-id'
          );
        }.bind(this)
      );
      if (exactId) {
        this.voice = exactId;
        return exactId;
      }

      var exactLegacyIn = voices.find(
        function (v) {
          return (
            v &&
            v.localService === true &&
            !this._isExcludedRegionalVoice(v) &&
            this._normalizeLang(v.lang) === 'in-id'
          );
        }.bind(this)
      );
      if (exactLegacyIn) {
        this.voice = exactLegacyIn;
        return exactLegacyIn;
      }

      var anyId = voices.find(
        function (v) {
          return this._isIndonesianVoice(v);
        }.bind(this)
      );
      this.voice = anyId || null;
      return this.voice;
    },

    hasLocalIndonesianVoice: function () {
      return Boolean(this._pickIndonesianVoice());
    },

    _unlockContext: function () {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) {
        try {
          this.ctx = new AudioCtx();
        } catch (_err) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
    },

    unlock: function () {
      this._unlockContext();

      // Buka kunci elemen HTMLAudioElement dari sentuhan pertama tanpa menunggu suara OS
      if (!this.muted && !this._clipUnlocked && !this._isClipPlaying) {
        var clip = this._ensureClip();
        if (clip) {
          try {
            this._clearClipHandlers();
            clip.muted = true;
            this._currentClipSrc = SILENT_WAV_DATA_URI;
            clip.src = SILENT_WAV_DATA_URI;
            var primePromise = clip.play();
            if (primePromise && typeof primePromise.then === 'function') {
              primePromise
                .then(function () {
                  AudioEngine._clipUnlocked = true;
                })
                .catch(function () {});
            } else {
              this._clipUnlocked = true;
            }
          } catch (_err) {
            // Abaikan bila browser menolak priming senyap; pemutaran nyata tetap dicoba
          }
        }
      }

      this._pickIndonesianVoice();
    },

    setMuted: function (nextMuted) {
      this.muted = Boolean(nextMuted);
      if (this.muted) {
        this.stopSpeech();
      }
      return this.muted;
    },

    toggleMute: function () {
      return this.setMuted(!this.muted);
    },

    stopSpeech: function () {
      this.speakToken += 1;
      this._clearTimers();
      this._isClipPlaying = false;

      if (this._clip) {
        this._clearClipHandlers();
        try {
          this._clip.pause();
          if (this._clip.readyState > 0) {
            this._clip.currentTime = 0;
          }
        } catch (_err) {
          // Abaikan error elemen audio saat belum siap diputar ulang
        }
      }

      if ('speechSynthesis' in global && typeof global.speechSynthesis.cancel === 'function') {
        try {
          global.speechSynthesis.cancel();
        } catch (_err) {
          // Abaikan error browser tertentu saat membatalkan antrean kosong
        }
      }
    },

    _playClip: function (clipUrl, token, finish) {
      if (!clipUrl || typeof global.Audio !== 'function') {
        finish(false);
        return false;
      }
      if (token !== this.speakToken || this.muted) {
        return false;
      }

      var clip = this._ensureClip();
      if (!clip) {
        finish(false);
        return false;
      }

      this._clearClipHandlers();
      this._isClipPlaying = true;
      clip.muted = false;
      clip.volume = 1;
      clip.preload = 'none';

      clip.onended = function () {
        if (token !== AudioEngine.speakToken || AudioEngine.muted) return;
        AudioEngine._clearClipHandlers();
        finish(true);
      };
      clip.onerror = function () {
        if (token !== AudioEngine.speakToken || AudioEngine.muted) return;
        AudioEngine._clearClipHandlers();
        AudioEngine._currentClipSrc = '';
        finish(false);
      };

      try {
        if (this._currentClipSrc !== clipUrl || clip.error) {
          this._currentClipSrc = clipUrl;
          clip.src = clipUrl;
        } else if (clip.readyState > 0) {
          clip.currentTime = 0;
        } else {
          clip.load();
        }

        var playPromise = clip.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(function () {
              if (token === AudioEngine.speakToken) {
                AudioEngine._clipUnlocked = true;
              }
            })
            .catch(function () {
              if (token !== AudioEngine.speakToken || AudioEngine.muted) return;
              AudioEngine._clearClipHandlers();
              AudioEngine._currentClipSrc = '';
              finish(false);
            });
        } else {
          this._clipUnlocked = true;
        }
        return true;
      } catch (_err) {
        this._clearClipHandlers();
        this._currentClipSrc = '';
        finish(false);
        return false;
      }
    },

    speak: function (text, options) {
      var clean = String(text || '').trim();
      var opts = options || {};
      var onDone = typeof opts.onDone === 'function' ? opts.onDone : null;

      if (!clean) {
        if (onDone) onDone(false);
        return false;
      }
      if (!opts.keepAsLast) {
        this.lastText = clean;
      }
      if (this.muted) {
        if (onDone) onDone(false);
        return false;
      }

      var clipUrl = this.getClipPath(clean);
      var localVoice = this._pickIndonesianVoice();

      var canTryTts = Boolean(
        localVoice &&
          'speechSynthesis' in global &&
          typeof global.speechSynthesis.speak === 'function' &&
          typeof global.SpeechSynthesisUtterance === 'function'
      );

      this.stopSpeech();
      var token = this.speakToken;
      var settled = false;
      var fellBack = false;
      var ttsStarted = false;
      var utter = null;

      function finish(completed) {
        if (settled) return;
        settled = true;
        if (token === AudioEngine.speakToken) {
          AudioEngine._isClipPlaying = false;
          AudioEngine._clearTimers();
        }
        if (token !== AudioEngine.speakToken || AudioEngine.muted) return;
        if (onDone) onDone(completed);
      }

      function clearUtterHandlers() {
        if (!utter) return;
        utter.onstart = null;
        utter.onend = null;
        utter.onerror = null;
      }

      function fallbackToClipOnce() {
        if (fellBack || settled || ttsStarted) return false;
        fellBack = true;
        if (token !== AudioEngine.speakToken || AudioEngine.muted) return false;
        AudioEngine._clearTimers();
        clearUtterHandlers();

        if ('speechSynthesis' in global && typeof global.speechSynthesis.cancel === 'function') {
          try {
            global.speechSynthesis.cancel();
          } catch (_err) {}
        }

        if (!clipUrl) {
          finish(false);
          return false;
        }
        return AudioEngine._playClip(clipUrl, token, finish);
      }

      // Prioritas 2: bila belum ada voice Indonesia lokal, langsung putar satu MP3 secara lazy
      if (!canTryTts) {
        if (!clipUrl || typeof global.Audio !== 'function') {
          if (onDone) onDone(false);
          return false;
        }
        return this._playClip(clipUrl, token, finish);
      }

      try {
        utter = new global.SpeechSynthesisUtterance(clean);
        utter.voice = localVoice;
        utter.lang = 'id-ID';
        utter.rate = typeof opts.rate === 'number' ? opts.rate : 0.94;
        utter.pitch = typeof opts.pitch === 'number' ? opts.pitch : 1.06;
        utter.volume = 1;
      } catch (_err) {
        return fallbackToClipOnce();
      }

      utter.onstart = function () {
        if (token !== AudioEngine.speakToken || AudioEngine.muted || settled || fellBack) return;
        ttsStarted = true;
        AudioEngine._clearStartWatchdog();
      };

      utter.onend = function () {
        if (token !== AudioEngine.speakToken || AudioEngine.muted || settled || fellBack) return;
        ttsStarted = true;
        clearUtterHandlers();
        finish(true);
      };

      utter.onerror = function () {
        if (token !== AudioEngine.speakToken || AudioEngine.muted || settled || fellBack) return;
        if (!ttsStarted && clipUrl) {
          fallbackToClipOnce();
          return;
        }
        clearUtterHandlers();
        finish(false);
      };

      // Jeda mikro setelah cancel() agar antrean Chrome/Firefox tidak menelan suara baru
      this._clearTimers();
      this._speakTimer = global.setTimeout(function () {
        AudioEngine._speakTimer = null;
        if (token !== AudioEngine.speakToken || AudioEngine.muted || settled || fellBack) return;

        // Verifikasi ulang suara lokal sebelum bicara (cegah stale voice di sela delay)
        var currentVoice = AudioEngine._pickIndonesianVoice();
        if (!currentVoice) {
          fallbackToClipOnce();
          return;
        }

        try {
          utter.voice = currentVoice;
          utter.lang = 'id-ID';
          global.speechSynthesis.speak(utter);
        } catch (_err) {
          fallbackToClipOnce();
          return;
        }

        // Pengawas bila API tidak melempar error namun voice tak kunjung mulai berbicara
        if (!ttsStarted && !settled && !fellBack) {
          var timeoutMs =
            typeof opts.startTimeoutMs === 'number'
              ? opts.startTimeoutMs
              : AudioEngine.ttsStartTimeoutMs;
          AudioEngine._startWatchdogTimer = global.setTimeout(function () {
            AudioEngine._startWatchdogTimer = null;
            if (
              token !== AudioEngine.speakToken ||
              AudioEngine.muted ||
              settled ||
              fellBack ||
              ttsStarted
            ) {
              return;
            }
            if (global.speechSynthesis && global.speechSynthesis.speaking === true) {
              // Sebagian browser berbicara tanpa memicu event onstart; hindari audio ganda
              ttsStarted = true;
              return;
            }
            fallbackToClipOnce();
          }, timeoutMs);
        }
      }, 40);

      return true;
    },

    replay: function (options) {
      if (!this.lastText || this.muted) return false;
      this.playTap();
      var opts = options || {};
      return this.speak(this.lastText, {
        keepAsLast: true,
        onDone: typeof opts.onDone === 'function' ? opts.onDone : undefined,
        rate: opts.rate,
        pitch: opts.pitch
      });
    },

    _tone: function (freq, duration, type, startDelay, gainPeak, slideTo) {
      if (this.muted) return;
      if (!this.ctx) this._unlockContext();
      if (!this.ctx) return;

      var now = this.ctx.currentTime + (startDelay || 0);
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();

      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }

      var peak = gainPeak || 0.1;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },

    playTap: function () {
      this._tone(520, 0.09, 'triangle', 0, 0.09, 680);
    },

    playPop: function () {
      this._tone(420, 0.11, 'sine', 0, 0.11, 760);
    },

    playCount: function (n) {
      var notes = [523.25, 659.25, 783.99, 880];
      var f = notes[Math.min(Math.max(0, (n || 1) - 1), notes.length - 1)];
      this._tone(f, 0.16, 'triangle', 0, 0.12, f * 1.04);
      this._tone(f * 1.5, 0.18, 'sine', 0.08, 0.06);
    },

    playSuccess: function () {
      this._tone(523.25, 0.14, 'triangle', 0, 0.11);
      this._tone(659.25, 0.14, 'triangle', 0.09, 0.11);
      this._tone(783.99, 0.24, 'triangle', 0.18, 0.12);
    },

    playGentleHint: function () {
      // Nada lembut ke bawah yang ramah, bukan bunyi salah yang menakutkan
      this._tone(370, 0.13, 'sine', 0, 0.08, 330);
      this._tone(310, 0.18, 'sine', 0.1, 0.07, 290);
    },

    playFanfare: function () {
      var seq = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < seq.length; i += 1) {
        this._tone(seq[i], i === seq.length - 1 ? 0.36 : 0.14, 'triangle', i * 0.095, 0.1);
      }
    }
  };

  global.ZivAudio = AudioEngine;
})(window);
