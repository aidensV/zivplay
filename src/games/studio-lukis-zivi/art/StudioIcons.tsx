/* ZivPlay — Studio Lukis Zivi: ikon SVG studio melukis */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { BadgeId, StudioStageMode } from '../logic/types';

export type StudioUiIconName =
  | StudioStageMode
  | 'themes'
  | 'gallery'
  | 'undo'
  | 'lock'
  | 'beret';

export const StudioIcon: React.FC<{ name: StudioUiIconName }> = ({ name }) => {
  switch (name) {
    case 'fill':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M8 14l9-9 9 9-9 9-9-9Z" fill="#FF8A65" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M25 18c2 3.2 3 5 3 6.5a3 3 0 1 1-6 0c0-1.5 1-3.3 3-6.5Z" fill="#4AA8FF" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M12 10l5-5" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'draw':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M7 25l4-1 13-13-3-3L8 21l-1 4Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M18 8l3 3 2.5-2.5a2 2 0 0 0-3-3L18 8Z" fill="#FF7EB6" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M6 26c4-1 7 2 11 0" stroke="#4AA8FF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'stamp':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="9.5" r="4.5" fill="#FF9838" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M13 13l-1 6h8l-1-6" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="6" y="19" width="20" height="6" rx="3" fill="#8F7BFF" stroke={ZIV_INK} strokeWidth="2.4" />
          <rect x="8" y="25" width="16" height="3" rx="1.5" fill="#E85A4B" />
        </svg>
      );
    case 'sticker':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 4l3.6 7.4L28 12.5l-6 5.8 1.4 8.2L16 22.6 8.6 26.5 10 18.3l-6-5.8 8.4-1.1L16 4Z" fill="#FF82C4" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="13" cy="14.5" r="1.4" fill={ZIV_INK} />
          <circle cx="19" cy="14.5" r="1.4" fill={ZIV_INK} />
        </svg>
      );
    case 'frame':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="4" y="6" width="24" height="20" rx="4" fill="#F3D2A2" stroke={ZIV_INK} strokeWidth="2.6" />
          <rect x="8" y="10" width="16" height="12" rx="2" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M9 20l4.5-4.5 3 3 3.5-4 3 5.5H9Z" fill="#63D471" />
        </svg>
      );
    case 'themes':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 5C9.5 5 4.5 9.8 4.5 15.6c0 5.5 4.2 10.4 9.5 10.4 2.2 0 3.2-1.4 3.2-2.6 0-1.1-.8-2-.8-2.8 0-1.1.9-1.9 2.2-1.9h2.2c3.7 0 6.7-2.6 6.7-5.8C27.5 8.5 22.3 5 16 5Z" fill="#FFE7B8" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="11" cy="13" r="2.2" fill="#F25C54" />
          <circle cx="16" cy="10" r="2.2" fill="#FFD447" />
          <circle cx="21" cy="13" r="2.2" fill="#4AA8FF" />
          <circle cx="10.5" cy="18.5" r="2.2" fill="#63D471" />
        </svg>
      );
    case 'gallery':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="4" y="6" width="24" height="20" rx="4" fill="#FFF4D6" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="11" cy="12.5" r="2.6" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.6" />
          <path d="M6.5 23l6.5-6.5 4.5 4.5 3.5-3.5 4.5 5.5h-19Z" fill="#5AC89A" stroke={ZIV_INK} strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'undo':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M11 10L6 15l5 5" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 15h12a6.5 6.5 0 1 1 0 13h-3" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'lock':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M10.5 14v-3.5a5.5 5.5 0 0 1 11 0V14" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" />
          <rect x="7" y="14" width="18" height="13" rx="4" fill="#E8D8C0" stroke={ZIV_INK} strokeWidth="2.5" />
          <circle cx="16" cy="20" r="2.2" fill={ZIV_INK} />
        </svg>
      );
    case 'beret':
      return (
        <svg viewBox="0 0 64 36" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="21" rx="26" ry="12" fill="#E45340" stroke={ZIV_INK} strokeWidth="3.2" />
          <path d="M29 9c1-4 4-6 6-4" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M14 25c8 5 28 5 36 0" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
};

export const BadgeArt: React.FC<{ id: BadgeId }> = ({ id }) => {
  switch (id) {
    case 'smile':
      return (
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#FFD447" stroke={ZIV_INK} strokeWidth="2.5" />
          <circle cx="13" cy="15" r="2" fill={ZIV_INK} />
          <circle cx="23" cy="15" r="2" fill={ZIV_INK} />
          <path d="M12.5 21c2.8 4 8.2 4 11 0" stroke={ZIV_INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <path d="M18 4l4 8.4 9.2 1.2-6.7 6.3 1.7 9.1L18 24.5 9.8 29l1.7-9.1-6.7-6.3L14 12.4 18 4Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <path d="M18 30C9 23.5 5 18.5 5 12.8A7 7 0 0 1 18 9.2a7 7 0 0 1 13 3.6c0 5.7-4 10.7-13 17.2Z" fill="#FF6B9A" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <path d="M5 26L8 11l6 7 4-9 4 9 6-7 3 15H5Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 36 36" aria-hidden="true">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="18" cy="10" rx="4.5" ry="6" fill="#FF82C4" stroke={ZIV_INK} strokeWidth="1.8" transform={`rotate(${deg} 18 18)`} />
          ))}
          <circle cx="18" cy="18" r="4.8" fill="#FFD447" stroke={ZIV_INK} strokeWidth="1.8" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <path d="M18 4l3.6 10.4L32 18l-10.4 3.6L18 32l-3.6-10.4L4 18l10.4-3.6L18 4Z" fill="#7BF0FF" stroke={ZIV_INK} strokeWidth="2.3" strokeLinejoin="round" />
        </svg>
      );
  }
};
