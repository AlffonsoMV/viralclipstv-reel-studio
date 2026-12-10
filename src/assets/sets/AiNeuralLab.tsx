import React from 'react';
import { PALETTE } from '../../engine/palette';

const INK = PALETTE.ink;

/**
 * Ultra-Detailed Futuristic Deep-Tech AI Lab Backdrop (Google & Recursive Self-Improvement / RSI)
 * Features obsidian cyber-architecture, glowing animated RSI Feedback Loop (IA v1 -> v2 -> v3 -> ∞),
 * exponential intelligence hockey-stick curve & Google-spectrum cyan/blue/gold/coral energy rings!
 */
export const AiNeuralLabBackdrop: React.FC<{
  frame: number;
  /** 0..1 progress of RSI capability explosion */
  rsiLevel: number;
  /** Show glowing exponential intelligence graph */
  showGraph?: boolean;
}> = ({ frame, rsiLevel, showGraph = true }) => {
  const rot = frame * (1.2 + rsiLevel * 3.8);
  const pulse = 0.75 + 0.25 * Math.sin(frame * 0.14);
  const gColors = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];

  return (
    <g>
      <defs>
        <linearGradient id="ai-bg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#080B18" />
          <stop offset="55%" stopColor="#101832" />
          <stop offset="100%" stopColor="#090D1C" />
        </linearGradient>
        <radialGradient id="ai-core-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#66F2FF" stopOpacity={0.62 * pulse} />
          <stop offset="45%" stopColor="#4285F4" stopOpacity={0.28 * pulse} />
          <stop offset="100%" stopColor="#4285F4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ai-floor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#16203E" />
          <stop offset="100%" stopColor="#090D1A" />
        </linearGradient>
      </defs>

      {/* Deep Obsidian Cyber-Lab Wall */}
      <rect x={-120} y={-100} width={960} height={1040} fill="url(#ai-bg)" />

      {/* Subtle Perspective Cyber Grid */}
      {[-40, 80, 200, 320, 440, 560, 680, 800].map((gx) => (
        <line key={gx} x1={gx} y1={-80} x2={gx} y2={920} stroke="#32589C" strokeWidth={1.5} opacity={0.18} />
      ))}
      {[120, 240, 360, 480, 600, 720, 840].map((gy) => (
        <line key={gy} x1={-100} y1={gy} x2={820} y2={gy} stroke="#32589C" strokeWidth={1.5} opacity={0.18} />
      ))}

      {/* Left & Right Glowing TPU / AI Server Racks */}
      {[-18, 638].map((rx, idx) => (
        <g key={idx} transform={`translate(${rx}, 220)`}>
          <rect x={0} y={0} width={100} height={680} rx={10} fill="#141C34" stroke="#2E4474" strokeWidth={4} />
          {Array.from({ length: 14 }).map((_, si) => {
            const lit = ((frame >> 2) + si + idx * 3) % 4 !== 0;
            const col = gColors[(si + idx) % 4];
            return (
              <g key={si} transform={`translate(14, ${24 + si * 44})`}>
                <rect x={0} y={0} width={72} height={22} rx={4} fill="#0B1020" />
                <circle cx={14} cy={11} r={4.5} fill={lit ? col : '#263250'} />
                <rect x={28} y={8} width={34} height={6} rx={3} fill={lit ? '#5AE8FF' : '#263250'} opacity={0.75} />
              </g>
            );
          })}
        </g>
      ))}

      {/* GIANT HOLOGRAPHIC RSI (RECURSIVE SELF-IMPROVEMENT) LOOP CORE! */}
      <g transform="translate(360, 390)">
        <circle cx={0} cy={0} r={245} fill="url(#ai-core-glow)" />

        {/* Outer Rotating Orbital Ring with 4 Google-Spectrum Nodes */}
        <g transform={`rotate(${rot})`}>
          <circle cx={0} cy={0} r={168} fill="none" stroke="#4285F4" strokeWidth={6} strokeDasharray="48 22" opacity={0.8} />
          {gColors.map((col, i) => {
            const a = (i / 4) * Math.PI * 2;
            return (
              <g key={i} transform={`translate(${Math.cos(a) * 168}, ${Math.sin(a) * 168})`}>
                <circle cx={0} cy={0} r={16} fill={col} stroke="#FFFFFF" strokeWidth={3.5} />
              </g>
            );
          })}
        </g>

        {/* Counter-Rotating Inner Neural Ring */}
        <g transform={`rotate(${-rot * 1.4})`}>
          <circle cx={0} cy={0} r={116} fill="none" stroke="#66F2FF" strokeWidth={4.5} strokeDasharray="24 16" opacity={0.85} />
        </g>

        {/* Central RSI Core Badge */}
        <circle cx={0} cy={0} r={82} fill="#0D1630" stroke="#66F2FF" strokeWidth={5.5} />
        <text x={0} y={-8} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={44}>
          RSI
        </text>
        <text x={0} y={24} textAnchor="middle" fill="#66F2FF" fontFamily="monospace" fontWeight="bold" fontSize={17}>
          IA v{Math.max(1, Math.round(1 + rsiLevel * 98))} → ∞
        </text>
      </g>

      {/* Exponential Intelligence Explosion Mini-HUD */}
      {showGraph && (
        <g transform="translate(360, 146)">
          <rect x={-215} y={-38} width={430} height={76} rx={16} fill="#0E152B" fillOpacity={0.92} stroke="#52D8FF" strokeWidth={4} />
          <text x={-188} y={-6} fill="#98C8FF" fontFamily="system-ui, sans-serif" fontWeight="800" fontSize={17}>
            AUTO-MEJORA RECURSIVA
          </text>
          <text x={-188} y={22} fill="#66F2C2" fontFamily="monospace" fontWeight="900" fontSize={22}>
            CAPACIDAD: {Math.round(100 * Math.pow(10, rsiLevel * 2)).toLocaleString('es-ES')}%
          </text>
          {/* Mini Exponential Sparkline */}
          <path
            d={`M 95 22 Q 145 20 ${192} ${22 - 44 * rsiLevel}`}
            fill="none"
            stroke="#FBBC05"
            strokeWidth={5}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Reflective Cyber-Lab Floor */}
      <rect x={-120} y={910} width={960} height={430} fill="url(#ai-floor)" stroke="#2A4474" strokeWidth={5} />
      <ellipse cx={360} cy={980} rx={280} ry={46} fill="#4285F4" opacity={0.22 * pulse} />
    </g>
  );
};
