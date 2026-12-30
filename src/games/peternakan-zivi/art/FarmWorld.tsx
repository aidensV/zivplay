/* ZivPlay — Peternakan Zivi
 * Latar dunia peternakan hidup dengan perubahan waktu pagi → siang → sore → malam,
 * kandang, kolam bebek, pagar kayu, awan, bintang, dan kunang-kunang.
 */
import React, { useId } from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { FarmActivityId, TimeOfDay } from '../logic/types';

interface Palette {
  skyTop: string;
  skyMid: string;
  skyBot: string;
  hill1: string;
  hill2: string;
  hill3: string;
  pond: string;
  pondLight: string;
  showStars: boolean;
  showLantern: boolean;
  sunX: number;
  sunY: number;
  sunColor: string;
  cloudOpacity: number;
}

const PALETTES: Record<TimeOfDay, Palette> = {
  morning: {
    skyTop: '#7CCEF7',
    skyMid: '#C7EEFF',
    skyBot: '#FFF3CC',
    hill1: '#A7E078',
    hill2: '#84CC62',
    hill3: '#68B950',
    pond: '#53BFE8',
    pondLight: '#9CE3FC',
    showStars: false,
    showLantern: false,
    sunX: 250,
    sunY: 225,
    sunColor: '#FFE062',
    cloudOpacity: 0.92
  },
  day: {
    skyTop: '#5CC0F2',
    skyMid: '#A9E4FF',
    skyBot: '#E8F9FF',
    hill1: '#9BD96C',
    hill2: '#78C455',
    hill3: '#55A841',
    pond: '#43B3E3',
    pondLight: '#8ADCF8',
    showStars: false,
    showLantern: false,
    sunX: 730,
    sunY: 132,
    sunColor: '#FFD541',
    cloudOpacity: 0.95
  },
  sunset: {
    skyTop: '#6C73B8',
    skyMid: '#E8927E',
    skyBot: '#FFD18E',
    hill1: '#7CA85C',
    hill2: '#5D8A48',
    hill3: '#456D3B',
    pond: '#5F84B5',
    pondLight: '#F0B68C',
    showStars: false,
    showLantern: true,
    sunX: 1185,
    sunY: 270,
    sunColor: '#FFA14A',
    cloudOpacity: 0.72
  },
  night: {
    skyTop: '#1D2856',
    skyMid: '#2D417A',
    skyBot: '#4A5B92',
    hill1: '#3A5E4B',
    hill2: '#2B4C3F',
    hill3: '#203B32',
    pond: '#294978',
    pondLight: '#5C7DB3',
    showStars: true,
    showLantern: true,
    sunX: 1190,
    sunY: 158,
    sunColor: '#FFF0B3',
    cloudOpacity: 0.28
  }
};

export const FarmBackdrop: React.FC<{
  timeOfDay: TimeOfDay;
  cloudAClass?: string;
  cloudBClass?: string;
  twinkleClass?: string;
}> = ({ timeOfDay, cloudAClass, cloudBClass, twinkleClass }) => {
  const sid = useId().replace(/:/g, '');
  const p = PALETTES[timeOfDay];
  const skyId = `fsky-${sid}`;
  const moonMaskId = `fmoon-${sid}`;

  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block', transition: 'filter 0.8s ease' }}
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="56%" stopColor={p.skyMid} />
          <stop offset="100%" stopColor={p.skyBot} />
        </linearGradient>
        <mask id={moonMaskId}>
          <rect x="-60" y="-60" width="120" height="120" fill="#ffffff" />
          <circle cx="17" cy="-10" r="36" fill="#000000" />
        </mask>
      </defs>

      <rect width="1440" height="900" fill={`url(#${skyId})`} />

      {p.showStars && (
        <g className={twinkleClass} fill="#FFF8D2">
          <circle cx="140" cy="110" r="3.5" /><circle cx="290" cy="82" r="2.8" />
          <circle cx="460" cy="148" r="3.2" /><circle cx="620" cy="78" r="2.6" />
          <circle cx="790" cy="134" r="3.6" /><circle cx="960" cy="92" r="3" />
          <circle cx="1080" cy="180" r="2.5" /><circle cx="1310" cy="122" r="3.4" />
          <circle cx="210" cy="235" r="2.2" /><circle cx="880" cy="220" r="2.4" />
          <circle cx="1360" cy="260" r="2.4" />
        </g>
      )}

      <g transform={`translate(${p.sunX} ${p.sunY})`}>
        <circle r="102" fill={p.sunColor} opacity={timeOfDay === 'night' ? 0.14 : 0.24} />
        <circle r="68" fill={p.sunColor} opacity={timeOfDay === 'night' ? 0.24 : 0.4} />
        {timeOfDay === 'night' ? (
          <circle r="44" fill="#FFF2B8" mask={`url(#${moonMaskId})`} />
        ) : (
          <circle r="46" fill={p.sunColor} />
        )}
      </g>

      <g className={cloudAClass} fill={timeOfDay === 'sunset' ? '#FFE2CC' : '#FFFDF7'} opacity={p.cloudOpacity}>
        <ellipse cx="320" cy="195" rx="64" ry="26" />
        <circle cx="282" cy="186" r="25" /><circle cx="320" cy="168" r="32" /><circle cx="362" cy="186" r="22" />
      </g>
      <g className={cloudBClass} fill={timeOfDay === 'sunset' ? '#FFE2CC' : '#FFFDF7'} opacity={p.cloudOpacity * 0.9}>
        <ellipse cx="980" cy="160" rx="54" ry="22" />
        <circle cx="948" cy="152" r="21" /><circle cx="980" cy="138" r="28" /><circle cx="1014" cy="154" r="19" />
      </g>

      <path d="M-20 555Q280 410 610 515T1260 470Q1380 450 1460 510V900H-20Z" fill={p.hill1} />

      <g transform="translate(88 424)">
        <path d="M12 58l28-36 52-20 52 20 28 36v74H12Z" fill={timeOfDay === 'night' ? '#8C352F' : '#D94B3C'} stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M4 60l32-41 56-21 56 21 32 41" fill="none" stroke="#FFF3DA" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="64" y="72" width="56" height="60" rx="5" fill="#7D4924" stroke={ZIV_INK} strokeWidth="3.2" />
        <path d="M64 72l56 60M120 72l-56 60" stroke="#FFF3DA" strokeWidth="3.5" />
        <rect x="78" y="34" width="28" height="22" rx="4" fill={p.showLantern ? '#FFE169' : '#583A26'} stroke={ZIV_INK} strokeWidth="2.8" />
        {p.showLantern && <circle cx="92" cy="45" r="28" fill="#FFD95E" opacity="0.28" />}
      </g>

      <g transform="translate(262 438)">
        <rect x="0" y="22" width="44" height="92" rx="6" fill={timeOfDay === 'night' ? '#95A2AD' : '#E7E3D8'} stroke={ZIV_INK} strokeWidth="3.2" />
        <path d="M0 24c0-26 44-26 44 0Z" fill={timeOfDay === 'night' ? '#7E8D9B' : '#C8C5BA'} stroke={ZIV_INK} strokeWidth="3.2" />
        <path d="M0 54h44M0 84h44" stroke={ZIV_INK} strokeWidth="2" opacity="0.45" />
      </g>

      <g opacity={timeOfDay === 'night' ? 0.85 : 0.96}>
        <rect x="1248" y="458" width="20" height="58" rx="6" fill="#7D5232" />
        <circle cx="1258" cy="426" r="46" fill={p.hill3} />
        <circle cx="1226" cy="442" r="30" fill={p.hill2} />
        <circle cx="1290" cy="442" r="28" fill={p.hill3} />
        <rect x="1084" y="472" width="14" height="44" rx="5" fill="#7D5232" />
        <circle cx="1091" cy="448" r="32" fill={p.hill2} />
      </g>

      <path d="M-20 622Q360 492 760 595T1460 555V900H-20Z" fill={p.hill2} />

      <g fill={timeOfDay === 'night' ? '#A48C6F' : '#FFF7E4'} stroke="#7D5A3B" strokeWidth="2">
        <rect x="0" y="576" width="1440" height="9" />
        <rect x="0" y="600" width="1440" height="9" />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M${40 + i * 92} 562l9-10 9 10v68h-18z`} />
        ))}
      </g>

      <path d="M-20 688Q320 595 720 670T1460 632V900H-20Z" fill={p.hill3} />

      <g>
        <ellipse cx="1145" cy="780" rx="235" ry="72" fill={p.pond} stroke={timeOfDay === 'night' ? '#1E3559' : '#2D8FB5'} strokeWidth="5" />
        <ellipse cx="1120" cy="774" rx="158" ry="38" fill={p.pondLight} opacity="0.45" />
        <ellipse cx="1165" cy="792" rx="88" ry="16" fill="none" stroke="#FFFFFF" strokeWidth="3.5" opacity="0.4" />
      </g>

      <g opacity={timeOfDay === 'night' ? 0.55 : 0.95}>
        <circle cx="145" cy="730" r="8" fill="#FFFDF6" /><circle cx="145" cy="730" r="3.5" fill="#FFD147" />
        <circle cx="215" cy="762" r="7" fill="#FFB2B8" /><circle cx="215" cy="762" r="3" fill="#FFD147" />
        <circle cx="520" cy="716" r="7" fill="#FFE87C" /><circle cx="520" cy="716" r="3" fill="#E87D2F" />
        <circle cx="640" cy="772" r="6.5" fill="#FFFDF6" /><circle cx="640" cy="772" r="2.8" fill="#FFD147" />
        <circle cx="810" cy="728" r="7" fill="#FFB2B8" /><circle cx="810" cy="728" r="3" fill="#FFD147" />
      </g>

      {p.showLantern && (
        <g>
          <circle cx="420" cy="612" r="22" fill="#FFE066" opacity="0.24" />
          <circle cx="420" cy="612" r="7" fill="#FFF2A8" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="940" cy="618" r="22" fill="#FFE066" opacity="0.24" />
          <circle cx="940" cy="618" r="7" fill="#FFF2A8" stroke={ZIV_INK} strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};

export const FarmActivityIcon: React.FC<{ id: FarmActivityId }> = ({ id }) => {
  switch (id) {
    case 'meet':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="10" fill="#FFE599" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M9.5 14c2-2.6 7-2.6 9 0" stroke={ZIV_INK} strokeWidth="2" strokeLinecap="round" />
          <circle cx="10.5" cy="11.5" r="1.6" fill={ZIV_INK} />
          <circle cx="17.5" cy="11.5" r="1.6" fill={ZIV_INK} />
          <path d="M10.5 17.5c2 2 5 2 7 0" stroke="#DF4B3C" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'guess':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M5 11.5h4l5-4.5v14l-5-4.5H5Z" fill="#F6B83B" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M18 10.5c2 2 2 5 0 7" stroke="#2D8B7B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M21 8c3.4 3.4 3.4 8.6 0 12" stroke="#2D8B7B" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'feed':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 7c3-4 6-3 5 1" stroke="#4F9E3C" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M9 11c3-2 7-2 10 1-2 7-5 11-7 13-3-4-4-9-3-14Z" fill="#FF8C24" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'family':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 23s-8-4.8-8-10.6c0-3 2.3-5.2 5-5.2 1.6 0 2.5.8 3 1.7.5-.9 1.4-1.7 3-1.7 2.7 0 5 2.2 5 5.2 0 5.8-8 10.6-8 10.6Z" fill="#EA5A68" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'sleep':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M18.5 5.5A9 9 0 1 0 22.5 18a7 7 0 1 1-4-12.5Z" fill="#FFD95E" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="20.5" cy="9.5" r="1.5" fill="#FFFDF6" />
        </svg>
      );
  }
};

export const TimeIcon: React.FC<{ time: TimeOfDay }> = ({ time }) => {
  switch (time) {
    case 'morning':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M4 19h20" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M8 19a6 6 0 0 1 12 0" fill="#FFE062" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M14 6v4M7.5 10l2.5 2.5M20.5 10L18 12.5" stroke="#E88B22" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'day':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="5.5" fill="#FFD43B" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M14 3.5v3M14 21.5v3M3.5 14h3M21.5 14h3M6.6 6.6l2.2 2.2M19.2 19.2l2.2 2.2M21.4 6.6l-2.2 2.2M8.8 19.2l-2.2 2.2" stroke="#E89A1C" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'sunset':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M4 19h20" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M8 19a6 6 0 0 1 12 0" fill="#FF9248" stroke={ZIV_INK} strokeWidth="2" />
          <path d="M7 13h4M17 12h4" stroke="#B55B7E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'night':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M18 5.5A8.5 8.5 0 1 0 22 18a6.8 6.8 0 1 1-4-12.5Z" fill="#FFE68C" stroke={ZIV_INK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
  }
};
