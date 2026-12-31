/* ZivPlay — Bengkel Zivi: ilustrasi SVG lokal 12 kendaraan dengan cat, roda, stiker & bercak */
import React from 'react';
import { ZIV_INK } from '../../../shared/art/sharedArt';
import { PAINT_COLORS, WHEEL_STYLES } from '../logic/workshopData';
import type {
  DirtSpotSpec,
  PaintColorId,
  PlacedSticker,
  VehicleDef,
  WheelStyleId
} from '../logic/types';
import { StickerArt } from './WorkshopIcons';

interface VehicleArtProps {
  vehicle: VehicleDef;
  paintColor?: PaintColorId;
  wheelStyle?: WheelStyleId;
  mountedAxleIds?: string[];
  showAllWheels?: boolean;
  spinningWheels?: boolean;
  stickers?: PlacedSticker[];
  dirtSpots?: DirtSpotSpec[];
  lightsOn?: boolean;
  silhouetteOnly?: boolean;
  className?: string;
}

const WheelSvg: React.FC<{
  cx: number;
  cy: number;
  r: number;
  styleId: WheelStyleId;
  spinning?: boolean;
  mounted?: boolean;
}> = ({ cx, cy, r, styleId, spinning, mounted = true }) => {
  if (!mounted) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill="rgba(74,44,29,0.12)" stroke={ZIV_INK} strokeWidth="3" strokeDasharray="6 5" />
        <circle cx={cx} cy={cy} r={5} fill="#8C9CAD" stroke={ZIV_INK} strokeWidth="2" />
      </g>
    );
  }
  const s = WHEEL_STYLES[styleId];
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <g style={spinning ? { animation: 'ziviWheelSpin 0.9s linear infinite' } : undefined}>
        <circle cx={0} cy={0} r={r} fill={s.ring} stroke={ZIV_INK} strokeWidth="3" />
        <circle cx={0} cy={0} r={r * 0.62} fill={s.rim} stroke={ZIV_INK} strokeWidth="2" />
        {/* Baut / jari-jari agar putaran terlihat jelas */}
        <circle cx={0} cy={-r * 0.38} r={Math.max(1.8, r * 0.1)} fill={ZIV_INK} />
        <circle cx={0} cy={r * 0.38} r={Math.max(1.8, r * 0.1)} fill={ZIV_INK} />
        <circle cx={-r * 0.38} cy={0} r={Math.max(1.8, r * 0.1)} fill={ZIV_INK} />
        <circle cx={r * 0.38} cy={0} r={Math.max(1.8, r * 0.1)} fill={ZIV_INK} />
        <circle cx={0} cy={0} r={r * 0.24} fill={s.hub} stroke={ZIV_INK} strokeWidth="1.8" />
      </g>
    </g>
  );
};

const RoofGear: React.FC<{ type: VehicleDef['roofGearType']; color: string; secondary: string }> = ({
  type,
  color,
  secondary
}) => {
  switch (type) {
    case 'rack':
      return (
        <g>
          <rect x="64" y="34" width="74" height="6" rx="3" fill="#FFD147" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="74" y="40" width="6" height="9" fill="#8C9CAD" stroke={ZIV_INK} strokeWidth="1.8" />
          <rect x="122" y="40" width="6" height="9" fill="#8C9CAD" stroke={ZIV_INK} strokeWidth="1.8" />
        </g>
      );
    case 'school-sign':
      return (
        <g>
          <rect x="86" y="25" width="56" height="16" rx="5" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.4" />
          <circle cx="96" cy="33" r="3" fill="#EF5B4B" />
          <circle cx="132" cy="33" r="3" fill="#EF5B4B" />
        </g>
      );
    case 'dump-bed':
      return (
        <g>
          <path d="M26 52h88l-8 38H34L26 52Z" fill={secondary} stroke={ZIV_INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M44 54l4 32M66 54v32M88 54l-4 32" stroke={ZIV_INK} strokeWidth="2" opacity="0.28" />
        </g>
      );
    case 'ladder':
      return (
        <g>
          <rect x="34" y="31" width="112" height="11" rx="4" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.5" />
          <path d="M52 32v9M72 32v9M92 32v9M112 32v9M130 32v9" stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="150" y="29" width="22" height="14" rx="6" fill="#4BA4F2" stroke={ZIV_INK} strokeWidth="2.2" />
        </g>
      );
    case 'cross-beacon':
      return (
        <g>
          <rect x="118" y="24" width="28" height="15" rx="6" fill="#EF5B4B" stroke={ZIV_INK} strokeWidth="2.4" />
          <rect x="74" y="64" width="24" height="8" rx="2" fill="#EF5B4B" />
          <rect x="82" y="56" width="8" height="24" rx="2" fill="#EF5B4B" />
        </g>
      );
    case 'canopy':
      return (
        <g>
          <path d="M44 36h66l-4 9H48l-4-9Z" fill={secondary} stroke={ZIV_INK} strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="54" y1="45" x2="54" y2="74" stroke={ZIV_INK} strokeWidth="3.5" />
          <line x1="100" y1="45" x2="100" y2="74" stroke={ZIV_INK} strokeWidth="3.5" />
        </g>
      );
    case 'scoop':
      return (
        <g>
          <path d="M136 52l48-26 24 44" fill="none" stroke="#E8A528" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M136 52l48-26 24 44" fill="none" stroke={ZIV_INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M196 66l24-8 6 24c-10 8-24 6-30-6l0-10Z" fill="#6E7C8A" stroke={ZIV_INK} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    case 'ice-cone':
      return (
        <g>
          <path d="M98 42l12-20 12 20H98Z" fill="#E8B06B" stroke={ZIV_INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="110" cy="18" r="10" fill="#FFB0CE" stroke={ZIV_INK} strokeWidth="2.2" />
          <circle cx="110" cy="9" r="3.5" fill="#EF5B4B" />
        </g>
      );
    case 'funnel':
      return (
        <g>
          <rect x="150" y="24" width="22" height="30" rx="5" fill={ZIV_INK} stroke={ZIV_INK} strokeWidth="2.2" />
          <rect x="145" y="19" width="32" height="9" rx="4" fill={secondary} stroke={ZIV_INK} strokeWidth="2.2" />
          <circle cx="161" cy="10" r="6" fill="#FFFDF6" opacity="0.88" />
          <circle cx="146" cy="7" r="4.5" fill="#FFFDF6" opacity="0.72" />
        </g>
      );
    case 'surfboard':
      return (
        <g>
          <ellipse cx="108" cy="31" rx="48" ry="8" fill={secondary} stroke={ZIV_INK} strokeWidth="2.4" />
          <line x1="70" y1="31" x2="146" y2="31" stroke="#FFFDF6" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'spoiler':
      return (
        <g>
          <path d="M24 58l28-8-4-12-26 2 2 18Z" fill={secondary} stroke={ZIV_INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M18 39h38" stroke={color} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'recycle':
      return (
        <g>
          <rect x="34" y="42" width="90" height="48" rx="8" fill={secondary} stroke={ZIV_INK} strokeWidth="2.6" />
          <circle cx="79" cy="66" r="14" fill="#FFFDF6" stroke={ZIV_INK} strokeWidth="2.2" />
          <path d="M74 68l5-9 5 9h-10Z" fill="#39A86B" />
        </g>
      );
  }
};

export const VehicleArt: React.FC<VehicleArtProps> = ({
  vehicle,
  paintColor,
  wheelStyle,
  mountedAxleIds,
  showAllWheels = true,
  spinningWheels = false,
  stickers = [],
  dirtSpots = [],
  lightsOn = false,
  silhouetteOnly = false,
  className
}) => {
  const paint = PAINT_COLORS[paintColor ?? vehicle.defaultPaint];
  const wheels = wheelStyle ?? vehicle.defaultWheel;

  const fillMain = silhouetteOnly ? '#D6CFC2' : paint.fill;
  const fillShade = silhouetteOnly ? '#C0B7A8' : paint.shade;
  const fillGlass = silhouetteOnly ? '#E7E1D6' : '#A6E6FF';
  const strokeDash = silhouetteOnly ? '8 6' : undefined;

  const renderBody = () => {
    switch (vehicle.bodyShape) {
      case 'bus':
        return (
          <g>
            <rect x="24" y="40" width="192" height="68" rx="18" fill={fillMain} stroke={ZIV_INK} strokeWidth="3.5" strokeDasharray={strokeDash} />
            <rect x="28" y="88" width="184" height="14" rx="5" fill={fillShade} opacity="0.5" />
            <rect x="42" y="50" width="32" height="26" rx="6" fill={fillGlass} stroke={ZIV_INK} strokeWidth="2.4" />
            <rect x="82" y="50" width="32" height="26" rx="6" fill={fillGlass} stroke={ZIV_INK} strokeWidth="2.4" />
            <rect x="122" y="50" width="32" height="26" rx="6" fill={fillGlass} stroke={ZIV_INK} strokeWidth="2.4" />
            <rect x="164" y="50" width="38" height="28" rx="6" fill={fillGlass} stroke={ZIV_INK} strokeWidth="2.4" />
          </g>
        );
      case 'van':
        return (
          <g>
            <path d="M28 52c0-10 8-16 18-16h104c18 0 38 14 54 34 8 8 12 16 12 28v8H28V52Z" fill={fillMain} stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" strokeDasharray={strokeDash} />
            <rect x="30" y="90" width="184" height="12" rx="4" fill={fillShade} opacity="0.45" />
            <path d="M138 48h28l24 26h-52V48Z" fill={fillGlass} stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="46" y="49" width="76" height="26" rx="7" fill={fillGlass} stroke={ZIV_INK} strokeWidth="2.4" />
          </g>
        );
      case 'truck':
        return (
          <g>
            <rect x="28" y="84" width="186" height="22" rx="7" fill={fillShade} stroke={ZIV_INK} strokeWidth="3" strokeDasharray={strokeDash} />
            <path d="M126 42h44l32 32v28h-76V42Z" fill={fillMain} stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" strokeDasharray={strokeDash} />
            <path d="M138 50h26l22 22h-48V50Z" fill={fillGlass} stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="32" y="54" width="88" height="34" rx="8" fill={fillMain} stroke={ZIV_INK} strokeWidth="3" opacity="0.88" strokeDasharray={strokeDash} />
          </g>
        );
      case 'tractor':
        return (
          <g>
            <rect x="44" y="58" width="154" height="44" rx="14" fill={fillMain} stroke={ZIV_INK} strokeWidth="3.5" strokeDasharray={strokeDash} />
            <path d="M52 44h52v32H48l4-32Z" fill={fillGlass} stroke={ZIV_INK} strokeWidth="2.6" strokeLinejoin="round" />
            <rect x="114" y="64" width="82" height="32" rx="10" fill={fillShade} opacity="0.45" />
            <rect x="172" y="40" width="10" height="24" rx="4" fill="#6E7C8A" stroke={ZIV_INK} strokeWidth="2.2" />
          </g>
        );
      case 'train':
        return (
          <g>
            <rect x="24" y="54" width="184" height="54" rx="14" fill={fillMain} stroke={ZIV_INK} strokeWidth="3.5" strokeDasharray={strokeDash} />
            <rect x="34" y="34" width="76" height="44" rx="10" fill={fillMain} stroke={ZIV_INK} strokeWidth="3.2" strokeDasharray={strokeDash} />
            <rect x="46" y="44" width="52" height="22" rx="6" fill={fillGlass} stroke={ZIV_INK} strokeWidth="2.4" />
            <rect x="206" y="76" width="14" height="28" rx="4" fill={vehicle.secondaryColor} stroke={ZIV_INK} strokeWidth="2.4" />
          </g>
        );
      case 'racer':
        return (
          <g>
            <path d="M26 84c4-22 24-36 58-36h50c32 0 64 16 86 38v18H26V84Z" fill={fillMain} stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" strokeDasharray={strokeDash} />
            <path d="M74 58h64l24 22H62l12-22Z" fill={fillGlass} stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M36 90h176" stroke="#FFFDF6" strokeWidth="5" strokeLinecap="round" opacity="0.72" />
          </g>
        );
      default:
        return (
          <g>
            <path d="M24 88c2-12 10-20 22-22l22-24h80l28 24 26 6c12 3 16 12 16 24v10H24V88Z" fill={fillMain} stroke={ZIV_INK} strokeWidth="3.5" strokeLinejoin="round" strokeDasharray={strokeDash} />
            <path d="M72 48h72l20 18H56l16-18Z" fill={fillGlass} stroke={ZIV_INK} strokeWidth="2.4" strokeLinejoin="round" />
            <line x1="110" y1="48" x2="110" y2="96" stroke={ZIV_INK} strokeWidth="2.2" opacity="0.55" />
            <rect x="26" y="92" width="190" height="12" rx="5" fill={fillShade} opacity="0.45" />
          </g>
        );
    }
  };

  return (
    <div
      className={className}
      style={{ position: 'relative', width: '100%', aspectRatio: '240 / 150' }}
    >
      <style>{`
        @keyframes ziviWheelSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      <svg
        viewBox="0 0 240 150"
        fill="none"
        aria-hidden="true"
        style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}
      >
        {/* Bayangan lembut di lantai */}
        <ellipse cx="122" cy="136" rx="92" ry="10" fill="rgba(74,44,29,0.2)" />

        {/* Sinar lampu depan saat uji jalan */}
        {lightsOn && !silhouetteOnly && (
          <path d="M214 78l28-14v36l-28-12Z" fill="#FFF28A" opacity="0.62" />
        )}

        {/* Aksesoris atap */}
        {!silhouetteOnly && (
          <RoofGear type={vehicle.roofGearType} color={paint.fill} secondary={vehicle.secondaryColor} />
        )}

        {/* Bodi utama */}
        {renderBody()}

        {/* Lampu depan & belakang */}
        {!silhouetteOnly && (
          <>
            <circle cx="206" cy="84" r="7.5" fill={lightsOn ? '#FFF8A6' : '#FFE478'} stroke={ZIV_INK} strokeWidth="2.2" />
            <rect x="24" y="80" width="9" height="12" rx="4" fill="#FF7366" stroke={ZIV_INK} strokeWidth="2" />
          </>
        )}

        {/* Bemper depan */}
        {!silhouetteOnly && (
          <rect x="206" y="96" width="16" height="8" rx="4" fill="#DCE5EE" stroke={ZIV_INK} strokeWidth="2" />
        )}

        {/* Roda */}
        {vehicle.axlePositions.map((ax) => {
          const isMounted = showAllWheels || (mountedAxleIds?.includes(ax.id) ?? false);
          return (
            <WheelSvg
              key={ax.id}
              cx={ax.x}
              cy={ax.y}
              r={ax.r}
              styleId={wheels}
              spinning={spinningWheels && isMounted}
              mounted={isMounted}
            />
          );
        })}
      </svg>

      {/* Stiker tempelan bebas anak */}
      {!silhouetteOnly &&
        stickers.map((s) => (
          <span
            key={s.id}
            style={{
              position: 'absolute',
              left: `${s.xPct}%`,
              top: `${s.yPct}%`,
              width: '14%',
              height: '22%',
              transform: `translate(-50%, -50%) scale(${s.scale}) rotate(${s.rotation}deg)`,
              pointerEvents: 'none'
            }}
          >
            <StickerArt id={s.sticker} />
          </span>
        ))}

      {/* Bercak lumpur / debu saat tahap cuci */}
      {!silhouetteOnly &&
        dirtSpots.map((spot) => (
          <span
            key={spot.spotId}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: `${spot.xPct}%`,
              top: `${spot.yPct}%`,
              width: `${spot.size * 0.42}%`,
              height: `${spot.size * 0.62}%`,
              transform: `translate(-50%, -50%) rotate(${spot.rotation}deg)`,
              pointerEvents: 'none'
            }}
          >
            <svg viewBox="0 0 40 40" fill="none" style={{ width: '100%', height: '100%' }}>
              {spot.kind === 'leaf' ? (
                <path d="M8 28C8 14 20 8 32 10c-1 13-11 22-24 18Z" fill="#7FA64B" stroke={ZIV_INK} strokeWidth="2.2" />
              ) : spot.kind === 'dust' ? (
                <g fill="#BFA882" opacity="0.9">
                  <circle cx="14" cy="18" r="8" />
                  <circle cx="24" cy="22" r="9" />
                  <circle cx="20" cy="14" r="6" />
                </g>
              ) : (
                <path
                  d="M10 18c2-8 14-12 20-4 6 4 6 14-2 18-8 6-20 2-20-6-2-3 0-6 2-8Z"
                  fill={spot.kind === 'splash' ? '#6D8C96' : '#8A5A33'}
                  stroke={ZIV_INK}
                  strokeWidth="2"
                  opacity="0.92"
                />
              )}
            </svg>
          </span>
        ))}
    </div>
  );
};
