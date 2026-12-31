/* ZivPlay — Bengkel Zivi: komponen utama permainan merakit kendaraan ramah anak 4 tahun prabaca */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { UiIcon, ZiviArt, type ZiviMood } from '../../../shared/art/sharedArt';
import { audioManager } from '../../../shared/audio/audioManager';
import { HudControls } from '../../../shared/components/HudControls';
import { setPageMeta } from '../../../shared/utils/pageMeta';
import { GarageParadeView } from '../art/GarageParadeView';
import { VehicleArt } from '../art/VehicleArt';
import { WorkshopIcon, type WorkshopIconName } from '../art/WorkshopIcons';
import { WorkshopScenery } from '../art/WorkshopScenery';
import { workshopAudio } from '../audio/workshopAudio';
import {
  STAGES_PER_VEHICLE,
  STAGE_META,
  STAGE_ORDER,
  VEHICLES,
  getVehicleByIndex
} from '../logic/workshopData';
import {
  addDraftSticker,
  advanceAfterVehicleComplete,
  applyPaintColor,
  canAcceptWorkshopTap,
  completePaintStage,
  createInitialWorkshopProgress,
  getWorkshopStageData,
  getWorkshopStageMode,
  isVehicleUnlocked,
  recordWorkshopGentleMiss,
  recordWorkshopStageStep,
  restartWorkshopJourney,
  startVehiclePlay,
  summarizeWorkshopProgress,
  undoDraftSticker
} from '../logic/workshopRules';
import { loadWorkshopProgress, saveWorkshopProgress } from '../logic/workshopStorage';
import type {
  PaintColorId,
  StickerId,
  WashToolId,
  WheelStyleId,
  WorkshopProgressState,
  WorkshopStageMode
} from '../logic/types';
import { WorkshopStageBoard } from './WorkshopStageBoards';
import styles from '../styles/bengkelZivi.module.css';

function playStageSfx(mode: WorkshopStageMode): void {
  switch (mode) {
    case 'assemble':
      workshopAudio.play('clank');
      break;
    case 'wheels':
      workshopAudio.play('ratchet');
      break;
    case 'wash':
      workshopAudio.play('scrub');
      break;
    case 'paint':
      workshopAudio.play('sticker');
      break;
    case 'tune':
      workshopAudio.play('rev');
      break;
  }
}

export const BengkelZiviGame: React.FC = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<WorkshopProgressState>(
    () => loadWorkshopProgress() ?? createInitialWorkshopProgress()
  );
  const [muted, setMuted] = useState(() => audioManager.isMuted());
  const [ziviMood, setZiviMood] = useState<ZiviMood>('wave');
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [replayPulseKey, setReplayPulseKey] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const [busy, setBusy] = useState(false);

  const lastTapAtRef = useRef(0);
  const moodTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const vehicle = useMemo(() => getVehicleByIndex(progress.vehicleIndex), [progress.vehicleIndex]);
  const summary = useMemo(() => summarizeWorkshopProgress(progress), [progress]);
  const activeMode = useMemo(
    () => getWorkshopStageMode(progress.vehicleIndex, progress.stageIndex),
    [progress.vehicleIndex, progress.stageIndex]
  );
  const activeStageData = useMemo(
    () => getWorkshopStageData(progress.vehicleIndex, progress.stageIndex),
    [progress.vehicleIndex, progress.stageIndex]
  );

  // Autosave setiap perubahan progres
  useEffect(() => {
    saveWorkshopProgress(progress);
  }, [progress]);

  useEffect(() => {
    setPageMeta(
      'Bengkel Zivi — ZivPlay',
      'Permainan merakit, memasang roda, mencuci, mengecat, dan meluncurkan 12 kendaraan ramah anak 4 tahun prabaca.'
    );
    audioManager.init();
    workshopAudio.init();
    const unsub = audioManager.subscribe((snap) => setMuted(snap.muted));
    return () => {
      unsub();
      if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
      workshopAudio.stopAll();
      audioManager.stopAll();
    };
  }, []);

  const flashMood = useCallback((mood: ZiviMood, ms = 900) => {
    setZiviMood(mood);
    if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
    moodTimerRef.current = setTimeout(() => setZiviMood('idle'), ms);
  }, []);

  useEffect(() => {
    if (progress.screen !== 'play') return;
    const text = STAGE_META[activeMode].voice;
    audioManager.setLastText(text);
    if (progress.stageStep === 0 && progress.draftStickers.length === 0 && !muted) {
      audioManager.speak(text);
    }
  }, [
    progress.screen,
    progress.vehicleIndex,
    progress.stageIndex,
    progress.stageStep,
    progress.draftStickers.length,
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
    workshopAudio.stopAll();
    audioManager.stopSpeech();
    setShowHelp(false);
    if (progress.screen === 'play' || progress.screen === 'vehicle-complete') {
      setProgress((prev) => ({ ...prev, screen: 'vehicles', updatedAt: Date.now() }));
      return;
    }
    if (progress.screen === 'garage') {
      setProgress((prev) => ({ ...prev, screen: 'vehicles', updatedAt: Date.now() }));
      return;
    }
    navigate('/');
  };

  const handleExitToMenu = () => {
    audioManager.unlock();
    audioManager.playTap();
    workshopAudio.stopAll();
    audioManager.stopSpeech();
    navigate('/');
  };

  const handleReplayHint = () => {
    audioManager.unlock();
    setReplayPulseKey((k) => k + 1);
    const text =
      progress.screen === 'play'
        ? STAGE_META[activeMode].voice
        : progress.screen === 'garage'
          ? 'Ketuk kendaraanmu untuk membunyikan klakson!'
          : progress.screen === 'vehicles'
            ? 'Pilih kendaraan yang mau kamu bangun!'
            : vehicle.welcomeVoice;
    audioManager.setLastText(text);
    const ok = audioManager.replay();
    if (!ok) workshopAudio.play('honk');
    flashMood('guide', 900);
  };

  const handleStartOrResume = () => {
    audioManager.unlock();
    workshopAudio.play('honk');
    setProgress((prev) => {
      if (prev.completedOnce) return { ...prev, screen: 'vehicles', updatedAt: Date.now() };
      return startVehiclePlay(prev, prev.vehicleIndex, Date.now());
    });
    flashMood('happy', 900);
  };

  const handleSelectVehicle = (idx: number, forceRestart = false) => {
    audioManager.unlock();
    workshopAudio.play('clank');
    audioManager.speak(getVehicleByIndex(idx).welcomeVoice);
    setProgress((prev) => startVehiclePlay(prev, idx, Date.now(), forceRestart));
    flashMood('happy', 900);
  };

  const handleCompleteStep = useCallback(
    (stepId: string, feedback?: string) => {
      const now = Date.now();
      if (!canAcceptWorkshopTap({ busy, now, lastTapAt: lastTapAtRef.current })) return;
      lastTapAtRef.current = now;
      audioManager.unlock();

      const res = recordWorkshopStageStep(progress, stepId, now);
      setProgress(res.next);

      if (res.vehicleCompleted) {
        workshopAudio.play('tada');
        audioManager.playFanfare();
        flashMood('celebrate', 1600);
      } else if (res.stageCompleted) {
        setBusy(true);
        workshopAudio.play('honk');
        audioManager.playSuccess();
        flashMood('celebrate', 1000);
        if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
        busyTimerRef.current = setTimeout(() => setBusy(false), 260);
      } else {
        playStageSfx(activeMode);
        if (feedback && !muted) audioManager.speak(feedback);
        flashMood('happy', 600);
      }
    },
    [busy, progress, activeMode, muted, flashMood]
  );

  const handleGentleMiss = useCallback(
    (choiceId: string) => {
      const now = Date.now();
      if (!canAcceptWorkshopTap({ busy, now, lastTapAt: lastTapAtRef.current, cooldownMs: 140 })) return;
      lastTapAtRef.current = now;
      audioManager.unlock();
      audioManager.playGentleHint();
      setProgress((prev) => recordWorkshopGentleMiss(prev, now));
      setShakingId(choiceId);
      flashMood('thinking', 700);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = setTimeout(() => {
        setShakingId((cur) => (cur === choiceId ? null : cur));
      }, 340);
    },
    [busy, flashMood]
  );

  const handleSelectWheelStyle = (style: WheelStyleId) => {
    audioManager.unlock();
    workshopAudio.play('clank');
    setProgress((prev) => ({ ...prev, selectedWheelStyle: style, updatedAt: Date.now() }));
  };

  const handleSelectWashTool = (tool: WashToolId) => {
    audioManager.unlock();
    workshopAudio.play(tool === 'hose' ? 'splash' : 'scrub');
    setProgress((prev) => ({ ...prev, selectedWashTool: tool, updatedAt: Date.now() }));
  };

  const handlePaintColor = (color: PaintColorId) => {
    audioManager.unlock();
    workshopAudio.play('spray');
    setProgress((prev) => applyPaintColor(prev, color, Date.now()));
    flashMood('happy', 500);
  };

  const handleSelectSticker = (sticker: StickerId) => {
    audioManager.unlock();
    audioManager.playTap();
    setProgress((prev) => ({ ...prev, selectedSticker: sticker, updatedAt: Date.now() }));
  };

  const handlePlaceSticker = (sticker: StickerId, xPct: number, yPct: number) => {
    audioManager.unlock();
    workshopAudio.play('sticker');
    setProgress((prev) => addDraftSticker(prev, sticker, xPct, yPct, Date.now()));
  };

  const handleUndoSticker = () => {
    audioManager.unlock();
    audioManager.playPop();
    setProgress((prev) => undoDraftSticker(prev, Date.now()));
  };

  const handleFinishPaint = () => {
    audioManager.unlock();
    const res = completePaintStage(progress, Date.now());
    setProgress(res.next);
    workshopAudio.play('honk');
    audioManager.playSuccess();
    flashMood('celebrate', 900);
  };

  const handleTuneFeedback = (kind: string) => {
    audioManager.unlock();
    workshopAudio.play(kind === 'horn' ? 'honk' : kind === 'shine' ? 'sticker' : 'rev');
  };

  const handleNextVehicle = () => {
    audioManager.unlock();
    workshopAudio.play('honk');
    setProgress((prev) => advanceAfterVehicleComplete(prev, Date.now()));
    flashMood('happy', 800);
  };

  const handleReplayAll = () => {
    audioManager.unlock();
    workshopAudio.play('tada');
    setProgress((prev) => restartWorkshopJourney(Date.now(), prev.savedVehicles));
    flashMood('celebrate', 1000);
  };

  const progressBar =
    progress.screen === 'play' ? (
      <div className={styles.stageProgressPill} aria-label="Tahap merakit">
        <span className={styles.stageBadgeName}>{vehicle.shortName}</span>
        <div className={styles.stageDotsRow}>
          {STAGE_ORDER.map((mode, idx) => {
            const done = idx < progress.stageIndex;
            const active = idx === progress.stageIndex;
            return (
              <span
                key={mode}
                className={`${styles.stageChip} ${done ? styles.stageChipDone : ''} ${active ? styles.stageChipActive : ''}`}
                style={active ? { background: STAGE_META[mode].color } : undefined}
                title={STAGE_META[mode].shortLabel}
              >
                <WorkshopIcon name={STAGE_META[mode].hintIcon as WorkshopIconName} />
              </span>
            );
          })}
        </div>
        <button
          type="button"
          className={styles.helpChipBtn}
          onClick={() => {
            setShowHelp(true);
            handleReplayHint();
          }}
          aria-label="Bantuan"
          title="Bantuan"
        >
          <WorkshopIcon name="help" />
        </button>
      </div>
    ) : undefined;

  return (
    <main id="bengkel-zivi-app" className={styles.app} aria-label="Bengkel Zivi">
      <div className={styles.backdrop} aria-hidden="true">
        <WorkshopScenery
          wallTop={vehicle.wallTop}
          wallBottom={vehicle.wallBottom}
          accent={vehicle.accent}
        />
      </div>

      <HudControls
        showHome
        showReplay={progress.screen !== 'intro'}
        muted={muted}
        replayPulseKey={replayPulseKey}
        homeIcon={<UiIcon name="home" />}
        homeLabel={progress.screen === 'play' ? 'Daftar kendaraan' : 'Kembali ke beranda'}
        homeTitle={progress.screen === 'play' ? 'Pilih' : 'Beranda'}
        replayIcon={<UiIcon name="replay" />}
        soundIcon={<UiIcon name={muted ? 'sound-off' : 'sound-on'} />}
        progressBar={progressBar}
        onHome={handleHome}
        onReplay={handleReplayHint}
        onToggleSound={handleToggleSound}
      />

      <div className={styles.viewport}>
        <AnimatePresence mode="wait">
          {/* ---------- INTRO ---------- */}
          {progress.screen === 'intro' && (
            <motion.section
              key="intro"
              className={styles.introSection}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <div className={styles.introCard}>
                <div className={styles.introLeft}>
                  <div className={styles.introMascot}>
                    <ZiviArt mood={ziviMood} />
                  </div>
                </div>
                <div className={styles.introRight}>
                  <span className={styles.introBadge}>ZivPlay</span>
                  <h1 className={styles.introTitle}>Bengkel Zivi</h1>
                  <p className={styles.introSub}>Rakit, pasang roda, cuci, dan hias 12 kendaraan!</p>
                  <div className={styles.introPreview}>
                    <VehicleArt vehicle={VEHICLES[0]} />
                  </div>
                  <div className={styles.introBtns}>
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={handleStartOrResume}
                    >
                      <span className={styles.btnInlineIcon}><UiIcon name="play" /></span>
                      <span>{summary.hasInProgress ? 'Lanjut' : 'Main!'}</span>
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => setProgress((prev) => ({ ...prev, screen: 'vehicles', updatedAt: Date.now() }))}
                    >
                      <span className={styles.btnInlineIcon}><WorkshopIcon name="list" /></span>
                      <span>12 Mobil</span>
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => setProgress((prev) => ({ ...prev, screen: 'garage', updatedAt: Date.now() }))}
                    >
                      <span className={styles.btnInlineIcon}><WorkshopIcon name="garage" /></span>
                      <span>Garasi</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* ---------- PILIH KENDARAAN ---------- */}
          {progress.screen === 'vehicles' && (
            <motion.section
              key="vehicles"
              className={styles.vehiclesSection}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <div className={styles.sectionHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>Pilih Kendaraan</h2>
                  <span className={styles.sectionSub}>
                    Selesai {summary.completedVehicleCount}/{summary.totalVehicles} • {summary.totalActionsCompleted}/{summary.totalMeaningfulActions} aksi
                  </span>
                </div>
                <div className={styles.garageControls}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'garage', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><WorkshopIcon name="garage" /></span>
                    <span>Garasi ({summary.savedVehicleCount})</span>
                  </button>
                  <button type="button" className={styles.secondaryBtn} onClick={handleExitToMenu}>
                    <span className={styles.btnInlineIcon}><UiIcon name="home" /></span>
                    <span>Beranda</span>
                  </button>
                </div>
              </div>

              <div className={styles.vehiclesGrid}>
                {VEHICLES.map((v, idx) => {
                  const unlocked = isVehicleUnlocked(progress, idx);
                  const done = progress.completedVehicles.includes(v.id);
                  const snap = progress.savedVehicles[v.id];
                  const isCurrent = progress.vehicleIndex === idx && !done && summary.hasInProgress;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={!unlocked}
                      className={`${styles.vehicleCard} ${done ? styles.vehicleCardDone : ''} ${isCurrent ? styles.vehicleCardActive : ''} ${!unlocked ? styles.vehicleCardLocked : ''}`}
                      onClick={() => handleSelectVehicle(idx, done)}
                      aria-label={v.name}
                    >
                      <div className={styles.vehicleCardArt}>
                        <VehicleArt
                          vehicle={v}
                          paintColor={snap?.paintColor}
                          wheelStyle={snap?.wheelStyle}
                          stickers={snap?.stickers}
                          silhouetteOnly={!unlocked}
                        />
                      </div>
                      <span className={styles.vehicleCardName}>{v.shortName}</span>
                      {done && (
                        <span className={styles.cardCornerBadge} aria-hidden="true">
                          <UiIcon name="check" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* ---------- GARASI BERGERAK ---------- */}
          {progress.screen === 'garage' && (
            <motion.div
              key="garage"
              className={styles.fullPane}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <GarageParadeView
                savedVehicles={progress.savedVehicles}
                onHonk={(name) => {
                  audioManager.unlock();
                  workshopAudio.play('honk');
                  if (!muted) audioManager.speak(`Tin tin! ${name}!`);
                }}
                onSelectVehicle={(idx) => handleSelectVehicle(idx)}
                onBack={() => setProgress((prev) => ({ ...prev, screen: 'vehicles', updatedAt: Date.now() }))}
              />
            </motion.div>
          )}

          {/* ---------- BERMAIN ---------- */}
          {progress.screen === 'play' && (
            <motion.section
              key={`play-${progress.vehicleIndex}-${progress.stageIndex}`}
              className={styles.playSection}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22 }}
            >
              <div className={styles.guideBar}>
                <div className={styles.guideZivi}><ZiviArt mood={ziviMood} /></div>
                <span className={styles.guideText}>
                  {STAGE_META[activeMode].shortLabel}: {vehicle.name}
                </span>
                <span className={styles.guideStepPill}>
                  {progress.stageIndex + 1}/{STAGES_PER_VEHICLE}
                </span>
              </div>

              <WorkshopStageBoard
                stageData={activeStageData}
                vehicle={vehicle}
                progress={progress}
                shakingId={shakingId}
                onCompleteStep={handleCompleteStep}
                onGentleMiss={handleGentleMiss}
                onSelectWheelStyle={handleSelectWheelStyle}
                onSelectWashTool={handleSelectWashTool}
                onPaintColor={handlePaintColor}
                onSelectSticker={handleSelectSticker}
                onPlaceSticker={handlePlaceSticker}
                onUndoSticker={handleUndoSticker}
                onFinishPaint={handleFinishPaint}
                onTuneFeedback={handleTuneFeedback}
              />
            </motion.section>
          )}

          {/* ---------- SELESAI 1 KENDARAAN ---------- */}
          {progress.screen === 'vehicle-complete' && (
            <motion.section
              key="vehicle-complete"
              className={styles.celebrateSection}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.celebrateCard}>
                <div className={styles.celebrateZivi}><ZiviArt mood="celebrate" /></div>
                <h2 className={styles.celebrateTitle}>Hebat! {vehicle.name} Siap!</h2>
                <div className={styles.celebrateVehicle}>
                  <VehicleArt
                    vehicle={vehicle}
                    paintColor={progress.draftPaintColor}
                    wheelStyle={progress.selectedWheelStyle}
                    stickers={progress.draftStickers}
                    spinningWheels
                    lightsOn
                  />
                </div>
                <div className={styles.introBtns}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'garage', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><WorkshopIcon name="garage" /></span>
                    <span>Lihat di Garasi</span>
                  </button>
                  <button type="button" className={styles.primaryBtn} onClick={handleNextVehicle}>
                    <span>{progress.vehicleIndex >= VEHICLES.length - 1 ? 'Lihat Pesta!' : 'Kendaraan Berikut!'}</span>
                    <span className={styles.btnInlineIcon}><UiIcon name="next" /></span>
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {/* ---------- TAMAT 12 KENDARAAN ---------- */}
          {progress.screen === 'complete' && (
            <motion.section
              key="complete"
              className={styles.celebrateSection}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className={styles.celebrateCard}>
                <div className={styles.celebrateZivi}><ZiviArt mood="celebrate" /></div>
                <h2 className={styles.celebrateTitle}>Semua 12 Kendaraan Selesai!</h2>
                <p className={styles.introSub}>Montir cilik hebat! Semua kendaraan siap melaju di Garasi Jalan!</p>
                <div className={styles.finaleGrid}>
                  {VEHICLES.slice(0, 6).map((v) => (
                    <div key={v.id} className={styles.finaleMini}>
                      <VehicleArt
                        vehicle={v}
                        paintColor={progress.savedVehicles[v.id]?.paintColor}
                        wheelStyle={progress.savedVehicles[v.id]?.wheelStyle}
                        stickers={progress.savedVehicles[v.id]?.stickers}
                      />
                    </div>
                  ))}
                </div>
                <div className={styles.introBtns}>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'garage', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><WorkshopIcon name="garage" /></span>
                    <span>Garasi Jalan!</span>
                  </button>
                  <button type="button" className={styles.secondaryBtn} onClick={handleReplayAll}>
                    <span className={styles.btnInlineIcon}><UiIcon name="again" /></span>
                    <span>Main Lagi</span>
                  </button>
                  <button type="button" className={styles.secondaryBtn} onClick={handleExitToMenu}>
                    <span className={styles.btnInlineIcon}><UiIcon name="home" /></span>
                    <span>Beranda</span>
                  </button>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* Modal Bantuan Ramah Prabaca */}
      <AnimatePresence>
        {showHelp && (
          <motion.div
            className={styles.helpBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowHelp(false)}
          >
            <motion.div
              className={styles.helpModal}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.helpIconBig}>
                <WorkshopIcon name={STAGE_META[activeMode].hintIcon as WorkshopIconName} />
              </div>
              <h3 className={styles.helpTitle}>{STAGE_META[activeMode].shortLabel}</h3>
              <p className={styles.helpDesc}>{STAGE_META[activeMode].voice}</p>
              <div className={styles.introBtns}>
                <button type="button" className={styles.secondaryBtn} onClick={handleReplayHint}>
                  <span className={styles.btnInlineIcon}><UiIcon name="replay" /></span>
                  <span>Dengar Lagi</span>
                </button>
                <button type="button" className={styles.primaryBtn} onClick={() => setShowHelp(false)}>
                  <span>Mengerti!</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};
