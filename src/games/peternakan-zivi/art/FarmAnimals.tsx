/* ZivPlay — Peternakan Zivi
 * Koleksi ilustrasi vektor SVG orisinal bergaya buku cerita anak untuk 6 hewan
 * (dewasa & anak), 4 makanan, dan 4 kandang/tempat tidur.
 */
import React, { useId } from 'react';
import { motion } from 'motion/react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { AnimalId, AnimalMood, FoodId, ShelterId } from '../logic/types';

interface AnimalSvgProps {
  mood?: AnimalMood;
  baby?: boolean;
}

const AnimalEyes: React.FC<{
  lx: number;
  rx: number;
  y: number;
  r?: number;
  mood: AnimalMood;
}> = ({ lx, rx, y, r = 5.2, mood }) => {
  if (mood === 'sleep') {
    return (
      <>
        <path d={`M${lx - r} ${y}c${r * 0.5} ${r * 0.85} ${r * 1.5} ${r * 0.85} ${r * 2} 0`} stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d={`M${rx - r} ${y}c${r * 0.5} ${r * 0.85} ${r * 1.5} ${r * 0.85} ${r * 2} 0`} stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
      </>
    );
  }
  if (mood === 'happy') {
    return (
      <>
        <path d={`M${lx - r} ${y + 1.5}c${r * 0.5} -${r * 1.15} ${r * 1.5} -${r * 1.15} ${r * 2} 0`} stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d={`M${rx - r} ${y + 1.5}c${r * 0.5} -${r * 1.15} ${r * 1.5} -${r * 1.15} ${r * 2} 0`} stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
      </>
    );
  }
  return (
    <>
      <circle cx={lx} cy={y} r={r} fill={ZIV_INK} />
      <circle cx={lx - r * 0.32} cy={y - r * 0.32} r={r * 0.38} fill="#FFFFFF" />
      <circle cx={rx} cy={y} r={r} fill={ZIV_INK} />
      <circle cx={rx - r * 0.32} cy={y - r * 0.32} r={r * 0.38} fill="#FFFFFF" />
    </>
  );
};

const CowArt: React.FC<AnimalSvgProps> = ({ mood = 'idle', baby }) => {
  const sid = useId().replace(/:/g, '');
  const bodyG = `cb-${sid}`;
  const scale = baby ? 0.92 : 1;
  return (
    <svg viewBox="0 0 140 130" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
      <defs>
        <radialGradient id={bodyG} cx="42%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="100%" stopColor="#EFE5D5" />
        </radialGradient>
      </defs>
      <ellipse cx="70" cy="116" rx="40" ry="7.5" fill="rgba(74,44,29,0.2)" />
      <g transform={`translate(70 68) scale(${scale}) translate(-70 -68)`}>
        <path d="M108 76c14 2 18 14 14 24" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <ellipse cx="121" cy="102" rx="6" ry="8" fill="#5D4437" stroke={ZIV_INK} strokeWidth="2.4" />
        <rect x="44" y="92" width="13" height="22" rx="6" fill="#F2E7D5" stroke={ZIV_INK} strokeWidth="3" />
        <rect x="44" y="106" width="13" height="8" rx="4" fill="#5D4437" stroke={ZIV_INK} strokeWidth="2.4" />
        <rect x="83" y="92" width="13" height="22" rx="6" fill="#F2E7D5" stroke={ZIV_INK} strokeWidth="3" />
        <rect x="83" y="106" width="13" height="8" rx="4" fill="#5D4437" stroke={ZIV_INK} strokeWidth="2.4" />
        <ellipse cx="70" cy="80" rx="39" ry="27" fill={`url(#${bodyG})`} stroke={ZIV_INK} strokeWidth="3.4" />
        <ellipse cx="52" cy="76" rx="13" ry="10" fill="#594136" transform="rotate(-12 52 76)" />
        <ellipse cx="89" cy="83" rx="11" ry="9" fill="#594136" transform="rotate(14 89 83)" />
        <path d="M47 68c13 9 33 9 46 0" stroke="#DF4B3C" strokeWidth="5.5" strokeLinecap="round" fill="none" />
        <circle cx="70" cy="77" r="6.5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
        <g transform={baby ? 'translate(70 46) scale(1.1) translate(-70 -46)' : undefined}>
          {!baby && (
            <>
              <path d="M48 29c-8-10-4-17 4-14" fill="#F3D29A" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M92 29c8-10 4-17-4-14" fill="#F3D29A" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
            </>
          )}
          <ellipse cx="34" cy="40" rx="13" ry="7.5" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="3" transform="rotate(-22 34 40)" />
          <ellipse cx="35" cy="40" rx="7" ry="4" fill="#F6B0B8" transform="rotate(-22 35 40)" />
          <ellipse cx="106" cy="40" rx="13" ry="7.5" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="3" transform="rotate(22 106 40)" />
          <ellipse cx="105" cy="40" rx="7" ry="4" fill="#F6B0B8" transform="rotate(22 105 40)" />
          <ellipse cx="70" cy="47" rx="30" ry="25" fill={`url(#${bodyG})`} stroke={ZIV_INK} strokeWidth="3.4" />
          <ellipse cx="83" cy="36" rx="10" ry="8" fill="#594136" opacity="0.92" />
          <AnimalEyes lx={58} rx={82} y={42} r={baby ? 5.6 : 4.8} mood={mood} />
          <ellipse cx="70" cy="59" rx="22" ry="13.5" fill="#FFB8BF" stroke={ZIV_INK} strokeWidth="3" />
          <ellipse cx="62" cy="57" rx="3" ry="3.8" fill="#8C4850" />
          <ellipse cx="78" cy="57" rx="3" ry="3.8" fill="#8C4850" />
          {mood === 'eat' ? (
            <ellipse cx="70" cy="65" rx="6" ry="3.5" fill="#B84B55" stroke={ZIV_INK} strokeWidth="1.8" />
          ) : (
            <path d="M63 64c4 4 10 4 14 0" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          )}
        </g>
      </g>
    </svg>
  );
};

const ChickenArt: React.FC<AnimalSvgProps> = ({ mood = 'idle', baby }) => {
  const sid = useId().replace(/:/g, '');
  const gId = `ch-${sid}`;
  if (baby) {
    return (
      <svg viewBox="0 0 140 130" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
        <defs>
          <radialGradient id={gId} cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FFF59D" />
            <stop offset="65%" stopColor="#FFD54F" />
            <stop offset="100%" stopColor="#F2AC29" />
          </radialGradient>
        </defs>
        <ellipse cx="70" cy="112" rx="28" ry="6.5" fill="rgba(74,44,29,0.2)" />
        <path d="M58 96v14M52 110h11M82 96v14M77 110h11" stroke="#E57A25" strokeWidth="4.2" strokeLinecap="round" />
        <ellipse cx="70" cy="70" rx="33" ry="31" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="3.4" />
        <path d="M62 39c2-8 9-10 10-2 3-5 8-3 8 4" fill="#FFD54F" stroke={ZIV_INK} strokeWidth="2.6" strokeLinecap="round" />
        <ellipse cx="42" cy="76" rx="11" ry="15" fill="#FFC93C" stroke={ZIV_INK} strokeWidth="2.8" transform="rotate(18 42 76)" />
        <ellipse cx="98" cy="76" rx="11" ry="15" fill="#FFC93C" stroke={ZIV_INK} strokeWidth="2.8" transform="rotate(-18 98 76)" />
        <AnimalEyes lx={57} rx={83} y={62} r={5.4} mood={mood} />
        <ellipse cx="47" cy="72" rx="6.5" ry="4.5" fill="#FF9AA2" opacity="0.72" />
        <ellipse cx="93" cy="72" rx="6.5" ry="4.5" fill="#FF9AA2" opacity="0.72" />
        <path d="M62 70h16l-8 12Z" fill="#FF8F2A" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 140 130" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
      <defs>
        <radialGradient id={gId} cx="42%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="70%" stopColor="#FFF0D6" />
          <stop offset="100%" stopColor="#E9C9A0" />
        </radialGradient>
      </defs>
      <ellipse cx="70" cy="115" rx="34" ry="7" fill="rgba(74,44,29,0.2)" />
      <path d="M58 95v18M50 113h14M82 95v18M76 113h14" stroke="#E88125" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M98 66c16-14 28-6 22 10 8-4 12 8 1 16l-24-4Z" fill="#E65340" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 32c-4-12 7-17 12-9 2-11 15-10 16 1 6-6 15 0 11 10Z" fill="#E64A3B" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="69" cy="70" rx="36" ry="34" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="3.4" />
      <path d="M44 69c-14 4-15 24 1 28 11 2 20-8 18-19-2-8-10-11-19-9Z" fill="#F2D7B4" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M94 69c14 4 15 24-1 28-11 2-20-8-18-19 2-8 10-11 19-9Z" fill="#F2D7B4" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
      <AnimalEyes lx={57} rx={81} y={53} r={5} mood={mood} />
      <ellipse cx="47" cy="63" rx="7" ry="4.5" fill="#FF9AA2" opacity="0.68" />
      <ellipse cx="91" cy="63" rx="7" ry="4.5" fill="#FF9AA2" opacity="0.68" />
      <ellipse cx="70" cy="72" rx="6" ry="7.5" fill="#E64A3B" stroke={ZIV_INK} strokeWidth="2.4" />
      <path d="M59 60h22l-11 13Z" fill="#FFA22C" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
    </svg>
  );
};

const DuckArt: React.FC<AnimalSvgProps> = ({ mood = 'idle', baby }) => {
  const sid = useId().replace(/:/g, '');
  const gId = `dk-${sid}`;
  const scale = baby ? 0.8 : 1;
  return (
    <svg viewBox="0 0 140 130" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
      <defs>
        <radialGradient id={gId} cx="40%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#FFF58E" />
          <stop offset="56%" stopColor="#FFD43B" />
          <stop offset="100%" stopColor="#E6A118" />
        </radialGradient>
      </defs>
      <ellipse cx="70" cy="112" rx="38" ry="8" fill="rgba(45, 139, 173, 0.25)" />
      <g transform={`translate(70 68) scale(${scale}) translate(-70 -68)`}>
        <path d="M98 76c14-10 21-3 18 9-4 10-16 12-24 8Z" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
        <ellipse cx="56" cy="106" rx="11" ry="5.5" fill="#F48A26" stroke={ZIV_INK} strokeWidth="2.6" />
        <ellipse cx="84" cy="106" rx="11" ry="5.5" fill="#F48A26" stroke={ZIV_INK} strokeWidth="2.6" />
        <ellipse cx="70" cy="83" rx="36" ry="23" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="3.4" />
        <path d="M48 80c12 14 33 14 42 0-10-6-32-6-42 0Z" fill="#FFE87A" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
        <g transform={baby ? 'translate(64 46) scale(1.14) translate(-64 -46)' : undefined}>
          <circle cx="64" cy="48" r="26" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="3.4" />
          <path d="M58 23c2-8 9-8 10-1 4-5 9-1 6 5" fill="#FFD43B" stroke={ZIV_INK} strokeWidth="2.5" strokeLinecap="round" />
          <AnimalEyes lx={53} rx={75} y={44} r={baby ? 5.6 : 4.8} mood={mood} />
          <ellipse cx="43" cy="54" rx="6.5" ry="4" fill="#FF9AA2" opacity="0.68" />
          <ellipse cx="85" cy="54" rx="6.5" ry="4" fill="#FF9AA2" opacity="0.68" />
          <ellipse cx="64" cy="56" rx="15" ry="7.8" fill="#FF8C24" stroke={ZIV_INK} strokeWidth="2.8" />
          <path d="M52 56c8 3 16 3 24 0" stroke={ZIV_INK} strokeWidth="2.1" strokeLinecap="round" fill="none" />
        </g>
      </g>
    </svg>
  );
};

const GoatArt: React.FC<AnimalSvgProps> = ({ mood = 'idle', baby }) => {
  const sid = useId().replace(/:/g, '');
  const gId = `gt-${sid}`;
  const scale = baby ? 0.85 : 1;
  return (
    <svg viewBox="0 0 140 130" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
      <defs>
        <radialGradient id={gId} cx="42%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFFDF6" />
          <stop offset="72%" stopColor="#F1E6D2" />
          <stop offset="100%" stopColor="#D7C3A4" />
        </radialGradient>
      </defs>
      <ellipse cx="70" cy="116" rx="37" ry="7" fill="rgba(74,44,29,0.2)" />
      <g transform={`translate(70 68) scale(${scale}) translate(-70 -68)`}>
        <rect x="46" y="90" width="12" height="24" rx="5.5" fill="#E6D5BC" stroke={ZIV_INK} strokeWidth="3" />
        <rect x="46" y="106" width="12" height="8" rx="3.5" fill="#6D503C" stroke={ZIV_INK} strokeWidth="2.2" />
        <rect x="82" y="90" width="12" height="24" rx="5.5" fill="#E6D5BC" stroke={ZIV_INK} strokeWidth="3" />
        <rect x="82" y="106" width="12" height="8" rx="3.5" fill="#6D503C" stroke={ZIV_INK} strokeWidth="2.2" />
        <ellipse cx="70" cy="79" rx="35" ry="25" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="3.4" />
        <path d="M102 68c8-8 14-5 10 6" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M49 66c12 10 30 10 42 0" stroke="#329987" strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="70" cy="76" r="6" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
        <g transform={baby ? 'translate(70 46) scale(1.12) translate(-70 -46)' : undefined}>
          {!baby && (
            <>
              <path d="M56 26c-4-14 4-19 8-10" fill="#B99268" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M84 26c4-14-4-19-8-10" fill="#B99268" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
            </>
          )}
          <ellipse cx="38" cy="44" rx="13" ry="6.5" fill="#E6D5BC" stroke={ZIV_INK} strokeWidth="2.8" transform="rotate(-28 38 44)" />
          <ellipse cx="102" cy="44" rx="13" ry="6.5" fill="#E6D5BC" stroke={ZIV_INK} strokeWidth="2.8" transform="rotate(28 102 44)" />
          <path d="M70 24c22 0 30 15 26 32-3 13-14 19-26 19s-23-6-26-19c-4-17 4-32 26-32Z" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="3.4" />
          {!baby && (
            <path d="M64 73l6 12 6-12Z" fill="#DFCEB4" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          )}
          <AnimalEyes lx={57} rx={83} y={44} r={baby ? 5.5 : 4.8} mood={mood} />
          <ellipse cx="48" cy="54" rx="6" ry="3.8" fill="#FF9AA2" opacity="0.6" />
          <ellipse cx="92" cy="54" rx="6" ry="3.8" fill="#FF9AA2" opacity="0.6" />
          <path d="M66 57h8l-4 5Z" fill="#E397A0" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M62 64c4 4 12 4 16 0" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      </g>
    </svg>
  );
};

const SheepArt: React.FC<AnimalSvgProps> = ({ mood = 'idle', baby }) => {
  const sid = useId().replace(/:/g, '');
  const woolG = `sw-${sid}`;
  const scale = baby ? 0.84 : 1;
  return (
    <svg viewBox="0 0 140 130" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
      <defs>
        <radialGradient id={woolG} cx="42%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#F5F0E6" />
          <stop offset="100%" stopColor="#DDD3C2" />
        </radialGradient>
      </defs>
      <ellipse cx="70" cy="116" rx="39" ry="7" fill="rgba(74,44,29,0.2)" />
      <g transform={`translate(70 68) scale(${scale}) translate(-70 -68)`}>
        <rect x="46" y="92" width="12" height="22" rx="5.5" fill="#6B5041" stroke={ZIV_INK} strokeWidth="3" />
        <rect x="82" y="92" width="12" height="22" rx="5.5" fill="#6B5041" stroke={ZIV_INK} strokeWidth="3" />
        <path
          d="M36 78c-9-9-3-24 9-25 4-13 21-18 32-9 12-9 29-3 32 10 12 2 17 17 8 26 4 13-7 25-20 22-7 10-25 11-33 1-11 8-26 1-28-11-9-1-12-10 0-14Z"
          fill={`url(#${woolG})`}
          stroke={ZIV_INK}
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
        <g transform={baby ? 'translate(70 54) scale(1.12) translate(-70 -54)' : undefined}>
          <ellipse cx="42" cy="54" rx="11" ry="6" fill="#6B5041" stroke={ZIV_INK} strokeWidth="2.8" transform="rotate(-18 42 54)" />
          <ellipse cx="98" cy="54" rx="11" ry="6" fill="#6B5041" stroke={ZIV_INK} strokeWidth="2.8" transform="rotate(18 98 54)" />
          <ellipse cx="70" cy="58" rx="23" ry="20" fill="#7D5F4E" stroke={ZIV_INK} strokeWidth="3.4" />
          <path d="M53 41c2-9 12-11 17-5 5-6 15-3 17 5-8 5-26 5-34 0Z" fill={`url(#${woolG})`} stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <AnimalEyes lx={60} rx={80} y={56} r={baby ? 5.2 : 4.5} mood={mood} />
          <circle cx="58.5" cy="54" r="1.8" fill="#FFFFFF" opacity={mood === 'idle' || mood === 'guide' || mood === 'eat' ? 1 : 0} />
          <circle cx="78.5" cy="54" r="1.8" fill="#FFFFFF" opacity={mood === 'idle' || mood === 'guide' || mood === 'eat' ? 1 : 0} />
          <ellipse cx="52" cy="64" rx="5.5" ry="3.6" fill="#FF9AA2" opacity="0.58" />
          <ellipse cx="88" cy="64" rx="5.5" ry="3.6" fill="#FF9AA2" opacity="0.58" />
          <path d="M64 67c3 4 9 4 12 0" stroke="#FFF4E6" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      </g>
    </svg>
  );
};

const HorseArt: React.FC<AnimalSvgProps> = ({ mood = 'idle', baby }) => {
  const sid = useId().replace(/:/g, '');
  const gId = `hr-${sid}`;
  const scale = baby ? 0.85 : 1;
  return (
    <svg viewBox="0 0 140 130" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
      <defs>
        <radialGradient id={gId} cx="42%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#E6A870" />
          <stop offset="56%" stopColor="#C47A42" />
          <stop offset="100%" stopColor="#8F4E24" />
        </radialGradient>
      </defs>
      <ellipse cx="70" cy="116" rx="39" ry="7" fill="rgba(74,44,29,0.2)" />
      <g transform={`translate(70 68) scale(${scale}) translate(-70 -68)`}>
        <path d="M104 72c18 4 21 24 11 36-7-8-9-18-13-24Z" fill="#5D3721" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
        <rect x="44" y="90" width="13" height="24" rx="6" fill="#B56D39" stroke={ZIV_INK} strokeWidth="3" />
        <rect x="44" y="106" width="13" height="8" rx="4" fill="#4E2D1A" stroke={ZIV_INK} strokeWidth="2.2" />
        <rect x="83" y="90" width="13" height="24" rx="6" fill="#B56D39" stroke={ZIV_INK} strokeWidth="3" />
        <rect x="83" y="106" width="13" height="8" rx="4" fill="#4E2D1A" stroke={ZIV_INK} strokeWidth="2.2" />
        <ellipse cx="70" cy="81" rx="38" ry="25" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="3.4" />
        <g transform={baby ? 'translate(70 46) scale(1.12) translate(-70 -46)' : undefined}>
          <path d="M48 31l-7-17 16 10Z" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M92 31l7-17-16 10Z" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M58 24c4-9 18-10 24 0-6 7-18 7-24 0Z" fill="#5D3721" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M70 25c22 0 30 16 26 36-3 15-13 21-26 21s-23-6-26-21c-4-20 4-36 26-36Z" fill={`url(#${gId})`} stroke={ZIV_INK} strokeWidth="3.4" />
          <path d="M70 27c4 9 4 19 0 27-4-8-4-18 0-27Z" fill="#FFF7E8" opacity="0.92" />
          <AnimalEyes lx={57} rx={83} y={45} r={baby ? 5.5 : 4.8} mood={mood} />
          <ellipse cx="70" cy="65" rx="20" ry="13" fill="#F2CAA0" stroke={ZIV_INK} strokeWidth="3" />
          <circle cx="62" cy="63" r="2.6" fill="#6B3C22" />
          <circle cx="78" cy="63" r="2.6" fill="#6B3C22" />
          <path d="M63 70c4 4 10 4 14 0" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      </g>
    </svg>
  );
};

export const AnimalArt: React.FC<{
  id: AnimalId;
  mood?: AnimalMood;
  baby?: boolean;
  bounceKey?: number;
}> = ({ id, mood = 'idle', baby = false, bounceKey = 0 }) => {
  const anim =
    mood === 'eat'
      ? { scale: [1, 1.07, 0.96, 1.05, 1], rotate: [0, -2, 2, 0] }
      : mood === 'happy'
        ? { y: [0, -10, 0], scale: [1, 1.06, 1] }
        : mood === 'sleep'
          ? { scaleY: [1, 0.96, 1] }
          : mood === 'guide'
            ? { y: [0, -6, 0], scale: [1, 1.04, 1] }
            : { y: [0, -3, 0] };

  const transition =
    mood === 'eat'
      ? { duration: 0.65, repeat: 1, ease: 'easeInOut' as const }
      : mood === 'happy'
        ? { duration: 0.62, repeat: 1, ease: 'easeInOut' as const }
        : mood === 'sleep'
          ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' as const }
          : mood === 'guide'
            ? { duration: 1.5, repeat: Infinity, ease: 'easeInOut' as const }
            : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' as const };

  return (
    <motion.div
      key={bounceKey > 0 ? `${id}-${bounceKey}` : id}
      animate={anim}
      transition={transition}
      style={{ width: '100%', height: '100%', transformOrigin: 'center bottom' }}
    >
      {id === 'cow' && <CowArt mood={mood} baby={baby} />}
      {id === 'chicken' && <ChickenArt mood={mood} baby={baby} />}
      {id === 'duck' && <DuckArt mood={mood} baby={baby} />}
      {id === 'goat' && <GoatArt mood={mood} baby={baby} />}
      {id === 'sheep' && <SheepArt mood={mood} baby={baby} />}
      {id === 'horse' && <HorseArt mood={mood} baby={baby} />}
    </motion.div>
  );
};

/* ---------- 4 MAKANAN HEWAN ---------- */
export const FoodArt: React.FC<{ id: FoodId }> = ({ id }) => {
  switch (id) {
    case 'grass':
      return (
        <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
          <ellipse cx="40" cy="67" rx="26" ry="6" fill="rgba(74,44,29,0.2)" />
          <path d="M22 62c-8-18-8-33-2-42 6 12 10 24 12 42Z" fill="#7AD35B" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M34 62c-2-22 2-38 8-48 5 14 7 29 5 48Z" fill="#5CB843" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M46 62c2-20 8-34 15-40 2 14-1 28-6 40Z" fill="#8CE26A" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M18 54c14 5 30 5 44 0" stroke="#E0A94B" strokeWidth="7" strokeLinecap="round" />
          <path d="M18 54c14 5 30 5 44 0" stroke={ZIV_INK} strokeWidth="2" strokeLinecap="round" strokeDasharray="5 5" opacity="0.5" />
        </svg>
      );
    case 'corn':
      return (
        <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
          <ellipse cx="40" cy="68" rx="22" ry="5.5" fill="rgba(74,44,29,0.2)" />
          <ellipse cx="40" cy="36" rx="14" ry="25" fill="#FFD43B" stroke={ZIV_INK} strokeWidth="3" />
          <g fill="#E69E14" opacity="0.72">
            <circle cx="35" cy="24" r="2.6" /><circle cx="45" cy="24" r="2.6" />
            <circle cx="32" cy="34" r="2.6" /><circle cx="40" cy="34" r="2.6" /><circle cx="48" cy="34" r="2.6" />
            <circle cx="33" cy="44" r="2.6" /><circle cx="40" cy="44" r="2.6" /><circle cx="47" cy="44" r="2.6" />
          </g>
          <path d="M36 62c-16-4-22-18-16-28 8 6 15 14 20 26Z" fill="#6EC454" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M44 62c16-4 22-18 16-28-8 6-15 14-20 26Z" fill="#5CB347" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
          <ellipse cx="40" cy="67" rx="22" ry="5.5" fill="rgba(74,44,29,0.2)" />
          <path d="M18 59c0-26 20-44 45-43 1 25-17 45-45 43Z" fill="#46B882" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M18 59c14-14 27-26 42-39" stroke="#267D56" strokeWidth="3" strokeLinecap="round" />
          <path d="M30 48c-2-7-2-13 0-18M39 39c6 1 11 1 16 0" stroke="#A6F0C6" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
          <path d="M14 63l7-6" stroke="#7A4C2A" strokeWidth="4.2" strokeLinecap="round" />
        </svg>
      );
    case 'carrot':
      return (
        <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
          <ellipse cx="40" cy="68" rx="18" ry="5" fill="rgba(74,44,29,0.2)" />
          <path d="M40 24c-6-10-12-13-14-7 4 4 8 8 10 11M40 24c0-11 4-16 8-12-1 6-3 11-4 13M44 25c8-8 14-8 13-2-5 3-9 6-12 7" fill="#5CB843" stroke={ZIV_INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M26 26c10-6 24-6 31 5-6 18-16 32-24 38-8-10-12-26-7-43Z" fill="#FF8C24" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M30 37c6 2 11 1 16-2M32 48c4 1 8 1 11-1" stroke="#C9590C" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
  }
};

/* ---------- 4 KANDANG / TEMPAT TIDUR HEWAN ---------- */
export const ShelterArt: React.FC<{ id: ShelterId; lit?: boolean }> = ({ id, lit = false }) => {
  switch (id) {
    case 'barn':
      return (
        <svg viewBox="0 0 120 104" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
          <ellipse cx="60" cy="96" rx="48" ry="7" fill="rgba(74,44,29,0.24)" />
          <path d="M14 48l16-26 30-14 30 14 16 26v46H14Z" fill="#D94B3C" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M8 50l20-30 32-15 32 15 20 30" fill="none" stroke="#FFF4DE" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 50l20-30 32-15 32 15 20 30" fill="none" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="40" y="54" width="40" height="40" rx="5" fill={lit ? '#6E3B1D' : '#8A4F25'} stroke={ZIV_INK} strokeWidth="3" />
          <path d="M40 54l40 40M80 54l-40 40" stroke="#FFF4DE" strokeWidth="3" />
          <rect x="49" y="25" width="22" height="17" rx="4" fill={lit ? '#FFE169' : '#63432F'} stroke={ZIV_INK} strokeWidth="2.6" />
          {lit && <circle cx="60" cy="34" r="18" fill="#FFD95E" opacity="0.28" />}
        </svg>
      );
    case 'coop':
      return (
        <svg viewBox="0 0 120 104" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
          <ellipse cx="60" cy="95" rx="42" ry="7" fill="rgba(74,44,29,0.22)" />
          <rect x="24" y="42" width="72" height="48" rx="6" fill="#F2C88B" stroke={ZIV_INK} strokeWidth="3.2" />
          <path d="M16 46L60 16l44 30Z" fill="#DF4B3C" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M44 90V64a16 16 0 0 1 32 0v26Z" fill={lit ? '#704423' : '#563621'} stroke={ZIV_INK} strokeWidth="3" />
          <circle cx="60" cy="33" r="6" fill={lit ? '#FFE169' : '#FFF4DE'} stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M22 90h76" stroke="#8F5524" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
    case 'pen':
      return (
        <svg viewBox="0 0 120 104" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
          <ellipse cx="60" cy="95" rx="45" ry="7" fill="rgba(74,44,29,0.22)" />
          <path d="M18 44L60 22l42 22v46H18Z" fill="#E8BE82" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M12 46L60 18l48 28" fill="none" stroke="#329987" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 46L60 18l48 28" fill="none" stroke={ZIV_INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="26" y="64" width="68" height="24" rx="4" fill="#FFF7E4" stroke={ZIV_INK} strokeWidth="2.6" opacity="0.92" />
          <path d="M40 64v24M60 64v24M80 64v24" stroke="#8F5524" strokeWidth="3.2" />
          {lit && <circle cx="60" cy="48" r="9" fill="#FFE169" stroke={ZIV_INK} strokeWidth="2" />}
        </svg>
      );
    case 'pond-nest':
      return (
        <svg viewBox="0 0 120 104" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
          <ellipse cx="60" cy="82" rx="52" ry="18" fill="#5BC0E8" stroke="#2D7B9B" strokeWidth="3" />
          <ellipse cx="60" cy="82" rx="34" ry="10" fill="#89DCFA" opacity="0.7" />
          <ellipse cx="60" cy="64" rx="32" ry="15" fill="#E7B359" stroke={ZIV_INK} strokeWidth="3.2" />
          <ellipse cx="60" cy="61" rx="22" ry="9" fill="#C28432" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M26 62c-10-16-8-34 2-40 4 14 7 24 8 38" fill="#63BA51" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M92 62c10-16 8-34-2-40-4 14-7 24-8 38" fill="#58A841" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          {lit && <circle cx="60" cy="36" r="8" fill="#FFE57F" opacity="0.88" />}
        </svg>
      );
  }
};
