/* ZivPlay — Dapur Zivi: komponen utama permainan memasak anak 4 tahun prabaca */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { UiIcon, ZiviArt, type ZiviMood } from '../../../shared/art/sharedArt';
import { audioManager } from '../../../shared/audio/audioManager';
import { HudControls } from '../../../shared/components/HudControls';
import { setPageMeta } from '../../../shared/utils/pageMeta';
import { DishArt } from '../art/DishArt';
import { KitchenIcon } from '../art/KitchenIcons';
import { KitchenScenery } from '../art/KitchenScenery';
import { RecipeBookView } from '../art/RecipeBookView';
import { kitchenAudio } from '../audio/kitchenAudio';
import {
  RECIPES,
  STAGES_PER_RECIPE,
  STAGE_META,
  STAGE_ORDER,
  getRecipeByIndex
} from '../logic/kitchenData';
import {
  addDraftDecoration,
  advanceAfterDishComplete,
  canAcceptKitchenTap,
  createInitialKitchenProgress,
  finalizeDecoratedDish,
  getStageData,
  getStageMode,
  getStageTargetActions,
  isRecipeUnlocked,
  recordCorrectStageStep,
  recordKitchenGentleMiss,
  restartKitchenJourney,
  startRecipePlay,
  summarizeKitchenProgress,
  undoDraftDecoration
} from '../logic/kitchenRules';
import { loadKitchenProgress, saveKitchenProgress } from '../logic/kitchenStorage';
import type { KitchenProgressState, StageMode, ToppingId } from '../logic/types';
import { StageBoard } from './StageBoards';
import styles from '../styles/dapurZivi.module.css';

function playStageSuccessSfx(mode: StageMode, apparatus: string): void {
  switch (mode) {
    case 'pick':
      audioManager.playBasket();
      break;
    case 'prep':
      kitchenAudio.play('chop');
      break;
    case 'mix':
      kitchenAudio.play('stir');
      break;
    case 'cook':
      kitchenAudio.play(
        apparatus === 'pot' ? 'boil' : apparatus === 'freezer' ? 'scoop' : 'sizzle'
      );
      break;
    case 'decorate':
      kitchenAudio.play('sprinkle');
      break;
  }
}

export const DapurZiviGame: React.FC = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<KitchenProgressState>(
    () => loadKitchenProgress() ?? createInitialKitchenProgress()
  );
  const [muted, setMuted] = useState(() => audioManager.isMuted());
  const [ziviMood, setZiviMood] = useState<ZiviMood>('wave');
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [replayPulseKey, setReplayPulseKey] = useState(0);
  const [stageBurstKey, setStageBurstKey] = useState(0);
  const [busy, setBusy] = useState(false);

  const lastTapAtRef = useRef(0);
  const moodTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const recipe = useMemo(() => getRecipeByIndex(progress.recipeIndex), [progress.recipeIndex]);
  const summary = useMemo(() => summarizeKitchenProgress(progress), [progress]);
  const activeMode = useMemo(
    () => getStageMode(progress.recipeIndex, progress.stageIndex),
    [progress.recipeIndex, progress.stageIndex]
  );
  const activeStageData = useMemo(
    () => getStageData(progress.recipeIndex, progress.stageIndex),
    [progress.recipeIndex, progress.stageIndex]
  );
  const activeTargetCount = useMemo(
    () => getStageTargetActions(progress.recipeIndex, progress.stageIndex),
    [progress.recipeIndex, progress.stageIndex]
  );

  // Autosave setiap ada perubahan state progres & hiasan
  useEffect(() => {
    saveKitchenProgress(progress);
  }, [progress]);

  useEffect(() => {
    setPageMeta(
      'Dapur Zivi — ZivPlay',
      'Permainan memasak & menghias 12 resep ramah anak usia 4 tahun prabaca bersama Zivi.'
    );
    audioManager.init();
    kitchenAudio.init();
    const unsubscribe = audioManager.subscribe((snap) => {
      setMuted(snap.muted);
    });
    return () => {
      unsubscribe();
      if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
      kitchenAudio.stopAll();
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

  // Petunjuk audio singkat saat ganti resep atau tahap
  useEffect(() => {
    if (progress.screen !== 'play') return;
    const text = STAGE_META[activeMode].voice;
    audioManager.setLastText(text);
    if (progress.stageStep === 0 && progress.draftDecorations.length === 0 && !muted) {
      audioManager.speak(text);
    }
  }, [
    progress.screen,
    progress.recipeIndex,
    progress.stageIndex,
    progress.stageStep,
    progress.draftDecorations.length,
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
    kitchenAudio.stopAll();
    audioManager.stopSpeech();
    if (progress.screen === 'play' || progress.screen === 'dish-complete') {
      setProgress((prev) => ({ ...prev, screen: 'recipes', updatedAt: Date.now() }));
      return;
    }
    if (progress.screen === 'book') {
      setProgress((prev) => ({ ...prev, screen: 'recipes', updatedAt: Date.now() }));
      return;
    }
    navigate('/');
  };

  const handleExitToMenu = () => {
    audioManager.unlock();
    audioManager.playTap();
    kitchenAudio.stopAll();
    audioManager.stopSpeech();
    navigate('/');
  };

  const handleReplayHint = () => {
    audioManager.unlock();
    setReplayPulseKey((k) => k + 1);
    const text =
      progress.screen === 'play'
        ? STAGE_META[activeMode].voice
        : progress.screen === 'book'
          ? 'Ketuk piring untuk melihat hasil hiasanmu!'
          : progress.screen === 'recipes'
            ? 'Pilih resep yang mau kamu masak!'
            : recipe.welcomeVoice;
    audioManager.setLastText(text);
    const spoken = audioManager.replay();
    if (!spoken) {
      kitchenAudio.play('ding');
    }
    flashMood('guide', 1000);
  };

  const handleStartOrResume = () => {
    audioManager.unlock();
    kitchenAudio.play('ding');
    setProgress((prev) => {
      if (prev.completedOnce) {
        return { ...prev, screen: 'recipes', updatedAt: Date.now() };
      }
      return startRecipePlay(prev, prev.recipeIndex, Date.now());
    });
    flashMood('happy', 900);
  };

  const handleOpenRecipes = () => {
    audioManager.unlock();
    audioManager.playTap();
    setProgress((prev) => ({ ...prev, screen: 'recipes', updatedAt: Date.now() }));
  };

  const handleOpenBook = () => {
    audioManager.unlock();
    audioManager.playTap();
    setProgress((prev) => ({ ...prev, screen: 'book', updatedAt: Date.now() }));
  };

  const handleSelectRecipe = (recipeIdx: number, forceRestart = false) => {
    audioManager.unlock();
    kitchenAudio.play('scoop');
    const r = getRecipeByIndex(recipeIdx);
    audioManager.speak(r.welcomeVoice);
    setProgress((prev) => startRecipePlay(prev, recipeIdx, Date.now(), forceRestart));
    flashMood('happy', 900);
  };

  const handleCorrectStep = useCallback(
    (stepId: string, feedback?: string) => {
      const now = Date.now();
      if (!canAcceptKitchenTap({ busy, now, lastTapAt: lastTapAtRef.current })) return;
      lastTapAtRef.current = now;
      audioManager.unlock();

      const result = recordCorrectStageStep(progress, stepId, now);
      setProgress(result.next);

      if (result.stageCompleted) {
        setBusy(true);
        setStageBurstKey((k) => k + 1);
        kitchenAudio.play('ding');
        audioManager.playSuccess();
        flashMood('celebrate', 1000);
        if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
        busyTimerRef.current = setTimeout(() => setBusy(false), 260);
      } else {
        playStageSuccessSfx(activeMode, recipe.apparatus);
        if (feedback && !muted) {
          audioManager.speak(feedback);
        }
        flashMood('happy', 650);
      }
    },
    [busy, progress, activeMode, recipe.apparatus, muted, flashMood]
  );

  const handleGentleMiss = useCallback(
    (choiceId: string) => {
      const now = Date.now();
      if (!canAcceptKitchenTap({ busy, now, lastTapAt: lastTapAtRef.current, cooldownMs: 140 })) {
        return;
      }
      lastTapAtRef.current = now;
      audioManager.unlock();
      audioManager.playGentleHint();
      setProgress((prev) => recordKitchenGentleMiss(prev, now));
      setShakingId(choiceId);
      flashMood('thinking', 700);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = setTimeout(() => {
        setShakingId((cur) => (cur === choiceId ? null : cur));
      }, 340);
    },
    [busy, flashMood]
  );

  const handleSelectTopping = (topping: ToppingId) => {
    audioManager.unlock();
    audioManager.playTap();
    setProgress((prev) => ({ ...prev, selectedTopping: topping, updatedAt: Date.now() }));
  };

  const handlePlaceDecoration = (topping: ToppingId, xPct: number, yPct: number) => {
    audioManager.unlock();
    kitchenAudio.play('sprinkle');
    setProgress((prev) => addDraftDecoration(prev, topping, xPct, yPct, Date.now()));
    flashMood('happy', 550);
  };

  const handleUndoDecoration = () => {
    audioManager.unlock();
    audioManager.playPop();
    setProgress((prev) => undoDraftDecoration(prev, Date.now()));
  };

  const handleServeDish = () => {
    audioManager.unlock();
    const res = finalizeDecoratedDish(progress, Date.now());
    setProgress(res.next);
    kitchenAudio.play('serve');
    audioManager.playFanfare();
    flashMood('celebrate', 1600);
  };

  const handleNextRecipe = () => {
    audioManager.unlock();
    kitchenAudio.play('ding');
    setProgress((prev) => advanceAfterDishComplete(prev, Date.now()));
    flashMood('happy', 800);
  };

  const handleReplayAll = () => {
    audioManager.unlock();
    kitchenAudio.play('serve');
    setProgress((prev) => restartKitchenJourney(Date.now(), prev.savedDishes));
    flashMood('celebrate', 1000);
  };

  const savedCurrentDish = progress.savedDishes[recipe.id];

  const hudProgressBar =
    progress.screen === 'play' ? (
      <div className={styles.stageProgressPill} aria-label="Tahap memasak">
        <span className={styles.stageBadgeName}>{recipe.shortName}</span>
        <div className={styles.stageDotsRow}>
          {STAGE_ORDER.map((mode, idx) => {
            const done = idx < progress.stageIndex;
            const active = idx === progress.stageIndex;
            return (
              <span
                key={mode}
                className={`${styles.stageChip} ${done ? styles.stageChipDone : ''} ${
                  active ? styles.stageChipActive : ''
                }`}
                style={active ? { background: STAGE_META[mode].color } : undefined}
                title={STAGE_META[mode].shortLabel}
              >
                <KitchenIcon name={mode} />
              </span>
            );
          })}
        </div>
      </div>
    ) : undefined;

  return (
    <main id="kitchen-app" className={styles.app} aria-label="Dapur Zivi">
      <div className={styles.backdrop} aria-hidden="true">
        <KitchenScenery recipe={recipe} />
      </div>

      <HudControls
        showHome
        showReplay={progress.screen !== 'intro'}
        muted={muted}
        replayPulseKey={replayPulseKey}
        homeIcon={<UiIcon name="home" />}
        homeLabel={progress.screen === 'play' ? 'Ke daftar resep' : 'Kembali ke beranda'}
        homeTitle={progress.screen === 'play' ? 'Daftar Resep' : 'Beranda'}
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
              key="screen-intro"
              className={styles.introSection}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <div className={styles.introCard}>
                <div className={styles.introLeft}>
                  <div className={styles.introChefWrap}>
                    <span className={styles.chefHatOverlay} aria-hidden="true">
                      <KitchenIcon name="chef-hat" />
                    </span>
                    <ZiviArt mood={ziviMood} />
                  </div>
                </div>

                <div className={styles.introRight}>
                  <span className={styles.introBadge}>12 Resep • 5 Tahap</span>
                  <h1 className={styles.introTitle}>Dapur Zivi</h1>
                  <p className={styles.introSub}>Masak, aduk, lalu hias sajianmu sendiri!</p>

                  {summary.hasInProgress && (
                    <div className={styles.resumePill}>
                      <span className={styles.tinyIcon}><UiIcon name="star" /></span>
                      <span>
                        Lanjut: {summary.completedRecipeCount}/{summary.totalRecipes} resep selesai
                      </span>
                    </div>
                  )}

                  <div className={styles.introActions}>
                    <motion.button
                      id="btn-kitchen-start"
                      type="button"
                      className={styles.primaryBtn}
                      onClick={handleStartOrResume}
                      whileHover={{ y: -2, scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                    >
                      <span className={styles.btnInlineIcon}><UiIcon name="play" /></span>
                      <span>{summary.hasInProgress ? 'Lanjut Masak!' : 'Mulai Masak!'}</span>
                    </motion.button>

                    <button
                      id="btn-kitchen-recipes"
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={handleOpenRecipes}
                    >
                      <span className={styles.btnInlineIcon}><KitchenIcon name="recipes" /></span>
                      <span>Resep</span>
                    </button>

                    <button
                      id="btn-kitchen-book"
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={handleOpenBook}
                    >
                      <span className={styles.btnInlineIcon}><KitchenIcon name="book" /></span>
                      <span>Buku ({summary.savedDishCount})</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* ---------- LAYAR DAFTAR 12 RESEP ---------- */}
          {progress.screen === 'recipes' && (
            <motion.section
              key="screen-recipes"
              className={styles.recipesSection}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
            >
              <div className={styles.bookHeader}>
                <div className={styles.bookTitleRow}>
                  <span className={styles.bookHeaderIcon}>
                    <KitchenIcon name="recipes" />
                  </span>
                  <div>
                    <h2 className={styles.bookTitle}>Pilih Resep</h2>
                    <p className={styles.bookSub}>
                      {summary.completedRecipeCount}/{RECIPES.length} selesai
                    </p>
                  </div>
                </div>
                <div className={styles.headerBtnGroup}>
                  <button
                    id="btn-open-book-from-recipes"
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={handleOpenBook}
                  >
                    <span className={styles.btnInlineIcon}><KitchenIcon name="book" /></span>
                    <span>Buku ({summary.savedDishCount})</span>
                  </button>
                  <button
                    id="btn-back-menu-from-recipes"
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={handleExitToMenu}
                  >
                    <span>Menu</span>
                  </button>
                </div>
              </div>

              <div className={styles.recipesGrid}>
                {RECIPES.map((r, idx) => {
                  const unlocked = isRecipeUnlocked(progress, idx);
                  const completed = progress.completedRecipes.includes(r.id);
                  const isCurrent = idx === progress.recipeIndex && !completed;
                  const saved = progress.savedDishes[r.id];

                  return (
                    <motion.button
                      key={r.id}
                      id={`recipe-card-${r.id}`}
                      type="button"
                      disabled={!unlocked}
                      className={`${styles.recipeCard} ${completed ? styles.recipeCardDone : ''} ${
                        isCurrent ? styles.recipeCardCurrent : ''
                      } ${!unlocked ? styles.recipeCardLocked : ''}`}
                      onClick={() => handleSelectRecipe(idx, completed)}
                      whileHover={unlocked ? { y: -3, scale: 1.02 } : undefined}
                      whileTap={unlocked ? { scale: 0.96 } : undefined}
                    >
                      <div className={styles.recipePlateMini}>
                        <DishArt
                          recipe={r}
                          doneness={unlocked ? 1 : 0.15}
                          decorations={saved?.decorations ?? []}
                          sparkle={completed}
                        />
                        {!unlocked && (
                          <span className={styles.lockOverlay}>
                            <KitchenIcon name="lock" />
                          </span>
                        )}
                      </div>
                      <span className={styles.recipeOrderPill}>#{r.order}</span>
                      <span className={styles.recipeCardName}>{r.shortName}</span>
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

          {/* ---------- LAYAR BUKU RESEP TERSIMPAN ---------- */}
          {progress.screen === 'book' && (
            <motion.div
              key="screen-book"
              className={styles.fullPane}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
            >
              <RecipeBookView
                progress={progress}
                onCookRecipe={(idx) => handleSelectRecipe(idx, true)}
                onBack={() =>
                  setProgress((prev) => ({ ...prev, screen: 'recipes', updatedAt: Date.now() }))
                }
              />
            </motion.div>
          )}

          {/* ---------- LAYAR BERMAIN UTAMA ---------- */}
          {progress.screen === 'play' && (
            <motion.section
              key={`play-${progress.recipeIndex}-${progress.stageIndex}`}
              className={styles.playSection}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.22 }}
            >
              <div className={styles.guideBar}>
                <div className={styles.guideZivi}>
                  <ZiviArt mood={ziviMood} />
                </div>
                <div className={styles.guideSpeech} style={{ borderColor: STAGE_META[activeMode].color }}>
                  <span
                    className={styles.stageTagPill}
                    style={{ background: STAGE_META[activeMode].color }}
                  >
                    {progress.stageIndex + 1}/{STAGES_PER_RECIPE} • {STAGE_META[activeMode].shortLabel}
                  </span>
                  <span className={styles.guideText}>{STAGE_META[activeMode].voice}</span>
                </div>
                <div className={styles.stepProgressMini}>
                  {Array.from({ length: activeTargetCount }, (_, i) => {
                    const filled =
                      activeMode === 'decorate'
                        ? i < progress.draftDecorations.length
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

              {stageBurstKey > 0 && (
                <div key={stageBurstKey} className={styles.stageBurst} aria-hidden="true" />
              )}

              <StageBoard
                recipe={recipe}
                data={activeStageData}
                stageStep={progress.stageStep}
                stageCompletedIds={progress.stageCompletedIds}
                gentleMissStreak={progress.gentleMissStreak}
                shakingId={shakingId}
                draftDecorations={progress.draftDecorations}
                selectedTopping={progress.selectedTopping}
                onCorrectStep={handleCorrectStep}
                onGentleMiss={handleGentleMiss}
                onPrepTapSfx={() => kitchenAudio.play('chop')}
                onMixSwirlSfx={() => kitchenAudio.play('stir')}
                onSelectTopping={handleSelectTopping}
                onPlaceDecoration={handlePlaceDecoration}
                onUndoDecoration={handleUndoDecoration}
                onServeDish={handleServeDish}
              />
            </motion.section>
          )}

          {/* ---------- LAYAR SAJIAN SELESAI ---------- */}
          {progress.screen === 'dish-complete' && (
            <motion.section
              key="screen-dish-complete"
              className={styles.celebrateSection}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            >
              <div className={styles.celebrateCard}>
                <div className={styles.celebrateZivi}>
                  <ZiviArt mood="celebrate" />
                </div>
                <div className={styles.celebratePlate}>
                  <DishArt
                    recipe={recipe}
                    doneness={1}
                    decorations={savedCurrentDish?.decorations ?? progress.draftDecorations}
                    sparkle
                  />
                </div>
                <span className={styles.introBadge}>Tersimpan di Buku Resep!</span>
                <h2 className={styles.celebrateTitle}>{recipe.name}</h2>
                <p className={styles.introSub}>
                  Hebat! Kreasimu dengan {(savedCurrentDish?.decorations ?? progress.draftDecorations).length} hiasan siap disantap!
                </p>

                <div className={styles.introActions}>
                  <button
                    id="btn-next-recipe"
                    type="button"
                    className={styles.primaryBtn}
                    onClick={handleNextRecipe}
                  >
                    <span>{progress.recipeIndex >= RECIPES.length - 1 ? 'Lihat Pesta!' : 'Resep Berikutnya'}</span>
                    <span className={styles.btnInlineIcon}><UiIcon name="next" /></span>
                  </button>

                  <button
                    id="btn-complete-open-book"
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={handleOpenBook}
                  >
                    <span className={styles.btnInlineIcon}><KitchenIcon name="book" /></span>
                    <span>Buku Resep</span>
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {/* ---------- LAYAR TAMAT 12 RESEP ---------- */}
          {progress.screen === 'complete' && (
            <motion.section
              key="screen-complete"
              className={styles.celebrateSection}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.celebrateCard}>
                <div className={styles.celebrateZiviLarge}>
                  <span className={styles.chefHatOverlayLarge} aria-hidden="true">
                    <KitchenIcon name="chef-hat" />
                  </span>
                  <ZiviArt mood="celebrate" />
                </div>
                <span className={styles.introBadge}>Koki Cilik Hebat!</span>
                <h2 className={styles.celebrateTitle}>12 Resep Selesai!</h2>
                <p className={styles.introSub}>
                  Semua hasil hiasanmu tersimpan manis di Buku Resep Zivi!
                </p>

                <div className={styles.finaleMiniGrid}>
                  {RECIPES.slice(0, 6).map((r) => (
                    <div key={r.id} className={styles.finaleMiniDish}>
                      <DishArt
                        recipe={r}
                        doneness={1}
                        decorations={progress.savedDishes[r.id]?.decorations ?? []}
                      />
                    </div>
                  ))}
                </div>

                <div className={styles.introActions}>
                  <button
                    id="btn-kitchen-open-book-final"
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={handleOpenBook}
                  >
                    <span className={styles.btnInlineIcon}><KitchenIcon name="book" /></span>
                    <span>Lihat Buku Resep</span>
                  </button>
                  <button
                    id="btn-kitchen-replay-all"
                    type="button"
                    className={styles.primaryBtn}
                    onClick={handleReplayAll}
                  >
                    <span className={styles.btnInlineIcon}><UiIcon name="again" /></span>
                    <span>Main Lagi</span>
                  </button>
                  <button
                    id="btn-kitchen-back-home"
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={handleExitToMenu}
                  >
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
