import React from 'react';
import { useSceneLight } from '../SceneContext';
import { clamp, detNoise } from '../math';

/**
 * Volumetric Light-Scattered Steam / Cold Night Breath / Misty Vapor!
 * Rises organically in curling eddies and illuminates warmly from inside
 * whenever wisps drift near `SceneLightContext` (`keyX`, `keyY`)!
 */
export const VolumetricSteam: React.FC<{
  x: number;
  y: number;
  frame: number;
  /** Height steam column rises in px */
  riseHeight?: number;
  /** Base puff width */
  spread?: number;
  /** Number of curling puffs */
  puffs?: number;
  opacity?: number;
}> = ({ x, y, frame, riseHeight = 140, spread = 42, puffs = 8, opacity = 0.42 }) => {
  const light = useSceneLight();
  const uid = `steam-${Math.round(x)}-${Math.round(y)}`;

  return (
    <g pointerEvents="none">
      <defs>
        <filter id={uid} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <g filter={`url(#${uid})`}>
        {Array.from({ length: puffs }).map((_, i) => {
          const prog = ((frame * 0.014 + i / puffs) % 1);
          const py = y - prog * riseHeight;
          const curl = Math.sin(prog * 7.5 + i * 2.1 + frame * 0.05) * (12 + prog * spread * 0.7);
          const px = x + curl + (detNoise(i * 11.7) * spread * 0.35);
          const r = 12 + prog * 26;
          // Volumetric light scattering: puffs glow warm when close to scene key light!
          const dLight = Math.hypot(px - light.keyX, py - light.keyY);
          const scatter = clamp(1 - dLight / 480, 0, 1);
          const puffOp = Math.sin(prog * Math.PI) * opacity * (0.65 + scatter * 0.75);
          return (
            <g key={i} opacity={puffOp}>
              <circle cx={px} cy={py} r={r} fill="#DCE8F8" />
              {scatter > 0.15 && (
                <circle cx={px} cy={py} r={r * 0.82} fill={light.rimColor} opacity={scatter * 0.75} />
              )}
            </g>
          );
        })}
      </g>
    </g>
  );
};

/**
 * Interactive Ground Leaves / Petals that Physically Swirl into a Vortex
 * when a character walks past or a briefcase slams onto the ground!
 */
export const InteractiveLeaves: React.FC<{
  /** Ground Y plane */
  floorY: number;
  xStart?: number;
  xEnd?: number;
  count?: number;
  frame: number;
  /** World X position of moving character or impact disturbance */
  disturbX?: number;
  /** Frame when impact/gust happens */
  disturbFrame?: number;
  colors?: string[];
}> = ({
  floorY,
  xStart = 40,
  xEnd = 680,
  count = 10,
  frame,
  disturbX = 360,
  disturbFrame = -999,
  colors = ['#E88A38', '#D95436', '#F0B642', '#7EA844'],
}) => {
  const age = frame - disturbFrame;

  return (
    <g pointerEvents="none">
      {Array.from({ length: count }).map((_, i) => {
        const baseX = xStart + ((i + 0.5) / count) * (xEnd - xStart) + detNoise(i * 13.7) * 28;
        const baseY = floorY + detNoise(i * 29.1) * 26;
        const dist = Math.abs(baseX - disturbX);
        const dir = baseX >= disturbX ? 1 : -1;

        let lx = baseX;
        let ly = baseY;
        let rot = detNoise(i * 7.3) * 45;

        // Swirl upward into vortex if within 260px of disturbance!
        if (age >= 0 && age < 68 && dist < 260) {
          const t = clamp(age / 68, 0, 1);
          const strength = 1 - dist / 260;
          const lift = Math.sin(t * Math.PI) * (58 + strength * 95);
          const swirlX = dir * (t * 88 * strength) + Math.sin(t * 9 + i) * 22 * strength;
          lx += swirlX;
          ly -= lift;
          rot += t * 420 * dir * strength;
        } else {
          // Gentle ambient breeze flutter on cobblestones
          lx += Math.sin(frame * 0.04 + i * 1.9) * 3;
          rot += Math.sin(frame * 0.06 + i * 2.5) * 6;
        }

        const col = colors[i % colors.length];
        return (
          <g key={i} transform={`translate(${lx.toFixed(1)}, ${ly.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
            <path d="M -9 0 Q 0 -7 10 0 Q 0 7 -9 0 Z" fill={col} stroke="#251D2B" strokeWidth={1.6} />
            <line x1={-6} y1={0} x2={7} y2={0} stroke="#251D2B" strokeWidth={1} opacity={0.4} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Spider-Verse Style Directional Motion Smear Arc (1-4 frames on fast impacts, high-fives & jumps!)
 */
export const SmearTrail: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** 0..1 visibility (peak at fast motion mid-frame) */
  intensity: number;
  color?: string;
  thickness?: number;
}> = ({ x1, y1, x2, y2, intensity, color = '#FFF3C4', thickness = 28 }) => {
  if (intensity <= 0.05) return null;
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5 - 24;
  return (
    <g opacity={clamp(intensity * 0.72, 0, 0.85)} pointerEvents="none">
      <path
        d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
        fill="none"
        stroke={color}
        strokeWidth={thickness}
        strokeLinecap="round"
        opacity={0.48}
      />
      <path
        d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={thickness * 0.42}
        strokeLinecap="round"
        strokeDasharray="24 14"
        opacity={0.85}
      />
    </g>
  );
};
