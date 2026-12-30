export type AnimalId = 'cow' | 'chicken' | 'duck' | 'goat' | 'sheep' | 'horse';

export type FoodId = 'grass' | 'corn' | 'leaf' | 'carrot';

export type ShelterId = 'barn' | 'coop' | 'pen' | 'pond-nest';

export type FarmActivityId = 'meet' | 'guess' | 'feed' | 'family' | 'sleep';

export type FarmScreen = 'intro' | 'play' | 'complete' | 'explore';

export type TimeOfDay = 'morning' | 'day' | 'sunset' | 'night';

export type AnimalMood = 'idle' | 'happy' | 'eat' | 'sleep' | 'guide';

export type FarmBubbleTone = 'guide' | 'success' | 'hint';

export interface AnimalDef {
  id: AnimalId;
  name: string;
  babyName: string;
  soundLabel: string;
  soundPhrase: string;
  meetPhrase: string;
  food: FoodId;
  foodName: string;
  shelter: ShelterId;
  shelterName: string;
  accent: string;
  areaLabel: string;
}

export interface FoodDef {
  id: FoodId;
  name: string;
  short: string;
}

export interface ShelterDef {
  id: ShelterId;
  name: string;
  short: string;
}

export interface GuessQuestion {
  target: AnimalId;
  choices: AnimalId[];
}

export interface FeedSlot {
  slotId: string;
  animalId: AnimalId;
  food: FoodId;
  fed: boolean;
}

export interface FarmActivityDef {
  id: FarmActivityId;
  label: string;
  shortLabel: string;
  roundCount: number;
  guidePrompt: string;
}

export interface FarmProgressState {
  version: 1;
  screen: FarmScreen;
  activityIndex: number;
  roundIndex: number;
  completedActivities: Partial<Record<FarmActivityId, boolean>>;
  metAnimals: AnimalId[];
  guessIndex: number;
  guessSolved: number;
  fedSlots: string[];
  matchedFamilies: AnimalId[];
  sleepingAnimals: AnimalId[];
  completedOnce: boolean;
  exploreTime: TimeOfDay;
  updatedAt: number;
}

export interface FarmSummaryProgress {
  completedCount: number;
  totalActivities: number;
  hasInProgress: boolean;
  completedOnce: boolean;
  actionCountDone: number;
  totalActions: number;
}

export interface FarmTransitionState {
  fromActivityId: FarmActivityId;
  toActivityId: FarmActivityId | 'complete';
  text: string;
}
