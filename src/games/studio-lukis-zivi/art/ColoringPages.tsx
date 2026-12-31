/* ZivPlay — Studio Lukis Zivi: 12 gambar mewarnai SVG unik (6 bidang ketuk besar per gambar) */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import { STUDIO_PALETTE } from '../logic/studioData';
import type { ArtThemeId } from '../logic/types';

interface ColoringRegionsProps {
  themeId: ArtThemeId;
  fills: Record<number, number>;
  interactive?: boolean;
  onFillRegion?: (regionIdx: number) => void;
}

const DEFAULT_PAPER = '#FFFDF7';

function fillOf(fills: Record<number, number>, idx: number, fallback = DEFAULT_PAPER): string {
  const cIdx = fills[idx];
  return cIdx !== undefined && STUDIO_PALETTE[cIdx] ? STUDIO_PALETTE[cIdx].hex : fallback;
}

export const ColoringRegions: React.FC<ColoringRegionsProps> = ({
  themeId,
  fills,
  interactive = false,
  onFillRegion
}) => {
  const bind = (idx: number) => ({
    fill: fillOf(fills, idx),
    stroke: ZIV_INK,
    strokeWidth: 3.6,
    strokeLinejoin: 'round' as const,
    style: interactive ? { cursor: 'pointer' } : undefined,
    'data-region-idx': idx,
    onPointerDown: interactive && onFillRegion
      ? (e: React.PointerEvent<SVGElement>) => {
          e.stopPropagation();
          onFillRegion(idx);
        }
      : undefined
  });

  switch (themeId) {
    case 'taman-bunga':
      return (
        <g>
          <rect x="0" y="0" width="400" height="205" {...bind(0)} />
          <path d="M0 198 Q100 180 200 198 T400 192 L400 300 L0 300 Z" {...bind(1)} />
          <g {...bind(2)}>
            <path d="M96 220V145" stroke={ZIV_INK} strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="96" cy="135" r="36" />
          </g>
          <g {...bind(3)}>
            <path d="M304 226V150" stroke={ZIV_INK} strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="304" cy="142" r="34" />
          </g>
          <g {...bind(4)}>
            <path d="M200 245V130" stroke={ZIV_INK} strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="200" cy="118" r="46" />
          </g>
          <circle cx="58" cy="52" r="34" {...bind(5)} />
          {/* Detail garis lembut non-ketuk */}
          <g pointerEvents="none">
            <circle cx="96" cy="135" r="14" fill="#FFD447" stroke={ZIV_INK} strokeWidth="3" />
            <circle cx="304" cy="142" r="13" fill="#FFD447" stroke={ZIV_INK} strokeWidth="3" />
            <circle cx="200" cy="118" r="18" fill="#FFD447" stroke={ZIV_INK} strokeWidth="3.2" />
            <circle cx="194" cy="115" r="2.2" fill={ZIV_INK} />
            <circle cx="206" cy="115" r="2.2" fill={ZIV_INK} />
            <path d="M195 123c3 3 7 3 10 0" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </g>
        </g>
      );

    case 'rumah-zivi':
      return (
        <g>
          <rect x="0" y="0" width="400" height="225" {...bind(0)} />
          <path d="M90 135 L200 42 L310 135 Z" {...bind(1)} />
          <rect x="112" y="135" width="176" height="122" rx="8" {...bind(2)} />
          <rect x="174" y="182" width="52" height="75" rx="14" {...bind(3)} />
          <rect x="128" y="156" width="36" height="36" rx="8" {...bind(4)} />
          <rect x="0" y="242" width="400" height="58" {...bind(5)} />
          <g pointerEvents="none">
            <circle cx="214" cy="222" r="4" fill="#FFD447" stroke={ZIV_INK} strokeWidth="2" />
            <line x1="146" y1="156" x2="146" y2="192" stroke={ZIV_INK} strokeWidth="2.5" />
            <line x1="128" y1="174" x2="164" y2="174" stroke={ZIV_INK} strokeWidth="2.5" />
          </g>
        </g>
      );

    case 'kupu-ceria':
      return (
        <g>
          <rect x="0" y="0" width="400" height="300" {...bind(5)} />
          <ellipse cx="122" cy="112" rx="74" ry="56" transform="rotate(-18 122 112)" {...bind(0)} />
          <ellipse cx="278" cy="112" rx="74" ry="56" transform="rotate(18 278 112)" {...bind(1)} />
          <ellipse cx="136" cy="208" rx="58" ry="44" transform="rotate(22 136 208)" {...bind(2)} />
          <ellipse cx="264" cy="208" rx="58" ry="44" transform="rotate(-22 264 208)" {...bind(3)} />
          <ellipse cx="200" cy="156" rx="22" ry="74" {...bind(4)} />
          <g pointerEvents="none">
            <path d="M190 88c-8-22-22-30-30-28M210 88c8-22 22-30 30-28" stroke={ZIV_INK} strokeWidth="4" strokeLinecap="round" fill="none" />
            <circle cx="192" cy="112" r="3" fill={ZIV_INK} />
            <circle cx="208" cy="112" r="3" fill={ZIV_INK} />
            <path d="M194 122c3 3 9 3 12 0" stroke={ZIV_INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          </g>
        </g>
      );

    case 'perahu-laut':
      return (
        <g>
          <rect x="0" y="0" width="400" height="200" {...bind(0)} />
          <path d="M0 198 Q50 184 100 198 T200 198 T300 198 T400 198 L400 300 L0 300 Z" {...bind(1)} />
          <path d="M74 196 H326 L290 250 H110 Z" {...bind(2)} />
          <path d="M194 188 L194 64 L112 188 Z" {...bind(3)} />
          <path d="M204 188 L204 78 L286 188 Z" {...bind(4)} />
          <circle cx="332" cy="64" r="36" {...bind(5)} />
          <line x1="199" y1="54" x2="199" y2="196" stroke={ZIV_INK} strokeWidth="6" pointerEvents="none" />
        </g>
      );

    case 'pelangi-awan':
      return (
        <g>
          <path d="M40 245 A160 160 0 0 1 360 245 H322 A122 122 0 0 0 78 245 Z" {...bind(0)} />
          <path d="M78 245 A122 122 0 0 1 322 245 H284 A84 84 0 0 0 116 245 Z" {...bind(1)} />
          <path d="M116 245 A84 84 0 0 1 284 245 H246 A46 46 0 0 0 154 245 Z" {...bind(2)} />
          <path d="M154 245 A46 46 0 0 1 246 245 Z" {...bind(3)} />
          <path d="M26 254a28 28 0 0 1 8-54 34 34 0 0 1 64 2 24 24 0 0 1 16 52H26Z" {...bind(4)} />
          <path d="M286 254a28 28 0 0 1 8-54 34 34 0 0 1 64 2 24 24 0 0 1 16 52H286Z" {...bind(5)} />
        </g>
      );

    case 'pohon-apel':
      return (
        <g>
          <rect x="0" y="0" width="400" height="232" {...bind(0)} />
          <rect x="0" y="226" width="400" height="74" {...bind(1)} />
          <path d="M174 246 L180 150 H220 L226 246 Z" {...bind(2)} />
          <path d="M112 162a52 52 0 0 1 28-88 60 60 0 0 1 118 2 52 52 0 0 1 30 86Z" {...bind(3)} />
          <circle cx="156" cy="116" r="24" {...bind(4)} />
          <circle cx="248" cy="126" r="24" {...bind(5)} />
        </g>
      );

    case 'mobil-mini':
      return (
        <g>
          <rect x="0" y="0" width="400" height="222" {...bind(0)} />
          <rect x="0" y="218" width="400" height="82" {...bind(1)} />
          <rect x="64" y="148" width="272" height="72" rx="22" {...bind(2)} />
          <path d="M118 150 L146 92 H258 L286 150 Z" {...bind(3)} />
          <path d="M138 144 L158 104 H246 L266 144 Z" {...bind(4)} />
          <g {...bind(5)}>
            <circle cx="128" cy="224" r="32" />
            <circle cx="272" cy="224" r="32" />
          </g>
          <g pointerEvents="none">
            <circle cx="128" cy="224" r="12" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="3" />
            <circle cx="272" cy="224" r="12" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="3" />
          </g>
        </g>
      );

    case 'ikan-karang':
      return (
        <g>
          <rect x="0" y="0" width="400" height="238" {...bind(0)} />
          <path d="M0 236 Q100 220 200 238 T400 232 L400 300 L0 300 Z" {...bind(1)} />
          <ellipse cx="212" cy="144" rx="92" ry="60" {...bind(2)} />
          <path d="M126 144 L66 96 L82 144 L66 192 Z" {...bind(3)} />
          <path d="M204 86 Q230 48 254 90 Z" {...bind(4)} />
          <path d="M312 248 Q326 186 352 204 Q370 176 382 248 Z" {...bind(5)} />
          <g pointerEvents="none">
            <circle cx="264" cy="132" r="8" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.8" />
            <circle cx="267" cy="132" r="3.6" fill={ZIV_INK} />
            <path d="M286 152c-6 6-14 6-20 0" stroke={ZIV_INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </g>
        </g>
      );

    case 'kue-ultah':
      return (
        <g>
          <rect x="0" y="0" width="400" height="300" {...bind(0)} />
          <ellipse cx="200" cy="244" rx="136" ry="26" {...bind(1)} />
          <rect x="92" y="168" width="216" height="72" rx="14" {...bind(2)} />
          <rect x="128" y="112" width="144" height="58" rx="12" {...bind(3)} />
          <path d="M126 116 Q152 142 176 122 Q200 144 224 122 Q248 142 274 116 V108 H126 Z" {...bind(4)} />
          <rect x="190" y="54" width="20" height="54" rx="5" {...bind(5)} />
          <path d="M200 22 Q212 40 200 54 Q188 40 200 22 Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.6" pointerEvents="none" />
        </g>
      );

    case 'balon-udara':
      return (
        <g>
          <rect x="0" y="0" width="400" height="300" {...bind(0)} />
          <path d="M26 210a24 24 0 0 1 8-46 30 30 0 0 1 56 2 22 22 0 0 1 12 44H26Z" {...bind(1)} />
          <path d="M200 24 C132 24 106 86 126 146 C140 184 166 200 176 208 H224 C234 200 260 184 274 146 C294 86 268 24 200 24 Z" {...bind(2)} />
          <ellipse cx="200" cy="116" rx="34" ry="90" {...bind(3)} />
          <path d="M272 138 A106 106 0 0 1 200 208" stroke={ZIV_INK} strokeWidth="3" fill="none" pointerEvents="none" />
          <path d="M200 24 C252 38 272 90 258 146 C248 182 232 198 224 208 H200 Z" {...bind(4)} />
          <rect x="172" y="232" width="56" height="44" rx="8" {...bind(5)} />
          <g pointerEvents="none">
            <line x1="180" y1="208" x2="176" y2="232" stroke={ZIV_INK} strokeWidth="3" />
            <line x1="220" y1="208" x2="224" y2="232" stroke={ZIV_INK} strokeWidth="3" />
          </g>
        </g>
      );

    case 'kucing-tidur':
      return (
        <g>
          <rect x="0" y="0" width="400" height="300" {...bind(0)} />
          <ellipse cx="200" cy="232" rx="146" ry="44" {...bind(1)} />
          <ellipse cx="212" cy="186" rx="88" ry="52" {...bind(2)} />
          <g {...bind(3)}>
            <path d="M114 146 L122 98 L156 122 Z" />
            <path d="M196 122 L212 96 L218 142 Z" />
            <circle cx="158" cy="158" r="46" />
          </g>
          <path d="M294 186 Q344 174 338 216 Q332 246 284 236" {...bind(4)} />
          <path d="M326 36a30 30 0 1 0 22 50 24 24 0 0 1-22-50Z" {...bind(5)} />
          <g pointerEvents="none">
            <path d="M138 158c5 5 12 5 16 0M166 158c5 5 12 5 16 0" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <circle cx="160" cy="168" r="4" fill="#FF8FA3" />
          </g>
        </g>
      );

    case 'pesta-zivi':
      return (
        <g>
          <rect x="0" y="0" width="400" height="300" {...bind(0)} />
          <rect x="0" y="226" width="400" height="74" {...bind(1)} />
          <path d="M16 36 L112 72 L52 128 Z" {...bind(2)} />
          <path d="M384 36 L288 72 L348 128 Z" {...bind(3)} />
          <rect x="128" y="168" width="144" height="68" rx="14" {...bind(4)} />
          <path d="M200 54 L250 156 H150 Z" {...bind(5)} />
          <circle cx="200" cy="48" r="14" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.8" pointerEvents="none" />
        </g>
      );
  }
};
