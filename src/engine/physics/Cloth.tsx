import React from 'react';
import { PALETTE } from '../palette';
import { useSceneLight } from '../SceneContext';
import { clamp } from '../math';
import { simulateClothGrid, simulateVerletChain, pointsToSmoothPath, Vec2 } from './verlet';

const INK = PALETTE.ink;

export interface ClothBannerProps {
  x: number;
  y: number;
  width: number;
  height: number;
  frame: number;
  pinMode?: 'top' | 'corners' | 'left';
  color?: string;
  accentColor?: string;
  wind?: number;
  windTurbulence?: number;
  gravity?: number;
  seed?: number;
  /** Optional flagpole on left edge */
  showPole?: boolean;
  /** Optional bold label printed on the waving cloth */
  label?: string;
}

/**
 * Real-Time Verlet 2D Cloth Banner / Flag / Curtain!
 * Each quad patch computes its own live surface slope normal against `SceneLightContext`
 * so folds catch warm directional rim-highlights and deep shadowed creases automatically!
 */
export const ClothBanner: React.FC<ClothBannerProps> = ({
  x,
  y,
  width,
  height,
  frame,
  pinMode = 'left',
  color = '#D93B34',
  accentColor = '#F7CF4E',
  wind = 1.35,
  windTurbulence = 0.72,
  gravity = 0.55,
  seed = 1,
  showPole = false,
  label,
}) => {
  const sceneLight = useSceneLight();
  const cols = 8;
  const rows = 5;
  const grid = simulateClothGrid(x, y, frame, {
    cols,
    rows,
    width,
    height,
    pinMode,
    gravity,
    wind,
    windTurbulence,
    seed,
  });

  // Key light direction vector for dynamic fold shading
  const ldx = sceneLight.keyX - (x + width * 0.5);
  const ldy = sceneLight.keyY - (y + height * 0.5);
  const ld = Math.max(1, Math.hypot(ldx, ldy));
  const lnx = ldx / ld;
  const lny = ldy / ld;

  // Build crisp outer perimeter path for comic ink stroke
  const topEdge = grid[0];
  const rightEdge = grid.map((row) => row[cols - 1]);
  const bottomEdge = [...grid[rows - 1]].reverse();
  const leftEdge = [...grid].reverse().map((row) => row[0]);
  const outlinePts: Vec2[] = [...topEdge, ...rightEdge.slice(1), ...bottomEdge.slice(1), ...leftEdge.slice(1)];
  const outlineD =
    outlinePts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ') + ' Z';

  // Center point for optional printed text
  const midPt = grid[Math.floor(rows / 2)][Math.floor(cols / 2)];
  const midNext = grid[Math.floor(rows / 2)][Math.min(cols - 1, Math.floor(cols / 2) + 1)];
  const midAngle = (Math.atan2(midNext.y - midPt.y, midNext.x - midPt.x) * 180) / Math.PI;

  return (
    <g>
      {showPole && (
        <g>
          <line x1={x} y1={y - 14} x2={x} y2={y + height + 95} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <line x1={x - 1.5} y1={y - 12} x2={x - 1.5} y2={y + height + 92} stroke="#8B7E74" strokeWidth={2.5} opacity={0.7} />
          <circle cx={x} cy={y - 18} r={8.5} fill="#F2CA48" stroke={INK} strokeWidth={3} />
        </g>
      )}

      {/* Soft cast shadow offset away from live key light */}
      <path
        d={outlineD}
        transform={`translate(${-lnx * 10}, ${-lny * 8 + 8})`}
        fill="#160F1E"
        opacity={0.22}
      />

      {/* Base cloth silhouette fill */}
      <path d={outlineD} fill={color} />

      {/* Per-quad dynamic fold shading reacting to live SceneLightContext! */}
      {Array.from({ length: rows - 1 }).map((_, r) =>
        Array.from({ length: cols - 1 }).map((__, c) => {
          const p00 = grid[r][c];
          const p10 = grid[r][c + 1];
          const p11 = grid[r + 1][c + 1];
          const p01 = grid[r + 1][c];
          const d = `M ${p00.x.toFixed(1)} ${p00.y.toFixed(1)} L ${p10.x.toFixed(1)} ${p10.y.toFixed(1)} L ${p11.x.toFixed(1)} ${p11.y.toFixed(1)} L ${p01.x.toFixed(1)} ${p01.y.toFixed(1)} Z`;

          // Estimate cloth fold tilt from horizontal tangent slope
          const slopeX = p10.y - p00.y;
          const stretch = Math.hypot(p10.x - p00.x, p10.y - p00.y) / (width / (cols - 1));
          const foldDot = clamp((slopeX * 0.08) * (-lnx) + (1 - stretch) * 1.4, -0.5, 0.5);
          const isStripe = r === rows - 2 && accentColor;

          return (
            <g key={`${r}-${c}`}>
              {isStripe && <path d={d} fill={accentColor} opacity={0.92} />}
              {foldDot > 0.04 && (
                <path d={d} fill={sceneLight.rimColor} opacity={clamp(foldDot * 0.55, 0, 0.36)} />
              )}
              {foldDot < -0.04 && (
                <path d={d} fill="#140C20" opacity={clamp(-foldDot * 0.65, 0, 0.42)} />
              )}
            </g>
          );
        })
      )}

      {/* Optional centered label riding the waving cloth surface */}
      {label && (
        <text
          x={midPt.x}
          y={midPt.y + 4}
          textAnchor="middle"
          fill="#FFFDF5"
          fontSize={Math.max(12, Math.min(24, height * 0.28))}
          fontWeight={800}
          fontFamily="Montserrat, sans-serif"
          transform={`rotate(${midAngle * 0.6} ${midPt.x} ${midPt.y})`}
          style={{ textShadow: '0 2px 3px rgba(0,0,0,0.45)' }}
        >
          {label}
        </text>
      )}

      {/* Crisp master ink border around cloth */}
      <path d={outlineD} fill="none" stroke={INK} strokeWidth={4.2} strokeLinejoin="round" />
    </g>
  );
};

export interface ClothScarfProps {
  x: number;
  y: number;
  frame: number;
  color?: string;
  stripeColor?: string;
  wind?: number;
  length?: number;
  thickness?: number;
  seed?: number;
  anchorAt?: (stepFrame: number) => Vec2;
}

/**
 * Verlet Flowing Cloth Scarf / Cape / Ribbon attached to a character or prop!
 * Dynamically billows behind motion with light-reactive rim edge & fringe tassels.
 */
export const ClothScarf: React.FC<ClothScarfProps> = ({
  x,
  y,
  frame,
  color = '#E53E36',
  stripeColor = '#F7CF4E',
  wind = 1.45,
  length = 118,
  thickness = 22,
  seed = 7,
  anchorAt,
}) => {
  const sceneLight = useSceneLight();
  const segments = 7;
  const pts = simulateVerletChain(x, y, frame, {
    segments,
    segLen: length / segments,
    gravity: 0.72,
    wind,
    windTurbulence: 0.68,
    damping: 0.93,
    seed,
    anchorAt,
  });

  const pathD = pointsToSmoothPath(pts);
  const tail = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const ang = Math.atan2(tail.y - prev.y, tail.x - prev.x);

  return (
    <g>
      {/* Ink outline */}
      <path d={pathD} fill="none" stroke={INK} strokeWidth={thickness + 7} strokeLinecap="round" strokeLinejoin="round" />
      {/* Base fabric fill */}
      <path d={pathD} fill="none" stroke={color} strokeWidth={thickness} strokeLinecap="round" strokeLinejoin="round" />
      {/* Woven accent stripe */}
      <path
        d={pathD}
        fill="none"
        stroke={stripeColor}
        strokeWidth={thickness * 0.28}
        strokeDasharray="14 18"
        strokeLinecap="round"
        opacity={0.85}
      />
      {/* Live rim-light sheen along top edge of fabric */}
      <path
        d={pathD}
        transform="translate(0, -3.5)"
        fill="none"
        stroke={sceneLight.rimColor}
        strokeWidth={3.5}
        strokeLinecap="round"
        opacity={sceneLight.rimIntensity * 0.55}
      />
      {/* Tassel fringes at scarf tip */}
      {[-0.35, 0, 0.35].map((off, i) => (
        <line
          key={i}
          x1={tail.x}
          y1={tail.y}
          x2={tail.x + Math.cos(ang + off) * 14}
          y2={tail.y + Math.sin(ang + off) * 14}
          stroke={stripeColor}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
};
