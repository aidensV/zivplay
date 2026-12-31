/* ZivPlay — Dapur Zivi: ilustrasi SVG lokal bahan makanan & hiasan piring */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { IngredientId, ToppingId } from '../logic/types';

export const IngredientArt: React.FC<{ id: IngredientId; sliced?: boolean }> = ({
  id,
  sliced = false
}) => {
  const wrapStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    display: 'block',
    overflow: 'visible'
  };

  if (sliced) {
    // Visual irisan segar ketika sudah dipotong di talenan
    const sliceColors: Record<IngredientId, { outer: string; inner: string; seed?: string }> = {
      apple: { outer: '#E5473E', inner: '#FFF6D8', seed: '#5E3A24' },
      banana: { outer: '#F7D454', inner: '#FFF6CE', seed: '#D9B14C' },
      strawberry: { outer: '#EC4B5F', inner: '#FFB2BD', seed: '#FFD96A' },
      orange: { outer: '#F7932E', inner: '#FFD479', seed: '#FFF5DA' },
      grape: { outer: '#8E58C9', inner: '#D5B8F5', seed: '#673A96' },
      watermelon: { outer: '#45A956', inner: '#F05B67', seed: '#3B251B' },
      blueberry: { outer: '#4E6FD1', inner: '#A9C2F7' },
      kiwi: { outer: '#9E6E43', inner: '#9AE058', seed: '#2C2119' },
      carrot: { outer: '#F5852E', inner: '#FFB86A' },
      tomato: { outer: '#E84A3C', inner: '#FF988A', seed: '#FFE699' },
      broccoli: { outer: '#4A9E47', inner: '#92DA6F' },
      corn: { outer: '#F7C93E', inner: '#FFF0A0' },
      bread: { outer: '#C68241', inner: '#FFF1CF' },
      cheese: { outer: '#F2B830', inner: '#FFE680' },
      egg: { outer: '#FFFDF8', inner: '#FFD147' },
      rice: { outer: '#FFFDF8', inner: '#F2E7D0' },
      noodle: { outer: '#F5C45E', inner: '#FFE59E' },
      dough: { outer: '#E7C18C', inner: '#FFF0D4' },
      milk: { outer: '#FFFDF8', inner: '#DDF3FF' },
      butter: { outer: '#F4C946', inner: '#FFF2A6' },
      honey: { outer: '#E69B1E', inner: '#FFD966' },
      chocolate: { outer: '#6E3E26', inner: '#9A6040' },
      cream: { outer: '#FFFDF8', inner: '#FFE9EE' },
      mushroom: { outer: '#D6B99B', inner: '#FFF5E8' }
    };
    const c = sliceColors[id];
    return (
      <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
        <g transform="translate(0 4)">
          <ellipse cx="26" cy="48" rx="18" ry="15" fill={c.outer} stroke={ZIV_INK} strokeWidth="2.8" />
          <ellipse cx="26" cy="48" rx="13" ry="10.5" fill={c.inner} />
          <ellipse cx="52" cy="40" rx="18" ry="15" fill={c.outer} stroke={ZIV_INK} strokeWidth="2.8" />
          <ellipse cx="52" cy="40" rx="13" ry="10.5" fill={c.inner} />
          <ellipse cx="38" cy="25" rx="16" ry="13" fill={c.outer} stroke={ZIV_INK} strokeWidth="2.8" />
          <ellipse cx="38" cy="25" rx="11.5" ry="9" fill={c.inner} />
          {c.seed && (
            <>
              <circle cx="34" cy="24" r="2" fill={c.seed} />
              <circle cx="42" cy="25" r="2" fill={c.seed} />
              <circle cx="22" cy="47" r="2" fill={c.seed} />
              <circle cx="30" cy="49" r="2" fill={c.seed} />
              <circle cx="48" cy="39" r="2" fill={c.seed} />
              <circle cx="56" cy="41" r="2" fill={c.seed} />
            </>
          )}
          <path d="M56 14l2 4 4 1-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3 4-1 2-4Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.4" />
        </g>
      </svg>
    );
  }

  switch (id) {
    case 'apple':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M40 20c1-7 4-10 8-11" stroke="#6E4427" strokeWidth="3.8" strokeLinecap="round" fill="none" />
          <path d="M43 16c6-7 16-7 18-1-5 7-13 8-18 1Z" fill="#5CB85C" stroke={ZIV_INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M40 24c-11-5-24 2-24 19 0 18 13 28 24 24 11 4 24-6 24-24 0-17-13-24-24-19Z" fill="#EA4C3E" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="29" cy="38" rx="5.5" ry="9" fill="#FF8C80" opacity="0.65" transform="rotate(-14 29 38)" />
        </svg>
      );
    case 'banana':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M16 54c18 14 42 5 48-24l5-6-5-3c-8 19-28 28-44 22l-6 5 2 6Z" fill="#FFD94D" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M22 49c14 8 33 1 39-20" stroke="#FFF4B5" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
          <circle cx="15" cy="52" r="3" fill="#6E4427" />
          <rect x="61" y="19" width="7" height="7" rx="2" fill="#6E4427" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M20 30c0-8 10-12 20-12s20 4 20 12c0 18-12 36-20 36S20 48 20 30Z" fill="#ED4D60" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M24 23l8-8 8 6 8-6 8 8-10 4-6-3-6 3-10-4Z" fill="#52B857" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="31" cy="36" r="2.2" fill="#FFE280" />
          <circle cx="40" cy="32" r="2.2" fill="#FFE280" />
          <circle cx="49" cy="36" r="2.2" fill="#FFE280" />
          <circle cx="35" cy="46" r="2.2" fill="#FFE280" />
          <circle cx="45" cy="46" r="2.2" fill="#FFE280" />
          <circle cx="40" cy="56" r="2.2" fill="#FFE280" />
        </svg>
      );
    case 'orange':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <circle cx="40" cy="43" r="24" fill="#F9962B" stroke={ZIV_INK} strokeWidth="3" />
          <circle cx="31" cy="34" r="6" fill="#FFD175" opacity="0.7" />
          <path d="M40 19l4-8" stroke="#6E4427" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M41 16c6-5 14-4 16 1-5 5-12 5-16-1Z" fill="#59B856" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="48" cy="46" r="1.8" fill="#D46E12" opacity="0.6" />
          <circle cx="38" cy="54" r="1.8" fill="#D46E12" opacity="0.6" />
          <circle cx="52" cy="38" r="1.8" fill="#D46E12" opacity="0.6" />
        </svg>
      );
    case 'grape':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M40 15c1-5 4-7 8-7" stroke="#6E4427" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M41 15c5-6 13-5 16 0-5 5-12 5-16 0Z" fill="#58B856" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          {[
            [28, 30], [40, 30], [52, 30],
            [33, 42], [46, 42],
            [39, 54]
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="10.5" fill="#8C54C7" stroke={ZIV_INK} strokeWidth="2.6" />
              <circle cx={cx - 3.5} cy={cy - 3.5} r="2.8" fill="#CBA8F7" opacity="0.7" />
            </g>
          ))}
        </svg>
      );
    case 'watermelon':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M12 48c0 16 12.5 23 28 23s28-7 28-23H12Z" fill="#46A654" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M17 48c0 12 10.3 18 23 18s23-6 23-18H17Z" fill="#FFF8E2" />
          <path d="M20 48c0 9.5 9 14.5 20 14.5s20-5 20-14.5H20Z" fill="#F25663" stroke={ZIV_INK} strokeWidth="2" />
          <circle cx="32" cy="54" r="2" fill={ZIV_INK} />
          <circle cx="40" cy="56" r="2" fill={ZIV_INK} />
          <circle cx="48" cy="54" r="2" fill={ZIV_INK} />
          <path d="M14 48l26-26 26 26" fill="#F25663" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" opacity="0" />
        </svg>
      );
    case 'blueberry':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <circle cx="30" cy="48" r="15" fill="#4D70CF" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="25" cy="43" r="4" fill="#9BB6F7" opacity="0.75" />
          <circle cx="50" cy="44" r="16" fill="#3D5EB8" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="44" cy="38" r="4.5" fill="#92AEF5" opacity="0.72" />
          <circle cx="40" cy="27" r="13" fill="#5B80E0" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="36" cy="22" r="3.5" fill="#B5CAFF" opacity="0.8" />
          <path d="M36 16l4 3 4-3-1 4-3 1-3-1-1-4Z" fill="#293D7A" />
        </svg>
      );
    case 'kiwi':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <ellipse cx="40" cy="42" rx="26" ry="22" fill="#9F7045" stroke={ZIV_INK} strokeWidth="3" />
          <ellipse cx="40" cy="42" rx="21" ry="17" fill="#9CE056" />
          <ellipse cx="40" cy="42" rx="9" ry="7" fill="#F2FCCE" />
          {Array.from({ length: 8 }, (_, i) => {
            const ang = (i / 8) * Math.PI * 2;
            const x = 40 + Math.cos(ang) * 12.5;
            const y = 42 + Math.sin(ang) * 10;
            return <circle key={i} cx={x} cy={y} r="2" fill={ZIV_INK} />;
          })}
        </svg>
      );
    case 'carrot':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M40 20c-6-9-1-15 3-11 2-6 8-6 7 2 6-5 11 1 3 9" fill="#53B857" stroke={ZIV_INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M27 25c0-5 26-5 26 0L42 66c-1 4-3 4-4 0L27 25Z" fill="#F7852E" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M33 34h10M36 45h9M38 55h5" stroke="#C95F14" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'tomato':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <ellipse cx="40" cy="45" rx="26" ry="21" fill="#EC493A" stroke={ZIV_INK} strokeWidth="3" />
          <ellipse cx="30" cy="39" rx="6" ry="8" fill="#FF9285" opacity="0.6" transform="rotate(-18 30 39)" />
          <path d="M40 21l3 6 7-2-4 6 6 3-7 1-5 5-5-5-7-1 6-3-4-6 7 2 3-6Z" fill="#46A84C" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'broccoli':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M33 43h14l3 24H30l3-24Z" fill="#A0D975" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="25" cy="34" r="13" fill="#47A149" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="55" cy="34" r="13" fill="#47A149" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="40" cy="24" r="15" fill="#59BD58" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="35" cy="19" r="4" fill="#9EE68B" opacity="0.7" />
        </svg>
      );
    case 'corn':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <ellipse cx="40" cy="36" rx="14" ry="24" fill="#FFD13F" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M30 24h20M28 34h24M29 44h22M35 16v38M45 16v38" stroke="#DE9E18" strokeWidth="1.8" opacity="0.7" />
          <path d="M22 46c6 2 14 12 18 22-14-1-22-10-18-22Z" fill="#5CB85C" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M58 46c-6 2-14 12-18 22 14-1 22-10 18-22Z" fill="#4DA64E" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
        </svg>
      );
    case 'bread':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M18 32c-5-8 1-18 11-18h22c10 0 16 10 11 18v29a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V32Z" fill="#D48D44" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M24 33c-3-5 1-12 7-12h18c6 0 10 7 7 12v27H24V33Z" fill="#FFF0CB" />
          <circle cx="34" cy="40" r="2" fill="#E3C388" />
          <circle cx="46" cy="49" r="2.4" fill="#E3C388" />
        </svg>
      );
    case 'cheese':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M14 48l34-26 18 18v22H14V48Z" fill="#FFD247" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M14 48l52-8" stroke="#F0AE1E" strokeWidth="2.6" />
          <circle cx="29" cy="54" r="5" fill="#E5A21B" />
          <circle cx="48" cy="51" r="6" fill="#E5A21B" />
          <circle cx="56" cy="42" r="3" fill="#E5A21B" />
        </svg>
      );
    case 'egg':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M40 14c13 0 23 19 23 34 0 12-10 20-23 20S17 60 17 48c0-15 10-34 23-34Z" fill="#FFF6E5" stroke={ZIV_INK} strokeWidth="3" />
          <ellipse cx="33" cy="36" rx="6" ry="10" fill="#FFFFFF" opacity="0.85" transform="rotate(14 33 36)" />
          <circle cx="42" cy="52" r="9" fill="#FFD147" opacity="0.28" />
        </svg>
      );
    case 'rice':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M18 40c2-14 42-14 44 0Z" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M14 40h52c0 15-10 25-26 25S14 55 14 40Z" fill="#52B5A2" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <rect x="26" y="62" width="28" height="6" rx="2.5" fill="#328A7A" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="32" cy="33" r="2.2" fill="#EBDDC0" />
          <circle cx="45" cy="31" r="2.2" fill="#EBDDC0" />
        </svg>
      );
    case 'noodle':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M18 39c0-8 44-8 44 0" fill="#F8C957" stroke={ZIV_INK} strokeWidth="2.5" />
          <path d="M22 39c4-6 8-6 12 0s8 6 12 0 8-6 12 0" stroke="#FFF2B5" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M14 40h52c0 15-10 25-26 25S14 55 14 40Z" fill="#6D7FE0" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M24 22l32 8M28 16l30 8" stroke="#9B673D" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'dough':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <ellipse cx="40" cy="46" rx="27" ry="18" fill="#F5DFB5" stroke={ZIV_INK} strokeWidth="3" />
          <ellipse cx="33" cy="39" rx="12" ry="6" fill="#FFF7E6" opacity="0.8" />
          <circle cx="48" cy="48" r="2.2" fill="#D4B07A" />
          <circle cx="32" cy="51" r="1.8" fill="#D4B07A" />
        </svg>
      );
    case 'milk':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M30 14h20l4 14v35a4 4 0 0 1-4 4H30a4 4 0 0 1-4-4V28l4-14Z" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <rect x="28" y="34" width="24" height="19" fill="#9BD8FA" />
          <rect x="30" y="10" width="20" height="7" rx="3" fill="#4BA5E6" stroke={ZIV_INK} strokeWidth="2.5" />
          <circle cx="40" cy="43.5" r="5" fill="#FFFDF8" />
        </svg>
      );
    case 'butter':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <ellipse cx="40" cy="56" rx="29" ry="10" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.6" />
          <path d="M22 36l22-8 16 10v14l-22 8-16-10V36Z" fill="#FFE05C" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M22 36l16 10 22-8" stroke="#D9A31A" strokeWidth="2.4" fill="none" />
        </svg>
      );
    case 'honey':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <ellipse cx="40" cy="48" rx="22" ry="19" fill="#F6B42C" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M25 28h30v5c0 4-6 5-6 9 0 4-5 4-5 0s-6-4-6 0-5 5-5 1-8-4-8-10v-5Z" fill="#FFD95E" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="26" y="18" width="28" height="10" rx="4" fill="#D47E35" stroke={ZIV_INK} strokeWidth="2.6" />
          <ellipse cx="32" cy="49" rx="4" ry="8" fill="#FFF0A8" opacity="0.6" />
        </svg>
      );
    case 'chocolate':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <rect x="20" y="16" width="40" height="48" rx="6" fill="#784228" stroke={ZIV_INK} strokeWidth="3" />
          <path d="M20 32h40M20 48h40M40 16v48" stroke="#522B18" strokeWidth="2.6" />
          <rect x="18" y="42" width="44" height="24" rx="4" fill="#F25D52" stroke={ZIV_INK} strokeWidth="2.6" />
          <path d="M28 54h24" stroke="#FFF4D8" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'cream':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M18 56c-5-8 2-17 12-17 2-8 10-12 10-20 4 4 12 8 12 20 10 0 17 9 12 17-5 7-41 7-46 0Z" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M28 48c6 3 18 3 24 0" stroke="#F5CFD8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="40" cy="24" r="3" fill="#FFFDF8" />
        </svg>
      );
    case 'mushroom':
      return (
        <svg viewBox="0 0 80 80" style={wrapStyle} aria-hidden="true">
          <path d="M31 44h18l3 20H28l3-20Z" fill="#FFF4E0" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M15 44c0-17 11-28 25-28s25 11 25 28H15Z" fill="#C9966E" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="30" cy="30" r="4.5" fill="#FFF4E0" opacity="0.85" />
          <circle cx="49" cy="28" r="5" fill="#FFF4E0" opacity="0.85" />
          <circle cx="42" cy="37" r="3" fill="#FFF4E0" opacity="0.85" />
        </svg>
      );
  }
};

export const ToppingArt: React.FC<{ id: ToppingId }> = ({ id }) => {
  const s: React.CSSProperties = { width: '100%', height: '100%', display: 'block', overflow: 'visible' };
  switch (id) {
    case 'top-strawberry':
      return <IngredientArt id="strawberry" />;
    case 'top-blueberry':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <circle cx="24" cy="25" r="16" fill="#4669CC" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="19" cy="19" r="4.5" fill="#9EBBFF" opacity="0.8" />
          <path d="M20 12l4 3 4-3" stroke="#223570" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'top-kiwi':
      return <IngredientArt id="kiwi" />;
    case 'top-orange':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <circle cx="24" cy="24" r="17" fill="#F99528" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="24" cy="24" r="13" fill="#FFD36E" />
          <path d="M24 11v26M11 24h26M15 15l18 18M33 15L15 33" stroke="#FFF7DF" strokeWidth="2" />
        </svg>
      );
    case 'top-cherry':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <path d="M24 22c2-9 6-14 13-15" stroke="#469948" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M28 11c5-5 11-4 13 0-4 4-9 4-13 0Z" fill="#5CC25A" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="23" cy="30" r="12" fill="#DE3547" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="19" cy="26" r="3.2" fill="#FF9AA4" opacity="0.85" />
        </svg>
      );
    case 'top-mint':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <path d="M24 38c-12-4-17-14-12-22 8-1 17 5 12 22Z" fill="#54BD68" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 38c12-4 17-14 12-22-8-1-17 5-12 22Z" fill="#6FD17D" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 37V19" stroke="#2D783E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'top-star':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <path d="M24 5l5.5 11.2 12.3 1.8-8.9 8.6 2.1 12.2L24 33l-11 5.8 2.1-12.2-8.9-8.6 12.3-1.8L24 5Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="20" cy="19" r="2.8" fill="#FFF9DC" />
        </svg>
      );
    case 'top-sprinkle':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect x="8" y="14" width="12" height="5" rx="2.5" transform="rotate(-24 8 14)" fill="#F05D7C" stroke={ZIV_INK} strokeWidth="1.6" />
          <rect x="26" y="10" width="12" height="5" rx="2.5" transform="rotate(28 26 10)" fill="#45B8A1" stroke={ZIV_INK} strokeWidth="1.6" />
          <rect x="18" y="25" width="13" height="5" rx="2.5" transform="rotate(-8 18 25)" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.6" />
          <rect x="10" y="34" width="11" height="5" rx="2.5" transform="rotate(20 10 34)" fill="#5898E8" stroke={ZIV_INK} strokeWidth="1.6" />
          <rect x="29" y="32" width="11" height="5" rx="2.5" transform="rotate(-32 29 32)" fill="#FF9852" stroke={ZIV_INK} strokeWidth="1.6" />
        </svg>
      );
    case 'top-heart':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <path d="M24 41C10 31 6 22 6 15.5 6 10 10.5 6 15.8 6c3.8 0 6.5 2 8.2 4.8C25.7 8 28.4 6 32.2 6 37.5 6 42 10 42 15.5 42 22 38 31 24 41Z" fill="#F26386" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="15" cy="15" r="3" fill="#FFC2D1" opacity="0.8" />
        </svg>
      );
    case 'top-cheese':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect x="8" y="15" width="13" height="5" rx="2.5" transform="rotate(-18 8 15)" fill="#FFD64F" stroke={ZIV_INK} strokeWidth="1.6" />
          <rect x="24" y="14" width="14" height="5" rx="2.5" transform="rotate(22 24 14)" fill="#F9BE2E" stroke={ZIV_INK} strokeWidth="1.6" />
          <rect x="13" y="28" width="14" height="5" rx="2.5" transform="rotate(14 13 28)" fill="#FFE06B" stroke={ZIV_INK} strokeWidth="1.6" />
          <rect x="28" y="30" width="12" height="5" rx="2.5" transform="rotate(-24 28 30)" fill="#FFD64F" stroke={ZIV_INK} strokeWidth="1.6" />
        </svg>
      );
    case 'top-carrot-flower':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx={24 + Math.cos((deg * Math.PI) / 180) * 10}
              cy={24 + Math.sin((deg * Math.PI) / 180) * 10}
              r="7.5"
              fill="#F7852E"
              stroke={ZIV_INK}
              strokeWidth="2.2"
            />
          ))}
          <circle cx="24" cy="24" r="6" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.8" />
        </svg>
      );
    case 'top-egg-smile':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <ellipse cx="24" cy="25" rx="18" ry="15" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="24" cy="25" r="8.5" fill="#FFD147" stroke={ZIV_INK} strokeWidth="1.8" />
          <circle cx="21" cy="23.5" r="1.4" fill={ZIV_INK} />
          <circle cx="27" cy="23.5" r="1.4" fill={ZIV_INK} />
          <path d="M21 27.5c1.5 1.8 4.5 1.8 6 0" stroke={ZIV_INK} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'top-corn':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <circle cx="16" cy="24" r="7" fill="#FFD647" stroke={ZIV_INK} strokeWidth="2.2" />
          <circle cx="31" cy="20" r="7" fill="#FFCA2E" stroke={ZIV_INK} strokeWidth="2.2" />
          <circle cx="28" cy="33" r="7" fill="#FFE06B" stroke={ZIV_INK} strokeWidth="2.2" />
        </svg>
      );
    case 'top-mushroom':
      return <IngredientArt id="mushroom" />;
    case 'top-cream':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <path d="M10 33c-3-6 2-12 9-12 1-6 6-10 5-14 4 2 8 6 8 14 7 0 12 6 9 12-4 6-27 6-31 0Z" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M17 29c4 2 10 2 14 0" stroke="#F7D7DE" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'top-choco-chip':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <path d="M16 18c4-6 8-6 10 2 1 5-3 8-8 7s-5-5-2-9Z" fill="#6E3E26" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M29 28c4-6 8-6 10 2 1 5-3 8-8 7s-5-5-2-9Z" fill="#59301C" stroke={ZIV_INK} strokeWidth="2.2" />
          <circle cx="22" cy="35" r="5" fill="#7D492E" stroke={ZIV_INK} strokeWidth="2" />
        </svg>
      );
    case 'top-honey-drop':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <path d="M24 8c8 10 13 17 13 23a13 13 0 1 1-26 0c0-6 5-13 13-23Z" fill="#F8B82E" stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
          <ellipse cx="19" cy="29" rx="3" ry="5.5" fill="#FFF1A8" opacity="0.8" />
        </svg>
      );
    case 'top-wafer':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect x="14" y="6" width="12" height="36" rx="4" transform="rotate(24 20 24)" fill="#F0B96B" stroke={ZIV_INK} strokeWidth="2.6" />
          <path d="M19 10l12 22M14 20l14-6M11 28l14-6M16 36l14-6" stroke="#BA7632" strokeWidth="2.2" />
        </svg>
      );
    case 'top-nori-smile':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <circle cx="24" cy="24" r="17" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="17.5" cy="21" r="2.8" fill={ZIV_INK} />
          <circle cx="30.5" cy="21" r="2.8" fill={ZIV_INK} />
          <ellipse cx="12.5" cy="27" rx="3.4" ry="2.2" fill="#FF9AA2" opacity="0.85" />
          <ellipse cx="35.5" cy="27" rx="3.4" ry="2.2" fill="#FF9AA2" opacity="0.85" />
          <path d="M18 28.5c2.5 3.5 9.5 3.5 12 0" stroke={ZIV_INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'top-tomato-slice':
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <circle cx="24" cy="24" r="16" fill="#E84A3C" stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="24" cy="24" r="11.5" fill="#FF8C80" />
          <circle cx="20" cy="21" r="2" fill="#FFE699" />
          <circle cx="28" cy="21" r="2" fill="#FFE699" />
          <circle cx="20" cy="28" r="2" fill="#FFE699" />
          <circle cx="28" cy="28" r="2" fill="#FFE699" />
        </svg>
      );
  }
};
