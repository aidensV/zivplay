import React from 'react';
import { motion } from 'motion/react';
import styles from './HudControls.module.css';

interface HudControlsProps {
  showHome: boolean;
  showReplay: boolean;
  muted: boolean;
  replayPulseKey: number;
  homeIcon: React.ReactNode;
  homeLabel?: string;
  homeTitle?: string;
  replayIcon: React.ReactNode;
  replayLabel?: string;
  replayTitle?: string;
  soundIcon: React.ReactNode;
  progressBar?: React.ReactNode;
  justifyEndOnly?: boolean;
  onHome: () => void;
  onReplay: () => void;
  onToggleSound: () => void;
}

export const HudControls: React.FC<HudControlsProps> = ({
  showHome,
  showReplay,
  muted,
  replayPulseKey,
  homeIcon,
  homeLabel = 'Kembali ke beranda',
  homeTitle = 'Beranda',
  replayIcon,
  replayLabel,
  replayTitle,
  soundIcon,
  progressBar,
  justifyEndOnly,
  onHome,
  onReplay,
  onToggleSound
}) => {
  return (
    <header
      className={`${styles.hud} ${justifyEndOnly ? styles.justifyEnd : ''}`}
      aria-label="Kontrol permainan"
    >
      {showHome && (
        <div className={styles.hudLeft}>
          <motion.button
            id="btn-home"
            className={`${styles.hudBtn} ${styles.hudHome}`}
            type="button"
            aria-label={homeLabel}
            title={homeTitle}
            onClick={onHome}
            whileHover={{ y: -2 }}
            whileTap={{ y: 2, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 520, damping: 26 }}
          >
            <span className={styles.btnIcon} id="icon-home">
              {homeIcon}
            </span>
          </motion.button>
        </div>
      )}

      {progressBar}

      <div className={styles.hudRight}>
        {showReplay && (
          <motion.button
            key={replayPulseKey > 0 ? `replay-${replayPulseKey}` : 'replay-base'}
            id="btn-replay-voice"
            className={`${styles.hudBtn} ${styles.hudReplay} ${muted ? styles.isMuted : ''}`}
            type="button"
            aria-label={replayLabel ?? (muted ? 'Ulangi petunjuk' : 'Ulangi suara')}
            title={replayTitle ?? (muted ? 'Ulangi petunjuk' : 'Ulangi suara')}
            onClick={onReplay}
            initial={replayPulseKey > 0 ? { scale: 1 } : false}
            animate={replayPulseKey > 0 ? { scale: [1, 1.14, 1] } : undefined}
            whileHover={{ y: -2 }}
            whileTap={{ y: 2, scale: 0.92 }}
            transition={
              replayPulseKey > 0
                ? { duration: 0.34, ease: 'easeOut' }
                : { type: 'spring', stiffness: 520, damping: 26 }
            }
          >
            <span className={styles.btnIcon} id="icon-replay">
              {replayIcon}
            </span>
          </motion.button>
        )}

        <motion.button
          id="btn-sound"
          className={`${styles.hudBtn} ${styles.hudSound} ${muted ? styles.isMuted : ''}`}
          type="button"
          aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
          aria-pressed={muted}
          title="Suara"
          onClick={onToggleSound}
          whileHover={{ y: -2 }}
          whileTap={{ y: 2, scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 520, damping: 26 }}
        >
          <span className={styles.btnIcon} id="icon-sound">
            {soundIcon}
          </span>
        </motion.button>
      </div>
    </header>
  );
};
