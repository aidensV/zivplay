/* ZivPlay — Bengkel Zivi: 5 papan tahap taktil (rakit, roda, cuci, cat/stiker, uji jalan) */
import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { UiIcon } from '../../../shared/art/sharedArt';
import {
  PAINT_COLORS,
  STICKER_LABELS,
  WHEEL_STYLES
} from '../logic/workshopData';
import type {
  AssembleStageData,
  PaintColorId,
  PaintStageData,
  PartKind,
  StickerId,
  TuneStageData,
  VehicleDef,
  WashStageData,
  WashToolId,
  WheelStyleId,
  WheelsStageData,
  WorkshopProgressState,
  WorkshopStageData
} from '../logic/types';
import { countPaintActions } from '../logic/workshopRules';
import { VehicleArt } from '../art/VehicleArt';
import {
  PartArt,
  StickerArt,
  TuneActionIcon,
  WashToolIcon,
  WheelPreviewIcon,
  WorkshopIcon
} from '../art/WorkshopIcons';
import styles from '../styles/bengkelZivi.module.css';

interface WorkshopStageBoardProps {
  stageData: WorkshopStageData;
  vehicle: VehicleDef;
  progress: WorkshopProgressState;
  shakingId: string | null;
  onCompleteStep: (stepId: string, feedback?: string) => void;
  onGentleMiss: (choiceId: string) => void;
  onSelectWheelStyle: (style: WheelStyleId) => void;
  onSelectWashTool: (tool: WashToolId) => void;
  onPaintColor: (color: PaintColorId) => void;
  onSelectSticker: (sticker: StickerId) => void;
  onPlaceSticker: (sticker: StickerId, xPct: number, yPct: number) => void;
  onUndoSticker: () => void;
  onFinishPaint: () => void;
  onTuneFeedback: (kind: string) => void;
}

/* ---------- TAHAP 1: RAKIT KOMPONEN KE SILUET ---------- */
const AssembleBoard: React.FC<{
  data: AssembleStageData;
  vehicle: VehicleDef;
  completedIds: string[];
  gentleMissStreak: number;
  shakingId: string | null;
  onCompleteStep: (stepId: string, feedback?: string) => void;
  onGentleMiss: (choiceId: string) => void;
}> = ({ data, vehicle, completedIds, gentleMissStreak, shakingId, onCompleteStep, onGentleMiss }) => {
  const [selectedPart, setSelectedPart] = useState<PartKind | null>(null);
  const doneSet = useMemo(() => new Set(completedIds), [completedIds]);

  const activeSlot = data.slots.find((s) => !doneSet.has(s.slotId)) ?? null;
  const showHint = gentleMissStreak >= 1;

  const handleTrayTap = (item: AssembleStageData['tray'][number]) => {
    if (item.isDistractor) {
      onGentleMiss(item.partId);
      return;
    }
    const matchingSlot = data.slots.find((s) => s.part === item.part && !doneSet.has(s.slotId));
    if (!matchingSlot) return;

    // Ramah anak 4 tahun: ketuk komponen yang cocok langsung menempel ke siluet, atau pilih lalu ketuk slot
    if (selectedPart === item.part) {
      setSelectedPart(null);
      onCompleteStep(matchingSlot.slotId, `${item.label} terpasang!`);
    } else if (activeSlot && activeSlot.part === item.part) {
      setSelectedPart(null);
      onCompleteStep(matchingSlot.slotId, `${item.label} pas sekali!`);
    } else {
      setSelectedPart(item.part);
    }
  };

  const handleSlotTap = (slot: AssembleStageData['slots'][number]) => {
    if (doneSet.has(slot.slotId)) return;
    if (selectedPart === slot.part) {
      setSelectedPart(null);
      onCompleteStep(slot.slotId, `${slot.label} pas!`);
    } else if (selectedPart && selectedPart !== slot.part) {
      onGentleMiss(slot.slotId);
    } else {
      setSelectedPart(slot.part);
    }
  };

  return (
    <div className={styles.stageLayout}>
      <div className={styles.bayCard}>
        <div className={styles.bayBanner}>
          <span className={styles.tinyIcon}><WorkshopIcon name="wrench" /></span>
          <span>Pasang ke bayangan: {activeSlot ? activeSlot.label : 'Hebat!'}</span>
        </div>
        <div className={styles.vehicleCanvas}>
          <VehicleArt
            vehicle={vehicle}
            silhouetteOnly={completedIds.length < Math.ceil(data.slots.length / 2)}
            showAllWheels={false}
          />
          {/* Slot siluet interaktif */}
          {data.slots.map((slot) => {
            const isDone = doneSet.has(slot.slotId);
            const isActive = activeSlot?.slotId === slot.slotId;
            const isGlow = isActive && (showHint || selectedPart === slot.part);
            return (
              <motion.button
                key={slot.slotId}
                type="button"
                className={`${styles.silhouetteSlot} ${isDone ? styles.silhouetteSlotDone : ''} ${isGlow ? styles.silhouetteSlotGlow : ''} ${shakingId === slot.slotId ? styles.wobble : ''}`}
                style={{ left: `${slot.xPct}%`, top: `${slot.yPct}%` }}
                onClick={() => handleSlotTap(slot)}
                aria-label={isDone ? `${slot.label} sudah dipasang` : `Pasang ${slot.label}`}
                whileTap={{ scale: 0.92 }}
              >
                <span className={isDone ? styles.partSolid : styles.partGhost}>
                  <PartArt part={slot.part} colorHex={slot.colorHex} />
                </span>
                {isDone && (
                  <span className={styles.slotCheck} aria-hidden="true">
                    <UiIcon name="check" />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className={styles.trayCard}>
        <div className={styles.trayHeader}>
          <span className={styles.trayTitle}>Pilih Bagian</span>
          <span className={styles.countPill}>{completedIds.length}/{data.slots.length}</span>
        </div>
        <div className={styles.partGrid}>
          {data.tray.map((item) => {
            const isUsed =
              !item.isDistractor &&
              data.slots.some((s) => s.part === item.part && doneSet.has(s.slotId));
            const isHinted = showHint && activeSlot?.part === item.part;
            const isSelected = selectedPart === item.part;
            return (
              <motion.button
                key={item.partId}
                type="button"
                disabled={isUsed}
                className={`${styles.partTile} ${isUsed ? styles.partTileDone : ''} ${isSelected ? styles.partTileSelected : ''} ${isHinted ? styles.hintPulse : ''} ${shakingId === item.partId ? styles.wobble : ''}`}
                onClick={() => handleTrayTap(item)}
                aria-label={item.label}
                whileTap={{ scale: 0.92 }}
              >
                <span className={styles.partTileArt}>
                  <PartArt part={item.part} colorHex={item.colorHex} />
                </span>
                <span className={styles.tileLabel}>{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------- TAHAP 2: PASANG RODA & KENCANGKAN BAUT ---------- */
const WheelsBoard: React.FC<{
  data: WheelsStageData;
  vehicle: VehicleDef;
  selectedStyle: WheelStyleId;
  completedIds: string[];
  onSelectStyle: (style: WheelStyleId) => void;
  onCompleteStep: (stepId: string, feedback?: string) => void;
}> = ({ data, vehicle, selectedStyle, completedIds, onSelectStyle, onCompleteStep }) => {
  const doneSet = useMemo(() => new Set(completedIds), [completedIds]);
  const [spinBump, setSpinBump] = useState(false);

  const mountedAxleIds = useMemo(() => {
    const ids = new Set<string>();
    for (const st of data.steps) {
      if (st.action === 'mount' && doneSet.has(st.stepId)) ids.add(st.axleId);
    }
    return Array.from(ids);
  }, [data.steps, doneSet]);

  const nextStep = data.steps.find((s) => !doneSet.has(s.stepId)) ?? null;

  const handleAxleTap = (axleId: string) => {
    // Cari langkah belum selesai pada poros ini (mount dulu, lalu tighten)
    const step =
      data.steps.find((s) => s.axleId === axleId && !doneSet.has(s.stepId)) ?? nextStep;
    if (!step) return;
    if (step.action === 'tighten') {
      setSpinBump(true);
      setTimeout(() => setSpinBump(false), 450);
    }
    onCompleteStep(step.stepId, step.action === 'mount' ? 'Roda terpasang!' : 'Klik! Baut kencang!');
  };

  return (
    <div className={styles.stageLayout}>
      <div className={styles.bayCard}>
        <div className={styles.bayBanner}>
          <span className={styles.tinyIcon}><WorkshopIcon name="wheel" /></span>
          <span>{nextStep ? nextStep.label : 'Semua roda kencang!'}</span>
        </div>
        <div className={styles.vehicleCanvas}>
          <VehicleArt
            vehicle={vehicle}
            wheelStyle={selectedStyle}
            mountedAxleIds={mountedAxleIds}
            showAllWheels={false}
            spinningWheels={spinBump}
          />
          {/* Target sentuh besar di setiap poros roda */}
          {vehicle.axlePositions.map((ax) => {
            const hasPending = data.steps.some((s) => s.axleId === ax.id && !doneSet.has(s.stepId));
            const isNext = nextStep?.axleId === ax.id;
            const pendingAction = data.steps.find((s) => s.axleId === ax.id && !doneSet.has(s.stepId))?.action;
            return (
              <motion.button
                key={ax.id}
                type="button"
                className={`${styles.axleTarget} ${isNext ? styles.axleTargetGlow : ''} ${!hasPending ? styles.axleTargetDone : ''}`}
                style={{
                  left: `${(ax.x / 240) * 100}%`,
                  top: `${(ax.y / 150) * 100}%`
                }}
                disabled={!hasPending}
                onClick={() => handleAxleTap(ax.id)}
                aria-label={hasPending ? (pendingAction === 'mount' ? 'Pasang roda' : 'Kencangkan baut') : 'Roda siap'}
                whileTap={{ scale: 0.9 }}
              >
                {hasPending ? (
                  <WorkshopIcon name={pendingAction === 'mount' ? 'wheel' : 'wrench'} />
                ) : (
                  <UiIcon name="check" />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className={styles.trayCard}>
        <div className={styles.trayHeader}>
          <span className={styles.trayTitle}>Model Roda</span>
          <span className={styles.countPill}>{completedIds.length}/{data.steps.length}</span>
        </div>
        <div className={styles.wheelStyleGrid}>
          {data.availableStyles.map((stId) => (
            <button
              key={stId}
              type="button"
              className={`${styles.wheelStyleTile} ${selectedStyle === stId ? styles.partTileSelected : ''}`}
              onClick={() => onSelectStyle(stId)}
              aria-label={`Pilih roda ${WHEEL_STYLES[stId].label}`}
            >
              <span className={styles.wheelPreview}><WheelPreviewIcon styleId={stId} /></span>
              <span className={styles.tileLabel}>{WHEEL_STYLES[stId].label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className={styles.primaryBtn}
          style={{ width: '100%', marginTop: 6 }}
          disabled={!nextStep}
          onClick={() => nextStep && handleAxleTap(nextStep.axleId)}
        >
          <span className={styles.btnInlineIcon}>
            <WorkshopIcon name={nextStep?.action === 'mount' ? 'wheel' : 'wrench'} />
          </span>
          <span>{nextStep ? nextStep.label : 'Mantap!'}</span>
        </button>
      </div>
    </div>
  );
};

/* ---------- TAHAP 3: CUCI BERCAK (USAP / KETUK) ---------- */
const WashBoard: React.FC<{
  data: WashStageData;
  vehicle: VehicleDef;
  paintColor: PaintColorId;
  wheelStyle: WheelStyleId;
  selectedTool: WashToolId;
  completedIds: string[];
  onSelectTool: (tool: WashToolId) => void;
  onCompleteStep: (stepId: string, feedback?: string) => void;
}> = ({
  data,
  vehicle,
  paintColor,
  wheelStyle,
  selectedTool,
  completedIds,
  onSelectTool,
  onCompleteStep
}) => {
  const doneSet = useMemo(() => new Set(completedIds), [completedIds]);
  const remainingSpots = useMemo(
    () => data.spots.filter((s) => !doneSet.has(s.spotId)),
    [data.spots, doneSet]
  );
  const [bubbles, setBubbles] = useState<Array<{ id: number; xPct: number; yPct: number }>>([]);
  const areaRef = useRef<HTMLDivElement | null>(null);
  const scrubbingRef = useRef(false);

  const cleanSpot = (spot: WashStageData['spots'][number]) => {
    if (doneSet.has(spot.spotId)) return;
    const bid = Date.now() + Math.random();
    setBubbles((prev) => [...prev.slice(-8), { id: bid, xPct: spot.xPct, yPct: spot.yPct }]);
    setTimeout(() => {
      setBubbles((prev) => prev.filter((b) => b.id !== bid));
    }, 650);
    onCompleteStep(spot.spotId, 'Cling! Bersih!');
  };

  const handlePointerScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current || !areaRef.current) return;
    const rect = areaRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    for (const spot of remainingSpots) {
      if (Math.hypot(xPct - spot.xPct, yPct - spot.yPct) < 12) {
        cleanSpot(spot);
        break;
      }
    }
  };

  return (
    <div className={styles.stageLayout}>
      <div className={styles.bayCard}>
        <div className={styles.bayBanner}>
          <span className={styles.tinyIcon}><WashToolIcon tool={selectedTool} /></span>
          <span>Gosok bercak! ({completedIds.length}/{data.spots.length})</span>
        </div>
        <div
          ref={areaRef}
          className={`${styles.vehicleCanvas} ${styles.scrubArea}`}
          onPointerDown={() => {
            scrubbingRef.current = true;
          }}
          onPointerUp={() => {
            scrubbingRef.current = false;
          }}
          onPointerCancel={() => {
            scrubbingRef.current = false;
          }}
          onPointerMove={handlePointerScrub}
        >
          <VehicleArt
            vehicle={vehicle}
            paintColor={paintColor}
            wheelStyle={wheelStyle}
            dirtSpots={remainingSpots}
          />
          {remainingSpots.map((spot) => (
            <motion.button
              key={spot.spotId}
              type="button"
              className={styles.dirtHitTarget}
              style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
              onClick={() => cleanSpot(spot)}
              aria-label="Bersihkan bercak kotor"
              whileTap={{ scale: 0.78 }}
            />
          ))}
          {bubbles.map((b) => (
            <motion.span
              key={b.id}
              className={styles.bubblePop}
              style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
              initial={{ scale: 0.4, opacity: 1, y: 0 }}
              animate={{ scale: 1.45, opacity: 0, y: -26 }}
              transition={{ duration: 0.58, ease: 'easeOut' }}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>

      <div className={styles.trayCard}>
        <div className={styles.trayHeader}>
          <span className={styles.trayTitle}>Alat Cuci</span>
          <span className={styles.countPill}>{completedIds.length}/{data.spots.length}</span>
        </div>
        <div className={styles.washToolsRow}>
          {(['sponge', 'soap', 'hose'] as const).map((tool) => (
            <button
              key={tool}
              type="button"
              className={`${styles.toolTile} ${selectedTool === tool ? styles.partTileSelected : ''}`}
              onClick={() => onSelectTool(tool)}
              aria-label={tool === 'sponge' ? 'Spons' : tool === 'soap' ? 'Busa Sabun' : 'Selang Air'}
            >
              <span className={styles.toolTileIcon}><WashToolIcon tool={tool} /></span>
              <span className={styles.tileLabel}>
                {tool === 'sponge' ? 'Spons' : tool === 'soap' ? 'Busa' : 'Air'}
              </span>
            </button>
          ))}
        </div>
        <p className={styles.softTip}>Usap atau ketuk bercak di badan kendaraan!</p>
      </div>
    </div>
  );
};

/* ---------- TAHAP 4: CAT & DEKOR STIKER BEBAS ---------- */
const PaintBoard: React.FC<{
  data: PaintStageData;
  vehicle: VehicleDef;
  progress: WorkshopProgressState;
  onPaintColor: (color: PaintColorId) => void;
  onSelectSticker: (sticker: StickerId) => void;
  onPlaceSticker: (sticker: StickerId, xPct: number, yPct: number) => void;
  onUndoSticker: () => void;
  onFinishPaint: () => void;
}> = ({
  data,
  vehicle,
  progress,
  onPaintColor,
  onSelectSticker,
  onPlaceSticker,
  onUndoSticker,
  onFinishPaint
}) => {
  const canvasRef = useRef<HTMLButtonElement | null>(null);
  const doneActions = countPaintActions(progress);
  const ready = doneActions >= data.minActions;

  const handleStamp = (e: React.MouseEvent<HTMLButtonElement>) => {
    const sticker = progress.selectedSticker ?? data.stickers[0];
    if (!canvasRef.current) {
      onPlaceSticker(sticker, 50, 48);
      return;
    }
    const rect = canvasRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      onPlaceSticker(sticker, 50, 48);
      return;
    }
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    onPlaceSticker(sticker, xPct, yPct);
  };

  return (
    <div className={styles.stageLayout}>
      <div className={styles.bayCard}>
        <div className={styles.bayBanner}>
          <span className={styles.tinyIcon}><WorkshopIcon name="brush" /></span>
          <span>Ketuk kendaraan untuk tempel stiker! ({doneActions}/{data.minActions})</span>
        </div>
        <button
          ref={canvasRef}
          type="button"
          className={styles.paintCanvasBtn}
          onClick={handleStamp}
          aria-label="Kanvas tempel stiker kendaraan"
        >
          <VehicleArt
            vehicle={vehicle}
            paintColor={progress.draftPaintColor}
            wheelStyle={progress.selectedWheelStyle}
            stickers={progress.draftStickers}
          />
        </button>
        <div className={styles.paintActionBar}>
          <button
            type="button"
            className={styles.secondaryBtn}
            disabled={progress.draftStickers.length === 0}
            onClick={onUndoSticker}
          >
            <span className={styles.btnInlineIcon}><WorkshopIcon name="undo" /></span>
            <span>Hapus</span>
          </button>
          <button
            type="button"
            className={`${styles.serveBtn} ${ready ? styles.serveBtnReady : styles.serveBtnWait}`}
            disabled={!ready}
            onClick={onFinishPaint}
          >
            <span className={styles.btnInlineIcon}><UiIcon name="check" /></span>
            <span>Lanjut Uji!</span>
          </button>
        </div>
      </div>

      <div className={styles.trayCard}>
        <div className={styles.trayHeader}>
          <span className={styles.trayTitle}>Warna Cat</span>
          <span className={styles.countPill}>{Math.min(doneActions, data.minActions)}/{data.minActions}</span>
        </div>
        <div className={styles.swatchGrid}>
          {data.colors.map((cid) => (
            <button
              key={cid}
              type="button"
              className={`${styles.swatchBtn} ${progress.draftPaintColor === cid ? styles.swatchActive : ''}`}
              style={{ background: PAINT_COLORS[cid].fill }}
              onClick={() => onPaintColor(cid)}
              aria-label={`Cat warna ${PAINT_COLORS[cid].label}`}
            />
          ))}
        </div>

        <div className={styles.trayHeader} style={{ marginTop: 6 }}>
          <span className={styles.trayTitle}>Stiker Ceria</span>
        </div>
        <div className={styles.stickerGrid}>
          {data.stickers.map((sid) => (
            <button
              key={sid}
              type="button"
              className={`${styles.stickerTile} ${progress.selectedSticker === sid ? styles.partTileSelected : ''}`}
              onClick={() => onSelectSticker(sid)}
              aria-label={`Stiker ${STICKER_LABELS[sid]}`}
            >
              <StickerArt id={sid} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ---------- TAHAP 5: UJI JALAN & CEK KENDARAAN ---------- */
const TuneBoard: React.FC<{
  data: TuneStageData;
  vehicle: VehicleDef;
  progress: WorkshopProgressState;
  onCompleteStep: (stepId: string, feedback?: string) => void;
  onTuneFeedback: (kind: string) => void;
}> = ({ data, vehicle, progress, onCompleteStep, onTuneFeedback }) => {
  const doneSet = useMemo(() => new Set(progress.stageCompletedIds), [progress.stageCompletedIds]);
  const lightsOn = data.steps.some((s) => s.kind === 'lights' && doneSet.has(s.stepId));
  const rollOn = data.steps.some((s) => s.kind === 'roll' && doneSet.has(s.stepId));
  const nextStep = data.steps.find((s) => !doneSet.has(s.stepId)) ?? null;

  return (
    <div className={styles.stageLayout}>
      <div className={styles.bayCard}>
        <div className={styles.bayBanner}>
          <span className={styles.tinyIcon}><WorkshopIcon name="flag" /></span>
          <span>{nextStep ? nextStep.label : 'Siap meluncur ke Garasi!'}</span>
        </div>
        <motion.div
          className={styles.vehicleCanvas}
          animate={rollOn ? { x: [0, 12, -6, 0] } : undefined}
          transition={{ duration: 0.6 }}
        >
          <VehicleArt
            vehicle={vehicle}
            paintColor={progress.draftPaintColor}
            wheelStyle={progress.selectedWheelStyle}
            stickers={progress.draftStickers}
            lightsOn={lightsOn}
            spinningWheels={rollOn || progress.stageCompletedIds.length >= 2}
          />
        </motion.div>
      </div>

      <div className={styles.trayCard}>
        <div className={styles.trayHeader}>
          <span className={styles.trayTitle}>Uji Sebelum Jalan</span>
          <span className={styles.countPill}>{progress.stageCompletedIds.length}/{data.steps.length}</span>
        </div>
        <div className={styles.tuneGrid}>
          {data.steps.map((step) => {
            const isDone = doneSet.has(step.stepId);
            const isNext = nextStep?.stepId === step.stepId;
            return (
              <motion.button
                key={step.stepId}
                type="button"
                disabled={isDone}
                className={`${styles.tuneBtn} ${isDone ? styles.partTileDone : ''} ${isNext ? styles.hintPulse : ''}`}
                onClick={() => {
                  onTuneFeedback(step.kind);
                  onCompleteStep(step.stepId, `${step.label}!`);
                }}
                whileTap={{ scale: 0.92 }}
              >
                <span className={styles.tuneIcon}>
                  {isDone ? <UiIcon name="check" /> : <TuneActionIcon kind={step.kind} />}
                </span>
                <span className={styles.tuneLabel}>{step.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const WorkshopStageBoard: React.FC<WorkshopStageBoardProps> = (props) => {
  const { stageData, vehicle, progress } = props;
  switch (stageData.mode) {
    case 'assemble':
      return (
        <AssembleBoard
          data={stageData}
          vehicle={vehicle}
          completedIds={progress.stageCompletedIds}
          gentleMissStreak={progress.gentleMissStreak}
          shakingId={props.shakingId}
          onCompleteStep={props.onCompleteStep}
          onGentleMiss={props.onGentleMiss}
        />
      );
    case 'wheels':
      return (
        <WheelsBoard
          data={stageData}
          vehicle={vehicle}
          selectedStyle={progress.selectedWheelStyle}
          completedIds={progress.stageCompletedIds}
          onSelectStyle={props.onSelectWheelStyle}
          onCompleteStep={props.onCompleteStep}
        />
      );
    case 'wash':
      return (
        <WashBoard
          data={stageData}
          vehicle={vehicle}
          paintColor={progress.draftPaintColor}
          wheelStyle={progress.selectedWheelStyle}
          selectedTool={progress.selectedWashTool}
          completedIds={progress.stageCompletedIds}
          onSelectTool={props.onSelectWashTool}
          onCompleteStep={props.onCompleteStep}
        />
      );
    case 'paint':
      return (
        <PaintBoard
          data={stageData}
          vehicle={vehicle}
          progress={progress}
          onPaintColor={props.onPaintColor}
          onSelectSticker={props.onSelectSticker}
          onPlaceSticker={props.onPlaceSticker}
          onUndoSticker={props.onUndoSticker}
          onFinishPaint={props.onFinishPaint}
        />
      );
    case 'tune':
      return (
        <TuneBoard
          data={stageData}
          vehicle={vehicle}
          progress={progress}
          onCompleteStep={props.onCompleteStep}
          onTuneFeedback={props.onTuneFeedback}
        />
      );
  }
};
