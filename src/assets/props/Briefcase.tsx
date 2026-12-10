import React from 'react';
import { PALETTE } from '../../engine/palette';
import { detNoise } from '../../engine/math';

interface BriefcaseProps {
  x: number;
  y: number;
  scale?: number;
  /** 0 = closed, 1 = fully open */
  open?: number;
  /** Show flying 50€ banknotes bursting out (0 = off, >0 = frame offset) */
  flyingBillsFrame?: number;
  /** Show single 50€ bill pinched sticking out of closed lid */
  pinchedBill?: boolean;
  /** Sparkle twinkle frame */
  frame?: number;
}

const INK = PALETTE.ink;

const Sparkle4: React.FC<{ x: number; y: number; size: number; opacity?: number }> = ({
  x,
  y,
  size,
  opacity = 1,
}) => (
  <path
    d={`M ${x} ${y - size} Q ${x} ${y} ${x + size} ${y} Q ${x} ${y} ${x} ${y + size} Q ${x} ${y} ${x - size} ${y} Q ${x} ${y} ${x} ${y - size} Z`}
    fill="#FFF8DC"
    opacity={opacity}
  />
);

const Banknote50: React.FC<{ x: number; y: number; rot: number; scale?: number; tiltY?: number }> = ({
  x,
  y,
  rot,
  scale = 1,
  tiltY = 1,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale}, ${scale * tiltY})`}>
    {/* Soft drop shadow */}
    <rect x={-25} y={-10} width={52} height={26} rx={3} fill="#1E1418" opacity={0.22} />
    <rect x={-26} y={-13} width={52} height={26} rx={3} fill="#EBAB4C" stroke={INK} strokeWidth={2.4} />
    <rect x={-21} y={-9} width={42} height={18} rx={1.5} fill="#FAD078" stroke="#A66B22" strokeWidth={1.2} />
    {/* Subtle hologram foil strip */}
    <rect x={11} y={-12} width={5} height={24} fill="#FFF2B8" opacity={0.55} />
    <text x={-3} y={5} textAnchor="middle" fill={INK} fontSize={12.5} fontWeight={800} fontFamily="sans-serif">
      50
    </text>
  </g>
);

export const Briefcase: React.FC<BriefcaseProps> = ({
  x,
  y,
  scale = 1,
  open = 0,
  flyingBillsFrame = 0,
  pinchedBill = false,
  frame = 0,
}) => {
  const w = 178;
  const h = 104;
  const isOpen = open > 0.08;
  const shimmerX = ((frame * 5) % 240) - 40;

  return (
    <g transform={`translate(${x - w / 2}, ${y - h}) scale(${scale})`}>
      <defs>
        <linearGradient id="briefLeather3D" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C47B42" />
          <stop offset="28%" stopColor="#A6612F" />
          <stop offset="78%" stopColor="#84491F" />
          <stop offset="100%" stopColor="#5C3012" />
        </linearGradient>
        <linearGradient id="briefVelvet3D" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#F0523D" />
          <stop offset="50%" stopColor="#D63626" />
          <stop offset="100%" stopColor="#9A1F14" />
        </linearGradient>
        <linearGradient id="brass3D" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0A6" />
          <stop offset="50%" stopColor="#EBC042" />
          <stop offset="100%" stopColor="#9E7318" />
        </linearGradient>
      </defs>

      {/* Grounded contact shadow resting on counter */}
      <ellipse cx={w / 2} cy={h + 3} rx={w * 0.52} ry={9} fill="#1E120C" opacity={0.32} />

      {/* Open upper lid with plush tufted crimson velvet & inner wood trim */}
      {isOpen && (
        <g transform={`translate(0, ${22}) scale(1, ${open}) translate(0, ${-116})`}>
          {/* Outer leather rim */}
          <path
            d={`M 3 -2 L ${w - 3} -2 L ${w + 3} 114 L -3 114 Z`}
            fill="#6E3B18"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          {/* Plush crimson velvet panel */}
          <path
            d={`M 9 4 L ${w - 9} 4 L ${w - 4} 108 L 4 108 Z`}
            fill="url(#briefVelvet3D)"
            stroke="#7C1B12"
            strokeWidth={2}
          />
          {/* Subtle quilted inner seam */}
          <line x1={8} y1={82} x2={w - 8} y2={82} stroke="#821910" strokeWidth={2.2} opacity={0.55} />
          <line x1={12} y1={10} x2={w - 12} y2={10} stroke="#FF8D78" strokeWidth={2} opacity={0.35} />
          {/* Twinkling golden sparkles */}
          <Sparkle4 x={54} y={36} size={7.5 + Math.sin(frame * 0.25) * 2.2} />
          <Sparkle4 x={124} y={24} size={6.5 + Math.cos(frame * 0.3) * 2} />
          <Sparkle4 x={100} y={64} size={5.5 + Math.sin(frame * 0.28 + 1) * 1.8} />
          <Sparkle4 x={144} y={76} size={7 + Math.cos(frame * 0.22 + 2) * 1.6} />
        </g>
      )}

      {/* Sculpted leather handle when closed */}
      {!isOpen && (
        <g>
          <path
            d={`M ${w * 0.34} 2 Q ${w * 0.5} -26 ${w * 0.66} 2`}
            fill="none"
            stroke="#5A2F12"
            strokeWidth={12}
            strokeLinecap="round"
          />
          <path
            d={`M ${w * 0.34} 2 Q ${w * 0.5} -26 ${w * 0.66} 2`}
            fill="none"
            stroke="#B46E3A"
            strokeWidth={6}
            strokeLinecap="round"
          />
          <path
            d={`M ${w * 0.34} 2 Q ${w * 0.5} -26 ${w * 0.66} 2`}
            fill="none"
            stroke={INK}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
          {/* Brass handle rings */}
          <rect x={w * 0.31} y={-4} width={10} height={8} rx={2} fill="url(#brass3D)" stroke={INK} strokeWidth={2} />
          <rect x={w * 0.69 - 10} y={-4} width={10} height={8} rx={2} fill="url(#brass3D)" stroke={INK} strokeWidth={2} />
        </g>
      )}

      {/* 3D Stacked Euro Cash Bundles with specular gold shimmer */}
      {isOpen && (
        <g>
          <rect x={2} y={4} width={w - 4} height={58} fill="#361E0F" stroke={INK} strokeWidth={3.5} />
          {[0, 1, 2, 3].map((col) => {
            const bx = 9 + col * 40.5;
            return (
              <g key={col}>
                {[0, 1, 2, 3, 4, 5].map((row) => (
                  <rect
                    key={row}
                    x={bx}
                    y={8 + row * 8}
                    width={38.5}
                    height={7.5}
                    rx={1.2}
                    fill={row === 0 ? '#FFF0A0' : row % 2 === 0 ? PALETTE.cashYellow : '#E8C858'}
                    stroke={INK}
                    strokeWidth={1.5}
                  />
                ))}
                {/* Banded currency strap with highlight */}
                <rect x={bx + 14} y={8} width={10.5} height={48} fill="url(#brass3D)" stroke={INK} strokeWidth={1.6} />
              </g>
            );
          })}
          {/* Sweeping gold shimmer highlight across cash stacks */}
          <rect
            x={shimmerX}
            y={6}
            width={22}
            height={52}
            fill="#FFFFFF"
            opacity={0.22}
            transform={`skewX(-18)`}
          />
        </g>
      )}

      {/* Lower Saddle-Leather 3D Box */}
      <rect
        x={0}
        y={isOpen ? 50 : 0}
        width={w}
        height={isOpen ? 54 : h}
        rx={8}
        fill="url(#briefLeather3D)"
        stroke={INK}
        strokeWidth={4}
      />
      {/* Top leather bevel highlight */}
      <line
        x1={8}
        y1={isOpen ? 54 : 4}
        x2={w - 8}
        y2={isOpen ? 54 : 4}
        stroke="#E4A468"
        strokeWidth={2.5}
        opacity={0.55}
      />

      {/* Brass Corner Reinforcements */}
      <path d={`M 2 ${h - 18} L 2 ${h - 6} Q 2 ${h - 2} 8 ${h - 2} L 20 ${h - 2} L 20 ${h - 8} L 8 ${h - 8} L 8 ${h - 18} Z`} fill="url(#brass3D)" stroke={INK} strokeWidth={2} />
      <path d={`M ${w - 2} ${h - 18} L ${w - 2} ${h - 6} Q ${w - 2} ${h - 2} ${w - 8} ${h - 2} L ${w - 20} ${h - 2} L ${w - 20} ${h - 8} L ${w - 8} ${h - 8} L ${w - 8} ${h - 18} Z`} fill="url(#brass3D)" stroke={INK} strokeWidth={2} />

      {/* Closed lid flap & saddle stitching */}
      {!isOpen && (
        <>
          <rect
            x={2}
            y={2}
            width={w - 4}
            height={32}
            rx={6}
            fill="#BA733D"
            stroke={INK}
            strokeWidth={3}
          />
          {/* Flap underside shadow */}
          <rect x={4} y={34} width={w - 8} height={6} fill="#3D1F0B" opacity={0.35} />
          <rect
            x={11}
            y={44}
            width={w - 22}
            height={h - 54}
            rx={4}
            fill="none"
            stroke="#592E12"
            strokeWidth={1.8}
            strokeDasharray="6 5"
            opacity={0.7}
          />
        </>
      )}

      {/* 3D Metallic Brass Clasps */}
      {[30, w - 48].map((lx, idx) => (
        <g key={idx}>
          <rect
            x={lx}
            y={isOpen ? 46 : 22}
            width={19}
            height={19}
            rx={3}
            fill="url(#brass3D)"
            stroke={INK}
            strokeWidth={2.8}
          />
          <rect
            x={lx + 4}
            y={isOpen ? 50 : 26}
            width={6}
            height={4}
            rx={1}
            fill="#FFFFFF"
            opacity={0.6}
          />
        </g>
      ))}

      {/* Pinched single 50€ bill sticking out of closed briefcase */}
      {pinchedBill && !isOpen && (
        <Banknote50 x={w * 0.62} y={40} rot={26} scale={0.96} />
      )}

      {/* 3D fluttering burst of 50€ banknotes */}
      {flyingBillsFrame > 0 && (
        <g>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const t = (flyingBillsFrame - i * 2.8) / 38;
            if (t <= 0 || t >= 1.35) return null;
            const spreadX = detNoise(i * 11.3) * 155 * Math.min(t, 1) + (i - 3.5) * 30 * t;
            const arcY = -132 * Math.sin(Math.min(t, 0.5) * Math.PI) + t * t * 385;
            const rot = detNoise(i * 5.7) * 40 + t * 230 * (i % 2 === 0 ? 1 : -1);
            // 3D tumbling foreshortening!
            const tiltY = 0.55 + 0.45 * Math.cos(t * 10 + i);
            const op = t > 1.05 ? Math.max(0, 1 - (t - 1.05) / 0.3) : 1;
            return (
              <g key={i} opacity={op}>
                <Banknote50 x={w / 2 + spreadX} y={10 + arcY} rot={rot} scale={0.94} tiltY={tiltY} />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};
