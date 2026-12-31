/* ZivPlay — Kebun Bunga Zivi: ilustrasi SVG lokal 12 bunga, tahap tumbuh, kupu-kupu & buket */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import { FLOWER_MAP, RIBBON_COLORS, WRAP_COLORS } from '../logic/gardenData';
import type {
  BouquetCharmId,
  FlowerDef,
  FlowerId,
  GrowthStage,
  PlacedBouquetItem,
  RibbonColorId,
  WrapColorId
} from '../logic/types';

export const FlowerHeadSvg: React.FC<{ flower: FlowerDef; size?: number }> = ({ flower }) => {
  const { petalColor, petalShade, centerColor, shape } = flower;

  if (shape === 'tulip') {
    return (
      <g>
        <path d="M20 38c-10-4-14-14-12-26 6 3 9 6 12 10 3-4 6-7 12-10 2 12-2 22-12 26Z" fill={petalColor} stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M20 38c-4-7-4-16 0-26 4 10 4 19 0 26Z" fill={petalShade} opacity="0.32" />
      </g>
    );
  }
  if (shape === 'sunflower') {
    return (
      <g>
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={i} cx="20" cy="7" rx="4.2" ry="7.5" fill={petalColor} stroke={ZIV_INK} strokeWidth="1.5" transform={`rotate(${i * 30} 20 20)`} />
        ))}
        <circle cx="20" cy="20" r="8.5" fill={centerColor} stroke={ZIV_INK} strokeWidth="2" />
        <circle cx="17.5" cy="18" r="1.4" fill="#FFD147" opacity="0.55" />
        <circle cx="22.5" cy="21" r="1.4" fill="#FFD147" opacity="0.55" />
      </g>
    );
  }
  if (shape === 'rose') {
    return (
      <g>
        <circle cx="20" cy="20" r="13" fill={petalColor} stroke={ZIV_INK} strokeWidth="2.2" />
        <path d="M12 20c0-5 4-8 8-8s8 3 8 8-4 8-8 8-6-2-6-5 2-5 5-5 4 2 4 4" fill="none" stroke={petalShade} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="20" cy="20" r="2.8" fill={centerColor} />
      </g>
    );
  }
  if (shape === 'spike') {
    return (
      <g>
        <ellipse cx="20" cy="10" rx="5.5" ry="5" fill={petalColor} stroke={ZIV_INK} strokeWidth="1.7" />
        <ellipse cx="14" cy="18" rx="5.5" ry="4.5" fill={petalColor} stroke={ZIV_INK} strokeWidth="1.7" />
        <ellipse cx="26" cy="18" rx="5.5" ry="4.5" fill={petalColor} stroke={ZIV_INK} strokeWidth="1.7" />
        <ellipse cx="15" cy="27" rx="5.2" ry="4.2" fill={petalShade} stroke={ZIV_INK} strokeWidth="1.7" />
        <ellipse cx="25" cy="27" rx="5.2" ry="4.2" fill={petalShade} stroke={ZIV_INK} strokeWidth="1.7" />
      </g>
    );
  }
  if (shape === 'rainbow') {
    const colors = ['#EF5B6E', '#F7933B', '#FFD147', '#6BB858', '#4BA4F2', '#9E7AE0'];
    return (
      <g>
        {colors.map((col, i) => (
          <circle key={col} cx={20 + Math.cos((i * Math.PI) / 3) * 9.5} cy={20 + Math.sin((i * Math.PI) / 3) * 9.5} r="6.5" fill={col} stroke={ZIV_INK} strokeWidth="1.8" />
        ))}
        <circle cx="20" cy="20" r="6.5" fill={centerColor} stroke={ZIV_INK} strokeWidth="2" />
      </g>
    );
  }
  if (shape === 'lotus') {
    return (
      <g>
        <ellipse cx="11" cy="24" rx="7" ry="11" transform="rotate(-38 11 24)" fill={petalShade} stroke={ZIV_INK} strokeWidth="1.8" />
        <ellipse cx="29" cy="24" rx="7" ry="11" transform="rotate(38 29 24)" fill={petalShade} stroke={ZIV_INK} strokeWidth="1.8" />
        <ellipse cx="20" cy="19" rx="7" ry="13" fill={petalColor} stroke={ZIV_INK} strokeWidth="2" />
        <circle cx="20" cy="24" r="4.5" fill={centerColor} stroke={ZIV_INK} strokeWidth="1.6" />
      </g>
    );
  }
  const petalCount = shape === 'daisy' || shape === 'cosmos' ? 8 : shape === 'marigold' ? 10 : 5;
  return (
    <g>
      {Array.from({ length: petalCount }, (_, i) => {
        const ang = (i * 360) / petalCount;
        return (
          <ellipse
            key={i}
            cx="20"
            cy="10"
            rx={petalCount > 6 ? 4.4 : 6.4}
            ry={petalCount > 6 ? 7.5 : 8}
            fill={i % 2 === 0 ? petalColor : petalShade}
            stroke={ZIV_INK}
            strokeWidth="1.7"
            transform={`rotate(${ang} 20 20)`}
          />
        );
      })}
      <circle cx="20" cy="20" r="6.2" fill={centerColor} stroke={ZIV_INK} strokeWidth="2" />
    </g>
  );
};

export const FlowerIconArt: React.FC<{ flowerId: FlowerId; withStem?: boolean }> = ({
  flowerId,
  withStem = false
}) => {
  const flower = FLOWER_MAP[flowerId];
  return (
    <svg viewBox="0 0 40 48" fill="none" aria-hidden="true" style={{ width: '100%', height: '100%' }}>
      {withStem && (
        <>
          <path d="M20 24v21" stroke="#4D9E43" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 35c-7 0-10-4-10-7 5 0 8 2 10 7ZM20 32c7 0 10-4 10-7-5 0-8 2-10 7Z" fill="#6BB858" stroke="#2F6E27" strokeWidth="1.5" strokeLinejoin="round" />
        </>
      )}
      <g transform={withStem ? 'translate(0 0)' : 'translate(0 4)'}>
        <FlowerHeadSvg flower={flower} />
      </g>
    </svg>
  );
};

export const GrowthFlowerArt: React.FC<{ flowerId: FlowerId; stage: GrowthStage }> = ({
  flowerId,
  stage
}) => {
  const flower = FLOWER_MAP[flowerId];
  return (
    <svg viewBox="0 0 64 76" fill="none" aria-hidden="true" style={{ width: '100%', height: '100%' }}>
      {/* Gundukan tanah */}
      <ellipse cx="32" cy="64" rx="22" ry="8" fill="#7A5236" stroke={ZIV_INK} strokeWidth="2.4" />

      {stage === 'seed' && (
        <g>
          <ellipse cx="27" cy="59" rx="4" ry="2.8" fill="#F2D18A" stroke={ZIV_INK} strokeWidth="1.6" />
          <ellipse cx="36" cy="60" rx="4" ry="2.8" fill="#F2D18A" stroke={ZIV_INK} strokeWidth="1.6" />
        </g>
      )}

      {stage === 'sprout' && (
        <g>
          <path d="M32 62V46" stroke="#53AD47" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M32 49c-9-1-12-7-11-11 6 0 10 3 11 11ZM32 49c9-1 12-7 11-11-6 0-10 3-11 11Z" fill="#7AD463" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}

      {stage === 'bud' && (
        <g>
          <path d="M32 62V30" stroke="#4A9E40" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M32 48c-10-1-13-7-12-11 6 0 10 3 12 11ZM32 44c10-1 13-7 12-11-6 0-10 3-12 11Z" fill="#6EC75B" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="32" cy="24" rx="8.5" ry="11" fill={flower.petalColor} stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M25 32c2-3 12-3 14 0" fill="#6EC75B" stroke={ZIV_INK} strokeWidth="1.8" />
        </g>
      )}

      {stage === 'bloom' && (
        <g>
          <path d="M32 62V26" stroke="#45963B" strokeWidth="4.8" strokeLinecap="round" />
          <path d="M32 50c-12-1-15-8-14-12 7 0 12 4 14 12ZM32 45c12-1 15-8 14-12-7 0-12 4-14 12Z" fill="#6EC75B" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <g transform="translate(8 0) scale(1.2)">
            <FlowerHeadSvg flower={flower} />
          </g>
        </g>
      )}
    </svg>
  );
};

export const ButterflySvg: React.FC<{ color?: string }> = ({ color = '#FFB833' }) => (
  <svg viewBox="0 0 40 36" fill="none" aria-hidden="true" style={{ width: '100%', height: '100%' }}>
    <ellipse cx="12" cy="14" rx="8.5" ry="6.5" fill={color} stroke={ZIV_INK} strokeWidth="2.1" />
    <ellipse cx="28" cy="14" rx="8.5" ry="6.5" fill={color} stroke={ZIV_INK} strokeWidth="2.1" />
    <ellipse cx="13" cy="23" rx="6" ry="5" fill="#FFF1C2" stroke={ZIV_INK} strokeWidth="1.9" />
    <ellipse cx="27" cy="23" rx="6" ry="5" fill="#FFF1C2" stroke={ZIV_INK} strokeWidth="1.9" />
    <circle cx="11" cy="13" r="2.2" fill="#FFFDF6" opacity="0.7" />
    <circle cx="29" cy="13" r="2.2" fill="#FFFDF6" opacity="0.7" />
    <rect x="18.2" y="9" width="3.6" height="18" rx="1.8" fill={ZIV_INK} />
    <path d="M19 10l-3.5-5M21 10l3.5-5" stroke={ZIV_INK} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const CharmArt: React.FC<{ id: BouquetCharmId }> = ({ id }) => {
  switch (id) {
    case 'leaf':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M7 29C7 14 17 7 29 7c0 12-7 22-22 22Z" fill="#6BB858" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M9 27c5-6 10-10 17-15" stroke="#2F6E27" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'fern':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 31V7" stroke="#3B8239" strokeWidth="3" strokeLinecap="round" />
          <path d="M18 11l-7-3M18 11l7-3M18 17l-8-3M18 17l8-3M18 23l-7-3M18 23l7-3" stroke="#6EC75B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'baby-breath':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 30V14M18 20l-7-5M18 18l8-4" stroke="#53AD47" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="18" cy="11" r="4.2" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="1.6" />
          <circle cx="11" cy="14" r="3.8" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="1.6" />
          <circle cx="26" cy="13" r="3.8" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="1.6" />
        </svg>
      );
    case 'butterfly':
      return <ButterflySvg color="#FF8AB8" />;
    case 'heart-tag':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 30s-10-6.5-10-14a6 6 0 0 1 10-4 6 6 0 0 1 10 4c0 7.5-10 14-10 14Z" fill="#EF5B6E" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 5l3 9.5L30.5 18 21 21.5 18 31l-3-9.5L5.5 18 15 14.5 18 5Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
  }
};

export const BouquetArt: React.FC<{
  wrapColor: WrapColorId;
  ribbonColor: RibbonColorId;
  items: PlacedBouquetItem[];
  className?: string;
}> = ({ wrapColor, ribbonColor, items, className }) => {
  const wrap = WRAP_COLORS[wrapColor];
  const ribbon = RIBBON_COLORS[ribbonColor];

  return (
    <div className={className} style={{ position: 'relative', width: '100%', aspectRatio: '220 / 240' }}>
      <svg viewBox="0 0 220 240" fill="none" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
        {/* Kertas bungkus belakang */}
        <path d="M28 72L110 22l82 50-50 144H78L28 72Z" fill={wrap.fold} stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" />
        {/* Lipatan dalam */}
        <path d="M40 74L110 38l70 36-44 134H84L40 74Z" fill={wrap.rim} opacity="0.88" />
        {/* Tangkai */}
        <path d="M110 218V122M96 218l-18-88M124 218l18-88" stroke="#4D9E43" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
      </svg>

      {/* Bunga & hiasan yang disusun bebas anak */}
      {items.map((it) => (
        <span
          key={it.id}
          style={{
            position: 'absolute',
            left: `${it.xPct}%`,
            top: `${it.yPct}%`,
            width: it.kind === 'flower' ? '26%' : '18%',
            aspectRatio: '1 / 1',
            transform: `translate(-50%, -50%) scale(${it.scale}) rotate(${it.rotation}deg)`,
            pointerEvents: 'none'
          }}
        >
          {it.kind === 'flower' ? (
            <FlowerIconArt flowerId={it.itemId as FlowerId} />
          ) : (
            <CharmArt id={it.itemId as BouquetCharmId} />
          )}
        </span>
      ))}

      {/* Kertas bungkus depan & pita */}
      <svg
        viewBox="0 0 220 240"
        fill="none"
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <path d="M42 126l68 24 68-24-40 94H82l-40-94Z" fill={wrap.main} stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M42 126l68 24-28 70-40-94Z" fill={wrap.rim} opacity="0.35" />
        {/* Pita ikat */}
        <rect x="74" y="168" width="72" height="16" rx="8" fill={ribbon.fill} stroke={ZIV_INK} strokeWidth="2.8" />
        <path d="M110 176l-24-12c-7-3-13 3-9 10l33 2ZM110 176l24-12c7-3 13 3 9 10l-33 2Z" fill={ribbon.fill} stroke={ZIV_INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M104 184l-14 28M116 184l14 28" stroke={ribbon.shade} strokeWidth="6" strokeLinecap="round" />
        <circle cx="110" cy="176" r="7" fill={ribbon.shade} stroke={ZIV_INK} strokeWidth="2.2" />
      </svg>
    </div>
  );
};
