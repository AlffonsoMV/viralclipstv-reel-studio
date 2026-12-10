import React from 'react';
import { loadFont } from '@remotion/google-fonts/Lora';
import { PALETTE } from '../../engine/palette';
import { Starburst } from './Effects';

const { fontFamily: serifFont } = loadFont('italic', {
  weights: ['700'],
  subsets: ['latin'],
});

const INK = PALETTE.ink;

/** Sculpted 3D crimson wax seal with raised metallic gold top-hat medallion & jagged fracture edge */
export const WaxSeal: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  split?: number;
}> = ({ x = 0, y = 0, scale = 1, split = 0 }) => {
  const half = (side: -1 | 1) => {
    const dx = side * split * 38;
    const dy = split * 12;
    const rot = side * split * 15;
    const clipId = `seal3d-clip-${side > 0 ? 'r' : 'l'}-${Math.round(x)}-${Math.round(y)}`;
    return (
      <g transform={`translate(${dx}, ${dy}) rotate(${rot})`}>
        <defs>
          <clipPath id={clipId}>
            {side < 0 ? (
              <polygon points="-70,-70 2,-70 -5,-24 4,14 -3,70 -70,70" />
            ) : (
              <polygon points="2,-70 70,-70 70,70 -3,70 4,14 -5,-24" />
            )}
          </clipPath>
          <radialGradient id="wax3DGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#F54844" />
            <stop offset="55%" stopColor={PALETTE.waxRed} />
            <stop offset="100%" stopColor="#7C1010" />
          </radialGradient>
          <linearGradient id="goldRelief" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF5B0" />
            <stop offset="52%" stopColor="#F0C842" />
            <stop offset="100%" stopColor="#A67412" />
          </linearGradient>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          {/* Cast shadow on envelope */}
          <polygon
            points="-20,-42 24,-42 48,-18 48,26 24,50 -20,50 -44,26 -44,-18"
            fill="#120A14"
            opacity={0.35}
          />
          {/* Outer faceted 3D wax octagon */}
          <polygon
            points="-22,-46 22,-46 46,-22 46,22 22,46 -22,46 -46,22 -46,-22"
            fill="url(#wax3DGrad)"
            stroke="#5A0D0D"
            strokeWidth={4}
            strokeLinejoin="round"
          />
          {/* Raised rim specular highlight */}
          <circle cx={0} cy={0} r={34} fill="#E02D2A" stroke="#FF7E78" strokeWidth={2.5} opacity={0.85} />
          <circle cx={0} cy={0} r={31} fill="url(#wax3DGrad)" stroke="#8E1414" strokeWidth={2.5} />

          {/* Embossed metallic 3D gold top-hat emblem */}
          <g transform="translate(0, 3)">
            <rect x={-13} y={-22} width={26} height={26} rx={2} fill="url(#goldRelief)" stroke="#8A5A0E" strokeWidth={2} />
            <rect x={-13} y={-2} width={26} height={5} fill="#BA261E" />
            <ellipse cx={0} cy={7} rx={22} ry={6} fill="url(#goldRelief)" stroke="#8A5A0E" strokeWidth={2} />
          </g>
        </g>
      </g>
    );
  };

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {half(-1)}
      {half(1)}
    </g>
  );
};

interface WaxEnvelopeProps {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  gleam?: number;
}

/** Luxury matte-black & brushed-gold-foil hand-held envelope */
export const WaxEnvelope: React.FC<WaxEnvelopeProps> = ({
  x,
  y,
  scale = 1,
  rotate = -8,
  gleam = 0,
}) => {
  const w = 114;
  const h = 74;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <defs>
        <linearGradient id="envBody3D" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#353248" />
          <stop offset="55%" stopColor={PALETTE.envelopeDark} />
          <stop offset="100%" stopColor="#171522" />
        </linearGradient>
        <linearGradient id="goldFoil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="45%" stopColor="#E6BD42" />
          <stop offset="100%" stopColor="#A67E1C" />
        </linearGradient>
      </defs>

      {/* Soft cast shadow */}
      <rect x={-w / 2 + 4} y={-h / 2 + 5} width={w} height={h} rx={4} fill="#140F1C" opacity={0.28} />

      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={4}
        fill="url(#envBody3D)"
        stroke={INK}
        strokeWidth={3.5}
      />
      <rect
        x={-w / 2 + 5}
        y={-h / 2 + 5}
        width={w - 10}
        height={h - 10}
        rx={2}
        fill="none"
        stroke="url(#goldFoil)"
        strokeWidth={2.2}
      />
      <line x1={-w / 2 + 5} y1={h / 2 - 5} x2={-12} y2={2} stroke="#4C4764" strokeWidth={1.8} />
      <line x1={w / 2 - 5} y1={h / 2 - 5} x2={12} y2={2} stroke="#4C4764" strokeWidth={1.8} />
      {/* Flap shadow + folded triangular flap */}
      <polygon
        points={`${-w / 2 + 4},${-h / 2 + 6} ${w / 2 - 4},${-h / 2 + 6} 0,14`}
        fill="#100D18"
        opacity={0.45}
      />
      <polygon
        points={`${-w / 2 + 3},${-h / 2 + 3} ${w / 2 - 3},${-h / 2 + 3} 0,10`}
        fill="#39354E"
        stroke="url(#goldFoil)"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <WaxSeal x={0} y={8} scale={0.34} />
      {gleam > 0.05 && (
        <Starburst x={0} y={8} size={56 * gleam} opacity={Math.min(1, gleam * 1.1)} />
      )}
    </g>
  );
};

interface AceptoCardProps {
  x: number;
  y: number;
  width?: number;
  height?: number;
  text?: string;
  rotate?: number;
  scale?: number;
  sparkle?: number;
}

/** Luxury embossed cotton-paper & double-gold-foil card reading "Acepto" */
export const AceptoCard: React.FC<AceptoCardProps> = ({
  x,
  y,
  width = 160,
  height = 98,
  text = 'Acepto',
  rotate = 0,
  scale = 1,
  sparkle = 0,
}) => {
  const inset1 = Math.max(4, width * 0.028);
  const inset2 = Math.max(8, width * 0.05);
  const cornerR = Math.max(3, width * 0.026);
  const fontSize = width * 0.24;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <defs>
        <linearGradient id="cardPaper3D" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDFA" />
          <stop offset="55%" stopColor="#F5EFE3" />
          <stop offset="100%" stopColor="#DDD5C5" />
        </linearGradient>
        <linearGradient id="cardGoldFoil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF2AE" />
          <stop offset="48%" stopColor="#E4BF40" />
          <stop offset="100%" stopColor="#B0841C" />
        </linearGradient>
      </defs>

      {/* Soft elevated card shadow */}
      <rect
        x={-width / 2 + 4}
        y={-height / 2 + 6}
        width={width}
        height={height}
        rx={4}
        fill="#16101E"
        opacity={0.28}
      />

      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx={4}
        fill="url(#cardPaper3D)"
        stroke="url(#cardGoldFoil)"
        strokeWidth={Math.max(2.2, width * 0.011)}
      />

      <rect
        x={-width / 2 + inset1}
        y={-height / 2 + inset1}
        width={width - inset1 * 2}
        height={height - inset1 * 2}
        fill="none"
        stroke="url(#cardGoldFoil)"
        strokeWidth={Math.max(1.6, width * 0.0085)}
      />
      <rect
        x={-width / 2 + inset2}
        y={-height / 2 + inset2}
        width={width - inset2 * 2}
        height={height - inset2 * 2}
        fill="none"
        stroke="url(#cardGoldFoil)"
        strokeWidth={Math.max(1.2, width * 0.006)}
      />

      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sy], i) => (
        <circle
          key={i}
          cx={sx * (width / 2 - inset1 * 1.1)}
          cy={sy * (height / 2 - inset1 * 1.1)}
          r={cornerR}
          fill="url(#cardGoldFoil)"
        />
      ))}

      {/* Subtle debossed shadow under calligraphy */}
      <text
        x={1}
        y={fontSize * 0.24 + 1.5}
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily={serifFont}
        fontWeight={700}
        fontStyle="italic"
        fontSize={fontSize}
        opacity={0.7}
      >
        {text}
      </text>
      <text
        x={0}
        y={fontSize * 0.24}
        textAnchor="middle"
        fill={INK}
        fontFamily={serifFont}
        fontWeight={700}
        fontStyle="italic"
        fontSize={fontSize}
      >
        {text}
      </text>

      <path
        d={`M ${-width * 0.28} ${fontSize * 0.48} Q 0 ${fontSize * 0.62} ${width * 0.26} ${fontSize * 0.46}`}
        fill="none"
        stroke={INK}
        strokeWidth={Math.max(2, width * 0.011)}
        strokeLinecap="round"
      />

      {sparkle > 0.05 && (
        <Starburst
          x={width * 0.31}
          y={-height * 0.36}
          size={width * 0.16 * sparkle}
          opacity={sparkle}
        />
      )}
    </g>
  );
};
