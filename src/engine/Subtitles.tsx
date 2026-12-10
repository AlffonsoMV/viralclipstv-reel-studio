import React from 'react';
import { useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Montserrat';
import { SubtitleCue } from './types';
import { PALETTE } from './palette';
import { clamp, easeOutBack } from './math';

const { fontFamily } = loadFont('normal', {
  weights: ['700', '800'],
  subsets: ['latin', 'latin-ext'],
});

interface SubtitlesProps {
  cues: SubtitleCue[];
  /** Vertical center position in px (default 888 on 1280px height) */
  y?: number;
  fontSize?: number;
}

export const Subtitles: React.FC<SubtitlesProps> = ({
  cues,
  y = 888,
  fontSize = 46,
}) => {
  const frame = useCurrentFrame();
  const active = cues.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const localF = frame - active.startFrame;
  const popT = clamp(localF / 4, 0, 1);
  const scale = 0.92 + 0.08 * easeOutBack(popT);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: y - fontSize * 0.72,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize,
          lineHeight: 1.15,
          letterSpacing: '-0.015em',
          transform: `scale(${scale})`,
          textAlign: 'center',
          padding: '0 28px',
          whiteSpace: 'pre-wrap',
          filter: 'drop-shadow(0px 4px 6px rgba(0, 0, 0, 0.55))',
        }}
      >
        {active.words.map((w, i) => (
          <React.Fragment key={i}>
            {i > 0 ? ' ' : ''}
            <span
              style={{
                color: w.highlight ? PALETTE.subtitleYellow : PALETTE.subtitleWhite,
                WebkitTextStroke: '11px #140F16',
                paintOrder: 'stroke fill',
                display: 'inline-block',
              }}
            >
              {w.text}
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
