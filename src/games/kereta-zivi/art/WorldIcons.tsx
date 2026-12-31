/* ZivPlay — Kereta Jelajah Zivi: penumpang hewan, barang kargo, simbol pola, & kartu titik */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import { HAT_COLORS, SIGNAL_COLORS } from '../logic/trainData';
import type {
  CargoItemId,
  HatColorId,
  PassengerId,
  PatternSymbolId,
  SignalColorId
} from '../logic/types';

export const PassengerArt: React.FC<{
  animal: PassengerId;
  hatColor: HatColorId;
}> = ({ animal, hatColor }) => {
  const hatHex = HAT_COLORS[hatColor].hex;

  const face = () => {
    switch (animal) {
      case 'rabbit':
        return (
          <>
            <ellipse cx="26" cy="21" rx="6" ry="15" fill="#FFF3E0" stroke={ZIV_INK} strokeWidth="2.8" />
            <ellipse cx="46" cy="21" rx="6" ry="15" fill="#FFF3E0" stroke={ZIV_INK} strokeWidth="2.8" />
            <circle cx="36" cy="40" r="18" fill="#FFF3E0" stroke={ZIV_INK} strokeWidth="3" />
            <circle cx="36" cy="43" r="3" fill="#F28593" />
          </>
        );
      case 'cat':
        return (
          <>
            <path d="M20 34L23 18L33 27Z" fill="#F5A855" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M52 34L49 18L39 27Z" fill="#F5A855" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
            <circle cx="36" cy="40" r="18" fill="#F5A855" stroke={ZIV_INK} strokeWidth="3" />
            <path d="M18 42h9M45 42h9" stroke={ZIV_INK} strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'bear':
        return (
          <>
            <circle cx="22" cy="25" r="7" fill="#A9744F" stroke={ZIV_INK} strokeWidth="2.8" />
            <circle cx="50" cy="25" r="7" fill="#A9744F" stroke={ZIV_INK} strokeWidth="2.8" />
            <circle cx="36" cy="40" r="18" fill="#A9744F" stroke={ZIV_INK} strokeWidth="3" />
            <ellipse cx="36" cy="45" rx="7" ry="5.5" fill="#EBD0B3" />
          </>
        );
      case 'duck':
        return (
          <>
            <circle cx="36" cy="39" r="18" fill="#FFE054" stroke={ZIV_INK} strokeWidth="3" />
            <ellipse cx="36" cy="46" rx="9" ry="5" fill="#F28630" stroke={ZIV_INK} strokeWidth="2.2" />
          </>
        );
      case 'frog':
        return (
          <>
            <circle cx="25" cy="25" r="7.5" fill="#70C95A" stroke={ZIV_INK} strokeWidth="2.8" />
            <circle cx="47" cy="25" r="7.5" fill="#70C95A" stroke={ZIV_INK} strokeWidth="2.8" />
            <ellipse cx="36" cy="41" rx="20" ry="16" fill="#70C95A" stroke={ZIV_INK} strokeWidth="3" />
          </>
        );
      case 'owl':
        return (
          <>
            <circle cx="36" cy="40" r="18" fill="#8C6D9E" stroke={ZIV_INK} strokeWidth="3" />
            <circle cx="29" cy="36" r="7" fill="#FFF7DE" stroke={ZIV_INK} strokeWidth="2" />
            <circle cx="43" cy="36" r="7" fill="#FFF7DE" stroke={ZIV_INK} strokeWidth="2" />
            <path d="M32 42L36 48L40 42Z" fill="#F2A530" stroke={ZIV_INK} strokeWidth="1.8" />
          </>
        );
      case 'fox':
        return (
          <>
            <path d="M18 34L21 15L33 27Z" fill="#E87338" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M54 34L51 15L39 27Z" fill="#E87338" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
            <circle cx="36" cy="40" r="18" fill="#E87338" stroke={ZIV_INK} strokeWidth="3" />
            <path d="M22 44Q36 58 50 44Q36 48 22 44Z" fill="#FFF7EB" />
          </>
        );
      case 'elephant':
        return (
          <>
            <circle cx="16" cy="38" r="10" fill="#9CB3C9" stroke={ZIV_INK} strokeWidth="2.8" />
            <circle cx="56" cy="38" r="10" fill="#9CB3C9" stroke={ZIV_INK} strokeWidth="2.8" />
            <circle cx="36" cy="40" r="17" fill="#9CB3C9" stroke={ZIV_INK} strokeWidth="3" />
            <path d="M33 43Q36 59 42 54" fill="none" stroke="#9CB3C9" strokeWidth="8" strokeLinecap="round" />
            <path d="M33 43Q36 59 42 54" fill="none" stroke={ZIV_INK} strokeWidth="2.2" strokeLinecap="round" />
          </>
        );
      case 'penguin':
        return (
          <>
            <circle cx="36" cy="40" r="18" fill="#465A6E" stroke={ZIV_INK} strokeWidth="3" />
            <ellipse cx="36" cy="44" rx="12" ry="12" fill="#FFFFFF" />
            <path d="M32 42L36 47L40 42Z" fill="#F29B30" stroke={ZIV_INK} strokeWidth="1.6" />
          </>
        );
      case 'panda':
        return (
          <>
            <circle cx="22" cy="24" r="7" fill="#4A4A4A" stroke={ZIV_INK} strokeWidth="2.6" />
            <circle cx="50" cy="24" r="7" fill="#4A4A4A" stroke={ZIV_INK} strokeWidth="2.6" />
            <circle cx="36" cy="40" r="18" fill="#FFFFFF" stroke={ZIV_INK} strokeWidth="3" />
            <ellipse cx="29" cy="38" rx="5.5" ry="4.5" fill="#4A4A4A" />
            <ellipse cx="43" cy="38" rx="5.5" ry="4.5" fill="#4A4A4A" />
          </>
        );
      case 'monkey':
        return (
          <>
            <circle cx="18" cy="38" r="7" fill="#B57544" stroke={ZIV_INK} strokeWidth="2.6" />
            <circle cx="54" cy="38" r="7" fill="#B57544" stroke={ZIV_INK} strokeWidth="2.6" />
            <circle cx="36" cy="40" r="17" fill="#B57544" stroke={ZIV_INK} strokeWidth="3" />
            <ellipse cx="36" cy="44" rx="11" ry="9" fill="#F4D3AF" />
          </>
        );
      case 'lion':
        return (
          <>
            <circle cx="36" cy="39" r="22" fill="#D97A2B" stroke={ZIV_INK} strokeWidth="3" strokeDasharray="7 3" />
            <circle cx="36" cy="40" r="15" fill="#FFD166" stroke={ZIV_INK} strokeWidth="2.8" />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 72 72" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      {/* syal kecil warna topi */}
      <rect x="20" y="53" width="32" height="12" rx="6" fill={hatHex} stroke={ZIV_INK} strokeWidth="2.6" />
      {face()}
      {/* mata */}
      {animal !== 'duck' && animal !== 'frog' && animal !== 'owl' && (
        <>
          <circle cx="29" cy="37" r="2.7" fill={animal === 'panda' ? '#FFFFFF' : ZIV_INK} />
          <circle cx="43" cy="37" r="2.7" fill={animal === 'panda' ? '#FFFFFF' : ZIV_INK} />
        </>
      )}
      {(animal === 'duck' || animal === 'frog') && (
        <>
          <circle cx="28" cy={animal === 'frog' ? 25 : 35} r="2.8" fill={ZIV_INK} />
          <circle cx="44" cy={animal === 'frog' ? 25 : 35} r="2.8" fill={ZIV_INK} />
        </>
      )}
      {animal === 'owl' && (
        <>
          <circle cx="29" cy="36" r="2.6" fill={ZIV_INK} />
          <circle cx="43" cy="36" r="2.6" fill={ZIV_INK} />
        </>
      )}
      {/* senyum */}
      {animal !== 'duck' && animal !== 'owl' && animal !== 'penguin' && (
        <path d="M31 46Q36 50 41 46" stroke={ZIV_INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      )}
      {/* topi warna khas untuk pencocokan visual cepat */}
      <rect x="21" y="13" width="30" height="10" rx="5" fill={hatHex} stroke={ZIV_INK} strokeWidth="2.5" />
      <rect x="16" y="21" width="40" height="5" rx="2.5" fill={hatHex} stroke={ZIV_INK} strokeWidth="2.2" />
    </svg>
  );
};

export const CargoArt: React.FC<{
  item: CargoItemId;
  color: SignalColorId;
  silhouette?: boolean;
}> = ({ item, color, silhouette = false }) => {
  const c = silhouette ? '#B9AEA0' : SIGNAL_COLORS[color].hex;
  const light = silhouette ? '#DDD4C8' : SIGNAL_COLORS[color].light;
  const stroke = silhouette ? '#8C7E6E' : ZIV_INK;

  const shape = () => {
    switch (item) {
      case 'crate':
        return (
          <>
            <rect x="12" y="14" width="48" height="44" rx="7" fill={c} stroke={stroke} strokeWidth="3.5" />
            <path d="M12 28H60M12 44H60M28 14V58M44 14V58" stroke={stroke} strokeWidth="2.6" />
          </>
        );
      case 'barrel':
        return (
          <>
            <ellipse cx="36" cy="36" rx="21" ry="25" fill={c} stroke={stroke} strokeWidth="3.5" />
            <path d="M16 25H56M16 47H56" stroke={light} strokeWidth="5" />
          </>
        );
      case 'gift':
        return (
          <>
            <rect x="14" y="22" width="44" height="36" rx="6" fill={c} stroke={stroke} strokeWidth="3.5" />
            <rect x="31" y="22" width="10" height="36" fill={light} stroke={stroke} strokeWidth="2.2" />
            <rect x="14" y="34" width="44" height="10" fill={light} stroke={stroke} strokeWidth="2.2" />
            <circle cx="29" cy="18" r="6" fill={light} stroke={stroke} strokeWidth="2.4" />
            <circle cx="43" cy="18" r="6" fill={light} stroke={stroke} strokeWidth="2.4" />
          </>
        );
      case 'apple-box':
        return (
          <>
            <rect x="12" y="30" width="48" height="28" rx="6" fill={c} stroke={stroke} strokeWidth="3.2" />
            <circle cx="26" cy="24" r="10" fill={silhouette ? c : '#E64D3E'} stroke={stroke} strokeWidth="2.6" />
            <circle cx="46" cy="24" r="10" fill={silhouette ? c : '#E64D3E'} stroke={stroke} strokeWidth="2.6" />
          </>
        );
      case 'hay':
        return (
          <>
            <rect x="10" y="22" width="52" height="32" rx="12" fill={c} stroke={stroke} strokeWidth="3.4" />
            <path d="M24 22V54M48 22V54" stroke={stroke} strokeWidth="3" />
          </>
        );
      case 'lantern':
        return (
          <>
            <path d="M28 16H44" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
            <rect x="20" y="20" width="32" height="34" rx="10" fill={c} stroke={stroke} strokeWidth="3.4" />
            <circle cx="36" cy="37" r="9" fill={light} />
          </>
        );
      case 'log':
        return (
          <>
            <rect x="10" y="24" width="52" height="26" rx="13" fill={c} stroke={stroke} strokeWidth="3.4" />
            <circle cx="52" cy="37" r="11" fill={light} stroke={stroke} strokeWidth="2.6" />
          </>
        );
      case 'ice':
        return (
          <>
            <polygon points="16,24 36,12 56,24 56,50 36,60 16,50" fill={c} stroke={stroke} strokeWidth="3.4" strokeLinejoin="round" />
            <path d="M26 28L36 22L44 28" stroke={light} strokeWidth="4" strokeLinecap="round" fill="none" />
          </>
        );
      case 'gem':
        return (
          <polygon points="36,10 58,28 48,58 24,58 14,28" fill={c} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
        );
      case 'mail':
        return (
          <>
            <rect x="10" y="18" width="52" height="36" rx="6" fill={c} stroke={stroke} strokeWidth="3.4" />
            <path d="M12 20L36 40L60 20" fill="none" stroke={light} strokeWidth="4.2" strokeLinejoin="round" />
          </>
        );
      case 'star-box':
        return (
          <>
            <rect x="13" y="15" width="46" height="42" rx="9" fill={c} stroke={stroke} strokeWidth="3.4" />
            <path d="M36 23l3.6 7.4 8.2 1.2-6 5.8 1.4 8.2-7.2-3.9-7.2 3.9 1.4-8.2-6-5.8 8.2-1.2Z" fill={light} stroke={stroke} strokeWidth="2" />
          </>
        );
      case 'bell-box':
        return (
          <>
            <path d="M36 14C24 14 20 26 20 40L14 48H58L52 40C52 26 48 14 36 14Z" fill={c} stroke={stroke} strokeWidth="3.4" strokeLinejoin="round" />
            <circle cx="36" cy="52" r="6" fill={light} stroke={stroke} strokeWidth="2.6" />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 72 72" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block', opacity: silhouette ? 0.55 : 1 }}>
      {shape()}
    </svg>
  );
};

export const PatternSymbolArt: React.FC<{
  symbol: PatternSymbolId;
  color: SignalColorId;
}> = ({ symbol, color }) => {
  const c = SIGNAL_COLORS[color];
  const inner = () => {
    switch (symbol) {
      case 'circle':
        return <circle cx="32" cy="32" r="20" fill={c.hex} stroke={ZIV_INK} strokeWidth="3.5" />;
      case 'star':
        return (
          <path
            d="M32 9l6.5 13.4 14.8 2.1-10.7 10.4 2.5 14.8L32 42.6 18.9 49.7l2.5-14.8L10.7 24.5l14.8-2.1Z"
            fill={c.hex}
            stroke={ZIV_INK}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        );
      case 'heart':
        return (
          <path
            d="M32 52S10 39 10 23a12 12 0 0 1 22-6 12 12 0 0 1 22 6c0 16-22 29-22 29Z"
            fill={c.hex}
            stroke={ZIV_INK}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        );
      case 'triangle':
        return <polygon points="32,10 55,51 9,51" fill={c.hex} stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />;
      case 'flower':
        return (
          <g>
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx={32 + Math.cos((deg * Math.PI) / 180) * 14}
                cy={32 + Math.sin((deg * Math.PI) / 180) * 14}
                r="9"
                fill={c.hex}
                stroke={ZIV_INK}
                strokeWidth="2.6"
              />
            ))}
            <circle cx="32" cy="32" r="8" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
          </g>
        );
      case 'diamond':
        return <polygon points="32,8 55,32 32,56 9,32" fill={c.hex} stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />;
      case 'leaf':
        return (
          <path
            d="M14 48C14 22 30 12 52 12C52 34 42 50 14 48Z"
            fill={c.hex}
            stroke={ZIV_INK}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
        );
      case 'sun':
        return (
          <g>
            <circle cx="32" cy="32" r="14" fill={c.hex} stroke={ZIV_INK} strokeWidth="3.2" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={32 + Math.cos(rad) * 19}
                  y1={32 + Math.sin(rad) * 19}
                  x2={32 + Math.cos(rad) * 25}
                  y2={32 + Math.sin(rad) * 25}
                  stroke={ZIV_INK}
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      {inner()}
    </svg>
  );
};

export const CountDotsArt: React.FC<{
  count: 1 | 2 | 3 | 4;
  color?: string;
}> = ({ count, color = '#E64D3E' }) => {
  const coords: Record<1 | 2 | 3 | 4, Array<[number, number]>> = {
    1: [[32, 32]],
    2: [[21, 32], [43, 32]],
    3: [[32, 19], [20, 43], [44, 43]],
    4: [[21, 21], [43, 21], [21, 43], [43, 43]]
  };

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      {coords[count].map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="9.5"
          fill={color}
          stroke={ZIV_INK}
          strokeWidth="3"
        />
      ))}
    </svg>
  );
};
