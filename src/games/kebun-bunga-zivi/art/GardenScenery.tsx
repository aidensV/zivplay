/* ZivPlay — Kebun Bunga Zivi: latar kebun pagi cerah dengan pagar putih & bukit hijau */
import React, { useId } from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';

export const GardenScenery: React.FC<{ skyTop: string; skyBottom: string; accent: string }> = ({
  skyTop,
  skyBottom,
  accent
}) => {
  const sid = useId().replace(/:/g, '');
  const skyId = `gsky-${sid}`;

  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
      </defs>

      <rect width="1440" height="900" fill={`url(#${skyId})`} />

      {/* Matahari hangat */}
      <g transform="translate(1260 135)">
        <circle r="108" fill="#FFF9CF" opacity="0.34" />
        <circle r="68" fill="#FFE87A" opacity="0.52" />
        <circle r="44" fill="#FFD147" />
      </g>

      {/* Awan lembut */}
      <g fill="#FFFDF7" opacity="0.9">
        <ellipse cx="240" cy="145" rx="64" ry="26" />
        <circle cx="206" cy="135" r="24" />
        <circle cx="242" cy="118" r="32" />
        <circle cx="282" cy="136" r="22" />
      </g>
      <g fill="#FFFDF7" opacity="0.82">
        <ellipse cx="860" cy="120" rx="52" ry="22" />
        <circle cx="832" cy="112" r="20" />
        <circle cx="864" cy="96" r="28" />
        <circle cx="896" cy="113" r="19" />
      </g>

      {/* Bukit hijau */}
      <path d="M-20 590Q340 460 720 560T1460 510V900H-20Z" fill="#A6E080" />

      {/* Pagar kayu putih lembut */}
      <g opacity="0.85">
        <rect x="0" y="592" width="1440" height="16" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.5" />
        <rect x="0" y="638" width="1440" height="16" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.5" />
        {Array.from({ length: 18 }, (_, i) => {
          const x = i * 84 + 12;
          return (
            <path
              key={i}
              d={`M${x} 568l18-16 18 16v112h-36V568Z`}
              fill="#FFFDF6"
              stroke={ZIV_INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          );
        })}
      </g>

      {/* Halaman rumput depan */}
      <path d="M-20 676Q400 620 840 672T1460 648V900H-20Z" fill="#77C95B" />
      <path d="M0 785Q720 735 1440 785V900H0Z" fill="#5EB548" />

      {/* Kelopak bunga kecil melayang hias */}
      <g opacity="0.72">
        <circle cx="140" cy="720" r="9" fill={accent} /><circle cx="140" cy="720" r="3.6" fill="#FFE866" />
        <circle cx="290" cy="755" r="7" fill="#FFFDF6" /><circle cx="290" cy="755" r="3" fill="#FFD147" />
        <circle cx="1180" cy="712" r="9" fill={accent} /><circle cx="1180" cy="712" r="3.6" fill="#FFE866" />
        <circle cx="1320" cy="748" r="8" fill="#FFFDF6" /><circle cx="1320" cy="748" r="3.2" fill="#FFD147" />
      </g>
    </svg>
  );
};
