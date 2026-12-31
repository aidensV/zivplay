/* ZivPlay — Angkasa Zivi: ikon SVG kustom ramah anak */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { CareItemId, CargoItemId, SpaceStageMode, TreasureId } from '../logic/types';

export type SpaceUiIconName =
  | SpaceStageMode
  | 'planets'
  | 'album'
  | 'lock'
  | 'helmet'
  | 'undo';

export const SpaceIcon: React.FC<{ name: SpaceUiIconName }> = ({ name }) => {
  switch (name) {
    case 'launch':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 4c5 4 7 9.5 7 15H9c0-5.5 2-11 7-15Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M16 4c2.8 2.2 4.6 5.2 5.7 8.5H10.3C11.4 9.2 13.2 6.2 16 4Z" fill="#FF6B57" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="16" cy="14" r="3" fill="#63D2FF" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M9 19l-3.5 5H10l1.5-5H9ZM23 19l3.5 5H22l-1.5-5H23Z" fill="#FF914D" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M13 20l3 8 3-8h-6Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'fly':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="10" stroke="#46C7E8" strokeWidth="3.6" strokeDasharray="5 3" />
          <path d="M9 18l14-7-5 14-2.8-5.2L9 18Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'constellation':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 21l8-11 7 7 5-10" stroke="#FFD147" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="6" cy="21" r="3" fill="#FFF2B2" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="14" cy="10" r="3.2" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="21" cy="17" r="2.8" fill="#FFF2B2" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="26" cy="7" r="3.2" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
    case 'creature':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M11 9l-2-4M21 9l2-4" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="9" cy="5" r="2" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.6" />
          <circle cx="23" cy="5" r="2" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.6" />
          <ellipse cx="16" cy="18" rx="10" ry="8.5" fill="#FF9AC7" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="12.5" cy="16.5" r="2" fill={ZIV_INK} />
          <circle cx="19.5" cy="16.5" r="2" fill={ZIV_INK} />
          <path d="M13.5 21.2c1.5 1.8 3.5 1.8 5 0" stroke={ZIV_INK} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'collect':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="8.5" fill="#6CE0A0" stroke={ZIV_INK} strokeWidth="2.4" />
          <ellipse cx="16" cy="16" rx="13" ry="4.4" stroke="#FFD147" strokeWidth="2.6" transform="rotate(-18 16 16)" />
          <path d="M24 6l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1L24 6Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.4" />
        </svg>
      );
    case 'planets':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="15" cy="17" r="7.5" fill="#FF9F43" stroke={ZIV_INK} strokeWidth="2.3" />
          <ellipse cx="15" cy="17" rx="12" ry="4" stroke="#FFD147" strokeWidth="2.4" transform="rotate(-22 15 17)" />
          <circle cx="25" cy="7.5" r="3" fill="#63D2FF" stroke={ZIV_INK} strokeWidth="1.8" />
        </svg>
      );
    case 'album':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="6" y="4.5" width="20" height="23" rx="4" fill="#62B6FF" stroke={ZIV_INK} strokeWidth="2.4" />
          <rect x="6" y="4.5" width="5" height="23" rx="2" fill="#3B82C4" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M18.5 11.5l1.6 3.2 3.5.5-2.6 2.5.6 3.5-3.1-1.6-3.1 1.6.6-3.5-2.6-2.5 3.5-.5 1.6-3.2Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 'lock':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M10.5 14v-3.5a5.5 5.5 0 0 1 11 0V14" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" />
          <rect x="7" y="14" width="18" height="13" rx="4" fill="#B8C7E8" stroke={ZIV_INK} strokeWidth="2.5" />
          <circle cx="16" cy="20" r="2.2" fill={ZIV_INK} />
        </svg>
      );
    case 'helmet':
      return (
        <svg viewBox="0 0 64 56" fill="none" aria-hidden="true">
          <circle cx="32" cy="30" r="24" fill="rgba(166, 232, 255, 0.28)" stroke="#FFFDF6" strokeWidth="3" />
          <path d="M18 19c4-6 12-9 20-7" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <ellipse cx="32" cy="51" rx="18" ry="4" fill="#E6EEF9" stroke={ZIV_INK} strokeWidth="2.4" />
        </svg>
      );
    case 'undo':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M11 10L6 15l5 5" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 15h12a7 7 0 1 1 0 14h-4" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
};

export const CargoArt: React.FC<{ id: CargoItemId }> = ({ id }) => {
  switch (id) {
    case 'fuel':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="13" y="10" width="22" height="30" rx="5" fill="#FF8A3D" stroke={ZIV_INK} strokeWidth="3" />
          <rect x="18" y="6" width="12" height="6" rx="2" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M25 17l-6 9h5l-2 9 7-10h-5l1-8Z" fill="#FFF3B0" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'crystal':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 6l12 13-12 23-12-23L24 6Z" fill="#7BF0FF" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M24 6l4 13-4 23-4-23 4-13Z" fill="#C9FAFF" />
        </svg>
      );
    case 'star-battery':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="11" y="14" width="26" height="24" rx="5" fill="#5EEAD4" stroke={ZIV_INK} strokeWidth="3" />
          <rect x="18" y="9" width="12" height="6" rx="2" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M24 19l2.4 5 5.4.7-4 3.8 1 5.5-4.8-2.6-4.8 2.6 1-5.5-4-3.8 5.4-.7 2.4-5Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'snack-box':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="9" y="15" width="30" height="23" rx="6" fill="#FF9AC7" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M18 15v-3a6 6 0 0 1 12 0v3" stroke={ZIV_INK} strokeWidth="3" fill="none" />
          <circle cx="24" cy="26" r="5" fill="#FFF4B8" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="16" fill="#FFF8E2" stroke={ZIV_INK} strokeWidth="3" />
          <circle cx="24" cy="24" r="11" fill="#A9E6FF" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M24 13l4 11-4 11-4-11 4-11Z" fill="#E85A4B" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M24 24l4 0-4 11-4-11h4Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 'music-pod':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="15" fill="#C792FF" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M22 30V16l10-2v12" stroke="#FFFDF6" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="19" cy="30" r="3.6" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="29" cy="27" r="3.6" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
    case 'shield-orb':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 7l14 5v11c0 9-6.5 14.5-14 18-7.5-3.5-14-9-14-18V12l14-5Z" fill="#63D2FF" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M18 23l4 4 8-8" stroke="#FFFDF6" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
    case 'seed-jar':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="13" y="15" width="22" height="24" rx="7" fill="#D2FCE8" stroke={ZIV_INK} strokeWidth="3" />
          <rect x="15" y="9" width="18" height="7" rx="3" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M24 34V22M24 26c-5-1-6-5-6-5s4-1 6 5ZM24 24c5-1 6-5 6-5s-4-1-6 5Z" stroke="#2EA879" strokeWidth="2.6" strokeLinecap="round" fill="#59E8AC" />
        </svg>
      );
  }
};

export const CareItemArt: React.FC<{ id: CareItemId }> = ({ id }) => {
  switch (id) {
    case 'star-fruit':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 6l5 12 13 1-10 8.5 3.2 13L24 33.5 12.8 40.5 16 27.5 6 19l13-1L24 6Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="20" cy="22" r="2" fill={ZIV_INK} />
          <circle cx="28" cy="22" r="2" fill={ZIV_INK} />
          <path d="M21 26c1.8 1.8 4.2 1.8 6 0" stroke={ZIV_INK} strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'cloud-blanket':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M12 31a8 8 0 0 1 2-15.7A10 10 0 0 1 33 14a7 7 0 0 1 3 17H12Z" fill="#E8F4FF" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M14 27h20" stroke="#7CC4FF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'moon-lamp':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="16" fill="rgba(255, 224, 102, 0.35)" />
          <path d="M29 10a13 13 0 1 0 9 20.5A10.5 10.5 0 0 1 29 10Z" fill="#FFE066" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
    case 'bell-music':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 8a10 10 0 0 1 10 10v9l4 5H10l4-5v-9a10 10 0 0 1 10-10Z" fill="#FF9E6D" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="24" cy="36" r="4" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
        </svg>
      );
    case 'glow-flower':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 27v14" stroke="#3DC48E" strokeWidth="3.8" strokeLinecap="round" />
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="24" cy="14" rx="5.5" ry="7.5" fill="#FF8AC2" stroke={ZIV_INK} strokeWidth="2.2" transform={`rotate(${deg} 24 22)`} />
          ))}
          <circle cx="24" cy="22" r="5.5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" />
        </svg>
      );
    case 'dew-drop':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 8C16 19 12 24 12 30a12 12 0 0 0 24 0c0-6-4-11-12-22Z" fill="#63D2FF" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M18 28c0 3 2 5 4.5 5.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'sun-glasses':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="6" y="19" width="15" height="11" rx="5" fill="#2A3A6E" stroke={ZIV_INK} strokeWidth="3" />
          <rect x="27" y="19" width="15" height="11" rx="5" fill="#2A3A6E" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M21 24h6" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M9 22l4-1M30 22l4-1" stroke="#8CE0FF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'star-pillow':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="8" y="14" width="32" height="22" rx="10" fill="#D5B3FF" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M24 19l2 4.2 4.5.6-3.3 3 .8 4.4-4-2-4 2 .8-4.4-3.3-3 4.5-.6L24 19Z" fill="#FFF3B0" stroke={ZIV_INK} strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
  }
};

export const TreasureArt: React.FC<{ id: TreasureId }> = ({ id }) => {
  switch (id) {
    case 'mini-moon':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <path d="M28 8a13 13 0 1 0 8 22A10 10 0 0 1 28 8Z" fill="#FFE082" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
        </svg>
      );
    case 'glow-crystal':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <path d="M22 4l11 13-11 23L11 17 22 4Z" fill="#7BF0FF" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M22 4l4 13-4 23-4-23 4-13Z" fill="#D9FCFF" />
        </svg>
      );
    case 'light-ring':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <ellipse cx="22" cy="22" rx="16" ry="9" fill="none" stroke="#FFD147" strokeWidth="6" transform="rotate(-18 22 22)" />
          <ellipse cx="22" cy="22" rx="16" ry="9" fill="none" stroke={ZIV_INK} strokeWidth="2" transform="rotate(-18 22 22)" />
        </svg>
      );
    case 'zivi-flag':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <path d="M12 38V8" stroke={ZIV_INK} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M12 9h20l-4 7 4 7H12V9Z" fill="#FF7EB6" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="20" cy="16" r="3" fill="#FFF3B0" />
        </svg>
      );
    case 'star-seed':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <path d="M22 6l4 10 10.5 1-8 7 2.4 10.5L22 29l-8.9 5.5L15.5 24l-8-7L18 16l4-10Z" fill="#6CE3AE" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 'comet-gem':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <path d="M8 32c5-2 10-7 14-12" stroke="#FFD147" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          <path d="M14 36c5-2 9-6 12-10" stroke="#7BF0FF" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          <circle cx="29" cy="15" r="9" fill="#FF9AC7" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="26.5" cy="12.5" r="2.4" fill="#FFFDF6" />
        </svg>
      );
    case 'music-note':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <path d="M18 30V12l14-3v17" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="15" cy="31" r="5" fill="#C792FF" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="29" cy="27" r="5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
        </svg>
      );
    case 'planet-badge':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <circle cx="22" cy="22" r="14" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="22" cy="22" r="9.5" fill="#FF9F43" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M22 15l2 4.2 4.6.6-3.3 3.1.8 4.6L22 25.3l-4.1 2.2.8-4.6-3.3-3.1 4.6-.6 2-4.2Z" fill="#FFFDF6" />
        </svg>
      );
  }
};
