import React from 'react';
import { PALETTE } from '../../engine/palette';

const INK = PALETTE.ink;

export type FactoryState = 'broken' | 'inspecting' | 'fixed';

export interface FactoryRoomProps {
  frame: number;
  state: FactoryState;
  /** Show the glowing white chalk X marked by Steinmetz on the turbine */
  showChalkX?: boolean;
  /** 0..1 progress of drawing the chalk X */
  chalkProgress?: number;
}

/**
 * Ultra-detailed 2.5D 1920s Industrial Turbine Hall (Henry Ford Factory)
 * Features arched industrial skylights, riveted steel beams, pressure pipes,
 * a giant copper-and-iron generator with spinning gears, alarm beacon & sparks.
 */
export const FactoryRoomBackdrop: React.FC<FactoryRoomProps> = ({
  frame,
  state,
  showChalkX = false,
  chalkProgress = 1,
}) => {
  const isBroken = state === 'broken';
  const isFixed = state === 'fixed';
  const gearAngle = isFixed ? frame * 6.5 : isBroken ? Math.sin(frame * 0.6) * 2.5 : 0;
  const alarmPulse = isBroken ? 0.55 + 0.45 * Math.sin(frame * 0.38) : 0;
  const humShake = isFixed ? Math.sin(frame * 1.4) * 1.2 : isBroken ? Math.sin(frame * 1.9) * 2.4 : 0;

  return (
    <g>
      <defs>
        <linearGradient id="fac-wall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={isBroken ? '#2B222A' : '#323846'} />
          <stop offset="100%" stopColor={isBroken ? '#1A141C' : '#1E2330'} />
        </linearGradient>
        <linearGradient id="fac-floor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3B3D46" />
          <stop offset="100%" stopColor="#1D1E24" />
        </linearGradient>
        <linearGradient id="fac-turbine" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5C7488" />
          <stop offset="50%" stopColor="#394B5C" />
          <stop offset="100%" stopColor="#202B36" />
        </linearGradient>
        <linearGradient id="fac-copper" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F0A862" />
          <stop offset="55%" stopColor="#B86830" />
          <stop offset="100%" stopColor="#6E3814" />
        </linearGradient>
        <radialGradient id="fac-alarm-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={isFixed ? '#54F298' : '#FF4838'} stopOpacity={isFixed ? 0.85 : 0.9 * alarmPulse} />
          <stop offset="50%" stopColor={isFixed ? '#24C868' : '#E02020'} stopOpacity={isFixed ? 0.28 : 0.35 * alarmPulse} />
          <stop offset="100%" stopColor="#FF2020" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fac-skylight" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={isFixed ? '#FFF2C2' : '#9EB8DC'} stopOpacity={isFixed ? 0.34 : 0.22} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Main industrial brick/steel wall */}
      <rect x={-120} y={-100} width={960} height={1060} fill="url(#fac-wall)" />

      {/* Subtle brick courses */}
      {[120, 210, 300, 390, 480, 570, 660, 750, 840].map((by) => (
        <line key={by} x1={-100} y1={by} x2={820} y2={by} stroke="#0E0A12" strokeWidth={2} opacity={0.22} />
      ))}

      {/* Tall Factory Paned Windows + Volumetric Light Shafts */}
      {[42, 498].map((wx, idx) => (
        <g key={idx} transform={`translate(${wx}, 115)`}>
          <rect x={0} y={0} width={180} height={240} rx={12} fill={isFixed ? '#FCE3A4' : '#7E98BC'} opacity={0.42} stroke={INK} strokeWidth={6} />
          <line x1={60} y1={0} x2={60} y2={240} stroke={INK} strokeWidth={4.5} />
          <line x1={120} y1={0} x2={120} y2={240} stroke={INK} strokeWidth={4.5} />
          <line x1={0} y1={80} x2={180} y2={80} stroke={INK} strokeWidth={4.5} />
          <line x1={0} y1={160} x2={180} y2={160} stroke={INK} strokeWidth={4.5} />
          <polygon points="0,240 180,240 250,760 -70,760" fill="url(#fac-skylight)" />
        </g>
      ))}

      {/* Overhead Steel Gantry I-Beam & Rivets */}
      <rect x={-120} y={64} width={960} height={34} fill="#363C4A" stroke={INK} strokeWidth={6} />
      {[-40, 40, 120, 200, 280, 360, 440, 520, 600, 680, 760].map((rx) => (
        <circle key={rx} cx={rx} cy={81} r={4.5} fill="#768094" stroke={INK} strokeWidth={2} />
      ))}

      {/* Heavy Overhead Pipes & Pressure Gauge */}
      <path d="M -80 410 L 800 410" stroke="#485060" strokeWidth={24} />
      <path d="M -80 410 L 800 410" stroke={INK} strokeWidth={5} />
      <g transform="translate(105, 385)">
        <circle cx={0} cy={0} r={26} fill="#FAF6EC" stroke={INK} strokeWidth={5} />
        <line
          x1={0}
          y1={0}
          x2={Math.cos((isFixed ? -0.4 : -2.4) + Math.sin(frame * 0.25) * 0.15) * 18}
          y2={Math.sin((isFixed ? -0.4 : -2.4) + Math.sin(frame * 0.25) * 0.15) * 18}
          stroke="#D63232"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={0} cy={0} r={4} fill={INK} />
      </g>

      {/* Industrial Concrete Floor + Yellow/Black Hazard Stripe */}
      <rect x={-120} y={920} width={960} height={420} fill="url(#fac-floor)" stroke={INK} strokeWidth={7} />
      <rect x={-120} y={920} width={960} height={22} fill="#E8B838" stroke={INK} strokeWidth={4} />
      {[-80, -20, 40, 100, 160, 220, 280, 340, 400, 460, 520, 580, 640, 700, 760].map((hx) => (
        <polygon key={hx} points={`${hx},920 ${hx + 24},920 ${hx + 8},942 ${hx - 16},942`} fill="#1D1A22" />
      ))}

      {/* GIANT 2.5D FORD TURBINE GENERATOR (Centerpiece!) */}
      <g transform={`translate(360, ${660 + humShake})`}>
        {/* Contact shadow */}
        <ellipse cx={0} cy={262} rx={245} ry={34} fill="#0D0914" opacity={0.5} />

        {/* Heavy Cast-Iron Base Pedestal */}
        <path d="M -215 168 L 215 168 L 235 256 L -235 256 Z" fill="#2A323E" stroke={INK} strokeWidth={7.5} strokeLinejoin="round" />

        {/* Spinning Brass Side Gears */}
        {[-185, 185].map((gx, idx) => (
          <g key={idx} transform={`translate(${gx}, 28) rotate(${idx === 0 ? gearAngle : -gearAngle})`}>
            <circle cx={0} cy={0} r={66} fill="#C68E36" stroke={INK} strokeWidth={6.5} />
            {Array.from({ length: 8 }).map((_, ti) => (
              <rect
                key={ti}
                x={-11}
                y={-82}
                width={22}
                height={24}
                rx={4}
                fill="#D8A042"
                stroke={INK}
                strokeWidth={5}
                transform={`rotate(${ti * 45})`}
              />
            ))}
            <circle cx={0} cy={0} r={24} fill="#364252" stroke={INK} strokeWidth={5.5} />
          </g>
        ))}

        {/* Main Cylindrical Turbine Drum */}
        <rect x={-168} y={-155} width={336} height={330} rx={42} fill="url(#fac-turbine)" stroke={INK} strokeWidth={8.5} />

        {/* Copper Induction Coils Band */}
        <rect x={-168} y={-44} width={336} height={92} fill="url(#fac-copper)" stroke={INK} strokeWidth={6} />
        {[-124, -84, -44, -4, 36, 76, 116].map((cx) => (
          <line key={cx} x1={cx} y1={-44} x2={cx} y2={48} stroke="#5A2A0C" strokeWidth={4} opacity={0.65} />
        ))}

        {/* Metallic Specular Highlight & Rivets */}
        <rect x={-136} y={-132} width={272} height={22} rx={11} fill="#FFFFFF" opacity={0.18} />
        <rect x={-64} y={84} width={128} height={54} rx={8} fill="#1E2632" stroke={INK} strokeWidth={4.5} />
        <text x={0} y={118} textAnchor="middle" fill="#F2C85B" fontFamily="Georgia, serif" fontWeight="bold" fontSize={24}>
          FORD #1
        </text>

        {/* Top Alarm / Status Beacon */}
        <g transform="translate(0, -186)">
          <circle cx={0} cy={0} r={115} fill="url(#fac-alarm-glow)" />
          <rect x={-26} y={12} width={52} height={22} rx={4} fill="#363C4A" stroke={INK} strokeWidth={5} />
          <path
            d="M -20 14 C -20 -24, 20 -24, 20 14 Z"
            fill={isFixed ? '#3EE884' : '#FF4236'}
            stroke={INK}
            strokeWidth={5.5}
          />
          <ellipse cx={-6} cy={-4} rx={5} ry={8} fill="#FFFFFF" opacity={0.65} />
        </g>

        {/* Broken Electrical Sparks / Smoke Puffs */}
        {isBroken && (
          <g>
            {[0, 1, 2].map((si) => {
              const phase = (frame * 0.22 + si * 2.1) % 3;
              const sx = -80 + si * 78 + Math.sin(frame * 0.7 + si) * 14;
              const sy = -65 - phase * 24;
              return (
                <g key={si} transform={`translate(${sx}, ${sy})`} opacity={Math.max(0, 1 - phase / 3)}>
                  <polygon points="0,-16 5,-4 16,0 5,4 0,16 -5,4 -16,0 -5,-4" fill="#FFE866" stroke="#FF7A24" strokeWidth={2.5} />
                </g>
              );
            })}
          </g>
        )}

        {/* Iconic Glowing White Chalk "X" Marked by Steinmetz! */}
        {showChalkX && (
          <g transform="translate(46, 2)">
            <circle cx={0} cy={0} r={44} fill="#FFFDF0" opacity={0.22 * chalkProgress} />
            <line
              x1={-24}
              y1={-24}
              x2={-24 + 48 * Math.min(1, chalkProgress * 2)}
              y2={-24 + 48 * Math.min(1, chalkProgress * 2)}
              stroke="#FFFFFF"
              strokeWidth={11}
              strokeLinecap="round"
            />
            {chalkProgress > 0.5 && (
              <line
                x1={24}
                y1={-24}
                x2={24 - 48 * Math.min(1, (chalkProgress - 0.5) * 2)}
                y2={-24 + 48 * Math.min(1, (chalkProgress - 0.5) * 2)}
                stroke="#FFFFFF"
                strokeWidth={11}
                strokeLinecap="round"
              />
            )}
          </g>
        )}
      </g>
    </g>
  );
};

/** Dramatic Itemized $10,000 Invoice Card + "PAGADO ✓" Stamp Slam! */
export const InvoiceSlamCard: React.FC<{
  scale: number;
  opacity: number;
  showBreakdown: boolean;
  stampProgress: number;
}> = ({ scale, opacity, showBreakdown, stampProgress }) => (
  <g transform={`translate(360, 445) scale(${scale})`} opacity={opacity}>
    {/* Drop shadow */}
    <rect x={-232} y={-158} width={480} height={328} rx={22} fill="#0A0710" opacity={0.48} />
    {/* Vintage cream invoice paper */}
    <rect x={-240} y={-166} width={480} height={328} rx={22} fill="#FCF8EC" stroke={INK} strokeWidth={8} />
    {/* Header band */}
    <rect x={-240} y={-166} width={480} height={68} rx={18} fill="#263248" stroke={INK} strokeWidth={6} />
    <text x={0} y={-122} textAnchor="middle" fill="#FFE388" fontFamily="Georgia, serif" fontWeight="bold" fontSize={32}>
      FACTURA DE REPARACIÓN
    </text>

    {!showBreakdown ? (
      <g>
        <text x={0} y={-32} textAnchor="middle" fill="#463E52" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize={26}>
          Servicio técnico (1 marca de tiza)
        </text>
        <text x={0} y={56} textAnchor="middle" fill="#C82832" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={78}>
          $10,000
        </text>
      </g>
    ) : (
      <g>
        <text x={-206} y={-48} fill="#2C2638" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize={24}>
          • Hacer marca de tiza:
        </text>
        <text x={206} y={-48} textAnchor="end" fill="#2C2638" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={28}>
          $1
        </text>

        <text x={-206} y={6} fill="#1E2844" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={25}>
          • Saber DÓNDE hacerla:
        </text>
        <text x={206} y={6} textAnchor="end" fill="#D43038" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={30}>
          $9,999
        </text>

        <line x1={-206} y1={34} x2={206} y2={34} stroke={INK} strokeWidth={4} strokeDasharray="8 6" />

        <text x={-206} y={88} fill={INK} fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={32}>
          TOTAL:
        </text>
        <text x={206} y={90} textAnchor="end" fill="#1C8C4E" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={44}>
          $10,000
        </text>
      </g>
    )}

    {/* Animated "PAGADO ✓" rubber stamp! */}
    {stampProgress > 0.01 && (
      <g transform={`translate(74, 18) rotate(-14) scale(${1.9 - 0.9 * stampProgress})`} opacity={stampProgress}>
        <rect x={-114} y={-38} width={228} height={76} rx={12} fill="#E6FFF0" fillOpacity={0.92} stroke="#14964C" strokeWidth={8} />
        <text x={0} y={13} textAnchor="middle" fill="#14964C" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={40}>
          PAGADO ✓
        </text>
      </g>
    )}
  </g>
);
