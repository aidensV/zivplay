/* ZivPlay — Dapur Zivi: 5 papan interaksi sentuh berbeda untuk setiap tahap memasak */
import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { UiIcon, ZIV_INK } from '../../../shared/art/sharedArt';
import { INGREDIENT_LABELS, TOPPING_LABELS } from '../logic/kitchenData';
import type {
  CookStageData,
  DecorateStageData,
  IngredientId,
  MixStageData,
  PickStageData,
  PlacedDecoration,
  PrepStageData,
  RecipeDef,
  StageData,
  ToppingId
} from '../logic/types';
import { DishArt } from '../art/DishArt';
import { IngredientArt, ToppingArt } from '../art/IngredientArt';
import { KitchenIcon } from '../art/KitchenIcons';
import styles from '../styles/dapurZivi.module.css';

interface CommonStageProps {
  recipe: RecipeDef;
  stageStep: number;
  stageCompletedIds: string[];
  gentleMissStreak: number;
  shakingId: string | null;
  onCorrectStep: (stepId: string, feedback?: string) => void;
  onGentleMiss: (choiceId: string) => void;
  onPrepTapSfx: () => void;
  onMixSwirlSfx: () => void;
}

interface DecorateExtraProps {
  draftDecorations: PlacedDecoration[];
  selectedTopping: ToppingId | null;
  onSelectTopping: (topping: ToppingId) => void;
  onPlaceDecoration: (topping: ToppingId, xPct: number, yPct: number) => void;
  onUndoDecoration: () => void;
  onServeDish: () => void;
}

/* ---------- TAHAP 1: AMBIL BAHAN (Ketuk Rak & Keranjang) ---------- */
const PickStageBoard: React.FC<CommonStageProps & { data: PickStageData }> = ({
  recipe,
  data,
  stageStep,
  stageCompletedIds,
  gentleMissStreak,
  shakingId,
  onCorrectStep,
  onGentleMiss
}) => {
  const currentTarget = data.targets[Math.min(stageStep, data.targets.length - 1)];
  const showHint = gentleMissStreak >= 2;
  const pickedSet = new Set(stageCompletedIds);

  return (
    <div className={styles.stageLayout}>
      <div className={styles.stageHeroCol}>
        <div className={styles.targetBubble} style={{ borderColor: recipe.accentDark }}>
          <span className={styles.bubbleLabel}>Cari bahan ini</span>
          <div className={styles.targetArtWrap}>
            <IngredientArt id={currentTarget} />
          </div>
          <span className={styles.targetName}>{INGREDIENT_LABELS[currentTarget]}</span>
        </div>

        {/* Keranjang kayu berisi bahan yang sudah diambil */}
        <div className={styles.basketCard} aria-label="Keranjang bahan">
          <div className={styles.basketItems}>
            {data.targets.map((ing, idx) => {
              const id = `pick-${idx}-${ing}`;
              const collected = pickedSet.has(id) || idx < stageStep;
              return (
                <div
                  key={id}
                  className={`${styles.basketSlot} ${collected ? styles.basketSlotFilled : ''}`}
                >
                  {collected ? <IngredientArt id={ing} /> : <span className={styles.slotDot} />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className={styles.stageChoiceCol}>
        <div className={styles.shelfGrid} role="group" aria-label="Rak bahan dapur">
          {data.shelf.map((ing: IngredientId, idx) => {
            const choiceId = `shelf-${idx}-${ing}`;
            const isTarget = ing === currentTarget;
            const stepId = `pick-${stageStep}-${currentTarget}`;
            const alreadyPicked =
              data.targets.indexOf(ing) >= 0 &&
              data.targets.indexOf(ing) < stageStep &&
              !isTarget;
            const isShaking = shakingId === choiceId;

            return (
              <motion.button
                key={choiceId}
                id={`pick-choice-${ing}`}
                type="button"
                className={`${styles.ingredientTile} ${alreadyPicked ? styles.tilePicked : ''} ${
                  isTarget && showHint ? styles.hintPulse : ''
                }`}
                onClick={() => {
                  if (isTarget) {
                    onCorrectStep(stepId, INGREDIENT_LABELS[ing]);
                  } else {
                    onGentleMiss(choiceId);
                  }
                }}
                animate={
                  isShaking
                    ? { x: [0, -7, 7, -4, 0] }
                    : isTarget && showHint
                      ? { scale: [1, 1.06, 1] }
                      : { x: 0, scale: 1 }
                }
                transition={
                  isTarget && showHint
                    ? { duration: 1.0, repeat: Infinity }
                    : { duration: 0.3 }
                }
                whileTap={{ scale: 0.92 }}
                aria-label={INGREDIENT_LABELS[ing]}
              >
                <div className={styles.tileArt}>
                  <IngredientArt id={ing} />
                </div>
                <span className={styles.tileLabel}>{INGREDIENT_LABELS[ing]}</span>
                {alreadyPicked && (
                  <span className={styles.pickedBadge}>
                    <UiIcon name="check" />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------- TAHAP 2: POTONG DI TALENAN (Ketuk / Geser Pisau) ---------- */
const PrepStageBoard: React.FC<CommonStageProps & { data: PrepStageData }> = ({
  data,
  stageStep,
  onCorrectStep,
  onPrepTapSfx
}) => {
  const [cutHits, setCutHits] = useState(0);
  const [knifeSwing, setKnifeSwing] = useState(0);
  const [showSliced, setShowSliced] = useState(false);
  const swipeStartXRef = useRef<number | null>(null);
  const advancingRef = useRef(false);

  const safeIdx = Math.min(stageStep, data.items.length - 1);
  const item = data.items[safeIdx];

  const triggerCut = () => {
    if (advancingRef.current) return;
    setKnifeSwing((k) => k + 1);
    onPrepTapSfx();

    const nextHits = cutHits + 1;
    if (nextHits < item.cutsRequired) {
      setCutHits(nextHits);
      return;
    }

    // Potongan selesai! Tampilkan irisan segar sekejap lalu lanjut otomatis
    advancingRef.current = true;
    setCutHits(item.cutsRequired);
    setShowSliced(true);
    setTimeout(() => {
      onCorrectStep(item.itemId, INGREDIENT_LABELS[item.ingredient]);
      setCutHits(0);
      setShowSliced(false);
      advancingRef.current = false;
    }, 220);
  };

  return (
    <div className={styles.stageLayout}>
      <div className={styles.stageHeroCol}>
        <motion.button
          id="prep-board-tap"
          type="button"
          className={styles.cuttingBoardBtn}
          aria-label={`Potong ${INGREDIENT_LABELS[item.ingredient]}`}
          onClick={triggerCut}
          onPointerDown={(e) => {
            swipeStartXRef.current = e.clientX;
          }}
          onPointerMove={(e) => {
            if (swipeStartXRef.current === null) return;
            if (Math.abs(e.clientX - swipeStartXRef.current) > 46) {
              swipeStartXRef.current = e.clientX;
              triggerCut();
            }
          }}
          onPointerUp={() => {
            swipeStartXRef.current = null;
          }}
          onPointerCancel={() => {
            swipeStartXRef.current = null;
          }}
          whileTap={{ scale: 0.98 }}
        >
          <div className={styles.boardWood}>
            <div className={styles.boardHandle} />
            <div className={styles.boardIngredient}>
              <motion.div
                key={`${item.itemId}-${showSliced ? 'sl' : cutHits}`}
                className={styles.boardIngInner}
                initial={{ scale: 0.88 }}
                animate={{
                  scale: cutHits > 0 && !showSliced ? 0.96 : 1,
                  rotate: cutHits > 0 && !showSliced ? [-3, 3, 0] : 0
                }}
                transition={{ duration: 0.2 }}
              >
                <IngredientArt id={item.ingredient} sliced={showSliced} />
              </motion.div>

              {!showSliced && (
                <div className={styles.cutGuideLine} aria-hidden="true">
                  <span className={styles.cutDash} />
                </div>
              )}

              <motion.div
                key={`knife-${knifeSwing}`}
                className={styles.knifeOverlay}
                aria-hidden="true"
                initial={{ y: -26, rotate: -22 }}
                animate={knifeSwing > 0 ? { y: [-26, 22, -18], rotate: [-22, -4, -18] } : { y: [-12, -4, -12], rotate: -18 }}
                transition={
                  knifeSwing > 0
                    ? { duration: 0.24, ease: 'easeOut' }
                    : { duration: 1.5, repeat: Infinity, ease: 'easeInOut' }
                }
              >
                <svg viewBox="0 0 120 44" style={{ width: '100%', height: '100%' }}>
                  <path d="M12 10h62l8 22H20c-8 0-12-8-8-22Z" fill="#EDF5FA" stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M18 26h58" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
                  <rect x="78" y="8" width="36" height="16" rx="7" fill="#E46B4F" stroke={ZIV_INK} strokeWidth="3.2" />
                  <circle cx="90" cy="16" r="2.5" fill="#FFD147" />
                  <circle cx="102" cy="16" r="2.5" fill="#FFD147" />
                </svg>
              </motion.div>
            </div>
          </div>
          <span className={styles.boardHintPill}>
            <span>Ketuk / geser potong</span>
            <span className={styles.cutCountDots}>
              {Array.from({ length: item.cutsRequired }, (_, i) => (
                <span key={i} className={`${styles.cutDot} ${i < cutHits ? styles.cutDotDone : ''}`} />
              ))}
            </span>
          </span>
        </motion.button>
      </div>

      <div className={styles.stageChoiceCol}>
        <div className={styles.prepQueueCard}>
          <span className={styles.queueTitle}>Bahan siap potong</span>
          <div className={styles.prepTrayGrid}>
            {data.items.map((it, idx) => {
              const done = idx < stageStep;
              const active = idx === stageStep;
              return (
                <div
                  key={it.itemId}
                  className={`${styles.prepTraySlot} ${done ? styles.prepTrayDone : ''} ${
                    active ? styles.prepTrayActive : ''
                  }`}
                >
                  <div className={styles.prepTrayArt}>
                    <IngredientArt id={it.ingredient} sliced={done} />
                  </div>
                  {done && (
                    <span className={styles.pickedBadge}>
                      <UiIcon name="check" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- TAHAP 3: ADUK & CAMPUR (Putar / Ketuk Mangkuk) ---------- */
const MixStageBoard: React.FC<CommonStageProps & { data: MixStageData }> = ({
  recipe,
  data,
  stageStep,
  onCorrectStep,
  onMixSwirlSfx
}) => {
  const [spoonAngle, setSpoonAngle] = useState(0);
  const [swirlCount, setSwirlCount] = useState(0);
  const dragDistanceRef = useRef(0);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const safeIdx = Math.min(stageStep, data.steps.length - 1);
  const curStep = data.steps[safeIdx];
  const progressRatio = (stageStep + (swirlCount > 0 ? 0.5 : 0)) / data.steps.length;

  const triggerStir = () => {
    setSpoonAngle((a) => a + 120);
    onMixSwirlSfx();
    const next = swirlCount + 1;
    if (next >= 1) {
      setSwirlCount(0);
      onCorrectStep(curStep.stepId, curStep.label);
    } else {
      setSwirlCount(next);
    }
  };

  return (
    <div className={styles.stageLayout}>
      <div className={styles.stageHeroCol}>
        <div
          id="mix-bowl-area"
          role="button"
          tabIndex={0}
          aria-label={`Aduk ${curStep.label}`}
          className={styles.bowlTapBtn}
          onClick={triggerStir}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerStir();
            }
          }}
          onPointerDown={(e) => {
            lastPointRef.current = { x: e.clientX, y: e.clientY };
            dragDistanceRef.current = 0;
          }}
          onPointerMove={(e) => {
            if (!lastPointRef.current) return;
            const d = Math.hypot(
              e.clientX - lastPointRef.current.x,
              e.clientY - lastPointRef.current.y
            );
            lastPointRef.current = { x: e.clientX, y: e.clientY };
            dragDistanceRef.current += d;
            setSpoonAngle((a) => a + d * 1.4);
            if (dragDistanceRef.current >= 85) {
              dragDistanceRef.current = 0;
              onMixSwirlSfx();
              onCorrectStep(curStep.stepId, curStep.label);
            }
          }}
          onPointerUp={() => {
            lastPointRef.current = null;
          }}
          onPointerCancel={() => {
            lastPointRef.current = null;
          }}
        >
          <svg viewBox="0 0 240 240" className={styles.bowlSvg} aria-hidden="true">
            {/* Cincin progres aduk */}
            <circle cx="120" cy="120" r="108" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="11" />
            <circle
              cx="120"
              cy="120"
              r="108"
              fill="none"
              stroke={recipe.accent}
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={`${Math.round(progressRatio * 678)} 678`}
              transform="rotate(-90 120 120)"
            />

            {/* Mangkuk keramik atas */}
            <circle cx="120" cy="120" r="88" fill={recipe.bowlColor} stroke={ZIV_INK} strokeWidth="5" />
            <circle cx="120" cy="120" r="74" fill={curStep.colorHex} stroke={ZIV_INK} strokeWidth="3" />

            {/* Garis pusaran adonan */}
            <motion.g
              style={{ transformOrigin: '120px 120px' }}
              animate={{ rotate: spoonAngle }}
              transition={{ type: 'spring', stiffness: 120, damping: 16 }}
            >
              <path
                d="M120 68c28 0 46 20 46 44 0 20-14 34-34 34-16 0-28-10-28-24"
                fill="none"
                stroke="#FFFDF6"
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.62"
              />
              {/* Serpihan bahan yang tercampur */}
              <circle cx="96" cy="96" r="6" fill={recipe.accent} opacity="0.7" />
              <circle cx="146" cy="134" r="5" fill="#FFD147" opacity="0.8" />
              <circle cx="110" cy="148" r="5.5" fill="#FFFDF6" opacity="0.8" />

              {/* Sendok kayu mengaduk */}
              <g transform="translate(120 120) rotate(-30)">
                <rect x="-7" y="-12" width="14" height="96" rx="7" fill="#C98A4E" stroke={ZIV_INK} strokeWidth="3.5" />
                <ellipse cx="0" cy="-16" rx="18" ry="24" fill="#E3B172" stroke={ZIV_INK} strokeWidth="3.5" />
              </g>
            </motion.g>
          </svg>
          <span className={styles.boardHintPill}>Putar / ketuk untuk aduk</span>
        </div>
      </div>

      <div className={styles.stageChoiceCol}>
        <div className={styles.prepQueueCard}>
          <span className={styles.queueTitle}>{curStep.label}</span>
          <div className={styles.prepTrayGrid}>
            {data.steps.map((st, idx) => {
              const done = idx < stageStep;
              const active = idx === stageStep;
              return (
                <div
                  key={st.stepId}
                  className={`${styles.prepTraySlot} ${done ? styles.prepTrayDone : ''} ${
                    active ? styles.prepTrayActive : ''
                  }`}
                >
                  <div className={styles.prepTrayArt}>
                    <IngredientArt id={st.ingredient} />
                  </div>
                  {done && (
                    <span className={styles.pickedBadge}>
                      <UiIcon name="check" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <button
            id="btn-mix-stir"
            type="button"
            className={styles.primaryBtn}
            onClick={triggerStir}
          >
            <span className={styles.btnInlineIcon}><KitchenIcon name="mix" /></span>
            <span>Aduk!</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------- TAHAP 4: MASAK / DINGINKAN / SUSUN (Kontrol Level & Aksi) ---------- */
const CookStageBoard: React.FC<CommonStageProps & { data: CookStageData }> = ({
  recipe,
  data,
  stageStep,
  gentleMissStreak,
  shakingId,
  onCorrectStep,
  onGentleMiss
}) => {
  const safeIdx = Math.min(stageStep, data.actions.length - 1);
  const current = data.actions[safeIdx];
  const doneness = Math.min(1, stageStep / Math.max(1, data.actions.length));
  const isFreezer = data.apparatus === 'freezer';
  const showHint = gentleMissStreak >= 2;

  const levels: Array<{ level: 1 | 2 | 3; caption: string; dots: number }> = isFreezer
    ? [
        { level: 1, caption: 'Pelan', dots: 1 },
        { level: 2, caption: 'Dingin', dots: 2 },
        { level: 3, caption: 'Segar!', dots: 3 }
      ]
    : [
        { level: 1, caption: 'Kecil', dots: 1 },
        { level: 2, caption: 'Sedang', dots: 2 },
        { level: 3, caption: 'Matang!', dots: 3 }
      ];

  return (
    <div className={styles.stageLayout}>
      <div className={styles.stageHeroCol}>
        <div className={styles.cookStageFrame} style={{ borderColor: recipe.accentDark }}>
          <div className={styles.cookStatusBanner} style={{ background: recipe.badgeColor }}>
            <span className={styles.cookBannerIcon}>
              <KitchenIcon name={isFreezer ? 'snow' : data.apparatus === 'grill' ? 'sparkle' : 'cook'} />
            </span>
            <span>{current.label}</span>
          </div>

          <div className={styles.cookVisualWrap}>
            {/* Efek uap / dingin dinamis */}
            <motion.div
              className={styles.cookSteamTop}
              animate={{ y: [0, -8, 0], opacity: [0.45, 0.9, 0.45] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              aria-hidden="true"
            >
              <KitchenIcon name={isFreezer ? 'snow' : 'steam'} />
            </motion.div>

            <div className={styles.cookDishWrap}>
              <DishArt recipe={recipe} doneness={doneness} sparkle={doneness > 0.72} />
            </div>

            {/* Indikator alat masak bawah */}
            <div className={styles.apparatusBar}>
              {Array.from({ length: 3 }, (_, i) => (
                <span
                  key={i}
                  className={`${styles.apparatusIcon} ${
                    i < current.targetLevel ? styles.apparatusIconLit : ''
                  }`}
                >
                  <KitchenIcon name={isFreezer ? 'snow' : 'flame'} />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.stageChoiceCol}>
        <div className={styles.prepQueueCard}>
          <span className={styles.queueTitle}>
            Cocokkan {current.targetLevel} {isFreezer ? 'salju' : 'api'}
          </span>
          <div className={styles.cookControlRow} role="group" aria-label="Tombol pengatur memasak">
            {levels.map((lv) => {
              const choiceId = `cook-lv-${lv.level}`;
              const isCorrect = lv.level === current.targetLevel;
              const isShaking = shakingId === choiceId;

              return (
                <motion.button
                  key={choiceId}
                  id={`cook-level-${lv.level}`}
                  type="button"
                  className={`${styles.cookLevelBtn} ${
                    isCorrect && showHint ? styles.hintPulse : ''
                  } ${lv.level === 3 ? styles.cookLevelHot : ''}`}
                  onClick={() => {
                    if (isCorrect) {
                      onCorrectStep(current.actionId, current.label);
                    } else {
                      onGentleMiss(choiceId);
                    }
                  }}
                  animate={
                    isShaking
                      ? { x: [0, -7, 7, -4, 0] }
                      : isCorrect && showHint
                        ? { scale: [1, 1.07, 1] }
                        : { x: 0, scale: 1 }
                  }
                  transition={
                    isCorrect && showHint
                      ? { duration: 1.0, repeat: Infinity }
                      : { duration: 0.28 }
                  }
                  whileTap={{ scale: 0.93 }}
                  aria-label={`Level ${lv.level} ${lv.caption}`}
                >
                  <div className={styles.levelIconsRow}>
                    {Array.from({ length: lv.dots }, (_, i) => (
                      <span key={i} className={styles.levelMiniIcon}>
                        <KitchenIcon name={isFreezer ? 'snow' : 'flame'} />
                      </span>
                    ))}
                  </div>
                  <span className={styles.levelCaption}>{lv.caption}</span>
                </motion.button>
              );
            })}
          </div>

          <div className={styles.cookStepDots}>
            {data.actions.map((act, idx) => (
              <span
                key={act.actionId}
                className={`${styles.cookDot} ${idx < stageStep ? styles.cookDotDone : ''} ${
                  idx === stageStep ? styles.cookDotActive : ''
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- TAHAP 5: HIAS BEBAS & SAJIKAN (Hasil tersimpan di Buku Resep!) ---------- */
const DecorateStageBoard: React.FC<
  CommonStageProps & DecorateExtraProps & { data: DecorateStageData }
> = ({
  recipe,
  data,
  draftDecorations,
  selectedTopping,
  onSelectTopping,
  onPlaceDecoration,
  onUndoDecoration,
  onServeDish
}) => {
  const plateRef = useRef<HTMLDivElement | null>(null);
  const activeTopping = selectedTopping ?? data.availableToppings[0];
  const remaining = Math.max(0, data.minToppings - draftDecorations.length);
  const readyToServe = draftDecorations.length >= data.minToppings;

  const handlePlatePointer = (clientX: number, clientY: number) => {
    const el = plateRef.current;
    if (!el || draftDecorations.length >= data.maxToppings) return;
    const rect = el.getBoundingClientRect();
    const xPct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const yPct = ((clientY - rect.top) / Math.max(1, rect.height)) * 100;
    onPlaceDecoration(activeTopping, xPct, yPct);
  };

  return (
    <div className={styles.stageLayout}>
      <div className={styles.stageHeroCol}>
        <div
          ref={plateRef}
          id="decorate-plate-area"
          role="button"
          tabIndex={0}
          aria-label="Piring hias bebas, ketuk untuk menempel hiasan"
          className={styles.decoratePlateBtn}
          onClick={(e) => handlePlatePointer(e.clientX, e.clientY)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              const idx = draftDecorations.length;
              const angle = (idx * 2.1) % (Math.PI * 2);
              const x = 50 + Math.cos(angle) * 20;
              const y = 50 + Math.sin(angle) * 18;
              onPlaceDecoration(activeTopping, x, y);
            }
          }}
        >
          <DishArt
            recipe={recipe}
            doneness={1}
            decorations={draftDecorations}
            sparkle={readyToServe}
          />
          <span className={styles.plateCounterBadge}>
            <span className={styles.tinyIcon}><UiIcon name="star" /></span>
            <span>
              {draftDecorations.length}/{data.minToppings}
            </span>
          </span>
        </div>
      </div>

      <div className={styles.stageChoiceCol}>
        <div className={styles.decorateTrayCard}>
          <div className={styles.trayHeaderRow}>
            <span className={styles.queueTitle}>
              {readyToServe
                ? 'Cantik! Sajikan atau tambah lagi'
                : `Tempel ${remaining} hiasan lagi`}
            </span>
          </div>

          <div className={styles.toppingGrid} role="group" aria-label="Pilihan hiasan">
            {data.availableToppings.map((top) => {
              const selected = top === activeTopping;
              return (
                <motion.button
                  key={top}
                  id={`topping-${top}`}
                  type="button"
                  className={`${styles.toppingTile} ${selected ? styles.toppingTileActive : ''}`}
                  onClick={() => onSelectTopping(top)}
                  whileTap={{ scale: 0.9 }}
                  aria-label={TOPPING_LABELS[top]}
                  aria-pressed={selected}
                >
                  <div className={styles.toppingArtWrap}>
                    <ToppingArt id={top} />
                  </div>
                </motion.button>
              );
            })}
          </div>

          <div className={styles.decorateActionRow}>
            <button
              id="btn-decorate-undo"
              type="button"
              className={styles.secondaryBtn}
              disabled={draftDecorations.length === 0}
              onClick={onUndoDecoration}
              aria-label="Hapus hiasan terakhir"
            >
              <span className={styles.btnInlineIcon}><KitchenIcon name="undo" /></span>
              <span>Batal</span>
            </button>

            <button
              id="btn-serve-dish"
              type="button"
              className={`${styles.serveBtn} ${readyToServe ? styles.serveBtnReady : styles.serveBtnWait}`}
              disabled={!readyToServe}
              onClick={onServeDish}
            >
              <span className={styles.btnInlineIcon}><KitchenIcon name="serve" /></span>
              <span>Sajikan!</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- DISPATCHER UTAMA ---------- */
export const StageBoard: React.FC<
  CommonStageProps & DecorateExtraProps & { data: StageData }
> = (props) => {
  switch (props.data.mode) {
    case 'pick':
      return <PickStageBoard {...props} data={props.data} />;
    case 'prep':
      return <PrepStageBoard {...props} data={props.data} />;
    case 'mix':
      return <MixStageBoard {...props} data={props.data} />;
    case 'cook':
      return <CookStageBoard {...props} data={props.data} />;
    case 'decorate':
      return <DecorateStageBoard {...props} data={props.data} />;
  }
};
