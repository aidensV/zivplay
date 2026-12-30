import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { UiIcon, ZiviArt, type ZiviMood } from '../../../shared/art/sharedArt';
import { audioManager } from '../../../shared/audio/audioManager';
import { HudControls } from '../../../shared/components/HudControls';
import { setPageMeta } from '../../../shared/utils/pageMeta';
import { AnimalArt, FoodArt, ShelterArt } from '../art/FarmAnimals';
import { FarmActivityIcon, FarmBackdrop, TimeIcon } from '../art/FarmWorld';
import { farmAudio } from '../audio/farmAudio';
import {
  ANIMAL_ORDER,
  ANIMALS,
  FARM_ACTIVITIES,
  FARM_ACTIVITY_ORDER,
  FOODS,
  FOOD_ORDER,
  INTRO_FARM_SPEECH,
  SHELTERS,
  TIME_OF_DAY_ORDER
} from '../logic/farmData';
import {
  FAMILY_ROUNDS,
  GUESS_ROUNDS,
  MEET_ROUNDS,
  SLEEP_ROUNDS,
  addUnique,
  advanceAfterGuessCorrect,
  advanceAfterRoundComplete,
  canAcceptFarmTap,
  createInitialProgress,
  evaluateFamilyMatch,
  evaluateFeedMatch,
  evaluateGuessTap,
  evaluateSleepMatch,
  getCurrentFeedSlots,
  getGuessQuestion,
  getParentOrderForFamilyRound,
  getSheltersForSleepRound,
  getTimeLabel,
  getTimeOfDayForState,
  isFamilyRoundComplete,
  isFeedRoundComplete,
  isMeetRoundComplete,
  isSleepRoundComplete,
  summarizeProgress
} from '../logic/farmRules';
import { clearFarmProgress, loadFarmProgress, saveFarmProgress } from '../logic/farmStorage';
import type {
  AnimalId,
  FarmActivityId,
  FarmBubbleTone,
  FarmProgressState,
  FarmTransitionState,
  FoodId,
  ShelterId,
  TimeOfDay
} from '../logic/types';
import { usePointerDrag } from './usePointerDrag';
import styles from '../styles/peternakanZivi.module.css';

interface SparkleFx {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}

const SPARKLE_COLORS = ['#FFD147', '#FFFDF6', '#FF948A', '#52D1A0', '#7AD8FF'];

export const PeternakanZiviGame: React.FC = () => {
  const navigate = useNavigate();

  const [savedAtStart] = useState<FarmProgressState | null>(() => loadFarmProgress());
  const [progress, setProgress] = useState<FarmProgressState>(() => {
    const base = createInitialProgress();
    if (savedAtStart) {
      return {
        ...savedAtStart,
        screen: 'intro'
      };
    }
    return base;
  });
  const [muted, setMuted] = useState(() => audioManager.isMuted());
  const [replayPulseKey, setReplayPulseKey] = useState(0);
  const [mood, setMood] = useState<ZiviMood>('wave');
  const [bubbleText, setBubbleText] = useState('Ayo bermain bersama hewan peternakan!');
  const [bubbleTone, setBubbleTone] = useState<FarmBubbleTone>('guide');
  const [guessAudioFailed, setGuessAudioFailed] = useState(false);
  const [guessWrongThisQuestion, setGuessWrongThisQuestion] = useState(false);
  const [guessSolvedThisQuestion, setGuessSolvedThisQuestion] = useState(false);
  const [guessHintPulseKey, setGuessHintPulseKey] = useState(0);
  const [guidedIds, setGuidedIds] = useState<string[]>([]);
  const [bounceKeys, setBounceKeys] = useState<Record<string, number>>({});
  const [selectedFood, setSelectedFood] = useState<FoodId | null>(null);
  const [selectedBaby, setSelectedBaby] = useState<AnimalId | null>(null);
  const [selectedSleeper, setSelectedSleeper] = useState<AnimalId | null>(null);
  const [eatingAnimal, setEatingAnimal] = useState<AnimalId | null>(null);
  const [transition, setTransition] = useState<FarmTransitionState | null>(null);
  const [sparkles, setSparkles] = useState<SparkleFx[]>([]);
  const [lastExploreAnimal, setLastExploreAnimal] = useState<AnimalId | null>(null);

  const progressRef = useRef(progress);
  const runIdRef = useRef(0);
  const busyRef = useRef(false);
  const lastTapAtRef = useRef(0);
  const fxIdRef = useRef(0);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const lastInstructionRef = useRef(INTRO_FARM_SPEECH);

  const currentActivityId: FarmActivityId =
    FARM_ACTIVITY_ORDER[Math.max(0, Math.min(FARM_ACTIVITY_ORDER.length - 1, progress.activityIndex))];
  const currentActivity = FARM_ACTIVITIES[currentActivityId];
  const timeOfDay = getTimeOfDayForState(
    progress.screen,
    currentActivityId,
    progress.roundIndex,
    progress.exploreTime
  );
  const summary = useMemo(() => summarizeProgress(progress), [progress]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current.clear();
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const token = runIdRef.current;
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      if (token !== runIdRef.current) return;
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  const stopEverything = useCallback(() => {
    runIdRef.current += 1;
    clearTimers();
    audioManager.stopAll();
    farmAudio.stopAll();
    busyRef.current = false;
    setTransition(null);
    setSparkles([]);
  }, [clearTimers]);

  const persist = useCallback((next: FarmProgressState) => {
    progressRef.current = next;
    setProgress(next);
    saveFarmProgress(next);
  }, []);

  const saveAhead = useCallback((next: FarmProgressState) => {
    progressRef.current = next;
    saveFarmProgress(next);
  }, []);

  const say = useCallback((text: string, tone: FarmBubbleTone = 'guide', nextMood?: ZiviMood) => {
    setBubbleText(text);
    setBubbleTone(tone);
    if (nextMood) setMood(nextMood);
    lastInstructionRef.current = text;
    audioManager.setLastText(text);
    audioManager.speak(text);
  }, []);

  const burst = useCallback(
    (x: number, y: number, count = 8) => {
      const batch: SparkleFx[] = Array.from({ length: count }, (_, i) => {
        fxIdRef.current += 1;
        const angle = (Math.PI * 2 * i) / count;
        const dist = 34 + (i % 3) * 18;
        return {
          id: fxIdRef.current,
          x,
          y,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist,
          color: SPARKLE_COLORS[i % SPARKLE_COLORS.length]
        };
      });
      const ids = new Set(batch.map((b) => b.id));
      setSparkles((prev) => [...prev, ...batch]);
      later(() => {
        setSparkles((prev) => prev.filter((item) => !ids.has(item.id)));
      }, 650);
    },
    [later]
  );

  const bumpBounce = useCallback((key: string) => {
    setBounceKeys((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
  }, []);

  const announceActivity = useCallback(
    (state: FarmProgressState) => {
      const actId = FARM_ACTIVITY_ORDER[state.activityIndex];
      const act = FARM_ACTIVITIES[actId];
      setGuidedIds([]);
      setSelectedFood(null);
      setSelectedBaby(null);
      setSelectedSleeper(null);
      setEatingAnimal(null);
      setGuessWrongThisQuestion(false);
      setGuessSolvedThisQuestion(false);
      setGuessHintPulseKey(0);

      if (actId === 'guess') {
        const q = getGuessQuestion(state.roundIndex, state.guessIndex);
        const isMutedNow = audioManager.isMuted();
        const audioFailedNow = !isMutedNow && farmAudio.hasFailed();
        setGuessAudioFailed(audioFailedNow);

        const promptText = isMutedNow
          ? 'Suara mati. Ketuk hewan yang sama dengan gambar contoh!'
          : audioFailedNow
            ? 'Suara hewan belum bunyi. Cocokkan gambar contohnya, ya!'
            : act.guidePrompt;

        setBubbleText(promptText);
        setBubbleTone(audioFailedNow ? 'hint' : 'guide');
        setMood('guide');
        lastInstructionRef.current = promptText;
        audioManager.setLastText(promptText);

        if (!isMutedNow) {
          later(() => {
            if (audioManager.isMuted()) return;
            const ok = farmAudio.playAnimal(q.target);
            if (!ok && !audioManager.isMuted()) {
              setGuessAudioFailed(true);
              const failMsg = 'Suara hewan belum bunyi. Cocokkan gambar contohnya, ya!';
              setBubbleText(failMsg);
              setBubbleTone('hint');
              lastInstructionRef.current = failMsg;
              audioManager.setLastText(failMsg);
            }
          }, 280);
        }
        return;
      }

      setGuessAudioFailed(false);
      say(act.guidePrompt, 'guide', 'guide');
    },
    [later, say]
  );

  const startFreshGame = useCallback(() => {
    stopEverything();
    audioManager.unlock();
    audioManager.playTap();
    clearFarmProgress();
    const fresh: FarmProgressState = {
      ...createInitialProgress(Date.now()),
      screen: 'play'
    };
    persist(fresh);
    announceActivity(fresh);
  }, [announceActivity, persist, stopEverything]);

  const continueSavedGame = useCallback(() => {
    stopEverything();
    audioManager.unlock();
    audioManager.playTap();
    const cur = progressRef.current;
    const resumed: FarmProgressState = {
      ...cur,
      screen: cur.completedOnce && cur.completedActivities.sleep ? 'complete' : 'play',
      updatedAt: Date.now()
    };
    persist(resumed);
    if (resumed.screen === 'complete') {
      say('Selamat datang kembali! Mau eksplorasi bebas?', 'success', 'celebrate');
    } else {
      announceActivity(resumed);
    }
  }, [announceActivity, persist, say, stopEverything]);

  const openExploreMode = useCallback(() => {
    stopEverything();
    audioManager.unlock();
    audioManager.playTap();
    const next: FarmProgressState = {
      ...progressRef.current,
      screen: 'explore',
      updatedAt: Date.now()
    };
    persist(next);
    setLastExploreAnimal(null);
    say('Sentuh hewan atau ganti waktu pagi sampai malam!', 'guide', 'happy');
  }, [persist, say, stopEverything]);

  const goToMenu = useCallback(() => {
    stopEverything();
    audioManager.playTap();
    navigate('/');
  }, [navigate, stopEverything]);

  const goToFarmIntro = useCallback(() => {
    stopEverything();
    audioManager.playTap();
    const next: FarmProgressState = {
      ...progressRef.current,
      screen: 'intro',
      updatedAt: Date.now()
    };
    persist(next);
    setMood('wave');
    setBubbleText('Ayo lanjutkan petualangan di Peternakan Zivi!');
    lastInstructionRef.current = INTRO_FARM_SPEECH;
    audioManager.setLastText(INTRO_FARM_SPEECH);
  }, [persist, stopEverything]);

  const triggerAdvanceRoundOrActivity = useCallback(() => {
    if (busyRef.current) return;
    const cur = progressRef.current;
    const actId = FARM_ACTIVITY_ORDER[cur.activityIndex];
    const { next, changedActivity, finishedAll } = advanceAfterRoundComplete(cur, actId);

    if (finishedAll) {
      busyRef.current = true;
      saveAhead(next);
      setTransition({ fromActivityId: actId, toActivityId: 'complete', text: 'Malam Ceria!' });
      audioManager.playFanfare();
      later(() => {
        setTransition(null);
        busyRef.current = false;
        setProgress(next);
        say('Hore! Semua hewan sudah kenyang dan tidur nyenyak!', 'success', 'celebrate');
      }, 1250);
      return;
    }

    if (changedActivity) {
      const nextAct = FARM_ACTIVITIES[FARM_ACTIVITY_ORDER[next.activityIndex]];
      busyRef.current = true;
      saveAhead(next);
      setTransition({
        fromActivityId: actId,
        toActivityId: nextAct.id,
        text: nextAct.label
      });
      audioManager.playFanfare();
      later(() => {
        setTransition(null);
        busyRef.current = false;
        setProgress(next);
        announceActivity(next);
      }, 1150);
      return;
    }

    audioManager.playSuccess();
    persist(next);
    announceActivity(next);
  }, [announceActivity, later, persist, saveAhead, say]);

  /* ---------- KEGIATAN 1: KENALAN ---------- */
  const handleMeetTap = useCallback(
    (id: AnimalId, e: React.MouseEvent<HTMLButtonElement>) => {
      const now = Date.now();
      if (!canAcceptFarmTap({ busy: busyRef.current, now, lastTapAt: lastTapAtRef.current })) return;
      lastTapAtRef.current = now;
      audioManager.unlock();
      const animal = ANIMALS[id];
      const rect = e.currentTarget.getBoundingClientRect();
      burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 9);
      bumpBounce(id);
      if (id === 'duck') farmAudio.play('splash');
      farmAudio.playAnimal(id);

      const cur = progressRef.current;
      const nextMet = addUnique(cur.metAnimals, id);
      const next: FarmProgressState = {
        ...cur,
        metAnimals: nextMet,
        updatedAt: now
      };
      persist(next);
      const roundDone = isMeetRoundComplete(next.roundIndex, nextMet);
      say(
        roundDone ? `${animal.name}! Semua sudah kenalan, yuk lanjut!` : animal.meetPhrase,
        'success',
        roundDone ? 'celebrate' : 'happy'
      );
    },
    [bumpBounce, burst, persist, say]
  );

  /* ---------- KEGIATAN 2: TEBAK SUARA ---------- */
  const currentGuess = useMemo(
    () => getGuessQuestion(progress.roundIndex, progress.guessIndex),
    [progress.roundIndex, progress.guessIndex]
  );

  const playGuessSound = useCallback(() => {
    setReplayPulseKey((k) => k + 1);
    if (audioManager.isMuted()) {
      setGuessHintPulseKey((k) => k + 1);
      const hintMsg = 'Cari hewan yang sama seperti gambar contoh!';
      setBubbleText(hintMsg);
      setBubbleTone('guide');
      lastInstructionRef.current = hintMsg;
      audioManager.setLastText(hintMsg);
      return;
    }
    audioManager.unlock();
    const q = getGuessQuestion(progressRef.current.roundIndex, progressRef.current.guessIndex);
    const ok = farmAudio.playAnimal(q.target, { retry: true });
    if (!ok) {
      setGuessAudioFailed(true);
      const failMsg = 'Suara hewan belum bunyi. Cocokkan gambar contohnya, ya!';
      setBubbleText(failMsg);
      setBubbleTone('hint');
      lastInstructionRef.current = failMsg;
      audioManager.setLastText(failMsg);
      return;
    }
    setGuessAudioFailed(false);
    if (!guessWrongThisQuestion && !guessSolvedThisQuestion) {
      const prompt = FARM_ACTIVITIES.guess.guidePrompt;
      setBubbleText(prompt);
      setBubbleTone('guide');
      lastInstructionRef.current = prompt;
      audioManager.setLastText(prompt);
    }
  }, [guessSolvedThisQuestion, guessWrongThisQuestion]);

  const handleGuessTap = useCallback(
    (chosen: AnimalId, e: React.MouseEvent<HTMLButtonElement>) => {
      const now = Date.now();
      const cur = progressRef.current;
      if (cur.screen !== 'play' || FARM_ACTIVITY_ORDER[cur.activityIndex] !== 'guess') return;
      if (!canAcceptFarmTap({ busy: busyRef.current, now, lastTapAt: lastTapAtRef.current })) return;
      lastTapAtRef.current = now;
      audioManager.unlock();

      const q = getGuessQuestion(cur.roundIndex, cur.guessIndex);
      const isMutedNow = audioManager.isMuted();
      const isVisualPrompt = isMutedNow || guessAudioFailed;
      const res = evaluateGuessTap(q, chosen, { visualMode: isVisualPrompt });
      bumpBounce(chosen);

      if (!res.correct) {
        if (!isMutedNow) audioManager.playGentleHint();
        setGuessWrongThisQuestion(true);
        setGuidedIds([q.target]);
        if (isMutedNow) {
          setBubbleText(res.message);
          setBubbleTone('hint');
          setMood('thinking');
          lastInstructionRef.current = res.message;
          audioManager.setLastText(res.message);
        } else {
          say(res.message, 'hint', 'thinking');
          later(() => {
            if (audioManager.isMuted()) return;
            const ok = farmAudio.playAnimal(q.target);
            if (!ok && !audioManager.isMuted()) {
              setGuessAudioFailed(true);
            }
          }, 420);
        }
        return;
      }

      busyRef.current = true;
      const rect = e.currentTarget.getBoundingClientRect();
      burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
      if (!isMutedNow) {
        farmAudio.playAnimal(chosen);
        audioManager.playSuccess();
      }
      setGuidedIds([]);
      setGuessSolvedThisQuestion(true);
      if (isMutedNow) {
        setBubbleText(res.message);
        setBubbleTone('success');
        setMood('celebrate');
        lastInstructionRef.current = res.message;
        audioManager.setLastText(res.message);
      } else {
        say(res.message, 'success', 'celebrate');
      }

      // Simpan posisi tujuan secara atomik saat soal benar agar beranda/refresh
      // di tengah transisi tidak mengulang soal atau menghitung aksi ganda.
      const { next, changedRound, changedActivity } = advanceAfterGuessCorrect(cur, now);
      saveAhead(next);

      later(() => {
        if (changedActivity) {
          const nextAct = FARM_ACTIVITIES[FARM_ACTIVITY_ORDER[next.activityIndex]];
          setTransition({
            fromActivityId: 'guess',
            toActivityId: nextAct.id,
            text: nextAct.label
          });
          if (!audioManager.isMuted()) audioManager.playFanfare();
          later(() => {
            setTransition(null);
            busyRef.current = false;
            setProgress(next);
            announceActivity(next);
          }, 1150);
          return;
        }

        busyRef.current = false;
        if (changedRound && !audioManager.isMuted()) {
          audioManager.playSuccess();
        }
        setProgress(next);
        announceActivity(next);
      }, 1150);
    },
    [announceActivity, burst, bumpBounce, guessAudioFailed, later, saveAhead, say]
  );

  /* ---------- KEGIATAN 3: BERI MAKAN ---------- */
  const currentFeedSlots = useMemo(
    () => getCurrentFeedSlots(progress.roundIndex, progress.fedSlots),
    [progress.roundIndex, progress.fedSlots]
  );

  const attemptFeed = useCallback(
    (foodId: FoodId, slotId: string, fxX?: number, fxY?: number) => {
      const cur = progressRef.current;
      const slots = getCurrentFeedSlots(cur.roundIndex, cur.fedSlots);
      const slot = slots.find((s) => s.slotId === slotId);
      if (!slot) return;

      const res = evaluateFeedMatch(foodId, slot);
      if (!res.correct) {
        audioManager.playGentleHint();
        setGuidedIds([slot.slotId]);
        say(res.message, 'hint', 'thinking');
        return;
      }

      farmAudio.play('chew');
      audioManager.playSuccess();
      setEatingAnimal(slot.animalId);
      bumpBounce(slot.slotId);
      setSelectedFood(null);
      setGuidedIds([]);
      if (fxX && fxY) burst(fxX, fxY, 10);

      const nextFed = addUnique(cur.fedSlots, slot.slotId);
      const next: FarmProgressState = {
        ...cur,
        fedSlots: nextFed,
        updatedAt: Date.now()
      };
      persist(next);
      const done = isFeedRoundComplete(next.roundIndex, nextFed);
      say(
        done ? 'Semua hewan sudah kenyang! Ayo lanjut!' : res.message,
        'success',
        done ? 'celebrate' : 'happy'
      );
      later(() => setEatingAnimal(null), 900);
    },
    [bumpBounce, burst, later, persist, say]
  );

  const feedDrag = usePointerDrag({
    dropAttr: 'data-drop-feed',
    disabled: busyRef.current,
    onTapItem: (id) => {
      audioManager.unlock();
      audioManager.playTap();
      const foodId = id as FoodId;
      setSelectedFood((prev) => (prev === foodId ? null : foodId));
      const matchingSlot = currentFeedSlots.find((s) => !s.fed && s.food === foodId);
      if (matchingSlot) {
        setGuidedIds([matchingSlot.slotId]);
        say(`Ketuk ${ANIMALS[matchingSlot.animalId].name} untuk memberi ${FOODS[foodId].name}!`, 'guide', 'guide');
      }
    },
    onDropOnTarget: (id, target, x, y) => {
      audioManager.unlock();
      attemptFeed(id as FoodId, target, x, y);
    }
  });

  /* ---------- KEGIATAN 4: ANAK & INDUK ---------- */
  const familyBabies = useMemo(
    () => FAMILY_ROUNDS[Math.max(0, Math.min(FAMILY_ROUNDS.length - 1, progress.roundIndex))],
    [progress.roundIndex]
  );
  const familyParents = useMemo(
    () => getParentOrderForFamilyRound(progress.roundIndex),
    [progress.roundIndex]
  );

  const attemptFamily = useCallback(
    (babyId: AnimalId, parentId: AnimalId, fxX?: number, fxY?: number) => {
      const res = evaluateFamilyMatch(babyId, parentId);
      if (!res.correct) {
        audioManager.playGentleHint();
        setGuidedIds([babyId]);
        say(res.message, 'hint', 'thinking');
        return;
      }

      farmAudio.play('heart');
      farmAudio.playAnimal(parentId);
      bumpBounce(parentId);
      setSelectedBaby(null);
      setGuidedIds([]);
      if (fxX && fxY) burst(fxX, fxY, 12);

      const cur = progressRef.current;
      const nextMatched = addUnique(cur.matchedFamilies, babyId);
      const next: FarmProgressState = {
        ...cur,
        matchedFamilies: nextMatched,
        updatedAt: Date.now()
      };
      persist(next);
      const done = isFamilyRoundComplete(next.roundIndex, nextMatched);
      say(
        done ? 'Semua anak sudah bertemu induknya! Yuk lanjut!' : res.message,
        'success',
        done ? 'celebrate' : 'happy'
      );
    },
    [bumpBounce, burst, persist, say]
  );

  const familyDrag = usePointerDrag({
    dropAttr: 'data-drop-parent',
    disabled: busyRef.current,
    onTapItem: (id) => {
      audioManager.unlock();
      audioManager.playTap();
      const babyId = id as AnimalId;
      setSelectedBaby((prev) => (prev === babyId ? null : babyId));
      setGuidedIds([babyId]);
      say(`Cari induk ${ANIMALS[babyId].name}!`, 'guide', 'guide');
    },
    onDropOnTarget: (id, target, x, y) => {
      audioManager.unlock();
      attemptFamily(id as AnimalId, target as AnimalId, x, y);
    }
  });

  /* ---------- KEGIATAN 5: ANTAR TIDUR ---------- */
  const sleepAnimals = useMemo(
    () => SLEEP_ROUNDS[Math.max(0, Math.min(SLEEP_ROUNDS.length - 1, progress.roundIndex))],
    [progress.roundIndex]
  );
  const sleepShelters = useMemo(
    () => getSheltersForSleepRound(progress.roundIndex),
    [progress.roundIndex]
  );

  const attemptSleep = useCallback(
    (animalId: AnimalId, shelterId: ShelterId, fxX?: number, fxY?: number) => {
      const res = evaluateSleepMatch(animalId, shelterId);
      if (!res.correct) {
        audioManager.playGentleHint();
        setGuidedIds([ANIMALS[animalId].shelter]);
        say(res.message, 'hint', 'thinking');
        return;
      }

      farmAudio.play('lullaby');
      bumpBounce(shelterId);
      setSelectedSleeper(null);
      setGuidedIds([]);
      if (fxX && fxY) burst(fxX, fxY, 10);

      const cur = progressRef.current;
      const nextSleeping = addUnique(cur.sleepingAnimals, animalId);
      const next: FarmProgressState = {
        ...cur,
        sleepingAnimals: nextSleeping,
        updatedAt: Date.now()
      };
      persist(next);
      const done = isSleepRoundComplete(next.roundIndex, nextSleeping);
      say(
        done ? 'Semua hewan sudah tidur nyenyak! Yuk lihat bintang!' : res.message,
        'success',
        done ? 'celebrate' : 'happy'
      );
    },
    [bumpBounce, burst, persist, say]
  );

  const sleepDrag = usePointerDrag({
    dropAttr: 'data-drop-shelter',
    disabled: busyRef.current,
    onTapItem: (id) => {
      audioManager.unlock();
      audioManager.playTap();
      const animalId = id as AnimalId;
      setSelectedSleeper((prev) => (prev === animalId ? null : animalId));
      setGuidedIds([ANIMALS[animalId].shelter]);
      say(`Antar ${ANIMALS[animalId].name} ke ${ANIMALS[animalId].shelterName}!`, 'guide', 'guide');
    },
    onDropOnTarget: (id, target, x, y) => {
      audioManager.unlock();
      attemptSleep(id as AnimalId, target as ShelterId, x, y);
    }
  });

  /* ---------- EKSPLORASI BEBAS ---------- */
  const handleExploreTap = useCallback(
    (id: AnimalId, e: React.MouseEvent<HTMLButtonElement>) => {
      audioManager.unlock();
      const animal = ANIMALS[id];
      const rect = e.currentTarget.getBoundingClientRect();
      burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
      bumpBounce(`exp-${id}`);
      setLastExploreAnimal(id);
      if (id === 'duck') farmAudio.play('splash');
      farmAudio.playAnimal(id);
      say(
        timeOfDay === 'night'
          ? `Ssst, ${animal.name} mengantuk di malam hari.`
          : animal.meetPhrase,
        'success',
        'happy'
      );
    },
    [bumpBounce, burst, say, timeOfDay]
  );

  const handleTimeChange = useCallback(
    (nextTime: TimeOfDay) => {
      audioManager.unlock();
      audioManager.playTap();
      const next: FarmProgressState = {
        ...progressRef.current,
        exploreTime: nextTime,
        updatedAt: Date.now()
      };
      persist(next);
      say(`Sekarang waktu ${getTimeLabel(nextTime).toLowerCase()} di peternakan!`, 'guide', 'happy');
    },
    [persist, say]
  );

  /* ---------- KONTROL HUD ---------- */
  const handleToggleSound = useCallback(() => {
    const nextMuted = audioManager.toggleMute();
    setMuted(nextMuted);
    farmAudio.setMuted(nextMuted);

    const cur = progressRef.current;
    const inGuess = cur.screen === 'play' && FARM_ACTIVITY_ORDER[cur.activityIndex] === 'guess';

    if (!nextMuted) {
      audioManager.unlock();
      audioManager.playTap();
      if (inGuess && !guessSolvedThisQuestion) {
        const q = getGuessQuestion(cur.roundIndex, cur.guessIndex);
        const ok = farmAudio.playAnimal(q.target, { retry: true });
        if (!ok) {
          setGuessAudioFailed(true);
          const failMsg = 'Suara hewan belum bunyi. Cocokkan gambar contohnya, ya!';
          setBubbleText(failMsg);
          setBubbleTone('hint');
          lastInstructionRef.current = failMsg;
          audioManager.setLastText(failMsg);
        } else {
          setGuessAudioFailed(false);
          if (!guessWrongThisQuestion) {
            const prompt = FARM_ACTIVITIES.guess.guidePrompt;
            setBubbleText(prompt);
            setBubbleTone('guide');
            setMood('guide');
            lastInstructionRef.current = prompt;
            audioManager.setLastText(prompt);
          }
        }
      }
      return;
    }

    if (inGuess && !guessSolvedThisQuestion) {
      const mutedMsg = 'Suara mati. Ketuk hewan yang sama dengan gambar contoh!';
      setBubbleText(mutedMsg);
      setBubbleTone('guide');
      setMood('guide');
      lastInstructionRef.current = mutedMsg;
      audioManager.setLastText(mutedMsg);
    }
  }, [guessSolvedThisQuestion, guessWrongThisQuestion]);

  const handleReplay = useCallback(() => {
    setReplayPulseKey((k) => k + 1);
    if (progressRef.current.screen === 'play' && currentActivityId === 'guess') {
      playGuessSound();
      return;
    }
    if (audioManager.isMuted()) return;
    audioManager.unlock();
    audioManager.replay();
  }, [currentActivityId, playGuessSound]);

  /* ---------- INIT & CLEANUP ---------- */
  useEffect(() => {
    setPageMeta(
      'Peternakan Zivi — ZivPlay',
      'Jelajahi Peternakan Zivi dari pagi sampai malam: kenalan hewan, tebak suara, beri makan, anak dan induk, hingga tidur di kandang.'
    );
    audioManager.init();
    farmAudio.init();
    audioManager.setLastText(INTRO_FARM_SPEECH);
    const unsubscribeAudio = audioManager.subscribe((snap) => {
      setMuted(snap.muted);
    });
    const unsubscribeFarmAudio = farmAudio.subscribe((failed) => {
      if (failed && !audioManager.isMuted()) {
        setGuessAudioFailed(true);
        const cur = progressRef.current;
        if (
          !busyRef.current &&
          cur.screen === 'play' &&
          FARM_ACTIVITY_ORDER[cur.activityIndex] === 'guess'
        ) {
          const failMsg = 'Suara hewan belum bunyi. Cocokkan gambar contohnya, ya!';
          setBubbleText(failMsg);
          setBubbleTone('hint');
          lastInstructionRef.current = failMsg;
          audioManager.setLastText(failMsg);
        }
      } else if (!failed) {
        setGuessAudioFailed(false);
      }
    });
    return () => {
      unsubscribeAudio();
      unsubscribeFarmAudio();
      stopEverything();
      farmAudio.dispose();
    };
  }, [stopEverything]);

  const canAdvanceMeet =
    currentActivityId === 'meet' && isMeetRoundComplete(progress.roundIndex, progress.metAnimals);
  const canAdvanceFeed =
    currentActivityId === 'feed' && isFeedRoundComplete(progress.roundIndex, progress.fedSlots);
  const canAdvanceFamily =
    currentActivityId === 'family' &&
    isFamilyRoundComplete(progress.roundIndex, progress.matchedFamilies);
  const canAdvanceSleep =
    currentActivityId === 'sleep' &&
    isSleepRoundComplete(progress.roundIndex, progress.sleepingAnimals);
  const isGuessActive = progress.screen === 'play' && currentActivityId === 'guess';
  const isGuessPromptImageMode = isGuessActive && (muted || guessAudioFailed);
  const isGuessVisualMode =
    isGuessActive && (muted || guessAudioFailed || guessWrongThisQuestion || guessSolvedThisQuestion);
  const displayActivityLabel = isGuessPromptImageMode ? 'Cocokkan Gambar' : currentActivity.label;
  const guessRoundLen = GUESS_ROUNDS[Math.max(0, Math.min(GUESS_ROUNDS.length - 1, progress.roundIndex))].length;
  const guessReplayLabel = isGuessActive
    ? muted
      ? 'Tunjukkan contoh gambar'
      : guessAudioFailed
        ? 'Coba putar suara hewan'
        : 'Ulangi suara hewan'
    : undefined;

  const showNextBtn = canAdvanceMeet || canAdvanceFeed || canAdvanceFamily || canAdvanceSleep;

  const progressBar =
    progress.screen === 'play' ? (
      <nav id="farm-progress-bar" className={styles.progressBar} aria-label="Kemajuan peternakan">
        {FARM_ACTIVITY_ORDER.map((actId) => {
          const done = Boolean(progress.completedActivities[actId]);
          const active = actId === currentActivityId;
          return (
            <div
              key={actId}
              className={`${styles.progressDot} ${done ? styles.progressDotDone : ''} ${active ? styles.progressDotActive : ''}`}
              title={FARM_ACTIVITIES[actId].label}
              aria-label={FARM_ACTIVITIES[actId].label}
            >
              <FarmActivityIcon id={actId} />
              {done && (
                <span className={styles.doneBadge}>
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
      id="farm-app"
      className={styles.app}
      data-screen={progress.screen}
      data-time={timeOfDay}
      data-activity={currentActivityId}
      aria-label="ZivPlay Peternakan Zivi"
    >
      {/* Dunia Peternakan Hidup */}
      <div className={styles.backdrop} aria-hidden="true">
        <FarmBackdrop
          timeOfDay={timeOfDay}
          cloudAClass={`${styles.cloud} ${styles.cloudA}`}
          cloudBClass={`${styles.cloud} ${styles.cloudB}`}
          twinkleClass={styles.twinkle}
        />
      </div>

      {/* Kunang-kunang lembut di senja & malam */}
      {(timeOfDay === 'sunset' || timeOfDay === 'night') && (
        <div className={styles.ambientLayer} aria-hidden="true">
          <div className={`${styles.firefly} ${styles.ff1}`} />
          <div className={`${styles.firefly} ${styles.ff2}`} />
          <div className={`${styles.firefly} ${styles.ff3}`} />
          <div className={`${styles.firefly} ${styles.ff4}`} />
        </div>
      )}

      {/* HUD Bersama */}
      <HudControls
        showHome
        showReplay={progress.screen === 'play' || progress.screen === 'explore'}
        muted={muted}
        replayPulseKey={replayPulseKey}
        homeIcon={<UiIcon name={progress.screen === 'play' ? 'home' : 'menu'} />}
        homeLabel={
          progress.screen === 'play'
            ? 'Kembali ke layar awal Peternakan Zivi'
            : 'Kembali ke menu ZivPlay'
        }
        homeTitle={progress.screen === 'play' ? 'Beranda' : 'Menu'}
        replayIcon={<UiIcon name="replay" />}
        replayLabel={guessReplayLabel}
        replayTitle={guessReplayLabel}
        soundIcon={<UiIcon name={muted ? 'sound-off' : 'sound-on'} />}
        progressBar={progressBar}
        onHome={() => {
          if (progress.screen === 'play') goToFarmIntro();
          else goToMenu();
        }}
        onReplay={handleReplay}
        onToggleSound={handleToggleSound}
      />

      {/* LAYAR PEMBUKA */}
      {progress.screen === 'intro' && (
        <section className={styles.screen} aria-label="Pembuka Peternakan Zivi">
          <div className={styles.introStage}>
            <div className={styles.introHero}>
              <div className={styles.introTitleGroup}>
                <div className={styles.brandPill}>ZivPlay</div>
                <h1 className={styles.gameTitle}>Peternakan Zivi</h1>
                <p className={styles.introSubtitle}>Pagi sampai malam bersama 6 hewan</p>

                {(summary.hasInProgress || summary.completedOnce) && (
                  <div className={styles.savedSummary} aria-label="Progres tersimpan">
                    <div className={styles.savedRow}>
                      {FARM_ACTIVITY_ORDER.map((id) => {
                        const done = Boolean(progress.completedActivities[id]);
                        return (
                          <span
                            key={id}
                            className={`${styles.savedStar} ${done ? styles.savedStarDone : ''}`}
                          >
                            <UiIcon name="star" />
                          </span>
                        );
                      })}
                    </div>
                    <span className={styles.savedText}>
                      {summary.completedOnce
                        ? 'Semua kegiatan selesai!'
                        : `${summary.actionCountDone} / ${summary.totalActions} aksi selesai`}
                    </span>
                  </div>
                )}

                <div className={styles.introActions}>
                  {summary.hasInProgress ? (
                    <>
                      <motion.button
                        id="btn-farm-continue"
                        className={styles.primaryBtn}
                        type="button"
                        onClick={continueSavedGame}
                        whileHover={{ y: -2, scale: 1.03 }}
                        whileTap={{ y: 3, scale: 0.95 }}
                      >
                        <span className={styles.btnIconWrap}><UiIcon name="play" /></span>
                        <span>Lanjutkan</span>
                      </motion.button>
                      <motion.button
                        id="btn-farm-restart"
                        className={styles.secondaryBtn}
                        type="button"
                        onClick={startFreshGame}
                        whileHover={{ y: -2, scale: 1.03 }}
                        whileTap={{ y: 3, scale: 0.95 }}
                      >
                        <span className={styles.btnIconWrap}><UiIcon name="again" /></span>
                        <span>Mulai Baru</span>
                      </motion.button>
                    </>
                  ) : (
                    <>
                      <motion.button
                        id="btn-farm-start"
                        className={styles.primaryBtn}
                        type="button"
                        onClick={startFreshGame}
                        whileHover={{ y: -2, scale: 1.03 }}
                        whileTap={{ y: 3, scale: 0.95 }}
                      >
                        <span className={styles.btnIconWrap}><UiIcon name="play" /></span>
                        <span>{summary.completedOnce ? 'Main Lagi' : 'Mulai'}</span>
                      </motion.button>
                      {summary.completedOnce && (
                        <motion.button
                          id="btn-farm-explore-intro"
                          className={`${styles.secondaryBtn} ${styles.tealBtn}`}
                          type="button"
                          onClick={openExploreMode}
                          whileHover={{ y: -2, scale: 1.03 }}
                          whileTap={{ y: 3, scale: 0.95 }}
                        >
                          <span className={styles.btnIconWrap}><TimeIcon time="day" /></span>
                          <span>Eksplorasi</span>
                        </motion.button>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className={styles.introMascot} aria-hidden="true">
                <ZiviArt mood="wave" />
              </div>
            </div>

            <div className={styles.introPreview} aria-hidden="true">
              {ANIMAL_ORDER.map((id) => (
                <div key={id} className={styles.previewAnimal}>
                  <AnimalArt id={id} mood="idle" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LAYAR BERMAIN */}
      {progress.screen === 'play' && (
        <section className={styles.screen} aria-label={currentActivity.label}>
          <div className={styles.playStage}>
            {/* Baris Pemandu Zivi */}
            <div className={styles.guideRow}>
              <div className={styles.guideMascot} aria-hidden="true">
                <ZiviArt mood={mood} />
              </div>

              <div
                className={`${styles.bubbleCard} ${
                  bubbleTone === 'success'
                    ? styles.bubbleSuccess
                    : bubbleTone === 'hint'
                      ? styles.bubbleHint
                      : ''
                } ${replayPulseKey > 0 && muted ? styles.bubblePulse : ''}`}
                role="status"
                aria-live="polite"
              >
                <div className={styles.bubbleTextWrap}>
                  <div className={styles.bubbleMeta}>
                    <span>{displayActivityLabel}</span>
                    <span className={styles.roundPill}>
                      <span style={{ width: 14, height: 14, display: 'inline-flex' }}>
                        <TimeIcon time={timeOfDay} />
                      </span>
                      {getTimeLabel(timeOfDay)} · {progress.roundIndex + 1}/{currentActivity.roundCount}
                    </span>
                  </div>
                  <p className={styles.bubbleText}>{bubbleText}</p>
                </div>

                {showNextBtn && (
                  <motion.button
                    id="btn-farm-next"
                    className={styles.nextPill}
                    type="button"
                    onClick={triggerAdvanceRoundOrActivity}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.94 }}
                  >
                    <span>Lanjut</span>
                    <span className={styles.btnIconWrap}><UiIcon name="next" /></span>
                  </motion.button>
                )}
              </div>
            </div>

            {/* Area Kegiatan */}
            <div className={styles.activityZone}>
              {/* 1. KENALAN SENTUH HEWAN */}
              {currentActivityId === 'meet' && (
                <div className={styles.meetGrid} role="group" aria-label="Sentuh hewan">
                  {MEET_ROUNDS[progress.roundIndex].map((id) => {
                    const animal = ANIMALS[id];
                    const met = progress.metAnimals.includes(id);
                    return (
                      <motion.button
                        key={id}
                        type="button"
                        data-animal-card={id}
                        className={`${styles.animalCard} ${met ? styles.animalCardMet : ''}`}
                        aria-label={`${animal.name}, ${animal.soundLabel}`}
                        onClick={(e) => handleMeetTap(id, e)}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {met && (
                          <span className={styles.checkCorner}>
                            <UiIcon name="check" />
                          </span>
                        )}
                        <div className={styles.animalArtBox}>
                          <AnimalArt
                            id={id}
                            mood={met ? 'happy' : 'idle'}
                            bounceKey={bounceKeys[id] ?? 0}
                          />
                        </div>
                        <span className={styles.cardLabel}>{animal.name}</span>
                        <span className={styles.soundTag}>{animal.soundLabel}</span>
                      </motion.button>
                    );
                  })}
                </div>
              )}

              {/* 2. TEBAK SUARA / COCOKKAN GAMBAR */}
              {currentActivityId === 'guess' && (
                <>
                  <div className={styles.guessHeader}>
                    {isGuessVisualMode && (
                      <motion.div
                        key={`hint-${progress.roundIndex}-${progress.guessIndex}-${currentGuess.target}-${guessHintPulseKey}`}
                        className={`${styles.guessExampleCard} ${
                          guessSolvedThisQuestion ? styles.guessExampleSolved : ''
                        }`}
                        data-guess-visual-hint={currentGuess.target}
                        aria-label={`Contoh gambar ${ANIMALS[currentGuess.target].name}`}
                        initial={guessHintPulseKey > 0 ? { scale: 1 } : { scale: 0.9, opacity: 0 }}
                        animate={
                          guessHintPulseKey > 0
                            ? { scale: [1, 1.07, 1] }
                            : { scale: 1, opacity: 1 }
                        }
                        transition={{ duration: 0.3 }}
                      >
                        <div className={styles.guessExampleArt}>
                          <AnimalArt
                            id={currentGuess.target}
                            mood={guessSolvedThisQuestion ? 'happy' : 'guide'}
                          />
                        </div>
                        <div className={styles.guessExampleMeta}>
                          <span className={styles.guessExampleTag}>
                            {guessSolvedThisQuestion
                              ? ANIMALS[currentGuess.target].name
                              : isGuessPromptImageMode
                                ? 'Contoh'
                                : 'Bantuan'}
                          </span>
                          <span className={styles.soundTag}>
                            {ANIMALS[currentGuess.target].soundLabel}
                          </span>
                        </div>
                      </motion.div>
                    )}

                    <motion.button
                      id="btn-play-animal-sound"
                      type="button"
                      className={`${styles.soundTriggerBtn} ${
                        muted ? styles.soundTriggerMuted : ''
                      }`}
                      aria-label={
                        muted
                          ? `Lihat contoh gambar ${progress.guessIndex + 1} dari ${guessRoundLen}`
                          : guessAudioFailed
                            ? `Coba putar suara hewan ${progress.guessIndex + 1} dari ${guessRoundLen}`
                            : `Dengar suara hewan ${progress.guessIndex + 1} dari ${guessRoundLen}`
                      }
                      onClick={playGuessSound}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.94 }}
                    >
                      <span className={styles.btnIconWrap}>
                        {muted ? <UiIcon name="star" /> : <FarmActivityIcon id="guess" />}
                      </span>
                      <span>
                        {muted
                          ? `Lihat Contoh (${progress.guessIndex + 1}/${guessRoundLen})`
                          : guessAudioFailed
                            ? `Coba Suara (${progress.guessIndex + 1}/${guessRoundLen})`
                            : `Dengar Suara (${progress.guessIndex + 1}/${guessRoundLen})`}
                      </span>
                    </motion.button>
                  </div>

                  <div
                    className={`${styles.guessGrid} ${currentGuess.choices.length === 4 ? styles.guessGrid4 : ''}`}
                    role="group"
                    aria-label="Pilihan tebak suara"
                  >
                    {currentGuess.choices.map((id) => {
                      const animal = ANIMALS[id];
                      const isGuided = guidedIds.includes(id);
                      return (
                        <motion.button
                          key={`${progress.roundIndex}-${progress.guessIndex}-${id}`}
                          type="button"
                          data-guess-choice={id}
                          className={`${styles.animalCard} ${isGuided ? styles.animalCardGuided : ''}`}
                          aria-label={animal.name}
                          onClick={(e) => handleGuessTap(id, e)}
                          whileHover={{ y: -3 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <div className={styles.animalArtBox}>
                            <AnimalArt
                              id={id}
                              mood={isGuided ? 'guide' : 'idle'}
                              bounceKey={bounceKeys[id] ?? 0}
                            />
                          </div>
                          <span className={styles.cardLabel}>{animal.name}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* 3. BERI MAKAN (SERET ATAU KETUK) */}
              {currentActivityId === 'feed' && (
                <div className={styles.splitStage}>
                  <div className={`${styles.targetRow} ${styles.targetRow4}`} role="group" aria-label="Hewan lapar">
                    {currentFeedSlots.map((slot) => {
                      const animal = ANIMALS[slot.animalId];
                      const isHover = feedDrag.hoverTarget === slot.slotId;
                      const isGuided = guidedIds.includes(slot.slotId);
                      const isEating = eatingAnimal === slot.animalId && slot.fed;
                      return (
                        <button
                          key={slot.slotId}
                          type="button"
                          data-drop-feed={slot.slotId}
                          className={`${styles.dropCard} ${slot.fed ? styles.dropCardDone : ''} ${
                            isHover || isGuided ? styles.dropCardHover : ''
                          }`}
                          aria-label={
                            slot.fed
                              ? `${animal.name} sudah kenyang`
                              : `${animal.name}, suka ${animal.foodName}`
                          }
                          onClick={(e) => {
                            if (!selectedFood) {
                              farmAudio.playAnimal(slot.animalId);
                              say(`${animal.name} suka ${animal.foodName}!`, 'guide', 'guide');
                              return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            attemptFeed(selectedFood, slot.slotId, rect.left + rect.width / 2, rect.top + rect.height / 2);
                          }}
                        >
                          {!slot.fed && (
                            <span className={styles.needBubble} aria-hidden="true">
                              <FoodArt id={slot.food} />
                            </span>
                          )}
                          {slot.fed && (
                            <span className={styles.checkCorner}>
                              <UiIcon name="check" />
                            </span>
                          )}
                          <div className={styles.targetArtBox}>
                            <AnimalArt
                              id={slot.animalId}
                              mood={isEating ? 'eat' : slot.fed ? 'happy' : 'idle'}
                              bounceKey={bounceKeys[slot.slotId] ?? 0}
                            />
                          </div>
                          <span className={styles.cardLabel}>{animal.name}</span>
                          <span className={styles.smallMeta}>
                            {slot.fed ? 'Kenyang!' : animal.foodName}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className={styles.tray} role="group" aria-label="Nampan makanan">
                    {FOOD_ORDER.map((foodId) => {
                      const food = FOODS[foodId];
                      const isSelected = selectedFood === foodId;
                      return (
                        <button
                          key={foodId}
                          type="button"
                          data-food-item={foodId}
                          className={`${styles.dragCard} ${isSelected ? styles.dragCardSelected : ''}`}
                          aria-label={`Makanan ${food.name}`}
                          {...feedDrag.bindDragSource(foodId)}
                        >
                          <div className={styles.dragIconBox}>
                            <FoodArt id={foodId} />
                          </div>
                          <span className={styles.smallMeta}>{food.short}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 4. ANAK & INDUK */}
              {currentActivityId === 'family' && (
                <div className={styles.splitStage}>
                  <div className={`${styles.targetRow} ${styles.targetRow3}`} role="group" aria-label="Induk hewan">
                    {familyParents.map((parentId) => {
                      const animal = ANIMALS[parentId];
                      const matched = progress.matchedFamilies.includes(parentId);
                      const isHover = familyDrag.hoverTarget === parentId;
                      const isGuided = guidedIds.includes(parentId);
                      return (
                        <button
                          key={parentId}
                          type="button"
                          data-drop-parent={parentId}
                          className={`${styles.dropCard} ${matched ? styles.dropCardDone : ''} ${
                            isHover || isGuided ? styles.dropCardHover : ''
                          }`}
                          aria-label={`Induk ${animal.name}`}
                          onClick={(e) => {
                            if (!selectedBaby) {
                              farmAudio.playAnimal(parentId);
                              say(`Ini induk ${animal.name}. Cari anaknya, ya!`, 'guide', 'guide');
                              return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            attemptFamily(selectedBaby, parentId, rect.left + rect.width / 2, rect.top + rect.height / 2);
                          }}
                        >
                          {matched && (
                            <span className={styles.checkCorner}>
                              <UiIcon name="check" />
                            </span>
                          )}
                          <div className={styles.targetArtBox}>
                            <AnimalArt
                              id={parentId}
                              mood={matched ? 'happy' : 'idle'}
                              bounceKey={bounceKeys[parentId] ?? 0}
                            />
                          </div>
                          <span className={styles.cardLabel}>Induk {animal.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className={styles.tray} role="group" aria-label="Anak hewan">
                    {familyBabies.map((babyId) => {
                      const animal = ANIMALS[babyId];
                      const matched = progress.matchedFamilies.includes(babyId);
                      const isSelected = selectedBaby === babyId;
                      return (
                        <button
                          key={babyId}
                          type="button"
                          data-baby-item={babyId}
                          disabled={matched}
                          className={`${styles.dragCard} ${isSelected ? styles.dragCardSelected : ''} ${
                            matched ? styles.dragCardDone : ''
                          }`}
                          aria-label={animal.babyName}
                          {...familyDrag.bindDragSource(babyId)}
                        >
                          <div className={styles.dragIconBox}>
                            <AnimalArt id={babyId} baby mood={matched ? 'happy' : 'idle'} />
                          </div>
                          <span className={styles.smallMeta}>{animal.babyName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 5. ANTAR TIDUR */}
              {currentActivityId === 'sleep' && (
                <div className={styles.splitStage}>
                  <div
                    className={`${styles.targetRow} ${
                      sleepShelters.length === 2 ? styles.targetRow2 : styles.targetRow3
                    }`}
                    role="group"
                    aria-label="Kandang tidur"
                  >
                    {sleepShelters.map((shelterId) => {
                      const shelter = SHELTERS[shelterId];
                      const isHover = sleepDrag.hoverTarget === shelterId;
                      const isGuided = guidedIds.includes(shelterId);
                      const residents = sleepAnimals.filter(
                        (aid) => ANIMALS[aid].shelter === shelterId && progress.sleepingAnimals.includes(aid)
                      );
                      return (
                        <button
                          key={shelterId}
                          type="button"
                          data-drop-shelter={shelterId}
                          className={`${styles.dropCard} ${residents.length > 0 ? styles.dropCardDone : ''} ${
                            isHover || isGuided ? styles.dropCardHover : ''
                          }`}
                          aria-label={shelter.name}
                          onClick={(e) => {
                            if (!selectedSleeper) {
                              say(`Ini ${shelter.name}. Antar hewan yang cocok, ya!`, 'guide', 'guide');
                              return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            attemptSleep(selectedSleeper, shelterId, rect.left + rect.width / 2, rect.top + rect.height / 2);
                          }}
                        >
                          {residents.length > 0 && (
                            <span className={styles.sleepBadge}>Zzz · {residents.length}</span>
                          )}
                          <div className={styles.targetArtBox}>
                            <ShelterArt id={shelterId} lit={timeOfDay === 'night' || residents.length > 0} />
                          </div>
                          <span className={styles.cardLabel}>{shelter.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className={styles.tray} role="group" aria-label="Hewan mengantuk">
                    {sleepAnimals.map((animalId) => {
                      const animal = ANIMALS[animalId];
                      const sleeping = progress.sleepingAnimals.includes(animalId);
                      const isSelected = selectedSleeper === animalId;
                      return (
                        <button
                          key={animalId}
                          type="button"
                          data-sleeper-item={animalId}
                          disabled={sleeping}
                          className={`${styles.dragCard} ${isSelected ? styles.dragCardSelected : ''} ${
                            sleeping ? styles.dragCardDone : ''
                          }`}
                          aria-label={`${animal.name}, tidur di ${animal.shelterName}`}
                          {...sleepDrag.bindDragSource(animalId)}
                        >
                          <div className={styles.dragIconBox}>
                            <AnimalArt id={animalId} mood={sleeping ? 'sleep' : 'idle'} />
                          </div>
                          <span className={styles.smallMeta}>
                            {animal.name} → {SHELTERS[animal.shelter].short}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* LAYAR SELESAI */}
      {progress.screen === 'complete' && (
        <section className={styles.screen} aria-label="Selesai Peternakan Zivi">
          <div className={styles.completeStage}>
            <div className={styles.completeStars} aria-label="5 bintang selesai">
              {FARM_ACTIVITY_ORDER.map((id) => (
                <span key={id} className={styles.completeStarIcon}>
                  <UiIcon name="star" />
                </span>
              ))}
            </div>
            <h2 className={styles.completeTitle}>Selamat Malam, Peternakan!</h2>
            <p className={styles.completeSub}>Semua hewan sudah kenyang, bertemu keluarga, dan tidur nyenyak.</p>

            <div className={styles.completeAnimals} aria-hidden="true">
              {ANIMAL_ORDER.map((id) => (
                <div key={id} className={styles.sleepMini}>
                  <div className={styles.sleepMiniBox}>
                    <AnimalArt id={id} mood="sleep" />
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.introActions}>
              <motion.button
                id="btn-farm-explore"
                type="button"
                className={`${styles.secondaryBtn} ${styles.tealBtn}`}
                onClick={openExploreMode}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className={styles.btnIconWrap}><TimeIcon time="day" /></span>
                <span>Eksplorasi Bebas</span>
              </motion.button>
              <motion.button
                id="btn-farm-play-again"
                type="button"
                className={styles.primaryBtn}
                onClick={startFreshGame}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className={styles.btnIconWrap}><UiIcon name="again" /></span>
                <span>Main Lagi</span>
              </motion.button>
              <motion.button
                id="btn-farm-home"
                type="button"
                className={styles.secondaryBtn}
                onClick={goToMenu}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className={styles.btnIconWrap}><UiIcon name="menu" /></span>
                <span>Pulang</span>
              </motion.button>
            </div>
          </div>
        </section>
      )}

      {/* LAYAR EKSPLORASI BEBAS */}
      {progress.screen === 'explore' && (
        <section className={styles.screen} aria-label="Eksplorasi bebas Peternakan Zivi">
          <div className={styles.playStage}>
            <div className={styles.guideRow}>
              <div className={styles.timeSwitch} role="group" aria-label="Ganti waktu peternakan">
                {TIME_OF_DAY_ORDER.map((t) => (
                  <button
                    key={t}
                    type="button"
                    data-time-btn={t}
                    className={`${styles.timeBtn} ${timeOfDay === t ? styles.timeBtnActive : ''}`}
                    aria-pressed={timeOfDay === t}
                    aria-label={getTimeLabel(t)}
                    onClick={() => handleTimeChange(t)}
                  >
                    <span className={styles.timeIconBox}><TimeIcon time={t} /></span>
                    <span className={styles.timeBtnText}>{getTimeLabel(t)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.activityZone}>
              <div className={styles.exploreGrid} role="group" aria-label="Hewan peternakan">
                {ANIMAL_ORDER.map((id) => {
                  const animal = ANIMALS[id];
                  const isActive = lastExploreAnimal === id;
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      data-explore-animal={id}
                      className={`${styles.animalCard} ${isActive ? styles.animalCardSelected : ''}`}
                      onClick={(e) => handleExploreTap(id, e)}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <div className={styles.animalArtBox}>
                        <AnimalArt
                          id={id}
                          mood={isActive ? 'happy' : timeOfDay === 'night' ? 'sleep' : 'idle'}
                          bounceKey={bounceKeys[`exp-${id}`] ?? 0}
                        />
                      </div>
                      <span className={styles.cardLabel}>{animal.name}</span>
                      <span className={styles.soundTag}>{animal.soundLabel}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className={styles.introActions}>
              <button type="button" className={styles.primaryBtn} onClick={startFreshGame}>
                <span className={styles.btnIconWrap}><UiIcon name="again" /></span>
                <span>Main Lagi</span>
              </button>
              <button type="button" className={styles.secondaryBtn} onClick={goToMenu}>
                <span className={styles.btnIconWrap}><UiIcon name="menu" /></span>
                <span>Pulang</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Drag Ghosts */}
      {feedDrag.ghost && feedDrag.ghost.moved && (
        <div
          className={styles.dragGhost}
          style={{ left: feedDrag.ghost.x, top: feedDrag.ghost.y }}
          aria-hidden="true"
        >
          <FoodArt id={feedDrag.ghost.id as FoodId} />
        </div>
      )}
      {familyDrag.ghost && familyDrag.ghost.moved && (
        <div
          className={styles.dragGhost}
          style={{ left: familyDrag.ghost.x, top: familyDrag.ghost.y }}
          aria-hidden="true"
        >
          <AnimalArt id={familyDrag.ghost.id as AnimalId} baby mood="happy" />
        </div>
      )}
      {sleepDrag.ghost && sleepDrag.ghost.moved && (
        <div
          className={styles.dragGhost}
          style={{ left: sleepDrag.ghost.x, top: sleepDrag.ghost.y }}
          aria-hidden="true"
        >
          <AnimalArt id={sleepDrag.ghost.id as AnimalId} mood="idle" />
        </div>
      )}

      {/* Banner Transisi */}
      {transition && (
        <div className={styles.transitionOverlay} role="status" aria-live="polite">
          <div className={styles.transitionCard}>
            <div className={styles.transitionIcon}>
              {transition.toActivityId === 'complete' ? (
                <UiIcon name="star" />
              ) : (
                <FarmActivityIcon id={transition.toActivityId} />
              )}
            </div>
            <h2 className={styles.transitionTitle}>{transition.text}</h2>
          </div>
        </div>
      )}

      {/* Partikel Kilau */}
      <div className={styles.fxLayer} aria-hidden="true">
        {sparkles.map((s) => (
          <motion.div
            key={s.id}
            className={styles.sparkle}
            style={{ left: s.x, top: s.y, background: s.color }}
            initial={{ scale: 0.4, opacity: 1, x: 0, y: 0 }}
            animate={{ scale: 1.15, opacity: 0, x: s.dx, y: s.dy }}
            transition={{ duration: 0.62, ease: 'easeOut' }}
          />
        ))}
      </div>
    </main>
  );
};
