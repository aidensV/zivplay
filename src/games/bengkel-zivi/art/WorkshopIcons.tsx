/* ZivPlay — Bengkel Zivi: ikon SVG lokal bulat ramah anak prabaca */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { PartKind, StickerId, TuneActionKind, WashToolId, WheelStyleId } from '../logic/types';
import { WHEEL_STYLES } from '../logic/workshopData';

export type WorkshopIconName =
  | 'wrench'
  | 'wheel'
  | 'sponge'
  | 'soap'
  | 'hose'
  | 'brush'
  | 'flag'
  | 'garage'
  | 'help'
  | 'undo'
  | 'sparkle'
  | 'horn'
  | 'lights'
  | 'air'
  | 'fuel'
  | 'shine'
  | 'roll'
  | 'list'
  | 'sun'
  | 'moon';

export const WorkshopIcon: React.FC<{ name: WorkshopIconName }> = ({ name }) => {
  switch (name) {
    case 'wrench':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M23.5 6.5a6.5 6.5 0 0 0-7.7 8.2L7.3 23.2a3.3 3.3 0 0 0 4.7 4.7l8.5-8.5a6.5 6.5 0 0 0 8.2-7.7l-4 4-3.8-1-1-3.8 3.6-4.4Z"
            fill="#C7D6E6"
            stroke={ZIV_INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="10.2" cy="25.2" r="1.4" fill="#FF9852" />
        </svg>
      );
    case 'wheel':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="13" fill="#373E47" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="18" cy="18" r="7.5" fill="#E6EEF5" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="18" cy="18" r="2.8" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.6" />
          <circle cx="18" cy="13.2" r="1.1" fill={ZIV_INK} />
          <circle cx="18" cy="22.8" r="1.1" fill={ZIV_INK} />
          <circle cx="13.2" cy="18" r="1.1" fill={ZIV_INK} />
          <circle cx="22.8" cy="18" r="1.1" fill={ZIV_INK} />
        </svg>
      );
    case 'sponge':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="24" height="17" rx="6" fill="#FFE066" stroke={ZIV_INK} strokeWidth="2.4" />
          <rect x="6" y="21" width="24" height="6" rx="3" fill="#63C7E8" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="12" cy="15" r="1.8" fill="#E0A51A" />
          <circle cx="19" cy="16.5" r="1.5" fill="#E0A51A" />
          <circle cx="24" cy="14" r="1.9" fill="#E0A51A" />
          <circle cx="29" cy="7" r="3" fill="#D4F5FF" stroke="#3CA4C7" strokeWidth="1.4" />
          <circle cx="9" cy="7" r="2.1" fill="#D4F5FF" stroke="#3CA4C7" strokeWidth="1.2" />
        </svg>
      );
    case 'soap':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="14" cy="21" r="8.5" fill="#C9F1FF" stroke="#2D8FA8" strokeWidth="2.2" />
          <circle cx="23.5" cy="14.5" r="6" fill="#E6FAFF" stroke="#2D8FA8" strokeWidth="2" />
          <circle cx="25" cy="25" r="4.2" fill="#FFF0FA" stroke="#C7679C" strokeWidth="1.8" />
          <path d="M10.5 18a4 4 0 0 1 4-3" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'hose':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M7 25c5 0 7-4 10-7l5-5" stroke="#2FA7C7" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M7 25c5 0 7-4 10-7l5-5" stroke={ZIV_INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.25" />
          <path d="M21 9l6 6-3 3-6-6 3-3Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M28 9l4-2M29 14l4 1M26 5l2-3" stroke="#53C7F0" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'brush':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M9 28c0-5 3-8 7-8 3 0 5 2 5 5 0 4-3 6-12 3Z" fill="#F26B9E" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M18 19l9-11c1.2-1.4 3.4-.6 2.8 1.2L22 21l-4-2Z" fill="#E8A96B" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="9" cy="11" r="2.2" fill="#4BA4F2" />
          <circle cx="15" cy="7" r="2" fill="#FFD147" />
        </svg>
      );
    case 'flag':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M9 6v24" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M10 7h18l-4 7 4 7H10V7Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="11" y="8" width="5" height="6" fill={ZIV_INK} />
          <rect x="21" y="8" width="4" height="6" fill={ZIV_INK} />
          <rect x="16" y="14" width="5" height="6" fill={ZIV_INK} />
        </svg>
      );
    case 'garage':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M4 15L18 6l14 9v15H4V15Z" fill="#FFF1D4" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M3 15.5L18 5.5l15 10" stroke="#EF5B4B" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="9" y="17" width="18" height="13" rx="2" fill="#5BB5D9" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M10 21h16M10 25h16" stroke="#FFFDF6" strokeWidth="2" strokeLinecap="round" />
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
    case 'sparkle':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 5l3 9.5L30.5 18 21 21.5 18 31l-3-9.5L5.5 18 15 14.5 18 5Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.1" strokeLinejoin="round" />
        </svg>
      );
    case 'horn':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="12" cy="21" r="6" fill="#EF5B4B" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M17 18l9-7v15l-9-5v-3Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M29 14c1.6 2 1.6 5.5 0 7.5" stroke="#2EB39C" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'lights':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="14" cy="18" r="7.5" fill="#FFF08A" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M23 13l7-3M24 18h8M23 23l7 3" stroke="#F6B83B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'air':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="13" y="9" width="10" height="19" rx="3" fill="#4BA4F2" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M10 9h16M18 5v4M9 28h18" stroke={ZIV_INK} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M23 22c4 0 6-2 6-5" stroke="#2EB39C" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'fuel':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="8" y="8" width="15" height="21" rx="3.5" fill="#69C96E" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="11" y="12" width="9" height="6" rx="1.5" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="1.6" />
          <path d="M23 13h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M16 20l-2 4h3l-1 3" stroke="#FFD147" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'shine':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 6l2.8 8.2L29 17l-8.2 2.8L18 28l-2.8-8.2L7 17l8.2-2.8L18 6Z" fill="#A6ECFF" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="28" cy="8" r="3" fill="#FFD147" />
        </svg>
      );
    case 'roll':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M6 21h22l-4-6-18 6Z" fill="#EF5B4B" stroke={ZIV_INK} strokeWidth="2.1" strokeLinejoin="round" />
          <circle cx="11" cy="24" r="4" fill="#373E47" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="23" cy="24" r="4" fill="#373E47" stroke={ZIV_INK} strokeWidth="1.8" />
          <path d="M5 12h7M3 16h5" stroke="#4BA4F2" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'list':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="6" y="7" width="10" height="9" rx="2.5" fill="#EF5B4B" stroke={ZIV_INK} strokeWidth="2" />
          <rect x="20" y="7" width="10" height="9" rx="2.5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" />
          <rect x="6" y="20" width="10" height="9" rx="2.5" fill="#4BA4F2" stroke={ZIV_INK} strokeWidth="2" />
          <rect x="20" y="20" width="10" height="9" rx="2.5" fill="#69C96E" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="7.5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M18 5v4M18 27v4M5 18h4M27 18h4M9 9l3 3M24 24l3 3M27 9l-3 3M12 24l-3 3" stroke="#F6A623" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M23 26A10 10 0 1 1 17 7a8 8 0 0 0 6 19Z" fill="#FFE88A" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="25" cy="11" r="1.8" fill="#FFFDF6" />
        </svg>
      );
  }
};

export const StickerArt: React.FC<{ id: StickerId }> = ({ id }) => {
  switch (id) {
    case 'star':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 4l4 8.5 9.2 1.2-6.8 6.4 1.8 9.2L18 24.8l-8.2 4.5 1.8-9.2-6.8-6.4L14 12.5 18 4Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 30s-11-6.8-11-15a6.5 6.5 0 0 1 11-4.5A6.5 6.5 0 0 1 29 15c0 8.2-11 15-11 15Z" fill="#F25F7B" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'lightning':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M20 4L8 20h8l-2 12 14-17h-8l0-11Z" fill="#FFE047" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="10" r="5" fill="#FF92B4" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="25.5" cy="15.5" r="5" fill="#FF92B4" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="23" cy="24.5" r="5" fill="#FF92B4" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="13" cy="24.5" r="5" fill="#FF92B4" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="10.5" cy="15.5" r="5" fill="#FF92B4" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="18" cy="18" r="4.6" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.8" />
        </svg>
      );
    case 'rainbow':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M5 25a13 13 0 0 1 26 0" stroke="#EF5B4B" strokeWidth="4" strokeLinecap="round" />
          <path d="M9 25a9 9 0 0 1 18 0" stroke="#FFD147" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M13 25a5 5 0 0 1 10 0" stroke="#4BA4F2" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'stripe':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M5 24l18-16M9 28l18-16M15 30l16-14" stroke="#FFFDF6" strokeWidth="4" strokeLinecap="round" />
          <path d="M5 24l18-16M9 28l18-16M15 30l16-14" stroke={ZIV_INK} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'smile':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="12" fill="#FFE666" stroke={ZIV_INK} strokeWidth="2.2" />
          <circle cx="13.5" cy="15.5" r="1.9" fill={ZIV_INK} />
          <circle cx="22.5" cy="15.5" r="1.9" fill={ZIV_INK} />
          <path d="M12.5 21.5c2 3.2 9 3.2 11 0" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'paw':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="22" r="6" fill="#B5754A" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="10.5" cy="14" r="3.2" fill="#B5754A" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="15.5" cy="10" r="3.2" fill="#B5754A" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="21" cy="10" r="3.2" fill="#B5754A" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="25.8" cy="14.5" r="3.2" fill="#B5754A" stroke={ZIV_INK} strokeWidth="1.8" />
        </svg>
      );
    case 'sparkle':
      return <WorkshopIcon name="sparkle" />;
    case 'leaf':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M8 27C8 14 18 7 29 7c0 12-7 21-21 20Z" fill="#69C96E" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M9 26c5-5 10-9 17-14" stroke="#2D7833" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};

export const PartArt: React.FC<{ part: PartKind; colorHex?: string }> = ({
  part,
  colorHex = '#EF5B4B'
}) => {
  switch (part) {
    case 'body':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <path d="M5 24c0-5 4-9 9-9h20c5 0 9 4 9 9v4H5v-4Z" fill={colorHex} stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="8" y="18" width="32" height="4" rx="2" fill="#FFFDF6" opacity="0.35" />
        </svg>
      );
    case 'cabin':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <path d="M10 26l4-16h18l6 16H10Z" fill={colorHex} stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="16" y="13" width="14" height="8" rx="2" fill="#A6E6FF" stroke={ZIV_INK} strokeWidth="1.8" />
        </svg>
      );
    case 'window':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <rect x="7" y="8" width="34" height="20" rx="5" fill="#9EE5FF" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M13 24l9-12M22 24l6-8" stroke="#FFFDF6" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    case 'hood':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <path d="M6 25c2-9 9-14 22-14h10l4 14H6Z" fill={colorHex} stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 'bumper':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <rect x="5" y="14" width="38" height="10" rx="5" fill="#DCE5EE" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="13" cy="19" r="2" fill="#7D8E9E" />
          <circle cx="35" cy="19" r="2" fill="#7D8E9E" />
        </svg>
      );
    case 'headlight':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <circle cx="20" cy="18" r="10" fill="#FFE866" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M32 13l9-4M33 18h10M32 23l9 4" stroke="#FFB830" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'roof-gear':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <rect x="7" y="12" width="34" height="8" rx="4" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="13" y="20" width="5" height="8" rx="2" fill="#8C9CAD" stroke={ZIV_INK} strokeWidth="1.8" />
          <rect x="30" y="20" width="5" height="8" rx="2" fill="#8C9CAD" stroke={ZIV_INK} strokeWidth="1.8" />
        </svg>
      );
    case 'exhaust':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <path d="M12 24h20a4 4 0 0 0 4-4v-6" stroke="#8C9CAD" strokeWidth="6" strokeLinecap="round" />
          <path d="M12 24h20a4 4 0 0 0 4-4v-6" stroke={ZIV_INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.3" />
          <circle cx="38" cy="8" r="3.5" fill="#E8EEF2" />
        </svg>
      );
    case 'rear-box':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="36" height="17" rx="4" fill={colorHex} stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M15 11v15M24 11v15M33 11v15" stroke={ZIV_INK} strokeWidth="1.8" opacity="0.3" />
        </svg>
      );
    case 'door':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <rect x="12" y="5" width="24" height="26" rx="5" fill={colorHex} stroke={ZIV_INK} strokeWidth="2.4" />
          <rect x="16" y="9" width="16" height="9" rx="2.5" fill="#A6E6FF" stroke={ZIV_INK} strokeWidth="1.6" />
          <rect x="28" y="21" width="5" height="3" rx="1.5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.2" />
        </svg>
      );
    case 'wing':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <path d="M8 14h32l-4-6H12l-4 6Z" fill={colorHex} stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="17" y="14" width="4" height="13" fill="#6E7C8A" stroke={ZIV_INK} strokeWidth="1.8" />
          <rect x="27" y="14" width="4" height="13" fill="#6E7C8A" stroke={ZIV_INK} strokeWidth="1.8" />
        </svg>
      );
    case 'beacon':
      return (
        <svg viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <rect x="15" y="11" width="18" height="15" rx="6" fill="#EF5B4B" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="11" y="24" width="26" height="5" rx="2.5" fill="#B5C1CE" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
  }
};

export const WheelPreviewIcon: React.FC<{ styleId: WheelStyleId }> = ({ styleId }) => {
  const s = WHEEL_STYLES[styleId];
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="14" fill={s.ring} stroke={ZIV_INK} strokeWidth="2.2" />
      <circle cx="18" cy="18" r="8.5" fill={s.rim} stroke={ZIV_INK} strokeWidth="1.8" />
      <circle cx="18" cy="18" r="3.4" fill={s.hub} stroke={ZIV_INK} strokeWidth="1.4" />
    </svg>
  );
};

export const WashToolIcon: React.FC<{ tool: WashToolId }> = ({ tool }) => (
  <WorkshopIcon name={tool} />
);

export const TuneActionIcon: React.FC<{ kind: TuneActionKind }> = ({ kind }) => (
  <WorkshopIcon name={kind} />
);
