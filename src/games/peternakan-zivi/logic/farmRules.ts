import { ANIMALS, FARM_ACTIVITY_ORDER } from './farmData';
import type {
  AnimalId,
  FarmActivityId,
  FarmProgressState,
  FarmSummaryProgress,
  FeedSlot,
  FoodId,
  GuessQuestion,
  ShelterId,
  TimeOfDay
} from './types';

export const TAP_DEBOUNCE_MS = 140;

/* ---------- 1. KENALAN HEWAN (2 putaran × 3 hewan = 6 aksi) ---------- */
export const MEET_ROUNDS: readonly (readonly AnimalId[])[] = [
  ['cow', 'goat', 'sheep'],
  ['chicken', 'duck', 'horse']
];

/* ---------- 2. TEBAK SUARA (3 putaran = 8 soal) ---------- */
export const GUESS_ROUNDS: readonly (readonly GuessQuestion[])[] = [
  [
    { target: 'cow', choices: ['cow', 'duck', 'chicken'] },
    { target: 'duck', choices: ['sheep', 'duck', 'cow'] },
    { target: 'chicken', choices: ['chicken', 'horse', 'goat'] }
  ],
  [
    { target: 'goat', choices: ['cow', 'goat', 'duck'] },
    { target: 'sheep', choices: ['horse', 'chicken', 'sheep'] },
    { target: 'horse', choices: ['goat', 'sheep', 'horse'] }
  ],
  [
    { target: 'duck', choices: ['chicken', 'duck', 'goat', 'cow'] },
    { target: 'cow', choices: ['horse', 'sheep', 'cow', 'duck'] }
  ]
];

/* ---------- 3. BERI MAKAN (2 putaran × 4 sajian = 8 aksi) ---------- */
export const FEED_ROUNDS: readonly (readonly { slotId: string; animalId: AnimalId }[])[] = [
  [
    { slotId: 'f1-cow', animalId: 'cow' },
    { slotId: 'f1-chicken', animalId: 'chicken' },
    { slotId: 'f1-duck', animalId: 'duck' },
    { slotId: 'f1-horse', animalId: 'horse' }
  ],
  [
    { slotId: 'f2-goat', animalId: 'goat' },
    { slotId: 'f2-sheep', animalId: 'sheep' },
    { slotId: 'f2-duck', animalId: 'duck' },
    { slotId: 'f2-cow', animalId: 'cow' }
  ]
];

/* ---------- 4. PERTEMUKAN ANAK & INDUK (2 putaran × 3 pasang = 6 aksi) ---------- */
export const FAMILY_ROUNDS: readonly (readonly AnimalId[])[] = [
  ['cow', 'chicken', 'duck'],
  ['goat', 'sheep', 'horse']
];

/* ---------- 5. ANTAR HEWAN TIDUR (2 putaran × 3 hewan = 6 aksi) ---------- */
export const SLEEP_ROUNDS: readonly (readonly AnimalId[])[] = [
  ['cow', 'horse', 'sheep'],
  ['chicken', 'goat', 'duck']
];

export const TOTAL_MEANINGFUL_ACTIONS =
  MEET_ROUNDS.reduce((sum, r) => sum + r.length, 0) +
  GUESS_ROUNDS.reduce((sum, r) => sum + r.length, 0) +
  FEED_ROUNDS.reduce((sum, r) => sum + r.length, 0) +
  FAMILY_ROUNDS.reduce((sum, r) => sum + r.length, 0) +
  SLEEP_ROUNDS.reduce((sum, r) => sum + r.length, 0);

export function createInitialProgress(now = Date.now()): FarmProgressState {
  return {
    version: 1,
    screen: 'intro',
    activityIndex: 0,
    roundIndex: 0,
    completedActivities: {},
    metAnimals: [],
    guessIndex: 0,
    guessSolved: 0,
    fedSlots: [],
    matchedFamilies: [],
    sleepingAnimals: [],
    completedOnce: false,
    exploreTime: 'morning',
    updatedAt: now
  };
}

export function getTimeOfDayForState(
  screen: FarmProgressState['screen'],
  activityId: FarmActivityId,
  roundIndex: number,
  exploreTime: TimeOfDay
): TimeOfDay {
  if (screen === 'intro') return 'morning';
  if (screen === 'explore') return exploreTime;
  if (screen === 'complete') return 'night';
  switch (activityId) {
    case 'meet':
      return 'morning';
    case 'guess':
      return roundIndex === 0 ? 'morning' : 'day';
    case 'feed':
      return 'day';
    case 'family':
      return 'sunset';
    case 'sleep':
      return roundIndex === 0 ? 'sunset' : 'night';
  }
}

export function getTimeLabel(time: TimeOfDay): string {
  switch (time) {
    case 'morning':
      return 'Pagi';
    case 'day':
      return 'Siang';
    case 'sunset':
      return 'Sore';
    case 'night':
      return 'Malam';
  }
}

export function getCurrentFeedSlots(roundIndex: number, fedSlots: readonly string[]): FeedSlot[] {
  const safeRound = Math.max(0, Math.min(FEED_ROUNDS.length - 1, roundIndex));
  return FEED_ROUNDS[safeRound].map((entry) => ({
    slotId: entry.slotId,
    animalId: entry.animalId,
    food: ANIMALS[entry.animalId].food,
    fed: fedSlots.includes(entry.slotId)
  }));
}

export function isMeetRoundComplete(roundIndex: number, metAnimals: readonly AnimalId[]): boolean {
  const safeRound = Math.max(0, Math.min(MEET_ROUNDS.length - 1, roundIndex));
  return MEET_ROUNDS[safeRound].every((id) => metAnimals.includes(id));
}

export function isFeedRoundComplete(roundIndex: number, fedSlots: readonly string[]): boolean {
  const safeRound = Math.max(0, Math.min(FEED_ROUNDS.length - 1, roundIndex));
  return FEED_ROUNDS[safeRound].every((entry) => fedSlots.includes(entry.slotId));
}

export function isFamilyRoundComplete(roundIndex: number, matchedFamilies: readonly AnimalId[]): boolean {
  const safeRound = Math.max(0, Math.min(FAMILY_ROUNDS.length - 1, roundIndex));
  return FAMILY_ROUNDS[safeRound].every((id) => matchedFamilies.includes(id));
}

export function isSleepRoundComplete(roundIndex: number, sleepingAnimals: readonly AnimalId[]): boolean {
  const safeRound = Math.max(0, Math.min(SLEEP_ROUNDS.length - 1, roundIndex));
  return SLEEP_ROUNDS[safeRound].every((id) => sleepingAnimals.includes(id));
}

export function getGuessQuestion(roundIndex: number, guessIndex: number): GuessQuestion {
  const safeRound = Math.max(0, Math.min(GUESS_ROUNDS.length - 1, roundIndex));
  const round = GUESS_ROUNDS[safeRound];
  const safeIdx = Math.max(0, Math.min(round.length - 1, guessIndex));
  return round[safeIdx];
}

export const TOTAL_GUESS_QUESTIONS = GUESS_ROUNDS.reduce((sum, r) => sum + r.length, 0);

export function getGuessSolvedCountForPosition(roundIndex: number, guessIndex: number): number {
  const safeRound = Math.max(0, Math.min(GUESS_ROUNDS.length - 1, roundIndex));
  let before = 0;
  for (let r = 0; r < safeRound; r += 1) {
    before += GUESS_ROUNDS[r].length;
  }
  const safeIdx = Math.max(0, Math.min(GUESS_ROUNDS[safeRound].length - 1, guessIndex));
  return before + safeIdx;
}

export function advanceAfterGuessCorrect(
  progress: FarmProgressState,
  now = Date.now()
): {
  next: FarmProgressState;
  changedRound: boolean;
  changedActivity: boolean;
} {
  const safeRound = Math.max(0, Math.min(GUESS_ROUNDS.length - 1, progress.roundIndex));
  const round = GUESS_ROUNDS[safeRound];
  const safeIdx = Math.max(0, Math.min(round.length - 1, progress.guessIndex));
  const solvedAtLeast = getGuessSolvedCountForPosition(safeRound, safeIdx) + 1;
  const nextSolved = Math.min(TOTAL_GUESS_QUESTIONS, Math.max(progress.guessSolved, solvedAtLeast));

  if (safeIdx + 1 < round.length) {
    return {
      next: {
        ...progress,
        roundIndex: safeRound,
        guessIndex: safeIdx + 1,
        guessSolved: nextSolved,
        updatedAt: now
      },
      changedRound: false,
      changedActivity: false
    };
  }

  const advanced = advanceAfterRoundComplete(
    {
      ...progress,
      roundIndex: safeRound,
      guessIndex: safeIdx,
      guessSolved: nextSolved
    },
    'guess',
    now
  );
  return {
    next: advanced.next,
    changedRound: !advanced.changedActivity && !advanced.finishedAll,
    changedActivity: advanced.changedActivity
  };
}

export function evaluateGuessTap(
  question: GuessQuestion,
  chosen: AnimalId,
  options?: { visualMode?: boolean }
): { correct: boolean; message: string; speech: string } {
  const picked = ANIMALS[chosen];
  const target = ANIMALS[question.target];
  if (chosen === question.target) {
    return {
      correct: true,
      message: `Hebat! Itu ${target.name}!`,
      speech: options?.visualMode
        ? `Hebat! Itu ${target.name}!`
        : `Hebat! Itu suara ${target.name}. ${target.soundPhrase}`
    };
  }
  if (options?.visualMode) {
    return {
      correct: false,
      message: `Itu ${picked.name}. Cocokkan dengan gambar contoh, ya!`,
      speech: `Itu ${picked.name}. Ayo cocokkan dengan gambar contohnya!`
    };
  }
  return {
    correct: false,
    message: `Itu ${picked.name}. Dengarkan lagi, ya!`,
    speech: `Itu ${picked.name}. Ayo dengarkan lagi suaranya!`
  };
}

export function evaluateFeedMatch(
  foodId: FoodId,
  slot: FeedSlot
): { correct: boolean; message: string; speech: string } {
  const animal = ANIMALS[slot.animalId];
  if (slot.fed) {
    return {
      correct: false,
      message: `${animal.name} sudah kenyang!`,
      speech: `${animal.name} sudah kenyang. Beri makan yang lain, ya!`
    };
  }
  if (foodId === slot.food) {
    return {
      correct: true,
      message: `Yum! ${animal.name} suka ${animal.foodName}!`,
      speech: `Yummy! ${animal.name} senang makan ${animal.foodName.toLowerCase()}!`
    };
  }
  return {
    correct: false,
    message: `${animal.name} suka ${animal.foodName}!`,
    speech: `${animal.name} maunya ${animal.foodName.toLowerCase()}, ya!`
  };
}

export function evaluateFamilyMatch(
  babyId: AnimalId,
  parentId: AnimalId
): { correct: boolean; message: string; speech: string } {
  const baby = ANIMALS[babyId];
  const parent = ANIMALS[parentId];
  if (babyId === parentId) {
    return {
      correct: true,
      message: `Yeay! ${baby.babyName} bertemu induk!`,
      speech: `Yeay! ${baby.babyName} sudah bertemu induk ${parent.name}!`
    };
  }
  return {
    correct: false,
    message: `Cari induk ${baby.name}, ya!`,
    speech: `Itu induk ${parent.name}. Ayo cari induk ${baby.name}!`
  };
}

export function evaluateSleepMatch(
  animalId: AnimalId,
  shelterId: ShelterId
): { correct: boolean; message: string; speech: string } {
  const animal = ANIMALS[animalId];
  if (animal.shelter === shelterId) {
    return {
      correct: true,
      message: `Selamat tidur, ${animal.name}!`,
      speech: `Selamat tidur, ${animal.name}! Mimpi indah di ${animal.shelterName.toLowerCase()}.`
    };
  }
  return {
    correct: false,
    message: `${animal.name} tidur di ${animal.shelterName}!`,
    speech: `Bukan di situ. Antar ${animal.name} ke ${animal.shelterName.toLowerCase()}, ya!`
  };
}

/** Daftar kandang unik yang tampil pada putaran tidur tertentu */
export function getSheltersForSleepRound(roundIndex: number): ShelterId[] {
  const safeRound = Math.max(0, Math.min(SLEEP_ROUNDS.length - 1, roundIndex));
  const seen = new Set<ShelterId>();
  const list: ShelterId[] = [];
  for (const animalId of SLEEP_ROUNDS[safeRound]) {
    const sh = ANIMALS[animalId].shelter;
    if (!seen.has(sh)) {
      seen.add(sh);
      list.push(sh);
    }
  }
  // Putaran 1 hanya menggunakan kandang besar; tampilkan kandang ayam sebagai pembanding visual lembut
  if (list.length === 1) {
    list.push('pond-nest');
  }
  return list;
}

/** Urutan induk yang diacak secara deterministik agar anak tidak selalu mengetuk sisi yang sama */
export function getParentOrderForFamilyRound(roundIndex: number): AnimalId[] {
  const safeRound = Math.max(0, Math.min(FAMILY_ROUNDS.length - 1, roundIndex));
  const list = [...FAMILY_ROUNDS[safeRound]];
  if (list.length === 3) {
    return safeRound % 2 === 0 ? [list[1], list[2], list[0]] : [list[2], list[0], list[1]];
  }
  return list.reverse();
}

export function summarizeProgress(progress: FarmProgressState): FarmSummaryProgress {
  const completedCount = FARM_ACTIVITY_ORDER.filter((id) => Boolean(progress.completedActivities[id])).length;
  const actionCountDone = Math.min(
    TOTAL_MEANINGFUL_ACTIONS,
    progress.metAnimals.length +
      progress.guessSolved +
      progress.fedSlots.length +
      progress.matchedFamilies.length +
      progress.sleepingAnimals.length
  );
  const hasInProgress =
    !progress.completedOnce &&
    (progress.screen === 'play' || actionCountDone > 0 || completedCount > 0);
  return {
    completedCount,
    totalActivities: FARM_ACTIVITY_ORDER.length,
    hasInProgress,
    completedOnce: progress.completedOnce,
    actionCountDone,
    totalActions: TOTAL_MEANINGFUL_ACTIONS
  };
}

export function advanceAfterRoundComplete(
  progress: FarmProgressState,
  activityId: FarmActivityId,
  now = Date.now()
): {
  next: FarmProgressState;
  changedActivity: boolean;
  finishedAll: boolean;
} {
  const roundCounts: Record<FarmActivityId, number> = {
    meet: MEET_ROUNDS.length,
    guess: GUESS_ROUNDS.length,
    feed: FEED_ROUNDS.length,
    family: FAMILY_ROUNDS.length,
    sleep: SLEEP_ROUNDS.length
  };

  if (progress.roundIndex + 1 < roundCounts[activityId]) {
    return {
      next: {
        ...progress,
        roundIndex: progress.roundIndex + 1,
        guessIndex: 0,
        updatedAt: now
      },
      changedActivity: false,
      finishedAll: false
    };
  }

  const nextCompleted = { ...progress.completedActivities, [activityId]: true };
  const idx = FARM_ACTIVITY_ORDER.indexOf(activityId);
  if (idx >= 0 && idx + 1 < FARM_ACTIVITY_ORDER.length) {
    return {
      next: {
        ...progress,
        activityIndex: idx + 1,
        roundIndex: 0,
        guessIndex: 0,
        completedActivities: nextCompleted,
        updatedAt: now
      },
      changedActivity: true,
      finishedAll: false
    };
  }

  return {
    next: {
      ...progress,
      screen: 'complete',
      completedActivities: nextCompleted,
      completedOnce: true,
      updatedAt: now
    },
    changedActivity: false,
    finishedAll: true
  };
}

export function canAcceptFarmTap(params: {
  busy: boolean;
  now: number;
  lastTapAt: number;
}): boolean {
  if (params.busy) return false;
  return params.now - params.lastTapAt >= TAP_DEBOUNCE_MS;
}

export function addUnique<T>(list: readonly T[], item: T): T[] {
  return list.includes(item) ? [...list] : [...list, item];
}
