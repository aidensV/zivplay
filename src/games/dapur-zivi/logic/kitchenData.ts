/* ZivPlay — Dapur Zivi: data 12 resep, bahan, hiasan, dan metadata tahap */
import type {
  CookApparatus,
  IngredientId,
  RecipeDef,
  RecipeId,
  SauceColorId,
  StageMode,
  ToppingId
} from './types';

export const STAGES_PER_RECIPE = 5;

export const STAGE_ORDER: StageMode[] = ['pick', 'prep', 'mix', 'cook', 'decorate'];

export const STAGE_META: Record<
  StageMode,
  { shortLabel: string; voice: string; color: string; badge: string }
> = {
  pick: {
    shortLabel: 'Ambil',
    voice: 'Ayo ambil bahan yang berkilau!',
    color: '#FF9852',
    badge: '#FFF1DE'
  },
  prep: {
    shortLabel: 'Potong',
    voice: 'Ketuk atau geser di talenan untuk memotong!',
    color: '#F2B83B',
    badge: '#FFF8DE'
  },
  mix: {
    shortLabel: 'Aduk',
    voice: 'Putar atau ketuk sendok untuk mengaduk!',
    color: '#45B8A1',
    badge: '#E4FAF4'
  },
  cook: {
    shortLabel: 'Masak',
    voice: 'Ikuti tombol berkilau untuk memasak!',
    color: '#E85A4B',
    badge: '#FFEAE7'
  },
  decorate: {
    shortLabel: 'Hias',
    voice: 'Pilih hiasan lalu ketuk piring sesukamu!',
    color: '#D462B3',
    badge: '#FDECF8'
  }
};

export const APPARATUS_LABELS: Record<CookApparatus, { title: string; voice: string }> = {
  pan: { title: 'Wajan', voice: 'Panaskan wajan lalu balik supaya matang!' },
  pot: { title: 'Panci', voice: 'Masak di panci sampai gelembungnya wangi!' },
  oven: { title: 'Oven', voice: 'Panggang di oven sampai keemasan!' },
  freezer: { title: 'Pembuat Es', voice: 'Dinginkan pelan supaya segar dan lembut!' },
  grill: { title: 'Meja Saji', voice: 'Susun rapi supaya enak dinikmati!' }
};

export const SAUCE_COLORS: Record<SauceColorId, { fill: string; highlight: string; label: string }> = {
  honey: { fill: '#F3B43A', highlight: '#FFE082', label: 'Madu' },
  strawberry: { fill: '#EC5E7C', highlight: '#FFA4B7', label: 'Stroberi' },
  chocolate: { fill: '#7B462B', highlight: '#B57652', label: 'Cokelat' },
  tomato: { fill: '#DF4E3C', highlight: '#FF8E7C', label: 'Tomat' },
  butter: { fill: '#F7D25E', highlight: '#FFF1A8', label: 'Mentega' },
  cream: { fill: '#FFF7E8', highlight: '#FFFFFF', label: 'Krim' },
  matcha: { fill: '#78BF6A', highlight: '#B6E6A9', label: 'Matcha' },
  berry: { fill: '#8860C8', highlight: '#C4A6F2', label: 'Beri' }
};

export const INGREDIENT_LABELS: Record<IngredientId, string> = {
  apple: 'Apel',
  banana: 'Pisang',
  strawberry: 'Stroberi',
  orange: 'Jeruk',
  grape: 'Anggur',
  watermelon: 'Semangka',
  blueberry: 'Bluberi',
  kiwi: 'Kiwi',
  carrot: 'Wortel',
  tomato: 'Tomat',
  broccoli: 'Brokoli',
  corn: 'Jagung',
  bread: 'Roti',
  cheese: 'Keju',
  egg: 'Telur',
  rice: 'Nasi',
  noodle: 'Mie',
  dough: 'Adonan',
  milk: 'Susu',
  butter: 'Mentega',
  honey: 'Madu',
  chocolate: 'Cokelat',
  cream: 'Krim',
  mushroom: 'Jamur'
};

export const INGREDIENT_ORDER: IngredientId[] = Object.keys(INGREDIENT_LABELS) as IngredientId[];

export const TOPPING_LABELS: Record<ToppingId, string> = {
  'top-strawberry': 'Stroberi',
  'top-blueberry': 'Bluberi',
  'top-kiwi': 'Kiwi',
  'top-orange': 'Jeruk',
  'top-cherry': 'Ceri',
  'top-mint': 'Mint',
  'top-star': 'Bintang',
  'top-sprinkle': 'Taburan',
  'top-heart': 'Hati',
  'top-cheese': 'Keju',
  'top-carrot-flower': 'Wortel Bunga',
  'top-egg-smile': 'Telur Senyum',
  'top-corn': 'Jagung',
  'top-mushroom': 'Jamur',
  'top-cream': 'Krim',
  'top-choco-chip': 'Choco Chip',
  'top-honey-drop': 'Tetes Madu',
  'top-wafer': 'Wafer',
  'top-nori-smile': 'Wajah Zivi',
  'top-tomato-slice': 'Iris Tomat'
};

export const TOPPING_ORDER: ToppingId[] = Object.keys(TOPPING_LABELS) as ToppingId[];

export const RECIPES: RecipeDef[] = [
  {
    id: 'sate-buah',
    order: 1,
    name: 'Sate Buah Pelangi',
    shortName: 'Sate Buah',
    wallTop: '#FFE9D1',
    wallBottom: '#FFF6E8',
    tileColor: '#FDE0C2',
    accent: '#F06A52',
    accentDark: '#BC432D',
    badgeColor: '#FFE4DC',
    plateColor: '#FFFDF8',
    plateRim: '#F2A38C',
    bowlColor: '#F69D62',
    mixColorStart: '#FFE08A',
    mixColorEnd: '#F8B84A',
    dishColorRaw: '#F8D488',
    dishColorCooked: '#F5B542',
    sauceColor: 'honey',
    apparatus: 'grill',
    ingredients: ['strawberry', 'orange', 'banana', 'kiwi', 'blueberry', 'honey'],
    toppings: ['top-strawberry', 'top-kiwi', 'top-orange', 'top-blueberry', 'top-mint', 'top-star', 'top-honey-drop', 'top-sprinkle'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Ayo buat Sate Buah Pelangi!',
    kind: 'skewer',
    isSweet: true
  },
  {
    id: 'salad-kebun',
    order: 2,
    name: 'Salad Kebun Segar',
    shortName: 'Salad Kebun',
    wallTop: '#DFF5D8',
    wallBottom: '#F5FCEB',
    tileColor: '#CBEEC2',
    accent: '#59B056',
    accentDark: '#367A34',
    badgeColor: '#E1F7DB',
    plateColor: '#FFFDF8',
    plateRim: '#90CE7C',
    bowlColor: '#76C16C',
    mixColorStart: '#D8F2A9',
    mixColorEnd: '#9FD96B',
    dishColorRaw: '#A8DC78',
    dishColorCooked: '#7FC25B',
    sauceColor: 'honey',
    apparatus: 'grill',
    ingredients: ['apple', 'tomato', 'carrot', 'corn', 'broccoli', 'orange'],
    toppings: ['top-tomato-slice', 'top-carrot-flower', 'top-corn', 'top-orange', 'top-mint', 'top-cheese', 'top-egg-smile', 'top-star'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Ayo siapkan Salad Kebun Segar!',
    kind: 'salad',
    isSweet: false
  },
  {
    id: 'roti-lapis',
    order: 3,
    name: 'Roti Lapis Ceria',
    shortName: 'Roti Lapis',
    wallTop: '#FFF0C7',
    wallBottom: '#FFFBF0',
    tileColor: '#FDE4A5',
    accent: '#E89D32',
    accentDark: '#AF6D16',
    badgeColor: '#FFF1CE',
    plateColor: '#FFFDF8',
    plateRim: '#EBC26D',
    bowlColor: '#F2B84C',
    mixColorStart: '#FFF1BE',
    mixColorEnd: '#F8D464',
    dishColorRaw: '#F6DFAD',
    dishColorCooked: '#E4AA57',
    sauceColor: 'butter',
    apparatus: 'pan',
    ingredients: ['bread', 'cheese', 'egg', 'tomato', 'butter', 'corn'],
    toppings: ['top-cheese', 'top-tomato-slice', 'top-egg-smile', 'top-carrot-flower', 'top-corn', 'top-nori-smile', 'top-mint', 'top-heart'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Ayo bikin Roti Lapis Ceria!',
    kind: 'sandwich',
    isSweet: false
  },
  {
    id: 'nasi-goreng',
    order: 4,
    name: 'Nasi Goreng Mini',
    shortName: 'Nasi Goreng',
    wallTop: '#FFE4C9',
    wallBottom: '#FFF6EB',
    tileColor: '#F8D3AF',
    accent: '#D96B38',
    accentDark: '#A1451C',
    badgeColor: '#FDE4D3',
    plateColor: '#FFFDF8',
    plateRim: '#E59C68',
    bowlColor: '#E38452',
    mixColorStart: '#FFF2DC',
    mixColorEnd: '#E8B26E',
    dishColorRaw: '#F7E7C8',
    dishColorCooked: '#E19D4E',
    sauceColor: 'tomato',
    apparatus: 'pan',
    ingredients: ['rice', 'egg', 'carrot', 'corn', 'tomato', 'butter'],
    toppings: ['top-egg-smile', 'top-carrot-flower', 'top-corn', 'top-tomato-slice', 'top-nori-smile', 'top-mushroom', 'top-mint', 'top-star'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Ayo masak Nasi Goreng Mini!',
    kind: 'rice',
    isSweet: false
  },
  {
    id: 'sup-sayur',
    order: 5,
    name: 'Sup Sayur Hangat',
    shortName: 'Sup Sayur',
    wallTop: '#D6F2EE',
    wallBottom: '#F1FCF9',
    tileColor: '#BBE8E1',
    accent: '#2B9D8F',
    accentDark: '#1A6E64',
    badgeColor: '#D6F6F1',
    plateColor: '#FFFDF8',
    plateRim: '#6BC2B6',
    bowlColor: '#3BA89A',
    mixColorStart: '#FFEBB5',
    mixColorEnd: '#F2BC61',
    dishColorRaw: '#F8DF9C',
    dishColorCooked: '#E8AA4B',
    sauceColor: 'butter',
    apparatus: 'pot',
    ingredients: ['carrot', 'broccoli', 'corn', 'tomato', 'mushroom', 'butter'],
    toppings: ['top-carrot-flower', 'top-corn', 'top-mushroom', 'top-tomato-slice', 'top-mint', 'top-egg-smile', 'top-cheese', 'top-heart'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Ayo masak Sup Sayur Hangat!',
    kind: 'soup',
    isSweet: false
  },
  {
    id: 'pizza-bintang',
    order: 6,
    name: 'Pizza Bintang',
    shortName: 'Pizza',
    wallTop: '#FFE1D8',
    wallBottom: '#FFF5F0',
    tileColor: '#FACAC0',
    accent: '#DF4E3C',
    accentDark: '#A62D20',
    badgeColor: '#FFE0DB',
    plateColor: '#FFF9ED',
    plateRim: '#E07D62',
    bowlColor: '#E86C52',
    mixColorStart: '#FBF0D6',
    mixColorEnd: '#EC6852',
    dishColorRaw: '#F2D7A0',
    dishColorCooked: '#DE9D4B',
    sauceColor: 'tomato',
    apparatus: 'oven',
    ingredients: ['dough', 'tomato', 'cheese', 'mushroom', 'corn', 'broccoli'],
    toppings: ['top-tomato-slice', 'top-cheese', 'top-mushroom', 'top-corn', 'top-mint', 'top-carrot-flower', 'top-star', 'top-heart'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Ayo panggang Pizza Bintang!',
    kind: 'pizza',
    isSweet: false
  },
  {
    id: 'mie-kuah',
    order: 7,
    name: 'Mie Kuah Kelinci',
    shortName: 'Mie Kuah',
    wallTop: '#E5E7FF',
    wallBottom: '#F5F6FF',
    tileColor: '#CFD4FD',
    accent: '#5B6FD9',
    accentDark: '#3848A3',
    badgeColor: '#E4E8FF',
    plateColor: '#FFFDF8',
    plateRim: '#8C9BEB',
    bowlColor: '#6679DC',
    mixColorStart: '#FFF1CE',
    mixColorEnd: '#F2C368',
    dishColorRaw: '#FBE4B0',
    dishColorCooked: '#EFA94C',
    sauceColor: 'butter',
    apparatus: 'pot',
    ingredients: ['noodle', 'egg', 'carrot', 'mushroom', 'corn', 'broccoli'],
    toppings: ['top-egg-smile', 'top-nori-smile', 'top-carrot-flower', 'top-mushroom', 'top-corn', 'top-mint', 'top-tomato-slice', 'top-star'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Ayo masak Mie Kuah Kelinci!',
    kind: 'noodle',
    isSweet: false
  },
  {
    id: 'panekuk-madu',
    order: 8,
    name: 'Panekuk Madu',
    shortName: 'Panekuk',
    wallTop: '#FFF1CE',
    wallBottom: '#FFFAF0',
    tileColor: '#FDE1A2',
    accent: '#E08F2B',
    accentDark: '#A56111',
    badgeColor: '#FFF0C6',
    plateColor: '#FFFDF8',
    plateRim: '#F2BF68',
    bowlColor: '#ECAC4B',
    mixColorStart: '#FFF6D8',
    mixColorEnd: '#F2CF88',
    dishColorRaw: '#F8DFAA',
    dishColorCooked: '#D89643',
    sauceColor: 'honey',
    apparatus: 'pan',
    ingredients: ['dough', 'milk', 'egg', 'butter', 'banana', 'honey'],
    toppings: ['top-strawberry', 'top-blueberry', 'top-honey-drop', 'top-cream', 'top-choco-chip', 'top-star', 'top-heart', 'top-mint'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Ayo balik Panekuk Madu hangat!',
    kind: 'pancake',
    isSweet: true
  },
  {
    id: 'kue-mangkuk',
    order: 9,
    name: 'Kue Mangkuk Pesta',
    shortName: 'Kue Mangkuk',
    wallTop: '#FCE0EE',
    wallBottom: '#FFF5FA',
    tileColor: '#F8C6DF',
    accent: '#D65597',
    accentDark: '#9A2E67',
    badgeColor: '#FDE2F0',
    plateColor: '#FFFDF8',
    plateRim: '#E994BE',
    bowlColor: '#DF74A9',
    mixColorStart: '#FFE3F0',
    mixColorEnd: '#F29CC4',
    dishColorRaw: '#F5D6AA',
    dishColorCooked: '#E0A160',
    sauceColor: 'strawberry',
    apparatus: 'oven',
    ingredients: ['dough', 'milk', 'egg', 'strawberry', 'cream', 'chocolate'],
    toppings: ['top-cherry', 'top-strawberry', 'top-sprinkle', 'top-star', 'top-heart', 'top-choco-chip', 'top-cream', 'top-wafer'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Ayo panggang Kue Mangkuk Pesta!',
    kind: 'cupcake',
    isSweet: true
  },
  {
    id: 'es-krim',
    order: 10,
    name: 'Es Krim Pelangi',
    shortName: 'Es Krim',
    wallTop: '#D4F0FF',
    wallBottom: '#F2FAFF',
    tileColor: '#B5E1FC',
    accent: '#3B95D6',
    accentDark: '#2068A0',
    badgeColor: '#D9F1FF',
    plateColor: '#FFFDF8',
    plateRim: '#7CC4F2',
    bowlColor: '#56AEE6',
    mixColorStart: '#FFEBF3',
    mixColorEnd: '#A9DFFF',
    dishColorRaw: '#FFE8F0',
    dishColorCooked: '#F2B8D4',
    sauceColor: 'berry',
    apparatus: 'freezer',
    ingredients: ['milk', 'cream', 'strawberry', 'blueberry', 'banana', 'chocolate'],
    toppings: ['top-cherry', 'top-wafer', 'top-sprinkle', 'top-choco-chip', 'top-strawberry', 'top-blueberry', 'top-star', 'top-mint'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Ayo buat Es Krim Pelangi yang segar!',
    kind: 'icecream',
    isSweet: true
  },
  {
    id: 'bento-zivi',
    order: 11,
    name: 'Bento Wajah Zivi',
    shortName: 'Bento Zivi',
    wallTop: '#E1F5E8',
    wallBottom: '#F4FCF6',
    tileColor: '#C2EAD0',
    accent: '#36A372',
    accentDark: '#206E4B',
    badgeColor: '#DEF6E7',
    plateColor: '#FFF5E1',
    plateRim: '#75C69A',
    bowlColor: '#4CB383',
    mixColorStart: '#FFF6E6',
    mixColorEnd: '#F2E0BA',
    dishColorRaw: '#FFF7E8',
    dishColorCooked: '#FFF1D4',
    sauceColor: 'cream',
    apparatus: 'grill',
    ingredients: ['rice', 'egg', 'carrot', 'broccoli', 'tomato', 'cheese'],
    toppings: ['top-nori-smile', 'top-carrot-flower', 'top-egg-smile', 'top-tomato-slice', 'top-corn', 'top-cheese', 'top-heart', 'top-star'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Ayo susun Bento Wajah Zivi yang lucu!',
    kind: 'bento',
    isSweet: false
  },
  {
    id: 'tart-festival',
    order: 12,
    name: 'Kue Tart Festival',
    shortName: 'Kue Tart',
    wallTop: '#EFE1FF',
    wallBottom: '#FAF5FF',
    tileColor: '#DDC4FC',
    accent: '#8C58CC',
    accentDark: '#61339B',
    badgeColor: '#EEE0FF',
    plateColor: '#FFFDF8',
    plateRim: '#BA94EC',
    bowlColor: '#9E70D8',
    mixColorStart: '#FFF4DC',
    mixColorEnd: '#D8B2FA',
    dishColorRaw: '#F8DFB4',
    dishColorCooked: '#E4AC66',
    sauceColor: 'cream',
    apparatus: 'oven',
    ingredients: ['dough', 'milk', 'cream', 'strawberry', 'chocolate', 'honey'],
    toppings: ['top-strawberry', 'top-cherry', 'top-star', 'top-heart', 'top-sprinkle', 'top-cream', 'top-wafer', 'top-choco-chip', 'top-blueberry', 'top-honey-drop'],
    stages: ['pick', 'prep', 'mix', 'cook', 'decorate'],
    welcomeVoice: 'Hore! Ayo hias Kue Tart Festival!',
    kind: 'cake',
    isSweet: true
  }
];

export const RECIPE_ORDER: RecipeId[] = RECIPES.map((r) => r.id);

export const RECIPE_MAP: Record<RecipeId, RecipeDef> = RECIPES.reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<RecipeId, RecipeDef>
);

export function getRecipeByIndex(index: number): RecipeDef {
  const safe = Math.max(0, Math.min(RECIPES.length - 1, Math.floor(index)));
  return RECIPES[safe];
}

export function makeStageKey(recipeId: RecipeId, stageIndex: number): string {
  return `${recipeId}:${stageIndex}`;
}

export function createSeededRng(seedInit: number): () => number {
  let seed = seedInit >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}

export function shuffleSeeded<T>(list: readonly T[], rng: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
