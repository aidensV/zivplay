import React from 'react';
import { motion } from 'motion/react';
import { BasketBackArt, BasketFrontArt, FruitArt } from '../art/art';
import { arrangePicnicBasket } from '../logic/gameRules';
import type { BasketEntry } from '../logic/types';
import styles from '../styles/pasarCeria.module.css';

interface BasketViewProps {
  items: readonly BasketEntry[];
  visible: boolean;
  badge?: string;
  bounceKey: number;
  isPicnic?: boolean;
  wrapRef?: React.RefObject<HTMLDivElement | null>;
}

export const BasketView: React.FC<BasketViewProps> = ({
  items,
  visible,
  badge,
  bounceKey,
  isPicnic = false,
  wrapRef
}) => {
  const showItems = isPicnic ? arrangePicnicBasket(items) : items.slice(-6);

  const slots =
    isPicnic && showItems.length === 3
      ? [
          { left: '4%', bottom: '36%', rot: -10, z: 1 },
          { left: '28%', bottom: '44%', rot: 0, z: 3 },
          { left: '51%', bottom: '36%', rot: 10, z: 2 }
        ]
      : showItems.length <= 3
        ? [
            { left: '8%', bottom: '36%', rot: -10, z: 1 },
            { left: '48%', bottom: '38%', rot: 9, z: 2 },
            { left: '27%', bottom: '44%', rot: -3, z: 3 }
          ]
        : [
            { left: '16%', bottom: '36%', rot: -12, z: 1 },
            { left: '41%', bottom: '40%', rot: 8, z: 2 },
            { left: '29%', bottom: '45%', rot: -4, z: 3 },
            { left: '8%', bottom: '42%', rot: -18, z: 1 },
            { left: '47%', bottom: '33%', rot: 16, z: 1 },
            { left: '28%', bottom: '34%', rot: 5, z: 2 }
          ];

  if (!visible && !isPicnic) {
    return null;
  }

  const basketContent = (
    <>
      <div className={styles.basketBack} id={isPicnic ? undefined : 'basket-back'}>
        <BasketBackArt />
      </div>
      <div className={styles.basketItems} id={isPicnic ? 'picnic-basket-items' : 'basket-items'}>
        {showItems.map((entry, idx) => {
          const p = slots[idx % slots.length];
          const sizeCls =
            entry.size === 'big'
              ? styles.isBigFruit
              : entry.size === 'small'
                ? styles.isSmallFruit
                : '';
          return (
            <motion.div
              key={entry.uid}
              className={`${styles.basketFruit} ${sizeCls} basket-fruit`}
              data-fruit-type={entry.type}
              data-fruit-size={entry.size || undefined}
              style={{
                left: p.left,
                bottom: p.bottom,
                zIndex: p.z
              }}
              initial={{ scale: 0.65, rotate: p.rot }}
              animate={{ scale: [0.65, 1.14, 1], rotate: p.rot }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <FruitArt type={entry.type} />
            </motion.div>
          );
        })}
      </div>
      <div className={styles.basketFront} id={isPicnic ? undefined : 'basket-front'}>
        <BasketFrontArt />
      </div>
    </>
  );

  if (isPicnic) {
    return (
      <div id="picnic-basket-display" className={styles.picnicBasketDisplay} aria-hidden="true">
        {basketContent}
      </div>
    );
  }

  return (
    <div id="basket-zone" className={styles.basketZone} aria-hidden="true">
      <motion.div
        ref={wrapRef}
        id="basket-wrap"
        className={styles.basketWrap}
        key={bounceKey > 0 ? `basket-bounce-${bounceKey}` : 'basket-base'}
        animate={
          bounceKey > 0
            ? {
                scaleX: [1, 1.12, 0.96, 1],
                scaleY: [1, 0.88, 1.06, 1]
              }
            : { scaleX: 1, scaleY: 1 }
        }
        transition={{ duration: 0.38, ease: 'easeOut' }}
      >
        {basketContent}
      </motion.div>
      {badge && (
        <div id="basket-badge" className={styles.basketBadge}>
          {badge}
        </div>
      )}
    </div>
  );
};
