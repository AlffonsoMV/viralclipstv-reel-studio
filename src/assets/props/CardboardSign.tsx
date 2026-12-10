import React from 'react';
import { loadFont } from '@remotion/google-fonts/Montserrat';
import { PALETTE } from '../../engine/palette';

const { fontFamily } = loadFont('normal', {
  weights: ['700', '800'],
  subsets: ['latin', 'latin-ext'],
});

interface CardboardSignProps {
  x: number;
  y: number;
  lines: string[];
  width?: number;
  height?: number;
  fontSize?: number;
  accentLineIndex?: number;
  rotate?: number;
  scale?: number;
  /** Show Oscar's thumbs/hands gripping the left & right edges of the cardboard! */
  showGripHands?: boolean;
}

const INK = PALETTE.ink;

/** Hand-held 3D corrugated cardboard sign with visible fluted thickness & gripping fingers */
export const CardboardSign: React.FC<CardboardSignProps> = ({
  x,
  y,
  lines,
  width = 210,
  height = 112,
  fontSize = 30,
  accentLineIndex = -1,
  rotate = 0,
  scale = 1,
  showGripHands = true,
}) => {
  const lineH = fontSize * 1.18;
  const startY = -((lines.length - 1) * lineH) / 2 + fontSize * 0.35;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <defs>
        <linearGradient id="cb3DGrad" x1="0" y1="0" x2="0.15" y2="1">
          <stop offset="0%" stopColor="#E0B178" />
          <stop offset="55%" stopColor="#CC995E" />
          <stop offset="100%" stopColor="#B07D44" />
        </linearGradient>
      </defs>

      {/* Soft cast shadow behind sign */}
      <rect x={-width / 2 + 5} y={-height / 2 + 8} width={width} height={height} rx={4} fill="#1E1410" opacity={0.25} />

      {/* 3D corrugated edge thickness along bottom & right */}
      <rect
        x={-width / 2 + 4}
        y={-height / 2 + 5}
        width={width}
        height={height}
        rx={4}
        fill="#8A5E2E"
        stroke={INK}
        strokeWidth={3.5}
      />

      {/* Main corrugated face */}
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx={4}
        fill="url(#cb3DGrad)"
        stroke={INK}
        strokeWidth={4}
      />

      {/* Top warm edge catchlight */}
      <line
        x1={-width / 2 + 5}
        y1={-height / 2 + 4}
        x2={width / 2 - 5}
        y2={-height / 2 + 4}
        stroke="#F5D3A6"
        strokeWidth={2.5}
        opacity={0.55}
      />

      {/* Subtle corrugated flute lines */}
      {Array.from({ length: Math.floor(width / 22) }).map((_, i) => {
        const lx = -width / 2 + 14 + i * 22;
        return (
          <line
            key={i}
            x1={lx}
            y1={-height / 2 + 5}
            x2={lx}
            y2={height / 2 - 5}
            stroke="#8A5D2C"
            strokeWidth={1.3}
            opacity={0.2}
          />
        );
      })}

      {/* Bold hand-lettered marker text */}
      {lines.map((line, i) => (
        <text
          key={i}
          x={0}
          y={startY + i * lineH}
          textAnchor="middle"
          fill={i === accentLineIndex ? '#C42624' : INK}
          fontFamily={fontFamily}
          fontWeight={800}
          fontSize={fontSize}
          letterSpacing="-0.01em"
        >
          {line}
        </text>
      ))}

      {/* Oscar's gripping cartoon thumbs wrapping around left & right edges */}
      {showGripHands && (
        <g>
          <ellipse cx={-width / 2 + 4} cy={8} rx={12} ry={16} fill={INK} />
          <ellipse cx={-width / 2 + 2} cy={4} rx={4} ry={6} fill="#544C62" opacity={0.45} />
          <ellipse cx={width / 2 - 4} cy={8} rx={12} ry={16} fill={INK} />
          <ellipse cx={width / 2 - 6} cy={4} rx={4} ry={6} fill="#544C62" opacity={0.45} />
        </g>
      )}
    </g>
  );
};
