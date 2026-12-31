/* ZivPlay — Angkasa Zivi: komponen utama petualangan roket anak 4 tahun prabaca */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { UiIcon, ZiviArt, type ZiviMood } from '../../../shared/art/sharedArt';
import { audioManager } from '../../../shared/audio/audioManager';
import { HudControls } from '../../../shared/components/HudControls';
import { setPageMeta } from '../../../shared/utils/pageMeta';
import { CollectionView } from '../art/CollectionView';
import { CreatureArt } from '../art/CreatureArt';
import { PlanetArt } from '../art/PlanetArt';
import { SpaceIcon } from '../art/SpaceIcons';
import { SpaceScenery } from '../art/SpaceScenery';
import { spaceAudio } from '../audio/spaceAudio';
import {
  PLANETS,
  SPACE_STAGE_META,
  SPACE_STAGE_ORDER,
  STAGES_PER_PLANET,
  getPlanetByIndex
} from '../logic/spaceData';
import {
  addDraftTreasure,
  advanceAfterPlanetComplete,
  canAcceptSpaceTap,
  createInitialSpaceProgress,
  finalizePlanetCollection,
  getSpaceStageData,
  getSpaceStageMode,
  getSpaceStageTargetActions,
  isPlanetUnlocked,
  moveRocketOnly,
  recordSpaceGentleMiss,
  recordSpaceStageStep,
  restartSpaceJourney,
  startPlanetPlay,
  summarizeSpaceProgress,
  undoDraftTreasure
} from '../logic/spaceRules';
import { loadSpaceProgress, saveSpaceProgress } from '../logic/spaceStorage';
import type { SpaceProgressState, SpaceStageMode, TreasureId } from '../logic/types';
import { SpaceStageBoard } from './SpaceStages';
import styles from '../styles/angkasaZivi.module.css';

function playSpaceStepSfx(mode: SpaceStageMode): void {
  switch (mode) {
    case 'launch':
      spaceAudio.play('load');
      break;
    case 'fly':
      spaceAudio.play('ring');
      break;
    case 'constellation':
      spaceAudio.play('twinkle');
      break;
    case 'creature':
      spaceAudio.play('reveal');
      break;
    case 'collect':
      spaceAudio.play('collect');
      break;
  }
}

export const AngkasaZiviGame: React.FC = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<SpaceProgressState>(
    () => loadSpaceProgress() ?? createInitialSpaceProgress()
  );
  const [muted, setMuted] = useState(() => audioManager.isMuted());
  const [ziviMood, setZiviMood] = useState<ZiviMood>('wave');
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [replayPulseKey, setReplayPulseKey] = useState(0);
  const [busy, setBusy] = useState(false);

  const lastTapAtRef = useRef(0);
  const moodTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const planet = useMemo(() => getPlanetByIndex(progress.planetIndex), [progress.planetIndex]);
  const summary = useMemo(() => summarizeSpaceProgress(progress), [progress]);
  const activeMode = useMemo(() => getSpaceStageMode(progress.stageIndex), [progress.stageIndex]);
  const activeStageData = useMemo(
    () => getSpaceStageData(progress.planetIndex, progress.stageIndex),
    [progress.planetIndex, progress.stageIndex]
  );
  const activeTargetCount = useMemo(
    () => getSpaceStageTargetActions(progress.planetIndex, progress.stageIndex),
    [progress.planetIndex, progress.stageIndex]
  );

  // Autosave setiap ada perubahan state progres
  useEffect(() => {
    saveSpaceProgress(progress);
  }, [progress]);

  useEffect(() => {
    setPageMeta(
      'Angkasa Zivi — ZivPlay',
      'Petualangan roket melintasi 12 planet, rasi bintang, dan teman luar angkasa untuk anak usia 4 tahun.'
    );
    audioManager.init();
    spaceAudio.init();
    const unsubscribe = audioManager.subscribe((snap) => setMuted(snap.muted));
    return () => {
      unsubscribe();
      if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
      spaceAudio.stopAll();
      audioManager.stopAll();
    };
  }, []);

  const flashMood = useCallback((mood: ZiviMood, durationMs = 900) => {
    setZiviMood(mood);
    if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
    moodTimerRef.current = setTimeout(() => setZiviMood('idle'), durationMs);
  }, []);

  useEffect(() => {
    if (progress.screen !== 'play') return;
    const text = SPACE_STAGE_META[activeMode].voice;
    audioManager.setLastText(text);
    if (progress.stageStep === 0 && progress.draftTreasures.length === 0 && !muted) {
      audioManager.speak(text);
    }
  }, [
    progress.screen,
    progress.planetIndex,
    progress.stageIndex,
    progress.stageStep,
    progress.draftTreasures.length,
    activeMode,
    muted
  ]);

  const handleToggleSound = () => {
    const nextMuted = audioManager.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) {
      audioManager.unlock();
      audioManager.playTap();
    }
  };

  const handleHome = () => {
    audioManager.unlock();
    audioManager.playTap();
    spaceAudio.stopAll();
    audioManager.stopSpeech();
    if (progress.screen === 'play' || progress.screen === 'planet-complete' || progress.screen === 'collection') {
      setProgress((prev) => ({ ...prev, screen: 'planets', updatedAt: Date.now() }));
      return;
    }
    navigate('/');
  };

  const handleExitToMenu = () => {
    audioManager.unlock();
    audioManager.playTap();
    spaceAudio.stopAll();
    audioManager.stopSpeech();
    navigate('/');
  };

  const handleReplayHint = () => {
    audioManager.unlock();
    setReplayPulseKey((k) => k + 1);
    const text =
      progress.screen === 'play'
        ? SPACE_STAGE_META[activeMode].voice
        : progress.screen === 'collection'
          ? 'Ketuk planet untuk melihat harta orbitmu!'
          : progress.screen === 'planets'
            ? 'Pilih planet yang mau kamu kunjungi!'
            : planet.welcomeVoice;
    audioManager.setLastText(text);
    if (!audioManager.replay()) {
      spaceAudio.play('twinkle');
    }
    flashMood('guide', 1000);
  };

  const handleStartOrResume = () => {
    audioManager.unlock();
    spaceAudio.play('launch');
    setProgress((prev) =>
      prev.completedOnce
        ? { ...prev, screen: 'planets', updatedAt: Date.now() }
        : startPlanetPlay(prev, prev.planetIndex, Date.now())
    );
    flashMood('happy', 900);
  };

  const handleSelectPlanet = (planetIdx: number, forceRestart = false) => {
    audioManager.unlock();
    spaceAudio.play('ring');
    const p = getPlanetByIndex(planetIdx);
    audioManager.speak(p.welcomeVoice);
    setProgress((prev) => startPlanetPlay(prev, planetIdx, Date.now(), forceRestart));
    flashMood('happy', 900);
  };

  const handleCorrectStep = useCallback(
    (stepId: string, feedback?: string) => {
      const now = Date.now();
      if (!canAcceptSpaceTap({ busy, now, lastTapAt: lastTapAtRef.current })) return;
      lastTapAtRef.current = now;
      audioManager.unlock();

      const res = recordSpaceStageStep(progress, stepId, now);
      setProgress(res.next);

      if (res.stageCompleted) {
        setBusy(true);
        spaceAudio.play('collect');
        audioManager.playSuccess();
        flashMood('celebrate', 1000);
        if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
        busyTimerRef.current = setTimeout(() => setBusy(false), 260);
      } else {
        playSpaceStepSfx(activeMode);
        if (feedback && !muted) audioManager.speak(feedback);
        flashMood('happy', 650);
      }
    },
    [busy, progress, activeMode, muted, flashMood]
  );

  const handleGentleMiss = useCallback(
    (choiceId: string) => {
      const now = Date.now();
      if (!canAcceptSpaceTap({ busy, now, lastTapAt: lastTapAtRef.current, cooldownMs: 140 })) return;
      lastTapAtRef.current = now;
      audioManager.unlock();
      audioManager.playGentleHint();
      setProgress((prev) => recordSpaceGentleMiss(prev, now));
      setShakingId(choiceId);
      flashMood('thinking', 700);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = setTimeout(() => {
        setShakingId((cur) => (cur === choiceId ? null : cur));
      }, 340);
    },
    [busy, flashMood]
  );

  const handleMoveRocket = useCallback((xPct: number, yPct: number) => {
    setProgress((prev) => moveRocketOnly(prev, xPct, yPct, Date.now()));
  }, []);

  const handleSelectTreasure = (treasure: TreasureId) => {
    audioManager.unlock();
    audioManager.playTap();
    setProgress((prev) => ({ ...prev, selectedTreasure: treasure, updatedAt: Date.now() }));
  };

  const handlePlaceTreasure = (treasure: TreasureId, xPct: number, yPct: number) => {
    audioManager.unlock();
    spaceAudio.play('collect');
    setProgress((prev) => addDraftTreasure(prev, treasure, xPct, yPct, Date.now()));
    flashMood('happy', 550);
  };

  const handleUndoTreasure = () => {
    audioManager.unlock();
    audioManager.playPop();
    setProgress((prev) => undoDraftTreasure(prev, Date.now()));
  };

  const handleFinishCollect = () => {
    audioManager.unlock();
    const res = finalizePlanetCollection(progress, Date.now());
    setProgress(res.next);
    spaceAudio.play('fanfare');
    audioManager.playFanfare();
    flashMood('celebrate', 1600);
  };

  const handleNextPlanet = () => {
    audioManager.unlock();
    spaceAudio.play('ring');
    setProgress((prev) => advanceAfterPlanetComplete(prev, Date.now()));
    flashMood('happy', 800);
  };

  const handleReplayAll = () => {
    audioManager.unlock();
    spaceAudio.play('fanfare');
    setProgress((prev) => restartSpaceJourney(Date.now(), prev.savedPlanets));
    flashMood('celebrate', 1000);
  };

  const savedCurrentPlanet = progress.savedPlanets[planet.id];

  const hudProgressBar =
    progress.screen === 'play' ? (
      <div className={styles.stageProgressPill} aria-label="Tahap petualangan">
        <span className={styles.stageBadgeName}>{planet.shortName}</span>
        <div className={styles.stageDotsRow}>
          {SPACE_STAGE_ORDER.map((mode, idx) => {
            const done = idx < progress.stageIndex;
            const active = idx === progress.stageIndex;
            return (
              <span
                key={mode}
                className={`${styles.stageChip} ${done ? styles.stageChipDone : ''} ${
                  active ? styles.stageChipActive : ''
                }`}
                style={active ? { background: SPACE_STAGE_META[mode].color } : undefined}
                title={SPACE_STAGE_META[mode].shortLabel}
              >
                <SpaceIcon name={mode} />
              </span>
            );
          })}
        </div>
      </div>
    ) : undefined;

  return (
    <main id="space-app" className={styles.app} aria-label="Angkasa Zivi">
      <div className={styles.backdrop} aria-hidden="true">
        <SpaceScenery planet={planet} />
      </div>

      <HudControls
        showHome
        showReplay={progress.screen !== 'intro'}
        muted={muted}
        replayPulseKey={replayPulseKey}
        homeIcon={<UiIcon name="home" />}
        homeLabel={progress.screen === 'play' ? 'Ke peta planet' : 'Kembali ke beranda'}
        homeTitle={progress.screen === 'play' ? 'Peta Planet' : 'Beranda'}
        replayIcon={<UiIcon name="replay" />}
        soundIcon={<UiIcon name={muted ? 'sound-off' : 'sound-on'} />}
        progressBar={hudProgressBar}
        onHome={handleHome}
        onReplay={handleReplayHint}
        onToggleSound={handleToggleSound}
      />

      <div className={styles.viewport}>
        <AnimatePresence mode="wait">
          {/* ---------- LAYAR PEMBUKA ---------- */}
          {progress.screen === 'intro' && (
            <motion.section
              key="space-intro"
              className={styles.introSection}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.24 }}
            >
              <div className={styles.introCard}>
                <div className={styles.introLeft}>
                  <div className={styles.introZiviWrap}>
                    <ZiviArt mood={ziviMood} />
                    <span className={styles.helmetOverlay} aria-hidden="true">
                      <SpaceIcon name="helmet" />
                    </span>
                  </div>
                </div>
                <div className={styles.introRight}>
                  <span className={styles.introBadge}>12 Planet • 5 Tahap</span>
                  <h1 className={styles.introTitle}>Angkasa Zivi</h1>
                  <p className={styles.introSub}>
                    Luncurkan roket, sambung bintang, dan bantu teman planet!
                  </p>
                  {summary.hasInProgress && (
                    <div className={styles.resumePill}>
                      <span className={styles.tinyIcon}><UiIcon name="star" /></span>
                      <span>
                        Lanjut: {summary.completedPlanetCount}/{summary.totalPlanets} planet selesai
                      </span>
                    </div>
                  )}
                  <div className={styles.introActions}>
                    <motion.button
                      id="btn-space-start"
                      type="button"
                      className={styles.primaryBtn}
                      onClick={handleStartOrResume}
                      whileHover={{ y: -2, scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                    >
                      <span className={styles.btnInlineIcon}><UiIcon name="play" /></span>
                      <span>{summary.hasInProgress ? 'Lanjut Terbang!' : 'Mulai Terbang!'}</span>
                    </motion.button>
                    <button
                      id="btn-space-planets"
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => setProgress((prev) => ({ ...prev, screen: 'planets', updatedAt: Date.now() }))}
                    >
                      <span className={styles.btnInlineIcon}><SpaceIcon name="planets" /></span>
                      <span>Planet</span>
                    </button>
                    <button
                      id="btn-space-collection"
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => setProgress((prev) => ({ ...prev, screen: 'collection', updatedAt: Date.now() }))}
                    >
                      <span className={styles.btnInlineIcon}><SpaceIcon name="album" /></span>
                      <span>Koleksi ({summary.collectedCount})</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* ---------- LAYAR PETA 12 PLANET ---------- */}
          {progress.screen === 'planets' && (
            <motion.section
              key="space-planets"
              className={styles.planetsSection}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <div className={styles.panelHeader}>
                <div className={styles.panelTitleRow}>
                  <span className={styles.headerIcon}>
                    <SpaceIcon name="planets" />
                  </span>
                  <div>
                    <h2 className={styles.panelTitle}>Pilih Planet</h2>
                    <p className={styles.panelSub}>
                      {summary.completedPlanetCount}/{PLANETS.length} selesai
                    </p>
                  </div>
                </div>
                <div className={styles.headerBtnGroup}>
                  <button
                    id="btn-open-collection-from-planets"
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'collection', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><SpaceIcon name="album" /></span>
                    <span>Koleksi ({summary.collectedCount})</span>
                  </button>
                  <button id="btn-space-back-menu" type="button" className={styles.secondaryBtn} onClick={handleExitToMenu}>
                    <span>Menu</span>
                  </button>
                </div>
              </div>

              <div className={styles.planetsGrid}>
                {PLANETS.map((p, idx) => {
                  const unlocked = isPlanetUnlocked(progress, idx);
                  const completed = progress.completedPlanets.includes(p.id);
                  const isCurrent = idx === progress.planetIndex && !completed;
                  const saved = progress.savedPlanets[p.id];
                  return (
                    <motion.button
                      key={p.id}
                      id={`planet-card-${p.id}`}
                      type="button"
                      disabled={!unlocked}
                      className={`${styles.planetCard} ${completed ? styles.planetCardDone : ''} ${
                        isCurrent ? styles.planetCardCurrent : ''
                      } ${!unlocked ? styles.planetCardLocked : ''}`}
                      onClick={() => handleSelectPlanet(idx, completed)}
                      whileHover={unlocked ? { y: -3, scale: 1.02 } : undefined}
                      whileTap={unlocked ? { scale: 0.96 } : undefined}
                    >
                      <div className={styles.planetMiniWrap}>
                        <PlanetArt
                          planet={p}
                          treasures={saved?.treasures ?? []}
                          sparkle={completed}
                          dim={!unlocked}
                        />
                        {!unlocked && (
                          <span className={styles.lockOverlay}>
                            <SpaceIcon name="lock" />
                          </span>
                        )}
                      </div>
                      <span className={styles.orderPill}>#{p.order}</span>
                      <span className={styles.planetCardName}>{p.shortName}</span>
                      {completed && (
                        <span className={styles.doneCheckBadge}>
                          <UiIcon name="check" />
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* ---------- LAYAR KOLEKSI PLANET ---------- */}
          {progress.screen === 'collection' && (
            <motion.div
              key="space-collection"
              className={styles.fullPane}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <CollectionView
                progress={progress}
                onVisitPlanet={(idx) => handleSelectPlanet(idx, true)}
                onBack={() =>
                  setProgress((prev) => ({ ...prev, screen: 'planets', updatedAt: Date.now() }))
                }
              />
            </motion.div>
          )}

          {/* ---------- LAYAR BERMAIN UTAMA ---------- */}
          {progress.screen === 'play' && (
            <motion.section
              key={`space-play-${progress.planetIndex}-${progress.stageIndex}`}
              className={styles.playSection}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.2 }}
            >
              <div className={styles.guideBar}>
                <div className={styles.guideZivi}>
                  <ZiviArt mood={ziviMood} />
                </div>
                <div className={styles.guideSpeech} style={{ borderColor: SPACE_STAGE_META[activeMode].color }}>
                  <span
                    className={styles.stageTagPill}
                    style={{ background: SPACE_STAGE_META[activeMode].color }}
                  >
                    {progress.stageIndex + 1}/{STAGES_PER_PLANET} • {SPACE_STAGE_META[activeMode].shortLabel}
                  </span>
                  <span className={styles.guideText}>{SPACE_STAGE_META[activeMode].voice}</span>
                </div>
                <div className={styles.stepProgressMini}>
                  {Array.from({ length: activeTargetCount }, (_, i) => {
                    const filled =
                      activeMode === 'collect'
                        ? i < progress.draftTreasures.length
                        : i < progress.stageStep;
                    return (
                      <span
                        key={i}
                        className={`${styles.miniStarDot} ${filled ? styles.miniStarFilled : ''}`}
                      />
                    );
                  })}
                </div>
              </div>

              <SpaceStageBoard
                planet={planet}
                data={activeStageData}
                stageStep={progress.stageStep}
                stageCompletedIds={progress.stageCompletedIds}
                gentleMissStreak={progress.gentleMissStreak}
                shakingId={shakingId}
                rocketPos={progress.rocketPos}
                draftTreasures={progress.draftTreasures}
                selectedTreasure={progress.selectedTreasure}
                onCorrectStep={handleCorrectStep}
                onGentleMiss={handleGentleMiss}
                onMoveRocket={handleMoveRocket}
                onFlyBumpSfx={() => spaceAudio.play('bump')}
                onLaunchSfx={() => spaceAudio.play('launch')}
                onSelectTreasure={handleSelectTreasure}
                onPlaceTreasure={handlePlaceTreasure}
                onUndoTreasure={handleUndoTreasure}
                onFinishCollect={handleFinishCollect}
              />
            </motion.section>
          )}

          {/* ---------- LAYAR PLANET SELESAI ---------- */}
          {progress.screen === 'planet-complete' && (
            <motion.section
              key="space-planet-complete"
              className={styles.celebrateSection}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.celebrateCard}>
                <div className={styles.celebrateVisualRow}>
                  <div className={styles.celebratePlanet}>
                    <PlanetArt
                      planet={planet}
                      treasures={savedCurrentPlanet?.treasures ?? progress.draftTreasures}
                      sparkle
                    />
                  </div>
                  <div className={styles.celebrateCreature}>
                    <CreatureArt planet={planet} happy />
                  </div>
                </div>
                <span className={styles.introBadge}>Tersimpan di Koleksi Planet!</span>
                <h2 className={styles.celebrateTitle}>{planet.name}</h2>
                <p className={styles.introSub}>
                  Hebat! Kamu membantu {planet.creatureName} dan memasang{' '}
                  {(savedCurrentPlanet?.treasures ?? progress.draftTreasures).length} harta bintang!
                </p>
                <div className={styles.introActions}>
                  <button id="btn-next-planet" type="button" className={styles.primaryBtn} onClick={handleNextPlanet}>
                    <span>{progress.planetIndex >= PLANETS.length - 1 ? 'Lihat Pesta!' : 'Planet Berikutnya'}</span>
                    <span className={styles.btnInlineIcon}><UiIcon name="next" /></span>
                  </button>
                  <button
                    id="btn-space-complete-collection"
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'collection', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><SpaceIcon name="album" /></span>
                    <span>Koleksi</span>
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {/* ---------- LAYAR TAMAT 12 PLANET ---------- */}
          {progress.screen === 'complete' && (
            <motion.section
              key="space-complete"
              className={styles.celebrateSection}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.celebrateCard}>
                <div className={styles.celebrateZiviLarge}>
                  <ZiviArt mood="celebrate" />
                </div>
                <span className={styles.introBadge}>Penjelajah Bintang Hebat!</span>
                <h2 className={styles.celebrateTitle}>12 Planet Selesai!</h2>
                <p className={styles.introSub}>Semua teman planet dan harta bintang tersimpan di koleksimu!</p>
                <div className={styles.finaleMiniGrid}>
                  {PLANETS.slice(0, 6).map((p) => (
                    <div key={p.id} className={styles.finaleMiniPlanet}>
                      <PlanetArt planet={p} treasures={progress.savedPlanets[p.id]?.treasures ?? []} sparkle />
                    </div>
                  ))}
                </div>
                <div className={styles.introActions}>
                  <button
                    id="btn-space-final-collection"
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'collection', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><SpaceIcon name="album" /></span>
                    <span>Koleksi</span>
                  </button>
                  <button id="btn-space-replay-all" type="button" className={styles.primaryBtn} onClick={handleReplayAll}>
                    <span className={styles.btnInlineIcon}><UiIcon name="again" /></span>
                    <span>Main Lagi</span>
                  </button>
                  <button id="btn-space-back-home" type="button" className={styles.secondaryBtn} onClick={handleExitToMenu}>
                    <span>Menu Utama</span>
                  </button>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
};
