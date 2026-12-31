/* ZivPlay — Laut Zivi: ilustrasi SVG orisinal 12 hewan laut ramah anak */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import type { SeaCreatureId } from '../logic/types';

export const SeaCreatureArt: React.FC<{
  id: SeaCreatureId;
  mood?: 'happy' | 'sleepy' | 'swim';
  flipX?: boolean;
}> = ({ id, mood = 'happy', flipX = false }) => {
  const sleepy = mood === 'sleepy';
  const eyeLeft = (cx: number, cy: number, r = 3.8) =>
    sleepy ? (
      <path d={`M${cx - r} ${cy} Q${cx} ${cy + 3.5} ${cx + r} ${cy}`} stroke={ZIV_INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
    ) : (
      <>
        <circle cx={cx} cy={cy} r={r} fill={ZIV_INK} />
        <circle cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.38} fill="#FFFDF8" />
      </>
    );

  const transformStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    display: 'block',
    overflow: 'visible',
    transform: flipX ? 'scaleX(-1)' : undefined
  };

  switch (id) {
    case 'clownfish':
      return (
        <svg viewBox="0 0 110 88" aria-hidden="true" style={transformStyle}>
          {/* Ekor */}
          <path d="M26 44 L8 25 C4 36 4 52 8 63 Z" fill="#FF7B2F" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
          {/* Sirip atas & bawah */}
          <path d="M44 22 C52 8 70 10 74 24" fill="#FF923F" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" />
          <path d="M52 64 C56 76 68 75 72 62" fill="#FF923F" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" />
          {/* Badan */}
          <ellipse cx="60" cy="44" rx="36" ry="24" fill="#FF7B2F" stroke={ZIV_INK} strokeWidth="3.4" />
          {/* Belang putih */}
          <path d="M44 22 C49 34 49 54 44 66 L55 66 C60 54 60 34 55 22 Z" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.8" />
          <path d="M70 23 C74 34 74 54 70 65 L78 63 C81 52 81 36 78 25 Z" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.6" />
          {/* Sirip samping */}
          <ellipse cx="61" cy="49" rx="9" ry="6" fill="#FFAD5B" stroke={ZIV_INK} strokeWidth="2.4" transform="rotate(-18 61 49)" />
          {eyeLeft(84, 38, 4.2)}
          <ellipse cx="83" cy="48" rx="5.5" ry="3.2" fill="#FFA0A4" opacity="0.72" />
          <path d="M90 48 Q93 51 96 47" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'starfish':
      return (
        <svg viewBox="0 0 100 100" aria-hidden="true" style={transformStyle}>
          <path
            d="M50 8 L61 33 L88 36 L68 55 L74 82 L50 68 L26 82 L32 55 L12 36 L39 33 Z"
            fill="#FF9852"
            stroke={ZIV_INK}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="24" r="3" fill="#FFE082" />
          <circle cx="72" cy="41" r="2.8" fill="#FFE082" />
          <circle cx="28" cy="41" r="2.8" fill="#FFE082" />
          <circle cx="64" cy="68" r="2.8" fill="#FFE082" />
          <circle cx="36" cy="68" r="2.8" fill="#FFE082" />
          {eyeLeft(42, 47, 3.8)}
          {eyeLeft(58, 47, 3.8)}
          <ellipse cx="36" cy="54" rx="4.5" ry="2.8" fill="#FF7C8B" opacity="0.65" />
          <ellipse cx="64" cy="54" rx="4.5" ry="2.8" fill="#FF7C8B" opacity="0.65" />
          <path d="M44 56 Q50 62 56 56" stroke={ZIV_INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'seahorse':
      return (
        <svg viewBox="0 0 92 110" aria-hidden="true" style={transformStyle}>
          {/* Sirip punggung */}
          <path d="M35 44 C18 40 16 62 34 62" fill="#FFE07D" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          {/* Ekor melingkar */}
          <path d="M46 76 C50 96 34 102 28 91 C24 83 34 78 39 85" fill="none" stroke="#F6B83B" strokeWidth="10" strokeLinecap="round" />
          <path d="M46 76 C50 96 34 102 28 91 C24 83 34 78 39 85" fill="none" stroke={ZIV_INK} strokeWidth="3" strokeLinecap="round" />
          {/* Badan */}
          <path d="M45 34 C66 36 72 64 52 78 C36 86 28 68 33 50 Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M51 44 C59 48 60 66 49 74" fill="#FFF3B8" stroke={ZIV_INK} strokeWidth="2.2" />
          {/* Kepala & moncong */}
          <path d="M44 14 C60 12 68 24 62 35 L78 37 C81 37 81 43 77 44 L59 43 C48 46 34 38 35 26 C36 19 40 15 44 14 Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
          {/* Jambul */}
          <path d="M37 22 L28 16 L36 14 L32 8 L42 13" fill="#FF9852" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          {eyeLeft(54, 27, 4)}
          <ellipse cx="48" cy="34" rx="4.2" ry="2.6" fill="#FF9BA4" opacity="0.7" />
        </svg>
      );

    case 'turtle':
      return (
        <svg viewBox="0 0 118 88" aria-hidden="true" style={transformStyle}>
          {/* Sirip */}
          <ellipse cx="74" cy="64" rx="14" ry="8" fill="#5CC97B" stroke={ZIV_INK} strokeWidth="3" transform="rotate(24 74 64)" />
          <ellipse cx="32" cy="62" rx="11" ry="7" fill="#5CC97B" stroke={ZIV_INK} strokeWidth="3" transform="rotate(-18 32 62)" />
          <ellipse cx="64" cy="24" rx="12" ry="7" fill="#5CC97B" stroke={ZIV_INK} strokeWidth="3" transform="rotate(-24 64 24)" />
          {/* Kepala */}
          <ellipse cx="94" cy="46" rx="15" ry="13" fill="#74DA8E" stroke={ZIV_INK} strokeWidth="3.2" />
          {/* Tempurung */}
          <path d="M18 52 C18 22 44 16 56 16 C70 16 84 26 84 52 C70 60 32 60 18 52 Z" fill="#329972" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M34 26 L52 22 L66 28 L68 46 L48 52 L30 46 Z" fill="#54BE8A" stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M22 50 C36 58 68 58 82 50" stroke="#FFE082" strokeWidth="3" strokeLinecap="round" fill="none" />
          {eyeLeft(97, 42, 3.6)}
          <ellipse cx="95" cy="50" rx="4.2" ry="2.6" fill="#FF9BA4" opacity="0.65" />
          <path d="M101 51 Q105 53 107 49" stroke={ZIV_INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'octopus':
      return (
        <svg viewBox="0 0 112 104" aria-hidden="true" style={transformStyle}>
          {/* Tentakel lembut */}
          <path d="M22 66 C12 72 10 88 22 90 C32 92 34 78 36 72" fill="#E874B8" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M38 72 C34 86 38 96 48 94 C56 92 52 78 52 72" fill="#E874B8" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M60 72 C60 86 58 96 68 94 C78 92 76 78 72 72" fill="#E874B8" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M78 68 C88 76 92 90 82 92 C72 94 68 80 70 72" fill="#E874B8" stroke={ZIV_INK} strokeWidth="3.2" strokeLinecap="round" />
          {/* Kepala */}
          <path d="M20 50 C20 18 92 18 92 50 C92 70 76 78 56 78 C36 78 20 70 20 50 Z" fill="#F285C4" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <circle cx="38" cy="28" r="5" fill="#FFB8E0" opacity="0.7" />
          <circle cx="72" cy="30" r="4" fill="#FFB8E0" opacity="0.7" />
          {eyeLeft(44, 52, 4.4)}
          {eyeLeft(68, 52, 4.4)}
          <ellipse cx="34" cy="60" rx="5.5" ry="3.2" fill="#FF9AA2" opacity="0.7" />
          <ellipse cx="78" cy="60" rx="5.5" ry="3.2" fill="#FF9AA2" opacity="0.7" />
          <path d="M49 62 Q56 68 63 62" stroke={ZIV_INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'manta':
      return (
        <svg viewBox="0 0 124 88" aria-hidden="true" style={transformStyle}>
          {/* Ekor panjang lembut */}
          <path d="M22 48 Q8 54 6 68" stroke="#3F74B8" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M22 48 Q8 54 6 68" stroke={ZIV_INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          {/* Sayap lebar */}
          <path d="M20 46 Q56 6 98 32 Q114 42 100 54 Q64 82 20 46 Z" fill="#4D8AD6" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M36 46 Q64 30 92 44 Q68 66 36 46 Z" fill="#9ED3FF" />
          {/* Bintik lembut */}
          <circle cx="52" cy="34" r="3.5" fill="#C7E8FF" />
          <circle cx="64" cy="28" r="2.8" fill="#C7E8FF" />
          <circle cx="62" cy="58" r="3.2" fill="#C7E8FF" />
          {eyeLeft(86, 38, 3.6)}
          {eyeLeft(92, 48, 3.2)}
          <path d="M98 44 Q102 47 104 42" stroke={ZIV_INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'crab':
      return (
        <svg viewBox="0 0 116 92" aria-hidden="true" style={transformStyle}>
          {/* Kaki */}
          <path d="M24 62 Q12 68 12 78 M28 68 Q18 76 20 84 M92 62 Q104 68 104 78 M88 68 Q98 76 96 84" stroke={ZIV_INK} strokeWidth="5.2" strokeLinecap="round" />
          <path d="M24 62 Q12 68 12 78 M28 68 Q18 76 20 84 M92 62 Q104 68 104 78 M88 68 Q98 76 96 84" stroke="#F05946" strokeWidth="2.4" strokeLinecap="round" />
          {/* Capit kiri & kanan */}
          <path d="M28 46 Q16 34 22 22 C12 20 10 34 18 42 Z" fill="#F05946" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M88 46 Q100 34 94 22 C104 20 106 34 98 42 Z" fill="#F05946" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          {/* Tangkai mata */}
          <path d="M46 38 L43 22 M70 38 L73 22" stroke={ZIV_INK} strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="43" cy="20" r="7" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="73" cy="20" r="7" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="2.8" />
          {eyeLeft(43, 20, 3.2)}
          {eyeLeft(73, 20, 3.2)}
          {/* Badan */}
          <ellipse cx="58" cy="56" rx="34" ry="22" fill="#F05946" stroke={ZIV_INK} strokeWidth="3.4" />
          <ellipse cx="58" cy="60" rx="22" ry="12" fill="#FF9988" opacity="0.55" />
          <ellipse cx="38" cy="56" rx="5" ry="3" fill="#FFA4AE" opacity="0.8" />
          <ellipse cx="78" cy="56" rx="5" ry="3" fill="#FFA4AE" opacity="0.8" />
          <path d="M49 58 Q58 66 67 58" stroke={ZIV_INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'pearl-clam':
      return (
        <svg viewBox="0 0 112 96" aria-hidden="true" style={transformStyle}>
          {/* Cangkang atas */}
          <path d="M16 54 C14 20 42 12 56 12 C70 12 98 20 96 54 Z" fill="#E89EE0" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M36 18 L44 50 M56 14 L56 50 M76 18 L68 50" stroke="#C572C0" strokeWidth="2.8" strokeLinecap="round" />
          {/* Isi & mutiara */}
          <ellipse cx="56" cy="56" rx="34" ry="15" fill="#7C56A8" stroke={ZIV_INK} strokeWidth="2.8" />
          <circle cx="56" cy="50" r="16" fill="#FFFDF8" stroke={ZIV_INK} strokeWidth="3" />
          <circle cx="50" cy="44" r="5" fill="#FFFFFF" opacity="0.95" />
          {/* Cangkang bawah */}
          <path d="M12 56 C24 84 88 84 100 56 C78 66 34 66 12 56 Z" fill="#F2BCEE" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          {eyeLeft(50, 50, 2.8)}
          {eyeLeft(62, 50, 2.8)}
          <path d="M52 56 Q56 60 60 56" stroke={ZIV_INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'jellyfish':
      return (
        <svg viewBox="0 0 98 112" aria-hidden="true" style={transformStyle}>
          {/* Tentakel bergoyang */}
          <path d="M30 58 Q22 76 30 92" stroke="#7AE8FF" strokeWidth="4.6" strokeLinecap="round" fill="none" />
          <path d="M44 60 Q50 80 42 98" stroke="#F8A8FF" strokeWidth="4.6" strokeLinecap="round" fill="none" />
          <path d="M58 60 Q52 80 62 96" stroke="#FFE682" strokeWidth="4.6" strokeLinecap="round" fill="none" />
          <path d="M70 58 Q78 76 68 92" stroke="#7AE8FF" strokeWidth="4.6" strokeLinecap="round" fill="none" />
          {/* Payung bercahaya */}
          <path d="M16 54 C16 14 82 14 82 54 C74 64 64 56 56 60 C48 64 42 56 34 60 C26 64 18 58 16 54 Z" fill="#92D6FF" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M26 42 C30 24 68 24 72 42" fill="#E3F8FF" opacity="0.7" />
          {eyeLeft(39, 44, 3.8)}
          {eyeLeft(59, 44, 3.8)}
          <ellipse cx="32" cy="50" rx="4.5" ry="2.6" fill="#FF9AA2" opacity="0.72" />
          <ellipse cx="66" cy="50" rx="4.5" ry="2.6" fill="#FF9AA2" opacity="0.72" />
          <path d="M44 50 Q49 55 54 50" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'whale':
      return (
        <svg viewBox="0 0 124 94" aria-hidden="true" style={transformStyle}>
          {/* Semprotan air */}
          <path d="M62 22 Q54 6 46 12 M62 22 Q70 6 78 12" stroke="#A6EDFF" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          {/* Ekor */}
          <path d="M24 52 L8 34 C14 48 14 58 8 68 Z" fill="#468FE0" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
          {/* Badan */}
          <path d="M22 50 C26 24 56 20 84 26 C104 30 112 48 104 64 C94 74 44 76 22 54 Z" fill="#4D9AE8" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          {/* Perut krem */}
          <path d="M36 62 C52 72 86 72 100 58 C84 56 54 54 36 62 Z" fill="#FFF3D4" stroke={ZIV_INK} strokeWidth="2.4" />
          {/* Sirip */}
          <ellipse cx="70" cy="60" rx="10" ry="6" fill="#3B7EC8" stroke={ZIV_INK} strokeWidth="2.4" transform="rotate(-18 70 60)" />
          {eyeLeft(92, 46, 3.8)}
          <ellipse cx="88" cy="54" rx="4.5" ry="2.6" fill="#FF9AA2" opacity="0.65" />
          <path d="M98 55 Q102 58 105 53" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'dolphin':
      return (
        <svg viewBox="0 0 124 90" aria-hidden="true" style={transformStyle}>
          {/* Ekor */}
          <path d="M22 56 L8 42 C10 54 12 62 6 70 Z" fill="#6EC2F2" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          {/* Sirip atas */}
          <path d="M52 28 C58 10 72 14 70 30" fill="#5DB2E6" stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          {/* Badan */}
          <path d="M18 54 C30 28 66 22 92 38 L112 44 C116 46 114 52 108 52 L96 52 C80 70 42 74 18 54 Z" fill="#72C6F5" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M36 58 C56 66 80 62 94 50 C78 48 56 50 36 58 Z" fill="#E6F8FF" />
          {eyeLeft(88, 42, 3.6)}
          <ellipse cx="84" cy="49" rx="4.2" ry="2.5" fill="#FF9AA2" opacity="0.7" />
        </svg>
      );

    case 'narwhal':
      return (
        <svg viewBox="0 0 132 92" aria-hidden="true" style={transformStyle}>
          {/* Tanduk spiral keemasan */}
          <path d="M98 40 L126 24 L102 48 Z" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.8" strokeLinejoin="round" />
          {/* Ekor */}
          <path d="M24 54 L8 38 C12 50 12 60 8 70 Z" fill="#8D88E8" stroke={ZIV_INK} strokeWidth="3.2" strokeLinejoin="round" />
          {/* Badan */}
          <path d="M22 52 C24 24 62 20 88 30 C104 36 108 56 96 68 C78 76 38 74 22 54 Z" fill="#9A94F0" stroke={ZIV_INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M38 62 C56 72 82 70 96 58 C80 54 56 54 38 62 Z" fill="#EFE8FF" />
          {/* Bintik */}
          <circle cx="54" cy="36" r="4" fill="#CFC8FF" opacity="0.85" />
          <circle cx="68" cy="32" r="3" fill="#CFC8FF" opacity="0.85" />
          <circle cx="44" cy="44" r="3" fill="#CFC8FF" opacity="0.85" />
          {eyeLeft(88, 46, 3.8)}
          <ellipse cx="84" cy="54" rx="4.6" ry="2.6" fill="#FF9AA2" opacity="0.75" />
          <path d="M94 54 Q98 58 101 53" stroke={ZIV_INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );
  }
};
