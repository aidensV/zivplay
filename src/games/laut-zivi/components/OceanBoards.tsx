/* ZivPlay — Laut Zivi: 5 papan aktivitas spasial interaktif tanpa wajib drag */
import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { UiIcon } from '../../../shared/art/sharedArt';
import { SeaCreatureArt } from './../art/OceanCreatures';
import {
  CareToolArt,
  GardenDecorArt,
  HidingSpotArt,
  OceanBadgeIcon,
  OceanHomeGoalArt,
  RecycleBinArt,
  TrashArt
} from '../art/OceanProps';
import {
  BIN_META,
  CARE_TOOL_META,
  GARDEN_ITEM_LABELS,
  GARDEN_THEMES,
  GARDEN_THEME_ORDER,
  TRASH_LABELS,
  isCreatureItem
} from '../logic/oceanData';
import type {
  CareStageData,
  CareToolId,
  CleanStageData,
  GardenItemId,
  GardenPlacedItem,
  GardenStageData,
  GardenThemeId,
  GuideStageData,
  PeekStageData
} from '../logic/types';
import styles from '../styles/lautZivi.module.css';

/* 1. PETAK UMPET KARANG (EKSPLORASI SPASIAL) */
export const PeekBoard: React.FC<{
  data: PeekStageData;
  completedIds: string[];
  hintActive: boolean;
  onFound: (spotId: string) => void;
  onEmptyPeek: () => void;
}> = ({ data, completedIds, hintActive, onFound, onEmptyPeek }) => {
  const [openedEmptyIds, setOpenedEmptyIds] = useState<string[]>([]);
  const foundSet = useMemo(() => new Set(completedIds), [completedIds]);
  const nextHintId = useMemo(
    () => data.targetIds.find((id) => !foundSet.has(id)) ?? null,
    [data.targetIds, foundSet]
  );

  const handleTapSpot = (spotId: string, hasCreature: boolean) => {
    if (foundSet.has(spotId)) return;
    if (hasCreature) {
      onFound(spotId);
    } else {
      if (!openedEmptyIds.includes(spotId)) {
        setOpenedEmptyIds((prev) => [...prev, spotId]);
      }
      onEmptyPeek();
    }
  };

  return (
    <div className={styles.boardScene} aria-label="Arena mencari teman laut">
      {/* Jejak temuan di bagian atas papan */}
      <div className={styles.peekCounter} aria-label={`Ditemukan ${completedIds.length} dari ${data.targetCount}`}>
        {data.targetIds.map((tid) => {
          const spot = data.spots.find((s) => s.spotId === tid);
          const done = foundSet.has(tid);
          return (
            <span
              key={tid}
              className={`${styles.peekSlotChip} ${done ? styles.peekSlotDone : ''}`}
            >
              {done && spot?.creature ? (
                <span className={styles.peekChipArt}>
                  <SeaCreatureArt id={spot.creature} />
                </span>
              ) : (
                <span className={styles.peekChipDot} aria-hidden="true">?</span>
              )}
            </span>
          );
        })}
      </div>

      <div className={styles.spatialCanvas}>
        {data.spots.map((spot) => {
          const isFound = foundSet.has(spot.spotId);
          const isEmptyOpened = openedEmptyIds.includes(spot.spotId);
          const isHint = hintActive && nextHintId === spot.spotId;

          return (
            <motion.button
              key={spot.spotId}
              type="button"
              data-peek-spot={spot.spotId}
              data-has-creature={spot.creature ? 'true' : 'false'}
              data-found={isFound ? 'true' : 'false'}
              className={`${styles.peekSpot} ${isHint ? styles.hintGlow : ''}`}
              style={{
                left: `${spot.xPct}%`,
                top: `${spot.yPct}%`
              }}
              aria-label={
                isFound && spot.creature
                  ? `${spot.creature} sudah ditemukan`
                  : isEmptyOpened
                    ? 'Sudah dibuka, kosong'
                    : 'Ketuk untuk mengintip di balik karang'
              }
              onClick={() => handleTapSpot(spot.spotId, spot.creature !== null)}
              initial={{ x: '-50%', y: '-50%', scale: spot.scale }}
              animate={{ x: '-50%', y: '-50%', scale: spot.scale }}
              whileTap={{ x: '-50%', y: '-50%', scale: spot.scale * 0.92 }}
            >
              {isFound && spot.creature && (
                <motion.span
                  className={styles.peekCreature}
                  initial={{ scale: 0.3, y: 18, opacity: 0 }}
                  animate={{ scale: 1, y: -12, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                >
                  <SeaCreatureArt id={spot.creature} />
                </motion.span>
              )}

              <span
                className={`${styles.peekCover} ${
                  isFound || isEmptyOpened ? styles.peekCoverOpen : ''
                }`}
              >
                <HidingSpotArt kind={spot.kind} />
              </span>

              {isEmptyOpened && !isFound && (
                <span className={styles.emptyBubbleMark} aria-hidden="true">
                  <OceanBadgeIcon name="wave" />
                </span>
              )}

              {isHint && (
                <span className={styles.hintHand} aria-hidden="true">
                  <UiIcon name="hand" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

/* 2. BERSIH-BERSIH LAUT (MERAWAT HABITAT) */
export const CleanBoard: React.FC<{
  data: CleanStageData;
  completedIds: string[];
  hintActive: boolean;
  onCleaned: (itemId: string) => void;
  onWrongBin: () => void;
}> = ({ data, completedIds, hintActive, onCleaned, onWrongBin }) => {
  const cleanedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const remaining = useMemo(
    () => data.items.filter((i) => !cleanedSet.has(i.itemId)),
    [data.items, cleanedSet]
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeItem =
    remaining.find((i) => i.itemId === selectedId) ?? remaining[0] ?? null;
  const activeId = activeItem?.itemId ?? null;

  const handleBinTap = (binId: string) => {
    if (!activeItem) return;
    if (activeItem.binId === binId) {
      setSelectedId(null);
      onCleaned(activeItem.itemId);
    } else {
      onWrongBin();
    }
  };

  return (
    <div className={styles.cleanLayout} aria-label="Arena membersihkan laut">
      <div className={styles.cleanOcean}>
        {data.items.map((item) => {
          const done = cleanedSet.has(item.itemId);
          if (done) return null;
          const isSelected = activeId === item.itemId;
          const isHint = hintActive && isSelected;
          return (
            <motion.button
              key={item.itemId}
              type="button"
              data-trash-item={item.itemId}
              data-trash-bin={item.binId}
              data-selected={isSelected ? 'true' : 'false'}
              className={`${styles.trashBtn} ${isSelected ? styles.trashSelected : ''} ${
                isHint ? styles.hintGlow : ''
              }`}
              style={{
                left: `${item.xPct}%`,
                top: `${item.yPct}%`
              }}
              aria-label={`Pilih ${TRASH_LABELS[item.kind]}`}
              onClick={() => setSelectedId(item.itemId)}
              initial={{ x: '-50%', y: '-50%', rotate: item.rotation }}
              animate={{ x: '-50%', y: '-50%', rotate: item.rotation }}
              whileTap={{ x: '-50%', y: '-50%', rotate: item.rotation, scale: 0.9 }}
            >
              <TrashArt kind={item.kind} />
            </motion.button>
          );
        })}

        {remaining.length === 0 && (
          <div className={styles.cleanSparkleCenter} aria-hidden="true">
            <OceanBadgeIcon name="sparkle" />
          </div>
        )}
      </div>

      {/* Deretan jaring daur ulang besar di bawah */}
      <div className={styles.binRow} role="group" aria-label="Jaring daur ulang">
        {data.bins.map((binId) => {
          const meta = BIN_META[binId];
          const shouldGlow = hintActive && activeItem?.binId === binId;
          return (
            <motion.button
              key={binId}
              type="button"
              data-bin-id={binId}
              className={`${styles.binBtn} ${shouldGlow ? styles.hintGlow : ''}`}
              aria-label={`Masukkan ke jaring ${meta.label}`}
              onClick={() => handleBinTap(binId)}
              whileTap={{ scale: 0.93 }}
            >
              <span className={styles.binArtWrap}>
                <RecycleBinArt binId={binId} glow={shouldGlow} />
                <span className={styles.binMiniIcon} aria-hidden="true">
                  <TrashArt kind={meta.iconKind} />
                </span>
              </span>
              <span className={styles.binLabel}>{meta.label}</span>
              {shouldGlow && (
                <span className={styles.hintHandBin} aria-hidden="true">
                  <UiIcon name="hand" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

/* 3. TUNTUN PULANG (JALUR ARUS SPASIAL) */
export const GuideBoard: React.FC<{
  data: GuideStageData;
  completedIds: string[];
  hintActive: boolean;
  onAdvanceNode: (nodeId: string) => void;
  onWrongNode: () => void;
}> = ({ data, completedIds, hintActive, onAdvanceNode, onWrongNode }) => {
  const doneSet = useMemo(() => new Set(completedIds), [completedIds]);
  const nextStepIdx = completedIds.length;
  const nextNodeId = data.pathNodeIds[nextStepIdx] ?? null;

  const currentNode = useMemo(() => {
    if (completedIds.length === 0) {
      return { xPct: 8, yPct: 52 };
    }
    const lastId = completedIds[completedIds.length - 1];
    const found = data.nodes.find((n) => n.nodeId === lastId);
    return found ? { xPct: found.xPct, yPct: found.yPct } : { xPct: 8, yPct: 52 };
  }, [completedIds, data.nodes]);

  const pathPolyline = useMemo(() => {
    const start = '80,208';
    const pts = data.pathNodeIds.map((nid) => {
      const n = data.nodes.find((x) => x.nodeId === nid);
      return n ? `${n.xPct * 10},${n.yPct * 4}` : '';
    });
    const end = '920,200';
    return [start, ...pts, end].filter(Boolean).join(' ');
  }, [data.nodes, data.pathNodeIds]);

  const handleTapNode = (nodeId: string) => {
    if (doneSet.has(nodeId)) return;
    if (nodeId === nextNodeId) {
      onAdvanceNode(nodeId);
    } else {
      onWrongNode();
    }
  };

  return (
    <div className={styles.boardScene} aria-label="Arena menuntun teman laut pulang">
      <div className={styles.spatialCanvas}>
        {/* Garis arus lembut */}
        <svg
          viewBox="0 0 1000 400"
          preserveAspectRatio="none"
          aria-hidden="true"
          className={styles.guidePathSvg}
        >
          <polyline
            points={pathPolyline}
            fill="none"
            stroke="#FFFDF6"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="16 14"
            opacity="0.6"
          />
        </svg>

        {/* Simpul batu & gelembung arus */}
        {data.nodes.map((node) => {
          const isDone = doneSet.has(node.nodeId);
          const isNext = node.nodeId === nextNodeId;
          const isHint = hintActive && isNext;

          return (
            <motion.button
              key={node.nodeId}
              type="button"
              data-guide-node={node.nodeId}
              data-guide-next={isNext ? 'true' : 'false'}
              data-guide-done={isDone ? 'true' : 'false'}
              className={`${styles.guideNode} ${
                isDone
                  ? styles.guideNodeDone
                  : isNext
                    ? styles.guideNodeNext
                    : node.isPath
                      ? styles.guideNodePath
                      : styles.guideNodeRock
              } ${isHint ? styles.hintGlow : ''}`}
              style={{
                left: `${node.xPct}%`,
                top: `${node.yPct}%`
              }}
              aria-label={
                isDone
                  ? 'Gelembung arus sudah dilewati'
                  : isNext
                    ? 'Ketuk gelembung arus berikutnya'
                    : node.isPath
                      ? 'Gelembung arus di depan'
                      : 'Batu karang'
              }
              onClick={() => handleTapNode(node.nodeId)}
              initial={{ x: '-50%', y: '-50%' }}
              animate={{ x: '-50%', y: '-50%' }}
              whileTap={{ x: '-50%', y: '-50%', scale: 0.9 }}
            >
              {isDone ? (
                <span className={styles.guideCheck}>
                  <UiIcon name="star" />
                </span>
              ) : isNext ? (
                <span className={styles.guideNextRing} aria-hidden="true" />
              ) : node.isPath ? (
                <span className={styles.guideDot} aria-hidden="true" />
              ) : (
                <span className={styles.guideRockIcon} aria-hidden="true">
                  <HidingSpotArt kind="rock-arch" />
                </span>
              )}

              {isHint && (
                <span className={styles.hintHand} aria-hidden="true">
                  <UiIcon name="hand" />
                </span>
              )}
            </motion.button>
          );
        })}

        {/* Rumah tujuan di kanan */}
        <div className={styles.guideHomeGoal} aria-label="Rumah tujuan">
          <OceanHomeGoalArt kind={data.homeKind} />
        </div>

        {/* Hewan laut yang berenang maju */}
        <motion.div
          className={styles.guideSwimmer}
          aria-hidden="true"
          initial={{ x: '-50%', y: '-50%', left: `${currentNode.xPct}%`, top: `${currentNode.yPct}%` }}
          animate={{
            x: '-50%',
            y: '-50%',
            left: `${currentNode.xPct}%`,
            top: `${currentNode.yPct}%`
          }}
          transition={{ type: 'spring', stiffness: 180, damping: 18 }}
        >
          <SeaCreatureArt id={data.animal} mood="swim" />
        </motion.div>
      </div>
    </div>
  );
};

/* 4. RAWAT & BANGUNKAN (INTERAKSI PERAWATAN) */
export const CareBoard: React.FC<{
  data: CareStageData;
  completedIds: string[];
  hintActive: boolean;
  onCared: (objId: string) => void;
  onWrongTool: () => void;
}> = ({ data, completedIds, hintActive, onCared, onWrongTool }) => {
  const doneSet = useMemo(() => new Set(completedIds), [completedIds]);
  const [selectedTool, setSelectedTool] = useState<CareToolId>(data.tools[0] ?? 'bubble');
  const nextHintObj = useMemo(
    () => data.objects.find((o) => !doneSet.has(o.objId)) ?? null,
    [data.objects, doneSet]
  );

  const handleTapObject = (objId: string, requiredTool: CareToolId) => {
    if (doneSet.has(objId)) return;
    if (selectedTool === requiredTool) {
      onCared(objId);
    } else {
      onWrongTool();
    }
  };

  return (
    <div className={styles.cleanLayout} aria-label="Arena merawat karang dan teman laut">
      <div className={styles.cleanOcean}>
        {data.objects.map((obj) => {
          const isDone = doneSet.has(obj.objId);
          const isHint = hintActive && nextHintObj?.objId === obj.objId;
          const matchesTool = selectedTool === obj.requiredTool;

          return (
            <motion.button
              key={obj.objId}
              type="button"
              data-care-obj={obj.objId}
              data-care-tool={obj.requiredTool}
              data-care-done={isDone ? 'true' : 'false'}
              className={`${styles.careObjBtn} ${isDone ? styles.careObjDone : ''} ${
                isHint ? styles.hintGlow : ''
              } ${!isDone && matchesTool ? styles.careObjReady : ''}`}
              style={{
                left: `${obj.xPct}%`,
                top: `${obj.yPct}%`
              }}
              aria-label={
                isDone
                  ? 'Sudah dirawat dan ceria'
                  : `Perlu ${CARE_TOOL_META[obj.requiredTool].label}`
              }
              onClick={() => handleTapObject(obj.objId, obj.requiredTool)}
              initial={{ x: '-50%', y: '-50%' }}
              animate={{ x: '-50%', y: '-50%' }}
              whileTap={{ x: '-50%', y: '-50%', scale: 0.92 }}
            >
              {/* Gelembung kebutuhan ikon alat */}
              {!isDone && (
                <span className={styles.careNeedBubble} aria-hidden="true">
                  <CareToolArt tool={obj.requiredTool} />
                </span>
              )}

              <span className={styles.careCreatureWrap}>
                {obj.kind === 'coral-bud' ? (
                  <GardenDecorArt id={isDone ? 'sea-tulip' : 'brain-coral'} />
                ) : obj.kind === 'muddy-shell' ? (
                  <GardenDecorArt id={isDone ? 'pearl-chest' : 'shell-arch'} />
                ) : obj.kind === 'dim-lantern' ? (
                  <GardenDecorArt id="lantern-rock" />
                ) : (
                  <SeaCreatureArt id={obj.creatureHint} mood={isDone ? 'happy' : 'sleepy'} />
                )}
              </span>

              {isDone && (
                <span className={styles.careSparkleTag} aria-hidden="true">
                  <UiIcon name="star" />
                </span>
              )}

              {isHint && (
                <span className={styles.hintHand} aria-hidden="true">
                  <UiIcon name="hand" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Baki alat perawatan */}
      <div className={styles.binRow} role="group" aria-label="Pilih alat rawat">
        {data.tools.map((tool) => {
          const meta = CARE_TOOL_META[tool];
          const isActive = selectedTool === tool;
          const isHint = hintActive && nextHintObj?.requiredTool === tool;
          return (
            <motion.button
              key={tool}
              type="button"
              data-tool-btn={tool}
              data-active={isActive ? 'true' : 'false'}
              className={`${styles.toolBtn} ${isActive ? styles.toolBtnActive : ''} ${
                isHint ? styles.hintGlow : ''
              }`}
              aria-label={`Alat ${meta.label}`}
              aria-pressed={isActive}
              onClick={() => setSelectedTool(tool)}
              whileTap={{ scale: 0.92 }}
            >
              <span className={styles.toolIconWrap}>
                <CareToolArt tool={tool} />
              </span>
              <span className={styles.binLabel}>{meta.label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

/* 5. TAMAN KARANG KREATIF (SANDBOX SPASIAL TERSIMPAN) */
export const GardenBoard: React.FC<{
  mode: 'stage' | 'sandbox';
  stageData?: GardenStageData;
  completedActions?: number;
  discoveredItems: GardenItemId[];
  gardenItems: GardenPlacedItem[];
  gardenTheme: GardenThemeId;
  selectedItem: GardenItemId | null;
  hintActive?: boolean;
  onSelectItem: (itemId: GardenItemId) => void;
  onPlaceAt: (xPct: number, yPct: number) => void;
  onMoveItem: (uid: string, xPct: number, yPct: number) => void;
  onRemoveItem: (uid: string) => void;
  onChangeTheme: (theme: GardenThemeId) => void;
  onTapCreatureCheer: () => void;
}> = ({
  mode,
  stageData,
  completedActions = 0,
  discoveredItems,
  gardenItems,
  gardenTheme,
  selectedItem,
  hintActive = false,
  onSelectItem,
  onPlaceAt,
  onMoveItem,
  onRemoveItem,
  onChangeTheme,
  onTapCreatureCheer
}) => {
  const [toolMode, setToolMode] = useState<'place' | 'move' | 'remove'>('place');
  const [movingUid, setMovingUid] = useState<string | null>(null);

  const handleCanvasClick = (event: React.MouseEvent<HTMLDivElement>) => {
    // Abaikan klik yang sudah ditangani tombol item di taman
    if ((event.target as HTMLElement).closest('button[data-garden-placed]')) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const xPct = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const yPct = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100;

    if (toolMode === 'move' && movingUid) {
      onMoveItem(movingUid, xPct, yPct);
      setMovingUid(null);
      return;
    }
    if (toolMode === 'place') {
      onPlaceAt(xPct, yPct);
    }
  };

  const handlePlacedTap = (item: GardenPlacedItem) => {
    if (toolMode === 'remove') {
      onRemoveItem(item.uid);
      return;
    }
    if (toolMode === 'move') {
      setMovingUid((prev) => (prev === item.uid ? null : item.uid));
      return;
    }
    onTapCreatureCheer();
  };

  const activeItemId = selectedItem ?? discoveredItems[0] ?? 'clownfish';

  return (
    <div className={styles.gardenLayout} aria-label="Taman Karang Kreatif">
      {/* Bar atas kecil: tema air + alat + progres tahap bila mode 'stage' */}
      <div className={styles.gardenTopBar}>
        <div className={styles.themeSwatches} role="group" aria-label="Warna cahaya taman">
          {GARDEN_THEME_ORDER.map((tid) => {
            const t = GARDEN_THEMES[tid];
            return (
              <button
                key={tid}
                type="button"
                data-theme-btn={tid}
                className={`${styles.themeSwatch} ${
                  gardenTheme === tid ? styles.themeSwatchActive : ''
                }`}
                style={{ background: t.swatch }}
                aria-label={`Suasana ${t.label}`}
                aria-pressed={gardenTheme === tid}
                onClick={() => onChangeTheme(tid)}
              />
            );
          })}
        </div>

        <div className={styles.gardenModeBtns} role="group" aria-label="Mode menata">
          <button
            type="button"
            data-garden-tool="place"
            className={`${styles.gardenModeBtn} ${
              toolMode === 'place' ? styles.gardenModeActive : ''
            }`}
            aria-label="Taruh hiasan"
            onClick={() => {
              setToolMode('place');
              setMovingUid(null);
            }}
          >
            <OceanBadgeIcon name="sparkle" />
          </button>
          <button
            type="button"
            data-garden-tool="move"
            className={`${styles.gardenModeBtn} ${
              toolMode === 'move' ? styles.gardenModeActive : ''
            }`}
            aria-label="Pindah hiasan"
            onClick={() => {
              setToolMode('move');
              setMovingUid(null);
            }}
          >
            <OceanBadgeIcon name="move" />
          </button>
          <button
            type="button"
            data-garden-tool="remove"
            className={`${styles.gardenModeBtn} ${
              toolMode === 'remove' ? styles.gardenModeActive : ''
            }`}
            aria-label="Rapikan hiasan"
            onClick={() => {
              setToolMode('remove');
              setMovingUid(null);
            }}
          >
            <OceanBadgeIcon name="trash" />
          </button>
        </div>

        {mode === 'stage' && stageData && (
          <div className={styles.gardenGoalPill} aria-label={`Tata taman ${completedActions} dari ${stageData.targetActions}`}>
            <UiIcon name="star" />
            <span>
              {completedActions}/{stageData.targetActions}
            </span>
          </div>
        )}
      </div>

      {/* Kanvas taman hidup yang bisa diketuk di mana saja */}
      <div
        id="garden-canvas"
        data-garden-canvas="true"
        className={`${styles.gardenCanvas} ${hintActive && toolMode === 'place' ? styles.hintGlowSoft : ''}`}
        onClick={handleCanvasClick}
      >
        {gardenItems.map((item) => {
          const isMoving = movingUid === item.uid;
          return (
            <motion.button
              key={item.uid}
              type="button"
              data-garden-placed={item.uid}
              data-item-id={item.itemId}
              className={`${styles.gardenPlacedBtn} ${
                item.kind === 'creature' ? styles.gardenSwim : styles.gardenSway
              } ${isMoving ? styles.gardenItemMoving : ''}`}
              style={{
                left: `${item.xPct}%`,
                top: `${item.yPct}%`
              }}
              aria-label={GARDEN_ITEM_LABELS[item.itemId]}
              onClick={() => handlePlacedTap(item)}
              initial={{ x: '-50%', y: '-50%', scale: 0.4, opacity: 0 }}
              animate={{ x: '-50%', y: '-50%', scale: item.scale, opacity: 1 }}
              whileTap={{ x: '-50%', y: '-50%', scale: item.scale * 1.16 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            >
              {isCreatureItem(item.itemId) ? (
                <SeaCreatureArt id={item.itemId} flipX={item.flipX} />
              ) : (
                <GardenDecorArt id={item.itemId} />
              )}
            </motion.button>
          );
        })}

        {gardenItems.length === 0 && (
          <div className={styles.gardenEmptyHint} aria-hidden="true">
            <UiIcon name="hand" />
          </div>
        )}
      </div>

      {/* Baki koleksi temuan yang bisa digeser horizontal */}
      <div className={styles.gardenTray} role="group" aria-label="Koleksi temuan laut">
        {discoveredItems.map((itemId) => {
          const isSelected = activeItemId === itemId && toolMode === 'place';
          const isReward =
            stageData &&
            (itemId === stageData.rewardCreature || itemId === stageData.rewardDecor);
          return (
            <button
              key={itemId}
              type="button"
              data-garden-pick={itemId}
              data-selected={isSelected ? 'true' : 'false'}
              className={`${styles.gardenTrayItem} ${
                isSelected ? styles.gardenTrayItemSelected : ''
              } ${isReward ? styles.gardenTrayReward : ''}`}
              aria-label={`Pilih ${GARDEN_ITEM_LABELS[itemId]}`}
              onClick={() => {
                setToolMode('place');
                setMovingUid(null);
                onSelectItem(itemId);
              }}
            >
              <span className={styles.gardenTrayArt}>
                {isCreatureItem(itemId) ? (
                  <SeaCreatureArt id={itemId} />
                ) : (
                  <GardenDecorArt id={itemId} />
                )}
              </span>
              <span className={styles.gardenTrayLabel}>{GARDEN_ITEM_LABELS[itemId]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
