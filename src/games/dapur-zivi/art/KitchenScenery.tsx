/* ZivPlay — Dapur Zivi: latar dapur hangat & jendela cerah (SVG lokal) */
import React, { useId } from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { RecipeDef } from '../logic/types';

export const KitchenScenery: React.FC<{ recipe: RecipeDef }> = ({ recipe }) => {
  const sid = useId().replace(/:/g, '');
  const wallId = `kwall-${sid}`;
  const skyId = `ksky-${sid}`;
  const counterId = `kcnt-${sid}`;

  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <linearGradient id={wallId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={recipe.wallTop} />
          <stop offset="100%" stopColor={recipe.wallBottom} />
        </linearGradient>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#85D8FA" />
          <stop offset="100%" stopColor="#E1F7FF" />
        </linearGradient>
        <linearGradient id={counterId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ECC083" />
          <stop offset="100%" stopColor="#C98A4B" />
        </linearGradient>
      </defs>

      {/* Dinding dapur */}
      <rect width="1440" height="900" fill={`url(#${wallId})`} />

      {/* Pola keramik lembut */}
      <g opacity="0.52">
        {Array.from({ length: 6 }, (_, row) =>
          Array.from({ length: 18 }, (_, col) => {
            const x = col * 84 + (row % 2 === 0 ? 0 : -42);
            const y = 370 + row * 50;
            return (
              <rect
                key={`${row}-${col}`}
                x={x + 4}
                y={y + 4}
                width="76"
                height="42"
                rx="6"
                fill={recipe.tileColor}
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
            );
          })
        )}
      </g>

      {/* Jendela cerah */}
      <g transform="translate(1060 72)">
        <rect x="-12" y="-12" width="284" height="254" rx="26" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="4" />
        <rect width="260" height="230" rx="18" fill={`url(#${skyId})`} stroke={ZIV_INK} strokeWidth="3" />
        <circle cx="205" cy="52" r="24" fill="#FFD95E" />
        <g fill="#FFFDF8" opacity="0.92">
          <ellipse cx="78" cy="76" rx="34" ry="15" />
          <circle cx="62" cy="68" r="14" />
          <circle cx="84" cy="62" r="18" />
        </g>
        <path d="M0 175Q70 135 150 165T260 150V230H0Z" fill="#9EE074" />
        <path d="M130 0V230M0 116H260" stroke="#FFFDF8" strokeWidth="11" />
        <path d="M130 0V230M0 116H260" stroke={ZIV_INK} strokeWidth="2.4" opacity="0.35" />
        {/* Tirai mini */}
        <path d="M0 0h58c-8 46-24 84-58 104V0Z" fill={recipe.accent} opacity="0.72" />
        <path d="M260 0h-58c8 46 24 84 58 104V0Z" fill={recipe.accent} opacity="0.72" />
        <rect x="-24" y="232" width="308" height="20" rx="8" fill="#E3B172" stroke={ZIV_INK} strokeWidth="3.5" />
      </g>

      {/* Rak kayu kiri */}
      <g transform="translate(88 158)" opacity="0.92">
        <rect x="0" y="72" width="246" height="18" rx="7" fill="#D9A062" stroke={ZIV_INK} strokeWidth="3.2" />
        {/* Toples kecil */}
        <rect x="24" y="18" width="44" height="54" rx="10" fill="#FFF7E4" stroke={ZIV_INK} strokeWidth="3" />
        <rect x="28" y="8" width="36" height="12" rx="4" fill={recipe.accent} stroke={ZIV_INK} strokeWidth="2.6" />
        <circle cx="46" cy="46" r="9" fill={recipe.badgeColor} />
        {/* Pot tanaman */}
        <path d="M168 38h44l-6 34h-32l-6-34Z" fill="#DF7D5A" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="190" cy="24" rx="14" ry="18" fill="#63BD5E" stroke={ZIV_INK} strokeWidth="2.6" />
        <ellipse cx="174" cy="28" rx="10" ry="13" fill="#4DA64C" stroke={ZIV_INK} strokeWidth="2.4" transform="rotate(-24 174 28)" />
        <ellipse cx="206" cy="28" rx="10" ry="13" fill="#4DA64C" stroke={ZIV_INK} strokeWidth="2.4" transform="rotate(24 206 28)" />
        {/* Gantungan sendok kayu */}
        <rect x="92" y="12" width="48" height="60" rx="12" fill="#FFF0CF" stroke={ZIV_INK} strokeWidth="3" />
        <circle cx="116" cy="40" r="10" fill={recipe.accent} opacity="0.7" />
      </g>

      {/* Meja dapur kayu depan */}
      <rect x="-10" y="656" width="1460" height="254" fill={`url(#${counterId})`} stroke={ZIV_INK} strokeWidth="4" />
      <rect x="-10" y="656" width="1460" height="22" fill="#F5D39E" opacity="0.72" />
      <path d="M0 704H1440" stroke="#9F6430" strokeWidth="3" opacity="0.35" />
    </svg>
  );
};
