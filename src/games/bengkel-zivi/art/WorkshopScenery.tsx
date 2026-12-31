/* ZivPlay — Bengkel Zivi: latar bengkel mainan hangat & lintasan parade kendaraan */
import React, { useId } from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';

export const WorkshopScenery: React.FC<{ wallTop: string; wallBottom: string; accent: string }> = ({
  wallTop,
  wallBottom,
  accent
}) => {
  const sid = useId().replace(/:/g, '');
  const wallId = `bw-${sid}`;
  const floorId = `bf-${sid}`;

  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <linearGradient id={wallId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wallTop} />
          <stop offset="100%" stopColor={wallBottom} />
        </linearGradient>
        <linearGradient id={floorId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EAD6B8" />
          <stop offset="100%" stopColor="#CFAF84" />
        </linearGradient>
      </defs>

      {/* Dinding cerah */}
      <rect width="1440" height="650" fill={`url(#${wallId})`} />

      {/* Papan gantungan alat kayu (pegboard) di kiri & kanan */}
      <g opacity="0.58">
        <rect x="42" y="130" width="210" height="170" rx="18" fill="#E6B980" stroke={ZIV_INK} strokeWidth="4" />
        <g fill="#A87442">
          <circle cx="76" cy="166" r="4" /><circle cx="116" cy="166" r="4" /><circle cx="156" cy="166" r="4" /><circle cx="196" cy="166" r="4" /><circle cx="228" cy="166" r="4" />
          <circle cx="76" cy="212" r="4" /><circle cx="116" cy="212" r="4" /><circle cx="156" cy="212" r="4" /><circle cx="196" cy="212" r="4" /><circle cx="228" cy="212" r="4" />
          <circle cx="76" cy="258" r="4" /><circle cx="116" cy="258" r="4" /><circle cx="156" cy="258" r="4" /><circle cx="196" cy="258" r="4" /><circle cx="228" cy="258" r="4" />
        </g>
        <rect x="78" y="166" width="16" height="82" rx="8" fill="#B6C6D6" stroke={ZIV_INK} strokeWidth="3" />
        <circle cx="86" cy="166" r="14" fill="#B6C6D6" stroke={ZIV_INK} strokeWidth="3" />
        <rect x="132" y="176" width="20" height="72" rx="6" fill={accent} stroke={ZIV_INK} strokeWidth="3" />
        <rect x="180" y="164" width="38" height="22" rx="6" fill="#FFD147" stroke={ZIV_INK} strokeWidth="3" />
      </g>

      {/* Jendela besar bengkel menghadap langit & bukit */}
      <g opacity="0.88">
        <rect x="520" y="70" width="400" height="190" rx="26" fill="#9EE2FF" stroke={ZIV_INK} strokeWidth="5" />
        <circle cx="842" cy="128" r="28" fill="#FFE66D" />
        <path d="M522 215Q650 155 770 202T918 188V258H522Z" fill="#92D674" />
        <line x1="720" y1="72" x2="720" y2="258" stroke="#FFFDF6" strokeWidth="10" />
        <line x1="522" y1="168" x2="918" y2="168" stroke="#FFFDF6" strokeWidth="10" />
      </g>

      {/* Bendera hias atas bengkel */}
      <path d="M0 44Q360 88 720 44T1440 44" fill="none" stroke={ZIV_INK} strokeWidth="3" opacity="0.28" />
      <g opacity="0.82">
        <path d="M120 56l26 40 24-36Z" fill="#EF5B4B" stroke={ZIV_INK} strokeWidth="2.5" />
        <path d="M210 66l26 40 24-36Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.5" />
        <path d="M1180 62l26 40 24-36Z" fill="#2EB39C" stroke={ZIV_INK} strokeWidth="2.5" />
        <path d="M1270 54l26 40 24-36Z" fill="#4BA4F2" stroke={ZIV_INK} strokeWidth="2.5" />
      </g>

      {/* Rak ban hias di kanan */}
      <g opacity="0.5">
        <rect x="1210" y="160" width="180" height="14" rx="7" fill="#A67042" stroke={ZIV_INK} strokeWidth="3" />
        <circle cx="1256" cy="134" r="24" fill="#3B424B" stroke={ZIV_INK} strokeWidth="3" />
        <circle cx="1256" cy="134" r="11" fill="#DFE7EF" />
        <circle cx="1328" cy="134" r="24" fill="#3B424B" stroke={ZIV_INK} strokeWidth="3" />
        <circle cx="1328" cy="134" r="11" fill="#FFD147" />
      </g>

      {/* Lis dinding */}
      <rect x="0" y="618" width="1440" height="32" fill={accent} opacity="0.28" />
      <line x1="0" y1="648" x2="1440" y2="648" stroke={ZIV_INK} strokeWidth="5" opacity="0.3" />

      {/* Lantai bengkel kotak-kotak hangat */}
      <rect x="0" y="648" width="1440" height="252" fill={`url(#${floorId})`} />
      <g fill="#FFFDF6" opacity="0.28">
        <rect x="0" y="666" width="180" height="44" />
        <rect x="360" y="666" width="180" height="44" />
        <rect x="720" y="666" width="180" height="44" />
        <rect x="1080" y="666" width="180" height="44" />
        <rect x="180" y="728" width="180" height="50" />
        <rect x="540" y="728" width="180" height="50" />
        <rect x="900" y="728" width="180" height="50" />
        <rect x="1260" y="728" width="180" height="50" />
      </g>
    </svg>
  );
};
