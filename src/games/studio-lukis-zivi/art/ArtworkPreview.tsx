/* ZivPlay — Studio Lukis Zivi: pratinjau karya utuh (dipakai di kanvas, kartu selesai & Galeri) */
import React from 'react';
import {
  ART_THEME_MAP,
  BADGE_LIST,
  BRUSH_SIZES,
  FRAME_STYLES,
  STAMP_LIST,
  STICKER_LIST,
  STUDIO_PALETTE
} from '../logic/studioData';
import { CANVAS_H, CANVAS_W, strokeToSvgPath } from '../logic/studioRules';
import type { SavedArtwork } from '../logic/types';
import { ColoringRegions } from './ColoringPages';
import { StampArt, StickerArt } from './StampAndStickerArt';
import { BadgeArt } from './StudioIcons';

interface ArtworkPreviewProps {
  artwork: SavedArtwork;
  showFrame?: boolean;
}

export const ArtworkPreview: React.FC<ArtworkPreviewProps> = ({ artwork, showFrame = true }) => {
  const theme = ART_THEME_MAP[artwork.themeId];
  const frame = FRAME_STYLES[artwork.frameIdx] ?? FRAME_STYLES[0];
  const badge = artwork.badgeIdx !== null ? BADGE_LIST[artwork.badgeIdx] : null;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        borderRadius: showFrame ? 16 : 12,
        padding: showFrame ? 8 : 0,
        background: showFrame ? frame.borderColor : 'transparent',
        border: showFrame ? '3px solid #4A2C1D' : 'none',
        boxShadow: showFrame ? '0 5px 0 rgba(74, 44, 29, 0.25)' : 'none',
        overflow: 'hidden'
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: 10,
          overflow: 'hidden',
          background: theme.paperBg,
          border: showFrame ? `3px solid ${frame.innerColor}` : '2px solid #4A2C1D'
        }}
      >
        <svg viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`} style={{ width: '100%', height: '100%', display: 'block' }}>
          <ColoringRegions themeId={artwork.themeId} fills={artwork.fills} />
          {artwork.strokes.map((st, idx) => {
            const color = STUDIO_PALETTE[st.c]?.hex ?? '#4A2C1D';
            const width = BRUSH_SIZES[st.w]?.width ?? 10;
            return (
              <path
                key={idx}
                d={strokeToSvgPath(st.p)}
                stroke={color}
                strokeWidth={width}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            );
          })}
        </svg>

        {artwork.stamps.map(([sIdx, cIdx, x, y, rot], idx) => {
          const stamp = STAMP_LIST[sIdx] ?? STAMP_LIST[0];
          const color = STUDIO_PALETTE[cIdx]?.hex ?? '#FFD447';
          return (
            <div
              key={`sp-${idx}`}
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: `${y}%`,
                width: '11%',
                aspectRatio: '1',
                transform: `translate(-50%, -50%) rotate(${rot}deg)`,
                pointerEvents: 'none'
              }}
            >
              <StampArt id={stamp.id} color={color} />
            </div>
          );
        })}

        {artwork.stickers.map(([stIdx, x, y, sizeIdx], idx) => {
          const sticker = STICKER_LIST[stIdx] ?? STICKER_LIST[0];
          const wPct = sizeIdx === 0 ? 11 : sizeIdx === 2 ? 18 : 14.5;
          return (
            <div
              key={`sk-${idx}`}
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: `${y}%`,
                width: `${wPct}%`,
                aspectRatio: '1',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
                filter: 'drop-shadow(0 2px 3px rgba(74, 44, 29, 0.2))'
              }}
            >
              <StickerArt id={sticker.id} />
            </div>
          );
        })}

        {showFrame && badge && (
          <div
            style={{
              position: 'absolute',
              right: 6,
              bottom: 6,
              width: '13%',
              maxWidth: 42,
              aspectRatio: '1',
              pointerEvents: 'none'
            }}
          >
            <BadgeArt id={badge.id} />
          </div>
        )}
      </div>
    </div>
  );
};
