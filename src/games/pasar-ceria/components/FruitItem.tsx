import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { FruitArt, UiIcon } from '../art/art';
import { FRUIT_INFO } from '../logic/gameRules';
import type { FruitItemState } from '../logic/types';
import styles from '../styles/pasarCeria.module.css';

interface FruitItemProps {
  item: FruitItemState;
  isGuided: boolean;
  isExplored: boolean;
  popKey: number;
  nudgeKey: number;
  onTap: (item: FruitItemState, buttonEl: HTMLButtonElement) => void;
}

export const FruitItem: React.FC<FruitItemProps> = ({
  item,
  isGuided,
  isExplored,
  popKey,
  nudgeKey,
  onTap
}) => {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const sizeClass =
    item.sizeClass === 'size-big'
      ? styles.sizeBig
      : item.sizeClass === 'size-small'
        ? styles.sizeSmall
        : '';

  const animateState = () => {
    if (nudgeKey > 0) {
      return { x: [0, -9, 9, -5, 4, 0], rotate: [0, -5, 5, -3, 2, 0] };
    }
    if (popKey > 0) {
      return {
        scale: [1, 1.2, 0.96, 1],
        scaleY: [1, 0.88, 1.1, 1],
        y: [0, 4, -15, 0]
      };
    }
    if (isGuided && !item.collected) {
      return { y: [0, -9, 0], scale: [1, 1.045, 1] };
    }
    return { y: 0, x: 0, scale: 1, scaleY: 1, rotate: 0 };
  };

  const transitionState = () => {
    if (nudgeKey > 0) {
      return { duration: 0.44, ease: 'easeInOut' as const };
    }
    if (popKey > 0) {
      return { duration: 0.44, ease: 'easeOut' as const };
    }
    if (isGuided && !item.collected) {
      return { duration: 1.15, repeat: Infinity, ease: 'easeInOut' as const };
    }
    return { type: 'spring' as const, stiffness: 460, damping: 26 };
  };

  return (
    <motion.button
      ref={btnRef}
      type="button"
      className={`${styles.fruitBtn} ${sizeClass} ${item.collected ? styles.isCollected : ''} ${isGuided && !item.collected ? styles.isGuided : ''}`}
      data-item-id={item.id}
      aria-label={item.ariaLabel || FRUIT_INFO[item.type].name}
      disabled={Boolean(item.collected)}
      animate={item.collected ? { opacity: 0, scale: 0.45 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      whileHover={!item.collected ? { y: -5, scale: 1.04 } : undefined}
      whileTap={!item.collected ? { scale: 0.9, y: 3 } : undefined}
      onClick={() => {
        if (btnRef.current) onTap(item, btnRef.current);
      }}
    >
      {isGuided && !item.collected && (
        <motion.span
          className={styles.guideHalo}
          aria-hidden="true"
          animate={{ scale: [0.9, 1.16, 0.9], opacity: [0.5, 0.95, 0.5] }}
          transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      <motion.span
        key={`vis-${popKey}-${nudgeKey}-${isGuided ? 'g' : 'n'}`}
        className={styles.fruitVisual}
        animate={animateState()}
        transition={transitionState()}
      >
        <FruitArt type={item.type} />
      </motion.span>

      {isExplored && (
        <>
          <motion.span
            className={styles.fruitExploredStar}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: [0.5, 1.16, 1], opacity: 1 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
          >
            <UiIcon name="star" />
          </motion.span>
          <motion.span
            className={styles.fruitLabel}
            initial={{ scale: 0.65, y: 6, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
          >
            {FRUIT_INFO[item.type].short}
          </motion.span>
        </>
      )}

      {item.showHand && !item.collected && (
        <motion.span
          className={styles.guideHand}
          aria-hidden="true"
          animate={{ x: [4, -3, 4], y: [4, -5, 4], scale: [1, 0.92, 1] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        >
          <UiIcon name="hand" />
        </motion.span>
      )}
    </motion.button>
  );
};
