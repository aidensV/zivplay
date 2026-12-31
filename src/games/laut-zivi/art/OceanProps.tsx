/* ZivPlay — Laut Zivi: ilustrasi SVG penutup persembunyian, hiasan taman karang, sampah, alat rawat */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type {
  CareToolId,
  GardenDecorId,
  HidingSpotKind,
  TrashBinId,
  TrashKind
} from '../logic/types';

export const HidingSpotArt: React.FC<{ kind: HidingSpotKind }> = ({ kind }) => {
  const style: React.CSSProperties = { width: '100%', height: '100%', display: 'block', overflow: 'visible' };
  switch (kind) {
    case 'coral-pink':
      return (
        <svg viewBox="0 0 110 100" aria-hidden="true" style={style}>
          <path d="M26 88 C20 62 12 44 22 30 C30 20 40 32 40 48 C40 24 46 12 58 14 C68 16 66 36 66 50 C70 30 82 22 90 32 C98 44 86 64 82 88 Z" fill="#F27298" stroke={ZIV_INK} strokeWidth="3.6" strokeLinejoin="round" />
          <circle cx="34" cy="48" r="4" fill="#FFB2C9" />
          <circle cx="56" cy="36" r="4.5" fill="#FFB2C9" />
          <circle cx="76" cy="54" r="4" fill="#FFB2C9" />
          <path d="M18 88 Q55 96 92 88" stroke={ZIV_INK} strokeWidth="4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'coral-gold':
      return (
        <svg viewBox="0 0 110 100" aria-hidden="true" style={style}>
          <path d="M22 86 C16 58 30 34 46 38 C44 16 64 10 70 28 C84 22 96 42 86 86 Z" fill="#F7B845" stroke={ZIV_INK} strokeWidth="3.6" strokeLinejoin="round" />
          <path d="M36 74 Q42 56 50 74 M60 72 Q68 50 74 72" stroke="#FFE69B" strokeWidth="5" strokeLinecap="round" fill="none" />
          <circle cx="56" cy="42" r="4.5" fill="#FFF0B8" />
        </svg>
      );
    case 'kelp-bush':
      return (
        <svg viewBox="0 0 110 100" aria-hidden="true" style={style}>
          <path d="M32 90 Q18 62 32 34 Q42 18 46 36 Q42 64 46 90 Z" fill="#46B86E" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M56 90 Q48 56 58 20 Q68 6 70 28 Q72 60 66 90 Z" fill="#5ED17D" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M74 90 Q90 66 80 38 Q74 24 68 42 Q70 66 64 90 Z" fill="#3AA364" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
        </svg>
      );
    case 'giant-shell':
      return (
        <svg viewBox="0 0 110 94" aria-hidden="true" style={style}>
          <path d="M16 74 C12 30 40 16 55 16 C70 16 98 30 94 74 C76 84 34 84 16 74 Z" fill="#E6B2EE" stroke={ZIV_INK} strokeWidth="3.6" strokeLinejoin="round" />
          <path d="M36 22 L44 74 M55 18 L55 76 M74 22 L66 74" stroke="#B973C7" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M22 72 Q55 82 88 72" stroke="#FFF4FF" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.8" />
        </svg>
      );
    case 'rock-arch':
      return (
        <svg viewBox="0 0 110 96" aria-hidden="true" style={style}>
          <path d="M14 86 C14 40 36 16 56 16 C76 16 96 40 96 86 Z" fill="#7D95AB" stroke={ZIV_INK} strokeWidth="3.6" strokeLinejoin="round" />
          <path d="M28 50 Q42 36 56 44" stroke="#A8C0D6" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="44" cy="68" rx="14" ry="12" fill="#5D7388" opacity="0.55" />
        </svg>
      );
    case 'anemone-puff':
      return (
        <svg viewBox="0 0 110 100" aria-hidden="true" style={style}>
          <ellipse cx="55" cy="80" rx="34" ry="12" fill="#B5559E" stroke={ZIV_INK} strokeWidth="3.2" />
          <path d="M24 78 Q18 52 28 32 M38 76 Q32 42 42 20 M54 74 Q54 38 56 16 M70 76 Q76 42 68 22 M84 78 Q92 54 82 34" stroke="#F082D1" strokeWidth="10" strokeLinecap="round" />
          <path d="M24 78 Q18 52 28 32 M38 76 Q32 42 42 20 M54 74 Q54 38 56 16 M70 76 Q76 42 68 22 M84 78 Q92 54 82 34" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" />
          <circle cx="28" cy="30" r="5" fill="#FFE866" />
          <circle cx="42" cy="19" r="5" fill="#FFE866" />
          <circle cx="56" cy="16" r="5" fill="#FFE866" />
          <circle cx="68" cy="21" r="5" fill="#FFE866" />
          <circle cx="82" cy="32" r="5" fill="#FFE866" />
        </svg>
      );
    case 'amphora':
      return (
        <svg viewBox="0 0 100 100" aria-hidden="true" style={style}>
          <path d="M36 28 C20 34 22 52 34 52 M64 28 C80 34 78 52 66 52" stroke="#CF7E4A" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M36 22 H64 L60 36 C74 44 78 72 62 88 H38 C22 72 26 44 40 36 Z" fill="#E3975C" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M34 56 Q50 64 66 56" stroke="#FFE0A6" strokeWidth="4" strokeLinecap="round" fill="none" />
          <rect x="33" y="16" width="34" height="10" rx="5" fill="#F2AF74" stroke={ZIV_INK} strokeWidth="3" />
        </svg>
      );
    case 'pearl-rock':
      return (
        <svg viewBox="0 0 110 96" aria-hidden="true" style={style}>
          <path d="M16 84 C12 46 34 22 58 22 C84 22 98 48 94 84 Z" fill="#6E82C9" stroke={ZIV_INK} strokeWidth="3.6" strokeLinejoin="round" />
          <circle cx="44" cy="48" r="6" fill="#E4EEFF" stroke={ZIV_INK} strokeWidth="2.2" />
          <circle cx="68" cy="58" r="5" fill="#FFE87A" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="62" cy="36" r="4" fill="#FFD1F4" />
        </svg>
      );
  }
};

export const GardenDecorArt: React.FC<{ id: GardenDecorId }> = ({ id }) => {
  const style: React.CSSProperties = { width: '100%', height: '100%', display: 'block', overflow: 'visible' };
  switch (id) {
    case 'fan-coral':
      return <HidingSpotArt kind="coral-pink" />;
    case 'kelp':
      return <HidingSpotArt kind="kelp-bush" />;
    case 'staghorn':
      return <HidingSpotArt kind="coral-gold" />;
    case 'anemone':
      return <HidingSpotArt kind="anemone-puff" />;
    case 'brain-coral':
      return (
        <svg viewBox="0 0 100 84" aria-hidden="true" style={style}>
          <path d="M12 72 C12 30 88 30 88 72 Z" fill="#F5866E" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M26 56 Q34 46 42 56 T58 56 T74 56" stroke="#FFD2C4" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M34 42 Q44 34 54 42 T70 42" stroke="#FFD2C4" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'lantern-rock':
      return (
        <svg viewBox="0 0 96 106" aria-hidden="true" style={style}>
          <path d="M32 94 L42 36 L60 36 L68 94 Z" fill="#5D7496" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <circle cx="51" cy="26" r="18" fill="#FFE675" opacity="0.4" />
          <circle cx="51" cy="26" r="11" fill="#FFD147" stroke={ZIV_INK} strokeWidth="3" />
          <circle cx="47" cy="22" r="3.5" fill="#FFFDF0" />
        </svg>
      );
    case 'sandcastle':
      return (
        <svg viewBox="0 0 116 106" aria-hidden="true" style={style}>
          <rect x="20" y="54" width="76" height="40" rx="6" fill="#F7D58B" stroke={ZIV_INK} strokeWidth="3.4" />
          <rect x="14" y="34" width="22" height="60" rx="4" fill="#F2C66D" stroke={ZIV_INK} strokeWidth="3.2" />
          <rect x="80" y="34" width="22" height="60" rx="4" fill="#F2C66D" stroke={ZIV_INK} strokeWidth="3.2" />
          <path d="M12 34 L25 14 L38 34 Z" fill="#E85A5A" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M78 34 L91 14 L104 34 Z" fill="#46B8C8" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M46 94 V72 C46 62 70 62 70 72 V94 Z" fill="#7D4F30" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M58 54 V24 L74 30 L58 38" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
        </svg>
      );
    case 'shell-arch':
      return (
        <svg viewBox="0 0 116 98" aria-hidden="true" style={style}>
          <path d="M18 88 C18 26 98 26 98 88 H78 C78 48 38 48 38 88 Z" fill="#F2C4EE" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <circle cx="58" cy="24" r="9" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="32" cy="44" r="6" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="84" cy="44" r="6" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.4" />
        </svg>
      );
    case 'bubble-pipe':
      return (
        <svg viewBox="0 0 96 108" aria-hidden="true" style={style}>
          <rect x="34" y="46" width="28" height="50" rx="8" fill="#4CC7C7" stroke={ZIV_INK} strokeWidth="3.4" />
          <ellipse cx="48" cy="46" rx="18" ry="8" fill="#8AE8E8" stroke={ZIV_INK} strokeWidth="3" />
          <circle cx="48" cy="30" r="8" fill="#DDFBFF" stroke="#2D8B9B" strokeWidth="2.2" />
          <circle cx="36" cy="18" r="5" fill="#DDFBFF" stroke="#2D8B9B" strokeWidth="2" />
          <circle cx="58" cy="14" r="6.5" fill="#DDFBFF" stroke="#2D8B9B" strokeWidth="2" />
        </svg>
      );
    case 'pearl-chest':
      return (
        <svg viewBox="0 0 108 92" aria-hidden="true" style={style}>
          <path d="M18 46 C18 20 90 20 90 46 Z" fill="#B5743E" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <rect x="18" y="44" width="72" height="38" rx="6" fill="#9E5E2D" stroke={ZIV_INK} strokeWidth="3.4" />
          <rect x="18" y="42" width="72" height="9" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="54" cy="46" r="7" fill="#FFE680" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="38" cy="38" r="6" fill="#FFFDF8" />
          <circle cx="70" cy="38" r="6" fill="#FFFDF8" />
        </svg>
      );
    case 'sea-tulip':
      return (
        <svg viewBox="0 0 96 108" aria-hidden="true" style={style}>
          <path d="M48 96 Q44 68 48 44" stroke="#42B878" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M30 50 C26 24 44 16 48 30 C52 16 70 24 66 50 C60 62 36 62 30 50 Z" fill="#FF7CA8" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <circle cx="48" cy="38" r="6" fill="#FFE87C" />
        </svg>
      );
    case 'star-pillar':
      return (
        <svg viewBox="0 0 96 112" aria-hidden="true" style={style}>
          <rect x="34" y="42" width="28" height="58" rx="6" fill="#F2E4C8" stroke={ZIV_INK} strokeWidth="3.4" />
          <rect x="26" y="92" width="44" height="12" rx="5" fill="#DFCA9E" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M48 10 L54 24 L68 25 L57 35 L60 48 L48 41 L36 48 L39 35 L28 25 L42 24 Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
  }
};

export const TrashArt: React.FC<{ kind: TrashKind }> = ({ kind }) => {
  const style: React.CSSProperties = { width: '100%', height: '100%', display: 'block', overflow: 'visible' };
  switch (kind) {
    case 'bottle':
      return (
        <svg viewBox="0 0 80 100" aria-hidden="true" style={style}>
          <rect x="31" y="8" width="18" height="12" rx="4" fill="#2575B8" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M30 20 H50 L58 34 V82 A10 10 0 0 1 48 92 H32 A10 10 0 0 1 22 82 V34 Z" fill="#9EE2FA" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <rect x="22" y="46" width="36" height="20" fill="#4EB4E6" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M32 34 V40 M32 72 V80" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
        </svg>
      );
    case 'bag':
      return (
        <svg viewBox="0 0 92 96" aria-hidden="true" style={style}>
          <path d="M30 30 C28 14 40 12 40 30 M52 30 C52 12 64 14 62 30" fill="none" stroke={ZIV_INK} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M22 30 L70 30 L76 80 A8 8 0 0 1 68 88 H24 A8 8 0 0 1 16 80 Z" fill="#DCEFF7" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M32 52 Q46 60 60 52" stroke="#9ACCE0" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'cup':
      return (
        <svg viewBox="0 0 84 96" aria-hidden="true" style={style}>
          <path d="M46 10 L54 28" stroke="#E85A5A" strokeWidth="5" strokeLinecap="round" />
          <path d="M22 30 H62 L56 86 H28 Z" fill="#B6EBF9" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <rect x="18" y="24" width="48" height="10" rx="5" fill="#7BD6F2" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M26 52 H58" stroke="#45AEE0" strokeWidth="6" />
        </svg>
      );
    case 'can':
      return (
        <svg viewBox="0 0 80 96" aria-hidden="true" style={style}>
          <rect x="20" y="18" width="40" height="64" rx="10" fill="#F09846" stroke={ZIV_INK} strokeWidth="3.4" />
          <ellipse cx="40" cy="20" rx="20" ry="7" fill="#D9D9D9" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M20 46 Q40 54 60 46" stroke="#FFE08C" strokeWidth="6" fill="none" />
          <path d="M20 62 Q40 70 60 62" stroke="#D16F28" strokeWidth="4" fill="none" />
        </svg>
      );
    case 'tin':
      return (
        <svg viewBox="0 0 86 78" aria-hidden="true" style={style}>
          <circle cx="43" cy="40" r="28" fill="#E3E6EC" stroke={ZIV_INK} strokeWidth="3.4" />
          <circle cx="43" cy="40" r="18" fill="#F29B4B" stroke={ZIV_INK} strokeWidth="2.8" />
          <path d="M36 40 H50" stroke="#FFF4DB" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'jar':
      return (
        <svg viewBox="0 0 84 98" aria-hidden="true" style={style}>
          <rect x="26" y="12" width="32" height="12" rx="4" fill="#6BBF8C" stroke={ZIV_INK} strokeWidth="3" />
          <rect x="18" y="24" width="48" height="60" rx="14" fill="#B5F2CF" stroke={ZIV_INK} strokeWidth="3.4" />
          <path d="M28 38 V66" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          <rect x="24" y="48" width="36" height="16" rx="4" fill="#FFF7DF" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
  }
};

export const RecycleBinArt: React.FC<{ binId: TrashBinId; glow?: boolean }> = ({ binId, glow }) => {
  const palette =
    binId === 'plastic'
      ? { body: '#2FA6D6', rim: '#7AD9F7' }
      : binId === 'metal'
        ? { body: '#E88C34', rim: '#FFD07A' }
        : { body: '#41B384', rim: '#9BE9C5' };
  return (
    <svg viewBox="0 0 116 94" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
      {glow && <ellipse cx="58" cy="52" rx="54" ry="38" fill="#FFF49A" opacity="0.55" />}
      <path d="M20 26 H96 L88 82 A8 8 0 0 1 80 88 H36 A8 8 0 0 1 28 82 Z" fill={palette.body} stroke={ZIV_INK} strokeWidth="3.6" strokeLinejoin="round" />
      <rect x="14" y="16" width="88" height="14" rx="7" fill={palette.rim} stroke={ZIV_INK} strokeWidth="3.4" />
      {/* Garis jaring */}
      <path d="M40 34 L44 82 M58 34 V82 M76 34 L72 82 M28 54 H88 M30 70 H86" stroke="#FFFDF6" strokeWidth="2.4" opacity="0.5" />
    </svg>
  );
};

export const CareToolArt: React.FC<{ tool: CareToolId }> = ({ tool }) => {
  const style: React.CSSProperties = { width: '100%', height: '100%', display: 'block' };
  switch (tool) {
    case 'bubble':
      return (
        <svg viewBox="0 0 72 72" aria-hidden="true" style={style}>
          <circle cx="30" cy="40" r="18" fill="#B5F2FF" stroke={ZIV_INK} strokeWidth="3" />
          <circle cx="24" cy="34" r="5" fill="#FFFFFF" />
          <circle cx="50" cy="24" r="11" fill="#DDFBFF" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="47" cy="20" r="3" fill="#FFFFFF" />
        </svg>
      );
    case 'sponge':
      return (
        <svg viewBox="0 0 72 72" aria-hidden="true" style={style}>
          <rect x="12" y="20" width="48" height="34" rx="10" fill="#FFD147" stroke={ZIV_INK} strokeWidth="3.2" />
          <circle cx="26" cy="32" r="4" fill="#E39D1E" />
          <circle cx="44" cy="30" r="3.2" fill="#E39D1E" />
          <circle cx="36" cy="44" r="4.5" fill="#E39D1E" />
          <circle cx="50" cy="42" r="2.8" fill="#E39D1E" />
        </svg>
      );
    case 'feed':
      return (
        <svg viewBox="0 0 72 72" aria-hidden="true" style={style}>
          <path d="M22 52 Q24 22 36 16 Q44 26 42 52 Z" fill="#52C96E" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M36 52 Q46 28 56 26 Q58 40 48 54 Z" fill="#7DE07A" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="22" cy="24" r="6" fill="#FF9852" stroke={ZIV_INK} strokeWidth="2.4" />
        </svg>
      );
    case 'light':
      return (
        <svg viewBox="0 0 72 72" aria-hidden="true" style={style}>
          <circle cx="36" cy="34" r="24" fill="#FFF199" opacity="0.55" />
          <circle cx="36" cy="34" r="15" fill="#FFD147" stroke={ZIV_INK} strokeWidth="3" />
          <rect x="28" y="49" width="16" height="10" rx="4" fill="#9E7454" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="31" cy="29" r="4" fill="#FFFDF6" />
        </svg>
      );
  }
};

export const OceanHomeGoalArt: React.FC<{
  kind: 'anemone' | 'shell' | 'kelp' | 'castle' | 'lantern';
}> = ({ kind }) => {
  switch (kind) {
    case 'anemone':
      return <GardenDecorArt id="anemone" />;
    case 'shell':
      return <GardenDecorArt id="shell-arch" />;
    case 'kelp':
      return <GardenDecorArt id="kelp" />;
    case 'castle':
      return <GardenDecorArt id="sandcastle" />;
    case 'lantern':
      return <GardenDecorArt id="lantern-rock" />;
  }
};

export const OceanBadgeIcon: React.FC<{
  name: 'map' | 'garden' | 'help' | 'reset' | 'trash' | 'move' | 'wave' | 'sparkle';
}> = ({ name }) => {
  const s: React.CSSProperties = { width: '100%', height: '100%', display: 'block' };
  switch (name) {
    case 'map':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true" style={s}>
          <path d="M4 9l8-3 8 3 8-3v17l-8 3-8-3-8 3V9Z" fill="#FFF2C8" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M12 6v17M20 9v17" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="16" cy="15" r="3" fill="#22A8B8" />
        </svg>
      );
    case 'garden':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true" style={s}>
          <path d="M8 26c0-8 4-14 8-14s8 6 8 14" fill="#F27298" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M16 26c-4-6-2-16 0-20 2 4 4 14 0 20Z" fill="#52C96E" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="23" cy="12" r="3" fill="#FFD147" />
        </svg>
      );
    case 'help':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true" style={s}>
          <circle cx="16" cy="16" r="12" fill="#FFE675" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="16" cy="22" r="2" fill={ZIV_INK} />
          <path d="M12.5 12.5a3.5 3.5 0 1 1 5.6 2.8c-1.4 1-2.1 1.6-2.1 3" fill="none" stroke={ZIV_INK} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'reset':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true" style={s}>
          <path d="M24 16a8 8 0 1 1-2.6-5.9" fill="none" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" />
          <path d="M20 5l4.4 5-6.2 1.2" fill={ZIV_INK} />
        </svg>
      );
    case 'trash':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true" style={s}>
          <rect x="8" y="10" width="16" height="17" rx="3" fill="#F07268" stroke={ZIV_INK} strokeWidth="2.4" />
          <path d="M6 10h20M12 6h8" stroke={ZIV_INK} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'move':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true" style={s}>
          <path d="M16 5v22M5 16h22M16 5l-4 4M16 5l4 4M16 27l-4-4M16 27l4-4M5 16l4-4M5 16l4 4M27 16l-4-4M27 16l-4 4" fill="none" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true" style={s}>
          <path d="M4 16c4-6 8 6 12 0s8 6 12 0" fill="none" stroke="#22A8B8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M4 22c4-5 8 5 12 0s8 5 12 0" fill="none" stroke={ZIV_INK} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true" style={s}>
          <path d="M16 4l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
  }
};
