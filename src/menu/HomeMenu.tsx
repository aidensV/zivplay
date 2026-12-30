import React, { useEffect, useId, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { UiIcon, ZIV_INK, ZiviArt } from '../shared/art/sharedArt';
import { audioManager } from '../shared/audio/audioManager';
import { HudControls } from '../shared/components/HudControls';
import { setPageMeta } from '../shared/utils/pageMeta';
import { FruitArt } from '../games/pasar-ceria/art/art';
import { AnimalArt, ShelterArt } from '../games/peternakan-zivi/art/FarmAnimals';
import { summarizeProgress } from '../games/peternakan-zivi/logic/farmRules';
import { loadFarmProgress } from '../games/peternakan-zivi/logic/farmStorage';
import styles from './HomeMenu.module.css';

const MenuBackdrop: React.FC = () => {
  const sid = useId().replace(/:/g, '');
  const skyId = `msky-${sid}`;
  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7CCEF7" />
          <stop offset="56%" stopColor="#CBEFFF" />
          <stop offset="100%" stopColor="#FFF0C4" />
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill={`url(#${skyId})`} />
      <g transform="translate(1210 165)">
        <circle r="110" fill="#FFF7C4" opacity="0.32" />
        <circle r="72" fill="#FFE775" opacity="0.48" />
        <circle r="46" fill="#FFD647" />
      </g>
      <g className={styles.cloudA} fill="#FFFDF7" opacity="0.92">
        <ellipse cx="260" cy="185" rx="60" ry="26" />
        <circle cx="222" cy="176" r="24" />
        <circle cx="258" cy="158" r="32" />
        <circle cx="298" cy="176" r="22" />
      </g>
      <g className={styles.cloudB} fill="#FFFDF7" opacity="0.86">
        <ellipse cx="860" cy="145" rx="52" ry="22" />
        <circle cx="830" cy="137" r="20" />
        <circle cx="862" cy="123" r="28" />
        <circle cx="894" cy="139" r="19" />
      </g>
      <path d="M-20 600Q320 460 700 565T1460 515V900H-20Z" fill="#9EE074" />
      <path d="M-20 675Q380 560 820 650T1460 610V900H-20Z" fill="#72C456" />
      <g opacity="0.95">
        <circle cx="150" cy="706" r="8" fill="#FFFDF6" /><circle cx="150" cy="706" r="3.4" fill="#FFD147" />
        <circle cx="210" cy="742" r="7" fill="#FFB2B8" /><circle cx="210" cy="742" r="3" fill="#FFD147" />
        <circle cx="1230" cy="690" r="8" fill="#FFFDF6" /><circle cx="1230" cy="690" r="3.4" fill="#FFD147" />
        <circle cx="1310" cy="734" r="7" fill="#FFE87C" /><circle cx="1310" cy="734" r="3" fill="#E87D2F" />
      </g>
      {/* pita hias bawah lembut */}
      <path d="M0 825Q720 770 1440 825V900H0Z" fill="#5CA844" />
      <path d="M0 835Q720 780 1440 835" fill="none" stroke={ZIV_INK} strokeWidth="3" opacity="0.16" />
    </svg>
  );
};

export const HomeMenu: React.FC = () => {
  const navigate = useNavigate();
  const [muted, setMuted] = useState(() => audioManager.isMuted());

  const farmProgress = useMemo(() => {
    const saved = loadFarmProgress();
    return saved ? summarizeProgress(saved) : null;
  }, []);

  useEffect(() => {
    setPageMeta(
      'ZivPlay — Pilih Permainan',
      'Kumpulan permainan anak Indonesia prabaca bersama Zivi: Pasar Ceria dan Peternakan Zivi.'
    );
    audioManager.init();
    const unsubscribe = audioManager.subscribe((snap) => {
      setMuted(snap.muted);
    });
    return () => {
      unsubscribe();
      audioManager.stopAll();
    };
  }, []);

  const handleOpenGame = (path: string) => {
    audioManager.unlock();
    audioManager.playTap();
    navigate(path);
  };

  const handleToggleSound = () => {
    const nextMuted = audioManager.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) {
      audioManager.unlock();
      audioManager.playTap();
    }
  };

  return (
    <main id="menu-app" className={styles.app} aria-label="Menu permainan ZivPlay">
      <div className={styles.backdrop} aria-hidden="true">
        <MenuBackdrop />
      </div>

      <HudControls
        showHome={false}
        showReplay={false}
        muted={muted}
        replayPulseKey={0}
        homeIcon={<UiIcon name="home" />}
        replayIcon={<UiIcon name="replay" />}
        soundIcon={<UiIcon name={muted ? 'sound-off' : 'sound-on'} />}
        justifyEndOnly
        onHome={() => undefined}
        onReplay={() => undefined}
        onToggleSound={handleToggleSound}
      />

      <section className={styles.stage} aria-label="Pilih permainan">
        <header className={styles.hero}>
          <div className={styles.heroMascot} aria-hidden="true">
            <ZiviArt mood="wave" />
          </div>
          <div className={styles.heroCopy}>
            <span className={styles.brandBadge}>ZivPlay</span>
            <h1 className={styles.title}>Ayo Main!</h1>
            <p className={styles.subtitle}>Pilih permainan bersama Zivi</p>
          </div>
        </header>

        <div className={styles.cardGrid} role="group" aria-label="Daftar permainan">
          {/* Kartu 1: Pasar Ceria */}
          <motion.button
            id="menu-card-pasar-ceria"
            type="button"
            className={`${styles.gameCard} ${styles.cardMarket}`}
            aria-label="Main Pasar Ceria"
            onClick={() => handleOpenGame('/games/pasar-ceria')}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            whileHover={{ y: -5, scale: 1.02 }}
            whileTap={{ y: 3, scale: 0.96 }}
          >
            <div className={styles.cardArtMarket} aria-hidden="true">
              <div className={styles.miniAwning}>
                <span /><span /><span /><span /><span /><span />
              </div>
              <div className={styles.miniFruits}>
                <div className={styles.miniItem}><FruitArt type="apple-red" /></div>
                <div className={styles.miniItem}><FruitArt type="banana" /></div>
                <div className={styles.miniItem}><FruitArt type="orange" /></div>
              </div>
            </div>
            <div className={styles.cardBody}>
              <h2 className={styles.cardTitle}>Pasar Ceria</h2>
              <span className={styles.cardTag}>Buah &amp; Piknik</span>
            </div>
            <span className={styles.cardPlayPill} aria-hidden="true">
              <span className={styles.playIcon}><UiIcon name="play" /></span>
              <span>Main</span>
            </span>
          </motion.button>

          {/* Kartu 2: Peternakan Zivi */}
          <motion.button
            id="menu-card-peternakan-zivi"
            type="button"
            className={`${styles.gameCard} ${styles.cardFarm}`}
            aria-label="Main Peternakan Zivi"
            onClick={() => handleOpenGame('/games/peternakan-zivi')}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.06 }}
            whileHover={{ y: -5, scale: 1.02 }}
            whileTap={{ y: 3, scale: 0.96 }}
          >
            {farmProgress && (farmProgress.hasInProgress || farmProgress.completedOnce) && (
              <span className={styles.progressBadge} aria-label="Progres tersimpan">
                <span className={styles.badgeIcon}>
                  <UiIcon name={farmProgress.completedOnce ? 'check' : 'star'} />
                </span>
                <span>
                  {farmProgress.completedOnce
                    ? 'Selesai!'
                    : `${farmProgress.completedCount}/${farmProgress.totalActivities}`}
                </span>
              </span>
            )}
            <div className={styles.cardArtFarm} aria-hidden="true">
              <div className={styles.miniFarmRow}>
                <div className={styles.miniBarn}><ShelterArt id="barn" /></div>
                <div className={styles.miniItem}><AnimalArt id="cow" mood="happy" /></div>
                <div className={styles.miniItem}><AnimalArt id="duck" mood="happy" /></div>
              </div>
            </div>
            <div className={styles.cardBody}>
              <h2 className={styles.cardTitle}>Peternakan Zivi</h2>
              <span className={styles.cardTag}>Hewan &amp; Suara</span>
            </div>
            <span className={`${styles.cardPlayPill} ${styles.cardPlayFarm}`} aria-hidden="true">
              <span className={styles.playIcon}><UiIcon name="play" /></span>
              <span>{farmProgress?.hasInProgress ? 'Lanjut' : 'Main'}</span>
            </span>
          </motion.button>
        </div>
      </section>
    </main>
  );
};
