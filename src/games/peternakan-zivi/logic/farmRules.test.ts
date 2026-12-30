import { describe, expect, it } from 'vitest';
import { ANIMAL_ORDER, ANIMALS, FARM_ACTIVITY_ORDER } from './farmData';
import {
  FAMILY_ROUNDS,
  FEED_ROUNDS,
  GUESS_ROUNDS,
  MEET_ROUNDS,
  SLEEP_ROUNDS,
  TOTAL_MEANINGFUL_ACTIONS,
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
  getGuessSolvedCountForPosition,
  getParentOrderForFamilyRound,
  getSheltersForSleepRound,
  getTimeOfDayForState,
  summarizeProgress
} from './farmRules';
import {
  FARM_STORAGE_KEY,
  clearFarmProgress,
  loadFarmProgress,
  parseFarmProgress,
  saveFarmProgress
} from './farmStorage';

function createMockStorage(throwOn?: 'get' | 'set' | 'remove'): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      if (throwOn === 'get') throw new Error('storage blocked');
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      if (throwOn === 'remove') throw new Error('storage blocked');
      map.delete(key);
    },
    setItem(key: string, value: string) {
      if (throwOn === 'set') throw new Error('quota exceeded');
      map.set(key, value);
    }
  };
}

describe('Peternakan Zivi rules', () => {
  it('provides at least 30 meaningful actions across 5 multi-round activities', () => {
    expect(FARM_ACTIVITY_ORDER).toHaveLength(5);
    expect(TOTAL_MEANINGFUL_ACTIONS).toBeGreaterThanOrEqual(30);
    expect(MEET_ROUNDS.length).toBeGreaterThanOrEqual(2);
    expect(GUESS_ROUNDS.length).toBeGreaterThanOrEqual(2);
    expect(FEED_ROUNDS.length).toBeGreaterThanOrEqual(2);
    expect(FAMILY_ROUNDS.length).toBeGreaterThanOrEqual(2);
    expect(SLEEP_ROUNDS.length).toBeGreaterThanOrEqual(2);
  });

  it('covers all 6 animals in meet, guess, family, and sleep activities', () => {
    const meetSet = new Set(MEET_ROUNDS.flat());
    const guessSet = new Set(GUESS_ROUNDS.flat().map((q) => q.target));
    const feedSet = new Set(FEED_ROUNDS.flat().map((s) => s.animalId));
    const familySet = new Set(FAMILY_ROUNDS.flat());
    const sleepSet = new Set(SLEEP_ROUNDS.flat());

    for (const id of ANIMAL_ORDER) {
      expect(meetSet.has(id)).toBe(true);
      expect(guessSet.has(id)).toBe(true);
      expect(feedSet.has(id)).toBe(true);
      expect(familySet.has(id)).toBe(true);
      expect(sleepSet.has(id)).toBe(true);
    }
  });

  it('progresses sky time gently from morning to night across activities', () => {
    expect(getTimeOfDayForState('play', 'meet', 0, 'morning')).toBe('morning');
    expect(getTimeOfDayForState('play', 'guess', 1, 'morning')).toBe('day');
    expect(getTimeOfDayForState('play', 'feed', 0, 'morning')).toBe('day');
    expect(getTimeOfDayForState('play', 'family', 0, 'morning')).toBe('sunset');
    expect(getTimeOfDayForState('play', 'sleep', 1, 'morning')).toBe('night');
    expect(getTimeOfDayForState('complete', 'sleep', 1, 'morning')).toBe('night');
    expect(getTimeOfDayForState('explore', 'meet', 0, 'sunset')).toBe('sunset');
  });

  it('evaluates guess, feed, family, and sleep interactions with gentle non-punitive feedback', () => {
    const q = GUESS_ROUNDS[0][0];
    expect(evaluateGuessTap(q, q.target).correct).toBe(true);
    const wrongGuess = evaluateGuessTap(q, 'duck');
    expect(wrongGuess.correct).toBe(false);
    expect(wrongGuess.message).toContain(ANIMALS.duck.name);
    expect(wrongGuess.message).toContain('Dengarkan');

    const visualWrong = evaluateGuessTap(q, 'duck', { visualMode: true });
    expect(visualWrong.correct).toBe(false);
    expect(visualWrong.message).toContain(ANIMALS.duck.name);
    expect(visualWrong.message).toContain('gambar contoh');
    expect(visualWrong.message).not.toContain('Dengarkan');

    const slots = getCurrentFeedSlots(0, []);
    const cowSlot = slots.find((s) => s.animalId === 'cow')!;
    expect(evaluateFeedMatch('grass', cowSlot).correct).toBe(true);
    expect(evaluateFeedMatch('carrot', cowSlot).correct).toBe(false);
    expect(evaluateFeedMatch('grass', { ...cowSlot, fed: true }).correct).toBe(false);

    expect(evaluateFamilyMatch('duck', 'duck').correct).toBe(true);
    expect(evaluateFamilyMatch('duck', 'cow').correct).toBe(false);

    expect(evaluateSleepMatch('duck', 'pond-nest').correct).toBe(true);
    expect(evaluateSleepMatch('duck', 'barn').correct).toBe(false);
  });

  it('shuffles parent positions relative to babies and exposes distinct shelters', () => {
    const r0Babies = FAMILY_ROUNDS[0];
    const r0Parents = getParentOrderForFamilyRound(0);
    expect(r0Parents).toHaveLength(r0Babies.length);
    expect(r0Parents[0]).not.toBe(r0Babies[0]);

    const r1Shelters = getSheltersForSleepRound(1);
    expect(r1Shelters).toContain('coop');
    expect(r1Shelters).toContain('pen');
    expect(r1Shelters).toContain('pond-nest');
  });

  it('advances across rounds, activities, and completion cleanly', () => {
    let state = createInitialProgress(100);
    state = { ...state, screen: 'play', activityIndex: 0, roundIndex: 0 };

    const r1 = advanceAfterRoundComplete(state, 'meet', 200);
    expect(r1.changedActivity).toBe(false);
    expect(r1.finishedAll).toBe(false);
    expect(r1.next.roundIndex).toBe(1);

    const r2 = advanceAfterRoundComplete(r1.next, 'meet', 300);
    expect(r2.changedActivity).toBe(true);
    expect(r2.next.activityIndex).toBe(1);
    expect(r2.next.completedActivities.meet).toBe(true);

    const last = advanceAfterRoundComplete(
      { ...r2.next, activityIndex: 4, roundIndex: SLEEP_ROUNDS.length - 1 },
      'sleep',
      400
    );
    expect(last.finishedAll).toBe(true);
    expect(last.next.screen).toBe('complete');
    expect(last.next.completedOnce).toBe(true);
  });

  it('prevents double taps and deduplicates unique lists', () => {
    expect(canAcceptFarmTap({ busy: false, now: 1000, lastTapAt: 0 })).toBe(true);
    expect(canAcceptFarmTap({ busy: false, now: 1050, lastTapAt: 1000 })).toBe(false);
    expect(canAcceptFarmTap({ busy: true, now: 2000, lastTapAt: 1000 })).toBe(false);
    expect(addUnique(['cow'], 'cow')).toEqual(['cow']);
    expect(addUnique(['cow'], 'duck')).toEqual(['cow', 'duck']);
  });

  it('advances guess position atomically without repeating or double counting', () => {
    expect(getGuessSolvedCountForPosition(0, 0)).toBe(0);
    expect(getGuessSolvedCountForPosition(0, 2)).toBe(2);
    expect(getGuessSolvedCountForPosition(1, 0)).toBe(3);
    expect(getGuessSolvedCountForPosition(2, 1)).toBe(7);

    const start = {
      ...createInitialProgress(100),
      screen: 'play' as const,
      activityIndex: 1,
      roundIndex: 0,
      guessIndex: 0,
      guessSolved: 0,
      completedActivities: { meet: true }
    };

    const q1 = advanceAfterGuessCorrect(start, 110);
    expect(q1.changedRound).toBe(false);
    expect(q1.changedActivity).toBe(false);
    expect(q1.next.roundIndex).toBe(0);
    expect(q1.next.guessIndex).toBe(1);
    expect(q1.next.guessSolved).toBe(1);

    const endRound0 = advanceAfterGuessCorrect(
      { ...start, roundIndex: 0, guessIndex: GUESS_ROUNDS[0].length - 1, guessSolved: 2 },
      120
    );
    expect(endRound0.changedRound).toBe(true);
    expect(endRound0.changedActivity).toBe(false);
    expect(endRound0.next.roundIndex).toBe(1);
    expect(endRound0.next.guessIndex).toBe(0);
    expect(endRound0.next.guessSolved).toBe(3);

    // Jika guessSolved sudah tercatat, menjawab indeks yang sama tidak menghitung ganda
    const noDoubleCount = advanceAfterGuessCorrect(
      { ...start, roundIndex: 0, guessIndex: GUESS_ROUNDS[0].length - 1, guessSolved: 3 },
      130
    );
    expect(noDoubleCount.next.guessSolved).toBe(3);
    expect(noDoubleCount.next.roundIndex).toBe(1);
    expect(noDoubleCount.next.guessIndex).toBe(0);

    // Soal terakhir tebak suara langsung menyimpan tujuan ke Beri Makan
    const lastRoundIdx = GUESS_ROUNDS.length - 1;
    const lastGuessIdx = GUESS_ROUNDS[lastRoundIdx].length - 1;
    const finishGuess = advanceAfterGuessCorrect(
      { ...start, roundIndex: lastRoundIdx, guessIndex: lastGuessIdx, guessSolved: 7 },
      140
    );
    expect(finishGuess.changedActivity).toBe(true);
    expect(finishGuess.next.activityIndex).toBe(2);
    expect(finishGuess.next.roundIndex).toBe(0);
    expect(finishGuess.next.guessIndex).toBe(0);
    expect(finishGuess.next.guessSolved).toBe(8);
    expect(finishGuess.next.completedActivities.guess).toBe(true);
  });
});

describe('Peternakan Zivi storage safety', () => {
  it('saves, loads, summarizes, and clears valid progress safely', () => {
    const storage = createMockStorage();
    const state = {
      ...createInitialProgress(10),
      screen: 'play' as const,
      activityIndex: 2,
      roundIndex: 1,
      completedActivities: { meet: true, guess: true },
      metAnimals: ['cow', 'goat', 'sheep', 'chicken', 'duck', 'horse'] as const,
      guessSolved: 8,
      fedSlots: ['f1-cow', 'f1-chicken']
    };
    expect(saveFarmProgress({ ...state, metAnimals: [...state.metAnimals] }, storage)).toBe(true);

    const loaded = loadFarmProgress(storage);
    expect(loaded).not.toBeNull();
    expect(loaded?.activityIndex).toBe(2);
    expect(loaded?.fedSlots).toEqual(['f1-cow', 'f1-chicken']);

    const summary = summarizeProgress(loaded!);
    expect(summary.completedCount).toBe(2);
    expect(summary.hasInProgress).toBe(true);
    expect(summary.actionCountDone).toBe(16);

    expect(clearFarmProgress(storage)).toBe(true);
    expect(loadFarmProgress(storage)).toBeNull();
  });

  it('handles corrupt JSON, wrong version, and blocked storage without throwing', () => {
    expect(parseFarmProgress('not-json')).toBeNull();
    expect(parseFarmProgress(JSON.stringify({ version: 999 }))).toBeNull();

    const sanitized = parseFarmProgress(
      JSON.stringify({
        version: 1,
        screen: 'invalid-screen',
        activityIndex: 99,
        roundIndex: -4,
        metAnimals: ['cow', 'cow', 'dragon'],
        fedSlots: ['f1-cow', 'unknown-slot'],
        completedActivities: { meet: true, bogus: true },
        exploreTime: 'midnight'
      })
    );
    expect(sanitized).not.toBeNull();
    expect(sanitized?.screen).toBe('intro');
    expect(sanitized?.activityIndex).toBe(4);
    expect(sanitized?.roundIndex).toBe(0);
    expect(sanitized?.metAnimals).toEqual(['cow']);
    expect(sanitized?.fedSlots).toEqual(['f1-cow']);
    expect(sanitized?.completedActivities).toEqual({ meet: true });
    expect(sanitized?.exploreTime).toBe('morning');

    const getFail = createMockStorage('get');
    const setFail = createMockStorage('set');
    const remFail = createMockStorage('remove');
    expect(loadFarmProgress(getFail)).toBeNull();
    expect(saveFarmProgress(createInitialProgress(), setFail)).toBe(false);
    expect(clearFarmProgress(remFail)).toBe(false);
    expect(FARM_STORAGE_KEY).toContain('peternakan-zivi');
  });
});
