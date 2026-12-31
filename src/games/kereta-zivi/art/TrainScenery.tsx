/* ZivPlay — Kereta Jelajah Zivi: 12 latar pemandangan stasiun SVG lokal (luring) */
import React, { useId } from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { StationDef } from '../logic/types';

const StationLandmarks: React.FC<{ station: StationDef }> = ({ station }) => {
  switch (station.id) {
    case 'desa':
      return (
        <g>
          {/* rumah merah & kincir angin */}
          <g transform="translate(150 510)">
            <rect x="0" y="34" width="90" height="62" rx="6" fill="#FFF3D6" stroke={ZIV_INK} strokeWidth="3.2" />
            <path d="M-12 38L45 -10L102 38Z" fill="#E45340" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
            <rect x="33" y="58" width="24" height="38" rx="4" fill="#9A6035" stroke={ZIV_INK} strokeWidth="2.6" />
            <rect x="12" y="48" width="16" height="16" rx="3" fill="#98DDFB" stroke={ZIV_INK} strokeWidth="2.2" />
            <rect x="62" y="48" width="16" height="16" rx="3" fill="#98DDFB" stroke={ZIV_INK} strokeWidth="2.2" />
          </g>
          <g transform="translate(1220 465)">
            <path d="M18 140L32 25L64 25L78 140Z" fill="#FFF3D6" stroke={ZIV_INK} strokeWidth="3.2" />
            <path d="M26 28L48 6L70 28Z" fill="#E45340" stroke={ZIV_INK} strokeWidth="3" />
            <g transform="translate(48 44)">
              <rect x="-5" y="-56" width="10" height="112" rx="4" fill="#D59A54" stroke={ZIV_INK} strokeWidth="2.5" />
              <rect x="-56" y="-5" width="112" height="10" rx="4" fill="#D59A54" stroke={ZIV_INK} strokeWidth="2.5" />
              <circle r="10" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.5" />
            </g>
          </g>
        </g>
      );
    case 'kebun-buah':
      return (
        <g>
          {[140, 290, 1140, 1290].map((x, idx) => (
            <g key={x} transform={`translate(${x} ${idx % 2 === 0 ? 500 : 525})`}>
              <rect x="-11" y="30" width="22" height="72" rx="7" fill="#9C6032" stroke={ZIV_INK} strokeWidth="3" />
              <circle cx="0" cy="14" r="46" fill="#5CB648" stroke={ZIV_INK} strokeWidth="3" />
              <circle cx="-16" cy="2" r="9" fill={idx % 2 === 0 ? '#E84D3D' : '#F28630'} stroke={ZIV_INK} strokeWidth="2" />
              <circle cx="18" cy="18" r="9" fill={idx % 2 === 0 ? '#E84D3D' : '#F28630'} stroke={ZIV_INK} strokeWidth="2" />
              <circle cx="4" cy="-14" r="8" fill={idx % 2 === 0 ? '#F2C138' : '#E84D3D'} stroke={ZIV_INK} strokeWidth="2" />
            </g>
          ))}
        </g>
      );
    case 'sawah':
      return (
        <g>
          {/* teras sawah bergelombang */}
          <path d="M-20 640Q360 580 760 635T1460 605" fill="none" stroke="#FFF0A8" strokeWidth="6" opacity="0.55" />
          <path d="M-20 700Q420 640 840 695T1460 665" fill="none" stroke="#FFF0A8" strokeWidth="6" opacity="0.5" />
          {/* orang-orangan sawah */}
          <g transform="translate(1210 520)">
            <rect x="-4" y="20" width="8" height="90" fill="#8A5226" stroke={ZIV_INK} strokeWidth="2.5" />
            <rect x="-38" y="36" width="76" height="8" rx="4" fill="#8A5226" stroke={ZIV_INK} strokeWidth="2.5" />
            <path d="M-20 34H20L26 78H-26Z" fill="#E64D3E" stroke={ZIV_INK} strokeWidth="2.6" />
            <circle cx="0" cy="12" r="18" fill="#F2D48E" stroke={ZIV_INK} strokeWidth="2.8" />
            <path d="M-30 2L0 -24L30 2Z" fill="#E0A526" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          </g>
        </g>
      );
    case 'sungai':
      return (
        <g>
          {/* sungai berkilau */}
          <path d="M0 705Q360 675 720 715T1440 695V900H0Z" fill="#42ACE0" opacity="0.88" />
          <path d="M120 745h90M420 770h110M980 742h95M1210 772h85" stroke="#CFF0FF" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
          {/* lengkung jembatan kayu jauh */}
          <g transform="translate(130 560)">
            <path d="M0 90Q140 20 280 90" fill="none" stroke="#9C6032" strokeWidth="18" strokeLinecap="round" />
            <path d="M0 90Q140 20 280 90" fill="none" stroke={ZIV_INK} strokeWidth="4" />
          </g>
        </g>
      );
    case 'hutan':
      return (
        <g>
          {[95, 200, 310, 1140, 1245, 1345].map((x, idx) => (
            <g key={x} transform={`translate(${x} ${idx % 2 === 0 ? 450 : 485})`}>
              <rect x="-10" y="95" width="20" height="65" rx="4" fill="#7D4C2A" stroke={ZIV_INK} strokeWidth="2.8" />
              <path d="M0 -10L-46 58H46Z" fill="#328751" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M0 24L-54 94H54Z" fill="#3D9D5F" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M0 58L-62 126H62Z" fill="#4FB370" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
            </g>
          ))}
        </g>
      );
    case 'danau':
      return (
        <g>
          <path d="M0 680Q720 635 1440 685V900H0Z" fill="#48A8C9" />
          {[220, 420, 1080, 1240].map((x, idx) => (
            <g key={x} transform={`translate(${x} ${735 + (idx % 2) * 35})`}>
              <ellipse cx="0" cy="8" rx="34" ry="12" fill="#5AC268" stroke={ZIV_INK} strokeWidth="2.4" />
              <circle cx="0" cy="-2" r="10" fill="#F995B5" stroke={ZIV_INK} strokeWidth="2" />
              <circle cx="-10" cy="1" r="8" fill="#F5739C" stroke={ZIV_INK} strokeWidth="1.8" />
              <circle cx="10" cy="1" r="8" fill="#F5739C" stroke={ZIV_INK} strokeWidth="1.8" />
            </g>
          ))}
        </g>
      );
    case 'pantai':
      return (
        <g>
          {/* laut */}
          <path d="M0 590Q360 570 720 595T1440 580V710H0Z" fill="#33AEE0" />
          <path d="M80 620h100M520 635h130M960 618h120" stroke="#D5F5FF" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
          {/* mercusuar */}
          <g transform="translate(1210 420)">
            <path d="M18 190L32 50H66L80 190Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="3.2" />
            <path d="M26 115H72L75 142H23Z" fill="#E64D3E" />
            <path d="M29 74H69L71 96H27Z" fill="#E64D3E" />
            <rect x="28" y="26" width="42" height="24" rx="4" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.8" />
            <path d="M22 28L49 0L76 28Z" fill="#E64D3E" stroke={ZIV_INK} strokeWidth="3" />
          </g>
          {/* pohon kelapa */}
          <g transform="translate(160 470)">
            <path d="M20 170Q35 90 10 20" fill="none" stroke="#9C6032" strokeWidth="18" strokeLinecap="round" />
            <path d="M10 22Q-40 10 -64 46" fill="none" stroke="#45A84A" strokeWidth="14" strokeLinecap="round" />
            <path d="M10 22Q60 8 82 44" fill="none" stroke="#5BC256" strokeWidth="14" strokeLinecap="round" />
            <path d="M10 22Q-15 -26 42 -30" fill="none" stroke="#62CA58" strokeWidth="12" strokeLinecap="round" />
          </g>
        </g>
      );
    case 'gunung':
      return (
        <g>
          {/* pelangi pastel */}
          <g opacity="0.72" transform="translate(720 620)">
            {['#FF6B6B', '#FFB347', '#FFE066', '#6BCB77', '#4D96FF', '#9B72CF'].map((color, i) => (
              <path
                key={color}
                d={`M${-(420 - i * 24)} 0A${420 - i * 24} ${420 - i * 24} 0 0 1 ${420 - i * 24} 0`}
                fill="none"
                stroke={color}
                strokeWidth="22"
              />
            ))}
          </g>
        </g>
      );
    case 'gurun':
      return (
        <g>
          {[180, 1180, 1300].map((x, idx) => (
            <g key={x} transform={`translate(${x} ${idx === 1 ? 470 : 500})`}>
              <rect x="-18" y="0" width="36" height="145" rx="18" fill="#4EB06B" stroke={ZIV_INK} strokeWidth="3" />
              <path d="M-18 65H-42V32" fill="none" stroke="#4EB06B" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M18 52H42V18" fill="none" stroke="#4EB06B" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="0" cy="-2" r="10" fill="#FF7EA2" stroke={ZIV_INK} strokeWidth="2" />
            </g>
          ))}
        </g>
      );
    case 'salju':
      return (
        <g>
          {/* puncak salju */}
          <path d="M40 620L240 310L440 620Z" fill="#B6D3EA" stroke={ZIV_INK} strokeWidth="3" strokeOpacity="0.22" />
          <path d="M178 406L240 310L302 406L270 390L240 412L210 390Z" fill="#FFFFFF" />
          <path d="M1010 620L1220 290L1430 620Z" fill="#B6D3EA" stroke={ZIV_INK} strokeWidth="3" strokeOpacity="0.22" />
          <path d="M1156 392L1220 290L1284 392L1250 374L1220 398L1190 374Z" fill="#FFFFFF" />
          {[140, 260, 420, 960, 1140, 1280].map((x, idx) => (
            <circle key={x} cx={x} cy={140 + (idx % 3) * 85} r="8" fill="#FFFFFF" opacity="0.85" />
          ))}
        </g>
      );
    case 'kota-warna':
      return (
        <g>
          {[
            { x: 90, w: 92, h: 150, c: '#F57A6C' },
            { x: 190, w: 80, h: 190, c: '#FFD147' },
            { x: 1120, w: 90, h: 175, c: '#54B7E8' },
            { x: 1220, w: 96, h: 140, c: '#9F7AE8' }
          ].map((b) => (
            <g key={b.x} transform={`translate(${b.x} ${630 - b.h})`}>
              <rect width={b.w} height={b.h} rx="8" fill={b.c} stroke={ZIV_INK} strokeWidth="3" />
              <rect x="16" y="22" width="18" height="22" rx="4" fill="#FFF8DC" stroke={ZIV_INK} strokeWidth="2.2" />
              <rect x={b.w - 34} y="22" width="18" height="22" rx="4" fill="#FFF8DC" stroke={ZIV_INK} strokeWidth="2.2" />
              <rect x="16" y="64" width="18" height="22" rx="4" fill="#FFF8DC" stroke={ZIV_INK} strokeWidth="2.2" />
              <rect x={b.w - 34} y="64" width="18" height="22" rx="4" fill="#FFF8DC" stroke={ZIV_INK} strokeWidth="2.2" />
            </g>
          ))}
        </g>
      );
    case 'pesta-bintang':
      return (
        <g>
          {/* bintang berkelap-kelip & lentera */}
          {[
            [140, 120, 8], [290, 210, 6], [460, 95, 7], [680, 140, 5],
            [860, 100, 8], [1020, 195, 6], [1290, 145, 7], [1340, 290, 5]
          ].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#FFF5AE" opacity="0.92" />
          ))}
          {[180, 1240].map((x) => (
            <g key={x} transform={`translate(${x} 430)`}>
              <circle cx="0" cy="0" r="24" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.6" />
              <circle cx="0" cy="0" r="38" fill="#FFD147" opacity="0.24" />
            </g>
          ))}
        </g>
      );
  }
};

export const TrainScenery: React.FC<{ station: StationDef }> = ({ station }) => {
  const sid = useId().replace(/:/g, '');
  const skyId = `tsky-${sid}`;

  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={station.skyTop} />
          <stop offset="68%" stopColor={station.skyBottom} />
          <stop offset="100%" stopColor={station.skyBottom} />
        </linearGradient>
      </defs>

      <rect width="1440" height="900" fill={`url(#${skyId})`} />

      {/* matahari atau bulan */}
      {station.isNight ? (
        <g transform="translate(1200 165)">
          <circle r="78" fill="#FFF7BE" opacity="0.16" />
          <path d="M12 -46A46 46 0 1 0 46 28A38 38 0 1 1 12 -46Z" fill="#FFE778" />
        </g>
      ) : (
        <g transform="translate(1210 155)">
          <circle r="98" fill="#FFF7C4" opacity="0.28" />
          <circle r="66" fill="#FFE775" opacity="0.44" />
          <circle r="44" fill="#FFD647" />
        </g>
      )}

      {/* awan lembut */}
      {!station.isNight && (
        <>
          <g fill="#FFFDF8" opacity="0.88">
            <ellipse cx="260" cy="175" rx="58" ry="24" />
            <circle cx="222" cy="166" r="24" />
            <circle cx="258" cy="148" r="30" />
            <circle cx="298" cy="168" r="20" />
          </g>
          <g fill="#FFFDF8" opacity="0.8">
            <ellipse cx="860" cy="130" rx="52" ry="22" />
            <circle cx="830" cy="122" r="20" />
            <circle cx="862" cy="108" r="27" />
            <circle cx="894" cy="125" r="18" />
          </g>
        </>
      )}

      {/* bukit jauh & dekat */}
      <path d="M-20 600Q320 460 720 570T1460 520V900H-20Z" fill={station.hillFar} />
      <path d="M-20 675Q390 560 820 650T1460 615V900H-20Z" fill={station.hillNear} />

      {/* elemen khas stasiun */}
      <StationLandmarks station={station} />

      {/* tanah pijakan bawah & rel latar samar */}
      <path d="M0 800Q720 760 1440 800V900H0Z" fill={station.ground} />
      <rect x="0" y="838" width="1440" height="8" fill="#6E5A4C" opacity="0.28" />
      <rect x="0" y="852" width="1440" height="6" fill="#6E5A4C" opacity="0.2" />
    </svg>
  );
};
