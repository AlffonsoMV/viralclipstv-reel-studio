import React from 'react';
import { VIEW_W, VIEW_H } from '../../engine/Camera';
import { PALETTE } from '../../engine/palette';
import { clamp, easeInOut, easeOut, easeOutBack } from '../../engine/math';
import { WaxSeal, AceptoCard } from '../props/WaxEnvelope';
import { MarketStall } from './MarketStall';
import { Camera } from '../../engine/Camera';

const INK = PALETTE.ink;

interface EnvelopeStageProps {
  localFrame: number;
  word?: string;
}

/**
 * Macro 2.5D Close-Up Stage with depth-of-field bokeh, sweeping metallic gold foil light glint,
 * organic fractured 3D wax seal, and embossed cotton-paper "Acepto" reveal.
 */
export const EnvelopeStage: React.FC<EnvelopeStageProps> = ({
  localFrame,
  word = 'Acepto',
}) => {
  const sealSplit = easeOut(clamp((localFrame - 24) / 14, 0, 1));
  const flapOpen = easeInOut(clamp((localFrame - 26) / 16, 0, 1));
  const cardRise = easeOut(clamp((localFrame - 42) / 34, 0, 1));
  const camZoom =
    localFrame < 48
      ? 1 + easeInOut(clamp(localFrame / 48, 0, 1)) * 0.18
      : 1.18 + easeInOut(clamp((localFrame - 48) / 42, 0, 1)) * 0.78;
  const camY =
    localFrame < 48
      ? 0
      : easeInOut(clamp((localFrame - 48) / 42, 0, 1)) * 215;

  const sparklePulse =
    localFrame >= 92
      ? easeOutBack(clamp((localFrame - 92) / 14, 0, 1)) *
        (0.85 + 0.15 * Math.sin((localFrame - 92) * 0.25))
      : 0;

  // Animated diagonal metallic gold specular sheen sweeping across the envelope & card!
  const foilSweep = ((localFrame * 9) % 720) - 180;

  const envW = 410;
  const envH = 264;
  const envCx = 360;
  const envCy = 700;
  const cardY = envCy - 18 - cardRise * 195;

  return (
    <div
      style={{
        position: 'relative',
        width: VIEW_W,
        height: VIEW_H,
        overflow: 'hidden',
        background: '#111632',
      }}
    >
      {/* Creamy optical Depth-of-Field blurred night Frutas Óscar stall background */}
      <div
        style={{
          position: 'absolute',
          inset: -28,
          filter: 'blur(11px) brightness(0.76) saturate(1.12)',
          transform: 'scale(1.08)',
        }}
      >
        <Camera state={{ cx: 300, cy: 520, zoom: 1.05 }}>
          <MarketStall
            variant="oscar"
            calendarDay={30}
            radioPlaying={false}
            showLightbulb
            bulbLit
          />
        </Camera>
      </div>

      {/* Macro foreground SVG */}
      <svg
        width={VIEW_W}
        height={VIEW_H}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <linearGradient id="macroEnvBody3D" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#353248" />
            <stop offset="50%" stopColor={PALETTE.envelopeDark} />
            <stop offset="100%" stopColor="#161422" />
          </linearGradient>
          <linearGradient id="macroGoldFoil" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF2B0" />
            <stop offset="45%" stopColor="#E6BD42" />
            <stop offset="100%" stopColor="#9E7416" />
          </linearGradient>
          <clipPath id="envelopePocketClip">
            <rect x={0} y={0} width={VIEW_W} height={envCy - envH / 2 + 12} />
          </clipPath>
          <clipPath id="macroEnvClip">
            <rect x={envCx - envW / 2} y={envCy - envH / 2} width={envW} height={envH} rx={5} />
          </clipPath>
        </defs>

        <g
          transform={`translate(${VIEW_W / 2}, ${VIEW_H / 2 + camY}) scale(${camZoom}) translate(${-VIEW_W / 2}, ${-VIEW_H / 2})`}
        >
          {/* TopHatMan's 3D-highlighted stick arms holding envelope */}
          <line x1={envCx - envW / 2 - 4} y1={envCy + 20} x2={envCx - envW / 2 - 42} y2={1320} stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <line x1={envCx + envW / 2 + 4} y1={envCy + 20} x2={envCx + envW / 2 + 42} y2={1320} stroke={INK} strokeWidth={13} strokeLinecap="round" />

          {/* Deep soft shadow behind envelope */}
          <rect x={envCx - envW / 2 + 10} y={envCy - envH / 2 + 16} width={envW} height={envH} rx={8} fill="#080A18" opacity={0.45} />

          {/* Dark cavity inside envelope */}
          <rect x={envCx - envW / 2} y={envCy - envH / 2} width={envW} height={envH} rx={6} fill="#181624" stroke={INK} strokeWidth={5} />

          {/* Opened upper flap */}
          {flapOpen > 0.01 && (
            <polygon
              points={`${envCx - envW / 2 + 2},${envCy - envH / 2} ${envCx + envW / 2 - 2},${envCy - envH / 2} ${envCx},${envCy - envH / 2 - 148 * flapOpen}`}
              fill="#3A364E"
              stroke="url(#macroGoldFoil)"
              strokeWidth={3.6}
              strokeLinejoin="round"
            />
          )}

          {/* Rising Ivory & Gold "Acepto" Card */}
          <g clipPath={cardRise > 0 ? 'url(#envelopePocketClip)' : undefined}>
            {cardRise > 0.01 && (
              <AceptoCard
                x={envCx}
                y={cardY}
                width={384}
                height={235}
                text={word}
                sparkle={sparklePulse}
              />
            )}
          </g>

          {/* Front body of luxury matte-navy & gold-foil envelope */}
          <g>
            <rect x={envCx - envW / 2} y={envCy - envH / 2} width={envW} height={envH} rx={5} fill="url(#macroEnvBody3D)" stroke={INK} strokeWidth={5} />
            <rect x={envCx - envW / 2 + 12} y={envCy - envH / 2 + 12} width={envW - 24} height={envH - 24} fill="none" stroke="url(#macroGoldFoil)" strokeWidth={3.4} />
            <polyline
              points={`${envCx - envW / 2 + 12},${envCy + envH / 2 - 12} ${envCx},${envCy - 18} ${envCx + envW / 2 - 12},${envCy + envH / 2 - 12}`}
              fill="none"
              stroke="#4D4866"
              strokeWidth={3}
            />
            {/* Sweeping diagonal specular light glint across linen paper! */}
            <g clipPath="url(#macroEnvClip)">
              <rect x={envCx - envW / 2 + foilSweep} y={envCy - envH / 2 - 40} width={54} height={envH + 80} fill="#FFF5CC" opacity={0.07} transform={`skewX(-24)`} />
            </g>
          </g>

          {/* Closed flap folding open */}
          {flapOpen < 0.99 && (
            <polygon
              points={`${envCx - envW / 2 + 4},${envCy - envH / 2 + 4} ${envCx + envW / 2 - 4},${envCy - envH / 2 + 4} ${envCx},${envCy - envH / 2 + 148 * (1 - flapOpen)}`}
              fill="#353248"
              stroke="url(#macroGoldFoil)"
              strokeWidth={3.4}
              strokeLinejoin="round"
            />
          )}

          {/* Sculpted 3D Fracturing Wax Seal */}
          <WaxSeal
            x={envCx}
            y={envCy - envH / 2 + 72 - sealSplit * 28}
            scale={1.08}
            split={sealSplit}
          />

          {/* Gripping hands with subtle specular highlight */}
          <ellipse cx={envCx - envW / 2 - 4} cy={envCy + 20} rx={20} ry={18} fill={INK} />
          <ellipse cx={envCx - envW / 2 - 8} cy={envCy + 14} rx={7} ry={5} fill="#564E64" opacity={0.45} />
          <ellipse cx={envCx + envW / 2 + 4} cy={envCy + 20} rx={20} ry={18} fill={INK} />
          <ellipse cx={envCx + envW / 2} cy={envCy + 14} rx={7} ry={5} fill="#564E64" opacity={0.45} />
        </g>
      </svg>
    </div>
  );
};
