import React from 'react';
import { useCurrentFrame } from 'remotion';
import { VIEW_W, VIEW_H } from './Camera';
import { clamp, detNoise } from './math';

export type AmbientParticleMode = 'none' | 'fireflies' | 'pollen' | 'rain' | 'petals';

export interface CinemaFXProps {
  /** Active camera zoom (drives automatic foreground selective DoF bokeh!) */
  camZoom: number;
  /** Living atmospheric particle effect */
  particles?: AmbientParticleMode;
  /** Particle color override */
  particleColor?: string;
  /** Particle count (default 18) */
  particleCount?: number;
  /** Enable cinematic selective foreground DoF bokeh orbs on close-ups (zoom > 1.32) */
  foregroundBokeh?: boolean;
  /** Warm 35mm optical halation bloom strength (0..1) */
  halation?: number;
  /** Subtle anamorphic letterbox bars for epic climax moments (0 = off, 1 = full scope) */
  cinemaBars?: number;
  /** Optional RGB edge prism chromatic sheen on dramatic zooms (0..1) */
  chromaticEdge?: number;
}

/**
 * Reel Studio Engine v3.0 — Hollywood Cinematography Post-FX Layer
 *
 * Adds true multi-plane visual richness on top of SVG + WebGL2 RTX:
 * 1. Selective Foreground Optical Depth-of-Field Bokeh (blurs out-of-focus foreground dust/orbs on EVERY close-up!)
 * 2. Living Atmospheric Particles (glowing midnight fireflies, sunlit pollen, falling cherry petals, stylized rain!)
 * 3. Warm 35mm Optical Halation & Subtle Anamorphic Edge Framing
 */
export const CinemaFXLayer: React.FC<CinemaFXProps> = ({
  camZoom,
  particles = 'none',
  particleColor,
  particleCount = 18,
  foregroundBokeh = true,
  halation = 0.25,
  cinemaBars = 0,
  chromaticEdge = 0.2,
}) => {
  const frame = useCurrentFrame();

  // Foreground out-of-focus bokeh automatically kicks in on ALL close-ups (zoom > 1.28)!
  const dofFactor = foregroundBokeh ? clamp((camZoom - 1.28) / 0.55, 0, 1) : 0;
  const barH = Math.round(clamp(cinemaBars, 0, 1) * 58);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: VIEW_W,
        height: VIEW_H,
        pointerEvents: 'none',
        zIndex: 36,
        overflow: 'hidden',
      }}
    >
      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}>
        <defs>
          <filter id="fg-bokeh-blur" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="11" />
          </filter>
          <filter id="firefly-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="4.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="cinema-halation" cx="50%" cy="46%" r="62%">
            <stop offset="68%" stopColor="#FFB068" stopOpacity="0" />
            <stop offset="100%" stopColor="#FF6B4A" stopOpacity={clamp(halation * 0.14, 0, 0.22)} />
          </radialGradient>
        </defs>

        {/* 1. LIVING ATMOSPHERIC PARTICLES (Delicate & natural, never cluttered) */}
        {particles === 'fireflies' && (
          <g filter="url(#firefly-glow)">
            {Array.from({ length: Math.min(particleCount, 10) }).map((_, i) => {
              const bx = 55 + (detNoise(i * 19.3 + 2) * 0.5 + 0.5) * (VIEW_W - 110);
              const by = 190 + (detNoise(i * 37.1 + 7) * 0.5 + 0.5) * 520;
              const px = bx + Math.sin(frame * (0.025 + (i % 4) * 0.007) + i * 2.1) * 34;
              const py = by + Math.cos(frame * (0.02 + (i % 3) * 0.008) + i * 1.4) * 24;
              const pulse = 0.2 + 0.8 * Math.pow(Math.sin(frame * 0.08 + i * 1.7) * 0.5 + 0.5, 2.0);
              const r = 1.6 + (i % 3) * 0.7;
              return (
                <g key={i} opacity={pulse * 0.78}>
                  <circle cx={px} cy={py} r={r * 2.1} fill={particleColor ?? '#FFE688'} opacity={0.26} />
                  <circle cx={px} cy={py} r={r} fill="#FFFDF0" />
                </g>
              );
            })}
          </g>
        )}

        {particles === 'pollen' && (
          <g>
            {Array.from({ length: Math.min(particleCount, 10) }).map((_, i) => {
              const speed = 0.5 + (i % 4) * 0.25;
              const px = ((detNoise(i * 23.1) * 0.5 + 0.5) * VIEW_W + frame * speed * 1.2) % (VIEW_W + 40) - 20;
              const py = 140 + ((detNoise(i * 41.7) * 0.5 + 0.5) * 840 + Math.sin(frame * 0.05 + i) * 20);
              const r = 1.4 + (i % 3) * 0.7;
              return (
                <circle
                  key={i}
                  cx={px}
                  cy={py}
                  r={r}
                  fill={particleColor ?? '#FFF7D4'}
                  opacity={0.22 + 0.22 * Math.sin(frame * 0.08 + i * 2)}
                />
              );
            })}
          </g>
        )}

        {particles === 'petals' && (
          <g>
            {Array.from({ length: particleCount }).map((_, i) => {
              const px = ((detNoise(i * 15.7) * 0.5 + 0.5) * VIEW_W + frame * (1.2 + (i % 3) * 0.4) + Math.sin(frame * 0.07 + i) * 28) % (VIEW_W + 60) - 30;
              const py = ((detNoise(i * 29.3) * 0.5 + 0.5) * VIEW_H + frame * (1.8 + (i % 4) * 0.45)) % (VIEW_H + 60) - 30;
              const rot = frame * (2.2 + (i % 3)) + i * 45;
              return (
                <ellipse
                  key={i}
                  cx={px}
                  cy={py}
                  rx={7}
                  ry={3.8}
                  fill={particleColor ?? '#FFB8CE'}
                  opacity={0.78}
                  transform={`rotate(${rot} ${px} ${py})`}
                />
              );
            })}
          </g>
        )}

        {particles === 'rain' && (
          <g stroke={particleColor ?? '#BCE6FF'} strokeLinecap="round">
            {Array.from({ length: particleCount * 2 }).map((_, i) => {
              const px = ((detNoise(i * 11.3) * 0.5 + 0.5) * (VIEW_W + 180) - frame * 5.2) % (VIEW_W + 180);
              const py = ((detNoise(i * 31.9) * 0.5 + 0.5) * VIEW_H + frame * 26) % (VIEW_H + 80) - 40;
              return (
                <line
                  key={i}
                  x1={px}
                  y1={py}
                  x2={px - 7}
                  y2={py + 30}
                  strokeWidth={1.6 + (i % 2) * 0.7}
                  opacity={0.35 + (i % 3) * 0.14}
                />
              );
            })}
          </g>
        )}

        {/* 2. WHISPER-SUBTLE EDGE FOREGROUND BOKEH (strictly outer corners, never over faces/captions!) */}
        {dofFactor > 0.05 && (
          <g filter="url(#fg-bokeh-blur)" opacity={dofFactor * 0.24}>
            {[
              { x: 18, y: 185, r: 34, col: '#FFE8A6', sp: 0.6 },
              { x: 702, y: 245, r: 40, col: '#A8D4FF', sp: -0.5 },
              { x: 16, y: 1185, r: 44, col: '#FFD88A', sp: 0.5 },
              { x: 704, y: 1200, r: 38, col: '#C4E0FF', sp: -0.6 },
            ].map((b, i) => (
              <circle
                key={i}
                cx={b.x + Math.sin(frame * 0.03 + i * 2) * 12 * b.sp}
                cy={b.y + Math.cos(frame * 0.025 + i) * 10}
                r={b.r}
                fill={b.col}
                opacity={0.36}
              />
            ))}
          </g>
        )}

        {/* 3. WARM 35MM FILM HALATION EDGE BLOOM */}
        {halation > 0.02 && <rect width={VIEW_W} height={VIEW_H} fill="url(#cinema-halation)" />}

        {/* 4. OPTIONAL ANAMORPHIC CINEMA SCOPE BARS */}
        {barH > 0 && (
          <g fill="#0A080E">
            <rect x={0} y={0} width={VIEW_W} height={barH} />
            <rect x={0} y={VIEW_H - barH} width={VIEW_W} height={barH} />
          </g>
        )}
      </svg>

      {/* 5. ULTRA-SUBTLE OPTICAL LENS EDGE CHROMATIC PRISM ON DRAMATIC ZOOMS */}
      {chromaticEdge > 0.05 && dofFactor > 0.1 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: `inset 3px 0 18px rgba(255, 70, 90, ${(chromaticEdge * dofFactor * 0.16).toFixed(3)}), inset -3px 0 18px rgba(60, 160, 255, ${(chromaticEdge * dofFactor * 0.16).toFixed(3)})`,
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};
