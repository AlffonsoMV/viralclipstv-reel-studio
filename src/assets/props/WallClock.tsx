import React from 'react';
import { loadFont } from '@remotion/google-fonts/Montserrat';
import { PALETTE } from '../../engine/palette';

const { fontFamily } = loadFont('normal', {
  weights: ['700', '800'],
  subsets: ['latin'],
});

const INK = PALETTE.ink;

interface WallClockProps {
  x: number;
  y: number;
  radius?: number;
  hour: number;
  minute: number;
}

export const WallClock: React.FC<WallClockProps> = ({
  x,
  y,
  radius = 186,
  hour,
  minute,
}) => {
  const hourAngle = ((hour % 12) / 12) * 360 - 90;
  const minAngle = ((minute % 60) / 60) * 360 - 90;
  const hrRad = (hourAngle * Math.PI) / 180;
  const minRad = (minAngle * Math.PI) / 180;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <defs>
        <linearGradient id="clockBezel3D" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#52A894" />
          <stop offset="48%" stopColor={PALETTE.pillarTeal} />
          <stop offset="100%" stopColor="#1D4A3F" />
        </linearGradient>
        <radialGradient id="clockDial3D" cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#F5F3F4" />
          <stop offset="72%" stopColor="#E4E0E4" />
          <stop offset="100%" stopColor="#C4BEC8" />
        </radialGradient>
      </defs>

      {/* Wall cast shadow behind clock */}
      <circle cx={8} cy={12} r={radius + 2} fill="#18121E" opacity={0.22} />

      {/* 3D Brushed-Teal Metallic Bezel */}
      <circle cx={0} cy={0} r={radius} fill="url(#clockBezel3D)" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={0} r={radius - 6} fill="none" stroke="#8AD6C4" strokeWidth={2.5} opacity={0.38} />

      {/* Recessed Clock Dial Face */}
      <circle cx={0} cy={0} r={radius - 16} fill="url(#clockDial3D)" stroke={INK} strokeWidth={3.5} />

      {/* Subtle minute tick marks */}
      {Array.from({ length: 60 }).map((_, i) => {
        const ang = (i / 60) * Math.PI * 2;
        const isMajor = i % 5 === 0;
        const r1 = radius - 22;
        const r2 = isMajor ? radius - 31 : radius - 27;
        return (
          <line
            key={i}
            x1={Math.cos(ang) * r1}
            y1={Math.sin(ang) * r1}
            x2={Math.cos(ang) * r2}
            y2={Math.sin(ang) * r2}
            stroke={INK}
            strokeWidth={isMajor ? 3 : 1.5}
            opacity={isMajor ? 0.6 : 0.3}
          />
        );
      })}

      {/* Numerals 1..12 */}
      {Array.from({ length: 12 }).map((_, i) => {
        const num = i + 1;
        const ang = ((num / 12) * 360 - 90) * (Math.PI / 180);
        const nr = radius - 52;
        return (
          <text
            key={num}
            x={Math.cos(ang) * nr}
            y={Math.sin(ang) * nr + 11}
            textAnchor="middle"
            fill={INK}
            fontFamily={fontFamily}
            fontWeight={800}
            fontSize={33}
          >
            {num}
          </text>
        );
      })}

      {/* Subtle hands drop shadow on dial */}
      <g transform="translate(4, 6)" opacity={0.2}>
        <line x1={0} y1={0} x2={Math.cos(hrRad) * (radius * 0.44)} y2={Math.sin(hrRad) * (radius * 0.44)} stroke="#000" strokeWidth={11} strokeLinecap="round" />
        <line x1={0} y1={0} x2={Math.cos(minRad) * (radius * 0.66)} y2={Math.sin(minRad) * (radius * 0.66)} stroke="#000" strokeWidth={7} strokeLinecap="round" />
      </g>

      {/* Hour hand */}
      <line
        x1={0}
        y1={0}
        x2={Math.cos(hrRad) * (radius * 0.44)}
        y2={Math.sin(hrRad) * (radius * 0.44)}
        stroke={INK}
        strokeWidth={10.5}
        strokeLinecap="round"
      />
      {/* Minute hand */}
      <line
        x1={0}
        y1={0}
        x2={Math.cos(minRad) * (radius * 0.66)}
        y2={Math.sin(minRad) * (radius * 0.66)}
        stroke={INK}
        strokeWidth={6.8}
        strokeLinecap="round"
      />
      {/* Center brass/crimson pin */}
      <circle cx={0} cy={0} r={9} fill="#C83C3A" stroke={INK} strokeWidth={2.8} />
      <circle cx={-2.5} cy={-2.5} r={2.5} fill="#FFA09C" opacity={0.8} />

      {/* Subtle curved glass dome reflection arc */}
      <path
        d={`M ${-radius * 0.64} ${-radius * 0.44} A ${radius * 0.8} ${radius * 0.8} 0 0 1 ${radius * 0.45} ${-radius * 0.64}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={10}
        strokeLinecap="round"
        opacity={0.25}
      />
    </g>
  );
};

interface PigeonProps {
  x: number;
  y: number;
  scale?: number;
  flipX?: boolean;
  flying?: boolean;
  frame?: number;
}

/** Cute 3D-shaded market pigeon */
export const Pigeon: React.FC<PigeonProps> = ({
  x,
  y,
  scale = 1,
  flipX = false,
  flying = false,
  frame = 0,
}) => {
  const wingFlap = flying ? Math.sin(frame * 0.95) * 30 : 0;
  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <polygon points="-16,2 -34,12 -26,18 -10,10" fill="#827E92" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <ellipse cx={0} cy={2} rx={20} ry={13} fill="#AFAAC0" stroke={INK} strokeWidth={2.6} />
      <ellipse cx={-3} cy={-3} rx={12} ry={5} fill="#D2CEE0" opacity={0.45} />
      {/* Iridescent green/purple pigeon neck sheen! */}
      <ellipse cx={11} cy={-4} rx={7} ry={5} fill="#5C9A82" opacity={0.45} />
      <circle cx={14} cy={-10} r={9} fill="#BCB8CC" stroke={INK} strokeWidth={2.5} />
      <circle cx={17} cy={-11} r={2.1} fill={INK} />
      <circle cx={16.5} cy={-11.6} r={0.7} fill="#FFFFFF" />
      <polygon points="22,-11 30,-8 22,-6" fill="#EE9E38" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      {flying ? (
        <path
          d={`M -4 0 Q -14 ${-28 + wingFlap} 12 ${-26 + wingFlap} Q 8 -4 2 2 Z`}
          fill="#9691A8"
          stroke={INK}
          strokeWidth={2.4}
        />
      ) : (
        <path d="M -12 0 Q 0 -6 10 4 Q -2 10 -12 0 Z" fill="#8E8A9E" stroke={INK} strokeWidth={2} />
      )}
    </g>
  );
};
