/* ZivPlay — Kebun Bunga Zivi: ikon SVG lokal bulat ramah anak prabaca */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { PlotDecoKind } from '../logic/types';

export type GardenIconName =
  | 'trowel'
  | 'seed'
  | 'water'
  | 'butterfly'
  | 'bouquet'
  | 'gallery'
  | 'help'
  | 'undo'
  | 'list'
  | 'sparkle';

export const GardenIcon: React.FC<{ name: GardenIconName }> = ({ name }) => {
  switch (name) {
    case 'trowel':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M9 27c2-7 8-13 15-15-2 7-8 13-15 15Z" fill="#C7D6E6" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M23 13l5-5" stroke="#E08B4A" strokeWidth="5" strokeLinecap="round" />
          <path d="M23 13l5-5" stroke={ZIV_INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.25" />
        </svg>
      );
    case 'seed':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="8" y="7" width="20" height="23" rx="5" fill="#FFF3D4" stroke={ZIV_INK} strokeWidth="2.3" />
          <path d="M18 22v-6M18 16c-4 0-5-3-5-5 3 0 5 1 5 5ZM18 16c4 0 5-3 5-5-3 0-5 1-5 5Z" fill="#6BB858" stroke="#367A29" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M10 15h14v11a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4V15Z" fill="#5AC8FA" stroke={ZIV_INK} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M24 19l6-6" stroke="#5AC8FA" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M10 17c-4 0-4 8 0 8" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="31" cy="18" r="2.2" fill="#9EE8FF" />
          <circle cx="29" cy="23" r="1.8" fill="#9EE8FF" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="12" cy="15" rx="7" ry="6" fill="#FFB833" stroke={ZIV_INK} strokeWidth="2" />
          <ellipse cx="24" cy="15" rx="7" ry="6" fill="#FFB833" stroke={ZIV_INK} strokeWidth="2" />
          <ellipse cx="13" cy="23" rx="5" ry="4.5" fill="#FF8AB8" stroke={ZIV_INK} strokeWidth="2" />
          <ellipse cx="23" cy="23" rx="5" ry="4.5" fill="#FF8AB8" stroke={ZIV_INK} strokeWidth="2" />
          <rect x="16.5" y="10" width="3" height="16" rx="1.5" fill={ZIV_INK} />
          <path d="M17 11l-3-4M19 11l3-4" stroke={ZIV_INK} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'bouquet':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M10 18l8 13 8-13H10Z" fill="#E5C39A" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="13" cy="13" r="4.5" fill="#EF5B6E" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="23" cy="13" r="4.5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="18" cy="9" r="5" fill="#F585B3" stroke={ZIV_INK} strokeWidth="1.8" />
          <path d="M14 23h8" stroke="#E86CA0" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'gallery':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="5" y="7" width="26" height="22" rx="5" fill="#FFF8E8" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="14" cy="16" r="4" fill="#EF5B6E" stroke={ZIV_INK} strokeWidth="1.6" />
          <circle cx="22" cy="16" r="4" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.6" />
          <path d="M12 22h12l-6 5-6-5Z" fill="#E5C39A" stroke={ZIV_INK} strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 'help':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="13" fill="#FFE675" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M14 14a4 4 0 1 1 6.2 3.3c-1.4.9-2.2 1.7-2.2 3.2" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" />
          <circle cx="18" cy="25.5" r="2" fill={ZIV_INK} />
        </svg>
      );
    case 'undo':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M12 14h9a7 7 0 0 1 0 14h-4" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M14 8l-6 6 6 6" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'list':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="6" y="7" width="10" height="9" rx="2.5" fill="#EF5B6E" stroke={ZIV_INK} strokeWidth="2" />
          <rect x="20" y="7" width="10" height="9" rx="2.5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" />
          <rect x="6" y="20" width="10" height="9" rx="2.5" fill="#6BB858" stroke={ZIV_INK} strokeWidth="2" />
          <rect x="20" y="20" width="10" height="9" rx="2.5" fill="#9E7AE0" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 5l3 9.5L30.5 18 21 21.5 18 31l-3-9.5L5.5 18 15 14.5 18 5Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.1" strokeLinejoin="round" />
        </svg>
      );
  }
};

export const PlotDecoArt: React.FC<{ kind: PlotDecoKind; soilColor?: string }> = ({
  kind,
  soilColor = '#7A5236'
}) => {
  switch (kind) {
    case 'soil':
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true">
          <ellipse cx="28" cy="26" rx="21" ry="12" fill={soilColor} stroke={ZIV_INK} strokeWidth="2.4" />
          <ellipse cx="24" cy="23" rx="6" ry="3" fill="#996B48" opacity="0.7" />
          <circle cx="35" cy="26" r="2.2" fill="#5C3B24" />
        </svg>
      );
    case 'stone-path':
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="28" rx="11" ry="7" fill="#CED6DC" stroke={ZIV_INK} strokeWidth="2.2" />
          <ellipse cx="38" cy="20" rx="10" ry="6.5" fill="#DDE4E8" stroke={ZIV_INK} strokeWidth="2.2" />
        </svg>
      );
    case 'fence':
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true">
          <rect x="6" y="20" width="44" height="6" rx="2" fill="#FFF8E8" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M12 10l4-4 4 4v26h-8V10ZM24 10l4-4 4 4v26h-8V10ZM36 10l4-4 4 4v26h-8V10Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true">
          <rect x="20" y="14" width="16" height="18" rx="5" fill="#FFE87A" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M16 14h24l-5-7H21l-5 7Z" fill="#D98B43" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="25" y="32" width="6" height="6" fill="#6E7C8A" stroke={ZIV_INK} strokeWidth="1.8" />
        </svg>
      );
    case 'mushroom':
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true">
          <rect x="23" y="23" width="10" height="14" rx="4" fill="#FFF4DC" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M11 24c0-10 8-16 17-16s17 6 17 16H11Z" fill="#EF5B5B" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="21" cy="16" r="3" fill="#FFFDF6" />
          <circle cx="33" cy="18" r="2.6" fill="#FFFDF6" />
        </svg>
      );
    case 'birdhouse':
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true">
          <rect x="26" y="30" width="4" height="11" fill="#A67442" stroke={ZIV_INK} strokeWidth="1.6" />
          <rect x="17" y="16" width="22" height="16" rx="3" fill="#FFE8A6" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M13 17L28 6l15 11H13Z" fill="#5AC8FA" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="28" cy="24" r="4" fill={ZIV_INK} />
        </svg>
      );
  }
};
