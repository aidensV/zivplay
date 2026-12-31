/* ZivPlay — Studio Lukis Zivi: kanvas sentuh terpadu (mewarnai, gambar bebas nyata, cap, stiker, bingkai) */
import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { UiIcon } from '../../../shared/art/sharedArt';
import { ColoringRegions } from '../art/ColoringPages';
import { StampArt, StickerArt } from '../art/StampAndStickerArt';
import { BadgeArt, StudioIcon } from '../art/StudioIcons';
import {
  BADGE_LIST,
  BRUSH_SIZES,
  FRAME_STYLES,
  STAMP_LIST,
  STICKER_LIST,
  STUDIO_PALETTE
} from '../logic/studioData';
import { CANVAS_H, CANVAS_W, strokeToSvgPath } from '../logic/studioRules';
import type { ArtThemeDef, SavedArtwork, StudioStageMode } from '../logic/types';
import styles from '../styles/studioLukis.module.css';

interface StudioCanvasProps {
  theme: ArtThemeDef;
  mode: StudioStageMode;
  artwork: SavedArtwork;
  targetActions: number;
  stageStep: number;
  canUndo: boolean;
  selectedColorIdx: number;
  selectedBrushIdx: number;
  selectedStampIdx: number;
  selectedStickerIdx: number;
  onSelectColor: (idx: number) => void;
  onSelectBrush: (idx: number) => void;
  onSelectStamp: (idx: number) => void;
  onSelectSticker: (idx: number) => void;
  onFillRegion: (regionIdx: number) => void;
  onCommitStroke: (points: Array<{ x: number; y: number }>) => void;
  onPlaceStamp: (xPct: number, yPct: number) => void;
  onPlaceSticker: (xPct: number, yPct: number) => void;
  onSelectFrame: (idx: number) => void;
  onSelectBadge: (idx: number) => void;
  onUndo: () => void;
  onAdvanceStage: () => void;
  onSaveToGallery: () => void;
}

export const StudioCanvas: React.FC<StudioCanvasProps> = ({
  theme,
  mode,
  artwork,
  targetActions,
  stageStep,
  canUndo,
  selectedColorIdx,
  selectedBrushIdx,
  selectedStampIdx,
  selectedStickerIdx,
  onSelectColor,
  onSelectBrush,
  onSelectStamp,
  onSelectSticker,
  onFillRegion,
  onCommitStroke,
  onPlaceStamp,
  onPlaceSticker,
  onSelectFrame,
  onSelectBadge,
  onUndo,
  onAdvanceStage,
  onSaveToGallery
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const drawingRef = useRef(false);
  const rawPtsRef = useRef<Array<{ x: number; y: number }>>([]);
  const [livePoints, setLivePoints] = useState<Array<{ x: number; y: number }>>([]);

  const frame = FRAME_STYLES[artwork.frameIdx] ?? FRAME_STYLES[0];
  const badge = artwork.badgeIdx !== null ? BADGE_LIST[artwork.badgeIdx] : null;
  const activeColor = STUDIO_PALETTE[selectedColorIdx]?.hex ?? '#F25C54';
  const activeBrushWidth = BRUSH_SIZES[selectedBrushIdx]?.width ?? 10;
  const readyNext = stageStep >= targetActions || (mode === 'frame' && stageStep >= Math.max(2, targetActions - 1));

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const el = svgRef.current;
    if (!el) return { x: 0, y: 0, xPct: 50, yPct: 50 };
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / Math.max(1, rect.width)) * 100));
    const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / Math.max(1, rect.height)) * 100));
    return {
      x: (xPct / 100) * CANVAS_W,
      y: (yPct / 100) * CANVAS_H,
      xPct,
      yPct
    };
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (mode === 'draw') {
      drawingRef.current = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      rawPtsRef.current = [{ x: pt.x, y: pt.y }];
      setLivePoints([{ x: pt.x, y: pt.y }]);
      return;
    }
    if (mode === 'stamp') {
      onPlaceStamp(pt.xPct, pt.yPct);
      return;
    }
    if (mode === 'sticker') {
      onPlaceSticker(pt.xPct, pt.yPct);
    }
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (mode !== 'draw' || !drawingRef.current) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    const list = rawPtsRef.current;
    const prev = list[list.length - 1];
    if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 3) {
      list.push({ x: pt.x, y: pt.y });
      setLivePoints([...list]);
    }
  };

  const finishStroke = () => {
    if (mode !== 'draw' || !drawingRef.current) return;
    drawingRef.current = false;
    const pts = rawPtsRef.current;
    rawPtsRef.current = [];
    setLivePoints([]);
    if (pts.length >= 2) {
      onCommitStroke(pts);
    }
  };

  const livePath =
    livePoints.length >= 2
      ? strokeToSvgPath(livePoints.flatMap((p) => [p.x, p.y]))
      : '';

  const themeStampIndices = theme.stamps
    .map((id) => STAMP_LIST.findIndex((s) => s.id === id))
    .filter((i) => i >= 0);

  const themeStickerIndices = theme.stickers
    .map((id) => STICKER_LIST.findIndex((s) => s.id === id))
    .filter((i) => i >= 0);

  return (
    <div className={styles.studioWorkspace}>
      {/* Area Kanvas Utama */}
      <div className={styles.easelPane}>
        <div
          id="studio-canvas-frame"
          className={styles.easelFrame}
          style={{
            background: frame.borderColor
          }}
        >
          <div
            className={styles.canvasPaper}
            style={{
              background: theme.paperBg,
              borderColor: frame.innerColor
            }}
          >
            <svg
              ref={svgRef}
              id="studio-canvas-svg"
              viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
              className={styles.canvasSvg}
              style={{
                touchAction: mode === 'draw' ? 'none' : 'manipulation',
                cursor:
                  mode === 'draw'
                    ? 'crosshair'
                    : mode === 'fill' || mode === 'stamp' || mode === 'sticker'
                      ? 'pointer'
                      : 'default'
              }}
              onPointerDown={handleSvgPointerDown}
              onPointerMove={handleSvgPointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
            >
              <ColoringRegions
                themeId={theme.id}
                fills={artwork.fills}
                interactive={mode === 'fill'}
                onFillRegion={onFillRegion}
              />

              {/* Goresan tersimpan */}
              {artwork.strokes.map((st, idx) => (
                <path
                  key={`st-${idx}`}
                  d={strokeToSvgPath(st.p)}
                  stroke={STUDIO_PALETTE[st.c]?.hex ?? '#4A2C1D'}
                  strokeWidth={BRUSH_SIZES[st.w]?.width ?? 10}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  pointerEvents="none"
                />
              ))}

              {/* Goresan yang sedang ditarik jari */}
              {livePath && (
                <path
                  d={livePath}
                  stroke={activeColor}
                  strokeWidth={activeBrushWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  pointerEvents="none"
                />
              )}
            </svg>

            {/* Cap pola */}
            {artwork.stamps.map(([sIdx, cIdx, x, y, rot], idx) => (
              <div
                key={`sp-${idx}`}
                className={styles.placedStamp}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: `translate(-50%, -50%) rotate(${rot}deg)`
                }}
              >
                <StampArt
                  id={(STAMP_LIST[sIdx] ?? STAMP_LIST[0]).id}
                  color={STUDIO_PALETTE[cIdx]?.hex ?? '#FFD447'}
                />
              </div>
            ))}

            {/* Stiker karakter */}
            {artwork.stickers.map(([stIdx, x, y, sizeIdx], idx) => {
              const wPct = sizeIdx === 0 ? 11 : sizeIdx === 2 ? 18 : 14.5;
              return (
                <div
                  key={`sk-${idx}`}
                  className={styles.placedSticker}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    width: `${wPct}%`
                  }}
                >
                  <StickerArt id={(STICKER_LIST[stIdx] ?? STICKER_LIST[0]).id} />
                </div>
              );
            })}

            {/* Lencana sudut */}
            {badge && (
              <div className={styles.cornerBadge}>
                <BadgeArt id={badge.id} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Panel Alat Samping/Bawah */}
      <div className={styles.toolPane}>
        {/* Warna Palet (muncul saat fill, draw, stamp) */}
        {(mode === 'fill' || mode === 'draw' || mode === 'stamp') && (
          <div className={styles.toolBlock}>
            <div className={styles.paletteGrid}>
              {STUDIO_PALETTE.map((c, idx) => (
                <button
                  key={c.hex}
                  id={`palette-color-${idx}`}
                  type="button"
                  aria-label={c.name}
                  className={`${styles.colorSwatch} ${
                    selectedColorIdx === idx ? styles.colorSwatchSelected : ''
                  }`}
                  style={{ background: c.hex }}
                  onClick={() => onSelectColor(idx)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Ukuran Kuas (tahap gambar bebas) */}
        {mode === 'draw' && (
          <div className={styles.toolBlock}>
            <div className={styles.brushRow}>
              {BRUSH_SIZES.map((b, idx) => (
                <button
                  key={b.label}
                  id={`brush-size-${idx}`}
                  type="button"
                  aria-label={`Kuas ${b.label}`}
                  className={`${styles.brushBtn} ${
                    selectedBrushIdx === idx ? styles.toolItemSelected : ''
                  }`}
                  onClick={() => onSelectBrush(idx)}
                >
                  <span
                    className={styles.brushDot}
                    style={{
                      width: b.width + 6,
                      height: b.width + 6,
                      background: activeColor
                    }}
                  />
                  <span>{b.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Pilihan Cap (tahap cap) */}
        {mode === 'stamp' && (
          <div className={styles.toolBlock}>
            <div className={styles.pickerGrid}>
              {themeStampIndices.map((sIdx) => {
                const stamp = STAMP_LIST[sIdx];
                return (
                  <motion.button
                    key={stamp.id}
                    id={`stamp-pick-${stamp.id}`}
                    type="button"
                    aria-label={`Cap ${stamp.label}`}
                    className={`${styles.pickerItem} ${
                      selectedStampIdx === sIdx ? styles.toolItemSelected : ''
                    }`}
                    onClick={() => onSelectStamp(sIdx)}
                    whileTap={{ scale: 0.92 }}
                  >
                    <span className={styles.pickerIcon}>
                      <StampArt id={stamp.id} color={activeColor} />
                    </span>
                    <span className={styles.pickerLabel}>{stamp.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Pilihan Stiker (tahap stiker) */}
        {mode === 'sticker' && (
          <div className={styles.toolBlock}>
            <div className={styles.pickerGrid}>
              {themeStickerIndices.map((stIdx) => {
                const st = STICKER_LIST[stIdx];
                return (
                  <motion.button
                    key={st.id}
                    id={`sticker-pick-${st.id}`}
                    type="button"
                    aria-label={`Stiker ${st.label}`}
                    className={`${styles.pickerItem} ${
                      selectedStickerIdx === stIdx ? styles.toolItemSelected : ''
                    }`}
                    onClick={() => onSelectSticker(stIdx)}
                    whileTap={{ scale: 0.92 }}
                  >
                    <span className={styles.pickerIcon}>
                      <StickerArt id={st.id} />
                    </span>
                    <span className={styles.pickerLabel}>{st.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Pilihan Bingkai & Lencana (tahap frame) */}
        {mode === 'frame' && (
          <>
            <div className={styles.toolBlock}>
              <div className={styles.pickerGrid}>
                {FRAME_STYLES.map((f, idx) => (
                  <button
                    key={f.id}
                    id={`frame-pick-${f.id}`}
                    type="button"
                    className={`${styles.pickerItem} ${
                      artwork.frameIdx === idx ? styles.toolItemSelected : ''
                    }`}
                    onClick={() => onSelectFrame(idx)}
                  >
                    <span
                      className={styles.frameSwatch}
                      style={{
                        borderColor: f.borderColor,
                        background: f.innerColor
                      }}
                    />
                    <span className={styles.pickerLabel}>{f.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.toolBlock}>
              <div className={styles.pickerGrid}>
                {BADGE_LIST.map((b, idx) => (
                  <button
                    key={b.id}
                    id={`badge-pick-${b.id}`}
                    type="button"
                    className={`${styles.pickerItem} ${
                      artwork.badgeIdx === idx ? styles.toolItemSelected : ''
                    }`}
                    onClick={() => onSelectBadge(idx)}
                  >
                    <span className={styles.pickerIcon}>
                      <BadgeArt id={b.id} />
                    </span>
                    <span className={styles.pickerLabel}>{b.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Aksi Bawah: Undo + Lanjut / Simpan Galeri */}
        <div className={styles.actionFooter}>
          <button
            id="btn-studio-undo"
            type="button"
            disabled={!canUndo}
            className={styles.secondaryBtn}
            onClick={onUndo}
          >
            <span className={styles.btnInlineIcon}><StudioIcon name="undo" /></span>
            <span>Undo</span>
          </button>

          {mode === 'frame' ? (
            <button
              id="btn-studio-save-gallery"
              type="button"
              className={`${styles.actionPrimaryBtn} ${readyNext ? styles.actionReadyGlow : ''}`}
              onClick={onSaveToGallery}
            >
              <span className={styles.btnInlineIcon}><StudioIcon name="gallery" /></span>
              <span>Simpan Karya!</span>
            </button>
          ) : (
            <button
              id="btn-studio-next-stage"
              type="button"
              disabled={!readyNext}
              className={`${styles.actionPrimaryBtn} ${
                readyNext ? styles.actionReadyGlow : styles.actionWait
              }`}
              onClick={onAdvanceStage}
            >
              <span>
                {readyNext ? 'Lanjut!' : `${Math.max(0, targetActions - stageStep)} lagi`}
              </span>
              <span className={styles.btnInlineIcon}><UiIcon name="next" /></span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
