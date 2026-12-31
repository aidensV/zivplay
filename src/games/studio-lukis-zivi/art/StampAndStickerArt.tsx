/* ZivPlay — Studio Lukis Zivi: 12 cap pola & 16 stiker karakter SVG */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { StampId, StickerId } from '../logic/types';

export const StampArt: React.FC<{ id: StampId; color: string }> = ({ id, color }) => {
  switch (id) {
    case 'star':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 4l4.5 9.6L35 15l-7.6 7.2 1.9 10.4L20 27.6l-9.3 5 1.9-10.4L5 15l10.5-1.4L20 4Z" fill={color} stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 34C10 27 5 21 5 14a8 8 0 0 1 15-3.8A8 8 0 0 1 35 14c0 7-5 13-15 20Z" fill={color} stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="20" cy="11" rx="5" ry="7" fill={color} stroke={ZIV_INK} strokeWidth="1.6" transform={`rotate(${deg} 20 20)`} />
          ))}
          <circle cx="20" cy="20" r="5" fill="#FFF4B8" stroke={ZIV_INK} strokeWidth="1.6" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M9 28a7 7 0 0 1 2-13.7A9 9 0 0 1 28 14a6.5 6.5 0 0 1 3 14H9Z" fill={color} stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M10 31C10 14 22 7 32 8c1 10-6 22-22 23Z" fill={color} stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M10 31L25 16" stroke={ZIV_INK} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <ellipse cx="12" cy="15" rx="7" ry="6" fill={color} stroke={ZIV_INK} strokeWidth="1.8" />
          <ellipse cx="28" cy="15" rx="7" ry="6" fill={color} stroke={ZIV_INK} strokeWidth="1.8" />
          <ellipse cx="14" cy="25" rx="5.5" ry="5" fill={color} stroke={ZIV_INK} strokeWidth="1.8" />
          <ellipse cx="26" cy="25" rx="5.5" ry="5" fill={color} stroke={ZIV_INK} strokeWidth="1.8" />
          <ellipse cx="20" cy="20" rx="2.8" ry="9" fill={ZIV_INK} />
        </svg>
      );
    case 'paw':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <ellipse cx="20" cy="25" rx="8" ry="7" fill={color} stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="11" cy="15" r="3.4" fill={color} stroke={ZIV_INK} strokeWidth="1.6" />
          <circle cx="17" cy="11" r="3.4" fill={color} stroke={ZIV_INK} strokeWidth="1.6" />
          <circle cx="24" cy="11" r="3.4" fill={color} stroke={ZIV_INK} strokeWidth="1.6" />
          <circle cx="30" cy="15" r="3.4" fill={color} stroke={ZIV_INK} strokeWidth="1.6" />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M25 7a13 13 0 1 0 8 23 10.5 10.5 0 0 1-8-23Z" fill={color} stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="9" fill={color} stroke={ZIV_INK} strokeWidth="2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line key={deg} x1="20" y1="4" x2="20" y2="8.5" stroke={color} strokeWidth="3.2" strokeLinecap="round" transform={`rotate(${deg} 20 20)`} />
          ))}
        </svg>
      );
    case 'berry':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="15" cy="24" r="7" fill={color} stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="25" cy="24" r="7" fill={color} stroke={ZIV_INK} strokeWidth="1.8" />
          <path d="M20 17c-2-5-6-6-6-6s3-2 6 3c3-5 6-3 6-3s-4 1-6 6Z" fill="#63D471" stroke={ZIV_INK} strokeWidth="1.6" />
        </svg>
      );
    case 'bubble':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="12" fill={`${color}66`} stroke={color} strokeWidth="2.8" />
          <path d="M14 16c1.5-3 4-4.5 7-4" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'note':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M16 28V11l13-3v17" stroke={ZIV_INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="13" cy="29" r="4.5" fill={color} stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="26" cy="26" r="4.5" fill={color} stroke={ZIV_INK} strokeWidth="1.8" />
        </svg>
      );
  }
};

export const StickerArt: React.FC<{ id: StickerId }> = ({ id }) => {
  switch (id) {
    case 'zivi':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="18" cy="14" rx="5" ry="11" fill="#FFF4DF" stroke={ZIV_INK} strokeWidth="2.4" transform="rotate(-10 18 14)" />
          <ellipse cx="30" cy="14" rx="5" ry="11" fill="#FFF4DF" stroke={ZIV_INK} strokeWidth="2.4" transform="rotate(10 30 14)" />
          <circle cx="24" cy="28" r="14" fill="#FFF4DF" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="19" cy="26" r="2.2" fill={ZIV_INK} />
          <circle cx="29" cy="26" r="2.2" fill={ZIV_INK} />
          <circle cx="24" cy="30" r="2.2" fill="#FF8FA3" />
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M12 20L15 8l8 9zM36 20L33 8l-8 9z" fill="#FFB366" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="24" cy="27" r="14" fill="#FFB366" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="19" cy="25" r="2.2" fill={ZIV_INK} />
          <circle cx="29" cy="25" r="2.2" fill={ZIV_INK} />
          <path d="M21 31c1.8 2 4.2 2 6 0" stroke={ZIV_INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'bee':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="18" cy="14" rx="7" ry="5" fill="#E6F9FF" stroke={ZIV_INK} strokeWidth="2" />
          <ellipse cx="30" cy="14" rx="7" ry="5" fill="#E6F9FF" stroke={ZIV_INK} strokeWidth="2" />
          <ellipse cx="24" cy="27" rx="14" ry="11" fill="#FFD447" stroke={ZIV_INK} strokeWidth="2.6" />
          <path d="M18 17v20M26 16v22" stroke={ZIV_INK} strokeWidth="3.2" />
        </svg>
      );
    case 'bird':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="24" cy="26" rx="13" ry="11" fill="#4AA8FF" stroke={ZIV_INK} strokeWidth="2.6" />
          <path d="M36 24l8 3-8 3z" fill="#FF9838" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="28" cy="23" r="2.2" fill={ZIV_INK} />
          <path d="M16 26c-4 2-6 5-3 7" stroke="#E6F9FF" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'rainbow':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M6 34A18 18 0 0 1 42 34" fill="none" stroke="#F25C54" strokeWidth="5" />
          <path d="M11 34A13 13 0 0 1 37 34" fill="none" stroke="#FFD447" strokeWidth="5" />
          <path d="M16 34A8 8 0 0 1 32 34" fill="none" stroke="#4AA8FF" strokeWidth="5" />
        </svg>
      );
    case 'cake':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="10" y="22" width="28" height="18" rx="5" fill="#FF9AC7" stroke={ZIV_INK} strokeWidth="2.6" />
          <path d="M10 25q4 5 9 0t9 0 10 0v-3H10z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2" />
          <rect x="22" y="12" width="4" height="10" fill="#4AA8FF" stroke={ZIV_INK} strokeWidth="1.6" />
          <circle cx="24" cy="9" r="3.4" fill="#FFD447" />
        </svg>
      );
    case 'car':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="6" y="22" width="36" height="13" rx="5" fill="#F25C54" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M14 22l4-10h12l4 10z" fill="#9EEAF9" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="15" cy="36" r="5" fill="#4A2C1D" />
          <circle cx="33" cy="36" r="5" fill="#4A2C1D" />
        </svg>
      );
    case 'boat':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M7 29h34l-5 10H12z" fill="#A46D48" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M23 28V9l14 19z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'tree':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="20" y="28" width="8" height="14" rx="2" fill="#A46D48" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="24" cy="20" r="14" fill="#63D471" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="19" cy="17" r="3" fill="#F25C54" />
          <circle cx="29" cy="22" r="3" fill="#F25C54" />
        </svg>
      );
    case 'balloon':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 31v12" stroke={ZIV_INK} strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="24" cy="19" rx="12" ry="13" fill="#FF82C4" stroke={ZIV_INK} strokeWidth="2.6" />
          <ellipse cx="20" cy="14" rx="3" ry="5" fill="#FFFFFF" opacity="0.55" />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M7 34l4-19 8 9 5-12 5 12 8-9 4 19H7z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="24" cy="27" r="3.4" fill="#F25C54" />
        </svg>
      );
    case 'rocket':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 6c8 7 10 17 10 26H14c0-9 2-19 10-26z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 6c5 4 7 9 8 13H16c1-4 3-9 8-13z" fill="#F25C54" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="24" cy="23" r="4.5" fill="#4AA8FF" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M20 33l4 9 4-9z" fill="#FFD147" />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M13 24l-8-7 2 7-2 7z" fill="#FF9838" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="26" cy="24" rx="14" ry="10" fill="#FF9838" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="32" cy="22" r="2.2" fill={ZIV_INK} />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <ellipse cx="15" cy="18" rx="9" ry="7" fill="#FF82C4" stroke={ZIV_INK} strokeWidth="2.2" />
          <ellipse cx="33" cy="18" rx="9" ry="7" fill="#FF82C4" stroke={ZIV_INK} strokeWidth="2.2" />
          <ellipse cx="17" cy="30" rx="7" ry="6" fill="#FFD447" stroke={ZIV_INK} strokeWidth="2.2" />
          <ellipse cx="31" cy="30" rx="7" ry="6" fill="#FFD447" stroke={ZIV_INK} strokeWidth="2.2" />
          <ellipse cx="24" cy="24" rx="3.4" ry="11" fill={ZIV_INK} />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="24" cy="13" rx="6" ry="8" fill="#FF82C4" stroke={ZIV_INK} strokeWidth="2" transform={`rotate(${deg} 24 24)`} />
          ))}
          <circle cx="24" cy="24" r="6" fill="#FFD447" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 5l5.4 11.4L42 18l-9 8.6 2.2 12.6L24 33.2 12.8 39.2 15 26.6 6 18l12.6-1.6L24 5z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
  }
};
