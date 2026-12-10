import React from 'react';
import { PALETTE } from '../../engine/palette';

const INK = PALETTE.ink;

interface ButterflyProps {
  x: number;
  y: number;
  scale?: number;
  color?: string;
  frame?: number;
}

/** Reusable animated 3D flapping park butterfly */
export const Butterfly: React.FC<ButterflyProps> = ({
  x,
  y,
  scale = 1,
  color = '#58C4FF',
  frame = 0,
}) => {
  const flap = 0.25 + 0.75 * Math.abs(Math.sin(frame * 0.55));
  const hoverY = Math.sin(frame * 0.22) * 5;
  return (
    <g transform={`translate(${x}, ${y + hoverY}) scale(${scale})`}>
      {/* Left wing */}
      <g transform={`scale(${flap}, 1)`}>
        <ellipse cx={-16} cy={-8} rx={16} ry={12} fill={color} stroke={INK} strokeWidth={2.6} transform="rotate(-20 -16 -8)" />
        <ellipse cx={-12} cy={7} rx={11} ry={9} fill="#8CE0FF" stroke={INK} strokeWidth={2.4} transform="rotate(15 -12 7)" />
        <circle cx={-18} cy={-9} r={3.5} fill="#FFF8DC" opacity={0.85} />
      </g>
      {/* Right wing */}
      <g transform={`scale(${flap}, 1)`}>
        <ellipse cx={16} cy={-8} rx={16} ry={12} fill={color} stroke={INK} strokeWidth={2.6} transform="rotate(20 16 -8)" />
        <ellipse cx={12} cy={7} rx={11} ry={9} fill="#8CE0FF" stroke={INK} strokeWidth={2.4} transform="rotate(-15 12 7)" />
        <circle cx={18} cy={-9} r={3.5} fill="#FFF8DC" opacity={0.85} />
      </g>
      {/* Body & antennae */}
      <ellipse cx={0} cy={0} rx={3.5} ry={13} fill={INK} />
      <path d="M -1 -12 Q -8 -22 -12 -20 M 1 -12 Q 8 -22 12 -20" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
    </g>
  );
};
