import React from 'react';
import { ParallaxLayer, useCamera } from './Camera';
import { clamp } from './math';

/**
 * Aerial Perspective / Depth Haze Layer (Studio Ghibli / Klaus technique!)
 * Place between far background planes (Plane 0 -> Plane 1 -> Plane 2) to introduce subtle
 * chromatic atmospheric fog that lowers distant contrast and creates miles of 2.5D depth!
 */
export const DepthHazeLayer: React.FC<{
  /** Sky/horizon tint color (e.g. '#AEE0FF' day, '#FFBE86' goldenHour, '#1D2F68' night) */
  color: string;
  /** Haze opacity (0.08..0.38) */
  opacity?: number;
  /** Vertical start Y of haze band */
  y?: number;
  height?: number;
}> = ({ color, opacity = 0.22, y = 260, height = 640 }) => {
  const uid = `haze-${color.replace('#', '')}-${y}`;
  return (
    <g pointerEvents="none">
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="48%" stopColor={color} stopOpacity={opacity} />
          <stop offset="85%" stopColor={color} stopOpacity={opacity * 0.65} />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={-900} y={y} width={2500} height={height} fill={`url(#${uid})`} />
    </g>
  );
};

export type ForegroundFrameKind = 'parkBranches' | 'marketAwning' | 'labFoliage';

/**
 * Foreground Silhouette Framing (depth +0.18 in FRONT of main characters!)
 * Renders softly blurred out-of-focus foreground silhouettes (overhanging tree branches,
 * market canopy leaves, etc.) that sweep faster across the camera edges for instant 3D cinema depth!
 */
export const ForegroundFrame: React.FC<{
  kind: ForegroundFrameKind;
  isNight?: boolean;
  frame?: number;
  opacity?: number;
}> = ({ kind, isNight = false, frame = 0, opacity = 0.85 }) => {
  const cam = useCamera();
  const sway = Math.sin(frame * 0.045) * 8;
  // Slightly stronger optical blur as camera zooms closer to midground subjects!
  const blurStd = clamp(4.2 + (cam.zoom - 1) * 3.5, 4.2, 8.5);
  const uid = `fgf-${kind}`;
  const silhouette = isNight ? '#0B1124' : '#1E3828';

  return (
    <ParallaxLayer depth={0.18}>
      <defs>
        <filter id={uid} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation={blurStd.toFixed(1)} />
        </filter>
      </defs>

      <g filter={`url(#${uid})`} opacity={opacity} pointerEvents="none">
        {kind === 'parkBranches' && (
          <g fill={silhouette}>
            {/* Top-left overhanging park tree branch + leaves gently swaying */}
            <g transform={`translate(-35, 110) rotate(${sway * 0.35})`}>
              <path d="M -120 0 Q 25 22 145 55" stroke={silhouette} strokeWidth={18} fill="none" strokeLinecap="round" />
              <ellipse cx={62} cy={14} rx={58} ry={34} transform="rotate(-14 62 14)" />
              <ellipse cx={128} cy={48} rx={48} ry={28} transform="rotate(12 128 48)" />
              <ellipse cx={15} cy={52} rx={54} ry={32} transform="rotate(18 15 52)" />
            </g>
            {/* Top-right overhanging branch framing the vertical Reel */}
            <g transform={`translate(765, 140) rotate(${-sway * 0.3})`}>
              <path d="M 110 0 Q -25 28 -140 62" stroke={silhouette} strokeWidth={16} fill="none" strokeLinecap="round" />
              <ellipse cx={-56} cy={22} rx={52} ry={30} transform="rotate(16 -56 22)" />
              <ellipse cx={-122} cy={56} rx={44} ry={25} transform="rotate(-10 -122 56)" />
            </g>
            {/* Bottom corner subtle dark foliage framing */}
            <ellipse cx={-18} cy={1265} rx={115} ry={58} transform={`rotate(-14 -18 1265)`} opacity={0.55} />
            <ellipse cx={740} cy={1265} rx={125} ry={62} transform={`rotate(12 740 1265)`} opacity={0.55} />
          </g>
        )}

        {kind === 'marketAwning' && (
          <g fill={isNight ? '#0C0F1C' : '#1E1A22'}>
            {/* Subtle blurred foreground market hanging basket/crate edges at extreme bottom corners */}
            <ellipse cx={-28} cy={1260} rx={105} ry={54} opacity={0.48} />
            <ellipse cx={748} cy={1255} rx={110} ry={56} opacity={0.48} />
          </g>
        )}

        {kind === 'labFoliage' && (
          <g fill="#0A0E1C">
            {/* Blurred silhouette framing corner flasks/leaves for cinematic depth */}
            <g transform={`translate(745, 195) rotate(${-sway * 0.35})`}>
              <ellipse cx={-48} cy={18} rx={52} ry={28} transform="rotate(18 -48 18)" />
              <ellipse cx={-95} cy={56} rx={38} ry={22} transform="rotate(-8 -95 56)" />
            </g>
            <ellipse cx={-24} cy={1245} rx={96} ry={54} opacity={0.5} />
            <ellipse cx={744} cy={1245} rx={96} ry={54} opacity={0.5} />
          </g>
        )}
      </g>
    </ParallaxLayer>
  );
};
