/* ZivPlay — Studio Lukis Zivi: latar studio cerah dengan bintik cat pastel */
import React from 'react';
import type { ArtThemeDef } from '../logic/types';

export const StudioScenery: React.FC<{ theme: ArtThemeDef }> = ({ theme }) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `linear-gradient(180deg, ${theme.wallTop} 0%, ${theme.wallBottom} 76%, #E8C59B 76%, #D6A774 100%)`,
        overflow: 'hidden'
      }}
      aria-hidden="true"
    >
      {/* Cahaya jendela studio */}
      <div
        style={{
          position: 'absolute',
          left: '-10vmax',
          top: '-12vmax',
          width: '48vmax',
          height: '48vmax',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.68) 0%, transparent 70%)'
        }}
      />
      {/* Bendera kertas hias halus di atas */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        {/* Bintik cat lembut di dinding */}
        <circle cx="8" cy="22" r="3" fill="#FF9838" opacity="0.2" />
        <circle cx="15" cy="18" r="1.8" fill="#4AA8FF" opacity="0.24" />
        <circle cx="88" cy="16" r="3.6" fill="#FF82C4" opacity="0.22" />
        <circle cx="94" cy="28" r="2.2" fill="#63D471" opacity="0.22" />
        <circle cx="7" cy="64" r="2.5" fill="#8F7BFF" opacity="0.18" />
        <circle cx="92" cy="62" r="2.8" fill="#FFD447" opacity="0.28" />
        {/* Garis meja kayu */}
        <line x1="0" y1="76" x2="100" y2="76" stroke="#B67C46" strokeWidth="0.6" opacity="0.6" />
      </svg>
    </div>
  );
};
