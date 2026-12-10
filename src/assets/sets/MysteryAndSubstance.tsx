import React from 'react';
import { PALETTE } from '../../engine/palette';

const INK = PALETTE.ink;

/**
 * 1. Eerie Cosmic Observatory & Neon Vertical AI Exponential Curve (Riemann -> The Unknown)
 */
export const ExponentialTimelineBackdrop: React.FC<{
  frame: number;
  /** 0..1 progress along the exponential curve into the unknown */
  curveProgress: number;
  /** Show glowing ??? unknown future monolith */
  showUnknown?: boolean;
}> = ({ frame, curveProgress, showUnknown = false }) => {
  const pulse = 0.78 + 0.22 * Math.sin(frame * 0.1);
  const p = Math.max(0, Math.min(1, curveProgress));

  return (
    <g>
      <defs>
        <linearGradient id="exp-bg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#05040D" />
          <stop offset="48%" stopColor="#120E28" />
          <stop offset="100%" stopColor="#090716" />
        </linearGradient>
        <radialGradient id="exp-portal" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#B88CFF" stopOpacity={0.62 * pulse} />
          <stop offset="45%" stopColor="#5846D6" stopOpacity={0.28 * pulse} />
          <stop offset="100%" stopColor="#120E28" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="exp-curve-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#46C8FF" />
          <stop offset="55%" stopColor="#A66CFF" />
          <stop offset="100%" stopColor="#FFE27A" />
        </linearGradient>
      </defs>

      {/* Deep Cosmic Obsidian-Violet Void */}
      <rect x={-120} y={-100} width={960} height={1440} fill="url(#exp-bg)" />

      {/* Subtle Mysterious Starfield */}
      {[
        [95, 160, 2.2], [180, 120, 2.8], [290, 195, 2.0], [440, 130, 3.0],
        [560, 185, 2.4], [645, 250, 2.2], [130, 340, 2.5], [610, 390, 2.6],
        [240, 420, 2.0], [490, 310, 2.4], [80, 520, 2.2], [650, 560, 2.5],
      ].map(([sx, sy, sr], idx) => (
        <circle
          key={idx}
          cx={sx}
          cy={sy}
          r={sr}
          fill="#E8E4FF"
          opacity={0.3 + 0.65 * Math.sin(frame * 0.08 + idx * 1.7)}
        />
      ))}

      {/* Mysterious Glowing Horizon Portal of the Unknown */}
      <circle cx={535} cy={220} r={240} fill="url(#exp-portal)" />

      {/* Floating Golden Riemann Zeta Formula in the Mist */}
      <g transform={`translate(225, ${215 + Math.sin(frame * 0.06) * 6})`} opacity={0.86}>
        <rect x={-152} y={-44} width={304} height={88} rx={16} fill="#120E26" fillOpacity={0.86} stroke="#A67CFF" strokeWidth={3.5} />
        <text x={0} y={-6} textAnchor="middle" fill="#FFE27A" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="bold" fontSize={32}>
          ζ(s) = Σ 1/nˢ = 0
        </text>
        <text x={0} y={26} textAnchor="middle" fill="#B8A8E8" fontFamily="monospace" fontWeight="bold" fontSize={16}>
          HIPÓTESIS DE RIEMANN
        </text>
      </g>

      {/* Luminous Vertical Exponential Curve Graph */}
      <g transform="translate(80, 180)">
        {/* Subtle axes */}
        <line x1={20} y1={480} x2={560} y2={480} stroke="#4C4678" strokeWidth={3} opacity={0.55} />
        <line x1={20} y1={480} x2={20} y2={60} stroke="#4C4678" strokeWidth={3} opacity={0.55} />

        {/* Linear Human Expectation Dashed Line */}
        <line x1={24} y1={474} x2={540} y2={350} stroke="#7A86A8" strokeWidth={3.5} strokeDasharray="10 10" opacity={0.5} />
        <text x={450} y={392} fill="#8E9AB8" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize={17}>
          Intuición humana
        </text>

        {/* Vertical AI Exponential Curve */}
        <path
          d="M 24 474 C 190 470, 345 450, 415 320 C 460 235, 485 140, 498 38"
          fill="none"
          stroke="url(#exp-curve-grad)"
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray="720"
          strokeDashoffset={720 * (1 - p)}
        />

        {/* Milestone Nodes */}
        {/* 2024: Mates */}
        <g transform="translate(215, 456)" opacity={p > 0.2 ? 1 : 0.25}>
          <circle cx={0} cy={0} r={10} fill="#46C8FF" stroke="#FFFFFF" strokeWidth={3} />
          <text x={0} y={32} textAnchor="middle" fill="#A8DCFF" fontFamily="system-ui, sans-serif" fontWeight="800" fontSize={17}>
            2025: Mates
          </text>
        </g>

        {/* 2026: Riemann */}
        <g transform="translate(415, 320)" opacity={p > 0.55 ? 1 : 0.15}>
          <circle cx={0} cy={0} r={12} fill="#B87CFF" stroke="#FFFFFF" strokeWidth={3.5} />
          <text x={-22} y={-20} textAnchor="end" fill="#E4C8FF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={19}>
            HOY: Riemann
          </text>
        </g>

        {/* 2029+: ??? Unknown Future */}
        {showUnknown && (
          <g transform={`translate(498, ${48 + Math.sin(frame * 0.1) * 4})`}>
            <circle cx={0} cy={0} r={34} fill="#FFE27A" opacity={0.25 * pulse} />
            <circle cx={0} cy={0} r={22} fill="#1A1234" stroke="#FFE27A" strokeWidth={4.5} />
            <text x={0} y={9} textAnchor="middle" fill="#FFE27A" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={26}>
              ?
            </text>
            <text x={-18} y={-34} textAnchor="middle" fill="#FFE27A" fontFamily="monospace" fontWeight="900" fontSize={19}>
              2029: ¿???
            </text>
          </g>
        )}
      </g>

      {/* Reflective Dark Obsidian Floor */}
      <rect x={-120} y={920} width={960} height={420} fill="#0A0818" stroke="#2D2654" strokeWidth={5} />
      <ellipse cx={360} cy={980} rx={270} ry={42} fill="#7A5CFF" opacity={0.2 * pulse} />
    </g>
  );
};

/**
 * 2. Crisp 1943 Military Engineering Blueprint Backdrop (Abraham Wald & Survivorship Bias!)
 * Features top-down WWII Bomber, animated red bullet holes on wings/tail, and glowing green
 * armor shields snapping onto the untouched ENGINES & COCKPIT!
 */
export const WarplaneBlueprintBackdrop: React.FC<{
  frame: number;
  /** 0..1 bullet hole reveal progress */
  bulletProgress: number;
  /** Show emerald-green armor shields on untouched Engines & Cockpit */
  showArmorFix: boolean;
}> = ({ frame, bulletProgress, showArmorFix }) => {
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.16);
  const bulletHoles: [number, number][] = [
    [-165, -24], [-132, -8], [-115, 16], [-182, 4], [-90, -18],
    [165, -18], [142, 8], [118, -14], [186, 12], [95, 18],
    [-18, 126], [14, 148], [-8, 168], [26, 182], [-34, 186],
    [42, 178], [-44, 176], [8, 96], [-14, 72],
  ];
  const visibleBullets = Math.floor(bulletHoles.length * Math.max(0, Math.min(1, bulletProgress)));

  return (
    <g>
      <defs>
        <linearGradient id="bp-bg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0E2444" />
          <stop offset="100%" stopColor="#091830" />
        </linearGradient>
      </defs>

      {/* Classic Engineering Blueprint Paper */}
      <rect x={-120} y={-100} width={960} height={1440} fill="url(#bp-bg)" />

      {/* Crisp Blueprint Coordinate Grid */}
      {Array.from({ length: 16 }).map((_, i) => (
        <line key={`v${i}`} x1={-60 + i * 60} y1={-100} x2={-60 + i * 60} y2={1340} stroke="#4C8CE0" strokeWidth={1.5} opacity={0.16} />
      ))}
      {Array.from({ length: 24 }).map((_, i) => (
        <line key={`h${i}`} x1={-120} y1={-60 + i * 60} x2={840} y2={-60 + i * 60} stroke="#4C8CE0" strokeWidth={1.5} opacity={0.16} />
      ))}

      {/* Top Tactical Blueprint Header */}
      <g transform="translate(360, 172)">
        <rect x={-236} y={-40} width={472} height={80} rx={14} fill="#08162C" fillOpacity={0.9} stroke={showArmorFix ? '#52F29A' : '#FF5A4E'} strokeWidth={4.5} />
        <text x={0} y={-4} textAnchor="middle" fill="#A6D0FF" fontFamily="monospace" fontWeight="bold" fontSize={18}>
          INFORME DE COMBATE · 1943
        </text>
        <text x={0} y={26} textAnchor="middle" fill={showArmorFix ? '#52F29A' : '#FF6B5A'} fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={22}>
          {showArmorFix ? '✓ BLINDAR MOTORES Y CABINA' : '● IMPACTOS EN AVIONES QUE VOLVIERON'}
        </text>
      </g>

      {/* Detailed Top-Down WWII Bomber Blueprint Diagram (Centerpiece!) */}
      <g transform="translate(360, 472) scale(1.06)">
        {/* Main Wings */}
        <path
          d="M -228 -18 L -32 -52 L 32 -52 L 228 -18 L 222 24 L 32 42 L -32 42 L -222 24 Z"
          fill="#1B4278"
          stroke="#B8DEFF"
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* Tail Stabilizers */}
        <path
          d="M -78 168 L -14 148 L 14 148 L 78 168 L 72 196 L -72 196 Z"
          fill="#1B4278"
          stroke="#B8DEFF"
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        {/* Fuselage Body */}
        <path
          d="M 0 -178 C 28 -178, 34 -112, 32 40 L 18 196 L -18 196 L -32 40 C -34 -112, -28 -178, 0 -178 Z"
          fill="#24528E"
          stroke="#DCEFFF"
          strokeWidth={5.5}
          strokeLinejoin="round"
        />
        {/* Cockpit Canopy */}
        <ellipse cx={0} cy={-108} rx={18} ry={34} fill="#5EC2FF" fillOpacity={0.45} stroke="#DCEFFF" strokeWidth={3.5} />

        {/* Twin Wing Engines */}
        {[-76, 76].map((ex) => (
          <g key={ex} transform={`translate(${ex}, -42)`}>
            <rect x={-16} y={-28} width={32} height={64} rx={12} fill="#183868" stroke="#DCEFFF" strokeWidth={4} />
            <line x1={-28} y1={-32} x2={28} y2={-32} stroke="#FFE478" strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}

        {/* Red Bullet Hole Dots (Wings & Tail — Surviving Areas!) */}
        {bulletHoles.slice(0, visibleBullets).map(([bx, by], i) => (
          <circle
            key={i}
            cx={bx}
            cy={by}
            r={7.5}
            fill="#FF4238"
            stroke="#FFF0EE"
            strokeWidth={2}
            opacity={showArmorFix ? 0.35 : 0.95}
          />
        ))}

        {/* Emerald-Green Armor Shields over Untouched Engines & Cockpit! */}
        {showArmorFix && (
          <g opacity={0.85 * pulse}>
            <ellipse cx={0} cy={-108} rx={36} ry={52} fill="#34E888" fillOpacity={0.28} stroke="#52FF9E" strokeWidth={5} />
            <ellipse cx={-76} cy={-42} rx={32} ry={46} fill="#34E888" fillOpacity={0.28} stroke="#52FF9E" strokeWidth={5} />
            <ellipse cx={76} cy={-42} rx={32} ry={46} fill="#34E888" fillOpacity={0.28} stroke="#52FF9E" strokeWidth={5} />
          </g>
        )}
      </g>

      {/* Dark Tactical Floor Strip */}
      <rect x={-120} y={910} width={960} height={430} fill="#081428" stroke="#285898" strokeWidth={5} />
    </g>
  );
};
