import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { audioManager } from '../../../shared/audio/audioManager';
import { HudControls } from '../../../shared/components/HudControls';
import { setPageMeta } from '../../../shared/utils/pageMeta';
import {
  AwningArt,
  BackdropArt,
  ButterflyArt,
  FruitArt,
  StepIcon,
  UiIcon,
  ZiviArt
} from '../art/art';
import {
  EXPLORE_NO_TTS_ADVANCE_MS,
  EXPLORE_TTS_ADVANCE_MS,
  FRUIT_INFO,
  INTRO_LAST_SPEECH,
  STEP_IDS,
  canAcceptFruitTap,
  createColorItems,
  createCountItems,
  createExploreItems,
  createOrderItems,
  createSizeItems,
  evaluateOrderTap,
  getColorTarget,
  getSizeTarget
} from '../logic/gameRules';
import type {
  BasketEntry,
  BubbleTone,
  FruitItemState,
  FruitSize,
  FruitType,
  GameSnapshot,
  StepId,
  TransitionState,
  ZiviMood
} from '../logic/types';
import { BasketView } from './BasketView';
import {
  FlyingFruitLayer,
  type FloatingNumFx,
  type FlyingFruitFx,
  type SparkleBurstFx
} from './FlyingFruitLayer';
import { FruitItem } from './FruitItem';
import { SpeechBubble } from './SpeechBubble';
import { TransitionBanner } from './TransitionBanner';
import styles from '../styles/pasarCeria.module.css';

const SPARKLE_COLORS = ['#FFD147', '#FFFDF6', '#FF8E82', '#52D1A0', '#7AD8FF'];

function createInitialSnapshot(): GameSnapshot {
  return {
    screen: 'intro',
    stepIndex: 0,
    subRound: 0,
    colorRedFirst: true,
    sizeBigFirst: true,
    completedSteps: {},
    explored: {},
    countPicked: 0,
    orderPickedRed: 0,
    orderPickedBigOrange: 0,
    hintHighlightIds: [],
    items: [],
    basketItems: [],
    basketVisible: false,
    basketBadge: '',
    mood: 'wave',
    bubbleText: '',
    bubbleTone: 'guide',
    bubbleKey: 0,
    showNextButton: false,
    nextButtonLabel: 'Lanjut'
  };
}

export const PasarCeriaGame: React.FC = () => {
  const navigate = useNavigate();
  const [game, setGame] = useState<GameSnapshot>(createInitialSnapshot);
  const [muted, setMuted] = useState(() => audioManager.isMuted());
  const [transition, setTransition] = useState<TransitionState | null>(null);
  const [flyingFruits, setFlyingFruits] = useState<FlyingFruitFx[]>([]);
  const [sparkles, setSparkles] = useState<SparkleBurstFx[]>([]);
  const [floatingNums, setFloatingNums] = useState<FloatingNumFx[]>([]);
  const [basketBounceKey, setBasketBounceKey] = useState(0);
  const [replayPulseKey, setReplayPulseKey] = useState(0);
  const [popKeys, setPopKeys] = useState<Record<string, number>>({});
  const [nudgeKeys, setNudgeKeys] = useState<Record<string, number>>({});

  // Mutable ref untuk mencegah stale closure & race condition antar timer/narasi/tap cepat
  const stateRef = useRef<GameSnapshot>(game);
  stateRef.current = game;

  const runIdRef = useRef(0);
  const busyRef = useRef(false);
  const transitioningRef = useRef(false);
  const exploreAdvanceTriggeredRef = useRef(false);
  const exploreAutoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTapAtRef = useRef(0);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const fxSeqRef = useRef(0);
  const basketUidRef = useRef(0);
  const basketWrapRef = useRef<HTMLDivElement | null>(null);
  const picnicMascotRef = useRef<HTMLDivElement | null>(null);
  const picnicBasketRef = useRef<HTMLDivElement | null>(null);

  const nextFxId = () => {
    fxSeqRef.current += 1;
    return fxSeqRef.current;
  };

  const nextBasketUid = () => {
    basketUidRef.current += 1;
    return basketUidRef.current;
  };

  const clearAllTimers = useCallback(() => {
    exploreAutoTimerRef.current = null;
    for (const id of timersRef.current) {
      clearTimeout(id);
    }
    timersRef.current.clear();
  }, []);

  const cancelLocalTimer = useCallback((id: ReturnType<typeof setTimeout> | null) => {
    if (id === null) return;
    clearTimeout(id);
    timersRef.current.delete(id);
  }, []);

  const later = useCallback((fn: () => void, ms: number): ReturnType<typeof setTimeout> => {
    const token = runIdRef.current;
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      if (token !== runIdRef.current) return;
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  const clearFx = useCallback(() => {
    setFlyingFruits([]);
    setSparkles([]);
    setFloatingNums([]);
    setTransition(null);
  }, []);

  const bumpRun = useCallback(() => {
    runIdRef.current += 1;
    clearAllTimers();
    clearFx();
    audioManager.stopSpeech();
    busyRef.current = false;
    transitioningRef.current = false;
    setPopKeys({});
    setNudgeKeys({});
  }, [clearAllTimers, clearFx]);

  const updateGame = useCallback((updater: (prev: GameSnapshot) => GameSnapshot) => {
    setGame((prev) => {
      const next = updater(prev);
      stateRef.current = next;
      return next;
    });
  }, []);

  const setBubble = useCallback(
    (text: string, tone: BubbleTone, mood?: ZiviMood) => {
      updateGame((prev) => ({
        ...prev,
        bubbleText: text,
        bubbleTone: tone,
        bubbleKey: prev.bubbleKey + 1,
        mood: mood ?? prev.mood
      }));
    },
    [updateGame]
  );

  const replayVisualCue = useCallback(() => {
    setReplayPulseKey((k) => k + 1);
  }, []);

  const burstSparkles = useCallback(
    (x: number, y: number, count = 10) => {
      const id = nextFxId();
      const particles = Array.from({ length: count }, (_, i) => {
        const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4 - 0.2);
        const dist = 34 + Math.random() * 44;
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist,
          color: SPARKLE_COLORS[i % SPARKLE_COLORS.length]
        };
      });
      setSparkles((prev) => [...prev, { id, x, y, particles }]);
      later(() => {
        setSparkles((prev) => prev.filter((b) => b.id !== id));
      }, 720);
    },
    [later]
  );

  const showFloatingNumber = useCallback(
    (x: number, y: number, text: string) => {
      const id = nextFxId();
      setFloatingNums((prev) => [...prev, { id, x, y, text }]);
      later(() => {
        setFloatingNums((prev) => prev.filter((n) => n.id !== id));
      }, 940);
    },
    [later]
  );

  const flyFruitToBasket = useCallback(
    (sourceEl: HTMLElement, fruitType: FruitType, onArrive: () => void) => {
      const token = runIdRef.current;
      const srcRect = sourceEl.getBoundingClientRect();
      const targetRect = basketWrapRef.current?.getBoundingClientRect();

      if (!srcRect.width || !targetRect || !targetRect.width) {
        onArrive();
        return;
      }

      const startX = srcRect.left + srcRect.width / 2;
      const startY = srcRect.top + srcRect.height / 2;
      const endX = targetRect.left + targetRect.width / 2;
      const endY = targetRect.top + targetRect.height * 0.44;
      const size = Math.min(Math.max(srcRect.width * 0.85, 58), 116);
      const id = nextFxId();

      audioManager.playWhoosh();

      setFlyingFruits((prev) => [
        ...prev,
        {
          id,
          type: fruitType,
          startX,
          startY,
          endX,
          endY,
          size,
          onArrive: () => {
            if (token !== runIdRef.current) return;
            audioManager.playBasket();
            setBasketBounceKey((k) => k + 1);
            burstSparkles(endX, endY, 11);
            onArrive();
          }
        }
      ]);
    },
    [burstSparkles]
  );

  const handleFlyingDone = useCallback((id: number) => {
    setFlyingFruits((prev) => prev.filter((fx) => fx.id !== id));
  }, []);

  const createBeatGate = useCallback(
    (speechText: string, minMs: number, maxMs: number, onReady: () => void) => {
      const token = runIdRef.current;
      const startedAt = Date.now();
      let animDone = false;
      let speechDone = false;
      let finished = false;
      let timerId: ReturnType<typeof setTimeout> | null = null;

      const tryFinish = (force: boolean) => {
        if (finished || token !== runIdRef.current) return;
        if (!force && (!animDone || !speechDone)) return;
        const elapsed = Date.now() - startedAt;
        const waitMore = force ? 0 : Math.max(0, minMs - elapsed);
        if (waitMore > 0) {
          cancelLocalTimer(timerId);
          timerId = later(() => tryFinish(true), waitMore);
          return;
        }
        finished = true;
        cancelLocalTimer(timerId);
        timerId = null;
        onReady();
      };

      const willSpeak = Boolean(speechText) && audioManager.speak(speechText, {
        onDone: () => {
          if (finished || token !== runIdRef.current) return;
          speechDone = true;
          cancelLocalTimer(timerId);
          timerId = later(() => tryFinish(false), 180);
        }
      });

      if (!willSpeak) {
        speechDone = true;
      } else {
        timerId = later(() => tryFinish(true), maxMs);
      }

      return {
        markAnimDone: () => {
          if (finished || token !== runIdRef.current) return;
          animDone = true;
          tryFinish(false);
        }
      };
    },
    [cancelLocalTimer, later]
  );

  const showTransition = useCallback(
    (
      fromStepId: StepId,
      toStepId: StepId | 'picnic',
      text: string,
      speechText: string,
      nextFn: () => void
    ) => {
      if (transitioningRef.current) return;
      transitioningRef.current = true;
      busyRef.current = true;
      updateGame((prev) => ({ ...prev, showNextButton: false }));
      setTransition({ fromStepId, toStepId, text });

      const token = runIdRef.current;
      const startedAt = Date.now();
      let advanced = false;
      let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
      let settleTimer: ReturnType<typeof setTimeout> | null = null;

      const advance = () => {
        if (advanced || token !== runIdRef.current) return;
        advanced = true;
        cancelLocalTimer(fallbackTimer);
        cancelLocalTimer(settleTimer);
        fallbackTimer = null;
        settleTimer = null;
        setTransition(null);
        transitioningRef.current = false;
        busyRef.current = false;
        nextFn();
      };

      audioManager.playFanfare();
      const minShowMs = 1100;
      const maxWaitMs = 4500;

      const willSpeak =
        Boolean(speechText) &&
        audioManager.speak(speechText, {
          onDone: () => {
            if (advanced || token !== runIdRef.current) return;
            const elapsed = Date.now() - startedAt;
            const waitMore = Math.max(220, minShowMs - elapsed);
            settleTimer = later(advance, waitMore);
          }
        });

      if (willSpeak) {
        fallbackTimer = later(advance, maxWaitMs);
      } else {
        fallbackTimer = later(advance, 1300);
      }
    },
    [cancelLocalTimer, later, updateGame]
  );

  /* ---------- TRANSISI KE SETIAP AKTIVITAS ---------- */
  const startExplore = useCallback(
    (colorRedFirst: boolean, sizeBigFirst: boolean) => {
      bumpRun();
      exploreAdvanceTriggeredRef.current = false;
      exploreAutoTimerRef.current = null;
      updateGame((prev) => ({
        ...prev,
        screen: 'play',
        stepIndex: 0,
        subRound: 0,
        colorRedFirst,
        sizeBigFirst,
        completedSteps: {},
        explored: {},
        countPicked: 0,
        orderPickedRed: 0,
        orderPickedBigOrange: 0,
        hintHighlightIds: [],
        items: createExploreItems(),
        basketItems: [],
        basketVisible: false,
        basketBadge: '',
        mood: 'guide',
        bubbleText: 'Ketuk buahnya, yuk!',
        bubbleTone: 'guide',
        bubbleKey: prev.bubbleKey + 1,
        showNextButton: false
      }));
      audioManager.speak('Ayo kenali buahnya! Ketuk buah di meja, yuk!');
    },
    [bumpRun, updateGame]
  );

  const startColor = useCallback(
    (round: number) => {
      bumpRun();
      const targetColor = getColorTarget(round);
      const prompt = targetColor === 'red' ? 'Pilih apel merah!' : 'Pilih apel hijau!';
      updateGame((prev) => ({
        ...prev,
        screen: 'play',
        stepIndex: 1,
        subRound: round,
        hintHighlightIds: [],
        items: createColorItems(prev.colorRedFirst),
        basketItems: [],
        basketVisible: true,
        basketBadge: '',
        mood: 'guide',
        bubbleText: prompt,
        bubbleTone: 'guide',
        bubbleKey: prev.bubbleKey + 1,
        showNextButton: false
      }));
      audioManager.speak(prompt);
    },
    [bumpRun, updateGame]
  );

  const startSize = useCallback(
    (round: number) => {
      bumpRun();
      const targetSize = getSizeTarget(round);
      const prompt = targetSize === 'big' ? 'Pilih jeruk besar!' : 'Pilih jeruk kecil!';
      updateGame((prev) => ({
        ...prev,
        screen: 'play',
        stepIndex: 2,
        subRound: round,
        hintHighlightIds: [],
        items: createSizeItems(prev.sizeBigFirst),
        basketItems: [],
        basketVisible: true,
        basketBadge: '',
        mood: 'guide',
        bubbleText: prompt,
        bubbleTone: 'guide',
        bubbleKey: prev.bubbleKey + 1,
        showNextButton: false
      }));
      audioManager.speak(prompt);
    },
    [bumpRun, updateGame]
  );

  const startCount = useCallback(() => {
    bumpRun();
    updateGame((prev) => ({
      ...prev,
      screen: 'play',
      stepIndex: 3,
      subRound: 0,
      countPicked: 0,
      hintHighlightIds: [],
      items: createCountItems(),
      basketItems: [],
      basketVisible: true,
      basketBadge: '0 / 2',
      mood: 'guide',
      bubbleText: 'Ambil 2 pisang!',
      bubbleTone: 'guide',
      bubbleKey: prev.bubbleKey + 1,
      showNextButton: false
    }));
    audioManager.speak('Ada tiga pisang. Ambil dua pisang, ya! Ketuk satu per satu.');
  }, [bumpRun, updateGame]);

  const startOrder = useCallback(() => {
    bumpRun();
    updateGame((prev) => ({
      ...prev,
      screen: 'play',
      stepIndex: 4,
      subRound: 0,
      orderPickedRed: 0,
      orderPickedBigOrange: 0,
      hintHighlightIds: [],
      items: createOrderItems(),
      basketItems: [],
      basketVisible: true,
      basketBadge: '0 / 3',
      mood: 'guide',
      bubbleText: 'Isi keranjang piknik!',
      bubbleTone: 'guide',
      bubbleKey: prev.bubbleKey + 1,
      showNextButton: false
    }));
    audioManager.speak('Pesanan piknik! Masukkan dua apel merah dan satu jeruk besar.');
  }, [bumpRun, updateGame]);

  const startPicnic = useCallback(() => {
    const collectedItems = stateRef.current.basketItems.slice();
    bumpRun();
    updateGame((prev) => ({
      ...prev,
      screen: 'picnic',
      completedSteps: { ...prev.completedSteps, order: true },
      basketItems: collectedItems,
      basketVisible: false,
      basketBadge: '',
      showNextButton: false,
      mood: 'celebrate'
    }));

    audioManager.playFanfare();
    audioManager.speak('Hore! Bekal piknik siap! Terima kasih sudah membantu Zivi!');

    later(() => {
      const rect = picnicBasketRef.current?.getBoundingClientRect();
      if (rect?.width) {
        burstSparkles(rect.left + rect.width * 0.5, rect.top + rect.height * 0.32, 14);
      }
    }, 260);
    later(() => {
      const rect = picnicMascotRef.current?.getBoundingClientRect();
      if (rect?.width) {
        burstSparkles(rect.left + rect.width * 0.5, rect.top + rect.height * 0.25, 10);
      }
    }, 680);
  }, [bumpRun, burstSparkles, later, updateGame]);

  const triggerExploreAdvance = useCallback(() => {
    if (exploreAdvanceTriggeredRef.current || busyRef.current || transitioningRef.current) return;
    if (stateRef.current.screen !== 'play' || STEP_IDS[stateRef.current.stepIndex] !== 'explore') return;
    exploreAdvanceTriggeredRef.current = true;
    cancelLocalTimer(exploreAutoTimerRef.current);
    exploreAutoTimerRef.current = null;
    showTransition('explore', 'color', 'Pilih warna!', 'Ayo pilih warna!', () => {
      startColor(0);
    });
  }, [cancelLocalTimer, showTransition, startColor]);

  /* ---------- LOGIKA SENTUHAN BUAH ---------- */
  const markCollected = useCallback(
    (itemId: string) => {
      updateGame((prev) => ({
        ...prev,
        hintHighlightIds: [],
        items: prev.items.map((it) => (it.id === itemId ? { ...it, collected: true } : it))
      }));
    },
    [updateGame]
  );

  const nudgeWrongFruit = useCallback(
    (itemId: string, correctIds: string[]) => {
      setNudgeKeys((prev) => ({ ...prev, [itemId]: (prev[itemId] ?? 0) + 1 }));
      updateGame((prev) => ({
        ...prev,
        hintHighlightIds: correctIds.slice()
      }));
    },
    [updateGame]
  );

  const appendBasketItem = useCallback(
    (type: FruitType, size?: FruitSize) => {
      const entry: BasketEntry = { uid: nextBasketUid(), type, size };
      updateGame((prev) => ({
        ...prev,
        basketItems: [...prev.basketItems, entry]
      }));
    },
    [updateGame]
  );

  const handleExploreTap = useCallback(
    (item: FruitItemState, btn: HTMLButtonElement) => {
      const info = FRUIT_INFO[item.type];
      const isFirst = !stateRef.current.explored[item.id];
      const nextExplored = { ...stateRef.current.explored, [item.id]: true };
      const doneCount = Object.keys(nextExplored).length;

      const rect = btn.getBoundingClientRect();
      audioManager.playPop();
      burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, isFirst ? 10 : 5);
      setPopKeys((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 0) + 1 }));

      updateGame((prev) => ({
        ...prev,
        explored: nextExplored,
        completedSteps: doneCount >= 4 ? { ...prev.completedSteps, explore: true } : prev.completedSteps,
        items: prev.items.map((it) => ({ ...it, showHand: false })),
        mood: doneCount >= 4 ? 'celebrate' : 'happy',
        bubbleText: `${info.name}!`,
        bubbleTone: 'success',
        bubbleKey: prev.bubbleKey + 1,
        showNextButton: doneCount >= 4 ? true : prev.showNextButton,
        nextButtonLabel: 'Lanjut'
      }));

      if (doneCount >= 4 && isFirst && !exploreAdvanceTriggeredRef.current) {
        const token = runIdRef.current;
        const startedAt = Date.now();
        let scheduled = false;

        const scheduleAutoAdvance = (delayMs: number) => {
          if (scheduled || exploreAdvanceTriggeredRef.current || token !== runIdRef.current) return;
          scheduled = true;
          cancelLocalTimer(exploreAutoTimerRef.current);
          exploreAutoTimerRef.current = later(() => {
            exploreAutoTimerRef.current = null;
            triggerExploreAdvance();
          }, delayMs);
        };

        const willSpeak = audioManager.speak(info.explorePhrase, {
          onDone: (completed) => {
            if (completed) {
              scheduleAutoAdvance(EXPLORE_TTS_ADVANCE_MS);
            } else {
              const elapsed = Date.now() - startedAt;
              scheduleAutoAdvance(Math.max(220, EXPLORE_NO_TTS_ADVANCE_MS - elapsed));
            }
          }
        });

        if (willSpeak) {
          exploreAutoTimerRef.current = later(() => {
            exploreAutoTimerRef.current = null;
            triggerExploreAdvance();
          }, 5500);
        } else {
          scheduleAutoAdvance(EXPLORE_NO_TTS_ADVANCE_MS);
        }
      } else {
        audioManager.speak(info.explorePhrase);
      }
    },
    [burstSparkles, cancelLocalTimer, later, triggerExploreAdvance, updateGame]
  );

  const handleColorTap = useCallback(
    (item: FruitItemState, btn: HTMLButtonElement) => {
      const targetColor = getColorTarget(stateRef.current.subRound);
      const targetId = targetColor === 'red' ? 'c-red' : 'c-green';

      if (item.color !== targetColor) {
        audioManager.playGentleHint();
        const wrongMsg =
          item.color === 'green'
            ? 'Itu apel hijau. Cari yang merah, ya!'
            : 'Itu apel merah. Cari yang hijau, ya!';
        setBubble(wrongMsg, 'hint', 'thinking');
        nudgeWrongFruit(item.id, [targetId]);
        audioManager.speak(wrongMsg);
        return;
      }

      busyRef.current = true;
      markCollected(item.id);
      audioManager.playSuccess();
      const winMsg = targetColor === 'red' ? 'Hebat! Apel merah!' : 'Hebat! Apel hijau!';
      setBubble(winMsg, 'success', 'celebrate');

      const subRound = stateRef.current.subRound;
      const gate = createBeatGate(winMsg, 1150, 4500, () => {
        if (subRound === 0) {
          startColor(1);
        } else {
          updateGame((prev) => ({
            ...prev,
            completedSteps: { ...prev.completedSteps, color: true }
          }));
          showTransition('color', 'size', 'Pilih ukuran!', 'Ayo pilih ukuran!', () => {
            startSize(0);
          });
        }
      });

      flyFruitToBasket(btn, item.type, () => {
        appendBasketItem(item.type);
        gate.markAnimDone();
      });
    },
    [
      appendBasketItem,
      createBeatGate,
      flyFruitToBasket,
      markCollected,
      nudgeWrongFruit,
      setBubble,
      showTransition,
      startColor,
      startSize,
      updateGame
    ]
  );

  const handleSizeTap = useCallback(
    (item: FruitItemState, btn: HTMLButtonElement) => {
      const targetSize = getSizeTarget(stateRef.current.subRound);
      const targetId = targetSize === 'big' ? 's-big' : 's-small';

      if (item.size !== targetSize) {
        audioManager.playGentleHint();
        const wrongMsg =
          item.size === 'small'
            ? 'Itu jeruk kecil. Pilih yang besar, ya!'
            : 'Itu jeruk besar. Pilih yang kecil, ya!';
        setBubble(wrongMsg, 'hint', 'thinking');
        nudgeWrongFruit(item.id, [targetId]);
        audioManager.speak(wrongMsg);
        return;
      }

      busyRef.current = true;
      markCollected(item.id);
      audioManager.playSuccess();
      const winMsg = targetSize === 'big' ? 'Betul! Jeruk besar!' : 'Betul! Jeruk kecil!';
      setBubble(winMsg, 'success', 'celebrate');

      const subRound = stateRef.current.subRound;
      const gate = createBeatGate(winMsg, 1150, 4500, () => {
        if (subRound === 0) {
          startSize(1);
        } else {
          updateGame((prev) => ({
            ...prev,
            completedSteps: { ...prev.completedSteps, size: true }
          }));
          showTransition('size', 'count', 'Ayo berhitung!', 'Ayo hitung pisang!', () => {
            startCount();
          });
        }
      });

      flyFruitToBasket(btn, item.type, () => {
        appendBasketItem(item.type, item.size);
        gate.markAnimDone();
      });
    },
    [
      appendBasketItem,
      createBeatGate,
      flyFruitToBasket,
      markCollected,
      nudgeWrongFruit,
      setBubble,
      showTransition,
      startCount,
      startSize,
      updateGame
    ]
  );

  const handleCountTap = useCallback(
    (item: FruitItemState, btn: HTMLButtonElement) => {
      if (stateRef.current.countPicked >= 2) {
        audioManager.playGentleHint();
        audioManager.speak('Sudah dua pisang!');
        return;
      }

      const n = stateRef.current.countPicked + 1;
      const rect = btn.getBoundingClientRect();
      busyRef.current = true;

      audioManager.playCount(n);
      showFloatingNumber(rect.left + rect.width / 2, rect.top + rect.height * 0.3, String(n));

      updateGame((prev) => ({
        ...prev,
        countPicked: n,
        basketBadge: `${n} / 2`,
        items: prev.items.map((it) => (it.id === item.id ? { ...it, collected: true } : it)),
        mood: n >= 2 ? 'celebrate' : 'happy',
        bubbleText: n === 1 ? 'Satu! Satu lagi, ya!' : 'Hore! Ada dua pisang!',
        bubbleTone: 'success',
        bubbleKey: prev.bubbleKey + 1
      }));

      if (n === 1) {
        audioManager.speak('Satu! Satu pisang lagi, ya!');
        flyFruitToBasket(btn, item.type, () => {
          appendBasketItem(item.type);
          busyRef.current = false;
        });
      } else {
        const countGate = createBeatGate('Dua! Hore!', 1150, 4500, () => {
          showTransition('count', 'order', 'Pesanan piknik!', 'Ayo isi pesanan!', () => {
            startOrder();
          });
        });

        flyFruitToBasket(btn, item.type, () => {
          appendBasketItem(item.type);
          updateGame((prev) => ({
            ...prev,
            completedSteps: { ...prev.completedSteps, count: true }
          }));
          countGate.markAnimDone();
        });
      }
    },
    [
      appendBasketItem,
      createBeatGate,
      flyFruitToBasket,
      showFloatingNumber,
      showTransition,
      startOrder,
      updateGame
    ]
  );

  const handleOrderTap = useCallback(
    (item: FruitItemState, btn: HTMLButtonElement) => {
      const snap = stateRef.current;
      const result = evaluateOrderTap(
        item,
        snap.items,
        snap.orderPickedRed,
        snap.orderPickedBigOrange
      );

      if (!result.accepted) {
        audioManager.playGentleHint();
        setBubble(result.bubbleText, 'hint', 'thinking');
        nudgeWrongFruit(item.id, result.highlightIds);
        audioManager.speak(result.speech);
        return;
      }

      busyRef.current = true;
      const rect = btn.getBoundingClientRect();
      if (item.kind === 'red-apple') {
        audioManager.playCount(result.nextRed);
        if (result.floatingNum) {
          showFloatingNumber(rect.left + rect.width / 2, rect.top + rect.height * 0.3, result.floatingNum);
        }
      } else {
        audioManager.playSuccess();
      }

      updateGame((prev) => ({
        ...prev,
        orderPickedRed: result.nextRed,
        orderPickedBigOrange: result.nextBigOrange,
        basketBadge: `${result.totalDone} / 3`,
        hintHighlightIds: [],
        items: prev.items.map((it) => (it.id === item.id ? { ...it, collected: true } : it)),
        mood: result.allDone ? 'celebrate' : 'happy',
        bubbleText: result.bubbleText,
        bubbleTone: 'success',
        bubbleKey: prev.bubbleKey + 1
      }));

      if (!result.allDone) {
        audioManager.speak(result.speech);
        flyFruitToBasket(btn, item.type, () => {
          appendBasketItem(item.type, result.itemSize);
          busyRef.current = false;
        });
      } else {
        const orderGate = createBeatGate('Lengkap! Ayo piknik!', 1100, 4500, () => {
          showTransition('order', 'picnic', 'Ayo piknik!', 'Hore, ayo piknik!', () => {
            startPicnic();
          });
        });

        flyFruitToBasket(btn, item.type, () => {
          appendBasketItem(item.type, result.itemSize);
          updateGame((prev) => ({
            ...prev,
            completedSteps: { ...prev.completedSteps, order: true }
          }));
          orderGate.markAnimDone();
        });
      }
    },
    [
      appendBasketItem,
      createBeatGate,
      flyFruitToBasket,
      nudgeWrongFruit,
      setBubble,
      showFloatingNumber,
      showTransition,
      startPicnic,
      updateGame
    ]
  );

  const handleFruitTap = useCallback(
    (item: FruitItemState, btn: HTMLButtonElement) => {
      const now = Date.now();
      if (
        !canAcceptFruitTap({
          busy: busyRef.current,
          screen: stateRef.current.screen,
          collected: item.collected,
          now,
          lastTapAt: lastTapAtRef.current
        })
      ) {
        return;
      }
      lastTapAtRef.current = now;
      audioManager.unlock();

      const stepId = STEP_IDS[stateRef.current.stepIndex];
      if (stepId === 'explore') handleExploreTap(item, btn);
      else if (stepId === 'color') handleColorTap(item, btn);
      else if (stepId === 'size') handleSizeTap(item, btn);
      else if (stepId === 'count') handleCountTap(item, btn);
      else if (stepId === 'order') handleOrderTap(item, btn);
    },
    [handleColorTap, handleCountTap, handleExploreTap, handleOrderTap, handleSizeTap]
  );

  /* ---------- KONTROL UTAMA ---------- */
  const goHome = useCallback(() => {
    bumpRun();
    audioManager.setLastText(INTRO_LAST_SPEECH);
    updateGame((prev) => ({
      ...createInitialSnapshot(),
      bubbleKey: prev.bubbleKey + 1
    }));
  }, [bumpRun, updateGame]);

  const startNewGame = useCallback(() => {
    audioManager.unlock();
    audioManager.playTap();
    // Acak sisi awal pasangan per sesi; susunan ditahan di kedua subronde
    const colorRedFirst = Math.random() < 0.5;
    const sizeBigFirst = Math.random() < 0.5;
    startExplore(colorRedFirst, sizeBigFirst);
  }, [startExplore]);

  const handleToggleSound = useCallback(() => {
    const nextMuted = audioManager.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) {
      audioManager.unlock();
      audioManager.playTap();
    }
  }, []);

  const handleReplay = useCallback(() => {
    if (audioManager.isMuted()) {
      replayVisualCue();
      return;
    }
    audioManager.unlock();
    const started = audioManager.replay({
      onDone: (completed) => {
        if (!completed && !audioManager.isMuted()) {
          replayVisualCue();
        }
      }
    });
    if (!started) {
      replayVisualCue();
    }
  }, [replayVisualCue]);

  /* ---------- INISIALISASI & CLEANUP ---------- */
  useEffect(() => {
    setPageMeta(
      'Pasar Ceria — ZivPlay',
      'Bantu Zivi si kelinci menyiapkan bekal piknik di kios buah.'
    );
    audioManager.init();
    audioManager.setLastText(INTRO_LAST_SPEECH);
    const unsubscribe = audioManager.subscribe((snap) => {
      setMuted(snap.muted);
    });
    return () => {
      unsubscribe();
      runIdRef.current += 1;
      clearAllTimers();
      audioManager.stopAll();
    };
  }, [clearAllTimers]);

  const goToMenu = useCallback(() => {
    bumpRun();
    audioManager.stopAll();
    navigate('/');
  }, [bumpRun, navigate]);

  const currentStepId = STEP_IDS[game.stepIndex];
  const zoneModeClass =
    currentStepId === 'explore'
      ? styles.modeExplore
      : currentStepId === 'order'
        ? styles.modeOrder
        : '';

  const progressBar =
    game.screen === 'play' ? (
      <nav id="progress-bar" className={styles.progressBar} aria-label="Kemajuan bermain">
        {STEP_IDS.map((id, i) => {
          const isDone = Boolean(game.completedSteps[id]);
          const isActive = id === currentStepId;
          return (
            <div
              key={id}
              className={`${styles.progressDot} ${isDone ? styles.progressDotDone : ''} ${isActive ? styles.progressDotActive : ''}`}
              aria-label={`Aktivitas ${i + 1}`}
            >
              <StepIcon stepId={id} />
              {isDone && (
                <span className={styles.doneStar}>
                  <UiIcon name="check" />
                </span>
              )}
            </div>
          );
        })}
      </nav>
    ) : undefined;

  return (
    <main
      id="app"
      className={styles.app}
      data-screen={game.screen}
      aria-label="ZivPlay Pasar Ceria"
    >
      {/* Latar cerita kebun & langit */}
      <div id="backdrop" className={styles.backdrop} aria-hidden="true">
        <BackdropArt
          cloudAClass={`${styles.cloud} ${styles.cloudA}`}
          cloudBClass={`${styles.cloud} ${styles.cloudB}`}
          cloudCClass={`${styles.cloud} ${styles.cloudC}`}
          sunClass={styles.sunGroup}
        />
      </div>

      {/* Kupu-kupu lembut */}
      <div id="ambient-layer" className={styles.ambientLayer} aria-hidden="true">
        <div className={`${styles.butterfly} ${styles.butterfly1}`}>
          <ButterflyArt color="#FFD147" />
        </div>
        <div className={`${styles.butterfly} ${styles.butterfly2}`}>
          <ButterflyArt color="#FF9E94" />
        </div>
      </div>

      {/* Tenda kios merah-krem & bendera kecil */}
      <div id="awning-layer" className={styles.awningLayer} aria-hidden="true">
        <AwningArt buntingClass={styles.buntingGroup} />
      </div>

      {/* Kontrol HUD bersama (selalu di atas transisi) */}
      <HudControls
        showHome
        showReplay={game.screen !== 'intro'}
        muted={muted}
        replayPulseKey={replayPulseKey}
        homeIcon={<UiIcon name={game.screen === 'play' ? 'home' : 'menu'} />}
        homeLabel={game.screen === 'play' ? 'Kembali ke beranda' : 'Kembali ke menu ZivPlay'}
        homeTitle={game.screen === 'play' ? 'Beranda' : 'Menu'}
        replayIcon={<UiIcon name="replay" />}
        soundIcon={<UiIcon name={muted ? 'sound-off' : 'sound-on'} />}
        progressBar={progressBar}
        onHome={() => {
          audioManager.playTap();
          if (game.screen === 'play') {
            goHome();
          } else {
            goToMenu();
          }
        }}
        onReplay={handleReplay}
        onToggleSound={handleToggleSound}
      />

      {/* LAYAR PEMBUKA */}
      {game.screen === 'intro' && (
        <section id="screen-intro" className={styles.screen} aria-label="Layar pembuka">
          <div className={styles.introStage}>
            <div className={styles.introHero}>
              <div className={styles.introTitleGroup}>
                <div className={styles.brandPill} aria-label="ZivPlay">
                  ZivPlay
                </div>
                <h1 className={styles.gameTitle}>Pasar Ceria</h1>
                <motion.button
                  id="btn-start"
                  className={styles.playBtn}
                  type="button"
                  onClick={startNewGame}
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  whileHover={{ y: -3, scale: 1.04 }}
                  whileTap={{ y: 4, scale: 0.94 }}
                >
                  <span className={styles.playBtnIcon} id="icon-play" aria-hidden="true">
                    <UiIcon name="play" />
                  </span>
                  <span>Mulai</span>
                </motion.button>
              </div>

              <div className={styles.introMascot} id="intro-mascot" aria-hidden="true">
                <ZiviArt mood="wave" />
              </div>
            </div>

            <div className={`${styles.counterWrap} ${styles.introCounterWrap}`}>
              <div className={styles.stallCounter} aria-hidden="true">
                <div className={styles.counterWoodTop} />
                <div className={styles.counterWoodLip} />
                <div className={styles.counterWoodFront} />
              </div>
              <div id="intro-showcase" className={styles.introShowcase} aria-hidden="true">
                {(['apple-red', 'banana', 'orange', 'strawberry'] as const).map((type, idx) => (
                  <motion.div
                    key={type}
                    className={styles.showcaseFruit}
                    animate={{ y: [0, -6, 0], rotate: [-2, 2, -2] }}
                    transition={{
                      duration: 3.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: idx * -0.8
                    }}
                  >
                    <FruitArt type={type} />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* LAYAR BERMAIN */}
      {game.screen === 'play' && (
        <section id="screen-play" className={styles.screen} aria-label="Area bermain">
          <div className={styles.playStage}>
            <div className={styles.playUpper}>
              <div className={styles.mascotArea}>
                <div id="play-mascot" className={styles.playMascot} aria-hidden="true">
                  <ZiviArt mood={game.mood} />
                </div>
              </div>

              <div className={styles.bubbleArea}>
                <SpeechBubble
                  text={game.bubbleText}
                  tone={game.bubbleTone}
                  stepId={currentStepId}
                  subRound={game.subRound}
                  explored={game.explored}
                  countPicked={game.countPicked}
                  orderPickedRed={game.orderPickedRed}
                  orderPickedBigOrange={game.orderPickedBigOrange}
                  bubbleKey={game.bubbleKey}
                  replayPulseKey={replayPulseKey}
                />

                {game.showNextButton && (
                  <motion.button
                    id="btn-next-step"
                    className={styles.nextPill}
                    type="button"
                    aria-label="Lanjut ke aktivitas berikutnya"
                    onClick={triggerExploreAdvance}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ y: 3, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                  >
                    <span id="next-pill-label">{game.nextButtonLabel}</span>
                    <span id="icon-next" className={styles.nextPillIcon} aria-hidden="true">
                      <UiIcon name="next" />
                    </span>
                  </motion.button>
                )}
              </div>
            </div>

            <div className={`${styles.counterWrap} ${styles.playCounterWrap}`}>
              <div className={styles.stallCounter} aria-hidden="true">
                <div className={styles.counterWoodTop} />
                <div className={styles.counterWoodLip} />
                <div className={styles.counterWoodFront} />
              </div>

              <div className={styles.counterContent}>
                <div
                  id="fruits-zone"
                  className={`${styles.fruitsZone} ${zoneModeClass}`}
                  role="group"
                  aria-label="Pilihan buah"
                >
                  {game.items.map((item) => (
                    <FruitItem
                      key={`${game.stepIndex}-${game.subRound}-${item.id}`}
                      item={item}
                      isGuided={game.hintHighlightIds.includes(item.id)}
                      isExplored={currentStepId === 'explore' && Boolean(game.explored[item.id])}
                      popKey={popKeys[item.id] ?? 0}
                      nudgeKey={nudgeKeys[item.id] ?? 0}
                      onTap={handleFruitTap}
                    />
                  ))}
                </div>

                <BasketView
                  items={game.basketItems}
                  visible={game.basketVisible}
                  badge={game.basketBadge}
                  bounceKey={basketBounceKey}
                  wrapRef={basketWrapRef}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* LAYAR AKHIR PIKNIK */}
      {game.screen === 'picnic' && (
        <section id="screen-picnic" className={styles.screen} aria-label="Akhir piknik">
          <div className={styles.picnicStage}>
            <div className={styles.picnicHeader}>
              <h2 className={styles.picnicTitle}>Piknik Siap!</h2>
              <p className={styles.picnicSubtitle}>Terima kasih sudah membantu Zivi!</p>
            </div>

            <div className={styles.picnicScene}>
              <div className={styles.picnicBlanket} aria-hidden="true" />
              <div className={styles.picnicActors}>
                <div ref={picnicMascotRef} id="picnic-mascot" className={styles.picnicMascot} aria-hidden="true">
                  <ZiviArt mood="celebrate" />
                </div>
                <div ref={picnicBasketRef}>
                  <BasketView items={game.basketItems} visible isPicnic bounceKey={0} />
                </div>
              </div>
            </div>

            <div className={styles.picnicActions}>
              <motion.button
                id="btn-play-again"
                className={`${styles.actionBtn} ${styles.actionPrimary}`}
                type="button"
                onClick={startNewGame}
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ y: 3, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
              >
                <span className={styles.actionIcon} id="icon-again" aria-hidden="true">
                  <UiIcon name="again" />
                </span>
                <span>Main Lagi</span>
              </motion.button>
              <motion.button
                id="btn-go-home"
                className={`${styles.actionBtn} ${styles.actionSecondary}`}
                type="button"
                onClick={() => {
                  audioManager.playTap();
                  goToMenu();
                }}
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ y: 3, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
              >
                <span className={styles.actionIcon} id="icon-home-end" aria-hidden="true">
                  <UiIcon name="menu" />
                </span>
                <span>Menu</span>
              </motion.button>
            </div>
          </div>
        </section>
      )}

      {/* Transisi lembut antaraktivitas */}
      <TransitionBanner transition={transition} />

      {/* Lapisan efek buah terbang, kilau & angka melayang */}
      <FlyingFruitLayer
        flyingFruits={flyingFruits}
        sparkles={sparkles}
        floatingNums={floatingNums}
        onFlyingDone={handleFlyingDone}
      />
    </main>
  );
};
