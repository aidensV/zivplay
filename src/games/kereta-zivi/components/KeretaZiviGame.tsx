/* ZivPlay — Kereta Jelajah Zivi: komponen utama permainan */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { UiIcon, ZiviArt, type ZiviMood } from '../../../shared/art/sharedArt';
import { audioManager } from '../../../shared/audio/audioManager';
import { HudControls } from '../../../shared/components/HudControls';
import { setPageMeta } from '../../../shared/utils/pageMeta';
import { RouteMap } from '../art/RouteMap';
import { LocomotiveArt, ModeIconArt, StationStampArt } from '../art/TrainArt';
import { TrainScenery } from '../art/TrainScenery';
import { trainAudio } from '../audio/trainAudio';
import { MODE_META, ROUNDS_PER_STATION, STATIONS, getStationByIndex } from '../logic/trainData';
import {
  advanceAfterStationComplete,
  canAcceptTrainTap,
  createInitialTrainProgress,
  getRoundData,
  getRoundMode,
  getRoundTargetActions,
  recordCorrectStep,
  recordGentleMiss,
  restartFullJourney,
  startStationPlay,
  summarizeTrainProgress
} from '../logic/trainRules';
import { clearTrainProgress, loadTrainProgress, saveTrainProgress } from '../logic/trainStorage';
import type { RoundMode, TrainProgressState } from '../logic/types';
import { RoundBoard } from './RoundBoards';
import styles from '../styles/keretaZivi.module.css';

function playModeSuccessSfx(mode: RoundMode): void {
  switch (mode) {
    case 'track':
      trainAudio.play('clack');
      break;
    case 'passenger':
      trainAudio.play('bell');
      break;
    case 'cargo':
      trainAudio.play('chug');
      break;
    case 'pattern':
      audioManager.playPop();
      break;
    case 'count':
      trainAudio.play('punch');
      break;
    case 'signal':
      trainAudio.play('switch');
      break;
  }
}

export const KeretaZiviGame: React.FC = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<TrainProgressState>(
    () => loadTrainProgress() ?? createInitialTrainProgress()
  );
  const [muted, setMuted] = useState(() => audioManager.isMuted());
  const [ziviMood, setZiviMood] = useState<ZiviMood>('wave');
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [roundBurstKey, setRoundBurstKey] = useState(0);
  const [replayPulseKey, setReplayPulseKey] = useState(0);
  const [busy, setBusy] = useState(false);

  const lastTapAtRef = useRef(0);
  const moodTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const roundFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const station = useMemo(() => getStationByIndex(progress.stationIndex), [progress.stationIndex]);
  const summary = useMemo(() => summarizeTrainProgress(progress), [progress]);
  const activeMode = useMemo(
    () => getRoundMode(progress.stationIndex, progress.roundIndex),
    [progress.stationIndex, progress.roundIndex]
  );
  const activeRoundData = useMemo(
    () => getRoundData(progress.stationIndex, progress.roundIndex),
    [progress.stationIndex, progress.roundIndex]
  );
  const activeTargetCount = useMemo(
    () => getRoundTargetActions(progress.stationIndex, progress.roundIndex),
    [progress.stationIndex, progress.roundIndex]
  );

  // Autosave setiap ada perubahan state progres
  useEffect(() => {
    saveTrainProgress(progress);
  }, [progress]);

  useEffect(() => {
    setPageMeta(
      'Kereta Jelajah Zivi — ZivPlay',
      'Petualangan kereta 12 stasiun ramah anak usia 4 tahun prabaca bersama Zivi.'
    );
    audioManager.init();
    trainAudio.init();
    const unsubscribe = audioManager.subscribe((snap) => {
      setMuted(snap.muted);
    });
    return () => {
      unsubscribe();
      if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      if (roundFlashTimerRef.current) clearTimeout(roundFlashTimerRef.current);
      trainAudio.stopAll();
      audioManager.stopAll();
    };
  }, []);

  const flashMood = useCallback((mood: ZiviMood, durationMs = 900) => {
    setZiviMood(mood);
    if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
    moodTimerRef.current = setTimeout(() => {
      setZiviMood('idle');
    }, durationMs);
  }, []);

  // Narasi singkat saat masuk layar bermain atau ganti ronde
  useEffect(() => {
    if (progress.screen !== 'play') return;
    const text = MODE_META[activeMode].voice;
    audioManager.setLastText(text);
    if (progress.roundStep === 0 && !muted) {
      audioManager.speak(text);
    }
  }, [progress.screen, progress.stationIndex, progress.roundIndex, activeMode, muted, progress.roundStep]);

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
    trainAudio.stopAll();
    audioManager.stopSpeech();
    if (progress.screen === 'play' || progress.screen === 'station-complete') {
      setProgress((prev) => ({ ...prev, screen: 'map', updatedAt: Date.now() }));
      return;
    }
    navigate('/');
  };

  const handleExitToMenu = () => {
    audioManager.unlock();
    audioManager.playTap();
    trainAudio.stopAll();
    audioManager.stopSpeech();
    navigate('/');
  };

  const handleReplayHint = () => {
    audioManager.unlock();
    setReplayPulseKey((k) => k + 1);
    const text =
      progress.screen === 'play'
        ? MODE_META[activeMode].voice
        : progress.screen === 'map'
          ? 'Ketuk stasiun untuk berangkat!'
          : station.welcomeVoice;
    audioManager.setLastText(text);
    const spoken = audioManager.replay();
    if (!spoken) {
      trainAudio.play('whistle');
    }
    flashMood('guide', 1000);
  };

  const handleStartOrResume = () => {
    audioManager.unlock();
    trainAudio.play('whistle');
    setProgress((prev) => {
      if (prev.completedOnce) {
        return { ...prev, screen: 'map', updatedAt: Date.now() };
      }
      return startStationPlay(prev, prev.stationIndex, Date.now());
    });
    flashMood('happy', 1000);
  };

  const handleOpenMap = () => {
    audioManager.unlock();
    audioManager.playTap();
    setProgress((prev) => ({ ...prev, screen: 'map', updatedAt: Date.now() }));
  };

  const handleSelectStation = (stationIndex: number) => {
    audioManager.unlock();
    trainAudio.play('horn');
    const st = getStationByIndex(stationIndex);
    audioManager.speak(st.welcomeVoice);
    setProgress((prev) => startStationPlay(prev, stationIndex, Date.now()));
    flashMood('happy', 900);
  };

  const handleCorrectStep = useCallback(
    (stepId: string, voiceFeedback?: string) => {
      const now = Date.now();
      if (!canAcceptTrainTap({ busy, now, lastTapAt: lastTapAtRef.current })) return;
      lastTapAtRef.current = now;
      audioManager.unlock();

      const result = recordCorrectStep(progress, stepId, now);
      setProgress(result.next);

      if (result.stationCompleted) {
        setBusy(true);
        trainAudio.play('stamp');
        audioManager.playFanfare();
        flashMood('celebrate', 1800);
        if (roundFlashTimerRef.current) clearTimeout(roundFlashTimerRef.current);
        roundFlashTimerRef.current = setTimeout(() => {
          setBusy(false);
        }, 280);
      } else if (result.roundCompleted) {
        setBusy(true);
        setRoundBurstKey((k) => k + 1);
        audioManager.playSuccess();
        trainAudio.play('whistle');
        flashMood('celebrate', 1100);
        if (roundFlashTimerRef.current) clearTimeout(roundFlashTimerRef.current);
        roundFlashTimerRef.current = setTimeout(() => {
          setBusy(false);
        }, 260);
      } else {
        playModeSuccessSfx(activeMode);
        if (voiceFeedback && !muted) {
          audioManager.speak(voiceFeedback);
        }
        flashMood('happy', 700);
      }
    },
    [busy, progress, activeMode, muted, flashMood]
  );

  const handleGentleMiss = useCallback(
    (choiceId: string) => {
      const now = Date.now();
      if (!canAcceptTrainTap({ busy, now, lastTapAt: lastTapAtRef.current, cooldownMs: 140 })) {
        return;
      }
      lastTapAtRef.current = now;
      audioManager.unlock();
      audioManager.playGentleHint();
      setProgress((prev) => recordGentleMiss(prev, now));
      setShakingId(choiceId);
      flashMood('thinking', 700);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = setTimeout(() => {
        setShakingId((cur) => (cur === choiceId ? null : cur));
      }, 360);
    },
    [busy, flashMood]
  );

  const handleNextAfterStation = () => {
    audioManager.unlock();
    trainAudio.play('whistle');
    setProgress((prev) => advanceAfterStationComplete(prev, Date.now()));
    flashMood('happy', 1000);
  };

  const handleReplayFullJourney = () => {
    audioManager.unlock();
    clearTrainProgress();
    trainAudio.play('whistle');
    const fresh = restartFullJourney(Date.now());
    setProgress(fresh);
    saveTrainProgress(fresh);
    flashMood('wave', 1100);
  };

  const progressPill = (
    <div className={styles.hudProgress} aria-label={`Stasiun ${progress.stationIndex + 1} dari ${STATIONS.length}`}>
      <span className={styles.hudStampMini}>
        <StationStampArt stationId={station.id} color={station.badgeColor} />
      </span>
      <span className={styles.hudProgressText}>
        {progress.screen === 'map'
          ? `${summary.completedStationCount}/${STATIONS.length}`
          : `${progress.stationIndex + 1}/${STATIONS.length}`}
      </span>
      {progress.screen === 'play' && (
        <span className={styles.hudDots} aria-hidden="true">
          {Array.from({ length: ROUNDS_PER_STATION }, (_, r) => (
            <span
              key={r}
              className={`${styles.hudDot} ${r < progress.roundIndex ? styles.hudDotDone : ''} ${
                r === progress.roundIndex ? styles.hudDotActive : ''
              }`}
            />
          ))}
        </span>
      )}
    </div>
  );

  return (
    <main id="kereta-zivi-app" className={styles.app} aria-label="Kereta Jelajah Zivi">
      <div className={styles.backdrop} aria-hidden="true">
        <TrainScenery station={station} />
      </div>

      <HudControls
        showHome
        showReplay={progress.screen !== 'complete'}
        muted={muted}
        replayPulseKey={replayPulseKey}
        homeIcon={<UiIcon name={progress.screen === 'play' ? 'menu' : 'home'} />}
        homeLabel={progress.screen === 'play' ? 'Peta stasiun' : 'Kembali ke beranda'}
        homeTitle={progress.screen === 'play' ? 'Peta' : 'Beranda'}
        replayIcon={<UiIcon name="replay" />}
        soundIcon={<UiIcon name={muted ? 'sound-off' : 'sound-on'} />}
        progressBar={progress.screen === 'play' || progress.screen === 'map' ? progressPill : undefined}
        onHome={progress.screen === 'intro' || progress.screen === 'complete' ? handleExitToMenu : handleHome}
        onReplay={handleReplayHint}
        onToggleSound={handleToggleSound}
      />

      <AnimatePresence mode="wait">
        {progress.screen === 'intro' && (
          <motion.section
            key="screen-intro"
            className={`${styles.centerStage} ${styles.introStage}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <div className={styles.introHero}>
              <div className={styles.introTrainWrap}>
                <LocomotiveArt accent={station.accent} accentDark={station.accentDark} puffing />
              </div>
              <div className={styles.introZiviWrap}>
                <ZiviArt mood={ziviMood} />
              </div>
            </div>

            <div className={styles.titleCard}>
              <span className={styles.stationPill}>12 Stasiun · 60 Ronde</span>
              <h1 className={styles.mainTitle}>Kereta Jelajah Zivi</h1>
              {summary.hasInProgress && (
                <div className={styles.resumeBadge}>
                  <span className={styles.hudStampMini}>
                    <StationStampArt stationId={station.id} color={station.badgeColor} />
                  </span>
                  <span>
                    Stasiun {progress.stationIndex + 1}/12 · Ronde {progress.roundIndex + 1}/5
                  </span>
                </div>
              )}
              <div className={styles.introActions}>
                <motion.button
                  id="btn-train-start"
                  type="button"
                  className={styles.primaryBtn}
                  onClick={handleStartOrResume}
                  whileHover={{ y: -3, scale: 1.03 }}
                  whileTap={{ y: 2, scale: 0.96 }}
                >
                  <span className={styles.btnSvg}><UiIcon name="play" /></span>
                  <span>
                    {summary.completedOnce
                      ? 'Jelajah'
                      : summary.hasInProgress
                        ? 'Lanjut'
                        : 'Main'}
                  </span>
                </motion.button>

                <motion.button
                  id="btn-train-map"
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={handleOpenMap}
                  whileHover={{ y: -2 }}
                  whileTap={{ y: 2, scale: 0.96 }}
                >
                  <span className={styles.btnSvg}><UiIcon name="menu" /></span>
                  <span>Peta</span>
                </motion.button>

                {(summary.hasInProgress || summary.completedOnce) && (
                  <motion.button
                    id="btn-train-restart-intro"
                    type="button"
                    className={styles.ghostBtn}
                    onClick={handleReplayFullJourney}
                    whileTap={{ scale: 0.95 }}
                    aria-label="Ulangi perjalanan dari awal"
                  >
                    <span className={styles.btnSvg}><UiIcon name="again" /></span>
                    <span>Ulang</span>
                  </motion.button>
                )}
              </div>
            </div>
          </motion.section>
        )}

        {progress.screen === 'map' && (
          <motion.section
            key="screen-map"
            className={styles.mapStage}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <div className={styles.mapHeader}>
              <h2 className={styles.mapTitle}>Peta Perjalanan Zivi</h2>
              <span className={styles.mapSubPill}>
                {summary.completedStationCount}/{STATIONS.length} Stempel · {summary.completedRoundCount}/{summary.totalRounds} Ronde
              </span>
            </div>
            <RouteMap progress={progress} onSelectStation={handleSelectStation} />
          </motion.section>
        )}

        {progress.screen === 'play' && (
          <motion.section
            key={`screen-play-${progress.stationIndex}-${progress.roundIndex}`}
            className={styles.playStage}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.24 }}
          >
            <div className={styles.playHeader}>
              <div className={styles.modeBanner}>
                <span className={styles.modeIconBox}>
                  <ModeIconArt mode={activeMode} />
                </span>
                <div className={styles.modeText}>
                  <span className={styles.stationMiniName}>{station.shortName}</span>
                  <strong className={styles.modeTitle}>{MODE_META[activeMode].label}</strong>
                </div>
              </div>

              <div className={styles.stepPill} aria-label={`Langkah ${progress.roundStep} dari ${activeTargetCount}`}>
                <span className={styles.stepStar}><UiIcon name="star" /></span>
                <span>
                  {progress.roundStep}/{activeTargetCount}
                </span>
              </div>
            </div>

            <div className={styles.playCard}>
              <RoundBoard
                roundData={activeRoundData}
                roundStep={progress.roundStep}
                roundCompletedIds={progress.roundCompletedIds}
                gentleMissStreak={progress.gentleMissStreak}
                shakingId={shakingId}
                onCorrect={handleCorrectStep}
                onMiss={handleGentleMiss}
              />
            </div>

            {/* Zivi kecil pemandu di sudut bawah tanpa mengganggu area sentuh */}
            <div className={styles.guideCorner} aria-hidden="true">
              <div className={styles.guideZivi}>
                <ZiviArt mood={ziviMood} />
              </div>
            </div>

            {/* Kilau lembut saat ronde selesai */}
            <AnimatePresence>
              {roundBurstKey > 0 && (
                <motion.div
                  key={`burst-${roundBurstKey}`}
                  className={styles.sparkleOverlay}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: [0, 1, 0], scale: [0.7, 1.15, 1.3] }}
                  transition={{ duration: 0.55 }}
                  aria-hidden="true"
                >
                  <UiIcon name="star" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        )}

        {progress.screen === 'station-complete' && (
          <motion.section
            key={`screen-station-done-${station.id}`}
            className={styles.centerStage}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          >
            <div className={styles.celebrationCard}>
              <div className={styles.celebVisual}>
                <motion.div
                  className={styles.bigStamp}
                  initial={{ scale: 1.8, rotate: -18, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 340, damping: 18 }}
                >
                  <StationStampArt stationId={station.id} color={station.badgeColor} />
                </motion.div>

                <div className={styles.celebTrainRow}>
                  <div className={styles.celebTrain}>
                    <LocomotiveArt accent={station.accent} accentDark={station.accentDark} puffing />
                  </div>
                  <div className={styles.celebZivi}>
                    <ZiviArt mood="celebrate" />
                  </div>
                </div>
              </div>

              <div className={styles.celebBody}>
                <h2 className={styles.celebTitle}>Hore! {station.shortName} Selesai!</h2>
                <span className={styles.stationPill}>
                  Stempel {summary.completedStationCount}/{STATIONS.length}
                </span>

                <div className={styles.introActions}>
                  <motion.button
                    id="btn-train-next-station"
                    type="button"
                    className={styles.primaryBtn}
                    onClick={handleNextAfterStation}
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ y: 2, scale: 0.96 }}
                  >
                    <span className={styles.btnSvg}><UiIcon name="next" /></span>
                    <span>{progress.stationIndex >= STATIONS.length - 1 ? 'Pesta!' : 'Lanjut'}</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={handleOpenMap}
                    whileTap={{ scale: 0.96 }}
                  >
                    <span className={styles.btnSvg}><UiIcon name="menu" /></span>
                    <span>Peta</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {progress.screen === 'complete' && (
          <motion.section
            key="screen-complete"
            className={styles.centerStage}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className={styles.finaleCard}>
              <div className={styles.finaleHeader}>
                <div className={styles.finaleZivi}>
                  <ZiviArt mood="celebrate" />
                </div>
                <h2 className={styles.celebTitle}>Hebat! Semua 12 Stasiun Selesai!</h2>
                <span className={styles.stationPill}>
                  {summary.completedStationCount}/12 Stempel · {summary.totalActionsCompleted} Aksi
                </span>

                <div className={styles.introActions}>
                  <motion.button
                    id="btn-train-play-again"
                    type="button"
                    className={styles.primaryBtn}
                    onClick={handleReplayFullJourney}
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ y: 2, scale: 0.96 }}
                  >
                    <span className={styles.btnSvg}><UiIcon name="again" /></span>
                    <span>Main Lagi</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={handleOpenMap}
                    whileTap={{ scale: 0.96 }}
                  >
                    <span className={styles.btnSvg}><UiIcon name="menu" /></span>
                    <span>Lihat Peta</span>
                  </motion.button>
                </div>
              </div>

              <div className={styles.passportGrid} aria-label="Koleksi 12 stempel stasiun">
                {STATIONS.map((st) => (
                  <div key={st.id} className={styles.passportStamp} title={st.name}>
                    <StationStampArt stationId={st.id} color={st.badgeColor} />
                  </div>
                ))}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
};
