/* ZivPlay — Angkasa Zivi: ilustrasi SVG roket Zivi */
import React from 'react';
import { motion } from 'motion/react';
import { ZIV_INK } from '../../../shared/art/sharedArt';

interface RocketArtProps {
  orientation?: 'up' | 'right';
  thrusting?: boolean;
  filledSlots?: number;
  totalSlots?: number;
}

export const RocketArt: React.FC<RocketArtProps> = ({
  orientation = 'up',
  thrusting = false,
  filledSlots = 0,
  totalSlots = 0
}) => {
  const rot = orientation === 'right' ? 90 : 0;
  return (
    <svg
      viewBox="0 0 100 120"
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        overflow: 'visible',
        transform: `rotate(${rot}deg)`
      }}
      aria-hidden="true"
    >
      {/* Api pendorong */}
      <motion.g
        style={{ transformOrigin: '50px 92px' }}
        animate={thrusting ? { scaleY: [0.95, 1.35, 1.05], opacity: [0.9, 1, 0.9] } : { scaleY: [0.85, 1.02, 0.85] }}
        transition={{ duration: thrusting ? 0.25 : 0.7, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M38 92c2 16 12 24 12 24s10-8 12-24H38Z" fill="#FF7B3D" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M43 92c1 10 7 15 7 15s6-5 7-15H43Z" fill="#FFE066" />
      </motion.g>

      {/* Sayap kiri & kanan */}
      <path d="M29 66c-12 6-17 18-17 26h19l-2-26Z" fill="#E85A4B" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M71 66c12 6 17 18 17 26H69l2-26Z" fill="#E85A4B" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />

      {/* Badan roket */}
      <path d="M50 8C34 26 28 50 28 84h44C72 50 66 26 50 8Z" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />

      {/* Moncong merah */}
      <path d="M50 8c-7.5 8.5-12.5 18.5-15.6 29h31.2C62.5 26.5 57.5 16.5 50 8Z" fill="#FF6B57" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />

      {/* Sabuk toska */}
      <rect x="29" y="74" width="42" height="10" rx="3" fill="#45B8A1" stroke={ZIV_INK} strokeWidth="2.6" />

      {/* Jendela kaca */}
      <circle cx="50" cy="52" r="13" fill="#63D2FF" stroke={ZIV_INK} strokeWidth="3.2" />
      <circle cx="46" cy="48" r="4" fill="#E6F9FF" opacity="0.85" />
      {/* Indikator Zivi mini di jendela */}
      <ellipse cx="47" cy="55" rx="2.4" ry="4" fill="#FFF4DF" stroke={ZIV_INK} strokeWidth="1.2" />
      <ellipse cx="53" cy="55" rx="2.4" ry="4" fill="#FFF4DF" stroke={ZIV_INK} strokeWidth="1.2" />
      <circle cx="50" cy="58.5" r="4.6" fill="#FFF4DF" stroke={ZIV_INK} strokeWidth="1.4" />
      <circle cx="48.5" cy="58" r="0.9" fill={ZIV_INK} />
      <circle cx="51.5" cy="58" r="0.9" fill={ZIV_INK} />

      {/* Indikator muatan bila dipakai pada tahap launch */}
      {totalSlots > 0 && (
        <g>
          {Array.from({ length: totalSlots }, (_, idx) => {
            const gap = 36 / Math.max(1, totalSlots);
            const cx = 32 + gap * idx + gap / 2;
            const lit = idx < filledSlots;
            return (
              <circle
                key={idx}
                cx={cx}
                cy="79"
                r="3.2"
                fill={lit ? '#FFD147' : '#1E4A59'}
                stroke={ZIV_INK}
                strokeWidth="1.3"
              />
            );
          })}
        </g>
      )}
    </svg>
  );
};
