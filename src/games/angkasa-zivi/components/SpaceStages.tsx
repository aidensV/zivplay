/* ZivPlay — Angkasa Zivi: 5 tahap interaktif ruang angkasa */
import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { UiIcon, ZIV_INK } from '../../../shared/art/sharedArt';
import { CARE_LABELS, CARGO_LABELS, TREASURE_LABELS } from '../logic/spaceData';
import { hitTestFlyGate } from '../logic/spaceRules';
import type {
  CollectStageData,
  ConstellationStageData,
  CreatureStageData,
  FlyStageData,
  LaunchStageData,
  PlacedTreasure,
  PlanetDef,
  SpaceStageData,
  TreasureId
} from '../logic/types';
import { CreatureArt } from '../art/CreatureArt';
import { PlanetArt } from '../art/PlanetArt';
import { RocketArt } from '../art/RocketArt';
import { CareItemArt, CargoArt, SpaceIcon, TreasureArt } from '../art/SpaceIcons';
import styles from '../styles/angkasaZivi.module.css';

interface SpaceStageBoardProps {
  planet: PlanetDef;
  data: SpaceStageData;
  stageStep: number;
  stageCompletedIds: string[];
  gentleMissStreak: number;
  shakingId: string | null;
  rocketPos: { xPct: number; yPct: number };
  draftTreasures: PlacedTreasure[];
  selectedTreasure: TreasureId | null;
  onCorrectStep: (stepId: string, feedback?: string) => void;
  onGentleMiss: (choiceId: string) => void;
  onMoveRocket: (xPct: number, yPct: number) => void;
  onFlyBumpSfx: () => void;
  onLaunchSfx: () => void;
  onSelectTreasure: (treasure: TreasureId) => void;
  onPlaceTreasure: (treasure: TreasureId, xPct: number, yPct: number) => void;
  onUndoTreasure: () => void;
  onFinishCollect: () => void;
}

export const SpaceStageBoard: React.FC<SpaceStageBoardProps> = (props) => {
  switch (props.data.mode) {
    case 'launch':
      return <LaunchBoard {...props} data={props.data} />;
    case 'fly':
      return <FlyBoard {...props} data={props.data} />;
    case 'constellation':
      return <ConstellationBoard {...props} data={props.data} />;
    case 'creature':
      return <CreatureBoard {...props} data={props.data} />;
    case 'collect':
      return <CollectBoard {...props} data={props.data} />;
  }
};

/* ---------- 1. LAUNCH: Siapkan Muatan & Luncurkan Roket ---------- */
const LaunchBoard: React.FC<SpaceStageBoardProps & { data: LaunchStageData }> = ({
  planet,
  data,
  stageStep,
  stageCompletedIds,
  gentleMissStreak,
  shakingId,
  onCorrectStep,
  onGentleMiss,
  onLaunchSfx
}) => {
  const [launching, setLaunching] = useState(false);
  const cargoTargetCount = data.cargoSlots.length;
  const loadedCount = Math.min(cargoTargetCount, stageStep);
  const nextNeeded = loadedCount < cargoTargetCount ? data.cargoSlots[loadedCount] : null;
  const readyToLaunch = loadedCount >= cargoTargetCount;
  const showHint = gentleMissStreak >= 2;

  const handleLaunchClick = () => {
    if (!readyToLaunch || launching) return;
    setLaunching(true);
    onLaunchSfx();
    window.setTimeout(() => {
      onCorrectStep(`launch-go-${planet.id}`, 'Meluncur! Wuuuss!');
      setLaunching(false);
    }, 320);
  };

  return (
    <div className={styles.stageCard}>
      <div className={styles.launchLayout}>
        <div className={styles.launchpadPane}>
          <div className={styles.planetPeek}>
            <PlanetArt planet={planet} />
          </div>
          <motion.div
            className={styles.launchpadRocket}
            animate={launching ? { y: -180, scale: 0.9 } : { y: [0, -5, 0] }}
            transition={
              launching
                ? { duration: 0.42, ease: 'easeIn' }
                : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
            }
          >
            <RocketArt
              orientation="up"
              thrusting={launching || readyToLaunch}
              filledSlots={loadedCount}
              totalSlots={cargoTargetCount}
            />
          </motion.div>
          <div className={styles.launchpadBase} aria-hidden="true" />
        </div>

        <div className={styles.cargoPane}>
          <div className={styles.slotStrip}>
            {data.cargoSlots.map((slot, idx) => {
              const filled = idx < loadedCount;
              const isCurrent = idx === loadedCount;
              return (
                <div
                  key={`${slot}-${idx}`}
                  className={`${styles.cargoSlot} ${filled ? styles.cargoSlotFilled : ''} ${
                    isCurrent ? styles.cargoSlotCurrent : ''
                  }`}
                >
                  <CargoArt id={slot} />
                  {filled && (
                    <span className={styles.slotCheck}>
                      <UiIcon name="check" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className={styles.cargoRack}>
            {data.dockItems.map((item) => {
              const isUsed = data.cargoSlots.slice(0, loadedCount).includes(item);
              const isTarget = nextNeeded === item;
              const isShake = shakingId === item;
              return (
                <motion.button
                  key={item}
                  id={`cargo-btn-${item}`}
                  type="button"
                  disabled={isUsed || readyToLaunch}
                  className={`${styles.cargoBtn} ${isUsed ? styles.cargoBtnUsed : ''} ${
                    showHint && isTarget ? styles.hintGlow : ''
                  } ${isShake ? styles.shake : ''}`}
                  onClick={() => {
                    if (isTarget) {
                      onCorrectStep(`cargo-${planet.id}-${loadedCount}`, CARGO_LABELS[item]);
                    } else {
                      onGentleMiss(item);
                    }
                  }}
                  whileHover={!isUsed && !readyToLaunch ? { y: -3, scale: 1.04 } : undefined}
                  whileTap={!isUsed && !readyToLaunch ? { scale: 0.94 } : undefined}
                >
                  <span className={styles.cargoIcon}>
                    <CargoArt id={item} />
                  </span>
                  <span className={styles.cargoLabel}>{CARGO_LABELS[item]}</span>
                </motion.button>
              );
            })}
          </div>

          <button
            id="btn-rocket-launch"
            type="button"
            disabled={!readyToLaunch || launching}
            className={`${styles.launchBtn} ${readyToLaunch ? styles.launchBtnReady : styles.launchBtnWait}`}
            onClick={handleLaunchClick}
          >
            <span className={styles.btnInlineIcon}><SpaceIcon name="launch" /></span>
            <span>{readyToLaunch ? 'Luncurkan!' : `Isi ${cargoTargetCount - loadedCount} lagi`}</span>
          </button>
        </div>
      </div>
      {stageCompletedIds.length < 0 && <span />}
    </div>
  );
};

/* ---------- 2. FLY: Arahkan Roket Melewati Cincin Bintang ---------- */
const FlyBoard: React.FC<SpaceStageBoardProps & { data: FlyStageData }> = ({
  planet,
  data,
  stageCompletedIds,
  rocketPos,
  onCorrectStep,
  onMoveRocket,
  onFlyBumpSfx
}) => {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const lastBumpRef = useRef(0);
  const [bumpPulse, setBumpPulse] = useState(false);

  const steerTo = (xPct: number, yPct: number) => {
    const clampedX = Math.max(8, Math.min(92, xPct));
    const clampedY = Math.max(12, Math.min(88, yPct));
    onMoveRocket(clampedX, clampedY);

    // Cek sentuhan lembut dengan meteor/gelembung
    const now = Date.now();
    for (const h of data.hazards) {
      if (Math.hypot(clampedX - h.xPct, clampedY - h.yPct) <= h.radius + 4) {
        if (now - lastBumpRef.current > 450) {
          lastBumpRef.current = now;
          onFlyBumpSfx();
          setBumpPulse(true);
          window.setTimeout(() => setBumpPulse(false), 260);
        }
        break;
      }
    }

    // Hanya melewati cincin/bintang yang dihitung sebagai aksi bermakna!
    for (const gate of data.gates) {
      if (stageCompletedIds.includes(gate.gateId)) continue;
      if (hitTestFlyGate({ xPct: clampedX, yPct: clampedY }, gate, 13)) {
        onCorrectStep(gate.gateId, 'Hore! Dapat bintang!');
        break;
      }
    }
  };

  const handlePointerToArena = (clientX: number, clientY: number) => {
    const el = arenaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const yPct = ((clientY - rect.top) / Math.max(1, rect.height)) * 100;
    steerTo(xPct, yPct);
  };

  const nudge = (dx: number, dy: number) => {
    steerTo(rocketPos.xPct + dx, rocketPos.yPct + dy);
  };

  const nextGate = data.gates.find((g) => !stageCompletedIds.includes(g.gateId));

  return (
    <div className={styles.stageCard}>
      <div className={styles.flyWrapper}>
        <div
          ref={arenaRef}
          id="fly-arena"
          className={styles.flyArena}
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            handlePointerToArena(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            handlePointerToArena(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
        >
          {/* Planet tujuan di ujung kanan */}
          <div className={styles.flyGoalPlanet} aria-hidden="true">
            <PlanetArt planet={planet} />
          </div>

          {/* Meteor/gelembung ruang lembut (tidak gagal!) */}
          {data.hazards.map((h) => (
            <div
              key={h.id}
              className={styles.flyHazard}
              style={{ left: `${h.xPct}%`, top: `${h.yPct}%` }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 40 40">
                <circle cx="20" cy="20" r="15" fill="#7D88A8" stroke={ZIV_INK} strokeWidth="2.6" />
                <circle cx="15" cy="15" r="4" fill="#596482" />
                <circle cx="26" cy="24" r="3" fill="#596482" />
              </svg>
            </div>
          ))}

          {/* Cincin & bintang tujuan yang bisa disentuh atau dilewati */}
          {data.gates.map((gate) => {
            const done = stageCompletedIds.includes(gate.gateId);
            const isNext = nextGate?.gateId === gate.gateId;
            return (
              <motion.button
                key={gate.gateId}
                id={`fly-gate-${gate.gateId}`}
                type="button"
                aria-label="Cincin bintang"
                disabled={done}
                className={`${styles.flyGate} ${done ? styles.flyGateDone : ''} ${
                  isNext ? styles.flyGateNext : ''
                }`}
                style={{ left: `${gate.xPct}%`, top: `${gate.yPct}%` }}
                onClick={(e) => {
                  e.stopPropagation();
                  steerTo(gate.xPct, gate.yPct);
                }}
                animate={isNext ? { scale: [1, 1.15, 1] } : undefined}
                transition={{ duration: 1.1, repeat: Infinity }}
              >
                {gate.kind === 'ring' && (
                  <svg viewBox="0 0 48 48">
                    <circle cx="24" cy="24" r="17" fill="rgba(255, 224, 102, 0.22)" stroke={done ? '#6CE0A0' : '#FFD147'} strokeWidth="6" />
                    <circle cx="24" cy="24" r="17" fill="none" stroke={ZIV_INK} strokeWidth="2" />
                  </svg>
                )}
                {gate.kind === 'star' && (
                  <svg viewBox="0 0 48 48">
                    <path d="M24 5l5.5 11.5L42 18l-9 8.8 2.2 12.7L24 33.4 12.8 39.5 15 26.8 6 18l12.5-1.5L24 5Z" fill={done ? '#6CE0A0' : '#FFD147'} stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
                  </svg>
                )}
                {gate.kind === 'gem' && (
                  <svg viewBox="0 0 48 48">
                    <path d="M24 5l14 14-14 24L10 19 24 5Z" fill={done ? '#6CE0A0' : '#7BF0FF'} stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
                  </svg>
                )}
              </motion.button>
            );
          })}

          {/* Roket Zivi */}
          <motion.div
            className={`${styles.flyRocket} ${bumpPulse ? styles.shake : ''}`}
            animate={{ left: `${rocketPos.xPct}%`, top: `${rocketPos.yPct}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            style={{ pointerEvents: 'none' }}
          >
            <RocketArt orientation="right" thrusting />
          </motion.div>
        </div>

        {/* Tombol arah besar ramah jempol anak */}
        <div className={styles.flyPadRow} aria-label="Arah roket">
          <button id="btn-fly-left" type="button" className={styles.dirBtn} onClick={() => nudge(-12, 0)} aria-label="Kiri">
            ←
          </button>
          <button id="btn-fly-up" type="button" className={styles.dirBtn} onClick={() => nudge(0, -12)} aria-label="Atas">
            ↑
          </button>
          <button id="btn-fly-down" type="button" className={styles.dirBtn} onClick={() => nudge(0, 12)} aria-label="Bawah">
            ↓
          </button>
          <button id="btn-fly-right" type="button" className={styles.dirBtn} onClick={() => nudge(12, 0)} aria-label="Kanan">
            →
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------- 3. CONSTELLATION: Sambung Rasi Bintang ---------- */
const ConstellationBoard: React.FC<SpaceStageBoardProps & { data: ConstellationStageData }> = ({
  planet,
  data,
  stageCompletedIds,
  gentleMissStreak,
  shakingId,
  onCorrectStep,
  onGentleMiss
}) => {
  const skyRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const connectedCount = stageCompletedIds.length; // jumlah segmen terhubung
  const nextTargetIdx = Math.min(data.stars.length - 1, connectedCount + 1);
  const showHint = gentleMissStreak >= 2;

  const tryConnectStar = (idx: number) => {
    // Izinkan ketuk bintang berikutnya; jika baru mulai dan anak ketuk bintang 0, beri umpan balik lembut
    if (idx === nextTargetIdx) {
      const segId = `seg-${planet.id}-${idx}`;
      onCorrectStep(segId, `Bintang ${idx + 1}!`);
      return;
    }
    if (idx === 0 && connectedCount === 0) {
      // Tetap bantu anak dengan menyorot bintang 2
      onGentleMiss(data.stars[idx].starId);
      return;
    }
    if (idx > nextTargetIdx) {
      onGentleMiss(data.stars[idx].starId);
    }
  };

  const checkDragNearStar = (clientX: number, clientY: number) => {
    const el = skyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const yPct = ((clientY - rect.top) / Math.max(1, rect.height)) * 100;
    const target = data.stars[nextTargetIdx];
    if (!target) return;
    if (Math.hypot(xPct - target.xPct, yPct - target.yPct) <= 10.5) {
      tryConnectStar(nextTargetIdx);
    }
  };

  useEffect(() => {
    const onUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener('pointerup', onUp);
    return () => window.removeEventListener('pointerup', onUp);
  }, []);

  return (
    <div className={styles.stageCard}>
      <div className={styles.constellationHeader}>
        <span className={styles.constellationPill}>
          Rasi {data.shapeName} • {connectedCount}/{data.segmentsRequired} garis
        </span>
      </div>
      <div
        ref={skyRef}
        id="constellation-sky"
        className={styles.constellationSky}
        onPointerDown={(e) => {
          draggingRef.current = true;
          checkDragNearStar(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          checkDragNearStar(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
      >
        {/* Garis rasi bintang */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.constellationSvg} aria-hidden="true">
          {/* Garis panduan putus-putus lembut */}
          {data.stars.slice(0, -1).map((s, idx) => {
            const nxt = data.stars[idx + 1];
            return (
              <line
                key={`guide-${idx}`}
                x1={s.xPct}
                y1={s.yPct}
                x2={nxt.xPct}
                y2={nxt.yPct}
                stroke="rgba(255, 240, 170, 0.24)"
                strokeWidth="0.9"
                strokeDasharray="2.5 2.5"
              />
            );
          })}
          {/* Garis emas yang sudah tersambung */}
          {data.stars.slice(0, connectedCount).map((s, idx) => {
            const nxt = data.stars[idx + 1];
            if (!nxt) return null;
            return (
              <line
                key={`lit-${idx}`}
                x1={s.xPct}
                y1={s.yPct}
                x2={nxt.xPct}
                y2={nxt.yPct}
                stroke="#FFD147"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* Tombol bintang */}
        {data.stars.map((star, idx) => {
          const isStart = idx === 0;
          const isLit = idx <= connectedCount;
          const isNext = idx === nextTargetIdx && connectedCount < data.segmentsRequired;
          const isShake = shakingId === star.starId;
          return (
            <motion.button
              key={`${star.starId}-${idx}`}
              id={`constellation-star-${idx}`}
              type="button"
              aria-label={`Bintang ${idx + 1}`}
              className={`${styles.starNode} ${isLit || isStart ? styles.starNodeLit : ''} ${
                isNext ? styles.starNodeNext : ''
              } ${showHint && isNext ? styles.hintGlow : ''} ${isShake ? styles.shake : ''}`}
              style={{ left: `${star.xPct}%`, top: `${star.yPct}%` }}
              onClick={(e) => {
                e.stopPropagation();
                tryConnectStar(idx);
              }}
              animate={isNext ? { scale: [1, 1.18, 1] } : undefined}
              transition={{ duration: 0.95, repeat: Infinity }}
            >
              <span>{idx + 1}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- 4. CREATURE: Temukan & Bantu Makhluk Lucu ---------- */
const CreatureBoard: React.FC<SpaceStageBoardProps & { data: CreatureStageData }> = ({
  planet,
  data,
  stageStep,
  gentleMissStreak,
  shakingId,
  onCorrectStep,
  onGentleMiss
}) => {
  const currentStep = data.steps[Math.min(stageStep, data.steps.length - 1)];
  const showHint = gentleMissStreak >= 2;
  const isFind = currentStep.kind === 'find';
  const hidingSpotIdx = currentStep.spotIndex;

  return (
    <div className={styles.stageCard}>
      {isFind ? (
        <div className={styles.creatureFindArea}>
          <div className={styles.creatureBanner}>
            <span>Di mana {data.creatureName}? Ketuk tempat yang bergoyang!</span>
          </div>
          <div className={styles.spotsCanvas}>
            {data.spots.map((spot, idx) => {
              const isHere = idx === hidingSpotIdx;
              const isShake = shakingId === spot.id;
              return (
                <motion.button
                  key={spot.id}
                  id={`hide-spot-${idx}`}
                  type="button"
                  aria-label={`Tempat sembunyi ${idx + 1}`}
                  className={`${styles.hideSpotBtn} ${showHint && isHere ? styles.hintGlow : ''} ${
                    isShake ? styles.shake : ''
                  }`}
                  style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                  animate={isHere ? { rotate: [0, -5, 5, 0] } : undefined}
                  transition={isHere ? { duration: 1.5, repeat: Infinity } : undefined}
                  onClick={() => {
                    if (isHere) {
                      onCorrectStep(currentStep.stepId, `Ketemu ${data.creatureName}!`);
                    } else {
                      onGentleMiss(spot.id);
                    }
                  }}
                >
                  {spot.cover === 'rock' && (
                    <svg viewBox="0 0 80 64">
                      <path d="M12 52 Q16 14 44 12 Q68 18 70 52 Z" fill="#9AA5C7" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
                      <circle cx="34" cy="30" r="5" fill="#7582A6" />
                      <circle cx="52" cy="40" r="4" fill="#7582A6" />
                    </svg>
                  )}
                  {spot.cover === 'cloud' && (
                    <svg viewBox="0 0 80 64">
                      <path d="M18 48a12 12 0 0 1 2-23.5A15 15 0 0 1 50 22a11 11 0 0 1 12 26H18Z" fill="#EDF4FF" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
                    </svg>
                  )}
                  {spot.cover === 'crystal' && (
                    <svg viewBox="0 0 80 64">
                      <path d="M22 52L14 26l14-14 14 14-6 26H22Z" fill="#8AE8FF" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
                      <path d="M40 52L36 30l12-18 16 16-8 24H40Z" fill="#C792FF" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
                    </svg>
                  )}
                  {spot.cover === 'bush' && (
                    <svg viewBox="0 0 80 64">
                      <path d="M14 50a14 14 0 0 1 8-22 15 15 0 0 1 28-4 14 14 0 0 1 16 26H14Z" fill="#63D8A0" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
                    </svg>
                  )}
                  {/* Kuping/antena mengintip sedikit */}
                  {isHere && (
                    <span className={styles.peekBadge} aria-hidden="true">!</span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className={styles.creatureCareArea}>
          <div className={styles.creatureHero}>
            <div className={styles.creatureAvatar}>
              <CreatureArt planet={planet} happy={stageStep > 1} />
            </div>
            {currentStep.need && (
              <div className={styles.wantBubble}>
                <span className={styles.wantIcon}>
                  <CareItemArt id={currentStep.need} />
                </span>
                <span className={styles.wantText}>{CARE_LABELS[currentStep.need]}</span>
              </div>
            )}
          </div>

          <div className={styles.careChoicesRow}>
            {data.careChoices.map((choice) => {
              const isNeed = currentStep.need === choice;
              const isShake = shakingId === choice;
              return (
                <motion.button
                  key={choice}
                  id={`care-btn-${choice}`}
                  type="button"
                  className={`${styles.careBtn} ${showHint && isNeed ? styles.hintGlow : ''} ${
                    isShake ? styles.shake : ''
                  }`}
                  onClick={() => {
                    if (isNeed) {
                      onCorrectStep(currentStep.stepId, `Terima kasih! ${data.creatureName} senang!`);
                    } else {
                      onGentleMiss(choice);
                    }
                  }}
                  whileHover={{ y: -3, scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <span className={styles.careIcon}>
                    <CareItemArt id={choice} />
                  </span>
                  <span className={styles.careLabel}>{CARE_LABELS[choice]}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------- 5. COLLECT: Tempel Harta Bintang di Sekitar Planet ---------- */
const CollectBoard: React.FC<SpaceStageBoardProps & { data: CollectStageData }> = ({
  planet,
  data,
  draftTreasures,
  selectedTreasure,
  onSelectTreasure,
  onPlaceTreasure,
  onUndoTreasure,
  onFinishCollect
}) => {
  const orbitRef = useRef<HTMLDivElement | null>(null);
  const activeTreasure = selectedTreasure ?? data.availableTreasures[0];
  const ready = draftTreasures.length >= data.targetCount;

  const handleOrbitTap = (clientX: number, clientY: number) => {
    const el = orbitRef.current;
    if (!el || !activeTreasure) return;
    const rect = el.getBoundingClientRect();
    const xPct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const yPct = ((clientY - rect.top) / Math.max(1, rect.height)) * 100;
    onPlaceTreasure(activeTreasure, xPct, yPct);
  };

  return (
    <div className={styles.stageCard}>
      <div className={styles.collectLayout}>
        <div
          ref={orbitRef}
          id="planet-orbit-canvas"
          className={styles.orbitCanvas}
          onClick={(e) => handleOrbitTap(e.clientX, e.clientY)}
        >
          <div className={styles.orbitPlanetWrap}>
            <PlanetArt planet={planet} treasures={draftTreasures} sparkle={ready} />
          </div>
          {draftTreasures.length === 0 && (
            <span className={styles.orbitTapHint}>Ketuk sekitar planet!</span>
          )}
        </div>

        <div className={styles.collectTrayPane}>
          <div className={styles.treasureGrid}>
            {data.availableTreasures.map((tr) => {
              const selected = activeTreasure === tr;
              return (
                <motion.button
                  key={tr}
                  id={`treasure-btn-${tr}`}
                  type="button"
                  className={`${styles.treasureBtn} ${selected ? styles.treasureBtnSelected : ''}`}
                  onClick={() => onSelectTreasure(tr)}
                  whileTap={{ scale: 0.92 }}
                >
                  <span className={styles.treasureIcon}>
                    <TreasureArt id={tr} />
                  </span>
                  <span className={styles.treasureLabel}>{TREASURE_LABELS[tr]}</span>
                </motion.button>
              );
            })}
          </div>

          <div className={styles.collectActionsRow}>
            <button
              id="btn-treasure-undo"
              type="button"
              disabled={draftTreasures.length === 0}
              className={styles.secondaryBtn}
              onClick={onUndoTreasure}
            >
              <span className={styles.btnInlineIcon}><SpaceIcon name="undo" /></span>
              <span>Batal</span>
            </button>
            <button
              id="btn-save-planet"
              type="button"
              disabled={!ready}
              className={`${styles.launchBtn} ${ready ? styles.saveBtnReady : styles.launchBtnWait}`}
              onClick={onFinishCollect}
            >
              <span className={styles.btnInlineIcon}><SpaceIcon name="album" /></span>
              <span>
                {ready ? 'Simpan Planet!' : `Tempel ${data.targetCount - draftTreasures.length} lagi`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
