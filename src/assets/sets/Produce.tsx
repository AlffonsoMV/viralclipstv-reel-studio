import React from 'react';
import { PALETTE } from '../../engine/palette';

export type ProduceKind =
  | 'lemons'
  | 'bananas'
  | 'pears'
  | 'grapes'
  | 'oranges'
  | 'apples'
  | 'cabbages'
  | 'lemonLime'
  | 'onions'
  | 'carrots'
  | 'tomatoes'
  | 'fish';

interface CrateProps {
  x: number;
  /** Bottom Y coordinate (resting on shelf/counter) */
  y: number;
  width?: number;
  height?: number;
  produce: ProduceKind;
  idPrefix?: string;
}

const INK = PALETTE.ink;

/** Shared reusable 3D spherical produce radial gradients (gives every fruit real 3D volume!) */
export const ProduceDefs: React.FC = () => (
  <defs>
    <radialGradient id="p3d-orange" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#FFD27A" />
      <stop offset="38%" stopColor="#FA9A2B" />
      <stop offset="82%" stopColor="#DA6E14" />
      <stop offset="100%" stopColor="#A64A08" />
    </radialGradient>
    <radialGradient id="p3d-lemon" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#FFF7B0" />
      <stop offset="45%" stopColor="#F7DC46" />
      <stop offset="86%" stopColor="#D4AC1C" />
      <stop offset="100%" stopColor="#9E7B0C" />
    </radialGradient>
    <radialGradient id="p3d-pear" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#EAF99E" />
      <stop offset="45%" stopColor="#BCD94E" />
      <stop offset="85%" stopColor="#8CA82B" />
      <stop offset="100%" stopColor="#647B18" />
    </radialGradient>
    <radialGradient id="p3d-grape" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#DFB0FF" />
      <stop offset="42%" stopColor="#9A56C8" />
      <stop offset="84%" stopColor="#6A2E96" />
      <stop offset="100%" stopColor="#461868" />
    </radialGradient>
    <radialGradient id="p3d-appleRed" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#FF8A80" />
      <stop offset="40%" stopColor="#E63B32" />
      <stop offset="84%" stopColor="#A81D18" />
      <stop offset="100%" stopColor="#720E0B" />
    </radialGradient>
    <radialGradient id="p3d-appleGreen" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stopColor="#C8F58E" />
      <stop offset="42%" stopColor="#7BC448" />
      <stop offset="85%" stopColor="#4A8E24" />
      <stop offset="100%" stopColor="#2F6212" />
    </radialGradient>
    <radialGradient id="p3d-tomato" cx="30%" cy="26%" r="72%">
      <stop offset="0%" stopColor="#FF968C" />
      <stop offset="38%" stopColor="#EE3A30" />
      <stop offset="85%" stopColor="#AD1C16" />
      <stop offset="100%" stopColor="#780D0A" />
    </radialGradient>
    <radialGradient id="p3d-cabbage" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#B8EC8A" />
      <stop offset="50%" stopColor="#72BA48" />
      <stop offset="100%" stopColor="#3E7C22" />
    </radialGradient>
    <radialGradient id="p3d-onion" cx="34%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#F5CFA2" />
      <stop offset="52%" stopColor="#D49E66" />
      <stop offset="100%" stopColor="#966332" />
    </radialGradient>
    <linearGradient id="p3d-banana" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#FFF29A" />
      <stop offset="55%" stopColor="#F9DA46" />
      <stop offset="100%" stopColor="#C99B18" />
    </linearGradient>
    <linearGradient id="p3d-carrot" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#FFAA52" />
      <stop offset="55%" stopColor="#EE7420" />
      <stop offset="100%" stopColor="#A8430A" />
    </linearGradient>
    <linearGradient id="p3d-fish" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#E6F2FF" />
      <stop offset="50%" stopColor="#A6BDD6" />
      <stop offset="100%" stopColor="#6A84A2" />
    </linearGradient>
  </defs>
);

const ProduceArt: React.FC<{ kind: ProduceKind; w: number }> = ({ kind, w }) => {
  const cx = w / 2;
  switch (kind) {
    case 'lemons':
      return (
        <g>
          <ellipse cx={w * 0.24} cy={-6} rx={22} ry={18} fill="url(#p3d-lemon)" stroke={INK} strokeWidth={3} />
          <ellipse cx={w * 0.52} cy={-8} rx={24} ry={19} fill="url(#p3d-lemon)" stroke={INK} strokeWidth={3} />
          <ellipse cx={w * 0.78} cy={-5} rx={21} ry={17} fill="url(#p3d-lemon)" stroke={INK} strokeWidth={3} />
          <ellipse cx={w * 0.31} cy={-16} rx={25} ry={21} fill="url(#p3d-lemon)" stroke={INK} strokeWidth={3.4} />
          <ellipse cx={w * 0.24} cy={-24} rx={8} ry={4.5} fill="#FFFFFF" opacity={0.55} />
          <ellipse cx={w * 0.7} cy={-14} rx={24} ry={20} fill="url(#p3d-lemon)" stroke={INK} strokeWidth={3.4} />
          <ellipse cx={w * 0.63} cy={-22} rx={7.5} ry={4} fill="#FFFFFF" opacity={0.5} />
          <ellipse cx={w * 0.14} cy={-4} rx={16} ry={14} fill="url(#p3d-lemon)" stroke={INK} strokeWidth={3} />
          <ellipse cx={w * 0.88} cy={-3} rx={15} ry={13} fill="url(#p3d-lemon)" stroke={INK} strokeWidth={3} />
        </g>
      );

    case 'bananas':
      return (
        <g>
          {[
            { dx: -44, dy: -8, rot: -12, s: 1.0 },
            { dx: -14, dy: -16, rot: 4, s: 1.08 },
            { dx: 18, dy: -14, rot: -6, s: 1.06 },
            { dx: 46, dy: -7, rot: 12, s: 1.0 },
          ].map((b, i) => (
            <g key={i} transform={`translate(${cx + b.dx}, ${b.dy}) rotate(${b.rot}) scale(${b.s})`}>
              <path d="M -28 -18 C -16 4, 16 4, 28 -16 C 24 2, 12 10, 0 11 C -12 10, -24 2, -28 -18 Z" fill="url(#p3d-banana)" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
              <path d="M -26 -9 C -14 14, 14 14, 26 -7 C 22 10, 12 19, 0 20 C -12 19, -22 10, -26 -9 Z" fill="url(#p3d-banana)" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
              <path d="M -22 0 C -12 20, 12 20, 22 2 C 18 16, 10 24, 0 25 C -10 24, -18 16, -22 0 Z" fill="url(#p3d-banana)" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
            </g>
          ))}
        </g>
      );

    case 'pears':
      return (
        <g>
          {[
            { x: w * 0.16, y: -6, r: 17 },
            { x: w * 0.38, y: -8, r: 18 },
            { x: w * 0.61, y: -7, r: 18 },
            { x: w * 0.84, y: -5, r: 17 },
            { x: w * 0.27, y: -21, r: 16 },
            { x: w * 0.51, y: -18, r: 15 },
            { x: w * 0.72, y: -22, r: 16 },
          ].map((p, i) => (
            <g key={i} transform={`translate(${p.x}, ${p.y})`}>
              <circle cx={0} cy={2} r={p.r} fill="url(#p3d-pear)" stroke={INK} strokeWidth={2.6} />
              <ellipse cx={-5} cy={-4} rx={5} ry={3.5} fill="#FFFFFF" opacity={0.45} />
              <path d={`M 0 ${-p.r + 2} Q 2 ${-p.r - 6} 5 ${-p.r - 5}`} stroke="#5C3B1A" strokeWidth={2.2} fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
      );

    case 'grapes':
      return (
        <g>
          {[
            [0.16, -4], [0.26, -12], [0.35, -5], [0.22, -22], [0.33, -20],
            [0.48, -6], [0.58, -14], [0.68, -6], [0.54, -24], [0.64, -22],
            [0.79, -5], [0.87, -14], [0.76, -18], [0.42, -14], [0.13, -14],
          ].map(([rx, ry], i) => (
            <g key={i}>
              <circle cx={w * rx} cy={ry} r={10.5} fill="url(#p3d-grape)" stroke={INK} strokeWidth={2.3} />
              <circle cx={w * rx - 3.2} cy={ry - 3.5} r={2.6} fill="#FFFFFF" opacity={0.55} />
            </g>
          ))}
        </g>
      );

    case 'oranges':
      return (
        <g>
          {[
            [0.18, -5, 19], [0.42, -8, 20], [0.65, -7, 20], [0.85, -4, 18],
            [0.3, -18, 20], [0.56, -19, 20], [0.77, -16, 18],
          ].map(([rx, ry, r], i) => (
            <g key={i} transform={`translate(${w * rx}, ${ry})`}>
              <circle cx={0} cy={0} r={r} fill="url(#p3d-orange)" stroke={INK} strokeWidth={3} />
              <ellipse cx={-6} cy={-7} rx={5.5} ry={3.2} fill="#FFFFFF" opacity={0.42} transform="rotate(-22 -6 -7)" />
              <path d="M 0 -17 Q 7 -24 12 -18 Q 5 -13 0 -17 Z" fill="#4BA842" stroke={INK} strokeWidth={1.6} />
            </g>
          ))}
        </g>
      );

    case 'apples':
      return (
        <g>
          {[
            [0.18, -5, 18, false], [0.4, -7, 19, true], [0.63, -7, 19, false], [0.84, -5, 18, false],
            [0.29, -18, 19, false], [0.52, -19, 19, true], [0.74, -18, 19, false],
          ].map(([rx, ry, r, isGreen], i) => (
            <g key={i} transform={`translate(${w * (rx as number)}, ${ry})`}>
              <circle cx={0} cy={0} r={r as number} fill={isGreen ? 'url(#p3d-appleGreen)' : 'url(#p3d-appleRed)'} stroke={INK} strokeWidth={3} />
              <ellipse cx={-6} cy={-7} rx={5.5} ry={3.2} fill="#FFFFFF" opacity={0.48} transform="rotate(-24 -6 -7)" />
              <path d="M 0 -17 Q 2 -24 5 -23" stroke="#5C3B1A" strokeWidth={2.4} fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
      );

    case 'cabbages':
      return (
        <g>
          {[
            [0.22, -6, 20], [0.5, -8, 22], [0.78, -6, 20], [0.35, -16, 20], [0.66, -15, 20],
          ].map(([rx, ry, r], i) => (
            <g key={i} transform={`translate(${w * rx}, ${ry})`}>
              <circle cx={0} cy={0} r={r} fill="url(#p3d-cabbage)" stroke={INK} strokeWidth={2.8} />
              <circle cx={-1} cy={-1} r={r * 0.62} fill="#A6E47C" stroke={INK} strokeWidth={2} />
              <path d="M -8 -4 Q 0 -10 8 -2" stroke={INK} strokeWidth={1.8} fill="none" />
              <path d="M -6 5 Q 2 10 8 3" stroke={INK} strokeWidth={1.8} fill="none" />
            </g>
          ))}
        </g>
      );

    case 'lemonLime':
      return (
        <g>
          {[
            [0.22, -6, 17, true], [0.42, -16, 19, false], [0.62, -7, 17, false], [0.78, -15, 19, true], [0.88, -5, 16, true],
          ].map(([rx, ry, r, isLime], i) => (
            <g key={i} transform={`translate(${w * (rx as number)}, ${ry})`}>
              <ellipse cx={0} cy={0} rx={(r as number) * 0.85} ry={r as number} fill={isLime ? 'url(#p3d-appleGreen)' : 'url(#p3d-lemon)'} stroke={INK} strokeWidth={2.8} />
              <ellipse cx={-4} cy={-6} rx={4} ry={2.8} fill="#FFFFFF" opacity={0.45} />
              <path d={`M 0 ${-(r as number)} L 1 ${-(r as number) - 5}`} stroke={INK} strokeWidth={2} />
            </g>
          ))}
        </g>
      );

    case 'onions':
      return (
        <g>
          {[
            [0.22, -6, 20], [0.52, -7, 21], [0.8, -6, 20], [0.36, -16, 21], [0.68, -16, 21],
          ].map(([rx, ry, r], i) => (
            <g key={i} transform={`translate(${w * rx}, ${ry})`}>
              <path
                d={`M 0 ${-r * 1.25} Q ${r * 1.05} ${-r * 0.2} ${r * 0.85} ${r * 0.65} Q 0 ${r * 1.05} ${-r * 0.85} ${r * 0.65} Q ${-r * 1.05} ${-r * 0.2} 0 ${-r * 1.25} Z`}
                fill="url(#p3d-onion)"
                stroke={INK}
                strokeWidth={2.8}
              />
              <ellipse cx={-5} cy={-3} rx={4} ry={7} fill="#FFFFFF" opacity={0.28} />
            </g>
          ))}
        </g>
      );

    case 'carrots':
      return (
        <g>
          {[0.18, 0.34, 0.5, 0.68, 0.84].map((rx, i) => {
            const topY = i % 2 === 0 ? -24 : -30;
            return (
              <g key={i} transform={`translate(${w * rx}, ${topY})`}>
                <path d="M 0 0 L -7 -16 M 0 0 L 0 -19 M 0 0 L 7 -16" stroke="#3FA246" strokeWidth={3.4} strokeLinecap="round" />
                <path d="M -9 0 L 9 0 L 4 32 L -4 32 Z" fill="url(#p3d-carrot)" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
                <line x1={-4} y1={10} x2={3} y2={10} stroke={INK} strokeWidth={1.6} opacity={0.45} />
                <line x1={-2} y1={19} x2={4} y2={19} stroke={INK} strokeWidth={1.6} opacity={0.45} />
              </g>
            );
          })}
        </g>
      );

    case 'tomatoes':
      return (
        <g>
          {[
            [0.2, -5, 19], [0.44, -8, 20], [0.68, -7, 20], [0.86, -4, 17], [0.32, -16, 20], [0.58, -16, 20],
          ].map(([rx, ry, r], i) => (
            <g key={i} transform={`translate(${w * rx}, ${ry})`}>
              <circle cx={0} cy={0} r={r} fill="url(#p3d-tomato)" stroke={INK} strokeWidth={3} />
              <ellipse cx={-6} cy={-7} rx={5.5} ry={3} fill="#FFFFFF" opacity={0.5} transform="rotate(-25 -6 -7)" />
              <path d="M -6 -16 L 0 -13 L 6 -16 M 0 -19 L 0 -13" stroke="#3B8E3A" strokeWidth={2.4} strokeLinecap="round" fill="none" />
            </g>
          ))}
        </g>
      );

    case 'fish':
      return (
        <g>
          {[0.28, 0.72].map((rx, i) => (
            <g key={i} transform={`translate(${w * rx}, -10)`}>
              <path d="M -28 0 Q -8 -14 18 -6 L 30 -13 L 26 0 L 30 13 L 18 6 Q -8 14 -28 0 Z" fill="url(#p3d-fish)" stroke={INK} strokeWidth={2.4} />
              <circle cx={-15} cy={-2} r={2.2} fill={INK} />
              <path d="M -6 -7 Q -2 0 -6 7" stroke={INK} strokeWidth={1.8} fill="none" />
            </g>
          ))}
        </g>
      );
  }
};

export const WoodenCrate: React.FC<CrateProps> = ({
  x,
  y,
  width = 152,
  height = 76,
  produce,
  idPrefix = 'crate',
}) => {
  const gradId = `${idPrefix}-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g transform={`translate(${x}, ${y - height})`}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E4B172" />
          <stop offset="55%" stopColor="#C89150" />
          <stop offset="100%" stopColor="#94602C" />
        </linearGradient>
      </defs>

      {/* Recessed dark wood interior box back behind produce (gives real 3D crate cavity!) */}
      <rect x={4} y={-10} width={width - 8} height={18} rx={2} fill="#5C3618" stroke={INK} strokeWidth={2.5} />

      {/* 3D Spherical Produce overflowing out of crate */}
      <ProduceArt kind={produce} w={width} />

      {/* Grounded contact shadow on shelf under crate */}
      <rect x={4} y={height - 2} width={width - 2} height={7} rx={3} fill="#1E120C" opacity={0.28} />

      {/* Crate front slatted body */}
      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        rx={3}
        fill={`url(#${gradId})`}
        stroke={INK}
        strokeWidth={3.8}
      />

      {/* Horizontal slat grooves with light catch on bottom edge of each slat */}
      <line x1={2} y1={height * 0.34} x2={width - 2} y2={height * 0.34} stroke={INK} strokeWidth={2.2} opacity={0.5} />
      <line x1={3} y1={height * 0.34 + 2.5} x2={width - 3} y2={height * 0.34 + 2.5} stroke="#F5CE94" strokeWidth={1.2} opacity={0.38} />
      <line x1={2} y1={height * 0.68} x2={width - 2} y2={height * 0.68} stroke={INK} strokeWidth={2.2} opacity={0.5} />
      <line x1={3} y1={height * 0.68 + 2.5} x2={width - 3} y2={height * 0.68 + 2.5} stroke="#F5CE94" strokeWidth={1.2} opacity={0.38} />

      {/* 3D Side vertical corner reinforcement cleats + tiny nail heads */}
      <rect x={2} y={2} width={11} height={height - 4} fill="#B87E40" opacity={0.48} />
      <rect x={width - 13} y={2} width={11} height={height - 4} fill="#7A4C1E" opacity={0.42} />
      {[12, height * 0.51, height - 11].map((ny, i) => (
        <g key={i} fill="#462B18" opacity={0.75}>
          <circle cx={7.5} cy={ny} r={2} />
          <circle cx={width - 7.5} cy={ny} r={2} />
        </g>
      ))}

      {/* Top rim bevel specular highlight */}
      <rect x={3} y={3} width={width - 6} height={5} fill="#FCE0AE" opacity={0.42} />
      {/* Bottom ambient occlusion shadow */}
      <rect x={3} y={height - 10} width={width - 6} height={8} fill="#4E2B10" opacity={0.28} />
    </g>
  );
};

interface PyramidProps {
  cx: number;
  baseY: number;
  kind: 'oranges' | 'apples' | 'tomatoes' | 'cabbages';
  scale?: number;
}

/** Stacked 3D-shaded 4-3-2-1 produce pyramid with counter contact shadow */
export const ProducePyramid: React.FC<PyramidProps> = ({
  cx,
  baseY,
  kind,
  scale = 1,
}) => {
  const r = 21;
  const rows = [
    { count: 4, y: -r + 2 },
    { count: 3, y: -r * 2.55 },
    { count: 2, y: -r * 4.1 },
    { count: 1, y: -r * 5.65 },
  ];

  const getFill = (rowIdx: number, colIdx: number) => {
    if (kind === 'oranges') return 'url(#p3d-orange)';
    if (kind === 'tomatoes') return 'url(#p3d-tomato)';
    if (kind === 'cabbages') return 'url(#p3d-cabbage)';
    const isGreen = (rowIdx === 0 && colIdx === 1) || (rowIdx === 1 && colIdx === 1) || (rowIdx === 2 && colIdx === 1);
    return isGreen ? 'url(#p3d-appleGreen)' : 'url(#p3d-appleRed)';
  };

  return (
    <g transform={`translate(${cx}, ${baseY}) scale(${scale})`}>
      {/* Soft contact shadow beneath fruit pyramid */}
      <ellipse cx={0} cy={3} rx={86} ry={10} fill="#1E120C" opacity={0.26} />
      {rows.map((row, ri) =>
        Array.from({ length: row.count }).map((_, ci) => {
          const x = (ci - (row.count - 1) / 2) * (r * 1.9);
          return (
            <g key={`${ri}-${ci}`} transform={`translate(${x}, ${row.y})`}>
              <circle cx={0} cy={0} r={r} fill={getFill(ri, ci)} stroke={INK} strokeWidth={3.2} />
              {kind === 'cabbages' ? (
                <>
                  <circle cx={0} cy={0} r={r * 0.6} fill="#A4E27A" stroke={INK} strokeWidth={2} />
                  <path d="M -7 -3 Q 0 -9 7 -2" stroke={INK} strokeWidth={1.8} fill="none" />
                </>
              ) : (
                <>
                  <ellipse cx={-6} cy={-7} rx={5.8} ry={3.4} fill="#FFFFFF" opacity={0.46} transform="rotate(-24 -6 -7)" />
                  {kind === 'oranges' && (
                    <path d="M 0 -18 Q 7 -24 11 -18 Q 5 -14 0 -18 Z" fill="#4BA842" stroke={INK} strokeWidth={1.6} />
                  )}
                  {kind === 'tomatoes' && (
                    <path d="M -6 -17 L 0 -13 L 6 -17 M 0 -20 L 0 -13" stroke="#3B8E3A" strokeWidth={2.4} strokeLinecap="round" fill="none" />
                  )}
                  {kind === 'apples' && (
                    <path d="M 0 -19 Q 2 -25 5 -24" stroke="#5C3B1A" strokeWidth={2.4} fill="none" strokeLinecap="round" />
                  )}
                </>
              )}
            </g>
          );
        })
      )}
    </g>
  );
};
