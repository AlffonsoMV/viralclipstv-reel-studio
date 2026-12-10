import React from 'react';
import { clamp, easeOut, easeOutBack } from './math';

export type SceneTransition = 'cut' | 'zoomIn' | 'zoomOut' | 'slideUp' | 'flash';

export interface SceneCutProps {
  frame: number;
  from: number;
  to: number;
  transition?: SceneTransition;
  transitionFrames?: number;
  children: (localFrame: number, duration: number, progress: number) => React.ReactNode;
}

/**
 * High-energy @unminutodeporques-style Scene Cut Wrapper:
 * Automatically mounts a scene only during [from, to), passes localFrame & normalized progress,
 * and applies snappy 6-frame kinetic transitions (zoom-punch, slide-up, white flash, or hard cut).
 */
export const SceneCut: React.FC<SceneCutProps> = ({
  frame,
  from,
  to,
  transition = 'cut',
  transitionFrames = 7,
  children,
}) => {
  if (frame < from || frame >= to) return null;
  const localFrame = frame - from;
  const duration = Math.max(1, to - from);
  const progress = clamp(localFrame / duration, 0, 1);
  const tIn = clamp(localFrame / transitionFrames, 0, 1);

  let transform = '';
  if (transition === 'zoomIn') {
    const s = 0.88 + 0.12 * easeOutBack(tIn);
    transform = `translate(360, 640) scale(${s.toFixed(4)}) translate(-360, -640)`;
  } else if (transition === 'zoomOut') {
    const s = 1.14 - 0.14 * easeOut(tIn);
    transform = `translate(360, 640) scale(${s.toFixed(4)}) translate(-360, -640)`;
  } else if (transition === 'slideUp') {
    const dy = (1 - easeOut(tIn)) * 90;
    transform = `translate(0, ${dy.toFixed(1)})`;
  }

  const flashOp = transition === 'flash' ? Math.max(0, 1 - localFrame / 6) * 0.55 : 0;

  return (
    <g transform={transform || undefined}>
      {children(localFrame, duration, progress)}
      {flashOp > 0.01 && (
        <rect x={-120} y={-120} width={960} height={1520} fill="#FFFFFF" opacity={flashOp} />
      )}
    </g>
  );
};
