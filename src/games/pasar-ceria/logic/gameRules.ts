import type {
  BasketEntry,
  FruitItemState,
  FruitType,
  StepId
} from './types';

export const STEP_IDS: readonly StepId[] = ['explore', 'color', 'size', 'count', 'order'];

export const EXPLORE_ORDER: readonly FruitType[] = [
  'apple-red',
  'banana',
  'orange',
  'strawberry'
];

export const FRUIT_INFO: Record<
  FruitType,
  { name: string; short: string; explorePhrase: string }
> = {
  'apple-red': {
    name: 'Apel Merah',
    short: 'APEL',
    explorePhrase: 'Apel merah! Manis dan renyah.'
  },
  'apple-green': {
    name: 'Apel Hijau',
    short: 'APEL HIJAU',
    explorePhrase: 'Apel hijau! Segar sekali.'
  },
  banana: {
    name: 'Pisang',
    short: 'PISANG',
    explorePhrase: 'Pisang kuning! Enak dan lembut.'
  },
  orange: {
    name: 'Jeruk',
    short: 'JERUK',
    explorePhrase: 'Jeruk! Bulat dan segar.'
  },
  strawberry: {
    name: 'Stroberi',
    short: 'STROBERI',
    explorePhrase: 'Stroberi! Merah mungil.'
  }
};

export const NUM_WORDS = ['', 'Satu', 'Dua', 'Tiga'] as const;

export const INTRO_LAST_SPEECH = 'Selamat datang di Pasar Ceria! Ayo ketuk tombol Mulai!';
export const EXPLORE_NO_TTS_ADVANCE_MS = 2200;
export const EXPLORE_TTS_ADVANCE_MS = 650;
export const TAP_DEBOUNCE_MS = 160;

export function createExploreItems(): FruitItemState[] {
  return [
    { id: 'apple-red', type: 'apple-red', ariaLabel: 'Apel merah', showHand: true },
    { id: 'banana', type: 'banana', ariaLabel: 'Pisang' },
    { id: 'orange', type: 'orange', ariaLabel: 'Jeruk' },
    { id: 'strawberry', type: 'strawberry', ariaLabel: 'Stroberi' }
  ];
}

/**
 * Susunan pasangan warna dipertahankan identik pada subronde 0 & 1
 * sehingga jawaban benar selalu berpindah sisi antar subronde.
 */
export function createColorItems(colorRedFirst: boolean): FruitItemState[] {
  const redItem: FruitItemState = {
    id: 'c-red',
    type: 'apple-red',
    color: 'red',
    ariaLabel: 'Apel merah'
  };
  const greenItem: FruitItemState = {
    id: 'c-green',
    type: 'apple-green',
    color: 'green',
    ariaLabel: 'Apel hijau'
  };
  return colorRedFirst ? [redItem, greenItem] : [greenItem, redItem];
}

export function getColorTarget(subRound: number): 'red' | 'green' {
  return subRound === 0 ? 'red' : 'green';
}

/**
 * Susunan pasangan ukuran dipertahankan identik pada subronde 0 & 1
 * sehingga jawaban benar selalu berpindah sisi antar subronde.
 */
export function createSizeItems(sizeBigFirst: boolean): FruitItemState[] {
  const bigItem: FruitItemState = {
    id: 's-big',
    type: 'orange',
    size: 'big',
    sizeClass: 'size-big',
    ariaLabel: 'Jeruk besar'
  };
  const smallItem: FruitItemState = {
    id: 's-small',
    type: 'orange',
    size: 'small',
    sizeClass: 'size-small',
    ariaLabel: 'Jeruk kecil'
  };
  return sizeBigFirst ? [bigItem, smallItem] : [smallItem, bigItem];
}

export function getSizeTarget(subRound: number): 'big' | 'small' {
  return subRound === 0 ? 'big' : 'small';
}

export function createCountItems(): FruitItemState[] {
  return [
    { id: 'b-1', type: 'banana', ariaLabel: 'Pisang satu' },
    { id: 'b-2', type: 'banana', ariaLabel: 'Pisang dua' },
    { id: 'b-3', type: 'banana', ariaLabel: 'Pisang tiga' }
  ];
}

export function createOrderItems(): FruitItemState[] {
  return [
    { id: 'o-red-1', type: 'apple-red', kind: 'red-apple', ariaLabel: 'Apel merah' },
    { id: 'o-green', type: 'apple-green', kind: 'green-apple', ariaLabel: 'Apel hijau' },
    { id: 'o-red-2', type: 'apple-red', kind: 'red-apple', ariaLabel: 'Apel merah' },
    {
      id: 'o-big-orange',
      type: 'orange',
      kind: 'big-orange',
      sizeClass: 'size-big',
      ariaLabel: 'Jeruk besar'
    },
    {
      id: 'o-small-orange',
      type: 'orange',
      kind: 'small-orange',
      sizeClass: 'size-small',
      ariaLabel: 'Jeruk kecil'
    }
  ];
}

export function remainingOrderIds(
  items: readonly FruitItemState[],
  orderPickedRed: number,
  orderPickedBigOrange: number
): string[] {
  const ids: string[] = [];
  if (orderPickedRed < 2) {
    for (const item of items) {
      if (!item.collected && item.kind === 'red-apple') {
        ids.push(item.id);
      }
    }
  }
  if (orderPickedBigOrange < 1) {
    for (const item of items) {
      if (!item.collected && item.kind === 'big-orange') {
        ids.push(item.id);
      }
    }
  }
  return ids;
}

export type OrderEvaluation =
  | { accepted: false; speech: string; bubbleText: string; highlightIds: string[] }
  | {
      accepted: true;
      nextRed: number;
      nextBigOrange: number;
      totalDone: number;
      allDone: boolean;
      itemSize: 'big' | '';
      speech: string;
      bubbleText: string;
      floatingNum?: string;
    };

export function evaluateOrderTap(
  item: FruitItemState,
  items: readonly FruitItemState[],
  orderPickedRed: number,
  orderPickedBigOrange: number
): OrderEvaluation {
  const needRed = orderPickedRed < 2;
  const needBigOrange = orderPickedBigOrange < 1;

  if (item.kind === 'green-apple') {
    const msg = needRed
      ? 'Itu apel hijau. Kita butuh apel merah!'
      : 'Apel merah sudah dua. Cari jeruk besar!';
    return {
      accepted: false,
      speech: msg,
      bubbleText: msg,
      highlightIds: remainingOrderIds(items, orderPickedRed, orderPickedBigOrange)
    };
  }

  if (item.kind === 'small-orange') {
    const msg = needBigOrange
      ? 'Itu jeruk kecil. Kita butuh jeruk besar!'
      : 'Jeruk besar sudah ada. Cari apel merah!';
    return {
      accepted: false,
      speech: msg,
      bubbleText: msg,
      highlightIds: remainingOrderIds(items, orderPickedRed, orderPickedBigOrange)
    };
  }

  if (item.kind === 'red-apple' && !needRed) {
    const msg = 'Apel merah sudah dua! Cari jeruk besar, yuk!';
    return {
      accepted: false,
      speech: msg,
      bubbleText: msg,
      highlightIds: remainingOrderIds(items, orderPickedRed, orderPickedBigOrange)
    };
  }

  if (item.kind === 'red-apple') {
    const nextRed = orderPickedRed + 1;
    const remRed = 2 - nextRed;
    let speech = nextRed === 1 ? 'Satu apel merah!' : 'Dua apel merah!';
    const bubbleText = speech;
    if (nextRed < 2 || orderPickedBigOrange < 1) {
      let extra = remRed > 0 ? ' Tinggal satu apel merah lagi.' : ' Tinggal jeruk besar!';
      if (remRed > 0 && orderPickedBigOrange < 1) {
        extra = ' Lanjut cari buahnya, ya!';
      }
      speech += extra;
    }
    const totalDone = nextRed + orderPickedBigOrange;
    const allDone = nextRed >= 2 && orderPickedBigOrange >= 1;
    return {
      accepted: true,
      nextRed,
      nextBigOrange: orderPickedBigOrange,
      totalDone,
      allDone,
      itemSize: '',
      speech,
      bubbleText: allDone ? 'Pesanan lengkap!' : bubbleText,
      floatingNum: String(nextRed)
    };
  }

  // big-orange
  const nextBigOrange = orderPickedBigOrange + 1;
  let speech = 'Satu jeruk besar!';
  if (orderPickedRed < 2) {
    speech += ` Tinggal ${NUM_WORDS[2 - orderPickedRed].toLowerCase()} apel merah lagi.`;
  }
  const totalDone = orderPickedRed + nextBigOrange;
  const allDone = orderPickedRed >= 2 && nextBigOrange >= 1;
  return {
    accepted: true,
    nextRed: orderPickedRed,
    nextBigOrange,
    totalDone,
    allDone,
    itemSize: 'big',
    speech,
    bubbleText: allDone ? 'Pesanan lengkap!' : 'Satu jeruk besar!'
  };
}

/**
 * Tata letak isi keranjang piknik: bila berisi 2 apel merah + 1 jeruk besar,
 * selalu letakkan jeruk besar di tengah agar jelas terlihat.
 */
export function arrangePicnicBasket(items: readonly BasketEntry[]): BasketEntry[] {
  const showItems = items.slice(-6);
  const renderList = showItems.slice();
  if (renderList.length === 3) {
    const bigIdx = renderList.findIndex((it) => it && it.size === 'big');
    if (bigIdx !== -1 && bigIdx !== 1) {
      const [bigItem] = renderList.splice(bigIdx, 1);
      renderList.splice(1, 0, bigItem);
    }
  }
  return renderList;
}

/**
 * Pastikan isi akhir piknik selalu persis pesanan (2 apel merah + 1 jeruk besar).
 */
export function isExactPicnicOrder(items: readonly BasketEntry[]): boolean {
  if (items.length !== 3) return false;
  const redApples = items.filter((it) => it.type === 'apple-red').length;
  const bigOranges = items.filter((it) => it.type === 'orange' && it.size === 'big').length;
  return redApples === 2 && bigOranges === 1;
}

export function canAcceptFruitTap(params: {
  busy: boolean;
  screen: string;
  collected?: boolean;
  now: number;
  lastTapAt: number;
}): boolean {
  if (params.busy || params.screen !== 'play' || params.collected) return false;
  if (params.now - params.lastTapAt < TAP_DEBOUNCE_MS) return false;
  return true;
}
