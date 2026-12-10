import React from 'react';
import { useCurrentFrame } from 'remotion';
import { CameraState } from './types';
import { detNoise } from './math';
import { PbrWorldDefs } from './PbrMaterials';

export const VIEW_W = 720;
export const VIEW_H = 1280;

/** Context so nested 2.5D parallax layers can read the active camera position & zoom! */
export const CameraContext = React.createContext<CameraState>({
  cx: 360,
  cy: 640,
  zoom: 1,
});

export const useCamera = () => React.useContext(CameraContext);

/**
 * 2.5D Parallax Plane: depth < 0 sits behind the main stage (moves slower -> true 3D depth!);
 * depth > 0 sits in front of the stage (moves slightly faster!).
 */
export const ParallaxLayer: React.FC<{
  /** -0.25 (far background) to +0.15 (foreground), 0 = stage plane */
  depth: number;
  children: React.ReactNode;
}> = ({ depth, children }) => {
  const cam = useCamera();
  if (depth === 0) return <>{children}</>;
  // Offset relative to nominal world center (280, 560)
  const dx = (cam.cx - 280) * (-depth);
  const dy = (cam.cy - 560) * (-depth * 0.65);
  return <g transform={`translate(${dx}, ${dy})`}>{children}</g>;
};

interface CameraProps {
  state: CameraState;
  filter?: string;
  children: React.ReactNode;
}

/**
 * Virtual 2.5D SVG Camera projecting world coordinates onto the 720x1280 vertical canvas
 * with subtle organic handheld micro-drift, camera shake, and automatic live PBR Material Defs!
 */
export const Camera: React.FC<CameraProps> = ({ state, filter, children }) => {
  const frame = useCurrentFrame();
  const shakeAmp = state.shake ?? 0;
  const sx = shakeAmp > 0 ? detNoise(frame * 1.7 + 3) * shakeAmp : 0;
  const sy = shakeAmp > 0 ? detNoise(frame * 2.3 + 19) * shakeAmp : 0;
  // Ultra-subtle cinematic living camera micro-float (~0.8px)
  const floatX = Math.sin(frame * 0.035) * 0.9;
  const floatY = Math.cos(frame * 0.028) * 0.7;
  const rot = state.rotate ?? 0;

  const transform = `translate(${VIEW_W / 2 + sx + floatX}, ${VIEW_H / 2 + sy + floatY}) scale(${state.zoom}) rotate(${rot}) translate(${-state.cx}, ${-state.cy})`;

  return (
    <CameraContext.Provider value={state}>
      <svg
        width={VIEW_W}
        height={VIEW_H}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        style={{
          display: 'block',
          width: VIEW_W,
          height: VIEW_H,
          filter,
          overflow: 'hidden',
        }}
      >
        <g transform={transform}>
          <PbrWorldDefs />
          {children}
        </g>
      </svg>
    </CameraContext.Provider>
  );
};
