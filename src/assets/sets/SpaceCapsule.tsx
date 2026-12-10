import React from 'react';
import { PALETTE } from '../../engine/palette';

const INK = PALETTE.ink;

/**
 * Breathtaking 2.5D Gemini 3 Spacecraft Cockpit with Giant Porthole,
 * Luminous Curved Blue Earth Horizon, Twinkling Starfield, Radar Console & Red Alert Strobe!
 */
export const SpaceCapsuleBackdrop: React.FC<{
  frame: number;
  alarmActive?: boolean;
}> = ({ frame, alarmActive = false }) => {
  const alarmPulse = alarmActive ? 0.5 + 0.5 * Math.sin(frame * 0.48) : 0;
  const radarSweep = (frame * 5) % 360;

  return (
    <g>
      <defs>
        <linearGradient id="spc-hull" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#262E44" />
          <stop offset="55%" stopColor="#1A2032" />
          <stop offset="100%" stopColor="#101420" />
        </linearGradient>
        <radialGradient id="spc-earth" cx="50%" cy="22%" r="72%">
          <stop offset="0%" stopColor="#72E4FF" />
          <stop offset="32%" stopColor="#2888E8" />
          <stop offset="72%" stopColor="#104296" />
          <stop offset="100%" stopColor="#081C48" />
        </radialGradient>
        <radialGradient id="spc-atmo" cx="50%" cy="50%" r="50%">
          <stop offset="68%" stopColor="#4CE0FF" stopOpacity="0" />
          <stop offset="88%" stopColor="#58ECFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#58ECFF" stopOpacity="0" />
        </radialGradient>
        <clipPath id="spc-porthole-clip">
          <circle cx={360} cy={350} r={218} />
        </clipPath>
      </defs>

      {/* Metallic Titanium Spacecraft Interior Bulkhead */}
      <rect x={-120} y={-100} width={960} height={1440} fill="url(#spc-hull)" />

      {/* Ribbed Hull Structural Panels */}
      {[-40, 120, 600, 760].map((px) => (
        <line key={px} x1={px} y1={-80} x2={px} y2={1320} stroke="#0B0E18" strokeWidth={5} opacity={0.45} />
      ))}

      {/* GIANT CIRCULAR PORTHOLE SHOWING SPACE & GLOWING EARTH */}
      <g>
        {/* Outer Porthole Titanium Flange */}
        <circle cx={360} cy={350} r={242} fill="#36425C" stroke={INK} strokeWidth={9} />
        {/* Deep Space Inside Porthole */}
        <g clipPath="url(#spc-porthole-clip)">
          <rect x={130} y={120} width={460} height={460} fill="#060914" />

          {/* Twinkling Starfield */}
          {[
            [185, 195, 2.5], [240, 165, 3.2], [310, 210, 2.2], [415, 175, 3.5],
            [495, 215, 2.6], [535, 285, 3.0], [210, 290, 2.4], [285, 255, 2.0],
            [465, 265, 2.8], [360, 160, 2.6], [175, 340, 2.2], [515, 340, 2.4],
          ].map(([sx, sy, sr], idx) => (
            <circle
              key={idx}
              cx={sx}
              cy={sy}
              r={sr}
              fill="#FFFFFF"
              opacity={0.45 + 0.55 * Math.sin(frame * 0.12 + idx * 1.9)}
            />
          ))}

          {/* Atmospheric Cyan Halo & Luminous Curved Earth Horizon */}
          <circle cx={360} cy={665} r={345} fill="url(#spc-atmo)" />
          <circle cx={360} cy={665} r={312} fill="url(#spc-earth)" stroke="#88F2FF" strokeWidth={5} />

          {/* Swirling White Cloud Bands on Earth */}
          <path
            d={`M ${170 + Math.sin(frame * 0.02) * 14} 420 Q 340 375 ${540 + Math.sin(frame * 0.02) * 14} 430`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={18}
            strokeLinecap="round"
            opacity={0.55}
          />
          <path
            d={`M ${210 - Math.sin(frame * 0.02) * 10} 478 Q 370 445 ${520 - Math.sin(frame * 0.02) * 10} 488`}
            fill="none"
            stroke="#E8FAFF"
            strokeWidth={13}
            strokeLinecap="round"
            opacity={0.45}
          />
        </g>

        {/* Porthole Inner Ring + 12 Titanium Rivets */}
        <circle cx={360} cy={350} r={218} fill="none" stroke={INK} strokeWidth={8} />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <circle
              key={i}
              cx={360 + Math.cos(a) * 230}
              cy={350 + Math.sin(a) * 230}
              r={5.5}
              fill="#7A88A8"
              stroke={INK}
              strokeWidth={2.5}
            />
          );
        })}
        {/* Curved Glass Reflection Glint */}
        <path d="M 205 235 Q 275 165 375 162" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.28} />
      </g>

      {/* NASA GEMINI 3 INSTRUMENT CONSOLE (Foreground Lower Deck) */}
      <g transform="translate(0, 920)">
        <path d="M -80 40 L 800 40 L 840 420 L -120 420 Z" fill="#2A3248" stroke={INK} strokeWidth={8} />
        <rect x={28} y={70} width={664} height={155} rx={18} fill="#181E2E" stroke={INK} strokeWidth={6} />

        {/* Glowing Green Radar Oscilloscope */}
        <g transform="translate(128, 148)">
          <circle cx={0} cy={0} r={54} fill="#08241C" stroke="#4CE8A2" strokeWidth={4} />
          <circle cx={0} cy={0} r={34} fill="none" stroke="#288C60" strokeWidth={2} />
          <line x1={-52} y1={0} x2={52} y2={0} stroke="#288C60" strokeWidth={1.5} />
          <line x1={0} y1={-52} x2={0} y2={52} stroke="#288C60" strokeWidth={1.5} />
          <line
            x1={0}
            y1={0}
            x2={Math.cos((radarSweep * Math.PI) / 180) * 50}
            y2={Math.sin((radarSweep * Math.PI) / 180) * 50}
            stroke="#66FFBA"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        </g>

        {/* Blinking Telemetry LED Matrix */}
        {Array.from({ length: 12 }).map((_, i) => {
          const col = i % 6;
          const row = Math.floor(i / 6);
          const lit = ((frame >> 2) + i) % 3 !== 0;
          const color = alarmActive
            ? '#FF3A30'
            : i % 3 === 0
              ? '#4CE896'
              : i % 3 === 1
                ? '#FFD24C'
                : '#4CB8FF';
          return (
            <circle
              key={i}
              cx={248 + col * 36}
              cy={118 + row * 48}
              r={10}
              fill={lit ? color : '#2A3244'}
              stroke={INK}
              strokeWidth={3}
            />
          );
        })}

        {/* Exposed Circuit Warning Panel (Target of Floating Bread Crumbs!) */}
        <g transform="translate(540, 148)">
          <rect x={-72} y={-50} width={144} height={100} rx={10} fill="#242C3E" stroke={alarmActive ? '#FF4436' : '#8A98B4'} strokeWidth={4.5} />
          <text x={0} y={-18} textAnchor="middle" fill={alarmActive ? '#FF584A' : '#8CF2FF'} fontFamily="monospace" fontWeight="bold" fontSize={16}>
            CIRCUITOS
          </text>
          <text x={0} y={14} textAnchor="middle" fill={alarmActive ? '#FFE44C' : '#64F2A8'} fontFamily="monospace" fontWeight="bold" fontSize={20}>
            {alarmActive ? '¡PELIGRO!' : 'OK · 100%'}
          </text>
        </g>
      </g>

      {/* Red NASA Cabin Strobe Alert Overlay when Bread Crumbs Float! */}
      {alarmActive && (
        <g>
          <rect x={-120} y={-100} width={960} height={1440} fill="#FF2222" opacity={0.14 * alarmPulse} />
          <g transform="translate(360, 142)" opacity={0.78 + 0.22 * alarmPulse}>
            <rect x={-190} y={-32} width={380} height={64} rx={14} fill="#B81822" stroke="#FFE458" strokeWidth={5} />
            <text x={0} y={10} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={28}>
              ⚠ ¡ALERTA DE MIGAS! ⚠
            </text>
          </g>
        </g>
      )}
    </g>
  );
};

/** Detailed Layered Corned-Beef Rye Sandwich tumbling in Zero-Gravity! */
export const SpaceSandwich: React.FC<{ x: number; y: number; scale?: number; rotate?: number }> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
    {/* Bottom rye bread slice */}
    <path d="M -46 10 Q 0 26 46 10 L 42 26 Q 0 38 -42 26 Z" fill="#C68642" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    {/* Corned beef & lettuce layers */}
    <path d="M -48 2 Q -22 14 0 4 Q 24 14 48 2 L 46 14 Q 0 24 -46 14 Z" fill="#C43E46" stroke={INK} strokeWidth={4} />
    <path d="M -46 -4 Q -24 6 0 -4 Q 24 6 46 -4" fill="none" stroke="#52C448" strokeWidth={9} strokeLinecap="round" />
    {/* Top rye bread dome */}
    <path d="M -48 -6 C -46 -32, 46 -32, 48 -6 Q 0 8 -48 -6 Z" fill="#D89852" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <ellipse cx={-12} cy={-16} rx={16} ry={5} fill="#F4C886" opacity={0.65} />
  </g>
);

/** Dozens of Zero-G Floating Bread Crumbs drifting toward the spacecraft circuits! */
export const FloatingCrumbs: React.FC<{ frame: number; startFrame: number; originX?: number; originY?: number }> = ({
  frame,
  startFrame,
  originX = 360,
  originY = 640,
}) => {
  const dt = frame - startFrame;
  if (dt < 0) return null;
  return (
    <g>
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.35;
        const speed = 1.6 + (i % 5) * 0.9;
        const px = originX + Math.cos(angle) * dt * speed + Math.sin(dt * 0.08 + i) * 18;
        const py = originY + Math.sin(angle) * dt * speed * 0.85 + dt * 0.9;
        const r = 4.5 + (i % 4) * 2.2;
        return (
          <g key={i} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${dt * (2 + (i % 4))})`}>
            <polygon
              points={`0,${-r} ${r * 0.9},${-r * 0.2} ${r * 0.5},${r} ${-r * 0.8},${r * 0.6} ${-r * 0.7},${-r * 0.5}`}
              fill={i % 2 === 0 ? '#E4A858' : '#C68238'}
              stroke={INK}
              strokeWidth={2.2}
            />
          </g>
        );
      })}
    </g>
  );
};
