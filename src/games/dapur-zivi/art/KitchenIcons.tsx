/* ZivPlay — Dapur Zivi: ikon tahap memasak & alat dapur lokal (SVG) */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { StageMode } from '../logic/types';

export type KitchenIconName =
  | StageMode
  | 'book'
  | 'recipes'
  | 'undo'
  | 'serve'
  | 'flame'
  | 'snow'
  | 'steam'
  | 'chef-hat'
  | 'sparkle'
  | 'lock';

export const KitchenIcon: React.FC<{ name: KitchenIconName }> = ({ name }) => {
  switch (name) {
    case 'pick':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M8 16h20l-2.6 13a3 3 0 0 1-2.9 2.4h-9a3 3 0 0 1-2.9-2.4L8 16Z" fill="#E6A962" stroke={ZIV_INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M6 16h24" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M12.5 16L16 8.5M23.5 16L20 8.5" stroke={ZIV_INK} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="14.5" cy="14" r="4" fill="#F15A4A" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="21.5" cy="13.5" r="4.2" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
    case 'prep':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="4" y="19" width="28" height="10" rx="4" fill="#E2AC6C" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M9 17L24 5.5c2 2 2.5 5 0.5 7.5L14 21l-5-4Z" fill="#EEF6FB" stroke={ZIV_INK} strokeWidth="2.3" strokeLinejoin="round" />
          <rect x="22.5" y="7" width="8" height="4.2" rx="2" transform="rotate(-38 22.5 7)" fill="#E46B4F" stroke={ZIV_INK} strokeWidth="2.1" />
          <circle cx="12" cy="24" r="2.2" fill="#FF9852" stroke={ZIV_INK} strokeWidth="1.4" />
          <circle cx="19" cy="24" r="2.2" fill="#6EC162" stroke={ZIV_INK} strokeWidth="1.4" />
        </svg>
      );
    case 'mix':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M23 5l5 3-7 13h-4l6-16Z" fill="#C98A52" stroke={ZIV_INK} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M5 17h26c0 8-5.5 13-13 13S5 25 5 17Z" fill="#45B8A1" stroke={ZIV_INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M8.5 17h19" stroke="#FFF4D8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M12 13c2-2 5-2 7 0" stroke="#FFFDF6" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'cook':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 5c3 4 7 6.5 7 11.5a7 7 0 0 1-14 0c0-3 1.8-5.2 3.4-7 .6 2 1.8 2.6 2.8 2 .4-2 .4-4.2.8-6.5Z" fill="#FF8C3B" stroke={ZIV_INK} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M18 12.5c1.5 2 3.2 3.2 3.2 5.4a3.2 3.2 0 1 1-6.4 0c0-1.9 1.6-3.4 3.2-5.4Z" fill="#FFE36E" />
          <rect x="6" y="25.5" width="24" height="5" rx="2.5" fill="#6E5A50" stroke={ZIV_INK} strokeWidth="2.2" />
        </svg>
      );
    case 'decorate':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="20" r="12" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.5" />
          <circle cx="18" cy="20" r="8" fill="#FCE0EE" stroke="#E08AB4" strokeWidth="1.8" />
          <path d="M18 8l2 4.2 4.6.6-3.3 3.2.8 4.6L18 18.4l-4.1 2.2.8-4.6-3.3-3.2 4.6-.6L18 8Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M6 8c0-1.7 1.3-3 3-3h18a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V8Z" fill="#F07862" stroke={ZIV_INK} strokeWidth="2.5" />
          <rect x="10" y="5" width="17" height="26" rx="2" fill="#FFF5E1" stroke={ZIV_INK} strokeWidth="2" />
          <rect x="10" y="5" width="4" height="26" fill="#E35943" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="20.5" cy="15.5" r="4.8" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.9" />
          <path d="M17.5 24h6" stroke={ZIV_INK} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'recipes':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="5" y="5" width="11" height="11" rx="3.5" fill="#FF9852" stroke={ZIV_INK} strokeWidth="2.3" />
          <rect x="20" y="5" width="11" height="11" rx="3.5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.3" />
          <rect x="5" y="20" width="11" height="11" rx="3.5" fill="#63C27A" stroke={ZIV_INK} strokeWidth="2.3" />
          <rect x="20" y="20" width="11" height="11" rx="3.5" fill="#E57CB8" stroke={ZIV_INK} strokeWidth="2.3" />
        </svg>
      );
    case 'undo':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M12 13H21a8 8 0 1 1 0 16h-5" stroke={ZIV_INK} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M15 8l-6.5 5L15 18" stroke={ZIV_INK} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'serve':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#32AE82" stroke={ZIV_INK} strokeWidth="2.5" />
          <path d="M11 18.5l4.6 4.8L25 13.5" stroke="#FFFDF6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'flame':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 4c3 4 7 6.5 7 11.5a7 7 0 1 1-14 0c0-3 1.8-5.2 3.4-7 .6 2 1.8 2.6 2.8 2 .4-2 .4-4.2.8-6.5Z" fill="#FF7B3B" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M16 12c1.5 2 3 3 3 5.2a3 3 0 1 1-6 0c0-1.9 1.5-3.3 3-5.2Z" fill="#FFE675" />
        </svg>
      );
    case 'snow':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 4v24M5.6 10l20.8 12M26.4 10L5.6 22" stroke="#3698DC" strokeWidth="3" strokeLinecap="round" />
          <circle cx="16" cy="16" r="4" fill="#CBEFFF" stroke="#246FA6" strokeWidth="2" />
        </svg>
      );
    case 'steam':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M10 24c-2-3 2-6 0-10M16 25c-2-3 2-6 0-12M22 24c-2-3 2-6 0-10" stroke="#7CC0D6" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'chef-hat':
      return (
        <svg viewBox="0 0 40 36" fill="none" aria-hidden="true">
          <path d="M10 22c-4.5 0-7-3.2-7-7 0-3.5 2.8-6.3 6.2-6.5C10.5 4.6 14.5 2 20 2s9.5 2.6 10.8 6.5c3.4.2 6.2 3 6.2 6.5 0 3.8-2.5 7-7 7v8H10v-8Z" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="9.5" y="22.5" width="21" height="8.5" rx="3" fill="#FFF3D9" stroke={ZIV_INK} strokeWidth="2.5" />
          <path d="M15 26.8h10" stroke="#F07862" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 2l3 8.5L25.5 14 17 17.5 14 26l-3-8.5L2.5 14 11 10.5 14 2Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'lock':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M9 13V9.5a5 5 0 0 1 10 0V13" stroke={ZIV_INK} strokeWidth="2.6" strokeLinecap="round" />
          <rect x="6" y="13" width="16" height="11" rx="3" fill="#DEC9AE" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="14" cy="18.5" r="2" fill={ZIV_INK} />
        </svg>
      );
  }
};
