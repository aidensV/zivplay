export type ScreenName = 'intro' | 'play' | 'picnic';

export type StepId = 'explore' | 'color' | 'size' | 'count' | 'order';

export type FruitType = 'apple-red' | 'apple-green' | 'banana' | 'orange' | 'strawberry';

export type FruitSize = 'big' | 'small' | '';

export type FruitColor = 'red' | 'green';

export type OrderKind = 'red-apple' | 'green-apple' | 'big-orange' | 'small-orange';

export type ZiviMood = 'idle' | 'wave' | 'guide' | 'happy' | 'thinking' | 'celebrate';

export type BubbleTone = 'guide' | 'success' | 'hint';

export interface FruitItemState {
  id: string;
  type: FruitType;
  ariaLabel: string;
  color?: FruitColor;
  size?: 'big' | 'small';
  sizeClass?: 'size-big' | 'size-small';
  kind?: OrderKind;
  showHand?: boolean;
  collected?: boolean;
}

export interface BasketEntry {
  uid: number;
  type: FruitType;
  size?: FruitSize;
}

export interface GameSnapshot {
  screen: ScreenName;
  stepIndex: number;
  subRound: number;
  colorRedFirst: boolean;
  sizeBigFirst: boolean;
  completedSteps: Partial<Record<StepId, boolean>>;
  explored: Partial<Record<string, boolean>>;
  countPicked: number;
  orderPickedRed: number;
  orderPickedBigOrange: number;
  hintHighlightIds: string[];
  items: FruitItemState[];
  basketItems: BasketEntry[];
  basketVisible: boolean;
  basketBadge: string;
  mood: ZiviMood;
  bubbleText: string;
  bubbleTone: BubbleTone;
  bubbleKey: number;
  showNextButton: boolean;
  nextButtonLabel: string;
}

export interface TransitionState {
  fromStepId: StepId;
  toStepId: StepId | 'picnic';
  text: string;
}
