/* ZivPlay — Kebun Bunga Zivi: 5 papan tahap taktil (petak, tanam, siram tumbuh, kupu-kupu, buket) */
import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { UiIcon } from '../../../shared/art/sharedArt';
import {
  BED_STYLES,
  CHARM_LABELS,
  FLOWER_MAP,
  RIBBON_COLORS,
  WRAP_COLORS
} from '../logic/gardenData';
import type {
  BedStyleId,
  BouquetCharmId,
  BouquetStageData,
  DesignStageData,
  FlowerDef,
  FlowerId,
  GardenProgressState,
  GardenStageData,
  GrowthStage,
  PlantStageData,
  PollinateStageData,
  RibbonColorId,
  WaterStageData,
  WrapColorId
} from '../logic/types';
import {
  BouquetArt,
  ButterflySvg,
  CharmArt,
  FlowerIconArt,
  GrowthFlowerArt
} from '../art/FlowerArt';
import { GardenIcon, PlotDecoArt } from '../art/GardenIcons';
import styles from '../styles/kebunBungaZivi.module.css';

interface GardenStageBoardProps {
  stageData: GardenStageData;
  flower: FlowerDef;
  progress: GardenProgressState;
  onCompleteStep: (stepId: string, feedback?: string) => void;
  onSelectBedStyle: (style: BedStyleId) => void;
  onSelectBouquetPick: (pick: { kind: 'flower' | 'charm'; itemId: FlowerId | BouquetCharmId }) => void;
  onSetWrapColor: (wrap: WrapColorId) => void;
  onSetRibbonColor: (ribbon: RibbonColorId) => void;
  onAddBouquetItem: (kind: 'flower' | 'charm', itemId: FlowerId | BouquetCharmId, xPct: number, yPct: number) => void;
  onUndoBouquetItem: () => void;
  onSaveBouquet: () => void;
  onFlutterSfx: () => void;
  onWaterSfx: () => void;
}

/* ---------- TAHAP 1: RANCANG PETAK KEBUN ---------- */
const DesignBoard: React.FC<{
  data: DesignStageData;
  bedStyle: BedStyleId;
  completedIds: string[];
  onSelectBedStyle: (style: BedStyleId) => void;
  onCompleteStep: (stepId: string, feedback?: string) => void;
}> = ({ data, bedStyle, completedIds, onSelectBedStyle, onCompleteStep }) => {
  const doneSet = useMemo(() => new Set(completedIds), [completedIds]);
  const styleCfg = BED_STYLES[bedStyle];
  const nextSlot = data.slots.find((s) => !doneSet.has(s.slotId)) ?? null;

  return (
    <div className={styles.stageLayout}>
      <div className={styles.gardenBoardCard}>
        <div className={styles.boardBanner}>
          <span className={styles.tinyIcon}><GardenIcon name="trowel" /></span>
          <span>Ketuk petak untuk menata: {nextSlot ? nextSlot.label : 'Cantik!'}</span>
        </div>
        <div
          className={styles.gardenPlotFrame}
          style={{ background: styleCfg.frame, borderColor: styleCfg.lip }}
        >
          <div className={styles.plotGrid}>
            {data.slots.map((slot) => {
              const isDone = doneSet.has(slot.slotId);
              const isNext = nextSlot?.slotId === slot.slotId;
              return (
                <motion.button
                  key={slot.slotId}
                  type="button"
                  disabled={isDone}
                  className={`${styles.plotCell} ${isDone ? styles.plotCellDone : ''} ${isNext ? styles.hintGlow : ''}`}
                  onClick={() => onCompleteStep(slot.slotId, `${slot.label} siap!`)}
                  aria-label={slot.label}
                  whileTap={{ scale: 0.92 }}
                >
                  <span className={isDone ? styles.solidArt : styles.ghostArt}>
                    <PlotDecoArt kind={slot.kind} soilColor={styleCfg.soil} />
                  </span>
                  <span className={styles.cellLabel}>{slot.label}</span>
                  {isDone && (
                    <span className={styles.cellCheck} aria-hidden="true">
                      <UiIcon name="check" />
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      <div className={styles.trayCard}>
        <div className={styles.trayHeader}>
          <span className={styles.trayTitle}>Bingkai Petak</span>
          <span className={styles.countPill}>{completedIds.length}/{data.slots.length}</span>
        </div>
        <div className={styles.bedStyleGrid}>
          {data.bedStyles.map((st) => (
            <button
              key={st}
              type="button"
              className={`${styles.bedStyleBtn} ${bedStyle === st ? styles.tileSelected : ''}`}
              onClick={() => onSelectBedStyle(st)}
              aria-label={`Bingkai ${BED_STYLES[st].label}`}
            >
              <span
                className={styles.bedColorChip}
                style={{ background: BED_STYLES[st].frame, borderColor: BED_STYLES[st].lip }}
              />
              <span className={styles.tileLabel}>{BED_STYLES[st].label}</span>
            </button>
          ))}
        </div>
        <p className={styles.softTip}>Pilih bahan bingkai favoritmu lalu isi semua petak!</p>
      </div>
    </div>
  );
};

/* ---------- TAHAP 2: TANAM BENIH ---------- */
const PlantBoard: React.FC<{
  data: PlantStageData;
  bedStyle: BedStyleId;
  completedIds: string[];
  onCompleteStep: (stepId: string, feedback?: string) => void;
}> = ({ data, bedStyle, completedIds, onCompleteStep }) => {
  const doneSet = useMemo(() => new Set(completedIds), [completedIds]);
  const styleCfg = BED_STYLES[bedStyle];
  const nextPlot = data.plots.find((p) => !doneSet.has(p.slotId)) ?? null;

  return (
    <div className={styles.stageLayout}>
      <div className={styles.gardenBoardCard}>
        <div className={styles.boardBanner}>
          <span className={styles.tinyIcon}><GardenIcon name="seed" /></span>
          <span>Tanam benih di tanah ({completedIds.length}/{data.plots.length})</span>
        </div>
        <div
          className={styles.gardenPlotFrame}
          style={{ background: styleCfg.frame, borderColor: styleCfg.lip }}
        >
          <div className={styles.plotGrid}>
            {data.plots.map((plot) => {
              const isDone = doneSet.has(plot.slotId);
              const isNext = nextPlot?.slotId === plot.slotId;
              return (
                <motion.button
                  key={plot.slotId}
                  type="button"
                  disabled={isDone}
                  className={`${styles.plotCell} ${styles.soilPlotCell} ${isNext ? styles.hintGlow : ''}`}
                  onClick={() => onCompleteStep(plot.slotId, 'Benih tertanam!')}
                  aria-label={plot.label}
                  whileTap={{ scale: 0.9 }}
                >
                  <div className={styles.growthArtWrap}>
                    <GrowthFlowerArt flowerId={plot.flower} stage={isDone ? 'seed' : 'empty'} />
                  </div>
                  <span className={styles.cellLabel}>{FLOWER_MAP[plot.flower].shortName}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      <div className={styles.trayCard}>
        <div className={styles.trayHeader}>
          <span className={styles.trayTitle}>Kantong Benih</span>
          <span className={styles.countPill}>{completedIds.length}/{data.plots.length}</span>
        </div>
        <div className={styles.seedPreviewCard}>
          <div className={styles.seedBagBig}>
            <GardenIcon name="seed" />
          </div>
          {nextPlot && (
            <div className={styles.nextFlowerPreview}>
              <FlowerIconArt flowerId={nextPlot.flower} />
            </div>
          )}
        </div>
        <button
          type="button"
          className={styles.primaryBtn}
          style={{ width: '100%' }}
          disabled={!nextPlot}
          onClick={() => nextPlot && onCompleteStep(nextPlot.slotId, 'Plop! Benih masuk!')}
        >
          <span className={styles.btnInlineIcon}><GardenIcon name="seed" /></span>
          <span>{nextPlot ? nextPlot.label : 'Semua tertanam!'}</span>
        </button>
      </div>
    </div>
  );
};

/* ---------- TAHAP 3: SIRAM & LIHAT TUMBUH ---------- */
const WaterBoard: React.FC<{
  data: WaterStageData;
  bedStyle: BedStyleId;
  completedIds: string[];
  onCompleteStep: (stepId: string, feedback?: string) => void;
  onWaterSfx: () => void;
}> = ({ data, bedStyle, completedIds, onCompleteStep, onWaterSfx }) => {
  const doneSet = useMemo(() => new Set(completedIds), [completedIds]);
  const styleCfg = BED_STYLES[bedStyle];
  const [dropsId, setDropsId] = useState<string | null>(null);
  const nextPlot = data.plots.find((p) => !doneSet.has(p.slotId)) ?? null;

  const progressRatio = completedIds.length / Math.max(1, data.plots.length);

  const handleWater = (plotId: string) => {
    if (doneSet.has(plotId)) return;
    setDropsId(plotId);
    onWaterSfx();
    setTimeout(() => setDropsId((cur) => (cur === plotId ? null : cur)), 560);
    onCompleteStep(plotId, 'Segar! Bunga mekar!');
  };

  return (
    <div className={styles.stageLayout}>
      <div className={styles.gardenBoardCard}>
        <div className={styles.boardBanner}>
          <span className={styles.tinyIcon}><GardenIcon name="water" /></span>
          <span>Siram agar mekar! ({completedIds.length}/{data.plots.length})</span>
        </div>
        <div
          className={styles.gardenPlotFrame}
          style={{ background: styleCfg.frame, borderColor: styleCfg.lip }}
        >
          <div className={styles.plotGrid}>
            {data.plots.map((plot, idx) => {
              const isDone = doneSet.has(plot.slotId);
              const isNext = nextPlot?.slotId === plot.slotId;
              const stage: GrowthStage = isDone
                ? 'bloom'
                : progressRatio >= 0.5 && idx <= completedIds.length + 1
                  ? 'bud'
                  : 'sprout';
              return (
                <motion.button
                  key={plot.slotId}
                  type="button"
                  disabled={isDone}
                  className={`${styles.plotCell} ${styles.soilPlotCell} ${isNext ? styles.hintGlow : ''}`}
                  onClick={() => handleWater(plot.slotId)}
                  aria-label={isDone ? 'Bunga sudah mekar' : plot.label}
                  whileTap={{ scale: 0.9 }}
                >
                  <motion.div
                    className={styles.growthArtWrap}
                    animate={isDone ? { scale: [0.82, 1.12, 1] } : undefined}
                    transition={{ duration: 0.45 }}
                  >
                    <GrowthFlowerArt flowerId={plot.flower} stage={stage} />
                  </motion.div>
                  {dropsId === plot.slotId && (
                    <motion.span
                      className={styles.waterSplash}
                      initial={{ opacity: 1, y: -14, scale: 0.7 }}
                      animate={{ opacity: 0, y: 12, scale: 1.25 }}
                      transition={{ duration: 0.52 }}
                      aria-hidden="true"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      <div className={styles.trayCard}>
        <div className={styles.trayHeader}>
          <span className={styles.trayTitle}>Penyiram Ajaib</span>
          <span className={styles.countPill}>{completedIds.length}/{data.plots.length}</span>
        </div>
        <div className={styles.waterCanWrap}>
          <motion.div
            className={styles.waterCanBig}
            animate={dropsId ? { rotate: -22 } : { rotate: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18 }}
          >
            <GardenIcon name="water" />
          </motion.div>
        </div>
        <button
          type="button"
          className={styles.primaryBtn}
          style={{ width: '100%' }}
          disabled={!nextPlot}
          onClick={() => nextPlot && handleWater(nextPlot.slotId)}
        >
          <span className={styles.btnInlineIcon}><GardenIcon name="water" /></span>
          <span>{nextPlot ? nextPlot.label : 'Semua mekar!'}</span>
        </button>
      </div>
    </div>
  );
};

/* ---------- TAHAP 4: BANTU KUPU-KUPU MENYERBUKI ---------- */
const PollinateBoard: React.FC<{
  data: PollinateStageData;
  completedIds: string[];
  onCompleteStep: (stepId: string, feedback?: string) => void;
  onFlutterSfx: () => void;
}> = ({ data, completedIds, onCompleteStep, onFlutterSfx }) => {
  const doneSet = useMemo(() => new Set(completedIds), [completedIds]);
  const activeFlight = data.flights.find((f) => !doneSet.has(f.flightId)) ?? null;
  const [sparkSlot, setSparkSlot] = useState<number | null>(null);

  const handleFlowerTap = (slotIdx: number) => {
    if (!activeFlight) return;
    if (slotIdx === activeFlight.toSlot || slotIdx === activeFlight.fromSlot) {
      onFlutterSfx();
      setSparkSlot(activeFlight.toSlot);
      setTimeout(() => setSparkSlot((c) => (c === activeFlight.toSlot ? null : c)), 600);
      onCompleteStep(activeFlight.flightId, 'Serbuk sari berkilau!');
    }
  };

  return (
    <div className={styles.stageLayout}>
      <div className={styles.gardenBoardCard}>
        <div className={styles.boardBanner}>
          <span className={styles.tinyIcon}><GardenIcon name="butterfly" /></span>
          <span>Ketuk bunga yang berkilau! ({completedIds.length}/{data.flights.length})</span>
        </div>
        <div className={styles.meadowGrid}>
          {data.flowers.map((fId, idx) => {
            const isTarget = activeFlight?.toSlot === idx;
            const isSource = activeFlight?.fromSlot === idx;
            return (
              <motion.button
                key={`${fId}-${idx}`}
                type="button"
                className={`${styles.meadowFlowerBtn} ${isTarget ? styles.pollenGlow : ''}`}
                onClick={() => handleFlowerTap(idx)}
                aria-label={isTarget ? 'Terbangkan kupu-kupu ke sini' : `Bunga ${FLOWER_MAP[fId].shortName}`}
                whileTap={{ scale: 0.9 }}
              >
                <div className={styles.meadowFlowerArt}>
                  <FlowerIconArt flowerId={fId} withStem />
                </div>
                {isSource && activeFlight && (
                  <motion.span
                    className={styles.flutterBadge}
                    animate={{ y: [0, -8, 0], rotate: [-8, 8, -8] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                    aria-hidden="true"
                  >
                    <ButterflySvg color={activeFlight.butterflyColor} />
                  </motion.span>
                )}
                {isTarget && (
                  <motion.span
                    className={styles.targetRing}
                    animate={{ scale: [0.95, 1.15, 0.95] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    aria-hidden="true"
                  >
                    <GardenIcon name="sparkle" />
                  </motion.span>
                )}
                {sparkSlot === idx && (
                  <motion.span
                    className={styles.pollenBurst}
                    initial={{ scale: 0.4, opacity: 1 }}
                    animate={{ scale: 1.6, opacity: 0 }}
                    transition={{ duration: 0.55 }}
                    aria-hidden="true"
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className={styles.trayCard}>
        <div className={styles.trayHeader}>
          <span className={styles.trayTitle}>Teman Kupu-kupu</span>
          <span className={styles.countPill}>{completedIds.length}/{data.flights.length}</span>
        </div>
        <div className={styles.seedPreviewCard}>
          <motion.div
            style={{ width: 92, height: 82 }}
            animate={{ y: [0, -8, 0], rotate: [-6, 6, -6] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          >
            <ButterflySvg color={activeFlight?.butterflyColor ?? '#FFB833'} />
          </motion.div>
        </div>
        <button
          type="button"
          className={styles.primaryBtn}
          style={{ width: '100%' }}
          disabled={!activeFlight}
          onClick={() => activeFlight && handleFlowerTap(activeFlight.toSlot)}
        >
          <span className={styles.btnInlineIcon}><GardenIcon name="butterfly" /></span>
          <span>Terbang!</span>
        </button>
      </div>
    </div>
  );
};

/* ---------- TAHAP 5: RANGKAI BUKET KREATIF ---------- */
const BouquetBoard: React.FC<{
  data: BouquetStageData;
  progress: GardenProgressState;
  onSelectPick: (pick: { kind: 'flower' | 'charm'; itemId: FlowerId | BouquetCharmId }) => void;
  onSetWrapColor: (wrap: WrapColorId) => void;
  onSetRibbonColor: (ribbon: RibbonColorId) => void;
  onAddItem: (kind: 'flower' | 'charm', itemId: FlowerId | BouquetCharmId, xPct: number, yPct: number) => void;
  onUndo: () => void;
  onSave: () => void;
}> = ({
  data,
  progress,
  onSelectPick,
  onSetWrapColor,
  onSetRibbonColor,
  onAddItem,
  onUndo,
  onSave
}) => {
  const wrapRef = useRef<HTMLButtonElement | null>(null);
  const ready = progress.draftBouquetItems.length >= data.minItems;

  const handlePlace = (e: React.MouseEvent<HTMLButtonElement>) => {
    const pick = progress.selectedBouquetPick ?? { kind: 'flower' as const, itemId: data.availableFlowers[0] };
    if (!wrapRef.current) {
      onAddItem(pick.kind, pick.itemId, 50, 38);
      return;
    }
    const rect = wrapRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      onAddItem(pick.kind, pick.itemId, 50, 38);
      return;
    }
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    onAddItem(pick.kind, pick.itemId, xPct, yPct);
  };

  return (
    <div className={styles.stageLayout}>
      <div className={styles.gardenBoardCard}>
        <div className={styles.boardBanner}>
          <span className={styles.tinyIcon}><GardenIcon name="bouquet" /></span>
          <span>Ketuk kertas buket! ({progress.draftBouquetItems.length}/{data.minItems})</span>
        </div>
        <button
          ref={wrapRef}
          type="button"
          className={styles.bouquetCanvasBtn}
          onClick={handlePlace}
          aria-label="Kanvas susun buket bunga"
        >
          <BouquetArt
            wrapColor={progress.draftWrapColor}
            ribbonColor={progress.draftRibbonColor}
            items={progress.draftBouquetItems}
          />
        </button>
        <div className={styles.paintActionBar}>
          <button
            type="button"
            className={styles.secondaryBtn}
            disabled={progress.draftBouquetItems.length === 0}
            onClick={onUndo}
          >
            <span className={styles.btnInlineIcon}><GardenIcon name="undo" /></span>
            <span>Hapus</span>
          </button>
          <button
            type="button"
            className={`${styles.serveBtn} ${ready ? styles.serveBtnReady : styles.serveBtnWait}`}
            disabled={!ready}
            onClick={onSave}
          >
            <span className={styles.btnInlineIcon}><UiIcon name="check" /></span>
            <span>Simpan Buket!</span>
          </button>
        </div>
      </div>

      <div className={styles.trayCard}>
        <div className={styles.trayHeader}>
          <span className={styles.trayTitle}>Pilih Bunga</span>
          <span className={styles.countPill}>{progress.draftBouquetItems.length}/{data.minItems}</span>
        </div>
        <div className={styles.pickGrid}>
          {data.availableFlowers.slice(0, 8).map((fId) => {
            const active =
              progress.selectedBouquetPick?.kind === 'flower' &&
              progress.selectedBouquetPick.itemId === fId;
            return (
              <button
                key={fId}
                type="button"
                className={`${styles.pickTile} ${active ? styles.tileSelected : ''}`}
                onClick={() => onSelectPick({ kind: 'flower', itemId: fId })}
                aria-label={FLOWER_MAP[fId].name}
              >
                <FlowerIconArt flowerId={fId} />
              </button>
            );
          })}
        </div>

        <div className={styles.trayHeader} style={{ marginTop: 4 }}>
          <span className={styles.trayTitle}>Daun &amp; Hiasan</span>
        </div>
        <div className={styles.pickGrid}>
          {data.availableCharms.map((cid) => {
            const active =
              progress.selectedBouquetPick?.kind === 'charm' &&
              progress.selectedBouquetPick.itemId === cid;
            return (
              <button
                key={cid}
                type="button"
                className={`${styles.pickTile} ${active ? styles.tileSelected : ''}`}
                onClick={() => onSelectPick({ kind: 'charm', itemId: cid })}
                aria-label={CHARM_LABELS[cid]}
              >
                <CharmArt id={cid} />
              </button>
            );
          })}
        </div>

        <div className={styles.swatchRow}>
          <div className={styles.miniSwatchGroup}>
            {data.wraps.map((w) => (
              <button
                key={w}
                type="button"
                className={`${styles.miniSwatch} ${progress.draftWrapColor === w ? styles.swatchActive : ''}`}
                style={{ background: WRAP_COLORS[w].main }}
                onClick={() => onSetWrapColor(w)}
                aria-label={`Kertas ${WRAP_COLORS[w].label}`}
              />
            ))}
          </div>
          <div className={styles.miniSwatchGroup}>
            {data.ribbons.map((r) => (
              <button
                key={r}
                type="button"
                className={`${styles.miniSwatch} ${progress.draftRibbonColor === r ? styles.swatchActive : ''}`}
                style={{ background: RIBBON_COLORS[r].fill }}
                onClick={() => onSetRibbonColor(r)}
                aria-label={`Pita ${RIBBON_COLORS[r].label}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const GardenStageBoard: React.FC<GardenStageBoardProps> = (props) => {
  const { stageData, progress } = props;
  switch (stageData.mode) {
    case 'design':
      return (
        <DesignBoard
          data={stageData}
          bedStyle={progress.selectedBedStyle}
          completedIds={progress.stageCompletedIds}
          onSelectBedStyle={props.onSelectBedStyle}
          onCompleteStep={props.onCompleteStep}
        />
      );
    case 'plant':
      return (
        <PlantBoard
          data={stageData}
          bedStyle={progress.selectedBedStyle}
          completedIds={progress.stageCompletedIds}
          onCompleteStep={props.onCompleteStep}
        />
      );
    case 'water':
      return (
        <WaterBoard
          data={stageData}
          bedStyle={progress.selectedBedStyle}
          completedIds={progress.stageCompletedIds}
          onCompleteStep={props.onCompleteStep}
          onWaterSfx={props.onWaterSfx}
        />
      );
    case 'pollinate':
      return (
        <PollinateBoard
          data={stageData}
          completedIds={progress.stageCompletedIds}
          onCompleteStep={props.onCompleteStep}
          onFlutterSfx={props.onFlutterSfx}
        />
      );
    case 'bouquet':
      return (
        <BouquetBoard
          data={stageData}
          progress={progress}
          onSelectPick={props.onSelectBouquetPick}
          onSetWrapColor={props.onSetWrapColor}
          onSetRibbonColor={props.onSetRibbonColor}
          onAddItem={props.onAddBouquetItem}
          onUndo={props.onUndoBouquetItem}
          onSave={props.onSaveBouquet}
        />
      );
  }
};
