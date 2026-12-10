import React from 'react';

interface StarburstProps {
  x: number;
  y: number;
  size?: number;
  rotate?: number;
  opacity?: number;
  color?: string;
}

/** Sharp 4-point golden comic starburst (used on "¡Acepto!" & envelope gleam) */
export const Starburst: React.FC<StarburstProps> = ({
  x,
  y,
  size = 64,
  rotate = 0,
  opacity = 1,
  color = '#FFF8DC',
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotate})`} opacity={opacity}>
    {/* Soft warm glow */}
    <circle cx={0} cy={0} r={size * 0.28} fill="#FFE07A" opacity={0.45} />
    {/* Razor-sharp outer gold star */}
    <path
      d={`M 0 ${-size} Q ${size * 0.04} ${-size * 0.04} ${size * 0.92} 0 Q ${size * 0.04} ${size * 0.04} 0 ${size} Q ${-size * 0.04} ${size * 0.04} ${-size * 0.92} 0 Q ${-size * 0.04} ${-size * 0.04} 0 ${-size} Z`}
      fill="#F5C842"
      stroke="#E6A82E"
      strokeWidth={1.8}
    />
    {/* Crisp bright white needle core */}
    <path
      d={`M 0 ${-size * 0.84} Q ${size * 0.028} ${-size * 0.028} ${size * 0.78} 0 Q ${size * 0.028} ${size * 0.028} 0 ${size * 0.84} Q ${-size * 0.028} ${size * 0.028} ${-size * 0.78} 0 Q ${-size * 0.028} ${-size * 0.028} 0 ${-size * 0.84} Z`}
      fill={color}
    />
    {/* Tiny companion glints */}
    <path
      d={`M ${size * 0.36} ${-size * 0.56} L ${size * 0.4} ${-size * 0.46} L ${size * 0.5} ${-size * 0.42} L ${size * 0.4} ${-size * 0.38} L ${size * 0.36} ${-size * 0.28} L ${size * 0.32} ${-size * 0.38} L ${size * 0.22} ${-size * 0.42} L ${size * 0.32} ${-size * 0.46} Z`}
      fill="#FFF5C8"
      opacity={0.9}
    />
  </g>
);

interface ShoutWavesProps {
  x: number;
  y: number;
  frame: number;
  scale?: number;
}

/** Expanding concentric white sound-wave arcs radiating from a shouting character */
export const ShoutWaves: React.FC<ShoutWavesProps> = ({
  x,
  y,
  frame,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {[0, 1, 2].map((ring) => {
      const t = ((frame + ring * 9) % 27) / 27;
      const r = 75 + t * 145;
      const op = (1 - t) * 0.85;
      return (
        <g key={ring} opacity={op} fill="none" stroke="#FFFFFF" strokeWidth={5 - t * 2} strokeLinecap="round">
          {/* Left arc */}
          <path d={`M ${-r * 0.75} ${-r * 0.65} A ${r} ${r} 0 0 0 ${-r * 0.75} ${r * 0.65}`} />
          {/* Right arc */}
          <path d={`M ${r * 0.75} ${-r * 0.65} A ${r} ${r} 0 0 1 ${r * 0.75} ${r * 0.65}`} />
        </g>
      );
    })}
  </g>
);

interface DustPuffProps {
  x: number;
  y: number;
  /** 0..1 animation progress */
  progress: number;
  scale?: number;
}

/** Tactile comic impact dust puff (briefcase slam, crate drop, landing!) */
export const DustPuff: React.FC<DustPuffProps> = ({ x, y, progress, scale = 1 }) => {
  if (progress <= 0 || progress >= 1) return null;
  const op = (1 - progress) * 0.78;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={op}>
      {[-1, 1].map((side) => {
        const dx = side * (28 + progress * 92);
        const dy = -progress * 26;
        const r = 14 + progress * 18;
        return (
          <g key={side} transform={`translate(${dx}, ${dy})`}>
            <circle cx={0} cy={0} r={r} fill="#F5EDE0" />
            <circle cx={side * 12} cy={4} r={r * 0.72} fill="#EAE0D0" />
            <circle cx={-side * 8} cy={-6} r={r * 0.6} fill="#FFF8EE" />
          </g>
        );
      })}
    </g>
  );
};

