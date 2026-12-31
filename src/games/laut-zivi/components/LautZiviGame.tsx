/* ZivPlay — Laut Zivi: petualangan bawah laut prabaca anak usia 4 tahun */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { UiIcon, ZiviArt, type ZiviMood } from '../../../shared/art/sharedArt';
import { audioManager } from '../../../shared/audio/audioManager';
import { HudControls } from '../../../shared/components/HudControls';
import { setPageMeta } from '../../../shared/utils/pageMeta';
import { SeaCreatureArt } from '../art/OceanCreatures';
import { GardenDecorArt, OceanBadgeIcon } from '../art/OceanProps';
import { OceanBackdrop, OceanMapPath } from '../art/OceanScenery';
import { oceanAudio } from '../audio/oceanAudio';
import {
  GARDEN_ITEM_LABELS,
  STAGES_PER_ZONE,
  STAGE_META,
  ZONES,
  getStageMode,
  getZoneByIndex
} from '../logic/oceanData';
import {
  advanceFromZoneComplete,
  buildStageData,
  createInitialOceanProgress,
  getStageTargetActions,
  isZoneUnlocked,
  moveGardenItem,
  placeItemInGarden,
  recordStageAction,
  removeGardenItem,
  startZone,
  summarizeOceanProgress
} from '../logic/oceanRules';
import {
  clearOceanProgress,
  loadOceanProgress,
  saveOceanProgress
} from '../logic/oceanStorage';
import type { GardenItemId, GardenThemeId, OceanProgressState } from '../logic/types';
import {
  CareBoard,
  CleanBoard,
  GardenBoard,
  GuideBoard,
  PeekBoard
} from './OceanBoards';
import styles from '../styles/lautZivi.module.css';

export const LautZiviGame: React.FC = () => {
  const navigate = useNavigate();

  const [state, setState] = useState<OceanProgressState>(() => {
    const saved = loadOceanProgress();
    if (!saved) return createInitialOceanProgress();
    // Saat dibuka ulang, selalu awali di intro agar anak melihat tombol Lanjut/Peta/Taman yang jelas
    return { ...saved, screen: 'intro' };
  });

  const [muted, setMuted] = useState(() => audioManager.isMuted());
  const [replayPulseKey, setReplayPulseKey] = useState(0);
  const [ziviMood, setZiviMood] = useState<ZiviMood>('wave');
  const [hintActive, setHintActive] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const moodTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const zone = useMemo(() => getZoneByIndex(state.zoneIndex), [state.zoneIndex]);
  const stageMode = useMemo(() => getStageMode(state.stageIndex), [state.stageIndex]);
  const stageMeta = STAGE_META[stageMode];
  const stageData = useMemo(
    () => buildStageData(state.zoneIndex, state.stageIndex),
    [state.zoneIndex, state.stageIndex]
  );
  const stageTarget = useMemo(
    () => getStageTargetActions(state.zoneIndex, state.stageIndex),
    [state.zoneIndex, state.stageIndex]
  );
  const summary = useMemo(() => summarizeOceanProgress(state), [state]);

  const cleanClarity = useMemo(() => {
    if (stageData.mode !== 'clean') return 1;
    const total = Math.max(1, stageData.items.length);
    return 0.25 + (state.stageCompletedIds.length / total) * 0.75;
  }, [stageData, state.stageCompletedIds.length]);

  const persist = useCallback((next: OceanProgressState) => {
    saveOceanProgress(next);
  }, []);

  const flashMood = useCallback((mood: ZiviMood, durationMs = 1100) => {
    setZiviMood(mood);
    if (moodTimerRef.current !== null) clearTimeout(moodTimerRef.current);
    moodTimerRef.current = setTimeout(() => {
      setZiviMood('idle');
    }, durationMs);
  }, []);

  const speakPrompt = useCallback((text: string) => {
    setFeedbackText(text);
    audioManager.setLastText(text);
    audioManager.speak(text);
  }, []);

  useEffect(() => {
    setPageMeta(
      'Laut Zivi — ZivPlay',
      'Petualangan bawah laut ramah anak 4 tahun prabaca: cari hewan di balik karang, bersihkan laut, tuntun jalur arus, rawat terumbu, dan tata taman karang.'
    );
    audioManager.init();
    oceanAudio.init();
    const unsub = audioManager.subscribe((snap) => {
      setMuted(snap.muted);
    });
    return () => {
      unsub();
      if (moodTimerRef.current !== null) clearTimeout(moodTimerRef.current);
      oceanAudio.dispose();
      audioManager.stopAll();
    };
  }, []);

  // Simpan otomatis setiap kali state berubah
  useEffect(() => {
    persist(state);
  }, [state, persist]);

  // Suara petunjuk singkat tiap berpindah layar / babak
  useEffect(() => {
    setHintActive(false);
    if (state.screen === 'intro') {
      setFeedbackText('Ayo menjelajahi Laut Zivi!');
      audioManager.setLastText('Selamat datang di Laut Zivi! Tekan Main untuk mulai menyelam.');
    } else if (state.screen === 'map') {
      setFeedbackText('Pilih lokasi laut!');
      audioManager.setLastText('Pilih lokasi laut yang ingin kamu jelajahi!');
    } else if (state.screen === 'garden') {
      setFeedbackText('Hias taman karangmu!');
      audioManager.setLastText('Ini taman karangmu! Pilih teman lalu ketuk taman untuk menaruhnya.');
    } else if (state.screen === 'play') {
      setFeedbackText(stageMeta.voice);
      audioManager.setLastText(stageMeta.voice);
    } else if (state.screen === 'zone-complete') {
      setFeedbackText(`${zone.name} selesai!`);
      audioManager.setLastText(`Hore! ${zone.name} selesai! Kamu mendapat ${GARDEN_ITEM_LABELS[zone.rewardCreature]}.`);
    } else if (state.screen === 'complete') {
      setFeedbackText('Semua laut bersih & ceria!');
      audioManager.setLastText('Hebat sekali! Semua dua belas lokasi Laut Zivi sudah ceria!');
    }
  }, [state.screen, state.zoneIndex, state.stageIndex, stageMeta.voice, zone.name, zone.rewardCreature]);

  const handleHome = () => {
    audioManager.unlock();
    audioManager.playTap();
    navigate('/');
  };

  const handleToggleSound = () => {
    const nextMuted = audioManager.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) {
      audioManager.unlock();
      audioManager.playTap();
    }
  };

  const handleReplayHint = () => {
    audioManager.unlock();
    setReplayPulseKey((k) => k + 1);
    setHintActive(true);
    oceanAudio.play('bubble');
    audioManager.replay();
  };

  const handleStartOrResume = () => {
    audioManager.unlock();
    oceanAudio.play('splash');
    setConfirmReset(false);
    setState((prev) => {
      if (prev.completedOnce) {
        return { ...prev, screen: 'map', updatedAt: Date.now() };
      }
      const next = startZone(prev, prev.zoneIndex);
      return next;
    });
    speakPrompt(stageMeta.voice);
  };

  const handleOpenMap = () => {
    audioManager.unlock();
    audioManager.playTap();
    setConfirmReset(false);
    setState((prev) => ({ ...prev, screen: 'map', updatedAt: Date.now() }));
  };

  const handleOpenGardenSandbox = () => {
    audioManager.unlock();
    oceanAudio.play('chime');
    setConfirmReset(false);
    setState((prev) => ({ ...prev, screen: 'garden', updatedAt: Date.now() }));
  };

  const handleSelectZone = (zoneIdx: number) => {
    audioManager.unlock();
    oceanAudio.play('splash');
    const targetZone = getZoneByIndex(zoneIdx);
    setState((prev) => startZone(prev, zoneIdx));
    speakPrompt(targetZone.introVoice);
  };

  const handleResetConfirm = () => {
    audioManager.unlock();
    if (!confirmReset) {
      oceanAudio.play('nudge');
      setConfirmReset(true);
      speakPrompt('Tekan sekali lagi untuk mulai dari awal.');
      return;
    }
    clearOceanProgress();
    const fresh = createInitialOceanProgress();
    setState(fresh);
    setConfirmReset(false);
    oceanAudio.play('bubble');
    speakPrompt('Petualangan baru dimulai!');
  };

  const handleGentleMiss = useCallback(
    (msg: string) => {
      oceanAudio.play('nudge');
      flashMood('thinking', 900);
      setState((prev) => {
        const nextStreak = prev.gentleMissStreak + 1;
        if (nextStreak >= 2) {
          setHintActive(true);
        }
        return { ...prev, gentleMissStreak: nextStreak, updatedAt: Date.now() };
      });
      setFeedbackText(msg);
      audioManager.setLastText(msg);
    },
    [flashMood]
  );

  const commitAction = useCallback(
    (actionId: string, sfx: 'bubble' | 'splash' | 'scoop' | 'swim' | 'chime' | 'place', praiseText: string) => {
      audioManager.unlock();
      oceanAudio.play(sfx);
      setHintActive(false);

      setState((prev) => {
        const res = recordStageAction(prev, actionId);
        if (res.gameCompleted) {
          oceanAudio.play('zoneClear');
          flashMood('celebrate', 2400);
          speakPrompt('Hore! Semua lokasi Laut Zivi selesai! Taman karangmu ramai sekali!');
        } else if (res.zoneCompleted) {
          oceanAudio.play('zoneClear');
          flashMood('celebrate', 1900);
          const doneZone = getZoneByIndex(prev.zoneIndex);
          speakPrompt(`Hebat! ${doneZone.name} selesai! Kamu mendapat ${GARDEN_ITEM_LABELS[doneZone.rewardCreature]}!`);
        } else if (res.stageCompleted) {
          oceanAudio.play('chime');
          flashMood('happy', 1200);
          const nextMeta = STAGE_META[getStageMode(res.state.stageIndex)];
          speakPrompt(`Bagus! Sekarang ${nextMeta.shortLabel}!`);
        } else {
          flashMood('happy', 900);
          setFeedbackText(praiseText);
        }
        return res.state;
      });
    },
    [flashMood, speakPrompt]
  );

  const handleGardenSelectItem = (itemId: GardenItemId) => {
    audioManager.unlock();
    audioManager.playTap();
    setState((prev) => ({ ...prev, selectedGardenItem: itemId, updatedAt: Date.now() }));
  };

  const handleGardenPlace = (xPct: number, yPct: number) => {
    audioManager.unlock();
    oceanAudio.play('place');
    setState((prev) => {
      const picked = prev.selectedGardenItem ?? prev.discoveredItems[0] ?? 'clownfish';
      const placed = placeItemInGarden(prev, picked, xPct, yPct);
      if (prev.screen === 'play' && stageMode === 'garden') {
        const actionId = `gd-${prev.zoneIndex}-${prev.stageCompletedIds.length}`;
        const res = recordStageAction(placed, actionId);
        if (res.gameCompleted || res.zoneCompleted) {
          oceanAudio.play('zoneClear');
          flashMood('celebrate', 2000);
        } else {
          flashMood('happy', 850);
        }
        return res.state;
      }
      flashMood('happy', 750);
      return placed;
    });
  };

  const handleGardenMove = (uid: string, xPct: number, yPct: number) => {
    audioManager.unlock();
    oceanAudio.play('swim');
    setState((prev) => {
      const moved = moveGardenItem(prev, uid, xPct, yPct);
      if (prev.screen === 'play' && stageMode === 'garden') {
        const actionId = `gd-mv-${prev.zoneIndex}-${prev.stageCompletedIds.length}`;
        return recordStageAction(moved, actionId).state;
      }
      return moved;
    });
  };

  const handleGardenRemove = (uid: string) => {
    audioManager.unlock();
    oceanAudio.play('bubble');
    setState((prev) => removeGardenItem(prev, uid));
  };

  const handleGardenTheme = (theme: GardenThemeId) => {
    audioManager.unlock();
    oceanAudio.play('chime');
    setState((prev) => ({ ...prev, gardenTheme: theme, updatedAt: Date.now() }));
  };

  const handleNextZone = () => {
    audioManager.unlock();
    oceanAudio.play('splash');
    setState((prev) => advanceFromZoneComplete(prev));
  };

  const handlePlayAgain = () => {
    audioManager.unlock();
    oceanAudio.play('splash');
    clearOceanProgress();
    const fresh = createInitialOceanProgress();
    setState({ ...fresh, screen: 'play' });
  };

  const showReplay = state.screen === 'play' || state.screen === 'garden' || state.screen === 'map';

  const progressBar =
    state.screen === 'play' ? (
      <div className={styles.hudProgress} aria-label={`${zone.name}, tahap ${state.stageIndex + 1} dari ${STAGES_PER_ZONE}`}>
        <span className={styles.hudZoneName}>{zone.shortName}</span>
        <div className={styles.hudDots}>
          {Array.from({ length: STAGES_PER_ZONE }, (_, i) => (
            <span
              key={i}
              className={`${styles.hudDot} ${
                i < state.stageIndex
                  ? styles.hudDotDone
                  : i === state.stageIndex
                    ? styles.hudDotActive
                    : ''
              }`}
            />
          ))}
        </div>
        <span className={styles.hudStepCount}>
          {state.stageStep}/{stageTarget}
        </span>
      </div>
    ) : undefined;

  return (
    <main id="laut-zivi-app" className={styles.app} aria-label="Permainan Laut Zivi">
      <div className={styles.backdrop} aria-hidden="true">
        <OceanBackdrop
          regionId={zone.regionId}
          gardenTheme={
            state.screen === 'garden' || (state.screen === 'play' && stageMode === 'garden')
              ? state.gardenTheme
              : undefined
          }
          clarity={state.screen === 'play' && stageMode === 'clean' ? cleanClarity : 1}
        />
      </div>

      <HudControls
        showHome
        showReplay={showReplay}
        muted={muted}
        replayPulseKey={replayPulseKey}
        homeIcon={<UiIcon name="home" />}
        homeLabel="Kembali ke menu utama"
        replayIcon={<OceanBadgeIcon name="help" />}
        replayLabel="Bantuan dan ulangi petunjuk"
        replayTitle="Bantuan"
        soundIcon={<UiIcon name={muted ? 'sound-off' : 'sound-on'} />}
        progressBar={progressBar}
        onHome={handleHome}
        onReplay={handleReplayHint}
        onToggleSound={handleToggleSound}
      />

      {/* LAYAR INTRO */}
      {state.screen === 'intro' && (
        <section className={styles.centerStage} aria-label="Selamat datang di Laut Zivi">
          <div className={styles.heroCard}>
            <div className={styles.heroTopRow}>
              <div className={styles.heroMascot}>
                <div className={styles.diveHelmetRing} aria-hidden="true" />
                <ZiviArt mood={ziviMood} />
              </div>
              <div className={styles.heroSwimBuddy} aria-hidden="true">
                <SeaCreatureArt id="clownfish" />
              </div>
              <div className={styles.heroSwimBuddy2} aria-hidden="true">
                <SeaCreatureArt id="turtle" />
              </div>
            </div>

            <span className={styles.brandTag}>Petualangan Bawah Laut</span>
            <h1 className={styles.title}>Laut Zivi</h1>

            {summary.hasInProgress || summary.completedOnce ? (
              <div className={styles.summaryPill}>
                <UiIcon name="star" />
                <span>
                  {summary.completedOnce
                    ? `Semua ${summary.totalZones} Lokasi Selesai!`
                    : `${summary.completedZoneCount}/${summary.totalZones} Lokasi · ${summary.discoveredCount}/${summary.totalCollectibles} Temuan`}
                </span>
              </div>
            ) : null}

            <div className={styles.actionRow}>
              <motion.button
                id="btn-ocean-start"
                type="button"
                className={`${styles.bigBtn} ${styles.btnPrimary}`}
                onClick={handleStartOrResume}
                whileTap={{ scale: 0.94 }}
              >
                <span className={styles.btnIconSm}><UiIcon name="play" /></span>
                <span>{summary.hasInProgress ? 'Lanjut' : 'Main'}</span>
              </motion.button>

              <motion.button
                id="btn-ocean-map"
                type="button"
                className={`${styles.bigBtn} ${styles.btnTeal}`}
                onClick={handleOpenMap}
                whileTap={{ scale: 0.94 }}
              >
                <span className={styles.btnIconSm}><OceanBadgeIcon name="map" /></span>
                <span>Peta</span>
              </motion.button>

              <motion.button
                id="btn-ocean-garden"
                type="button"
                className={`${styles.bigBtn} ${styles.btnPink}`}
                onClick={handleOpenGardenSandbox}
                whileTap={{ scale: 0.94 }}
              >
                <span className={styles.btnIconSm}><OceanBadgeIcon name="garden" /></span>
                <span>Taman</span>
              </motion.button>
            </div>

            {(summary.hasInProgress || summary.completedOnce) && (
              <button
                id="btn-ocean-reset"
                type="button"
                className={`${styles.resetLink} ${confirmReset ? styles.resetLinkConfirm : ''}`}
                onClick={handleResetConfirm}
              >
                <span className={styles.btnIconXs}><OceanBadgeIcon name="reset" /></span>
                <span>{confirmReset ? 'Ketuk lagi: Ulang?' : 'Mulai Ulang'}</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* LAYAR PETA 12 LOKASI */}
      {state.screen === 'map' && (
        <section className={styles.mapStage} aria-label="Peta 12 lokasi Laut Zivi">
          <div className={styles.mapHeader}>
            <h2 className={styles.panelTitle}>Peta Laut ({summary.completedZoneCount}/12)</h2>
            <div className={styles.mapHeaderActions}>
              <button
                id="btn-map-garden"
                type="button"
                className={`${styles.miniPillBtn} ${styles.btnPink}`}
                onClick={handleOpenGardenSandbox}
              >
                <span className={styles.btnIconXs}><OceanBadgeIcon name="garden" /></span>
                <span>Taman</span>
              </button>
            </div>
          </div>

          <div className={styles.mapBoard}>
            <OceanMapPath />
            {ZONES.map((z) => {
              const unlocked = isZoneUnlocked(state, z.index);
              const done = state.completedZones.includes(z.id);
              const active = state.zoneIndex === z.index && !done;
              return (
                <button
                  key={z.id}
                  type="button"
                  data-map-zone={z.id}
                  disabled={!unlocked}
                  className={`${styles.mapNode} ${done ? styles.mapNodeDone : ''} ${
                    active ? styles.mapNodeActive : ''
                  } ${!unlocked ? styles.mapNodeLocked : ''}`}
                  style={{ left: `${z.mapX}%`, top: `${z.mapY}%` }}
                  aria-label={`${z.name}${done ? ' selesai' : unlocked ? '' : ' terkunci'}`}
                  onClick={() => handleSelectZone(z.index)}
                >
                  <span className={styles.mapNodeArt}>
                    <SeaCreatureArt id={z.rewardCreature} />
                  </span>
                  <span className={styles.mapNodeLabel}>{z.index + 1}</span>
                  {done && (
                    <span className={styles.mapNodeCheck}>
                      <UiIcon name="check" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* LAYAR TAMAN KARANG BEBAS */}
      {state.screen === 'garden' && (
        <section className={styles.playStage} aria-label="Taman Karang Kreatif">
          <div className={styles.stageBanner}>
            <span className={styles.stageBadge} style={{ background: STAGE_META.garden.color }}>
              Taman Karang
            </span>
            <span className={styles.stageBannerText}>
              {summary.discoveredCount}/{summary.totalCollectibles} Temuan
            </span>
            <button
              id="btn-garden-back-map"
              type="button"
              className={styles.bannerBackBtn}
              onClick={handleOpenMap}
            >
              Peta
            </button>
          </div>
          <GardenBoard
            mode="sandbox"
            discoveredItems={state.discoveredItems}
            gardenItems={state.gardenItems}
            gardenTheme={state.gardenTheme}
            selectedItem={state.selectedGardenItem}
            onSelectItem={handleGardenSelectItem}
            onPlaceAt={handleGardenPlace}
            onMoveItem={handleGardenMove}
            onRemoveItem={handleGardenRemove}
            onChangeTheme={handleGardenTheme}
            onTapCreatureCheer={() => {
              oceanAudio.play('bubble');
              flashMood('happy', 700);
            }}
          />
        </section>
      )}

      {/* LAYAR BERMAIN UTAMA */}
      {state.screen === 'play' && (
        <section className={styles.playStage} aria-label={`${zone.name} - ${stageMeta.shortLabel}`}>
          <div className={styles.stageBanner}>
            <button
              type="button"
              className={styles.bannerBackBtn}
              aria-label="Buka peta laut"
              onClick={handleOpenMap}
            >
              Peta
            </button>
            <span className={styles.stageBadge} style={{ background: stageMeta.color }}>
              {stageMeta.shortLabel}
            </span>
            <span className={styles.stageBannerText}>{feedbackText || stageMeta.voice}</span>
            <div className={styles.miniZivi}>
              <ZiviArt mood={ziviMood} />
            </div>
          </div>

          {stageData.mode === 'peek' && (
            <PeekBoard
              key={`peek-${state.zoneIndex}`}
              data={stageData}
              completedIds={state.stageCompletedIds}
              hintActive={hintActive}
              onFound={(spotId) => commitAction(spotId, 'splash', 'Ketemu! Lucu sekali!')}
              onEmptyPeek={() => handleGentleMiss('Kosong, coba karang lain ya!')}
            />
          )}

          {stageData.mode === 'clean' && (
            <CleanBoard
              key={`clean-${state.zoneIndex}`}
              data={stageData}
              completedIds={state.stageCompletedIds}
              hintActive={hintActive}
              onCleaned={(itemId) => commitAction(itemId, 'scoop', 'Bersih! Laut makin jernih!')}
              onWrongBin={() => handleGentleMiss('Coba jaring warna yang sama ya!')}
            />
          )}

          {stageData.mode === 'guide' && (
            <GuideBoard
              key={`guide-${state.zoneIndex}`}
              data={stageData}
              completedIds={state.stageCompletedIds}
              hintActive={hintActive}
              onAdvanceNode={(nodeId) => commitAction(nodeId, 'swim', 'Bagus! Ayo berenang terus!')}
              onWrongNode={() => handleGentleMiss('Ketuk gelembung yang berkilau!')}
            />
          )}

          {stageData.mode === 'care' && (
            <CareBoard
              key={`care-${state.zoneIndex}`}
              data={stageData}
              completedIds={state.stageCompletedIds}
              hintActive={hintActive}
              onCared={(objId) => commitAction(objId, 'chime', 'Wah, dia jadi ceria!')}
              onWrongTool={() => handleGentleMiss('Pilih alat yang sama gambarnya!')}
            />
          )}

          {stageData.mode === 'garden' && (
            <GardenBoard
              mode="stage"
              stageData={stageData}
              completedActions={state.stageStep}
              discoveredItems={state.discoveredItems}
              gardenItems={state.gardenItems}
              gardenTheme={state.gardenTheme}
              selectedItem={state.selectedGardenItem}
              hintActive={hintActive}
              onSelectItem={handleGardenSelectItem}
              onPlaceAt={handleGardenPlace}
              onMoveItem={handleGardenMove}
              onRemoveItem={handleGardenRemove}
              onChangeTheme={handleGardenTheme}
              onTapCreatureCheer={() => {
                oceanAudio.play('bubble');
                flashMood('happy', 700);
              }}
            />
          )}
        </section>
      )}

      {/* LAYAR SELESAI LOKASI */}
      {state.screen === 'zone-complete' && (
        <section className={styles.centerStage} aria-label={`${zone.name} selesai`}>
          <div className={styles.heroCard}>
            <div className={styles.rewardShowcase}>
              <div className={styles.rewardItem}>
                <SeaCreatureArt id={zone.rewardCreature} />
                <span>{GARDEN_ITEM_LABELS[zone.rewardCreature]}</span>
              </div>
              <div className={styles.rewardItem}>
                <GardenDecorArt id={zone.rewardDecor} />
                <span>{GARDEN_ITEM_LABELS[zone.rewardDecor]}</span>
              </div>
            </div>
            <span className={styles.brandTag}>Lokasi {zone.index + 1}/12 Selesai!</span>
            <h2 className={styles.panelTitle}>{zone.name} Ceria!</h2>
            <div className={styles.actionRow}>
              <motion.button
                id="btn-zone-next"
                type="button"
                className={`${styles.bigBtn} ${styles.btnPrimary}`}
                onClick={handleNextZone}
                whileTap={{ scale: 0.94 }}
              >
                <span>Lanjut</span>
                <span className={styles.btnIconSm}><UiIcon name="next" /></span>
              </motion.button>
              <button
                type="button"
                className={`${styles.bigBtn} ${styles.btnPink}`}
                onClick={handleOpenGardenSandbox}
              >
                <span className={styles.btnIconSm}><OceanBadgeIcon name="garden" /></span>
                <span>Taman</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* LAYAR AKHIR PETUALANGAN */}
      {state.screen === 'complete' && (
        <section className={styles.centerStage} aria-label="Semua lokasi Laut Zivi selesai">
          <div className={styles.heroCard}>
            <div className={styles.heroMascot}>
              <ZiviArt mood="celebrate" />
            </div>
            <span className={styles.brandTag}>Juara Laut Zivi!</span>
            <h2 className={styles.title}>Hore!</h2>
            <div className={styles.summaryPill}>
              <UiIcon name="star" />
              <span>
                12/12 Lokasi · {summary.discoveredCount}/{summary.totalCollectibles} Temuan
              </span>
            </div>
            <div className={styles.actionRow}>
              <motion.button
                id="btn-complete-garden"
                type="button"
                className={`${styles.bigBtn} ${styles.btnPink}`}
                onClick={handleOpenGardenSandbox}
                whileTap={{ scale: 0.94 }}
              >
                <span className={styles.btnIconSm}><OceanBadgeIcon name="garden" /></span>
                <span>Taman Karang</span>
              </motion.button>
              <motion.button
                id="btn-complete-replay"
                type="button"
                className={`${styles.bigBtn} ${styles.btnPrimary}`}
                onClick={handlePlayAgain}
                whileTap={{ scale: 0.94 }}
              >
                <span className={styles.btnIconSm}><UiIcon name="again" /></span>
                <span>Main Lagi</span>
              </motion.button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
};
