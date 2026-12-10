import React from 'react';
import { useCurrentFrame } from 'remotion';
import { VIEW_W, VIEW_H } from './Camera';
import { detNoise } from './math';

interface LightingProps {
  /** 0..1 night darkness intensity */
  night?: number;
  /** Lightbulb screen-space glow center (volumetric warm cone + dust motes + midnight edges!) */
  bulbGlow?: {
    x: number;
    y: number;
    radius?: number;
    intensity?: number;
    zoom?: number;
  };
  /** 0..1 warm sunlit diagonal rays for daytime market atmosphere */
  sunbeams?: number;
  /** 0..1 sepia flashback warm amber overlay */
  sepia?: number;
  /** 0..1 white flashback transition flash with scanlines */
  flash?: number;
  /** Subtle edge vignette (0..1) */
  vignette?: number;
}

export const LightingOverlay: React.FC<LightingProps> = ({
  night = 0,
  bulbGlow,
  sunbeams = 0.22,
  sepia = 0,
  flash = 0,
  vignette = 0.14,
}) => {
  const frame = useCurrentFrame();
  const z = bulbGlow?.zoom ?? 1;
  const litRx = Math.round(520 * Math.max(1, z * 0.95));
  const litRy = Math.round(560 * Math.max(1, z * 0.95));
  const poolX = bulbGlow ? Math.max(80, Math.min(VIEW_W - 80, bulbGlow.x + 70)) : 360;
  const poolY = bulbGlow ? Math.max(180, Math.min(VIEW_H - 280, bulbGlow.y + 240)) : 520;

  // Floating atmospheric dust motes (warm sunbeams in day OR golden bulb cone at night)
  const showMotes = (night === 0 && sunbeams > 0.05) || (night > 0 && !!bulbGlow);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        width: VIEW_W,
        height: VIEW_H,
        overflow: 'hidden',
      }}
    >
      {/* Daytime warm diagonal sunlit shafts & top atmospheric warmth */}
      {night === 0 && sepia === 0 && sunbeams > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(125deg,
              rgba(255, 248, 220, ${0.24 * sunbeams}) 0%,
              rgba(255, 244, 200, ${0.06 * sunbeams}) 28%,
              rgba(255, 248, 220, ${0.18 * sunbeams}) 44%,
              rgba(255, 244, 200, 0) 68%,
              rgba(40, 30, 55, ${0.08 * sunbeams}) 100%)`,
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Pure dark night (exterior clock / calendar) */}
      {night > 0 && !bulbGlow && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: `rgba(12, 22, 66, ${0.74 * night})`,
              mixBlendMode: 'multiply',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(ellipse 80% 70% at 50% 40%, rgba(35, 58, 128, ${0.18 * night}) 0%, rgba(8, 14, 42, ${0.52 * night}) 100%)`,
            }}
          />
        </>
      )}

      {/* Night interior with volumetric hanging lightbulb cone */}
      {night > 0 && bulbGlow && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(${litRx}px ${litRy}px at ${poolX}px ${poolY}px,
                rgba(16, 26, 68, 0) 0%,
                rgba(16, 26, 68, 0) 56%,
                rgba(14, 24, 66, ${0.44 * night}) 82%,
                rgba(8, 15, 50, ${0.88 * night}) 100%)`,
              mixBlendMode: 'multiply',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(${litRx * 1.05}px ${litRy * 1.05}px at ${poolX}px ${poolY}px,
                rgba(12, 20, 56, 0) 0%,
                rgba(12, 20, 56, 0) 62%,
                rgba(10, 18, 52, ${0.34 * night}) 86%,
                rgba(6, 12, 42, ${0.62 * night}) 100%)`,
            }}
          />
          {/* Radial tungsten bloom (real volumetric shafts are ray-marched by RtxShaderLayer!) */}
          <svg
            width={VIEW_W}
            height={VIEW_H}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}
          >
            <defs>
              <radialGradient id="bulbCoreBloom" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFBE0" stopOpacity={0.55 * (bulbGlow.intensity ?? 1)} />
                <stop offset="22%" stopColor="#FFE18C" stopOpacity={0.2 * (bulbGlow.intensity ?? 1)} />
                <stop offset="60%" stopColor="#FFC966" stopOpacity={0.04 * (bulbGlow.intensity ?? 1)} />
                <stop offset="100%" stopColor="#FFC966" stopOpacity={0} />
              </radialGradient>
            </defs>
            <circle cx={bulbGlow.x} cy={bulbGlow.y} r={290 * Math.max(0.9, z * 0.72)} fill="url(#bulbCoreBloom)" />
          </svg>
        </>
      )}

      {/* Drifting sunlit / tungsten atmospheric dust motes */}
      {showMotes && (
        <svg
          width={VIEW_W}
          height={VIEW_H}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}
        >
          {Array.from({ length: 14 }).map((_, i) => {
            const baseX = (detNoise(i * 17.3) * 0.5 + 0.5) * VIEW_W;
            const baseY = (detNoise(i * 31.7) * 0.5 + 0.5) * (VIEW_H * 0.78);
            const dx = Math.sin(frame * 0.018 + i * 2.1) * 26;
            const dy = -((frame * (0.28 + (i % 3) * 0.14) + i * 70) % 240) + 120;
            const r = 1.8 + (i % 3) * 1.1;
            const op = (0.22 + 0.2 * Math.sin(frame * 0.06 + i * 1.7)) * (bulbGlow ? 1.1 : 0.7);
            return (
              <circle
                key={i}
                cx={baseX + dx}
                cy={baseY + dy}
                r={r}
                fill={bulbGlow ? '#FFE9A8' : '#FFF8DF'}
                opacity={op}
              />
            );
          })}
        </svg>
      )}

      {/* Warm caramel-amber sepia flashback grade */}
      {sepia > 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: `rgba(218, 134, 42, ${0.2 * sepia})`,
              mixBlendMode: 'color',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at 50% 42%, rgba(255, 212, 124, ${0.16 * sepia}) 0%, rgba(120, 60, 10, ${0.4 * sepia}) 100%)`,
              mixBlendMode: 'multiply',
            }}
          />
        </>
      )}

      {/* Cinematic lens edge vignette */}
      {vignette > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 56%, rgba(14,10,18,${vignette}) 100%)`,
          }}
        />
      )}

      {/* White flashback transition with horizontal scanlines */}
      {flash > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `repeating-linear-gradient(
              0deg,
              rgba(255, 250, 238, ${0.92 * flash}) 0px,
              rgba(255, 250, 238, ${0.92 * flash}) 14px,
              rgba(235, 224, 200, ${0.55 * flash}) 14px,
              rgba(235, 224, 200, ${0.55 * flash}) 24px
            )`,
          }}
        />
      )}
    </div>
  );
};
