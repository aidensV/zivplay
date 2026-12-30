import type {
  AnimalDef,
  AnimalId,
  FarmActivityDef,
  FarmActivityId,
  FoodDef,
  FoodId,
  ShelterDef,
  ShelterId
} from './types';

export const ANIMAL_ORDER: readonly AnimalId[] = [
  'cow',
  'chicken',
  'duck',
  'goat',
  'sheep',
  'horse'
];

export const FARM_ACTIVITY_ORDER: readonly FarmActivityId[] = [
  'meet',
  'guess',
  'feed',
  'family',
  'sleep'
];

export const TIME_OF_DAY_ORDER = ['morning', 'day', 'sunset', 'night'] as const;

export const FARM_ACTIVITIES: Record<FarmActivityId, FarmActivityDef> = {
  meet: {
    id: 'meet',
    label: 'Kenalan Hewan',
    shortLabel: 'Kenalan',
    roundCount: 2,
    guidePrompt: 'Sentuh semua hewan untuk mendengar suaranya!'
  },
  guess: {
    id: 'guess',
    label: 'Tebak Suara',
    shortLabel: 'Suara',
    roundCount: 3,
    guidePrompt: 'Siapa yang bersuara? Ketuk hewannya!'
  },
  feed: {
    id: 'feed',
    label: 'Beri Makan',
    shortLabel: 'Makan',
    roundCount: 2,
    guidePrompt: 'Seret atau ketuk makanan ke hewan yang lapar!'
  },
  family: {
    id: 'family',
    label: 'Anak & Induk',
    shortLabel: 'Keluarga',
    roundCount: 2,
    guidePrompt: 'Pertemukan anak hewan dengan induknya!'
  },
  sleep: {
    id: 'sleep',
    label: 'Waktunya Tidur',
    shortLabel: 'Tidur',
    roundCount: 2,
    guidePrompt: 'Antar hewan ke kandangnya untuk tidur!'
  }
};

export const ANIMALS: Record<AnimalId, AnimalDef> = {
  cow: {
    id: 'cow',
    name: 'Sapi',
    babyName: 'Anak Sapi',
    soundLabel: 'MOO!',
    soundPhrase: 'Moo! Ini sapi.',
    meetPhrase: 'Sapi! Suaranya moo!',
    food: 'grass',
    foodName: 'Rumput',
    shelter: 'barn',
    shelterName: 'Kandang Besar',
    accent: '#E88B5D',
    areaLabel: 'Padang rumput'
  },
  chicken: {
    id: 'chicken',
    name: 'Ayam',
    babyName: 'Anak Ayam',
    soundLabel: 'KOKOK!',
    soundPhrase: 'Petok petok! Ini ayam.',
    meetPhrase: 'Ayam! Suaranya petok petok!',
    food: 'corn',
    foodName: 'Jagung',
    shelter: 'coop',
    shelterName: 'Kandang Ayam',
    accent: '#E65340',
    areaLabel: 'Halaman kandang'
  },
  duck: {
    id: 'duck',
    name: 'Bebek',
    babyName: 'Anak Bebek',
    soundLabel: 'KWEK!',
    soundPhrase: 'Kwek kwek! Ini bebek.',
    meetPhrase: 'Bebek! Suaranya kwek kwek!',
    food: 'corn',
    foodName: 'Jagung',
    shelter: 'pond-nest',
    shelterName: 'Sarang Kolam',
    accent: '#F5B82E',
    areaLabel: 'Kolam biru'
  },
  goat: {
    id: 'goat',
    name: 'Kambing',
    babyName: 'Anak Kambing',
    soundLabel: 'MBEEK!',
    soundPhrase: 'Mbeek! Ini kambing.',
    meetPhrase: 'Kambing! Suaranya mbeek!',
    food: 'leaf',
    foodName: 'Daun',
    shelter: 'pen',
    shelterName: 'Kandang Kayu',
    accent: '#45B49F',
    areaLabel: 'Dekat pagar'
  },
  sheep: {
    id: 'sheep',
    name: 'Domba',
    babyName: 'Anak Domba',
    soundLabel: 'BEEE!',
    soundPhrase: 'Beee! Ini domba.',
    meetPhrase: 'Domba! Suaranya beee!',
    food: 'grass',
    foodName: 'Rumput',
    shelter: 'barn',
    shelterName: 'Kandang Besar',
    accent: '#7A9CD6',
    areaLabel: 'Bukit rumput'
  },
  horse: {
    id: 'horse',
    name: 'Kuda',
    babyName: 'Anak Kuda',
    soundLabel: 'HIHI!',
    soundPhrase: 'Hihi! Ini kuda.',
    meetPhrase: 'Kuda! Suaranya hihi!',
    food: 'carrot',
    foodName: 'Wortel',
    shelter: 'barn',
    shelterName: 'Kandang Besar',
    accent: '#C47A42',
    areaLabel: 'Lintasan rumput'
  }
};

export const FOODS: Record<FoodId, FoodDef> = {
  grass: { id: 'grass', name: 'Rumput', short: 'Rumput' },
  corn: { id: 'corn', name: 'Jagung', short: 'Jagung' },
  leaf: { id: 'leaf', name: 'Daun Hijau', short: 'Daun' },
  carrot: { id: 'carrot', name: 'Wortel', short: 'Wortel' }
};

export const FOOD_ORDER: readonly FoodId[] = ['grass', 'corn', 'leaf', 'carrot'];

export const SHELTERS: Record<ShelterId, ShelterDef> = {
  barn: { id: 'barn', name: 'Kandang Besar', short: 'Kandang' },
  coop: { id: 'coop', name: 'Kandang Ayam', short: 'Ayam' },
  pen: { id: 'pen', name: 'Kandang Kayu', short: 'Kayu' },
  'pond-nest': { id: 'pond-nest', name: 'Sarang Kolam', short: 'Kolam' }
};

export const INTRO_FARM_SPEECH = 'Selamat datang di Peternakan Zivi! Ayo ketuk Mulai!';
