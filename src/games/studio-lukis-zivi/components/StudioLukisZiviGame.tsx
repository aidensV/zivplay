/* ZivPlay — Studio Lukis Zivi: komponen utama permainan melukis anak 4 tahun prabaca */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { UiIcon, ZiviArt, type ZiviMood } from '../../../shared/art/sharedArt';
import { audioManager } from '../../../shared/audio/audioManager';
import { HudControls } from '../../../shared/components/HudControls';
import { setPageMeta } from '../../../shared/utils/pageMeta';
import { ArtworkPreview } from '../art/ArtworkPreview';
import { GalleryView } from '../art/GalleryView';
import { StudioIcon } from '../art/StudioIcons';
import { StudioScenery } from '../art/StudioScenery';
import { studioAudio } from '../audio/studioAudio';
import {
  ART_THEMES,
  STAGES_PER_THEME,
  STUDIO_STAGE_META,
  STUDIO_STAGE_ORDER,
  getThemeByIndex
} from '../logic/studioData';
import {
  advanceAfterArtComplete,
  advanceStudioStage,
  applyFillRegion,
  commitFreehandStroke,
  createEmptyArtwork,
  createInitialStudioProgress,
  finalizeArtworkToGallery,
  getStudioStageMode,
  getStudioStageTargetActions,
  isThemeUnlocked,
  placeStamp,
  placeSticker,
  restartStudioJourney,
  selectBadge,
  selectFrameStyle,
  startThemePlay,
  summarizeStudioProgress,
  undoLastCanvasAction
} from '../logic/studioRules';
import { loadStudioProgress, saveStudioProgress } from '../logic/studioStorage';
import type { StudioProgressState } from '../logic/types';
import { StudioCanvas } from './StudioCanvas';
import styles from '../styles/studioLukis.module.css';

export const StudioLukisZiviGame: React.FC = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<StudioProgressState>(
    () => loadStudioProgress() ?? createInitialStudioProgress()
  );
  const [muted, setMuted] = useState(() => audioManager.isMuted());
  const [ziviMood, setZiviMood] = useState<ZiviMood>('wave');
  const [replayPulseKey, setReplayPulseKey] = useState(0);

  const theme = useMemo(() => getThemeByIndex(progress.themeIndex), [progress.themeIndex]);
  const summary = useMemo(() => summarizeStudioProgress(progress), [progress]);
  const activeMode = useMemo(() => getStudioStageMode(progress.stageIndex), [progress.stageIndex]);
  const activeTargetCount = useMemo(
    () => getStudioStageTargetActions(progress.themeIndex, progress.stageIndex),
    [progress.themeIndex, progress.stageIndex]
  );

  // Autosave setiap aksi ke localStorage (format vektor ringkas tanpa undoStack)
  useEffect(() => {
    saveStudioProgress(progress);
  }, [progress]);

  useEffect(() => {
    setPageMeta(
      'Studio Lukis Zivi — ZivPlay',
      'Studio mewarnai, menggambar bebas, cap, stiker, dan galeri karya untuk anak usia 4 tahun.'
    );
    audioManager.init();
    studioAudio.init();
    const unsubscribe = audioManager.subscribe((snap) => setMuted(snap.muted));
    return () => {
      unsubscribe();
      studioAudio.stopAll();
      audioManager.stopAll();
    };
  }, []);

  const flashMood = useCallback((mood: ZiviMood, durationMs = 700) => {
    setZiviMood(mood);
    window.setTimeout(() => setZiviMood('idle'), durationMs);
  }, []);

  useEffect(() => {
    if (progress.screen !== 'play') return;
    const text = STUDIO_STAGE_META[activeMode].voice;
    audioManager.setLastText(text);
    if (progress.stageStep === 0 && !muted) {
      audioManager.speak(text);
    }
  }, [progress.screen, progress.themeIndex, progress.stageIndex, progress.stageStep, activeMode, muted]);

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
    studioAudio.stopAll();
    audioManager.stopSpeech();
    if (progress.screen === 'play' || progress.screen === 'art-complete' || progress.screen === 'gallery') {
      setProgress((prev) => ({ ...prev, screen: 'themes', updatedAt: Date.now() }));
      return;
    }
    navigate('/');
  };

  const handleExitToMenu = () => {
    audioManager.unlock();
    audioManager.playTap();
    studioAudio.stopAll();
    audioManager.stopSpeech();
    navigate('/');
  };

  const handleReplayHint = () => {
    audioManager.unlock();
    setReplayPulseKey((k) => k + 1);
    const text =
      progress.screen === 'play'
        ? STUDIO_STAGE_META[activeMode].voice
        : progress.screen === 'gallery'
          ? 'Ketuk lukisan untuk melihat atau melukis lagi!'
          : progress.screen === 'themes'
            ? 'Pilih gambar yang mau kamu lukis!'
            : theme.welcomeVoice;
    audioManager.setLastText(text);
    if (!audioManager.replay()) {
      studioAudio.play('dip');
    }
    flashMood('guide', 900);
  };

  const handleStartOrResume = () => {
    audioManager.unlock();
    studioAudio.play('dip');
    setProgress((prev) =>
      prev.completedOnce
        ? { ...prev, screen: 'themes', updatedAt: Date.now() }
        : startThemePlay(prev, prev.themeIndex, Date.now())
    );
    flashMood('happy', 800);
  };

  const handleSelectTheme = (themeIdx: number, forceRestart = false) => {
    audioManager.unlock();
    studioAudio.play('fill');
    const t = getThemeByIndex(themeIdx);
    audioManager.speak(t.welcomeVoice);
    setProgress((prev) => startThemePlay(prev, themeIdx, Date.now(), forceRestart));
    flashMood('happy', 800);
  };

  const handleFillRegion = (regionIdx: number) => {
    audioManager.unlock();
    studioAudio.play('fill');
    setProgress((prev) => applyFillRegion(prev, regionIdx, prev.selectedColorIdx, Date.now()));
    flashMood('happy', 450);
  };

  const handleCommitStroke = (points: Array<{ x: number; y: number }>) => {
    audioManager.unlock();
    const res = commitFreehandStroke(
      progress,
      points,
      progress.selectedColorIdx,
      progress.selectedBrushIdx,
      Date.now()
    );
    if (res.accepted) {
      studioAudio.play('brush');
      setProgress(res.next);
    }
  };

  const handlePlaceStamp = (xPct: number, yPct: number) => {
    audioManager.unlock();
    studioAudio.play('stamp');
    setProgress((prev) => placeStamp(prev, prev.selectedStampIdx, prev.selectedColorIdx, xPct, yPct, Date.now()));
    flashMood('happy', 450);
  };

  const handlePlaceSticker = (xPct: number, yPct: number) => {
    audioManager.unlock();
    studioAudio.play('sticker');
    setProgress((prev) => placeSticker(prev, prev.selectedStickerIdx, xPct, yPct, 1, Date.now()));
    flashMood('happy', 450);
  };

  const handleSelectFrame = (idx: number) => {
    audioManager.unlock();
    studioAudio.play('frame');
    setProgress((prev) => selectFrameStyle(prev, idx, Date.now()));
  };

  const handleSelectBadge = (idx: number) => {
    audioManager.unlock();
    studioAudio.play('sticker');
    setProgress((prev) => selectBadge(prev, idx, Date.now()));
  };

  const handleUndo = () => {
    audioManager.unlock();
    studioAudio.play('undo');
    setProgress((prev) => undoLastCanvasAction(prev, Date.now()));
  };

  const handleAdvanceStage = () => {
    audioManager.unlock();
    audioManager.playSuccess();
    setProgress((prev) => advanceStudioStage(prev, Date.now()));
    flashMood('celebrate', 850);
  };

  const handleSaveToGallery = () => {
    audioManager.unlock();
    studioAudio.play('save');
    audioManager.playFanfare();
    setProgress((prev) => finalizeArtworkToGallery(prev, Date.now()));
    flashMood('celebrate', 1400);
  };

  const handleNextTheme = () => {
    audioManager.unlock();
    studioAudio.play('dip');
    setProgress((prev) => advanceAfterArtComplete(prev, Date.now()));
  };

  const handleReplayAll = () => {
    audioManager.unlock();
    studioAudio.play('save');
    setProgress((prev) => restartStudioJourney(Date.now(), prev.gallery));
    flashMood('celebrate', 1000);
  };

  const hudProgressBar =
    progress.screen === 'play' ? (
      <div className={styles.stageProgressPill} aria-label="Tahap melukis">
        <span className={styles.stageBadgeName}>{theme.shortName}</span>
        <div className={styles.stageDotsRow}>
          {STUDIO_STAGE_ORDER.map((mode, idx) => {
            const done = idx < progress.stageIndex;
            const active = idx === progress.stageIndex;
            return (
              <span
                key={mode}
                className={`${styles.stageChip} ${done ? styles.stageChipDone : ''} ${
                  active ? styles.stageChipActive : ''
                }`}
                style={active ? { background: STUDIO_STAGE_META[mode].color } : undefined}
                title={STUDIO_STAGE_META[mode].shortLabel}
              >
                <StudioIcon name={mode} />
              </span>
            );
          })}
        </div>
      </div>
    ) : undefined;

  return (
    <main id="studio-app" className={styles.app} aria-label="Studio Lukis Zivi">
      <div className={styles.backdrop} aria-hidden="true">
        <StudioScenery theme={theme} />
      </div>

      <HudControls
        showHome
        showReplay={progress.screen !== 'intro'}
        muted={muted}
        replayPulseKey={replayPulseKey}
        homeIcon={<UiIcon name="home" />}
        homeLabel={progress.screen === 'play' ? 'Ke daftar gambar' : 'Kembali ke beranda'}
        homeTitle={progress.screen === 'play' ? 'Daftar Gambar' : 'Beranda'}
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
              key="studio-intro"
              className={styles.introSection}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.24 }}
            >
              <div className={styles.introCard}>
                <div className={styles.introLeft}>
                  <div className={styles.introZiviWrap}>
                    <span className={styles.beretOverlay} aria-hidden="true">
                      <StudioIcon name="beret" />
                    </span>
                    <ZiviArt mood={ziviMood} />
                  </div>
                </div>
                <div className={styles.introRight}>
                  <span className={styles.introBadge}>12 Gambar • 5 Tahap</span>
                  <h1 className={styles.introTitle}>Studio Lukis Zivi</h1>
                  <p className={styles.introSub}>
                    Warnai, gambar bebas, beri cap & stiker, lalu pajang di galeri!
                  </p>
                  {summary.hasInProgress && (
                    <div className={styles.resumePill}>
                      <span className={styles.tinyIcon}><UiIcon name="star" /></span>
                      <span>
                        Lanjut: {summary.completedThemeCount}/{summary.totalThemes} lukisan selesai
                      </span>
                    </div>
                  )}
                  <div className={styles.introActions}>
                    <motion.button
                      id="btn-studio-start"
                      type="button"
                      className={styles.primaryBtn}
                      onClick={handleStartOrResume}
                      whileHover={{ y: -2, scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                    >
                      <span className={styles.btnInlineIcon}><UiIcon name="play" /></span>
                      <span>{summary.hasInProgress ? 'Lanjut Lukis!' : 'Mulai Lukis!'}</span>
                    </motion.button>
                    <button
                      id="btn-studio-themes"
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => setProgress((prev) => ({ ...prev, screen: 'themes', updatedAt: Date.now() }))}
                    >
                      <span className={styles.btnInlineIcon}><StudioIcon name="themes" /></span>
                      <span>Gambar</span>
                    </button>
                    <button
                      id="btn-studio-gallery"
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => setProgress((prev) => ({ ...prev, screen: 'gallery', updatedAt: Date.now() }))}
                    >
                      <span className={styles.btnInlineIcon}><StudioIcon name="gallery" /></span>
                      <span>Galeri ({summary.galleryCount})</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* ---------- LAYAR DAFTAR 12 TEMA GAMBAR ---------- */}
          {progress.screen === 'themes' && (
            <motion.section
              key="studio-themes"
              className={styles.themesSection}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <div className={styles.panelHeader}>
                <div className={styles.panelTitleRow}>
                  <span className={styles.headerIcon}><StudioIcon name="themes" /></span>
                  <div>
                    <h2 className={styles.panelTitle}>Pilih Gambar</h2>
                    <p className={styles.panelSub}>
                      {summary.completedThemeCount}/{ART_THEMES.length} selesai
                    </p>
                  </div>
                </div>
                <div className={styles.headerBtnGroup}>
                  <button
                    id="btn-open-gallery-from-themes"
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'gallery', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><StudioIcon name="gallery" /></span>
                    <span>Galeri ({summary.galleryCount})</span>
                  </button>
                  <button id="btn-studio-back-menu" type="button" className={styles.secondaryBtn} onClick={handleExitToMenu}>
                    <span>Menu</span>
                  </button>
                </div>
              </div>

              <div className={styles.themesGrid}>
                {ART_THEMES.map((t, idx) => {
                  const unlocked = isThemeUnlocked(progress, idx);
                  const completed = progress.completedThemes.includes(t.id);
                  const isCurrent = idx === progress.themeIndex && !completed;
                  const saved = progress.gallery[t.id];
                  return (
                    <motion.button
                      key={t.id}
                      id={`theme-card-${t.id}`}
                      type="button"
                      disabled={!unlocked}
                      className={`${styles.themeCard} ${completed ? styles.themeCardDone : ''} ${
                        isCurrent ? styles.themeCardCurrent : ''
                      } ${!unlocked ? styles.themeCardLocked : ''}`}
                      onClick={() => handleSelectTheme(idx, completed)}
                      whileHover={unlocked ? { y: -3, scale: 1.02 } : undefined}
                      whileTap={unlocked ? { scale: 0.96 } : undefined}
                    >
                      <div className={styles.themePreviewMini}>
                        <ArtworkPreview
                          artwork={saved ?? createEmptyArtwork(t.id, 0)}
                          showFrame={Boolean(saved)}
                        />
                        {!unlocked && (
                          <span className={styles.lockOverlay}>
                            <StudioIcon name="lock" />
                          </span>
                        )}
                      </div>
                      <span className={styles.orderPill}>#{t.order}</span>
                      <span className={styles.themeCardName}>{t.shortName}</span>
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

          {/* ---------- LAYAR GALERI KARYA ---------- */}
          {progress.screen === 'gallery' && (
            <motion.div
              key="studio-gallery"
              className={styles.fullPane}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <GalleryView
                progress={progress}
                onEditTheme={(idx) => handleSelectTheme(idx, false)}
                onBack={() =>
                  setProgress((prev) => ({ ...prev, screen: 'themes', updatedAt: Date.now() }))
                }
              />
            </motion.div>
          )}

          {/* ---------- LAYAR BERMAIN UTAMA ---------- */}
          {progress.screen === 'play' && (
            <motion.section
              key={`studio-play-${progress.themeIndex}-${progress.stageIndex}`}
              className={styles.playSection}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
            >
              <div className={styles.guideBar}>
                <div className={styles.guideZivi}>
                  <ZiviArt mood={ziviMood} />
                </div>
                <div className={styles.guideSpeech} style={{ borderColor: STUDIO_STAGE_META[activeMode].color }}>
                  <span
                    className={styles.stageTagPill}
                    style={{ background: STUDIO_STAGE_META[activeMode].color }}
                  >
                    {progress.stageIndex + 1}/{STAGES_PER_THEME} • {STUDIO_STAGE_META[activeMode].shortLabel}
                  </span>
                  <span className={styles.guideText}>{STUDIO_STAGE_META[activeMode].voice}</span>
                </div>
                <div className={styles.stepProgressMini}>
                  {Array.from({ length: activeTargetCount }, (_, i) => (
                    <span
                      key={i}
                      className={`${styles.miniStarDot} ${
                        i < progress.stageStep ? styles.miniStarFilled : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              <StudioCanvas
                theme={theme}
                mode={activeMode}
                artwork={progress.draft}
                targetActions={activeTargetCount}
                stageStep={progress.stageStep}
                canUndo={progress.undoStack.length > 0}
                selectedColorIdx={progress.selectedColorIdx}
                selectedBrushIdx={progress.selectedBrushIdx}
                selectedStampIdx={progress.selectedStampIdx}
                selectedStickerIdx={progress.selectedStickerIdx}
                onSelectColor={(idx) => {
                  audioManager.unlock();
                  studioAudio.play('dip');
                  setProgress((prev) => ({ ...prev, selectedColorIdx: idx, updatedAt: Date.now() }));
                }}
                onSelectBrush={(idx) => {
                  audioManager.unlock();
                  audioManager.playTap();
                  setProgress((prev) => ({ ...prev, selectedBrushIdx: idx, updatedAt: Date.now() }));
                }}
                onSelectStamp={(idx) => {
                  audioManager.unlock();
                  audioManager.playTap();
                  setProgress((prev) => ({ ...prev, selectedStampIdx: idx, updatedAt: Date.now() }));
                }}
                onSelectSticker={(idx) => {
                  audioManager.unlock();
                  audioManager.playTap();
                  setProgress((prev) => ({ ...prev, selectedStickerIdx: idx, updatedAt: Date.now() }));
                }}
                onFillRegion={handleFillRegion}
                onCommitStroke={handleCommitStroke}
                onPlaceStamp={handlePlaceStamp}
                onPlaceSticker={handlePlaceSticker}
                onSelectFrame={handleSelectFrame}
                onSelectBadge={handleSelectBadge}
                onUndo={handleUndo}
                onAdvanceStage={handleAdvanceStage}
                onSaveToGallery={handleSaveToGallery}
              />
            </motion.section>
          )}

          {/* ---------- LAYAR KARYA SELESAI ---------- */}
          {progress.screen === 'art-complete' && (
            <motion.section
              key="studio-art-complete"
              className={styles.celebrateSection}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.celebrateCard}>
                <div className={styles.celebrateArtworkWrap}>
                  <ArtworkPreview artwork={progress.gallery[theme.id] ?? progress.draft} showFrame />
                </div>
                <span className={styles.introBadge}>Tersimpan di Galeri Karya!</span>
                <h2 className={styles.celebrateTitle}>{theme.name}</h2>
                <p className={styles.introSub}>
                  Karya keren! {progress.draft.strokes.length} goresan • {progress.draft.stamps.length} cap •{' '}
                  {progress.draft.stickers.length} stiker
                </p>
                <div className={styles.introActions}>
                  <button id="btn-next-theme" type="button" className={styles.primaryBtn} onClick={handleNextTheme}>
                    <span>{progress.themeIndex >= ART_THEMES.length - 1 ? 'Lihat Pameran!' : 'Gambar Berikutnya'}</span>
                    <span className={styles.btnInlineIcon}><UiIcon name="next" /></span>
                  </button>
                  <button
                    id="btn-complete-open-gallery"
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'gallery', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><StudioIcon name="gallery" /></span>
                    <span>Galeri</span>
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {/* ---------- LAYAR TAMAT 12 LUKISAN ---------- */}
          {progress.screen === 'complete' && (
            <motion.section
              key="studio-complete"
              className={styles.celebrateSection}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.celebrateCard}>
                <div className={styles.celebrateZiviLarge}>
                  <ZiviArt mood="celebrate" />
                </div>
                <span className={styles.introBadge}>Pelukis Cilik Hebat!</span>
                <h2 className={styles.celebrateTitle}>12 Lukisan Selesai!</h2>
                <p className={styles.introSub}>Semua karyamu terpajang indah di Galeri Karya Zivi!</p>
                <div className={styles.finaleMiniGrid}>
                  {ART_THEMES.slice(0, 6).map((t) => (
                    <div key={t.id} className={styles.finaleMiniArt}>
                      <ArtworkPreview artwork={progress.gallery[t.id] ?? createEmptyArtwork(t.id, 0)} showFrame />
                    </div>
                  ))}
                </div>
                <div className={styles.introActions}>
                  <button
                    id="btn-studio-final-gallery"
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => setProgress((prev) => ({ ...prev, screen: 'gallery', updatedAt: Date.now() }))}
                  >
                    <span className={styles.btnInlineIcon}><StudioIcon name="gallery" /></span>
                    <span>Galeri</span>
                  </button>
                  <button id="btn-studio-replay-all" type="button" className={styles.primaryBtn} onClick={handleReplayAll}>
                    <span className={styles.btnInlineIcon}><UiIcon name="again" /></span>
                    <span>Main Lagi</span>
                  </button>
                  <button id="btn-studio-back-home" type="button" className={styles.secondaryBtn} onClick={handleExitToMenu}>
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
