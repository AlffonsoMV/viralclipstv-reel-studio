import React from 'react';
import { PALETTE } from '../../engine/palette';
import { SplashEmitter } from '../../engine/physics/Fluid';

const INK = PALETTE.ink;

/** Juicy 3D glossy cartoon dog bone prop */
export const DogBone: React.FC<{ x: number; y: number; scale?: number; rotate?: number }> = ({
  x,
  y,
  scale = 1,
  rotate = -12,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
    <defs>
      <linearGradient id="bone3D" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="65%" stopColor="#F4ECE0" />
        <stop offset="100%" stopColor="#D4C6B2" />
      </linearGradient>
    </defs>
    {/* Bone silhouette */}
    <path
      d="M -36 -11 C -46 -18, -56 -10, -52 0 C -56 10, -46 18, -36 11 L 36 11 C 46 18, 56 10, 52 0 C 56 -10, 46 -18, 36 -11 Z"
      fill="url(#bone3D)"
      stroke={INK}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />
    <line x1={-28} y1={-4} x2={28} y2={-4} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
  </g>
);

/** Ornate wrought-iron Victorian park streetlamp with glowing warm lantern & filament */
export const VictorianLamp: React.FC<{
  x: number;
  baseY: number;
  height?: number;
  lit?: boolean;
}> = ({ x, baseY, height = 610, lit = false }) => {
  const topY = baseY - height;
  return (
    <g transform={`translate(${x}, 0)`}>
      <defs>
        <radialGradient id="lampLanternGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBE0" stopOpacity="0.96" />
          <stop offset="30%" stopColor="#FFE082" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#FFC858" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#FFC858" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ironPost3D" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1B1A26" />
          <stop offset="38%" stopColor="#4A4A5E" />
          <stop offset="75%" stopColor="#262634" />
          <stop offset="100%" stopColor="#15141E" />
        </linearGradient>
      </defs>

      {/* Base shadow on cobblestones */}
      <ellipse cx={0} cy={baseY + 4} rx={44} ry={10} fill="#14101C" opacity={0.28} />

      {/* Ornate cast-iron pedestal base */}
      <path
        d={`M -30 ${baseY} L -22 ${baseY - 46} L -13 ${baseY - 90} L 13 ${baseY - 90} L 22 ${baseY - 46} L 30 ${baseY} Z`}
        fill="url(#ironPost3D)"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* Tall fluted lamp post */}
      <rect x={-9} y={topY + 62} width={18} height={height - 150} fill="url(#ironPost3D)" stroke={INK} strokeWidth={3.8} />
      {/* Decorative scroll crossbar */}
      <path d={`M -38 ${topY + 95} Q -20 ${topY + 80} 0 ${topY + 95} Q 20 ${topY + 80} 38 ${topY + 95}`} fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />

      {/* Warm volumetric local glow behind glass lantern */}
      {lit && <circle cx={0} cy={topY + 26} r={220} fill="url(#lampLanternGlow)" />}

      {/* Hexagonal Victorian glass lantern */}
      <polygon
        points={`-26,${topY + 62} 26,${topY + 62} 36,${topY - 2} -36,${topY - 2}`}
        fill={lit ? '#FFF6C8' : '#CFE0EA'}
        stroke={INK}
        strokeWidth={4.2}
        strokeLinejoin="round"
      />
      {/* Inner iron mullions + glowing filament */}
      <line x1={-12} y1={topY + 60} x2={-16} y2={topY} stroke={INK} strokeWidth={2.6} />
      <line x1={12} y1={topY + 60} x2={16} y2={topY} stroke={INK} strokeWidth={2.6} />
      {lit && (
        <ellipse cx={0} cy={topY + 28} rx={11} ry={16} fill="#FFFFFF" opacity={0.9} />
      )}

      {/* Pointed cast-iron finial roof cap */}
      <path
        d={`M -44 ${topY - 2} Q 0 ${topY - 48} 44 ${topY - 2} Z`}
        fill="url(#ironPost3D)"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <circle cx={0} cy={topY - 36} r={6.5} fill="#363448" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** 3D Slatted Oak & Wrought-Iron European Park Bench */
export const ParkBench: React.FC<{ x: number; baseY: number; width?: number }> = ({
  x,
  baseY,
  width = 360,
}) => (
  <g transform={`translate(${x}, ${baseY})`}>
    <defs>
      <linearGradient id="benchOak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#DCA464" />
        <stop offset="55%" stopColor="#BA8044" />
        <stop offset="100%" stopColor="#885626" />
      </linearGradient>
    </defs>

    {/* Grounded bench cast shadow */}
    <ellipse cx={0} cy={6} rx={width * 0.52} ry={14} fill="#18121E" opacity={0.26} />

    {/* Back iron frame legs */}
    {[-width * 0.41, width * 0.41].map((lx, i) => (
      <g key={i}>
        <path
          d={`M ${lx} -158 L ${lx} 0 M ${lx - 10} -72 L ${lx + 10} -72`}
          stroke={INK}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <path
          d={`M ${lx} -158 L ${lx} 0`}
          stroke="#4E4E62"
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.5}
        />
      </g>
    ))}

    {/* Backrest 3 horizontal oak slats */}
    {[-150, -120, -90].map((sy, i) => (
      <g key={i}>
        <rect x={-width / 2} y={sy} width={width} height={22} rx={4} fill="url(#benchOak)" stroke={INK} strokeWidth={3.6} />
        <line x1={-width / 2 + 5} y1={sy + 4} x2={width / 2 - 5} y2={sy + 4} stroke="#FCE0B0" strokeWidth={2} opacity={0.45} />
      </g>
    ))}

    {/* Deep seat plank with beveled front edge */}
    <rect x={-width / 2 - 10} y={-64} width={width + 20} height={24} rx={5} fill="url(#benchOak)" stroke={INK} strokeWidth={4} />
    <line x1={-width / 2 - 4} y1={-60} x2={width / 2 + 4} y2={-60} stroke="#FCE0B0" strokeWidth={3} opacity={0.5} />

    {/* Curved scrolled wrought-iron armrests */}
    {[-width * 0.43, width * 0.43].map((lx, i) => (
      <path
        key={`arm-${i}`}
        d={`M ${lx} -100 Q ${lx + (i === 0 ? -16 : 16)} -96 ${lx} -64`}
        fill="none"
        stroke={INK}
        strokeWidth={9}
        strokeLinecap="round"
      />
    ))}
  </g>
);

/** Tiered 3D Carved Limestone Plaza Fountain with Animated Sparkling Water Arcs */
export const StoneFountain: React.FC<{ x: number; baseY: number; scale?: number; frame?: number }> = ({
  x,
  baseY,
  scale = 1,
  frame = 0,
}) => (
  <g transform={`translate(${x}, ${baseY}) scale(${scale})`}>
    <defs>
      <linearGradient id="stone3D" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#B8B2A8" />
        <stop offset="32%" stopColor="#F2ECE2" />
        <stop offset="70%" stopColor="#D6CEC2" />
        <stop offset="100%" stopColor="#9A9288" />
      </linearGradient>
      <linearGradient id="water3D" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9EE8FF" />
        <stop offset="100%" stopColor="#3DA4DC" />
      </linearGradient>
    </defs>

    {/* Ground shadow */}
    <ellipse cx={0} cy={8} rx={176} ry={22} fill="#18121E" opacity={0.24} />

    {/* Animated cascading water jets from upper bowl */}
    {[-1, 1].map((side) => {
      const dashOff = -(frame * 4.5) % 24;
      return (
        <g key={side}>
          <path
            d={`M ${side * 8} -235 Q ${side * 78} -252 ${side * 96} -112`}
            fill="none"
            stroke="#A8ECFF"
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.78}
          />
          <path
            d={`M ${side * 8} -235 Q ${side * 78} -252 ${side * 96} -112`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={3.5}
            strokeDasharray="10 14"
            strokeDashoffset={dashOff}
            strokeLinecap="round"
            opacity={0.9}
          />
          {/* Splash droplets on basin surface */}
          <circle cx={side * 96} cy={-112 - Math.abs(Math.sin(frame * 0.4 + side)) * 12} r={5} fill="#FFFFFF" opacity={0.85} />
          <circle cx={side * 112} cy={-106 - Math.abs(Math.cos(frame * 0.45)) * 10} r={3.5} fill="#C6F4FF" opacity={0.8} />
        </g>
      );
    })}

    {/* Center carved column & upper bowl */}
    <rect x={-26} y={-225} width={52} height={130} rx={8} fill="url(#stone3D)" stroke={INK} strokeWidth={4.2} />
    <path d="M -78 -195 Q 0 -145 78 -195 L 68 -208 L -68 -208 Z" fill="url(#stone3D)" stroke={INK} strokeWidth={4.2} strokeLinejoin="round" />
    <circle cx={0} cy={-232} r={16} fill="url(#stone3D)" stroke={INK} strokeWidth={4} />

    {/* Shimmering turquoise basin water + live ballistic splash emitters */}
    <ellipse cx={0} cy={-104} rx={152} ry={24} fill="url(#water3D)" stroke={INK} strokeWidth={3.5} />
    <ellipse cx={-30} cy={-106} rx={48 + Math.sin(frame * 0.14) * 6} ry={7} fill="#FFFFFF" opacity={0.42} />
    <SplashEmitter x={-96} y={-108} frame={frame} loopPeriod={22} count={6} spreadX={42} launchVy={-6.5} />
    <SplashEmitter x={96} y={-108} frame={frame + 11} loopPeriod={22} count={6} spreadX={42} launchVy={-6.5} />

    {/* Main carved stone lower basin rim */}
    <path
      d="M -165 -104 L -150 0 Q 0 18 150 0 L 165 -104 Q 0 -82 -165 -104 Z"
      fill="url(#stone3D)"
      stroke={INK}
      strokeWidth={4.8}
      strokeLinejoin="round"
    />
    {/* Stone bevel molding line */}
    <path d="M -158 -76 Q 0 -56 158 -76" fill="none" stroke={INK} strokeWidth={2.8} opacity={0.45} />
  </g>
);
