import React from 'react';
import { motion } from 'motion/react';
import { FruitArt, UiIcon } from '../art/art';
import { EXPLORE_ORDER, getColorTarget, getSizeTarget } from '../logic/gameRules';
import type { BubbleTone, StepId } from '../logic/types';
import styles from '../styles/pasarCeria.module.css';

interface SpeechBubbleProps {
  text: string;
  tone: BubbleTone;
  stepId: StepId;
  subRound: number;
  explored: Partial<Record<string, boolean>>;
  countPicked: number;
  orderPickedRed: number;
  orderPickedBigOrange: number;
  bubbleKey: number;
  replayPulseKey: number;
}

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({
  text,
  tone,
  stepId,
  subRound,
  explored,
  countPicked,
  orderPickedRed,
  orderPickedBigOrange,
  bubbleKey,
  replayPulseKey
}) => {
  const renderHint = () => {
    if (stepId === 'explore') {
      return EXPLORE_ORDER.map((id) => {
        const done = Boolean(explored[id]);
        return (
          <span key={id} className={`${styles.hintChip} ${done ? styles.isFilled : styles.isGhost}`}>
            <FruitArt type={id} />
            {done && (
              <span className={styles.chipCheck}>
                <UiIcon name="check" />
              </span>
            )}
          </span>
        );
      });
    }

    if (stepId === 'color') {
      const targetColor = getColorTarget(subRound);
      const isRed = targetColor === 'red';
      return (
        <>
          <span className={`${styles.hintSwatch} ${isRed ? styles.isRed : styles.isGreen}`} />
          <span className={styles.hintArrow}>→</span>
          <span className={`${styles.hintChip} ${styles.isFilled}`}>
            <FruitArt type={isRed ? 'apple-red' : 'apple-green'} />
          </span>
        </>
      );
    }

    if (stepId === 'size') {
      const wantBig = getSizeTarget(subRound) === 'big';
      return (
        <span className={styles.hintSizePair}>
          <span className={`${styles.hintSizeItem} ${styles.hintSizeBig} ${wantBig ? styles.isTarget : styles.isDim}`}>
            <FruitArt type="orange" />
          </span>
          <span className={`${styles.hintSizeItem} ${styles.hintSizeSmall} ${!wantBig ? styles.isTarget : styles.isDim}`}>
            <FruitArt type="orange" />
          </span>
        </span>
      );
    }

    if (stepId === 'count') {
      return (
        <span className={styles.hintCountSlots}>
          {[1, 2].map((i) => {
            const filled = countPicked >= i;
            return (
              <motion.span
                key={i}
                className={`${styles.countSlot} ${filled ? styles.isFilled : ''}`}
                initial={filled ? { scale: 0.72 } : false}
                animate={filled ? { scale: [0.72, 1.15, 1] } : { scale: 1 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <FruitArt type="banana" />
                {filled && <span className={styles.countSlotNum}>{i}</span>}
              </motion.span>
            );
          })}
        </span>
      );
    }

    // order
    const orangeDone = orderPickedBigOrange >= 1;
    return (
      <>
        <span className={styles.orderRow}>
          <span className={styles.orderNumBadge}>2</span>
          {[1, 2].map((i) => {
            const done = orderPickedRed >= i;
            return (
              <span key={i} className={`${styles.hintChip} ${done ? styles.isFilled : ''}`}>
                <FruitArt type="apple-red" />
                {done && (
                  <span className={styles.chipCheck}>
                    <UiIcon name="check" />
                  </span>
                )}
              </span>
            );
          })}
        </span>
        <span className={styles.orderRow}>
          <span className={styles.orderNumBadge}>1</span>
          <span className={styles.orderSizeCompare}>
            <span className={`${styles.hintChip} ${styles.hintChipBig} ${orangeDone ? styles.isFilled : styles.isTargetBig}`}>
              <FruitArt type="orange" />
              {orangeDone && (
                <span className={styles.chipCheck}>
                  <UiIcon name="check" />
                </span>
              )}
            </span>
            <span className={styles.orderSizeRefSmall} aria-hidden="true">
              <FruitArt type="orange" />
            </span>
          </span>
        </span>
      </>
    );
  };

  return (
    <motion.div
      key={`bubble-${bubbleKey}-${replayPulseKey}`}
      id="speech-bubble"
      className={styles.speechBubble}
      data-tone={tone}
      role="status"
      aria-live="polite"
      initial={{ scale: 0.93 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
    >
      <p id="instruction-text" className={styles.instructionText}>
        {text}
      </p>
      <motion.div
        key={`hint-${replayPulseKey}`}
        id="visual-hint"
        className={styles.visualHint}
        aria-hidden="true"
        initial={replayPulseKey > 0 ? { scale: 1 } : false}
        animate={replayPulseKey > 0 ? { scale: [1, 1.09, 1] } : undefined}
        transition={{ duration: 0.42, ease: 'easeOut' }}
      >
        {renderHint()}
      </motion.div>
    </motion.div>
  );
};
