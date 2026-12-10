import React from 'react';
import { PALETTE } from '../palette';
import { useSceneLight } from '../SceneContext';
import { simulateVerletChain, pointsToSmoothPath, Vec2 } from './verlet';

const INK = PALETTE.ink;

export interface PhysicsHairProps {
  /** Root attachment X */
  x: number;
  /** Root attachment Y */
  y: number;
  frame: number;
  /** Number of layered Verlet hair strands (3..7) */
  strands?: number;
  /** Average strand length in px */
  length?: number;
  /** Base strand thickness in px */
  thickness?: number;
  /** Base hair color */
  color?: string;
  /** Specular highlight color catching live scene light */
  highlightColor?: string;
  /** Horizontal breeze */
  wind?: number;
  /** Gravity pull */
  gravity?: number;
  /** Optional spherical head collider so hair drapes naturally around head/shoulders! */
  collider?: { x: number; y: number; r: number };
  /** Optional motion history callback for authentic secondary whip/lag */
  anchorAt?: (stepFrame: number) => Vec2;
  seed?: number;
}

/**
 * Multi-Strand Deterministic Verlet Hair / Ponytail / Fur-Tuft Simulator!
 * Strands fan out organically, collide smoothly with the head/shoulders,
 * whip with movement inertia, and catch anisotropic specular highlights from `SceneLightContext`.
 */
export const PhysicsHair: React.FC<PhysicsHairProps> = ({
  x,
  y,
  frame,
  strands = 5,
  length = 115,
  thickness = 15,
  color = '#5E3824',
  highlightColor = '#A86E4A',
  wind = 0.75,
  gravity = 1.35,
  collider,
  anchorAt,
  seed = 11,
}) => {
  const sceneLight = useSceneLight();

  return (
    <g>
      {Array.from({ length: strands }).map((_, i) => {
        const frac = strands === 1 ? 0 : i / (strands - 1) - 0.5;
        const ox = x + frac * thickness * 1.4;
        const oy = y + Math.abs(frac) * 5;
        const strandLen = length * (0.84 + (1 - Math.abs(frac) * 1.2) * 0.24);
        const strandThick = thickness * (0.72 + (1 - Math.abs(frac)) * 0.35);

        const pts = simulateVerletChain(ox, oy, frame, {
          segments: 6,
          segLen: strandLen / 6,
          gravity,
          wind: wind + frac * 0.35,
          windTurbulence: 0.42 + (i % 3) * 0.14,
          damping: 0.92,
          seed: seed + i * 3.7,
          collider,
          anchorAt: anchorAt
            ? (sf) => {
                const a = anchorAt(sf);
                return { x: a.x + frac * thickness * 1.4, y: a.y + Math.abs(frac) * 5 };
              }
            : undefined,
        });

        const d = pointsToSmoothPath(pts);
        return (
          <g key={i}>
            {/* Master comic ink contour */}
            <path d={d} fill="none" stroke={INK} strokeWidth={strandThick + 6} strokeLinecap="round" />
            {/* Main hair lock */}
            <path d={d} fill="none" stroke={color} strokeWidth={strandThick} strokeLinecap="round" />
            {/* Anisotropic glossy hair band highlight reacting to SceneLight */}
            <path
              d={d}
              transform="translate(-1.5, -2.2)"
              fill="none"
              stroke={highlightColor}
              strokeWidth={strandThick * 0.34}
              strokeDasharray="18 26"
              strokeLinecap="round"
              opacity={0.42 + sceneLight.rimIntensity * 0.45}
            />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Lightweight Verlet Drawstrings / Hanging Cords / Whiskers (used on Mateo's hoodie, tassels, signs!)
 */
export const PhysicsCord: React.FC<{
  x: number;
  y: number;
  frame: number;
  length?: number;
  color?: string;
  wind?: number;
  thickness?: number;
  seed?: number;
}> = ({ x, y, frame, length = 36, color = '#FAF6EE', wind = 0.22, thickness = 4.2, seed = 3 }) => {
  const pts = simulateVerletChain(x, y, frame, {
    segments: 4,
    segLen: length / 4,
    gravity: 1.6,
    wind,
    windTurbulence: 0.28,
    damping: 0.9,
    seed,
  });
  const d = pointsToSmoothPath(pts);
  const tip = pts[pts.length - 1];
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={thickness + 2.8} strokeLinecap="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={thickness} strokeLinecap="round" />
      <circle cx={tip.x} cy={tip.y} r={thickness * 0.65} fill={color} stroke={INK} strokeWidth={1.6} />
    </g>
  );
};
