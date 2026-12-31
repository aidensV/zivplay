/* ZivPlay — Kebun Bunga Zivi: komponen utama permainan berkebun ramah anak 4 tahun prabaca */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { UiIcon, ZiviArt, type ZiviMood } from '../../../shared/art/sharedArt';
import { audioManager } from '../../../shared/audio/audioManager';
import { HudControls } from '../../../shared/components/HudControls';
import { setPageMeta } from '../../../shared/utils/pageMeta';
import { BouquetGalleryView } from '../art/BouquetGalleryView';
import { BouquetArt, ButterflySvg, FlowerIconArt } from '../art/FlowerArt';
import { GardenIcon, type GardenIconName } from '../art/GardenIcons';
import { GardenScenery } from '../art/GardenScenery';
import { gardenAudio } from '../audio/gardenAudio';
import {
  FLOWERS,
  GARDEN_STAGE_META,
  GARDEN_STAGE_ORDER,
  STAGES_PER_CHAPTER,
  getFlowerByIndex
} from '../logic/gardenData';
import {
  addDraftBouquetItem,
  advanceAfterChapterComplete,
  canAcceptGardenTap,
  createInitialGardenProgress,
  finalizeBouquetChapter,
  getGardenStageData,
  getGardenStageMode,
  isChapterUnlocked,
  recordGardenStageStep,
  restartGardenJourney,
  setBouquetRibbon,
  setBouquetWrap,
  setGardenBedStyle,
  startChapterPlay,
  summarizeGardenProgress,
  undoDraftBouquetItem
} from '../logic/gardenRules';
import { loadGardenProgress, saveGardenProgress } from '../logic/gardenStorage';
import type {
  BedStyleId,
  BouquetCharmId,
  FlowerId,
  GardenProgressState,
  GardenStageMode,
  RibbonColorId,
  WrapColorId
} from '../logic/types';
import { GardenStageBoard } from './GardenStageBoards';
import styles from '../styles/kebunBungaZivi.module.css';

function playStageSfx(mode: GardenStageMode): void {
  switch (mode) {
    case 'design':
      gardenAudio.play('dig');
      break;
    case 'plant':
      gardenAudio.play('seed');
      break;
    case 'water':
      gardenAudio.play('bloom');
      break;
    case 'pollinate':
      gardenAudio.play('pollen');
      break;
    case 'bouquet':
      gardenAudio.play('clip');
      break;
  }
}

export const KebunBungaZiviGame: React.FC = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<GardenProgressState>(
    () => loadGardenProgress() ?? createInitialGardenProgress()
  );
  const [muted, setMuted] = useState(() => audioManager.isMuted());
  const [ziviMood, setZiviMood] = useState<ZiviMood>('wave');
  const [replayPulseKey, setReplayPulseKey] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const [busy, setBusy] = useState(false);

  const lastTapAtRef = useRef(0);
  const moodTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flower = useMemo(() => getFlowerByIndex(progress.chapterIndex), [progress.chapterIndex]);
  const summary = useMemo(() => summarizeGardenProgress(progress), [progress]);
  const activeMode = useMemo(
    () => getGardenStageMode(progress.chapterIndex, progress.stageIndex),
    [progress.chapterIndex, progress.stageIndex]
  );
  const activeStageData = useMemo(
    () => getGardenStageData(progress.chapterIndex, progress.stageIndex),
    [progress.chapterIndex, progress.stageIndex]
  );

  // Autosave setiap aksi
  useEffect(() => {
    saveGardenProgress(progress);
  }, [progress]);

  useEffect(() => {
    setPageMeta(
      'Kebun Bunga Zivi — ZivPlay',
      'Permainan merancang kebun, menanam, menyiram hingga mekar, membantu kupu-kupu menyerbuki, dan merangkai buket ramah anak 4 tahun prabaca.'
    );
    audioManager.init();
    gardenAudio.init();
    const unsub = audioManager.subscribe((snap) => setMuted(snap.muted));
    return () => {
      unsub();
      if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
      if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
      gardenAudio.stopAll();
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
    const text = GARDEN_STAGE_META[activeMode].voice;
    audioManager.setLastText(text);
    if (progress.stageStep === 0 && progress.draftBouquetItems.length === 0 && !muted) {
      audioManager.speak(text);
    }
  }, [
    progress.screen,
    progress.chapterIndex,
    progress.stageIndex,
    progress.stageStep,
    progress.draftBouquetItems.length,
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
    gardenAudio.stopAll();
    audioManager.stopSpeech();
    setShowHelp(false);
    if (progress.screen === 'play' || progress.screen === 'chapter-complete' || progress.screen === 'gallery') {
      setProgress((prev) => ({ ...prev, screen: 'chapters', updatedAt: Date.now() }));
      return;
    }
    navigate('/');
  };

  const handleExitToMenu = () => {
    audioManager.unlock();
    audioManager.playTap();
    gardenAudio.stopAll();
    audioManager.stopSpeech();
    navigate('/');
  };

  const handleReplayHint = () => {
    audioManager.unlock();
    setReplayPulseKey((k) => k + 1);
    const text =
      progress.screen === 'play'
        ? GARDEN_STAGE_META[activeMode].voice
        : progress.screen === 'gallery'
          ? 'Ketuk buket bunga buatanmu untuk melihat lebih dekat!'
          : progress.screen === 'chapters'
            ? 'Pilih bunga yang mau kamu tanam!'
            : flower.welcomeVoice;
    audioManager.setLastText(text);
    const ok = audioManager.replay();
    if (!ok) gardenAudio.play('pollen');
    flashMood('guide', 900);
  };

  const handleStartOrResume = () => {
    audioManager.unlock();
    gardenAudio.play('bloom');
    setProgress((prev) => {
      if (prev.completedOnce) return { ...prev, screen: 'chapters', updatedAt: Date.now() };
      return startChapterPlay(prev, prev.chapterIndex, Date.now());
    });
    flashMood('happy', 900);
  };

  const handleSelectChapter = (idx: number, forceRestart = false) => {
    audioManager.unlock();
    gardenAudio.play('seed');
    audioManager.speak(getFlowerByIndex(idx).welcomeVoice);
    setProgress((prev) => startChapterPlay(prev, idx, Date.now(), forceRestart));
    flashMood('happy', 900);
  };

  const handleCompleteStep = useCallback(
    (stepId: string, feedback?: string) => {
      const now = Date.now();
      if (!canAcceptGardenTap({ busy, now, lastTapAt: lastTapAtRef.current })) return;
      lastTapAtRef.current = now;
      audioManager.unlock();

      const res = recordGardenStageStep(progress, stepId, now);
      setProgress(res.next);

      if (res.stageCompleted) {
        setBusy(true);
        gardenAudio.play('bloom');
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

  const handleSelectBedStyle = (style: BedStyleId) => {
    audioManager.unlock();
    gardenAudio.play('dig');
    setProgress((prev) => setGardenBedStyle(prev, style, Date.now()));
  };

  const handleSelectBouquetPick = (pick: { kind: 'flower' | 'charm'; itemId: FlowerId | BouquetCharmId }) => {
    audioManager.unlock();
    audioManager.playTap();
    setProgress((prev) => ({ ...prev, selectedBouquetPick: pick, updatedAt: Date.now() }));
  };

  const handleSetWrapColor = (wrap: WrapColorId) => {
    audioManager.unlock();
    gardenAudio.play('ribbon');
    setProgress((prev) => setBouquetWrap(prev, wrap, Date.now()));
  };

  const handleSetRibbonColor = (ribbon: RibbonColorId) => {
    audioManager.unlock();
    gardenAudio.play('ribbon');
    setProgress((prev) => setBouquetRibbon(prev, ribbon, Date.now()));
  };

  const handleAddBouquetItem = (
    kind: 'flower' | 'charm',
    itemId: FlowerId | BouquetCharmId,
    xPct: number,
    yPct: number
  ) => {
    audioManager.unlock();
    gardenAudio.play('clip');
    setProgress((prev) => addDraftBouquetItem(prev, kind, itemId, xPct, yPct, Date.now()));
  };

  const handleUndoBouquetItem = () => {
    audioManager.unlock();
    audioManager.playPop();
    setProgress((prev) => undoDraftBouquetItem(prev, Date.now()));
  };

  const handleSaveBouquet = () => {
    audioManager.unlock();
    const res = finalizeBouquetChapter(progress, Date.now());
    setProgress(res.next);
    gardenAudio.play('chime');
    audioManager.playFanfare();
    flashMood('celebrate', 1600);
  };

  const handleNextChapter = () => {
    audioManager.unlock();
    gardenAudio.play('bloom');
    setProgress((prev) => advanceAfterChapterComplete(prev, Date.now()));
    flashMood('happy', 800);
  };

  const handleReplayAll = () => {
    audioManager.unlock();
    gardenAudio.play('chime');
    setProgress((prev) => restartGardenJourney(Date.now(), prev.savedBouquets));
    flashMood('celebrate', 1000);
  };

  const progressBar =
    progress.screen === 'play' ? (
      <div className={styles.stageProgressPill} aria-label="Tahap berkebun">
        <span className={styles.stageBadgeName}>{flower.shortName}</span>
        <div className={styles.stageDotsRow}>
          {GARDEN_STAGE_ORDER.map((mode, idx) => {
            const done = idx < progress.stageIndex;
            const active = idx === progress.stageIndex;
            return (
              <span
                key={mode}
                className={`${styles.stageChip} ${done ? styles.stageChipDone : ''} ${active ? styles.stageChipActive : ''}`}
                style={active ? { background: GARDEN_STAGE_META[mode].color } : undefined}
                title={GARDEN_STAGE_META[mode].shortLabel}
              >
                <GardenIcon name={GARDEN_STAGE_META[mode].icon as GardenIconName} />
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
          <GardenIcon name="help" />
        </button>
      </div>
    ) : undefined;

  return (
    <main id="kebun-bunga-zivi-app" className={styles.app} aria-label="Kebun Bunga Zivi">
      <div className={styles.backdrop} aria-hidden="true">
        <GardenScenery
          skyTop={flower.skyTop}
          skyBottom={flower.skyBottom}
          accent={flower.accent}
        />
      </div>

      <HudControls
        showHome
        showReplay={progress.screen !== 'intro'}
        muted={muted}
        replayPulseKey={replayPulseKey}
        homeIcon={<UiIcon name="home" />}
        homeLabel={progress.screen === 'play' ? 'Daftar kebun' : 'Kembali ke beranda'}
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
                  <h1 className={styles.introTitle}>Kebun Bunga Zivi</h1>
                  <p className={styles.introSub}>Tanam, siram, bantu kupu-kupu, dan rangkai 12 buket!</p>
                  <div className={styles.introFlowersRow} aria-hidden="true">
                    <span className={styles.introFlowerMini}><FlowerIconArt flowerId="mawar" withStem /></span>
                    <span className={styles.introFlowerMini}><FlowerIconArt flowerId="matahari" withStem /></span>
                    <span className={styles.introFlowerMini}><ButterflySvg color="#FF8AB8" /></span>
                    <span className={styles.introFlowerMini}><FlowerIconArt flowerId="tulip" withStem /></span>
                  </div>
                  <div className={styles.introBtns}>
                    <button type="button" className={styles.primaryBtn} onClick={handleStartOrResume}>
                      <span className={styles.btnInlineIcon}><UiIcon name="play" /></span>
                      <span>{summary.hasInProgress ? 'Lanjut' : 'Main!'}</span>
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => setProgress((prev) => ({ ...prev, screen: 'chapters', updatedAt: Date.now() }))}
                    >
                      <span className={styles.btnInlineIcon}><GardenIcon name="list" /></span>
                      <span>12 Bunga</span>
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => setProgress((prev) => ({ ...prev, screen: 'gallery', updatedAt: Date.now() }))}
                    >
                      <span className={styles.btnInlineIcon}><GardenIcon name="gallery" /></span>
                      <span>Buket</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* ---------- PILIH BUNGA / KEBUN ---------- */}
          {progress.screen === 'chapters' && (
            <motion.section
              key="chapters"
              className={styles.chaptersSection}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <div className={styles.sectionHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>Pilih Bunga</h2>
                  <span className={styles.sectionSub}>
                    Mekar {summary.completedChapterCount}/{summary.totalChapters} • {summary.totalActionsCompleted}/{summary.totalMeaningfulActions} aksi
                  </span>
                </div>
                <div className={styles.headerBtns}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'gallery', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><GardenIcon name="gallery" /></span>
                    <span>Buket ({summary.savedBouquetCount})</span>
                  </button>
                  <button type="button" className={styles.secondaryBtn} onClick={handleExitToMenu}>
                    <span className={styles.btnInlineIcon}><UiIcon name="home" /></span>
                    <span>Beranda</span>
                  </button>
                </div>
              </div>

              <div className={styles.chaptersGrid}>
                {FLOWERS.map((f, idx) => {
                  const unlocked = isChapterUnlocked(progress, idx);
                  const done = progress.completedChapters.includes(f.id);
                  const isCurrent = progress.chapterIndex === idx && !done && summary.hasInProgress;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      disabled={!unlocked}
                      className={`${styles.chapterCard} ${done ? styles.chapterCardDone : ''} ${isCurrent ? styles.chapterCardActive : ''} ${!unlocked ? styles.chapterCardLocked : ''}`}
                      onClick={() => handleSelectChapter(idx, done)}
                      aria-label={f.name}
                    >
                      <div className={styles.chapterArt}>
                        <FlowerIconArt flowerId={f.id} withStem />
                      </div>
                      <span className={styles.cardName}>{f.shortName}</span>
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

          {/* ---------- GALERI BUKET ---------- */}
          {progress.screen === 'gallery' && (
            <motion.div
              key="gallery"
              className={styles.fullPane}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <BouquetGalleryView
                savedBouquets={progress.savedBouquets}
                onOpenChapter={(idx) => handleSelectChapter(idx)}
                onBack={() => setProgress((prev) => ({ ...prev, screen: 'chapters', updatedAt: Date.now() }))}
              />
            </motion.div>
          )}

          {/* ---------- BERMAIN ---------- */}
          {progress.screen === 'play' && (
            <motion.section
              key={`play-${progress.chapterIndex}-${progress.stageIndex}`}
              className={styles.playSection}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22 }}
            >
              <div className={styles.guideBar}>
                <div className={styles.guideZivi}><ZiviArt mood={ziviMood} /></div>
                <span className={styles.guideText}>
                  {GARDEN_STAGE_META[activeMode].shortLabel}: {flower.name}
                </span>
                <span className={styles.guideStepPill}>
                  {progress.stageIndex + 1}/{STAGES_PER_CHAPTER}
                </span>
              </div>

              <GardenStageBoard
                stageData={activeStageData}
                flower={flower}
                progress={progress}
                onCompleteStep={handleCompleteStep}
                onSelectBedStyle={handleSelectBedStyle}
                onSelectBouquetPick={handleSelectBouquetPick}
                onSetWrapColor={handleSetWrapColor}
                onSetRibbonColor={handleSetRibbonColor}
                onAddBouquetItem={handleAddBouquetItem}
                onUndoBouquetItem={handleUndoBouquetItem}
                onSaveBouquet={handleSaveBouquet}
                onFlutterSfx={() => gardenAudio.play('flutter')}
                onWaterSfx={() => gardenAudio.play('water')}
              />
            </motion.section>
          )}

          {/* ---------- SELESAI 1 BUKET ---------- */}
          {progress.screen === 'chapter-complete' && (
            <motion.section
              key="chapter-complete"
              className={styles.celebrateSection}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.celebrateCard}>
                <div className={styles.celebrateZivi}><ZiviArt mood="celebrate" /></div>
                <h2 className={styles.celebrateTitle}>Buket {flower.name} Tersimpan!</h2>
                <div className={styles.celebrateBouquet}>
                  <BouquetArt
                    wrapColor={progress.draftWrapColor}
                    ribbonColor={progress.draftRibbonColor}
                    items={progress.draftBouquetItems}
                  />
                </div>
                <div className={styles.introBtns}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'gallery', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><GardenIcon name="gallery" /></span>
                    <span>Galeri Buket</span>
                  </button>
                  <button type="button" className={styles.primaryBtn} onClick={handleNextChapter}>
                    <span>{progress.chapterIndex >= FLOWERS.length - 1 ? 'Lihat Pesta!' : 'Bunga Berikut!'}</span>
                    <span className={styles.btnInlineIcon}><UiIcon name="next" /></span>
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {/* ---------- TAMAT 12 BUNGA ---------- */}
          {progress.screen === 'complete' && (
            <motion.section
              key="complete"
              className={styles.celebrateSection}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className={styles.celebrateCard}>
                <div className={styles.celebrateZivi}><ZiviArt mood="celebrate" /></div>
                <h2 className={styles.celebrateTitle}>Kebun Bunga Zivi Mekar Semua!</h2>
                <p className={styles.introSub}>Tukang kebun cilik hebat! Semua 12 buket bunga tersimpan cantik!</p>
                <div className={styles.finaleGrid}>
                  {FLOWERS.slice(0, 6).map((f) => {
                    const snap = progress.savedBouquets[f.id];
                    return (
                      <div key={f.id} className={styles.finaleMini}>
                        <BouquetArt
                          wrapColor={snap?.wrapColor ?? f.defaultWrap}
                          ribbonColor={snap?.ribbonColor ?? f.defaultRibbon}
                          items={snap?.items ?? []}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className={styles.introBtns}>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'gallery', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><GardenIcon name="gallery" /></span>
                    <span>Galeri Buket</span>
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

      {/* Modal Bantuan */}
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
                <GardenIcon name={GARDEN_STAGE_META[activeMode].icon as GardenIconName} />
              </div>
              <h3 className={styles.helpTitle}>{GARDEN_STAGE_META[activeMode].shortLabel}</h3>
              <p className={styles.helpDesc}>{GARDEN_STAGE_META[activeMode].voice}</p>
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
