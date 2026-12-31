/* ZivPlay — Angkasa Zivi: ilustrasi SVG 12 planet unik + harta orbit */
import React, { useId } from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { PlacedTreasure, PlanetDef } from '../logic/types';
import { TreasureArt } from './SpaceIcons';

interface PlanetArtProps {
  planet: PlanetDef;
  treasures?: PlacedTreasure[];
  sparkle?: boolean;
  dim?: boolean;
}

export const PlanetArt: React.FC<PlanetArtProps> = ({
  planet,
  treasures = [],
  sparkle = false,
  dim = false
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `pg-${uid}`;
  const clipId = `pc-${uid}`;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', opacity: dim ? 0.38 : 1 }}>
      <svg viewBox="0 0 120 120" style={{ width: '100%', height: '100%', display: 'block' }} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor={planet.accentLight} />
            <stop offset="48%" stopColor={planet.surfaceColor} />
            <stop offset="100%" stopColor={planet.surfaceShade} />
          </radialGradient>
          <clipPath id={clipId}>
            <circle cx="60" cy="60" r="34" />
          </clipPath>
        </defs>

        {/* Cahaya halo */}
        <circle cx="60" cy="60" r="44" fill={`${planet.accent}28`} />

        {/* Cincin belakang */}
        {planet.hasRing && (
          <path
            d="M14 66 A48 16 -14 0 1 106 54"
            fill="none"
            stroke={planet.ringColor ?? '#FFE599'}
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.78"
          />
        )}

        {/* Badan planet */}
        <circle cx="60" cy="60" r="34" fill={`url(#${gradId})`} stroke={ZIV_INK} strokeWidth="3.4" />

        {/* Tekstur unik planet */}
        <g clipPath={`url(#${clipId})`}>
          {planet.pattern === 'craters' && (
            <>
              <circle cx="46" cy="48" r="7.5" fill={planet.surfaceShade} opacity="0.35" />
              <circle cx="72" cy="70" r="9" fill={planet.surfaceShade} opacity="0.32" />
              <circle cx="68" cy="43" r="4.5" fill={planet.surfaceShade} opacity="0.28" />
              <circle cx="48" cy="76" r="5" fill={planet.surfaceShade} opacity="0.28" />
            </>
          )}
          {planet.pattern === 'stripes' && (
            <>
              <path d="M22 46 Q60 36 98 48" stroke={planet.accentLight} strokeWidth="7" fill="none" opacity="0.55" />
              <path d="M20 62 Q60 54 100 66" stroke={planet.surfaceShade} strokeWidth="6" fill="none" opacity="0.35" />
              <path d="M24 77 Q60 70 96 80" stroke={planet.accentLight} strokeWidth="5" fill="none" opacity="0.45" />
            </>
          )}
          {planet.pattern === 'spots' && (
            <>
              <ellipse cx="44" cy="52" rx="8" ry="6" fill={planet.accentLight} opacity="0.55" />
              <ellipse cx="74" cy="58" rx="9" ry="6" fill={planet.surfaceShade} opacity="0.28" />
              <ellipse cx="56" cy="77" rx="10" ry="5.5" fill={planet.accentLight} opacity="0.42" />
            </>
          )}
          {planet.pattern === 'swirls' && (
            <>
              <path d="M28 50 Q52 38 66 56 T96 52" stroke={planet.accentLight} strokeWidth="5.5" fill="none" opacity="0.55" strokeLinecap="round" />
              <path d="M26 70 Q50 58 68 74 T94 68" stroke={planet.surfaceShade} strokeWidth="5" fill="none" opacity="0.32" strokeLinecap="round" />
            </>
          )}
          {/* Kilap atas kiri */}
          <ellipse cx="46" cy="40" rx="11" ry="6" fill="#FFFFFF" opacity="0.34" transform="rotate(-24 46 40)" />
        </g>

        {/* Wajah tersenyum lembut pada planet */}
        <circle cx="51" cy="59" r="2.6" fill={ZIV_INK} opacity="0.72" />
        <circle cx="69" cy="59" r="2.6" fill={ZIV_INK} opacity="0.72" />
        <ellipse cx="45" cy="64" rx="4" ry="2.2" fill="#FF8FA3" opacity="0.45" />
        <ellipse cx="75" cy="64" rx="4" ry="2.2" fill="#FF8FA3" opacity="0.45" />
        <path d="M55.5 65.5c2.6 2.8 6.4 2.8 9 0" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.72" />

        {/* Cincin depan */}
        {planet.hasRing && (
          <path
            d="M106 54 A48 16 -14 0 1 14 66"
            fill="none"
            stroke={planet.ringColor ?? '#FFE599'}
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.95"
          />
        )}

        {/* Kilau */}
        {sparkle && (
          <>
            <path d="M24 24l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="#FFF3B0" stroke={ZIV_INK} strokeWidth="1.2" />
            <path d="M97 26l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5 1.5-4Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.2" />
          </>
        )}
      </svg>

      {/* Harta orbit yang ditempel anak */}
      {treasures.map((tr) => (
        <div
          key={tr.id}
          style={{
            position: 'absolute',
            left: `${tr.xPct}%`,
            top: `${tr.yPct}%`,
            width: '22%',
            height: '22%',
            transform: `translate(-50%, -50%) scale(${tr.scale}) rotate(${tr.rotation}deg)`,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.3))'
          }}
        >
          <TreasureArt id={tr.treasure} />
        </div>
      ))}
    </div>
  );
};
