/* ZivPlay — Pasar Ceria
 * Koleksi ilustrasi vektor SVG orisinal bergaya buku cerita anak (komponen React).
 * Setiap elemen memakai ID gradien unik melalui useId() agar tidak pernah bentrok.
 */
import React, { useId } from 'react';
import { motion } from 'motion/react';
import type { FruitType, StepId, ZiviMood } from '../logic/types';

const INK = '#4A2C1D';

export type UiIconName =
  | 'home'
  | 'replay'
  | 'sound-on'
  | 'sound-off'
  | 'play'
  | 'next'
  | 'again'
  | 'star'
  | 'check'
  | 'hand';

export const UiIcon: React.FC<{ name: UiIconName }> = ({ name }) => {
  switch (name) {
    case 'home':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M5.5 14.5L16 5.5l10.5 9" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8.5 13.5V25a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V13.5" fill="#FFF3D4" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M5.5 14.5L16 5.5l10.5 9H5.5Z" fill="#E45340" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="13" y="18.5" width="6" height="8.5" rx="2.2" fill="#8C5633" stroke={INK} strokeWidth="2" />
        </svg>
      );
    case 'replay':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M9.5 11A8.5 8.5 0 1 1 8 18.5" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M6.5 6.8l2.5 5.4 5.5-2.1" fill="#F6B83B" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.5 13v6l4.6-3-4.6-3Z" fill="#E45340" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'sound-on':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 12.5h4.5l6-5v17l-6-5H6a1.8 1.8 0 0 1-1.8-1.8v-3.4A1.8 1.8 0 0 1 6 12.5Z" fill="#F6B83B" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M21 11.8c1.9 2.2 1.9 6.2 0 8.4" stroke="#2D8B7B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M24.6 8.8c3.6 4.1 3.6 10.3 0 14.4" stroke="#2D8B7B" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'sound-off':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 12.5h4.5l6-5v17l-6-5H6a1.8 1.8 0 0 1-1.8-1.8v-3.4A1.8 1.8 0 0 1 6 12.5Z" fill="#D5C8B8" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M20.5 12.2l7 7.6M27.5 12.2l-7 7.6" stroke="#C94537" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'play':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M9.5 6.8c0-1.6 1.8-2.6 3.1-1.7l13.2 9.2c1.2.8 1.2 2.6 0 3.4l-13.2 9.2c-1.3.9-3.1-.1-3.1-1.7V6.8Z" fill="#FFFDF6" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 'next':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M6 14h15M15.5 7.5L22 14l-6.5 6.5" stroke="#FFFDF6" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'again':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M24 16a8 8 0 1 1-2.6-5.9" stroke="#FFFDF6" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M20 5.5l4.4 5-6.2 1.2" fill="#FFFDF6" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 2.8l3.1 6.3 6.9 1-5 4.9 1.2 6.9L14 18.6l-6.2 3.3 1.2-6.9-5-4.9 6.9-1L14 2.8Z" fill="#FFD147" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="12" cy="11" r="1.6" fill="#FFF9DC" />
        </svg>
      );
    case 'check':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#2E9D7C" stroke="#FFFDF6" strokeWidth="2.2" />
          <path d="M7.5 12.2l3 3.1 6-6.2" stroke="#FFFDF6" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'hand':
      return (
        <svg viewBox="0 0 40 44" fill="none" aria-hidden="true">
          <path d="M17 6a3 3 0 0 1 6 0v14h2.5a3 3 0 0 1 3 3v.5h1.5a3 3 0 0 1 3 3v4.5C33 36.5 28.5 41 22 41h-3.5c-5.2 0-9-3.6-10.5-8.5l-2.6-8.3a2.9 2.9 0 0 1 5.1-2.5L13 25V6a3 3 0 0 1 4-2.8V6Z" fill="#FFFDF6" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M20 2.5C24.5 2.5 28 6 28 10.5" stroke="#F6B83B" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
  }
};

export const StepIcon: React.FC<{ stepId: StepId }> = ({ stepId }) => {
  switch (stepId) {
    case 'explore':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 9c3.8-2.6 8.5-.2 8.5 5.2 0 5.3-3.6 9.8-6.4 9.8-1 0-1.6-.6-2.1-.6s-1.1.6-2.1.6c-2.8 0-6.4-4.5-6.4-9.8C5.5 8.8 10.2 6.4 14 9Z" fill="#E64A3B" stroke={INK} strokeWidth="1.9" />
          <path d="M14 8.5c0-2.6 1.2-4.2 2.4-4.7" stroke="#6B3F22" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M14.5 6.8c2-2.2 4.8-2.1 5.5-.3-1.4 1.8-3.8 2.2-5.5.3Z" fill="#5CB85C" stroke={INK} strokeWidth="1.2" />
        </svg>
      );
    case 'color':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle cx="10.2" cy="14" r="6.4" fill="#E64A3B" stroke={INK} strokeWidth="1.9" />
          <circle cx="17.8" cy="14" r="6.4" fill="#6EC24B" stroke={INK} strokeWidth="1.9" />
          <circle cx="8.6" cy="11.8" r="1.6" fill="#FFD2C8" />
          <circle cx="16.2" cy="11.8" r="1.6" fill="#DDF8C8" />
        </svg>
      );
    case 'size':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle cx="10.2" cy="14.5" r="7.2" fill="#F89525" stroke={INK} strokeWidth="1.9" />
          <circle cx="21.2" cy="17.5" r="4" fill="#F89525" stroke={INK} strokeWidth="1.9" />
        </svg>
      );
    case 'count':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M6.5 19.5c3.5 1.8 8.8 0 11.2-5.2 1-2.2 1.2-5.2 1.2-7.5l2.5.4c.5 4.2-.2 8.7-2.6 12.2-2.6 3.8-7.4 5.2-11.8 3.2l-.5-3.1Z" fill="#FFD342" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="8.5" cy="9" r="5" fill="#2E9D7C" stroke="#FFFDF6" strokeWidth="1.6" />
          <text x="8.5" y="12.2" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#FFFDF6" fontFamily="ui-rounded, sans-serif">2</text>
        </svg>
      );
    case 'order':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M5 13h18l-2 9.5a2 2 0 0 1-2 1.6H9a2 2 0 0 1-2-1.6L5 13Z" fill="#D5954E" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M8.5 13c0-4.2 2.4-7 5.5-7s5.5 2.8 5.5 7" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M4.2 13h19.6" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M6.8 17.5h14.4" stroke="#8F5524" strokeWidth="1.4" strokeDasharray="3 2.5" />
        </svg>
      );
  }
};

const AppleArt: React.FC<{ color: 'red' | 'green'; className?: string }> = ({ color, className }) => {
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');
  const isGreen = color === 'green';
  const gId = `${isGreen ? 'ag' : 'ar'}-${safeId}`;
  const hId = `ah-${safeId}`;
  const lId = `al-${safeId}`;
  const c1 = isGreen ? '#B9F062' : '#FF8674';
  const c2 = isGreen ? '#6BC53E' : '#E33E32';
  const c3 = isGreen ? '#3E8F24' : '#A91F24';
  const speck = isGreen ? '#E9FFBC' : '#FFCFBA';

  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <radialGradient id={gId} cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="52%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </radialGradient>
        <linearGradient id={lId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9BE25D" />
          <stop offset="100%" stopColor="#3E9A38" />
        </linearGradient>
        <radialGradient id={hId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="108" rx="31" ry="6.5" fill="rgba(74,44,29,0.22)" />
      <path d="M59 35c-1-11 2-19 7-23" stroke="#6E4124" strokeWidth="6.5" strokeLinecap="round" fill="none" />
      <path d="M59 35c-1-11 2-19 7-23" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.45" />
      <path d="M62 27c8-13 24-15 31-8-6 12-19 16-31 8Z" fill={`url(#${lId})`} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M65 26c9-5 17-7 23-6" stroke="#2D7528" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.75" />
      <path d="M60 36c-12-9-38-5-40 26-2 29 17 48 31 48 5 0 7-3 9-3s4 3 9 3c14 0 33-19 31-48-2-31-28-35-40-26Z" fill={`url(#${gId})`} stroke={INK} strokeWidth="3.6" strokeLinejoin="round" />
      <path d="M47 36c7 6 19 6 26 0" stroke={c3} strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.6" />
      <ellipse cx="42" cy="57" rx="14" ry="18" fill={`url(#${hId})`} transform="rotate(-18 42 57)" />
      <path d="M37 49c-3 5-4 11-3 17" stroke="#FFFFFF" strokeWidth="5.2" strokeLinecap="round" opacity="0.75" />
      <circle cx="38" cy="72" r="2.8" fill="#FFFFFF" opacity="0.75" />
      <circle cx="77" cy="55" r="1.5" fill={speck} opacity="0.65" />
      <circle cx="84" cy="69" r="1.3" fill={speck} opacity="0.55" />
      <circle cx="74" cy="83" r="1.4" fill={speck} opacity="0.5" />
      <circle cx="51" cy="88" r="1.2" fill={speck} opacity="0.45" />
    </svg>
  );
};

const BananaArt: React.FC<{ className?: string }> = ({ className }) => {
  const safeId = useId().replace(/:/g, '');
  const gId = `bn-${safeId}`;
  const ridgeId = `br-${safeId}`;
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={gId} x1="0.15" y1="0.1" x2="0.85" y2="0.9">
          <stop offset="0%" stopColor="#FFF27A" />
          <stop offset="46%" stopColor="#FFD43B" />
          <stop offset="100%" stopColor="#E5A21B" />
        </linearGradient>
        <linearGradient id={ridgeId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFBD1" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#FFF6B3" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="107" rx="35" ry="6.2" fill="rgba(74,44,29,0.22)" />
      <path d="M88 22c9 22 7 50-10 68-15 16-39 20-58 10-5-2.6-7.2-8.2-4.4-13.2 2.4-4.2 7.2-5.4 12.2-3.4 13.8 5.4 29.2 1.2 38.4-11.4 9.8-13.5 11.4-32.4 7.8-48.8L88 22Z" fill={`url(#${gId})`} stroke={INK} strokeWidth="3.6" strokeLinejoin="round" />
      <path d="M80 28c4 17 2 35-8 49-10 14-26 21-44 19" stroke="#D39116" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.58" />
      <path d="M84 30c5 17 3 34-6 48-7 11-18 18-32 19" stroke={`url(#${ridgeId})`} strokeWidth="6.8" strokeLinecap="round" fill="none" />
      <path d="M78 39c-1 13-5 24-13 33" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" fill="none" opacity="0.72" />
      <path d="M73 24c-1.4-5.8 0.4-10.8 4.8-12.6 3.8-1.5 7.6 0 9.6 4.2l1.2 6.8-15.6 1.6Z" fill="#8E6034" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M16 86.2c-2.8 1.2-4.2 4.6-2.4 8.2 1.2 2.4 3.6 3.8 6.4 3.6l2-9.2-6-2.6Z" fill="#6F4423" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
};

const OrangeArt: React.FC<{ className?: string }> = ({ className }) => {
  const safeId = useId().replace(/:/g, '');
  const gId = `or-${safeId}`;
  const hId = `oh-${safeId}`;
  const lId = `ol-${safeId}`;
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <radialGradient id={gId} cx="37%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFD062" />
          <stop offset="50%" stopColor="#FF9424" />
          <stop offset="100%" stopColor="#DE5D12" />
        </radialGradient>
        <radialGradient id={hId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={lId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9BE25D" />
          <stop offset="100%" stopColor="#358C35" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="108" rx="32" ry="6.5" fill="rgba(74,44,29,0.22)" />
      <ellipse cx="60" cy="67" rx="40" ry="37.5" fill={`url(#${gId})`} stroke={INK} strokeWidth="3.6" />
      <circle cx="60" cy="31" r="4.8" fill="#5D9E39" stroke={INK} strokeWidth="2.2" />
      <path d="M61 28c1-7 4-12 7-14" stroke="#6E4124" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M62 24c9-13 24-13 31-5-7 11-20 14-31 5Z" fill={`url(#${lId})`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M65 23c9-4 17-5 22-4" stroke="#286E27" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.7" />
      <ellipse cx="43" cy="54" rx="14" ry="11" fill={`url(#${hId})`} transform="rotate(-24 43 54)" />
      <circle cx="40" cy="51" r="4.2" fill="#FFFFFF" opacity="0.72" />
      <circle cx="34" cy="62" r="2.2" fill="#FFFFFF" opacity="0.62" />
      <g fill="#B94B0A" opacity="0.34">
        <circle cx="72" cy="52" r="1.6" /><circle cx="82" cy="59" r="1.5" /><circle cx="88" cy="70" r="1.7" />
        <circle cx="76" cy="74" r="1.4" /><circle cx="80" cy="84" r="1.6" /><circle cx="66" cy="89" r="1.5" />
        <circle cx="52" cy="91" r="1.4" /><circle cx="39" cy="80" r="1.6" /><circle cx="47" cy="76" r="1.4" />
        <circle cx="62" cy="43" r="1.4" /><circle cx="72" cy="64" r="1.3" /><circle cx="57" cy="63" r="1.3" />
      </g>
    </svg>
  );
};

const StrawberryArt: React.FC<{ className?: string }> = ({ className }) => {
  const safeId = useId().replace(/:/g, '');
  const gId = `st-${safeId}`;
  const hId = `sh-${safeId}`;
  const lId = `sl-${safeId}`;
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <radialGradient id={gId} cx="38%" cy="32%" r="66%">
          <stop offset="0%" stopColor="#FF7F8A" />
          <stop offset="52%" stopColor="#EA3546" />
          <stop offset="100%" stopColor="#AB172F" />
        </radialGradient>
        <linearGradient id={lId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9BE35B" />
          <stop offset="100%" stopColor="#379339" />
        </linearGradient>
        <radialGradient id={hId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="108" rx="26" ry="6" fill="rgba(74,44,29,0.22)" />
      <path d="M60 32c22 0 38 11 35 34-3 24-22 41-35 41S28 90 25 66c-3-23 13-34 35-34Z" fill={`url(#${gId})`} stroke={INK} strokeWidth="3.6" strokeLinejoin="round" />
      <ellipse cx="43" cy="57" rx="11" ry="15" fill={`url(#${hId})`} transform="rotate(-18 43 57)" />
      <path d="M39 48c-2.5 5-3 10-2 15" stroke="#FFFFFF" strokeWidth="4.4" strokeLinecap="round" opacity="0.7" />
      <g fill="#FFE17D" stroke="#B67617" strokeWidth="0.9">
        <ellipse cx="47" cy="54" rx="2.1" ry="3.2" transform="rotate(-10 47 54)" />
        <ellipse cx="61" cy="51" rx="2.1" ry="3.2" />
        <ellipse cx="75" cy="55" rx="2.1" ry="3.2" transform="rotate(10 75 55)" />
        <ellipse cx="39" cy="68" rx="2.1" ry="3.2" transform="rotate(-15 39 68)" />
        <ellipse cx="53" cy="68" rx="2.1" ry="3.2" transform="rotate(-5 53 68)" />
        <ellipse cx="68" cy="68" rx="2.1" ry="3.2" transform="rotate(5 68 68)" />
        <ellipse cx="81" cy="69" rx="2.1" ry="3.2" transform="rotate(14 81 69)" />
        <ellipse cx="48" cy="83" rx="2.1" ry="3.2" transform="rotate(-12 48 83)" />
        <ellipse cx="61" cy="84" rx="2.1" ry="3.2" />
        <ellipse cx="73" cy="82" rx="2.1" ry="3.2" transform="rotate(12 73 82)" />
        <ellipse cx="56" cy="96" rx="1.9" ry="2.8" />
        <ellipse cx="66" cy="96" rx="1.9" ry="2.8" />
      </g>
      <path d="M58 29c-1-7 1-14 4-17" stroke="#5E3921" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M60 32l-13-11c-9-1-15 6-14 14 7 2 13 0 18-3-6 7-5 15 0 20 5-4 8-10 9-16 2 6 5 12 10 16 5-5 6-13 0-20 5 3 11 5 18 3 1-8-5-15-14-14L60 32Z" fill={`url(#${lId})`} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
    </svg>
  );
};

export const FruitArt: React.FC<{ type: FruitType; className?: string }> = ({ type, className }) => {
  switch (type) {
    case 'apple-red':
      return <AppleArt color="red" className={className} />;
    case 'apple-green':
      return <AppleArt color="green" className={className} />;
    case 'banana':
      return <BananaArt className={className} />;
    case 'orange':
      return <OrangeArt className={className} />;
    case 'strawberry':
      return <StrawberryArt className={className} />;
  }
};

/* ---------- MASKOT ORISINAL: ZIVI SI KELINCI (ANIMASI MOTION) ---------- */
export const ZiviArt: React.FC<{ mood: ZiviMood }> = ({ mood }) => {
  const safeId = useId().replace(/:/g, '');
  const furId = `zf-${safeId}`;
  const earId = `ze-${safeId}`;
  const scarfId = `zs-${safeId}`;
  const blushOpacity = mood === 'happy' || mood === 'celebrate' || mood === 'wave' ? 0.78 : 0.52;
  const pupilShift = mood === 'guide' ? 2.2 : mood === 'thinking' ? -1.5 : 0;

  const isCelebrating = mood === 'celebrate';
  const isThinking = mood === 'thinking';

  return (
    <motion.svg
      viewBox="0 0 210 215"
      role="img"
      aria-label="Zivi si kelinci"
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        overflow: 'visible',
        filter: 'drop-shadow(0 6px 10px rgba(74, 44, 29, 0.16))'
      }}
      animate={
        isCelebrating
          ? { y: [0, -11, 0], scale: [1, 1.045, 1], rotate: [0, 1.5, -1.5, 0] }
          : isThinking
            ? { y: [0, -2, 0], rotate: [0, -2, 0] }
            : mood === 'happy'
              ? { y: [0, -7, 0], scale: [1, 1.028, 1] }
              : { y: [0, -4, 0], scale: [1, 1.015, 1] }
      }
      transition={
        isCelebrating
          ? { duration: 0.72, repeat: Infinity, repeatType: 'loop', ease: 'easeInOut' }
          : mood === 'happy'
            ? { duration: 0.9, repeat: 1, ease: 'easeInOut' }
            : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
      }
    >
      <defs>
        <radialGradient id={furId} cx="42%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="68%" stopColor="#FFF1DC" />
          <stop offset="100%" stopColor="#EBD3B4" />
        </radialGradient>
        <linearGradient id={earId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFB8BA" />
          <stop offset="100%" stopColor="#F18D98" />
        </linearGradient>
        <linearGradient id={scarfId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#45B49F" />
          <stop offset="100%" stopColor="#227E70" />
        </linearGradient>
      </defs>

      {/* telinga kiri */}
      <motion.g
        style={{ transformOrigin: '94px 72px' }}
        animate={{ rotate: isCelebrating ? [0, -9, 3, 0] : [0, 0, -6, 2, 0] }}
        transition={
          isCelebrating
            ? { duration: 0.85, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 5.2, repeat: Infinity, ease: 'easeInOut', times: [0, 0.82, 0.9, 0.95, 1] }
        }
      >
        <path d="M84 74c-14-31-24-61-9-66 16-5 29 28 31 61" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.6" strokeLinejoin="round" />
        <path d="M84 64c-9-22-14-44-6-47 8-3 17 20 18 44" fill={`url(#${earId})`} />
      </motion.g>

      {/* telinga kanan */}
      <motion.g
        style={{ transformOrigin: '128px 70px' }}
        animate={{ rotate: isCelebrating ? [0, 9, -3, 0] : [0, 0, 6, -2, 0] }}
        transition={
          isCelebrating
            ? { duration: 0.85, repeat: Infinity, ease: 'easeInOut', delay: 0.1 }
            : { duration: 6.1, repeat: Infinity, ease: 'easeInOut', times: [0, 0.78, 0.86, 0.92, 1] }
        }
      >
        <path d="M122 72c10-32 23-62 39-55 15 7 3 39-14 66" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.6" strokeLinejoin="round" />
        <path d="M126 63c8-22 18-42 26-38 8 4 0 26-11 45" fill={`url(#${earId})`} />
      </motion.g>

      {/* badan & celemek */}
      <path d="M62 204c0-31 18-56 42-56s42 25 42 56Z" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.6" strokeLinejoin="round" />
      <path d="M77 166h54l8 38H69l8-38Z" fill="#FFF7E4" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M83 182h42v14a8 8 0 0 1-8 8H91a8 8 0 0 1-8-8v-14Z" fill="#E45340" opacity="0.16" stroke={INK} strokeWidth="2" />
      <path d="M97 191l7-4 7 4-7 6-7-6Z" fill="#E45340" opacity="0.8" />

      {/* syal toska */}
      <path d="M70 144c16 14 52 14 68 0 5 6 5 15-2 20-16 11-48 11-64 0-7-5-7-14-2-20Z" fill={`url(#${scarfId})`} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M111 161l16 10-7 13-17-12 8-11Z" fill="#329987" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      <circle cx="105" cy="161" r="8" fill="#FFD147" stroke={INK} strokeWidth="2.6" />

      {/* kepala */}
      <path d="M104 60c29 0 50 18 52 44 2 28-18 48-52 48s-54-20-52-48c2-26 23-44 52-44Z" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.8" strokeLinejoin="round" />
      <path d="M96 62c3-7 9-8 12-1 4-5 10-3 10 3" fill={`url(#${furId})`} stroke={INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M77 88c4-4 10-4 14-1" stroke="#9B6E52" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M117 87c4-3 10-3 14 1" stroke="#9B6E52" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.7" />

      {/* mata */}
      {isCelebrating ? (
        <>
          <path d="M77 104c4-7 12-7 16 0" stroke={INK} strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <path d="M115 104c4-7 12-7 16 0" stroke={INK} strokeWidth="4.2" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <motion.g
          style={{ transformOrigin: '104px 103px' }}
          animate={{ scaleY: [1, 1, 0.12, 1] }}
          transition={{ duration: 4.6, repeat: Infinity, times: [0, 0.92, 0.96, 1] }}
        >
          <ellipse cx="85" cy="103" rx="7.2" ry="8.5" fill={INK} />
          <circle cx={82.5 + pupilShift} cy="99.5" r="3" fill="#FFFFFF" />
          <circle cx={87.8 + pupilShift} cy="106.5" r="1.4" fill="#FFFFFF" opacity="0.9" />
          <ellipse cx="123" cy="103" rx="7.2" ry="8.5" fill={INK} />
          <circle cx={120.5 + pupilShift} cy="99.5" r="3" fill="#FFFFFF" />
          <circle cx={125.8 + pupilShift} cy="106.5" r="1.4" fill="#FFFFFF" opacity="0.9" />
        </motion.g>
      )}

      {/* pipi & hidung */}
      <ellipse cx="70" cy="117" rx="10.5" ry="6.8" fill="#FF9AA2" opacity={blushOpacity} />
      <ellipse cx="138" cy="117" rx="10.5" ry="6.8" fill="#FF9AA2" opacity={blushOpacity} />
      <path d="M97.5 113.5c0-3.5 13-3.5 13 0 0 3.5-4.5 7.5-6.5 7.5s-6.5-4-6.5-7.5Z" fill="#F28593" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="101.5" cy="112.5" r="1.6" fill="#FFD6DC" />

      {/* mulut sesuai suasana */}
      {mood === 'happy' || mood === 'celebrate' || mood === 'wave' ? (
        <>
          <path d="M91 124c3 5 9 6 13 1" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M104 125c4 5 10 4 13-1" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M95 127c3 11 15 11 18 0-5 2-13 2-18 0Z" fill="#E6666E" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M99 132c3 3 7 3 10 0" stroke="#F8A3A9" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      ) : mood === 'thinking' ? (
        <ellipse cx="104" cy="129" rx="5.2" ry="4.4" fill="#E87880" stroke={INK} strokeWidth="2.4" />
      ) : mood === 'guide' ? (
        <>
          <path d="M91 124c4 5 10 5 13 0" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M104 124c3 5 9 5 13 0" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse cx="104" cy="129.5" rx="5.2" ry="4" fill="#E87279" stroke={INK} strokeWidth="2" />
        </>
      ) : (
        <>
          <path d="M91 124c4 5 10 5 13 0" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M104 124c3 5 9 5 13 0" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      )}

      {/* lengan */}
      {mood === 'wave' ? (
        <>
          <motion.g
            style={{ transformOrigin: '138px 158px' }}
            animate={{ rotate: [-8, 12, -8] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M142 162c15-10 26-26 22-41-2-7-11-9-16-2-6 9-12 20-20 27" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="155" cy="123" r="3.4" fill="#F8AEAE" />
          </motion.g>
          <ellipse cx="70" cy="176" rx="15" ry="11" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.2" transform="rotate(-10 70 176)" />
        </>
      ) : mood === 'celebrate' ? (
        <>
          <motion.g
            style={{ transformOrigin: '76px 154px' }}
            animate={{ rotate: [-8, 10, -8] }}
            transition={{ duration: 0.72, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M68 158c-14-12-23-28-17-42 3-7 12-7 16 1 5 9 11 19 19 25" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="57" cy="121" r="3.2" fill="#F8AEAE" />
          </motion.g>
          <motion.g
            style={{ transformOrigin: '132px 154px' }}
            animate={{ rotate: [8, -10, 8] }}
            transition={{ duration: 0.72, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M140 158c14-12 23-28 17-42-3-7-12-7-16 1-5 9-11 19-19 25" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="151" cy="121" r="3.2" fill="#F8AEAE" />
          </motion.g>
        </>
      ) : mood === 'guide' ? (
        <>
          <ellipse cx="72" cy="178" rx="14" ry="10.5" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.2" />
          <path d="M138 164c14 2 27 8 34 2 5-4 4-13-4-15-9-2-20 0-28 2" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <ellipse cx="74" cy="179" rx="14.5" ry="10.5" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.2" transform="rotate(-12 74 179)" />
          <ellipse cx="134" cy="179" rx="14.5" ry="10.5" fill={`url(#${furId})`} stroke={INK} strokeWidth="3.2" transform="rotate(12 134 179)" />
        </>
      )}
    </motion.svg>
  );
};

export const BasketBackArt: React.FC = () => (
  <svg viewBox="0 0 210 155" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
    <path d="M44 74C44 18 166 18 166 74" fill="none" stroke={INK} strokeWidth="18" strokeLinecap="round" />
    <path d="M44 74C44 18 166 18 166 74" fill="none" stroke="#C88742" strokeWidth="11.5" strokeLinecap="round" />
    <path d="M44 74C44 18 166 18 166 74" fill="none" stroke="#EAB46D" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="10 9" />
    <ellipse cx="105" cy="76" rx="81" ry="18" fill="#78421B" stroke={INK} strokeWidth="3.4" />
  </svg>
);

export const BasketFrontArt: React.FC = () => {
  const gId = `bk-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 210 155" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E7AD63" />
          <stop offset="55%" stopColor="#C8833D" />
          <stop offset="100%" stopColor="#9A5C24" />
        </linearGradient>
      </defs>
      <ellipse cx="105" cy="144" rx="72" ry="9" fill="rgba(74,44,29,0.28)" />
      <path d="M24 76c0 9 162 9 162 0l-17 55c-3 9-12 13-24 13H65c-12 0-21-4-24-13L24 76Z" fill={`url(#${gId})`} stroke={INK} strokeWidth="3.6" strokeLinejoin="round" />
      <g stroke="#7C461B" strokeWidth="2.6" opacity="0.55" strokeLinecap="round">
        <path d="M35 96h140" /><path d="M40 114h130" /><path d="M47 130h116" />
        <path d="M56 83l7 58" /><path d="M81 84l3 59" /><path d="M105 85v59" />
        <path d="M129 84l-3 59" /><path d="M154 83l-7 58" />
      </g>
      <g stroke="#F8D293" strokeWidth="2" opacity="0.55" strokeLinecap="round">
        <path d="M45 93h24" /><path d="M90 93h30" /><path d="M138 93h24" />
        <path d="M62 111h24" /><path d="M114 111h28" />
      </g>
      <path d="M19 75c0-8 172-8 172 0s-172 12-172 0Z" fill="#EBB46C" stroke={INK} strokeWidth="3.6" strokeLinejoin="round" />
      <path d="M31 75c48 7 100 7 148 0" stroke="#9F6124" strokeWidth="2.6" strokeDasharray="10 7" strokeLinecap="round" fill="none" />
      <rect x="86" y="79" width="38" height="16" rx="4" fill="#FFF3DF" stroke={INK} strokeWidth="2.2" />
      <rect x="94" y="81" width="7" height="12" fill="#E45340" opacity="0.88" />
      <rect x="109" y="81" width="7" height="12" fill="#E45340" opacity="0.88" />
    </svg>
  );
};

export const BackdropArt: React.FC<{ cloudAClass: string; cloudBClass: string; cloudCClass: string; sunClass: string }> = ({
  cloudAClass,
  cloudBClass,
  cloudCClass,
  sunClass
}) => {
  const safeId = useId().replace(/:/g, '');
  const skyId = `sky-${safeId}`;
  const hill1 = `h1-${safeId}`;
  const hill2 = `h2-${safeId}`;
  const hill3 = `h3-${safeId}`;
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8AD8FA" />
          <stop offset="48%" stopColor="#C8EEFF" />
          <stop offset="80%" stopColor="#FFF2CC" />
          <stop offset="100%" stopColor="#FFE5A8" />
        </linearGradient>
        <linearGradient id={hill1} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A8DF76" />
          <stop offset="100%" stopColor="#76BE51" />
        </linearGradient>
        <linearGradient id={hill2} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8AD164" />
          <stop offset="100%" stopColor="#58A841" />
        </linearGradient>
        <linearGradient id={hill3} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#72C456" />
          <stop offset="100%" stopColor="#448E38" />
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill={`url(#${skyId})`} />
      <g className={sunClass} transform="translate(1190 190)">
        <circle r="110" fill="#FFF7C4" opacity="0.34" />
        <circle r="76" fill="#FFE87C" opacity="0.52" />
        <circle r="48" fill="#FFD94E" />
      </g>
      <g className={cloudAClass} fill="#FFFDF7" opacity="0.92">
        <ellipse cx="260" cy="210" rx="58" ry="26" />
        <circle cx="222" cy="200" r="24" /><circle cx="258" cy="184" r="32" /><circle cx="298" cy="200" r="22" />
      </g>
      <g className={cloudBClass} fill="#FFFDF7" opacity="0.86">
        <ellipse cx="820" cy="170" rx="52" ry="22" />
        <circle cx="790" cy="162" r="20" /><circle cx="822" cy="148" r="28" /><circle cx="854" cy="164" r="19" />
      </g>
      <g className={cloudCClass} fill="#FFFDF7" opacity="0.8">
        <ellipse cx="1060" cy="270" rx="44" ry="18" />
        <circle cx="1034" cy="264" r="17" /><circle cx="1062" cy="252" r="23" /><circle cx="1088" cy="265" r="16" />
      </g>
      <path d="M-20 560Q260 400 580 510T1220 470Q1360 450 1460 510V900H-20Z" fill={`url(#${hill1})`} />
      <g opacity="0.95">
        <rect x="190" y="458" width="16" height="44" rx="6" fill="#9E6A3E" />
        <circle cx="198" cy="434" r="38" fill="#5CB34C" /><circle cx="174" cy="446" r="26" fill="#6EC458" /><circle cx="222" cy="446" r="25" fill="#4E9E42" />
        <circle cx="186" cy="428" r="5" fill="#E65242" /><circle cx="212" cy="440" r="5" fill="#E65242" />
        <rect x="1220" y="446" width="18" height="48" rx="6" fill="#9E6A3E" />
        <circle cx="1229" cy="418" r="42" fill="#58AE48" /><circle cx="1202" cy="432" r="28" fill="#6EC458" /><circle cx="1256" cy="432" r="28" fill="#49983D" />
        <circle cx="1215" cy="414" r="5.5" fill="#F99A2E" /><circle cx="1244" cy="428" r="5.5" fill="#F99A2E" />
        <rect x="1030" y="464" width="13" height="34" rx="5" fill="#A87447" />
        <circle cx="1036" cy="444" r="28" fill="#72C45B" /><circle cx="1050" cy="452" r="19" fill="#59AA46" />
        <rect x="592" y="470" width="14" height="58" rx="5" fill="#9E6A3E" />
        <circle cx="599" cy="448" r="30" fill="#63B951" /><circle cx="578" cy="458" r="20" fill="#77CA60" /><circle cx="620" cy="458" r="19" fill="#4E9E42" />
        <circle cx="590" cy="442" r="4.8" fill="#E65242" /><circle cx="611" cy="452" r="4.5" fill="#E65242" />
        <rect x="826" y="468" width="15" height="62" rx="5" fill="#9E6A3E" />
        <circle cx="833" cy="442" r="34" fill="#5CB34C" /><circle cx="810" cy="454" r="22" fill="#72C45A" /><circle cx="856" cy="454" r="22" fill="#49983D" />
        <circle cx="822" cy="436" r="5" fill="#F99A2E" /><circle cx="844" cy="448" r="5" fill="#F99A2E" />
      </g>
      <path d="M-20 620Q360 470 760 585T1460 545V900H-20Z" fill={`url(#${hill2})`} />
      <g fill="#FFF7E6" stroke="#C5A984" strokeWidth="2">
        <rect x="0" y="554" width="1440" height="8" />
        <rect x="0" y="576" width="1440" height="8" />
        <path d="M70 540l9-10 9 10v64H70z" /><path d="M126 540l9-10 9 10v64h-18z" />
        <path d="M182 540l9-10 9 10v64h-18z" /><path d="M238 540l9-10 9 10v64h-18z" />
        <path d="M294 540l9-10 9 10v64h-18z" /><path d="M350 540l9-10 9 10v64h-18z" />
        <path d="M510 540l9-10 9 10v64h-18z" /><path d="M566 540l9-10 9 10v64h-18z" />
        <path d="M622 540l9-10 9 10v64h-18z" /><path d="M678 540l9-10 9 10v64h-18z" />
        <path d="M734 540l9-10 9 10v64h-18z" /><path d="M790 540l9-10 9 10v64h-18z" />
        <path d="M846 540l9-10 9 10v64h-18z" /><path d="M902 540l9-10 9 10v64h-18z" />
        <path d="M1070 534l9-10 9 10v64h-18z" /><path d="M1126 534l9-10 9 10v64h-18z" />
        <path d="M1182 534l9-10 9 10v64h-18z" /><path d="M1238 534l9-10 9 10v64h-18z" />
        <path d="M1294 534l9-10 9 10v64h-18z" /><path d="M1350 534l9-10 9 10v64h-18z" />
      </g>
      <path d="M-20 680Q320 570 720 660T1460 615V900H-20Z" fill={`url(#${hill3})`} />
      <g>
        <circle cx="110" cy="642" r="7" fill="#FFFDF6" /><circle cx="110" cy="642" r="3.2" fill="#FFD147" />
        <circle cx="164" cy="662" r="6" fill="#FFB2B8" /><circle cx="164" cy="662" r="2.6" fill="#FFD147" />
        <circle cx="640" cy="648" r="6.5" fill="#FFFDF6" /><circle cx="640" cy="648" r="3" fill="#FFD147" />
        <circle cx="710" cy="670" r="6" fill="#FFB2B8" /><circle cx="710" cy="670" r="2.8" fill="#FFD147" />
        <circle cx="792" cy="656" r="6.5" fill="#FFE87C" /><circle cx="792" cy="656" r="2.8" fill="#E87D2F" />
        <circle cx="1290" cy="626" r="7" fill="#FFFDF6" /><circle cx="1290" cy="626" r="3.2" fill="#FFD147" />
        <circle cx="1340" cy="648" r="6.5" fill="#FFE87C" /><circle cx="1340" cy="648" r="2.8" fill="#E87D2F" />
        <circle cx="290" cy="672" r="5.5" fill="#FFFDF6" /><circle cx="290" cy="672" r="2.5" fill="#FFD147" />
        <circle cx="1180" cy="656" r="5.5" fill="#FFB2B8" /><circle cx="1180" cy="656" r="2.5" fill="#FFD147" />
      </g>
    </svg>
  );
};

export const AwningArt: React.FC<{ buntingClass: string }> = ({ buntingClass }) => {
  const stripeCount = 12;
  const w = 1440;
  const sw = w / stripeCount;
  const flagColors = ['#FFD147', '#45B49F', '#FF8E82', '#7BC950', '#FFD147', '#45B49F', '#FF8E82', '#7BC950'];

  return (
    <svg viewBox="0 0 1440 175" preserveAspectRatio="xMidYMin slice" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      <path d="M0 78h1440v28Q720 132 0 106Z" fill="rgba(74,44,29,0.14)" />
      <rect x="18" y="0" width="22" height="175" fill="#9D6234" stroke={INK} strokeWidth="2.5" />
      <rect x="1400" y="0" width="22" height="175" fill="#9D6234" stroke={INK} strokeWidth="2.5" />
      <g className={buntingClass}>
        <path d="M40 94Q720 152 1400 94" stroke={INK} strokeWidth="3" fill="none" />
        {flagColors.map((color, j) => {
          const fx = 155 + j * 155;
          const fy = 104 + Math.sin((j / 7) * Math.PI) * 26;
          return <path key={j} d={`M${fx} ${fy}l30 2-17 34Z`} fill={color} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />;
        })}
      </g>
      {Array.from({ length: stripeCount }, (_, i) => {
        const x = i * sw;
        const fill = i % 2 === 0 ? '#DF4B3C' : '#FFF4DE';
        const dark = i % 2 === 0 ? '#B73227' : '#EBDCBD';
        return (
          <g key={i}>
            <rect x={x} y="0" width={sw + 0.5} height="66" fill={fill} />
            <rect x={x} y="56" width={sw + 0.5} height="10" fill={dark} opacity="0.45" />
            <path d={`M${x} 64h${sw + 0.5}v18c0 22-${sw} 22-${sw} 0V64Z`} fill={fill} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          </g>
        );
      })}
      <line x1="0" y1="64" x2="1440" y2="64" stroke={INK} strokeWidth="3" />
      <path d="M0 58h1440" stroke="#FFFDF6" strokeWidth="2" strokeDasharray="10 8" opacity="0.55" />
    </svg>
  );
};

export const ButterflyArt: React.FC<{ color?: string }> = ({ color = '#FFD147' }) => (
  <svg viewBox="0 0 42 36" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
    <ellipse cx="14" cy="14" rx="10" ry="8" fill={color} stroke={INK} strokeWidth="2" transform="rotate(-24 14 14)" />
    <ellipse cx="28" cy="14" rx="10" ry="8" fill={color} stroke={INK} strokeWidth="2" transform="rotate(24 28 14)" />
    <ellipse cx="15" cy="24" rx="6.5" ry="5.5" fill={color} stroke={INK} strokeWidth="1.8" transform="rotate(-12 15 24)" />
    <ellipse cx="27" cy="24" rx="6.5" ry="5.5" fill={color} stroke={INK} strokeWidth="1.8" transform="rotate(12 27 24)" />
    <rect x="19" y="10" width="4" height="17" rx="2" fill={INK} />
  </svg>
);
