import React from 'react';
import { loadFont } from '@remotion/google-fonts/Montserrat';
import { PALETTE } from '../../engine/palette';
import { clamp, easeIn } from '../../engine/math';

const { fontFamily } = loadFont('normal', {
  weights: ['700', '800'],
  subsets: ['latin'],
});

interface CalendarProps {
  x: number;
  y: number;
  scale?: number;
  day: number;
  fallingPage?: {
    day: number;
    progress: number;
    direction?: number;
  };
}

const INK = PALETTE.ink;

const CalendarSheet: React.FC<{ day: number; w: number; h: number }> = ({
  day,
  w,
  h,
}) => (
  <g>
    <defs>
      <linearGradient id="calPaper3D" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FDFBF6" />
        <stop offset="85%" stopColor="#F2EFE8" />
        <stop offset="100%" stopColor="#DFDAD0" />
      </linearGradient>
      <linearGradient id="calRed3D" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E0383B" />
        <stop offset="100%" stopColor="#AD1E21" />
      </linearGradient>
    </defs>

    {/* Paper body */}
    <rect
      x={0}
      y={0}
      width={w}
      height={h}
      rx={4}
      fill="url(#calPaper3D)"
      stroke={INK}
      strokeWidth={4}
    />
    {/* Glossy red header binding */}
    <rect x={4} y={4} width={w - 8} height={44} fill="url(#calRed3D)" />
    <line x1={6} y1={8} x2={w - 6} y2={8} stroke="#FF8A8C" strokeWidth={2} opacity={0.45} />
    <line x1={2} y1={48} x2={w - 2} y2={48} stroke={INK} strokeWidth={2.5} />
    {/* Subtle tear-perforation line & metal staple rivets */}
    <line x1={8} y1={52} x2={w - 8} y2={52} stroke="#B8B2A8" strokeWidth={1.6} strokeDasharray="4 4" />
    <circle cx={22} cy={26} r={3.5} fill="#E6E2DC" stroke={INK} strokeWidth={1.6} />
    <circle cx={w - 22} cy={26} r={3.5} fill="#E6E2DC" stroke={INK} strokeWidth={1.6} />

    <text
      x={w / 2}
      y={35}
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily={fontFamily}
      fontWeight={800}
      fontSize={24}
      letterSpacing="0.05em"
    >
      DÍA
    </text>

    {/* Crisp bold day numeral */}
    <text
      x={w / 2}
      y={133}
      textAnchor="middle"
      fill={INK}
      fontFamily={fontFamily}
      fontWeight={800}
      fontSize={day >= 10 ? 78 : 86}
    >
      {day}
    </text>

    {/* Subtle bottom curl highlight */}
    <rect x={4} y={h - 14} width={w - 8} height={10} fill="#BEB9B0" opacity={0.35} />
  </g>
);

export const Calendar: React.FC<CalendarProps> = ({
  x,
  y,
  scale = 1,
  day,
  fallingPage,
}) => {
  const w = 152;
  const h = 168;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Soft wall drop shadow behind calendar block */}
      <rect x={10} y={14} width={w} height={h} rx={5} fill="#1E1824" opacity={0.2} />

      {/* Hanging wire & 3D metallic nail head */}
      <polyline
        points={`${w / 2 - 22},0 ${w / 2},-22 ${w / 2 + 22},0`}
        fill="none"
        stroke={INK}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      <circle cx={w / 2} cy={-24} r={6.5} fill="#C6CCD4" stroke={INK} strokeWidth={2.8} />
      <circle cx={w / 2 - 2} cy={-26} r={2} fill="#FFFFFF" opacity={0.8} />

      {/* 3D Stacked paper pad thickness */}
      <rect x={6} y={10} width={w} height={h} rx={4} fill="#AFA99E" stroke={INK} strokeWidth={3.5} />
      <rect x={3} y={5} width={w} height={h} rx={4} fill="#D4CFC4" stroke={INK} strokeWidth={2.5} />

      {/* Active current day sheet */}
      <CalendarSheet day={day} w={w} h={h} />

      {/* 3D curling tearing previous page */}
      {fallingPage && fallingPage.progress > 0 && fallingPage.progress < 1 && (() => {
        const p = clamp(fallingPage.progress, 0, 1);
        const dir = fallingPage.direction ?? 1;
        const fallY = easeIn(p) * 320;
        const driftX = p * 54 * dir;
        const rot = p * 40 * dir;
        const scaleY = 1 - Math.sin(p * Math.PI) * 0.22;
        const op = p < 0.72 ? 1 : (1 - p) / 0.28;
        return (
          <g
            transform={`translate(${driftX}, ${fallY}) rotate(${rot} ${w / 2} ${h / 2}) scale(1, ${scaleY})`}
            opacity={op}
          >
            {/* Dynamic shadow cast by falling sheet */}
            <rect x={8} y={12} width={w} height={h} rx={4} fill="#1E1824" opacity={0.18} />
            <CalendarSheet day={fallingPage.day} w={w} h={h} />
          </g>
        );
      })()}
    </g>
  );
};
