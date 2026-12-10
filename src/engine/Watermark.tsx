import React from 'react';
import { useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Montserrat';
import { WatermarkKeyframe } from './types';

const { fontFamily } = loadFont('normal', {
  weights: ['700'],
  subsets: ['latin'],
});

interface WatermarkProps {
  text: string;
  keyframes?: WatermarkKeyframe[];
  defaultX?: number;
  defaultY?: number;
  opacity?: number;
}

export const Watermark: React.FC<WatermarkProps> = ({
  text,
  keyframes,
  defaultX = 72,
  defaultY = 128,
  opacity = 0.58,
}) => {
  const frame = useCurrentFrame();
  if (!text) return null;

  let x = defaultX;
  let y = defaultY;
  let op = opacity;

  if (keyframes && keyframes.length > 0) {
    const active = keyframes.find((k) => frame >= k.startFrame && frame <= k.endFrame);
    if (active) {
      x = active.x;
      y = active.y;
      op = active.opacity ?? opacity;
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        fontFamily,
        fontWeight: 700,
        fontSize: 23,
        color: `rgba(255, 255, 255, ${op})`,
        WebkitTextStroke: '3.5px rgba(20, 15, 22, 0.55)',
        paintOrder: 'stroke fill',
        letterSpacing: '-0.01em',
        pointerEvents: 'none',
        zIndex: 45,
      }}
    >
      {text}
    </div>
  );
};
