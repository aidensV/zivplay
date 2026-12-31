/* ZivPlay — Kereta Jelajah Zivi: lokomotif, rel, stempel stasiun, dan ikon mode */
import React from 'react';
import { motion } from 'motion/react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import { SIGNAL_COLORS } from '../logic/trainData';
import type { RoundMode, SignalColorId, StationId, TrackPieceId } from '../logic/types';

export const LocomotiveArt: React.FC<{
  accent?: string;
  accentDark?: string;
  puffing?: boolean;
}> = ({ accent = '#E64D3E', accentDark = '#B32E22', puffing = false }) => {
  return (
    <motion.svg
      viewBox="0 0 260 175"
      role="img"
      aria-label="Kereta Zivi"
      style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}
      animate={puffing ? { y: [0, -5, 0] } : { y: [0, -2, 0] }}
      transition={{ duration: puffing ? 0.55 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* kepulan uap */}
      <motion.g
        animate={{ y: [0, -14, -24], opacity: [0.85, 0.55, 0], scale: [0.7, 1.05, 1.3] }}
        transition={{ duration: puffing ? 0.9 : 2.2, repeat: Infinity, ease: 'easeOut' }}
        style={{ transformOrigin: '198px 26px' }}
      >
        <circle cx="198" cy="24" r="14" fill="#FFFFFF" />
        <circle cx="182" cy="14" r="11" fill="#F2F8FF" />
      </motion.g>

      {/* kabin belakang */}
      <rect x="28" y="34" width="90" height="90" rx="14" fill={accent} stroke={ZIV_INK} strokeWidth="4.5" />
      <path d="M18 36H126V22C126 16 121 12 115 12H29C23 12 18 16 18 22Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="4" />
      <rect x="44" y="48" width="58" height="44" rx="10" fill="#B9ECFF" stroke={ZIV_INK} strokeWidth="3.5" />
      {/* wajah kelinci kecil mengintip di jendela */}
      <circle cx="73" cy="75" r="13" fill="#FFF8EB" stroke={ZIV_INK} strokeWidth="2.4" />
      <ellipse cx="67" cy="59" rx="4" ry="9" fill="#FFF8EB" stroke={ZIV_INK} strokeWidth="2.2" />
      <ellipse cx="79" cy="59" rx="4" ry="9" fill="#FFF8EB" stroke={ZIV_INK} strokeWidth="2.2" />
      <circle cx="69" cy="74" r="2.2" fill={ZIV_INK} />
      <circle cx="77" cy="74" r="2.2" fill={ZIV_INK} />
      <path d="M69 80Q73 83 77 80" stroke={ZIV_INK} strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* ketel depan */}
      <rect x="114" y="56" width="106" height="68" rx="16" fill="#28A68F" stroke={ZIV_INK} strokeWidth="4.5" />
      <rect x="132" y="56" width="12" height="68" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.5" />
      <rect x="176" y="56" width="12" height="68" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.5" />

      {/* cerobong */}
      <path d="M184 56V30H212V56Z" fill={accentDark} stroke={ZIV_INK} strokeWidth="4" />
      <rect x="176" y="22" width="44" height="12" rx="6" fill="#FFD147" stroke={ZIV_INK} strokeWidth="3.5" />

      {/* lampu depan */}
      <circle cx="220" cy="84" r="13" fill="#FFF199" stroke={ZIV_INK} strokeWidth="3.5" />
      <circle cx="217" cy="81" r="4" fill="#FFFFFF" />

      {/* rangka bawah & penyapu rel */}
      <rect x="20" y="118" width="212" height="22" rx="8" fill={ZIV_INK} />
      <path d="M226 118L248 148H220Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" />

      {/* roda */}
      {[56, 114, 184].map((cx) => (
        <motion.g
          key={cx}
          style={{ transformOrigin: `${cx}px 142px` }}
          animate={puffing ? { rotate: [0, 360] } : undefined}
          transition={puffing ? { duration: 1.4, repeat: Infinity, ease: 'linear' } : undefined}
        >
          <circle cx={cx} cy="142" r="24" fill={accent} stroke={ZIV_INK} strokeWidth="4.2" />
          <circle cx={cx} cy="142" r="10" fill="#FFD147" stroke={ZIV_INK} strokeWidth="3" />
          <line x1={cx - 18} y1="142" x2={cx + 18} y2="142" stroke={ZIV_INK} strokeWidth="2.6" opacity="0.45" />
        </motion.g>
      ))}
      <line x1="56" y1="142" x2="184" y2="142" stroke="#FFE699" strokeWidth="6" strokeLinecap="round" opacity="0.85" />
    </motion.svg>
  );
};

export const TrackPieceArt: React.FC<{
  piece: TrackPieceId;
  ghost?: boolean;
}> = ({ piece, ghost = false }) => {
  const railColor = ghost ? '#B8A896' : '#6A7B8C';
  const tieColor = ghost ? '#D9CBB8' : '#A86B38';
  const outline = ghost ? '#9A8A78' : ZIV_INK;
  const opacity = ghost ? 0.45 : 1;

  const renderInner = () => {
    switch (piece) {
      case 'straight-h':
        return (
          <>
            {[16, 36, 56, 76].map((x) => (
              <rect key={x} x={x} y="24" width="9" height="52" rx="3" fill={tieColor} stroke={outline} strokeWidth="2.5" />
            ))}
            <rect x="0" y="31" width="100" height="9" rx="3" fill={railColor} stroke={outline} strokeWidth="2.5" />
            <rect x="0" y="60" width="100" height="9" rx="3" fill={railColor} stroke={outline} strokeWidth="2.5" />
          </>
        );
      case 'straight-v':
        return (
          <>
            {[16, 36, 56, 76].map((y) => (
              <rect key={y} x="24" y={y} width="52" height="9" rx="3" fill={tieColor} stroke={outline} strokeWidth="2.5" />
            ))}
            <rect x="31" y="0" width="9" height="100" rx="3" fill={railColor} stroke={outline} strokeWidth="2.5" />
            <rect x="60" y="0" width="9" height="100" rx="3" fill={railColor} stroke={outline} strokeWidth="2.5" />
          </>
        );
      case 'curve-rd':
        return (
          <>
            <path d="M50 100A50 50 0 0 1 100 50" fill="none" stroke={tieColor} strokeWidth="44" strokeDasharray="10 10" />
            <path d="M35 100A65 65 0 0 1 100 35" fill="none" stroke={railColor} strokeWidth="9" strokeLinecap="round" />
            <path d="M65 100A35 35 0 0 1 100 65" fill="none" stroke={railColor} strokeWidth="9" strokeLinecap="round" />
            <path d="M35 100A65 65 0 0 1 100 35" fill="none" stroke={outline} strokeWidth="2.2" />
            <path d="M65 100A35 35 0 0 1 100 65" fill="none" stroke={outline} strokeWidth="2.2" />
          </>
        );
      case 'curve-ld':
        return (
          <>
            <path d="M0 50A50 50 0 0 1 50 100" fill="none" stroke={tieColor} strokeWidth="44" strokeDasharray="10 10" />
            <path d="M0 35A65 65 0 0 1 65 100" fill="none" stroke={railColor} strokeWidth="9" strokeLinecap="round" />
            <path d="M0 65A35 35 0 0 1 35 100" fill="none" stroke={railColor} strokeWidth="9" strokeLinecap="round" />
            <path d="M0 35A65 65 0 0 1 65 100" fill="none" stroke={outline} strokeWidth="2.2" />
            <path d="M0 65A35 35 0 0 1 35 100" fill="none" stroke={outline} strokeWidth="2.2" />
          </>
        );
      case 'curve-ur':
        return (
          <>
            <path d="M50 0A50 50 0 0 0 100 50" fill="none" stroke={tieColor} strokeWidth="44" strokeDasharray="10 10" />
            <path d="M35 0A65 65 0 0 0 100 65" fill="none" stroke={railColor} strokeWidth="9" strokeLinecap="round" />
            <path d="M65 0A35 35 0 0 0 100 35" fill="none" stroke={railColor} strokeWidth="9" strokeLinecap="round" />
            <path d="M35 0A65 65 0 0 0 100 65" fill="none" stroke={outline} strokeWidth="2.2" />
            <path d="M65 0A35 35 0 0 0 100 35" fill="none" stroke={outline} strokeWidth="2.2" />
          </>
        );
      case 'curve-ul':
        return (
          <>
            <path d="M0 50A50 50 0 0 0 50 0" fill="none" stroke={tieColor} strokeWidth="44" strokeDasharray="10 10" />
            <path d="M0 65A65 65 0 0 0 65 0" fill="none" stroke={railColor} strokeWidth="9" strokeLinecap="round" />
            <path d="M0 35A35 35 0 0 0 35 0" fill="none" stroke={railColor} strokeWidth="9" strokeLinecap="round" />
            <path d="M0 65A65 65 0 0 0 65 0" fill="none" stroke={outline} strokeWidth="2.2" />
            <path d="M0 35A35 35 0 0 0 35 0" fill="none" stroke={outline} strokeWidth="2.2" />
          </>
        );
      case 'bridge':
        return (
          <>
            <rect x="0" y="14" width="100" height="72" rx="6" fill={ghost ? '#E5D8C7' : '#D99B58'} stroke={outline} strokeWidth="3" />
            <rect x="0" y="8" width="100" height="12" rx="4" fill={ghost ? '#C8B8A6' : '#E64D3E'} stroke={outline} strokeWidth="2.6" />
            <rect x="0" y="80" width="100" height="12" rx="4" fill={ghost ? '#C8B8A6' : '#E64D3E'} stroke={outline} strokeWidth="2.6" />
            <rect x="0" y="32" width="100" height="8" rx="2" fill={railColor} stroke={outline} strokeWidth="2.2" />
            <rect x="0" y="60" width="100" height="8" rx="2" fill={railColor} stroke={outline} strokeWidth="2.2" />
          </>
        );
      case 'crossing':
        return (
          <>
            <rect x="22" y="0" width="56" height="100" fill={tieColor} opacity="0.35" />
            <rect x="0" y="22" width="100" height="56" fill={tieColor} opacity="0.35" />
            <rect x="31" y="0" width="9" height="100" rx="2" fill={railColor} stroke={outline} strokeWidth="2.2" />
            <rect x="60" y="0" width="9" height="100" rx="2" fill={railColor} stroke={outline} strokeWidth="2.2" />
            <rect x="0" y="31" width="100" height="9" rx="2" fill={railColor} stroke={outline} strokeWidth="2.2" />
            <rect x="0" y="60" width="100" height="9" rx="2" fill={railColor} stroke={outline} strokeWidth="2.2" />
            <circle cx="50" cy="50" r="10" fill={ghost ? '#D9CBB8' : '#FFD147'} stroke={outline} strokeWidth="2.6" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block', opacity }}
    >
      <rect
        x="2"
        y="2"
        width="96"
        height="96"
        rx="16"
        fill={ghost ? '#FFF7E8' : '#E3F0C7'}
        stroke={ghost ? '#B29C84' : ZIV_INK}
        strokeWidth={ghost ? '3' : '3.2'}
        strokeDasharray={ghost ? '8 6' : undefined}
      />
      {renderInner()}
    </svg>
  );
};

export const ModeIconArt: React.FC<{ mode: RoundMode }> = ({ mode }) => {
  switch (mode) {
    case 'track':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" style={{ width: '100%', height: '100%' }}>
          <rect x="6" y="13" width="6" height="22" rx="2" fill="#A86B38" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="21" y="13" width="6" height="22" rx="2" fill="#A86B38" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="36" y="13" width="6" height="22" rx="2" fill="#A86B38" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="2" y="16" width="44" height="5" rx="2" fill="#7D8C9C" stroke={ZIV_INK} strokeWidth="2" />
          <rect x="2" y="27" width="44" height="5" rx="2" fill="#7D8C9C" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
    case 'passenger':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" style={{ width: '100%', height: '100%' }}>
          <circle cx="24" cy="18" r="10" fill="#FFE8C2" stroke={ZIV_INK} strokeWidth="2.6" />
          <path d="M10 40c0-8 6-13 14-13s14 5 14 13Z" fill="#28A68F" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="20.5" cy="17" r="1.8" fill={ZIV_INK} />
          <circle cx="27.5" cy="17" r="1.8" fill={ZIV_INK} />
          <path d="M20 22Q24 25 28 22" stroke={ZIV_INK} strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'cargo':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" style={{ width: '100%', height: '100%' }}>
          <rect x="8" y="12" width="32" height="26" rx="5" fill="#E39D4B" stroke={ZIV_INK} strokeWidth="2.8" />
          <path d="M8 21H40M24 12V38" stroke={ZIV_INK} strokeWidth="2.4" />
          <rect x="19" y="7" width="10" height="7" rx="3" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" />
        </svg>
      );
    case 'pattern':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" style={{ width: '100%', height: '100%' }}>
          <circle cx="13" cy="24" r="8" fill="#E64D3E" stroke={ZIV_INK} strokeWidth="2.4" />
          <rect x="27" y="16" width="15" height="16" rx="3" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
        </svg>
      );
    case 'count':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" style={{ width: '100%', height: '100%' }}>
          <rect x="6" y="12" width="36" height="24" rx="6" fill="#FFF7DE" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="16" cy="24" r="4" fill="#3B91E8" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="24" cy="24" r="4" fill="#E64D3E" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="32" cy="24" r="4" fill="#28A68F" stroke={ZIV_INK} strokeWidth="1.8" />
        </svg>
      );
    case 'signal':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" style={{ width: '100%', height: '100%' }}>
          <rect x="16" y="6" width="16" height="32" rx="7" fill="#5A463B" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="24" cy="14" r="4.5" fill="#E64D3E" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="24" cy="22" r="4.5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="24" cy="30" r="4.5" fill="#45D185" stroke={ZIV_INK} strokeWidth="1.8" />
          <rect x="21" y="38" width="6" height="6" fill={ZIV_INK} />
        </svg>
      );
  }
};

export const StationStampArt: React.FC<{
  stationId: StationId;
  color: string;
  locked?: boolean;
}> = ({ stationId, color, locked = false }) => {
  const fill = locked ? '#D8CEC2' : color;
  const inner = () => {
    switch (stationId) {
      case 'desa':
        return <path d="M16 32V22L24 14L32 22V32Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.2" />;
      case 'kebun-buah':
        return <circle cx="24" cy="25" r="8.5" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.2" />;
      case 'sawah':
        return <path d="M14 29Q24 16 34 29Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.2" />;
      case 'sungai':
        return <path d="M12 24Q18 18 24 24T36 24" fill="none" stroke="#FFFDF6" strokeWidth="4.5" strokeLinecap="round" />;
      case 'hutan':
        return <path d="M24 12L14 30H34Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.2" />;
      case 'danau':
        return <ellipse cx="24" cy="26" rx="10" ry="6" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.2" />;
      case 'pantai':
        return <circle cx="24" cy="24" r="7.5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" />;
      case 'gunung':
        return <path d="M12 31L22 15L29 25L33 19L37 31Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2" />;
      case 'gurun':
        return <rect x="20" y="13" width="8" height="20" rx="4" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.2" />;
      case 'salju':
        return <path d="M24 12V36M14 18L34 30M34 18L14 30" stroke="#FFFDF6" strokeWidth="3.5" strokeLinecap="round" />;
      case 'kota-warna':
        return <rect x="16" y="15" width="16" height="17" rx="3" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.2" />;
      case 'pesta-bintang':
        return (
          <path
            d="M24 12l3.4 7 7.6 1.1-5.5 5.4 1.3 7.6L24 29.4l-6.8 3.7 1.3-7.6-5.5-5.4 7.6-1.1Z"
            fill="#FFFDF6"
            stroke={ZIV_INK}
            strokeWidth="2"
          />
        );
    }
  };

  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      <circle cx="24" cy="24" r="20" fill={fill} stroke={locked ? '#A39485' : ZIV_INK} strokeWidth="3" strokeDasharray={locked ? '5 4' : undefined} />
      <circle cx="24" cy="24" r="15" fill="none" stroke="#FFFDF6" strokeWidth="2" opacity={locked ? 0.45 : 0.7} />
      {inner()}
    </svg>
  );
};

export const SignalLampArt: React.FC<{ color: SignalColorId; lit?: boolean }> = ({ color, lit = false }) => {
  const c = SIGNAL_COLORS[color];
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      {lit && <circle cx="32" cy="32" r="30" fill={c.light} opacity="0.65" />}
      <circle cx="32" cy="32" r="23" fill={c.hex} stroke={ZIV_INK} strokeWidth="3.5" />
      <circle cx="25" cy="24" r="6" fill="#FFFFFF" opacity="0.6" />
    </svg>
  );
};
