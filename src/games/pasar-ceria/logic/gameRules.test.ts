import { describe, expect, it } from 'vitest';
import {
  arrangePicnicBasket,
  canAcceptFruitTap,
  createColorItems,
  createCountItems,
  createExploreItems,
  createOrderItems,
  createSizeItems,
  evaluateOrderTap,
  getColorTarget,
  getSizeTarget,
  isExactPicnicOrder,
  remainingOrderIds
} from './gameRules';
import type { BasketEntry } from './types';

describe('Pasar Ceria game rules', () => {
  it('keeps color pair positions identical across both subrounds so target switches side', () => {
    for (const redFirst of [true, false]) {
      const items = createColorItems(redFirst);
      const r0Target = getColorTarget(0);
      const r1Target = getColorTarget(1);
      const idx0 = items.findIndex((i) => i.color === r0Target);
      const idx1 = items.findIndex((i) => i.color === r1Target);
      expect(idx0).not.toBe(idx1);
    }
  });

  it('keeps size pair positions identical across both subrounds so target switches side', () => {
    for (const bigFirst of [true, false]) {
      const items = createSizeItems(bigFirst);
      const r0Target = getSizeTarget(0);
      const r1Target = getSizeTarget(1);
      const idx0 = items.findIndex((i) => i.size === r0Target);
      const idx1 = items.findIndex((i) => i.size === r1Target);
      expect(idx0).not.toBe(idx1);
    }
  });

  it('creates 4 explore fruits with guide hand on the first fruit and 3 bananas for counting', () => {
    const explore = createExploreItems();
    expect(explore).toHaveLength(4);
    expect(explore[0].showHand).toBe(true);
    expect(createCountItems()).toHaveLength(3);
  });

  it('prevents double counting rapid taps on the same banana', () => {
    expect(
      canAcceptFruitTap({ busy: false, screen: 'play', collected: false, now: 1000, lastTapAt: 0 })
    ).toBe(true);
    expect(
      canAcceptFruitTap({ busy: false, screen: 'play', collected: false, now: 1080, lastTapAt: 1000 })
    ).toBe(false);
    expect(
      canAcceptFruitTap({ busy: false, screen: 'play', collected: true, now: 2000, lastTapAt: 1000 })
    ).toBe(false);
    expect(
      canAcceptFruitTap({ busy: true, screen: 'play', collected: false, now: 2000, lastTapAt: 1000 })
    ).toBe(false);
  });

  it('rejects distractors and keeps already picked items with helpful guidance', () => {
    const items = createOrderItems();
    const greenApple = items.find((i) => i.kind === 'green-apple')!;
    const smallOrange = items.find((i) => i.kind === 'small-orange')!;

    const wrongGreen = evaluateOrderTap(greenApple, items, 1, 0);
    expect(wrongGreen.accepted).toBe(false);
    if (!wrongGreen.accepted) {
      expect(wrongGreen.speech).toContain('apel hijau');
      expect(wrongGreen.highlightIds).toContain('o-red-1');
      expect(wrongGreen.highlightIds).toContain('o-big-orange');
    }

    const wrongSmall = evaluateOrderTap(smallOrange, items, 2, 0);
    expect(wrongSmall.accepted).toBe(false);
    if (!wrongSmall.accepted) {
      expect(wrongSmall.speech).toContain('jeruk kecil');
      expect(wrongSmall.highlightIds).toEqual(['o-big-orange']);
    }

    const collected = items.map((it) =>
      it.id === 'o-red-1' ? { ...it, collected: true } : it
    );
    expect(remainingOrderIds(collected, 1, 0)).toEqual(['o-red-2', 'o-big-orange']);
  });

  it('always finishes picnic with exactly 2 red apples and 1 big orange regardless of order', () => {
    const orangeFirst: BasketEntry[] = [
      { uid: 1, type: 'orange', size: 'big' },
      { uid: 2, type: 'apple-red', size: '' },
      { uid: 3, type: 'apple-red', size: '' }
    ];
    const orangeLast: BasketEntry[] = [
      { uid: 1, type: 'apple-red', size: '' },
      { uid: 2, type: 'apple-red', size: '' },
      { uid: 3, type: 'orange', size: 'big' }
    ];

    expect(isExactPicnicOrder(orangeFirst)).toBe(true);
    expect(isExactPicnicOrder(orangeLast)).toBe(true);

    const arrangedFirst = arrangePicnicBasket(orangeFirst);
    const arrangedLast = arrangePicnicBasket(orangeLast);
    expect(arrangedFirst[1].size).toBe('big');
    expect(arrangedLast[1].size).toBe('big');

    expect(
      isExactPicnicOrder([
        ...orangeLast,
        { uid: 4, type: 'apple-green', size: '' }
      ])
    ).toBe(false);
  });
});
