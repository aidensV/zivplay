/* ZivPlay — Ilustrasi bersama (Zivi si kelinci & ikon UI dasar)
 * Dipakai oleh Menu Utama, Pasar Ceria, dan Peternakan Zivi agar gaya visual konsisten.
 */
import React, { useId } from 'react';
import { motion } from 'motion/react';

export const ZIV_INK = '#4A2C1D';

export type ZiviMood = 'idle' | 'wave' | 'guide' | 'happy' | 'thinking' | 'celebrate';

export type UiIconName =
  | 'home'
  | 'menu'
  | 'replay'
  | 'sound-on'
  | 'sound-off'
  | 'play'
  | 'next'
  | 'again'
  | 'star'
  | 'check'
  | 'hand';

export const UiIcon: React.FC<{ name: UiIconName }> = ({ name }) => {
  switch (name) {
    case 'home':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M5.5 14.5L16 5.5l10.5 9" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8.5 13.5V25a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V13.5" fill="#FFF3D4" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M5.5 14.5L16 5.5l10.5 9H5.5Z" fill="#E45340" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="13" y="18.5" width="6" height="8.5" rx="2.2" fill="#8C5633" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
    case 'menu':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="5" y="5" width="9.5" height="9.5" rx="3" fill="#E45340" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="17.5" y="5" width="9.5" height="9.5" rx="3" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="5" y="17.5" width="9.5" height="9.5" rx="3" fill="#5CB85C" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="17.5" y="17.5" width="9.5" height="9.5" rx="3" fill="#45B49F" stroke={ZIV_INK} strokeWidth="2.2" />
        </svg>
      );
    case 'replay':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M9.5 11A8.5 8.5 0 1 1 8 18.5" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M6.5 6.8l2.5 5.4 5.5-2.1" fill="#F6B83B" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.5 13v6l4.6-3-4.6-3Z" fill="#E45340" stroke={ZIV_INK} strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'sound-on':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 12.5h4.5l6-5v17l-6-5H6a1.8 1.8 0 0 1-1.8-1.8v-3.4A1.8 1.8 0 0 1 6 12.5Z" fill="#F6B83B" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M21 11.8c1.9 2.2 1.9 6.2 0 8.4" stroke="#2D8B7B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M24.6 8.8c3.6 4.1 3.6 10.3 0 14.4" stroke="#2D8B7B" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'sound-off':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 12.5h4.5l6-5v17l-6-5H6a1.8 1.8 0 0 1-1.8-1.8v-3.4A1.8 1.8 0 0 1 6 12.5Z" fill="#D5C8B8" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M20.5 12.2l7 7.6M27.5 12.2l-7 7.6" stroke="#C94537" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'play':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M9.5 6.8c0-1.6 1.8-2.6 3.1-1.7l13.2 9.2c1.2.8 1.2 2.6 0 3.4l-13.2 9.2c-1.3.9-3.1-.1-3.1-1.7V6.8Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 'next':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M6 14h15M15.5 7.5L22 14l-6.5 6.5" stroke="#FFFDF6" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'again':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M24 16a8 8 0 1 1-2.6-5.9" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M20 5.5l4.4 5-6.2 1.2" fill="currentColor" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 2.8l3.1 6.3 6.9 1-5 4.9 1.2 6.9L14 18.6l-6.2 3.3 1.2-6.9-5-4.9 6.9-1L14 2.8Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="12" cy="11" r="1.6" fill="#FFF9DC" />
        </svg>
      );
    case 'check':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#2E9D7C" stroke="#FFFDF6" strokeWidth="2.2" />
          <path d="M7.5 12.2l3 3.1 6-6.2" stroke="#FFFDF6" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'hand':
      return (
        <svg viewBox="0 0 40 44" fill="none" aria-hidden="true">
          <path d="M17 6a3 3 0 0 1 6 0v14h2.5a3 3 0 0 1 3 3v.5h1.5a3 3 0 0 1 3 3v4.5C33 36.5 28.5 41 22 41h-3.5c-5.2 0-9-3.6-10.5-8.5l-2.6-8.3a2.9 2.9 0 0 1 5.1-2.5L13 25V6a3 3 0 0 1 4-2.8V6Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M20 2.5C24.5 2.5 28 6 28 10.5" stroke="#F6B83B" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
  }
};

/* ---------- MASKOT ORISINAL: ZIVI SI KELINCI (ANIMASI MOTION) ---------- */
export const ZiviArt: React.FC<{ mood: ZiviMood }> = ({ mood }) => {
  const safeId = useId().replace(/:/g, '');
  const furId = `zf-${safeId}`;
  const earId = `ze-${safeId}`;
  const scarfId = `zs-${safeId}`;
  const blushOpacity = mood === 'happy' || mood === 'celebrate' || mood === 'wave' ? 0.78 : 0.52;
  const pupilShift = mood === 'guide' ? 2.2 : mood === 'thinking' ? -1.5 : 0;

  const isCelebrating = mood === 'celebrate';
  const isThinking = mood === 'thinking';

  return (
    <motion.svg
      viewBox="0 0 210 215"
      role="img"
      aria-label="Zivi si kelinci"
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        overflow: 'visible',
        filter: 'drop-shadow(0 6px 10px rgba(74, 44, 29, 0.16))'
      }}
      animate={
        isCelebrating
          ? { y: [0, -11, 0], scale: [1, 1.045, 1], rotate: [0, 1.5, -1.5, 0] }
          : isThinking
            ? { y: [0, -2, 0], rotate: [0, -2, 0] }
            : mood === 'happy'
              ? { y: [0, -7, 0], scale: [1, 1.028, 1] }
              : { y: [0, -4, 0], scale: [1, 1.015, 1] }
      }
      transition={
        isCelebrating
          ? { duration: 0.72, repeat: Infinity, repeatType: 'loop', ease: 'easeInOut' }
          : mood === 'happy'
            ? { duration: 0.9, repeat: 1, ease: 'easeInOut' }
            : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
      }
    >
      <defs>
        <radialGradient id={furId} cx="42%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="68%" stopColor="#FFF1DC" />
          <stop offset="100%" stopColor="#EBD3B4" />
        </radialGradient>
        <linearGradient id={earId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFB8BA" />
          <stop offset="100%" stopColor="#F18D98" />
        </linearGradient>
        <linearGradient id={scarfId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#45B49F" />
          <stop offset="100%" stopColor="#227E70" />
        </linearGradient>
      </defs>

      {/* telinga kiri */}
      <motion.g
        style={{ transformOrigin: '94px 72px' }}
        animate={{ rotate: isCelebrating ? [0, -9, 3, 0] : [0, 0, -6, 2, 0] }}
        transition={
          isCelebrating
            ? { duration: 0.85, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 5.2, repeat: Infinity, ease: 'easeInOut', times: [0, 0.82, 0.9, 0.95, 1] }
        }
      >
        <path d="M84 74c-14-31-24-61-9-66 16-5 29 28 31 61" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.6" strokeLinejoin="round" />
        <path d="M84 64c-9-22-14-44-6-47 8-3 17 20 18 44" fill={`url(#${earId})`} />
      </motion.g>

      {/* telinga kanan */}
      <motion.g
        style={{ transformOrigin: '128px 70px' }}
        animate={{ rotate: isCelebrating ? [0, 9, -3, 0] : [0, 0, 6, -2, 0] }}
        transition={
          isCelebrating
            ? { duration: 0.85, repeat: Infinity, ease: 'easeInOut', delay: 0.1 }
            : { duration: 6.1, repeat: Infinity, ease: 'easeInOut', times: [0, 0.78, 0.86, 0.92, 1] }
        }
      >
        <path d="M122 72c10-32 23-62 39-55 15 7 3 39-14 66" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.6" strokeLinejoin="round" />
        <path d="M126 63c8-22 18-42 26-38 8 4 0 26-11 45" fill={`url(#${earId})`} />
      </motion.g>

      {/* badan & celemek */}
      <path d="M62 204c0-31 18-56 42-56s42 25 42 56Z" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.6" strokeLinejoin="round" />
      <path d="M77 166h54l8 38H69l8-38Z" fill="#FFF7E4" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M83 182h42v14a8 8 0 0 1-8 8H91a8 8 0 0 1-8-8v-14Z" fill="#E45340" opacity="0.16" stroke={ZIV_INK} strokeWidth="2" />
      <path d="M97 191l7-4 7 4-7 6-7-6Z" fill="#E45340" opacity="0.8" />

      {/* syal toska */}
      <path d="M70 144c16 14 52 14 68 0 5 6 5 15-2 20-16 11-48 11-64 0-7-5-7-14-2-20Z" fill={`url(#${scarfId})`} stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M111 161l16 10-7 13-17-12 8-11Z" fill="#329987" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
      <circle cx="105" cy="161" r="8" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.6" />

      {/* kepala */}
      <path d="M104 60c29 0 50 18 52 44 2 28-18 48-52 48s-54-20-52-48c2-26 23-44 52-44Z" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.8" strokeLinejoin="round" />
      <path d="M96 62c3-7 9-8 12-1 4-5 10-3 10 3" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M77 88c4-4 10-4 14-1" stroke="#9B6E52" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M117 87c4-3 10-3 14 1" stroke="#9B6E52" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.7" />

      {/* mata */}
      {isCelebrating ? (
        <>
          <path d="M77 104c4-7 12-7 16 0" stroke={ZIV_INK} strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <path d="M115 104c4-7 12-7 16 0" stroke={ZIV_INK} strokeWidth="4.2" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <motion.g
          style={{ transformOrigin: '104px 103px' }}
          animate={{ scaleY: [1, 1, 0.12, 1] }}
          transition={{ duration: 4.6, repeat: Infinity, times: [0, 0.92, 0.96, 1] }}
        >
          <ellipse cx="85" cy="103" rx="7.2" ry="8.5" fill={ZIV_INK} />
          <circle cx={82.5 + pupilShift} cy="99.5" r="3" fill="#FFFFFF" />
          <circle cx={87.8 + pupilShift} cy="106.5" r="1.4" fill="#FFFFFF" opacity="0.9" />
          <ellipse cx="123" cy="103" rx="7.2" ry="8.5" fill={ZIV_INK} />
          <circle cx={120.5 + pupilShift} cy="99.5" r="3" fill="#FFFFFF" />
          <circle cx={125.8 + pupilShift} cy="106.5" r="1.4" fill="#FFFFFF" opacity="0.9" />
        </motion.g>
      )}

      {/* pipi & hidung */}
      <ellipse cx="70" cy="117" rx="10.5" ry="6.8" fill="#FF9AA2" opacity={blushOpacity} />
      <ellipse cx="138" cy="117" rx="10.5" ry="6.8" fill="#FF9AA2" opacity={blushOpacity} />
      <path d="M97.5 113.5c0-3.5 13-3.5 13 0 0 3.5-4.5 7.5-6.5 7.5s-6.5-4-6.5-7.5Z" fill="#F28593" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="101.5" cy="112.5" r="1.6" fill="#FFD6DC" />

      {/* mulut sesuai suasana */}
      {mood === 'happy' || mood === 'celebrate' || mood === 'wave' ? (
        <>
          <path d="M91 124c3 5 9 6 13 1" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M104 125c4 5 10 4 13-1" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M95 127c3 11 15 11 18 0-5 2-13 2-18 0Z" fill="#E6666E" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M99 132c3 3 7 3 10 0" stroke="#F8A3A9" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      ) : mood === 'thinking' ? (
        <ellipse cx="104" cy="129" rx="5.2" ry="4.4" fill="#E87880" stroke={ZIV_INK} strokeWidth="2.4" />
      ) : mood === 'guide' ? (
        <>
          <path d="M91 124c4 5 10 5 13 0" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M104 124c3 5 9 5 13 0" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse cx="104" cy="129.5" rx="5.2" ry="4" fill="#E87279" stroke={ZIV_INK} strokeWidth="2" />
        </>
      ) : (
        <>
          <path d="M91 124c4 5 10 5 13 0" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M104 124c3 5 9 5 13 0" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      )}

      {/* lengan */}
      {mood === 'wave' ? (
        <>
          <motion.g
            style={{ transformOrigin: '138px 158px' }}
            animate={{ rotate: [-8, 12, -8] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M142 162c15-10 26-26 22-41-2-7-11-9-16-2-6 9-12 20-20 27" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="155" cy="123" r="3.4" fill="#F8AEAE" />
          </motion.g>
          <ellipse cx="70" cy="176" rx="15" ry="11" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.2" transform="rotate(-10 70 176)" />
        </>
      ) : mood === 'celebrate' ? (
        <>
          <motion.g
            style={{ transformOrigin: '76px 154px' }}
            animate={{ rotate: [-8, 10, -8] }}
            transition={{ duration: 0.72, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M68 158c-14-12-23-28-17-42 3-7 12-7 16 1 5 9 11 19 19 25" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="57" cy="121" r="3.2" fill="#F8AEAE" />
          </motion.g>
          <motion.g
            style={{ transformOrigin: '132px 154px' }}
            animate={{ rotate: [8, -10, 8] }}
            transition={{ duration: 0.72, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M140 158c14-12 23-28 17-42-3-7 12-7 16 1 5 9 11 19 19 25" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="151" cy="121" r="3.2" fill="#F8AEAE" />
          </motion.g>
        </>
      ) : mood === 'guide' ? (
        <>
          <ellipse cx="72" cy="178" rx="14" ry="10.5" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.2" />
          <path d="M138 164c14 2 27 8 34 2 5-4 4-13-4-15-9-2-20 0-28 2" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <ellipse cx="74" cy="179" rx="14.5" ry="10.5" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.2" transform="rotate(-12 74 179)" />
          <ellipse cx="134" cy="179" rx="14.5" ry="10.5" fill={`url(#${furId})`} stroke={ZIV_INK} strokeWidth="3.2" transform="rotate(12 134 179)" />
        </>
      )}
    </motion.svg>
  );
};
