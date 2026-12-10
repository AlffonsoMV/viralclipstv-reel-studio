import React from 'react';
import { PALETTE } from '../../engine/palette';

interface LightbulbProps {
  x: number;
  topY: number;
  bulbY: number;
  swayDeg?: number;
  lit?: boolean;
}

const INK = PALETTE.ink;

/** Hanging vintage cord tungsten lightbulb with glowing coiled filament & 3D brass socket */
export const Lightbulb: React.FC<LightbulbProps> = ({
  x,
  topY,
  bulbY,
  swayDeg = 0,
  lit = true,
}) => {
  const len = bulbY - topY;
  return (
    <g transform={`translate(${x}, ${topY}) rotate(${swayDeg})`}>
      {lit && (
        <g>
          <defs>
            <radialGradient id="svgBulbHalo3D" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFBE0" stopOpacity="0.96" />
              <stop offset="22%" stopColor="#FFE488" stopOpacity="0.54" />
              <stop offset="58%" stopColor="#FFC858" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FFC858" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="glassBulbLit" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="58%" stopColor="#FFF6CC" />
              <stop offset="100%" stopColor="#F5D782" />
            </radialGradient>
          </defs>
          <circle cx={0} cy={len} r={260} fill="url(#svgBulbHalo3D)" />
        </g>
      )}

      {/* Braided cloth wire cord */}
      <line x1={0} y1={0} x2={0} y2={len - 42} stroke={INK} strokeWidth={5} />
      <line x1={-1} y1={0} x2={-1} y2={len - 42} stroke="#584C60" strokeWidth={1.6} strokeDasharray="6 6" opacity={0.5} />

      {/* Knurled dark brass/bakelite socket */}
      <rect
        x={-17}
        y={len - 54}
        width={34}
        height={30}
        rx={7}
        fill="#3A3042"
        stroke={INK}
        strokeWidth={3.8}
      />
      <line x1={-12} y1={len - 44} x2={12} y2={len - 44} stroke="#786C84" strokeWidth={2.2} opacity={0.65} />
      <line x1={-12} y1={len - 36} x2={12} y2={len - 36} stroke="#786C84" strokeWidth={2.2} opacity={0.5} />

      {/* Translucent 3D glass bulb */}
      <circle
        cx={0}
        cy={len}
        r={29}
        fill={lit ? 'url(#glassBulbLit)' : '#CBD0DA'}
        stroke={INK}
        strokeWidth={4}
      />

      {/* Glowing coiled tungsten filament inside glass! */}
      <path
        d={`M -8 ${len - 22} L -5 ${len - 3} Q -2 ${len + 5} 0 ${len - 2} Q 2 ${len + 5} 5 ${len - 3} L 8 ${len - 22}`}
        fill="none"
        stroke={lit ? '#FFB82E' : '#787D8A'}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={lit ? 0.92 : 0.6}
      />

      {/* Crisp glossy curved glass highlight */}
      <path
        d={`M -17 ${len - 10} A 20 20 0 0 1 -4 ${len - 20}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={4.5}
        strokeLinecap="round"
        opacity={0.85}
      />
    </g>
  );
};
