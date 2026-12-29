import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { StepIcon, UiIcon } from '../art/art';
import type { TransitionState } from '../logic/types';
import styles from '../styles/pasarCeria.module.css';

interface TransitionBannerProps {
  transition: TransitionState | null;
}

export const TransitionBanner: React.FC<TransitionBannerProps> = ({ transition }) => {
  return (
    <AnimatePresence>
      {transition && (
        <motion.div
          id="transition-banner"
          className={styles.transitionBanner}
          aria-live="polite"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className={styles.transitionCard}
            initial={{ scale: 0.78, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
          >
            <div id="transition-icons" className={styles.transitionIcons} aria-hidden="true">
              <span className={styles.tIcon}>
                <StepIcon stepId={transition.fromStepId} />
              </span>
              <span className={styles.tIcon}>
                <UiIcon name="star" />
              </span>
              <span className={styles.tIcon}>
                <StepIcon stepId={transition.toStepId === 'picnic' ? 'order' : transition.toStepId} />
              </span>
            </div>
            <p id="transition-text" className={styles.transitionText}>
              {transition.text}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
