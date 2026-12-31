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
import { LocomotiveArt } from '../games/kereta-zivi/art/TrainArt';
import { summarizeTrainProgress } from '../games/kereta-zivi/logic/trainRules';
import { loadTrainProgress } from '../games/kereta-zivi/logic/trainStorage';
import { DishArt } from '../games/dapur-zivi/art/DishArt';
import { KitchenIcon } from '../games/dapur-zivi/art/KitchenIcons';
import { RECIPES } from '../games/dapur-zivi/logic/kitchenData';
import { summarizeKitchenProgress } from '../games/dapur-zivi/logic/kitchenRules';
import { loadKitchenProgress } from '../games/dapur-zivi/logic/kitchenStorage';
import { SeaCreatureArt } from '../games/laut-zivi/art/OceanCreatures';
import { GardenDecorArt } from '../games/laut-zivi/art/OceanProps';
import { summarizeOceanProgress } from '../games/laut-zivi/logic/oceanRules';
import { loadOceanProgress } from '../games/laut-zivi/logic/oceanStorage';
import { VehicleArt } from '../games/bengkel-zivi/art/VehicleArt';
import { WorkshopIcon } from '../games/bengkel-zivi/art/WorkshopIcons';
import { VEHICLE_MAP } from '../games/bengkel-zivi/logic/workshopData';
import { summarizeWorkshopProgress } from '../games/bengkel-zivi/logic/workshopRules';
import { loadWorkshopProgress } from '../games/bengkel-zivi/logic/workshopStorage';
import { ButterflySvg, FlowerIconArt } from '../games/kebun-bunga-zivi/art/FlowerArt';
import { summarizeGardenProgress } from '../games/kebun-bunga-zivi/logic/gardenRules';
import { loadGardenProgress } from '../games/kebun-bunga-zivi/logic/gardenStorage';
import { PlanetArt } from '../games/angkasa-zivi/art/PlanetArt';
import { RocketArt } from '../games/angkasa-zivi/art/RocketArt';
import { PLANET_MAP } from '../games/angkasa-zivi/logic/spaceData';
import { summarizeSpaceProgress } from '../games/angkasa-zivi/logic/spaceRules';
import { loadSpaceProgress } from '../games/angkasa-zivi/logic/spaceStorage';
import { StickerArt as StudioStickerArt } from '../games/studio-lukis-zivi/art/StampAndStickerArt';
import { StudioIcon } from '../games/studio-lukis-zivi/art/StudioIcons';
import { summarizeStudioProgress } from '../games/studio-lukis-zivi/logic/studioRules';
import { loadStudioProgress } from '../games/studio-lukis-zivi/logic/studioStorage';
import styles from './HomeMenu.module.css';

interface ProgressBadgeProps {
  completedOnce: boolean;
  label: string;
  ariaLabel: string;
}

const ProgressBadge: React.FC<ProgressBadgeProps> = ({ completedOnce, label, ariaLabel }) => (
  <span className={styles.progressBadge} aria-label={ariaLabel}>
    <span className={styles.badgeIcon}>
      <UiIcon name={completedOnce ? 'check' : 'star'} />
    </span>
    <span>{completedOnce ? 'Selesai!' : label}</span>
  </span>
);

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

  const trainProgress = useMemo(() => {
    const saved = loadTrainProgress();
    return saved ? summarizeTrainProgress(saved) : null;
  }, []);

  const kitchenProgress = useMemo(() => {
    const saved = loadKitchenProgress();
    return saved ? summarizeKitchenProgress(saved) : null;
  }, []);

  const oceanProgress = useMemo(() => {
    const saved = loadOceanProgress();
    return saved ? summarizeOceanProgress(saved) : null;
  }, []);

  const workshopProgress = useMemo(() => {
    const saved = loadWorkshopProgress();
    return saved ? summarizeWorkshopProgress(saved) : null;
  }, []);

  const gardenProgress = useMemo(() => {
    const saved = loadGardenProgress();
    return saved ? summarizeGardenProgress(saved) : null;
  }, []);

  const spaceProgress = useMemo(() => {
    const saved = loadSpaceProgress();
    return saved ? summarizeSpaceProgress(saved) : null;
  }, []);

  const studioProgress = useMemo(() => {
    const saved = loadStudioProgress();
    return saved ? summarizeStudioProgress(saved) : null;
  }, []);

  useEffect(() => {
    setPageMeta(
      'ZivPlay — Pilih Permainan',
      'Kumpulan 9 permainan anak Indonesia prabaca bersama Zivi: Pasar Ceria, Peternakan Zivi, Kereta Zivi, Dapur Zivi, Laut Zivi, Bengkel Zivi, Kebun Bunga Zivi, Angkasa Zivi, dan Studio Lukis Zivi.'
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
        <div className={styles.stageInner}>
          <header className={styles.hero}>
            <div className={styles.heroMascot} aria-hidden="true">
              <ZiviArt mood="wave" />
            </div>
            <div className={styles.heroCopy}>
              <span className={styles.brandBadge}>ZivPlay</span>
              <h1 className={styles.title}>Ayo Main!</h1>
              <p className={styles.subtitle}>9 permainan bersama Zivi</p>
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
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ y: 2, scale: 0.96 }}
            >
              <div className={`${styles.cardArt} ${styles.cardArtMarket}`} aria-hidden="true">
                <div className={styles.miniAwning}>
                  <span /><span /><span /><span /><span /><span />
                </div>
                <div className={styles.miniFruits}>
                  <div className={styles.miniItem}><FruitArt type="apple-red" /></div>
                  <div className={styles.miniItem}><FruitArt type="banana" /></div>
                  <div className={styles.miniItem}><FruitArt type="orange" /></div>
                </div>
              </div>
              <div className={styles.cardFooter}>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>Pasar Ceria</h2>
                  <span className={styles.cardTag}>Buah &amp; Piknik</span>
                </div>
                <span className={styles.cardPlayPill} aria-hidden="true">
                  <span className={styles.playIcon}><UiIcon name="play" /></span>
                  <span>Main</span>
                </span>
              </div>
            </motion.button>

            {/* Kartu 2: Peternakan Zivi */}
            <motion.button
              id="menu-card-peternakan-zivi"
              type="button"
              className={`${styles.gameCard} ${styles.cardFarm}`}
              aria-label="Main Peternakan Zivi"
              onClick={() => handleOpenGame('/games/peternakan-zivi')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.03 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ y: 2, scale: 0.96 }}
            >
              {farmProgress && (farmProgress.hasInProgress || farmProgress.completedOnce) && (
                <ProgressBadge
                  completedOnce={farmProgress.completedOnce}
                  label={`${farmProgress.completedCount}/${farmProgress.totalActivities}`}
                  ariaLabel="Progres peternakan tersimpan"
                />
              )}
              <div className={`${styles.cardArt} ${styles.cardArtFarm}`} aria-hidden="true">
                <div className={styles.miniFarmRow}>
                  <div className={styles.miniBarn}><ShelterArt id="barn" /></div>
                  <div className={styles.miniItem}><AnimalArt id="cow" mood="happy" /></div>
                  <div className={styles.miniItem}><AnimalArt id="duck" mood="happy" /></div>
                </div>
              </div>
              <div className={styles.cardFooter}>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>Peternakan Zivi</h2>
                  <span className={styles.cardTag}>Hewan &amp; Suara</span>
                </div>
                <span className={`${styles.cardPlayPill} ${styles.cardPlayFarm}`} aria-hidden="true">
                  <span className={styles.playIcon}><UiIcon name="play" /></span>
                  <span>{farmProgress && !farmProgress.completedOnce && farmProgress.hasInProgress ? 'Lanjut' : 'Main'}</span>
                </span>
              </div>
            </motion.button>

            {/* Kartu 3: Kereta Jelajah Zivi */}
            <motion.button
              id="menu-card-kereta-zivi"
              type="button"
              className={`${styles.gameCard} ${styles.cardTrain}`}
              aria-label="Main Kereta Jelajah Zivi"
              onClick={() => handleOpenGame('/games/kereta-zivi')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.06 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ y: 2, scale: 0.96 }}
            >
              {trainProgress && (trainProgress.hasInProgress || trainProgress.completedOnce) && (
                <ProgressBadge
                  completedOnce={trainProgress.completedOnce}
                  label={`${trainProgress.completedStationCount}/${trainProgress.totalStations}`}
                  ariaLabel="Progres kereta tersimpan"
                />
              )}
              <div className={`${styles.cardArt} ${styles.cardArtTrain}`} aria-hidden="true">
                <div className={styles.miniTrainWrap}>
                  <LocomotiveArt puffing />
                </div>
                <div className={styles.miniRail} />
              </div>
              <div className={styles.cardFooter}>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>Kereta Zivi</h2>
                  <span className={styles.cardTag}>12 Stasiun Jelajah</span>
                </div>
                <span className={`${styles.cardPlayPill} ${styles.cardPlayTrain}`} aria-hidden="true">
                  <span className={styles.playIcon}><UiIcon name="play" /></span>
                  <span>{trainProgress && !trainProgress.completedOnce && trainProgress.hasInProgress ? 'Lanjut' : 'Main'}</span>
                </span>
              </div>
            </motion.button>

            {/* Kartu 4: Dapur Zivi */}
            <motion.button
              id="menu-card-dapur-zivi"
              type="button"
              className={`${styles.gameCard} ${styles.cardKitchen}`}
              aria-label="Main Dapur Zivi"
              onClick={() => handleOpenGame('/games/dapur-zivi')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.09 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ y: 2, scale: 0.96 }}
            >
              {kitchenProgress && (kitchenProgress.hasInProgress || kitchenProgress.completedOnce) && (
                <ProgressBadge
                  completedOnce={kitchenProgress.completedOnce}
                  label={`${kitchenProgress.completedRecipeCount}/${kitchenProgress.totalRecipes}`}
                  ariaLabel="Progres dapur tersimpan"
                />
              )}
              <div className={`${styles.cardArt} ${styles.cardArtKitchen}`} aria-hidden="true">
                <div className={styles.miniKitchenRow}>
                  <div className={styles.miniKitchenHat}>
                    <KitchenIcon name="chef-hat" />
                  </div>
                  <div className={styles.miniKitchenDish}>
                    <DishArt recipe={RECIPES[8]} doneness={1} sparkle />
                  </div>
                </div>
              </div>
              <div className={styles.cardFooter}>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>Dapur Zivi</h2>
                  <span className={styles.cardTag}>12 Resep Masak</span>
                </div>
                <span className={`${styles.cardPlayPill} ${styles.cardPlayKitchen}`} aria-hidden="true">
                  <span className={styles.playIcon}><UiIcon name="play" /></span>
                  <span>{kitchenProgress && !kitchenProgress.completedOnce && kitchenProgress.hasInProgress ? 'Lanjut' : 'Main'}</span>
                </span>
              </div>
            </motion.button>

            {/* Kartu 5: Laut Zivi */}
            <motion.button
              id="menu-card-laut-zivi"
              type="button"
              className={`${styles.gameCard} ${styles.cardOcean}`}
              aria-label="Main Laut Zivi"
              onClick={() => handleOpenGame('/games/laut-zivi')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.12 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ y: 2, scale: 0.96 }}
            >
              {oceanProgress && (oceanProgress.hasInProgress || oceanProgress.completedOnce) && (
                <ProgressBadge
                  completedOnce={oceanProgress.completedOnce}
                  label={`${oceanProgress.completedZoneCount}/${oceanProgress.totalZones}`}
                  ariaLabel="Progres laut tersimpan"
                />
              )}
              <div className={`${styles.cardArt} ${styles.cardArtOcean}`} aria-hidden="true">
                <div className={styles.miniOceanRow}>
                  <div className={styles.miniOceanCoral}>
                    <GardenDecorArt id="fan-coral" />
                  </div>
                  <div className={styles.miniOceanFish}>
                    <SeaCreatureArt id="clownfish" />
                  </div>
                  <div className={styles.miniOceanTurtle}>
                    <SeaCreatureArt id="turtle" />
                  </div>
                </div>
              </div>
              <div className={styles.cardFooter}>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>Laut Zivi</h2>
                  <span className={styles.cardTag}>Jelajah &amp; Taman Karang</span>
                </div>
                <span className={`${styles.cardPlayPill} ${styles.cardPlayOcean}`} aria-hidden="true">
                  <span className={styles.playIcon}><UiIcon name="play" /></span>
                  <span>{oceanProgress && !oceanProgress.completedOnce && oceanProgress.hasInProgress ? 'Lanjut' : 'Main'}</span>
                </span>
              </div>
            </motion.button>

            {/* Kartu 6: Bengkel Zivi */}
            <motion.button
              id="menu-card-bengkel-zivi"
              type="button"
              className={`${styles.gameCard} ${styles.cardWorkshop}`}
              aria-label="Main Bengkel Zivi"
              onClick={() => handleOpenGame('/games/bengkel-zivi')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.15 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ y: 2, scale: 0.96 }}
            >
              {workshopProgress && (workshopProgress.hasInProgress || workshopProgress.completedOnce) && (
                <ProgressBadge
                  completedOnce={workshopProgress.completedOnce}
                  label={`${workshopProgress.completedVehicleCount}/${workshopProgress.totalVehicles}`}
                  ariaLabel="Progres bengkel tersimpan"
                />
              )}
              <div className={`${styles.cardArt} ${styles.cardArtWorkshop}`} aria-hidden="true">
                <div className={styles.miniWorkshopRow}>
                  <div className={styles.miniWorkshopTool}>
                    <WorkshopIcon name="wrench" />
                  </div>
                  <div className={styles.miniWorkshopVehicle}>
                    <VehicleArt vehicle={VEHICLE_MAP['pemadam']} showAllWheels lightsOn />
                  </div>
                </div>
              </div>
              <div className={styles.cardFooter}>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>Bengkel Zivi</h2>
                  <span className={styles.cardTag}>12 Kendaraan Seru</span>
                </div>
                <span className={`${styles.cardPlayPill} ${styles.cardPlayWorkshop}`} aria-hidden="true">
                  <span className={styles.playIcon}><UiIcon name="play" /></span>
                  <span>{workshopProgress && !workshopProgress.completedOnce && workshopProgress.hasInProgress ? 'Lanjut' : 'Main'}</span>
                </span>
              </div>
            </motion.button>

            {/* Kartu 7: Kebun Bunga Zivi */}
            <motion.button
              id="menu-card-kebun-bunga-zivi"
              type="button"
              className={`${styles.gameCard} ${styles.cardGarden}`}
              aria-label="Main Kebun Bunga Zivi"
              onClick={() => handleOpenGame('/games/kebun-bunga-zivi')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.18 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ y: 2, scale: 0.96 }}
            >
              {gardenProgress && (gardenProgress.hasInProgress || gardenProgress.completedOnce) && (
                <ProgressBadge
                  completedOnce={gardenProgress.completedOnce}
                  label={`${gardenProgress.completedChapterCount}/${gardenProgress.totalChapters}`}
                  ariaLabel="Progres kebun bunga tersimpan"
                />
              )}
              <div className={`${styles.cardArt} ${styles.cardArtGarden}`} aria-hidden="true">
                <div className={styles.miniGardenButterfly}>
                  <ButterflySvg color="#FFB833" />
                </div>
                <div className={styles.miniGardenRow}>
                  <div className={styles.miniFlower}><FlowerIconArt flowerId="mawar" withStem /></div>
                  <div className={styles.miniFlowerTall}><FlowerIconArt flowerId="matahari" withStem /></div>
                  <div className={styles.miniFlower}><FlowerIconArt flowerId="pelangi" withStem /></div>
                </div>
              </div>
              <div className={styles.cardFooter}>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>Kebun Bunga Zivi</h2>
                  <span className={styles.cardTag}>12 Bunga &amp; Buket</span>
                </div>
                <span className={`${styles.cardPlayPill} ${styles.cardPlayGarden}`} aria-hidden="true">
                  <span className={styles.playIcon}><UiIcon name="play" /></span>
                  <span>{gardenProgress && !gardenProgress.completedOnce && gardenProgress.hasInProgress ? 'Lanjut' : 'Main'}</span>
                </span>
              </div>
            </motion.button>

            {/* Kartu 8: Angkasa Zivi */}
            <motion.button
              id="menu-card-angkasa-zivi"
              type="button"
              className={`${styles.gameCard} ${styles.cardSpace}`}
              aria-label="Main Angkasa Zivi"
              onClick={() => handleOpenGame('/games/angkasa-zivi')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.21 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ y: 2, scale: 0.96 }}
            >
              {spaceProgress && (spaceProgress.hasInProgress || spaceProgress.completedOnce) && (
                <ProgressBadge
                  completedOnce={spaceProgress.completedOnce}
                  label={`${spaceProgress.completedPlanetCount}/${spaceProgress.totalPlanets}`}
                  ariaLabel="Progres angkasa tersimpan"
                />
              )}
              <div className={`${styles.cardArt} ${styles.cardArtSpace}`} aria-hidden="true">
                <div className={styles.miniSpaceStars} />
                <div className={styles.miniSpaceRow}>
                  <div className={styles.miniRocket}>
                    <RocketArt orientation="right" thrusting />
                  </div>
                  <div className={styles.miniPlanet}>
                    <PlanetArt planet={PLANET_MAP['saturnus-cincin']} sparkle />
                  </div>
                </div>
              </div>
              <div className={styles.cardFooter}>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>Angkasa Zivi</h2>
                  <span className={styles.cardTag}>12 Planet Ajaib</span>
                </div>
                <span className={`${styles.cardPlayPill} ${styles.cardPlaySpace}`} aria-hidden="true">
                  <span className={styles.playIcon}><UiIcon name="play" /></span>
                  <span>{spaceProgress && !spaceProgress.completedOnce && spaceProgress.hasInProgress ? 'Lanjut' : 'Main'}</span>
                </span>
              </div>
            </motion.button>

            {/* Kartu 9: Studio Lukis Zivi */}
            <motion.button
              id="menu-card-studio-lukis-zivi"
              type="button"
              className={`${styles.gameCard} ${styles.cardStudio}`}
              aria-label="Main Studio Lukis Zivi"
              onClick={() => handleOpenGame('/games/studio-lukis-zivi')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.24 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ y: 2, scale: 0.96 }}
            >
              {studioProgress && (studioProgress.hasInProgress || studioProgress.completedOnce) && (
                <ProgressBadge
                  completedOnce={studioProgress.completedOnce}
                  label={`${studioProgress.completedThemeCount}/${studioProgress.totalThemes}`}
                  ariaLabel="Progres studio lukis tersimpan"
                />
              )}
              <div className={`${styles.cardArt} ${styles.cardArtStudio}`} aria-hidden="true">
                <div className={styles.miniPaintDots}>
                  <span /><span /><span /><span /><span />
                </div>
                <div className={styles.miniStudioRow}>
                  <div className={styles.miniStudioIcon}>
                    <StudioIcon name="themes" />
                  </div>
                  <div className={styles.miniStudioSticker}>
                    <StudioStickerArt id="rainbow" />
                  </div>
                  <div className={styles.miniStudioBrush}>
                    <StudioIcon name="draw" />
                  </div>
                </div>
              </div>
              <div className={styles.cardFooter}>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>Studio Lukis Zivi</h2>
                  <span className={styles.cardTag}>12 Kanvas Lukis</span>
                </div>
                <span className={`${styles.cardPlayPill} ${styles.cardPlayStudio}`} aria-hidden="true">
                  <span className={styles.playIcon}><UiIcon name="play" /></span>
                  <span>{studioProgress && !studioProgress.completedOnce && studioProgress.hasInProgress ? 'Lanjut' : 'Main'}</span>
                </span>
              </div>
            </motion.button>
          </div>
        </div>
      </section>
    </main>
  );
};
