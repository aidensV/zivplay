/* ZivPlay — Dapur Zivi: definisi tipe */

export type RecipeId =
  | 'sate-buah'
  | 'salad-kebun'
  | 'roti-lapis'
  | 'nasi-goreng'
  | 'sup-sayur'
  | 'pizza-bintang'
  | 'mie-kuah'
  | 'panekuk-madu'
  | 'kue-mangkuk'
  | 'es-krim'
  | 'bento-zivi'
  | 'tart-festival';

export type StageMode = 'pick' | 'prep' | 'mix' | 'cook' | 'decorate';

export type CookApparatus = 'pan' | 'pot' | 'oven' | 'freezer' | 'grill';

export type IngredientId =
  | 'apple'
  | 'banana'
  | 'strawberry'
  | 'orange'
  | 'grape'
  | 'watermelon'
  | 'blueberry'
  | 'kiwi'
  | 'carrot'
  | 'tomato'
  | 'broccoli'
  | 'corn'
  | 'bread'
  | 'cheese'
  | 'egg'
  | 'rice'
  | 'noodle'
  | 'dough'
  | 'milk'
  | 'butter'
  | 'honey'
  | 'chocolate'
  | 'cream'
  | 'mushroom';

export type ToppingId =
  | 'top-strawberry'
  | 'top-blueberry'
  | 'top-kiwi'
  | 'top-orange'
  | 'top-cherry'
  | 'top-mint'
  | 'top-star'
  | 'top-sprinkle'
  | 'top-heart'
  | 'top-cheese'
  | 'top-carrot-flower'
  | 'top-egg-smile'
  | 'top-corn'
  | 'top-mushroom'
  | 'top-cream'
  | 'top-choco-chip'
  | 'top-honey-drop'
  | 'top-wafer'
  | 'top-nori-smile'
  | 'top-tomato-slice';

export type SauceColorId =
  | 'honey'
  | 'strawberry'
  | 'chocolate'
  | 'tomato'
  | 'butter'
  | 'cream'
  | 'matcha'
  | 'berry';

export interface RecipeDef {
  id: RecipeId;
  order: number;
  name: string;
  shortName: string;
  /** Tema warna dapur & kartu resep */
  wallTop: string;
  wallBottom: string;
  tileColor: string;
  accent: string;
  accentDark: string;
  badgeColor: string;
  plateColor: string;
  plateRim: string;
  bowlColor: string;
  /** Warna dasar adonan/kuah/saus saat mengaduk & memasak */
  mixColorStart: string;
  mixColorEnd: string;
  dishColorRaw: string;
  dishColorCooked: string;
  sauceColor: SauceColorId;
  apparatus: CookApparatus;
  /** Bahan utama yang dipilih & disiapkan */
  ingredients: IngredientId[];
  /** Hiasan bebas yang tersedia pada tahap menghias */
  toppings: ToppingId[];
  /** 5 tahap memasak */
  stages: [StageMode, StageMode, StageMode, StageMode, StageMode];
  /** Kalimat sambutan singkat ramah anak prabaca */
  welcomeVoice: string;
  /** Nama kategori visual */
  kind: 'skewer' | 'salad' | 'sandwich' | 'rice' | 'soup' | 'pizza' | 'noodle' | 'pancake' | 'cupcake' | 'icecream' | 'bento' | 'cake';
  isSweet: boolean;
}

export interface PickStageData {
  mode: 'pick';
  targets: IngredientId[];
  shelf: IngredientId[];
}

export interface PrepStageData {
  mode: 'prep';
  items: Array<{
    itemId: string;
    ingredient: IngredientId;
    cutsRequired: number;
  }>;
}

export interface MixStageData {
  mode: 'mix';
  steps: Array<{
    stepId: string;
    ingredient: IngredientId;
    label: string;
    colorHex: string;
  }>;
}

export interface CookActionSpec {
  actionId: string;
  kind: 'heat' | 'flip' | 'stir' | 'season' | 'chill' | 'scoop' | 'bake' | 'steam';
  targetLevel: 1 | 2 | 3;
  ingredientHint?: IngredientId;
  label: string;
}

export interface CookStageData {
  mode: 'cook';
  apparatus: CookApparatus;
  actions: CookActionSpec[];
}

export interface DecorateStageData {
  mode: 'decorate';
  minToppings: number;
  maxToppings: number;
  availableToppings: ToppingId[];
}

export type StageData =
  | PickStageData
  | PrepStageData
  | MixStageData
  | CookStageData
  | DecorateStageData;

export interface PlacedDecoration {
  id: string;
  topping: ToppingId;
  /** Koordinat ternormalisasi di dalam piring (0..100, pusat 50,50) */
  xPct: number;
  yPct: number;
  scale: number;
  rotation: number;
}

export interface SavedDishSnapshot {
  recipeId: RecipeId;
  decorations: PlacedDecoration[];
  sauceColor: SauceColorId;
  completedAt: number;
  cookCount: number;
}

export type KitchenScreen =
  | 'intro'
  | 'recipes'
  | 'book'
  | 'play'
  | 'dish-complete'
  | 'complete';

export interface KitchenProgressState {
  version: 1;
  screen: KitchenScreen;
  /** Indeks resep aktif (0..11) */
  recipeIndex: number;
  /** Indeks tahap di dalam resep aktif (0..4) */
  stageIndex: number;
  /** Jumlah keputusan/aksi selesai pada tahap aktif */
  stageStep: number;
  /** ID langkah tahap aktif yang sudah diselesaikan */
  stageCompletedIds: string[];
  /** Hiasan yang sedang disusun pada tahap menghias (autosave setiap tempel) */
  draftDecorations: PlacedDecoration[];
  /** Hiasan terpilih di baki */
  selectedTopping: ToppingId | null;
  /** Daftar resep yang sudah selesai dimasak minimal 1 kali */
  completedRecipes: RecipeId[];
  /** Daftar kunci tahap "recipeId:stageIdx" yang sudah selesai */
  completedStages: string[];
  /** Hasil hiasan tersimpan untuk setiap resep (terlihat di Buku Resep!) */
  savedDishes: Partial<Record<RecipeId, SavedDishSnapshot>>;
  /** Total aksi bermakna yang sudah diselesaikan pada sesi aktif */
  totalActionsCompleted: number;
  /** Jumlah salah lembut beruntun untuk memunculkan petunjuk visual */
  gentleMissStreak: number;
  /** Sudah pernah menamatkan seluruh 12 resep */
  completedOnce: boolean;
  /** Berapa kali semua 12 resep ditamatkan */
  playthroughCount: number;
  /** Timestamp pembaruan terakhir */
  updatedAt: number;
}

export interface KitchenProgressSummary {
  completedRecipeCount: number;
  totalRecipes: number;
  completedStageCount: number;
  totalStages: number;
  savedDishCount: number;
  totalActionsCompleted: number;
  totalMeaningfulActions: number;
  hasInProgress: boolean;
  completedOnce: boolean;
  currentRecipeName: string;
  currentRecipeIndex: number;
}
