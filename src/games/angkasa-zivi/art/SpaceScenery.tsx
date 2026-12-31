/* ZivPlay — Angkasa Zivi: latar langit malam berbintang & nebula hangat */
import React from 'react';
import type { PlanetDef } from '../logic/types';

const STARS = [
  { x: 6, y: 12, r: 2.2, o: 0.9 },
  { x: 14, y: 26, r: 1.4, o: 0.6 },
  { x: 22, y: 9, r: 2.6, o: 0.95 },
  { x: 31, y: 18, r: 1.5, o: 0.65 },
  { x: 42, y: 8, r: 2.0, o: 0.8 },
  { x: 52, y: 22, r: 1.3, o: 0.55 },
  { x: 63, y: 11, r: 2.4, o: 0.9 },
  { x: 74, y: 20, r: 1.6, o: 0.7 },
  { x: 84, y: 9, r: 2.1, o: 0.85 },
  { x: 93, y: 19, r: 1.8, o: 0.75 },
  { x: 9, y: 48, r: 1.8, o: 0.7 },
  { x: 19, y: 64, r: 2.4, o: 0.85 },
  { x: 28, y: 82, r: 1.5, o: 0.6 },
  { x: 39, y: 74, r: 2.2, o: 0.75 },
  { x: 48, y: 89, r: 1.7, o: 0.7 },
  { x: 60, y: 78, r: 2.6, o: 0.8 },
  { x: 72, y: 66, r: 1.4, o: 0.6 },
  { x: 82, y: 84, r: 2.3, o: 0.85 },
  { x: 92, y: 58, r: 1.9, o: 0.75 },
  { x: 90, y: 38, r: 1.5, o: 0.65 },
  { x: 12, y: 86, r: 2.0, o: 0.75 },
  { x: 68, y: 42, r: 1.6, o: 0.55 }
];

export const SpaceScenery: React.FC<{ planet: PlanetDef }> = ({ planet }) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `linear-gradient(180deg, ${planet.skyTop} 0%, ${planet.skyMid} 54%, ${planet.skyBottom} 100%)`,
        overflow: 'hidden'
      }}
      aria-hidden="true"
    >
      {/* Nebula lembut */}
      <div
        style={{
          position: 'absolute',
          width: '62vmax',
          height: '62vmax',
          borderRadius: '50%',
          left: '-18vmax',
          top: '-14vmax',
          background: `radial-gradient(circle, ${planet.nebulaA}48 0%, transparent 68%)`
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '56vmax',
          height: '56vmax',
          borderRadius: '50%',
          right: '-14vmax',
          bottom: '-12vmax',
          background: `radial-gradient(circle, ${planet.nebulaB}44 0%, transparent 70%)`
        }}
      />

      {/* Bintang-bintang berkilau */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
      >
        {STARS.map((s, idx) => (
          <g key={idx} opacity={s.o}>
            <circle cx={s.x} cy={s.y} r={s.r * 0.42} fill="#FFFDF2" />
            {s.r >= 2.1 && (
              <path
                d={`M${s.x} ${s.y - s.r * 0.9}L${s.x} ${s.y + s.r * 0.9}M${s.x - s.r * 0.9} ${s.y}L${s.x + s.r * 0.9} ${s.y}`}
                stroke="#FFF7C8"
                strokeWidth="0.32"
                strokeLinecap="round"
                opacity="0.85"
              />
            )}
          </g>
        ))}

        {/* Awan angkasa lembut di bawah */}
        <path
          d="M-4 94 Q12 86 28 92 Q44 85 60 93 Q76 86 92 92 Q100 88 106 94 L106 105 L-4 105 Z"
          fill="rgba(255, 250, 240, 0.08)"
        />
      </svg>
    </div>
  );
};
