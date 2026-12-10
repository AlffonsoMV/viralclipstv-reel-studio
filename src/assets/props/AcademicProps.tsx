import React from 'react';
import { PALETTE } from '../../engine/palette';

const INK = PALETTE.ink;

/** Floating glowing chalk physics equation bubble for the "impossible question" beat */
export const FormulaQuestionBubble: React.FC<{
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  frame?: number;
}> = ({ x, y, scale = 1, opacity = 1, frame = 0 }) => {
  const floatY = Math.sin(frame * 0.14) * 5;
  return (
    <g transform={`translate(${x}, ${y + floatY}) scale(${scale})`} opacity={opacity}>
      {/* Drop shadow */}
      <rect x={-166} y={-56} width={340} height={116} rx={28} fill="#0E0818" opacity={0.28} />
      {/* Speech bubble body */}
      <rect x={-170} y={-62} width={340} height={116} rx={28} fill="#FFFDF6" stroke={INK} strokeWidth={7} />
      {/* Pointer tail */}
      <path d="M -20 52 L 0 82 L 24 52 Z" fill="#FFFDF6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={-18} y={44} width={40} height={14} fill="#FFFDF6" />
      {/* Scary physics integral */}
      <text
        x={0}
        y={-8}
        textAnchor="middle"
        fill="#241C34"
        fontFamily="Georgia, serif"
        fontWeight="bold"
        fontSize={31}
      >
        ∮ ∇²ψ · dΩ = ???
      </text>
      <text
        x={0}
        y={32}
        textAnchor="middle"
        fill="#B82C38"
        fontFamily="system-ui, sans-serif"
        fontWeight="900"
        fontSize={22}
      >
        ¡TENSOR CUÁNTICO!
      </text>
    </g>
  );
};

/** Small white chalk stick held in hand */
export const ChalkStick: React.FC<{ rotate?: number }> = ({ rotate = -35 }) => (
  <g transform={`rotate(${rotate})`}>
    <rect x={-5} y={-24} width={10} height={34} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
    <line x1={-2} y1={-16} x2={-2} y2={2} stroke="#DCE4EC" strokeWidth={2} />
  </g>
);

/** Golden confetti / applause stars burst for comedic punchline! */
export const ApplauseBurst: React.FC<{
  frame: number;
  startFrame: number;
  cx?: number;
  cy?: number;
}> = ({ frame, startFrame, cx = 360, cy = 420 }) => {
  const dt = frame - startFrame;
  if (dt < 0 || dt > 120) return null;
  const p = dt / 90;
  const colors = ['#FFD44A', '#FF6B5A', '#56D8C4', '#FFF4C2', '#A87BFF'];
  return (
    <g opacity={Math.max(0, 1 - Math.max(0, (dt - 70) / 50))}>
      {Array.from({ length: 18 }).map((_, i) => {
        const angle = (i / 18) * Math.PI * 2 + 0.2;
        const speed = 120 + (i % 4) * 65;
        const px = cx + Math.cos(angle) * speed * Math.min(1.2, p * 1.4);
        const py = cy + Math.sin(angle) * speed * 0.75 * Math.min(1.2, p * 1.4) + p * p * 140;
        const rot = dt * (4 + (i % 3) * 3) * (i % 2 === 0 ? 1 : -1);
        const col = colors[i % colors.length];
        return (
          <g key={i} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${rot})`}>
            <polygon
              points="0,-11 3,-3 11,0 3,3 0,11 -3,3 -11,0 -3,-3"
              fill={col}
              stroke={INK}
              strokeWidth={2}
            />
          </g>
        );
      })}
    </g>
  );
};
