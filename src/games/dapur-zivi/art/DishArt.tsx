/* ZivPlay — Dapur Zivi: SVG piring + hidangan dinamis yang dapat dihias & disimpan */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import { SAUCE_COLORS } from '../logic/kitchenData';
import type { PlacedDecoration, RecipeDef } from '../logic/types';
import { ToppingArt } from './IngredientArt';

function lerpHex(hexA: string, hexB: string, t: number): string {
  const k = Math.max(0, Math.min(1, t));
  const parse = (hex: string) => {
    const c = hex.replace('#', '');
    return [
      parseInt(c.slice(0, 2), 16),
      parseInt(c.slice(2, 4), 16),
      parseInt(c.slice(4, 6), 16)
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

interface DishArtProps {
  recipe: RecipeDef;
  /** 0 = mentah, 1 = matang keemasan / dingin segar */
  doneness?: number;
  /** Daftar hiasan bebas yang ditempel anak */
  decorations?: readonly PlacedDecoration[];
  /** Tampilkan piring keramik atau hanya isi */
  showPlate?: boolean;
  /** Tampilkan kilau selesai */
  sparkle?: boolean;
  /** Kelas CSS tambahan */
  className?: string;
}

const DishBaseShape: React.FC<{ recipe: RecipeDef; doneness: number }> = ({ recipe, doneness }) => {
  const bodyColor = lerpHex(recipe.dishColorRaw, recipe.dishColorCooked, doneness);
  const sauce = SAUCE_COLORS[recipe.sauceColor];

  switch (recipe.kind) {
    case 'skewer':
      return (
        <g>
          {/* 3 tusuk sate buah pelangi */}
          {[80, 120, 160].map((y, idx) => (
            <g key={idx} transform={`rotate(${(idx - 1) * 8} 120 ${y})`}>
              <rect x="46" y={y - 3} width="148" height="6" rx="3" fill="#C98A4E" stroke={ZIV_INK} strokeWidth="2.4" />
              <circle cx="80" cy={y} r="14" fill="#ED4D60" stroke={ZIV_INK} strokeWidth="2.8" />
              <circle cx="106" cy={y} r="13.5" fill="#F9962B" stroke={ZIV_INK} strokeWidth="2.8" />
              <circle cx="132" cy={y} r="13.5" fill="#FFD94D" stroke={ZIV_INK} strokeWidth="2.8" />
              <circle cx="158" cy={y} r="13.5" fill="#9CE056" stroke={ZIV_INK} strokeWidth="2.8" />
            </g>
          ))}
        </g>
      );
    case 'salad':
      return (
        <g>
          <circle cx="120" cy="122" r="66" fill="#6BBF59" stroke={ZIV_INK} strokeWidth="3" />
          <circle cx="86" cy="96" r="24" fill="#8CD96A" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="152" cy="98" r="22" fill="#77C95B" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="88" cy="144" r="23" fill="#7AD05E" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="150" cy="142" r="25" fill="#8CE06E" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="120" cy="118" r="28" fill={bodyColor} stroke={ZIV_INK} strokeWidth="2.2" opacity="0.92" />
          <path d="M90 112c16-14 44-14 60 0" stroke={sauce.highlight} strokeWidth="5" strokeLinecap="round" opacity="0.7" fill="none" />
        </g>
      );
    case 'sandwich':
      return (
        <g>
          {/* Roti bawah & isian */}
          <path d="M58 106c-6-18 6-36 26-36h72c20 0 32 18 26 36v50a14 14 0 0 1-14 14H72a14 14 0 0 1-14-14v-50Z" fill="#C6813E" stroke={ZIV_INK} strokeWidth="3.5" />
          <rect x="64" y="138" width="112" height="14" rx="6" fill="#62C462" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="66" y="128" width="108" height="12" rx="5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M62 102c-4-14 6-26 24-26h68c18 0 28 12 24 26v28a10 10 0 0 1-10 10H72a10 10 0 0 1-10-10v-28Z" fill={bodyColor} stroke={ZIV_INK} strokeWidth="3.2" />
          <path d="M76 96c20-6 68-6 88 0" stroke="#FFF4D4" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
        </g>
      );
    case 'rice':
      return (
        <g>
          <ellipse cx="120" cy="124" rx="64" ry="52" fill={bodyColor} stroke={ZIV_INK} strokeWidth="3.5" />
          <ellipse cx="120" cy="112" rx="52" ry="38" fill={lerpHex(bodyColor, '#FFF4DA', 0.28)} />
          {/* Butiran nasi */}
          {[
            [92, 108], [108, 96], [134, 98], [148, 114], [104, 128], [138, 132], [120, 116]
          ].map(([cx, cy], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx="6" ry="3.5" fill="#FFFDF6" opacity="0.72" transform={`rotate(${(i * 29) % 120} ${cx} ${cy})`} />
          ))}
        </g>
      );
    case 'soup':
      return (
        <g>
          <circle cx="120" cy="120" r="66" fill={recipe.bowlColor} stroke={ZIV_INK} strokeWidth="3.8" />
          <circle cx="120" cy="120" r="54" fill={bodyColor} stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="100" cy="100" r="10" fill={sauce.highlight} opacity="0.55" />
          <circle cx="144" cy="112" r="6" fill={sauce.highlight} opacity="0.55" />
          <circle cx="112" cy="144" r="7" fill={sauce.highlight} opacity="0.45" />
        </g>
      );
    case 'pizza':
      return (
        <g>
          {/* Kerak emas */}
          <circle cx="120" cy="120" r="70" fill={bodyColor} stroke={ZIV_INK} strokeWidth="3.8" />
          {/* Saus tomat */}
          <circle cx="120" cy="120" r="56" fill="#E35542" stroke={ZIV_INK} strokeWidth="2.4" />
          {/* Keju meleleh */}
          <circle cx="120" cy="120" r="49" fill="#FFD966" stroke="#E5A21B" strokeWidth="2" />
          {/* Garis potong */}
          <path d="M120 68v104M68 120h104M83 83l74 74M157 83l-74 74" stroke="#E0A12E" strokeWidth="2.2" opacity="0.65" />
        </g>
      );
    case 'noodle':
      return (
        <g>
          <circle cx="120" cy="120" r="66" fill={recipe.bowlColor} stroke={ZIV_INK} strokeWidth="3.8" />
          <circle cx="120" cy="120" r="54" fill={bodyColor} stroke={ZIV_INK} strokeWidth="2.6" />
          {/* Untaian mie melingkar */}
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M76 ${96 + i * 16}c14-12 28 12 44 0s30-12 44 0`}
              fill="none"
              stroke="#FFE68C"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <path
              key={`o-${i}`}
              d={`M76 ${96 + i * 16}c14-12 28 12 44 0s30-12 44 0`}
              fill="none"
              stroke="#C98A2B"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          ))}
        </g>
      );
    case 'pancake':
      return (
        <g>
          <ellipse cx="120" cy="144" rx="64" ry="26" fill={lerpHex(bodyColor, '#B87528', 0.25)} stroke={ZIV_INK} strokeWidth="3.4" />
          <ellipse cx="120" cy="126" rx="60" ry="26" fill={bodyColor} stroke={ZIV_INK} strokeWidth="3.4" />
          <ellipse cx="120" cy="106" rx="54" ry="25" fill={lerpHex(bodyColor, '#FFE08A', 0.24)} stroke={ZIV_INK} strokeWidth="3.4" />
          {/* Siram madu meleleh */}
          <path d="M84 96c16-8 56-8 72 0 12 8 10 22 2 24-6 1-8-10-16-8-8 2-6 18-16 18s-8-16-18-16-12 12-20 8c-10-4-12-18-4-26Z" fill={sauce.fill} stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="108" y="88" width="24" height="16" rx="4" fill="#FFF08A" stroke={ZIV_INK} strokeWidth="2.4" />
        </g>
      );
    case 'cupcake':
      return (
        <g>
          {/* Kertas mangkuk */}
          <path d="M74 128h92l-12 48a10 10 0 0 1-10 8H96a10 10 0 0 1-10-8l-12-48Z" fill="#F29BC2" stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M92 128l6 56M120 128v56M148 128l-6 56" stroke="#C96494" strokeWidth="2.6" />
          {/* Kue */}
          <ellipse cx="120" cy="122" rx="50" ry="22" fill={bodyColor} stroke={ZIV_INK} strokeWidth="3.2" />
          {/* Krim frosting tebal */}
          <path d="M68 120c-8-16 4-36 22-36 6-18 22-26 30-34 8 8 24 16 30 34 18 0 30 20 22 36-10 14-94 14-104 0Z" fill={sauce.fill} stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M88 106c12 8 52 8 64 0" stroke={sauce.highlight} strokeWidth="5" strokeLinecap="round" opacity="0.7" fill="none" />
        </g>
      );
    case 'icecream':
      return (
        <g>
          {/* Mangkuk es krim */}
          <path d="M68 136h104l-14 36a14 14 0 0 1-13 9H95a14 14 0 0 1-13-9l-14-36Z" fill={recipe.bowlColor} stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" />
          {/* 3 scoop es krim pelangi */}
          <circle cx="90" cy="122" r="30" fill="#FFE8A6" stroke={ZIV_INK} strokeWidth="3.2" />
          <circle cx="150" cy="122" r="30" fill="#9CE0FA" stroke={ZIV_INK} strokeWidth="3.2" />
          <circle cx="120" cy="96" r="34" fill={bodyColor} stroke={ZIV_INK} strokeWidth="3.4" />
          {/* Saus beri */}
          <path d="M90 88c14-14 46-14 60 0 6 8 4 20-4 20-6 0-8-8-14-6s-6 14-14 14-8-14-16-12c-8 2-12-8-12-16Z" fill={sauce.fill} stroke={ZIV_INK} strokeWidth="2.4" />
        </g>
      );
    case 'bento':
      return (
        <g>
          {/* Kotak bento hangat */}
          <rect x="48" y="64" width="144" height="114" rx="22" fill="#4CB383" stroke={ZIV_INK} strokeWidth="4" />
          <rect x="58" y="74" width="124" height="94" rx="14" fill="#FFF7E4" stroke={ZIV_INK} strokeWidth="2.6" />
          {/* Sekat nasi wajah kelinci */}
          <circle cx="102" cy="126" r="32" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.8" />
          <ellipse cx="90" cy="88" rx="9" ry="18" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.4" transform="rotate(-12 90 88)" />
          <ellipse cx="114" cy="88" rx="9" ry="18" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.4" transform="rotate(12 114 88)" />
          <circle cx="92" cy="124" r="3" fill={ZIV_INK} />
          <circle cx="112" cy="124" r="3" fill={ZIV_INK} />
          <ellipse cx="83" cy="131" rx="5" ry="3" fill="#FF9AA2" opacity="0.8" />
          <ellipse cx="121" cy="131" rx="5" ry="3" fill="#FF9AA2" opacity="0.8" />
          <path d="M97 132c3 3 7 3 10 0" stroke={ZIV_INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* Sekat lauk kanan */}
          <circle cx="154" cy="104" r="16" fill="#59BD58" stroke={ZIV_INK} strokeWidth="2.2" />
          <circle cx="156" cy="142" r="15" fill="#F7852E" stroke={ZIV_INK} strokeWidth="2.2" />
        </g>
      );
    case 'cake':
      return (
        <g>
          {/* Kue tart 2 tingkat */}
          <rect x="60" y="114" width="120" height="58" rx="12" fill={bodyColor} stroke={ZIV_INK} strokeWidth="3.5" />
          <path d="M60 122c0-10 120-10 120 0v14c-8 10-16 0-24 6s-14 14-24 4-16-8-24 4-16 8-24-4-16-4-24-10v-14Z" fill={sauce.fill} stroke={ZIV_INK} strokeWidth="2.6" />
          <ellipse cx="120" cy="114" rx="60" ry="22" fill={sauce.fill} stroke={ZIV_INK} strokeWidth="3.4" />
          <ellipse cx="120" cy="108" rx="42" ry="15" fill="#FFF7EB" stroke={ZIV_INK} strokeWidth="2.2" opacity="0.9" />
          {/* Lilin kecil */}
          <rect x="115" y="70" width="10" height="28" rx="4" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M120 53c5 6 7 10 7 13a7 7 0 1 1-14 0c0-3 2-7 7-13Z" fill="#FF8C3B" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="120" cy="65" r="3" fill="#FFF3A8" />
        </g>
      );
  }
};

export const DishArt: React.FC<DishArtProps> = ({
  recipe,
  doneness = 1,
  decorations = [],
  showPlate = true,
  sparkle = false,
  className
}) => {
  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '1 / 1',
        display: 'block'
      }}
    >
      <svg
        viewBox="0 0 240 240"
        style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}
        aria-hidden="true"
      >
        {/* Bayangan lembut piring */}
        {showPlate && (
          <>
            <ellipse cx="120" cy="132" rx="108" ry="102" fill="rgba(74, 44, 29, 0.14)" />
            <circle cx="120" cy="120" r="106" fill={recipe.plateRim} stroke={ZIV_INK} strokeWidth="4.2" />
            <circle cx="120" cy="120" r="90" fill={recipe.plateColor} stroke={ZIV_INK} strokeWidth="2.6" opacity="0.98" />
            <circle cx="120" cy="120" r="80" fill="none" stroke={recipe.plateRim} strokeWidth="2" strokeDasharray="6 8" opacity="0.55" />
          </>
        )}

        <DishBaseShape recipe={recipe} doneness={doneness} />

        {sparkle && (
          <g fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.6">
            <path d="M44 46l4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" />
            <path d="M196 52l3.2 8 8 3.2-8 3.2-3.2 8-3.2-8-8-3.2 8-3.2 3.2-8Z" />
            <path d="M188 184l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z" />
          </g>
        )}
      </svg>

      {/* Lapisan hiasan bebas anak (persis sama saat menghias & di Buku Resep!) */}
      {decorations.length > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none'
          }}
        >
          {decorations.map((dec) => (
            <div
              key={dec.id}
              style={{
                position: 'absolute',
                left: `${dec.xPct}%`,
                top: `${dec.yPct}%`,
                width: '19%',
                height: '19%',
                transform: `translate(-50%, -50%) scale(${dec.scale}) rotate(${dec.rotation}deg)`,
                filter: 'drop-shadow(0 2px 3px rgba(74, 44, 29, 0.25))'
              }}
            >
              <ToppingArt id={dec.topping} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
