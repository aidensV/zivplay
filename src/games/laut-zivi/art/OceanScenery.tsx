/* ZivPlay — Laut Zivi: latar bawah laut SVG berlapis & peta 12 lokasi */
import React, { useId } from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import { GARDEN_THEMES, REGIONS, ZONES } from '../logic/oceanData';
import type { GardenThemeId, OceanRegionId } from '../logic/types';
import styles from '../styles/lautZivi.module.css';

export const OceanBackdrop: React.FC<{
  regionId?: OceanRegionId;
  gardenTheme?: GardenThemeId;
  clarity?: number; // 0..1 untuk tahap bersih-bersih laut
}> = ({ regionId = 'laguna', gardenTheme, clarity = 1 }) => {
  const sid = useId().replace(/:/g, '');
  const gradId = `ow-${sid}`;
  const theme = gardenTheme ? GARDEN_THEMES[gardenTheme] : null;
  const reg = REGIONS[regionId];

  const topColor = theme ? theme.top : reg.skyTop;
  const midColor = theme ? theme.mid : reg.waterMid;
  const deepColor = theme ? theme.deep : reg.waterDeep;
  const sandColor = theme ? theme.sand : reg.sandLight;
  const sandDark = reg.sandDark;
  const rayColor = reg.rayColor;
  const hazeOpacity = Math.max(0, Math.min(0.4, (1 - clarity) * 0.4));

  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={topColor} />
          <stop offset="52%" stopColor={midColor} />
          <stop offset="100%" stopColor={deepColor} />
        </linearGradient>
      </defs>

      <rect width="1440" height="900" fill={`url(#${gradId})`} />

      {/* Sinar matahari lembut menembus air */}
      <g opacity="0.24" className={styles.rayDrift}>
        <polygon points="180,0 320,0 520,900 280,900" fill={rayColor} />
        <polygon points="560,0 740,0 920,900 640,900" fill={rayColor} />
        <polygon points="980,0 1160,0 1320,900 1060,900" fill={rayColor} />
      </g>

      {/* Siluet ombak permukaan */}
      <path
        d="M0 44 Q180 18 360 44 T720 44 T1080 44 T1440 44 V0 H0 Z"
        fill="#FFFFFF"
        opacity="0.28"
      />

      {/* Terumbu jauh */}
      <path
        d="M-20 690 Q240 590 520 660 T1060 630 T1460 650 V900 H-20 Z"
        fill={deepColor}
        opacity="0.46"
      />

      {/* Bukit pasir bawah */}
      <path
        d="M-20 756 Q340 690 740 748 T1460 718 V900 H-20 Z"
        fill={sandDark}
      />
      <path
        d="M-20 792 Q360 738 780 786 T1460 760 V900 H-20 Z"
        fill={sandColor}
      />

      {/* Lamun lembut di pinggir */}
      <g className={styles.kelpSwayA} opacity="0.72">
        <path d="M88 830 Q68 720 98 630 Q114 585 104 548" stroke="#39A878" strokeWidth="22" strokeLinecap="round" fill="none" />
        <path d="M134 840 Q154 740 130 660" stroke="#52C488" strokeWidth="18" strokeLinecap="round" fill="none" />
      </g>
      <g className={styles.kelpSwayB} opacity="0.7">
        <path d="M1310 830 Q1334 720 1302 628 Q1286 580 1296 544" stroke="#39A878" strokeWidth="22" strokeLinecap="round" fill="none" />
        <path d="M1264 844 Q1244 742 1268 670" stroke="#52C488" strokeWidth="18" strokeLinecap="round" fill="none" />
      </g>

      {/* Gelembung lembut naik */}
      <g fill="#E8FCFF" opacity="0.55">
        <circle className={styles.bubbleFloatA} cx="210" cy="640" r="12" />
        <circle className={styles.bubbleFloatB} cx="490" cy="700" r="9" />
        <circle className={styles.bubbleFloatA} cx="860" cy="660" r="14" />
        <circle className={styles.bubbleFloatB} cx="1180" cy="690" r="10" />
        <circle className={styles.bubbleFloatA} cx="1040" cy="520" r="7" />
        <circle className={styles.bubbleFloatB} cx="340" cy="500" r="8" />
      </g>

      {/* Kabut air kusam yang makin jernih saat sampah dibersihkan */}
      {hazeOpacity > 0.01 && (
        <rect width="1440" height="900" fill="#5D6F6A" opacity={hazeOpacity} />
      )}
    </svg>
  );
};

export const OceanMapPath: React.FC = () => {
  const d = ZONES.map((z, idx) => `${idx === 0 ? 'M' : 'L'} ${z.mapX * 10} ${z.mapY * 4}`).join(' ');
  return (
    <svg
      viewBox="0 0 1000 400"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none'
      }}
    >
      <path
        d={d}
        fill="none"
        stroke="#FFFDF6"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="16 14"
        opacity="0.72"
      />
      <path
        d={d}
        fill="none"
        stroke={ZIV_INK}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="16 14"
        opacity="0.4"
      />
    </svg>
  );
};
