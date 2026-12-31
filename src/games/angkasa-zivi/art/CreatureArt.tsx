/* ZivPlay — Angkasa Zivi: ilustrasi SVG 12 makhluk luar angkasa lucu */
import React from 'react';
import { motion } from 'motion/react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { PlanetDef } from '../logic/types';

interface CreatureArtProps {
  planet: PlanetDef;
  happy?: boolean;
}

export const CreatureArt: React.FC<CreatureArtProps> = ({ planet, happy = false }) => {
  const c = planet.creatureColor;
  const b = planet.creatureBelly;

  return (
    <motion.svg
      viewBox="0 0 110 110"
      style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}
      animate={happy ? { y: [0, -8, 0], scale: [1, 1.08, 1] } : { y: [0, -3, 0] }}
      transition={{ duration: happy ? 0.65 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
      aria-label={planet.creatureName}
    >
      {/* Detail khas di belakang/atas berdasarkan jenis */}
      {(planet.creatureKind === 'bunny-moon' || planet.creatureKind === 'star-frog') && (
        <>
          <ellipse cx="38" cy="24" rx="9" ry="18" fill={c} stroke={ZIV_INK} strokeWidth="3.2" transform="rotate(-12 38 24)" />
          <ellipse cx="72" cy="24" rx="9" ry="18" fill={c} stroke={ZIV_INK} strokeWidth="3.2" transform="rotate(12 72 24)" />
          <ellipse cx="38" cy="24" rx="4.5" ry="11" fill="#FFB3C6" transform="rotate(-12 38 24)" />
          <ellipse cx="72" cy="24" rx="4.5" ry="11" fill="#FFB3C6" transform="rotate(12 72 24)" />
        </>
      )}

      {(planet.creatureKind === 'citrus-orb' ||
        planet.creatureKind === 'berry-puff' ||
        planet.creatureKind === 'ring-worm' ||
        planet.creatureKind === 'note-snail') && (
        <>
          <path d="M41 29L33 14M69 29L77 14" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="12" r="5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="78" cy="12" r="5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
        </>
      )}

      {(planet.creatureKind === 'rainbow-bird' ||
        planet.creatureKind === 'cosmic-bee' ||
        planet.creatureKind === 'galaxy-fairy') && (
        <>
          <ellipse cx="22" cy="54" rx="15" ry="10" fill={b} stroke={ZIV_INK} strokeWidth="3" transform="rotate(-22 22 54)" />
          <ellipse cx="88" cy="54" rx="15" ry="10" fill={b} stroke={ZIV_INK} strokeWidth="3" transform="rotate(22 88 54)" />
        </>
      )}

      {planet.creatureKind === 'dream-octo' && (
        <>
          <path d="M32 76c-4 12 2 18 8 16M46 80c-1 13 6 17 10 14M64 80c1 13 8 17 10 14M78 76c4 12-2 18-8 16" stroke={ZIV_INK} strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M32 76c-4 12 2 18 8 16M46 80c-1 13 6 17 10 14M64 80c1 13 8 17 10 14M78 76c4 12-2 18-8 16" stroke={c} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      )}

      {planet.creatureKind === 'blue-whale' && (
        <path d="M55 28c0-9-9-13-13-8M55 28c0-9 9-13 13-8" stroke="#CCF1FF" strokeWidth="4" strokeLinecap="round" fill="none" />
      )}

      {planet.creatureKind === 'gem-sprite' && (
        <path d="M55 12l12 16H43L55 12Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
      )}

      {/* Badan utama */}
      <ellipse cx="55" cy="58" rx="31" ry="29" fill={c} stroke={ZIV_INK} strokeWidth="3.6" />

      {/* Perut lembut / motif */}
      {planet.creatureKind === 'cosmic-bee' ? (
        <>
          <path d="M27 58h56" stroke={b} strokeWidth="6" strokeLinecap="round" opacity="0.85" />
          <path d="M32 72h46" stroke={b} strokeWidth="5.5" strokeLinecap="round" opacity="0.85" />
        </>
      ) : (
        <ellipse cx="55" cy="69" rx="18" ry="13" fill={b} opacity="0.88" />
      )}

      {/* Mata */}
      {happy ? (
        <>
          <path d="M39 51c3-5 8-5 11 0" stroke={ZIV_INK} strokeWidth="3.8" strokeLinecap="round" fill="none" />
          <path d="M60 51c3-5 8-5 11 0" stroke={ZIV_INK} strokeWidth="3.8" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="44" cy="52" r="5" fill={ZIV_INK} />
          <circle cx="42.5" cy="50" r="1.8" fill="#FFFFFF" />
          <circle cx="66" cy="52" r="5" fill={ZIV_INK} />
          <circle cx="64.5" cy="50" r="1.8" fill="#FFFFFF" />
        </>
      )}

      {/* Pipi & mulut */}
      <ellipse cx="36" cy="61" rx="6" ry="3.8" fill="#FF8FA3" opacity="0.65" />
      <ellipse cx="74" cy="61" rx="6" ry="3.8" fill="#FF8FA3" opacity="0.65" />
      {happy ? (
        <path d="M48 61c3 8 11 8 14 0Z" fill="#E85A6B" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
      ) : (
        <path d="M49 62c3 4 9 4 12 0" stroke={ZIV_INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
      )}

      {/* Kaki kecil */}
      <ellipse cx="42" cy="87" rx="8" ry="5" fill={c} stroke={ZIV_INK} strokeWidth="2.8" />
      <ellipse cx="68" cy="87" rx="8" ry="5" fill={c} stroke={ZIV_INK} strokeWidth="2.8" />
    </motion.svg>
  );
};
