import React from 'react';
import { FaceConfig } from '../../engine/types';
import { PALETTE } from '../../engine/palette';
import { clamp } from '../../engine/math';

const INK = PALETTE.ink;

interface FaceProps {
  config?: FaceConfig;
  /** 2.5D horizontal head-turn offset in px */
  turnOffset?: number;
  /** Enable @viralclipstv Vinyl Chibi sculpted button nose, warm iris accent & soft natural blush */
  vinylStyle?: boolean;
  noseColor?: string;
  eyeAccent?: string;
  inkColor?: string;
}

export const Face: React.FC<FaceProps> = ({
  config = {},
  turnOffset = 0,
  vinylStyle = false,
  noseColor = '#E6A684',
  eyeAccent = '#5A3A28',
  inkColor = INK,
}) => {
  const {
    eyes = 'normal',
    brows = 'none',
    mouth = 'smile',
    zipProgress = 1,
    blush = 0,
    glasses = false,
    glassesGlint = 0.35,
    mustache = false,
    sweat = false,
    steam = false,
    lookX = 0,
    lookY = 0,
    blink = 0,
    frame = 0,
  } = config;

  const eyeY = -8 + lookY;
  // Subtle perspective foreshortening when head turns in 2.5D!
  const spread = 27 * (1 - Math.abs(turnOffset) * 0.008);
  const lx = -spread + lookX + turnOffset;
  const rx = spread + lookX + turnOffset;

  const isBlinkable =
    eyes === 'normal' ||
    eyes === 'squint' ||
    eyes === 'skeptical' ||
    eyes === 'sad' ||
    eyes === 'sideRight' ||
    eyes === 'sideLeft';
  const effectiveBlink = isBlinkable ? clamp(blink, 0, 1) : 0;

  const renderEyes = () => {
    if (effectiveBlink > 0.65) {
      return (
        <g fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round">
          <path d={`M ${lx - 13} ${eyeY + 2} Q ${lx} ${eyeY + 8} ${lx + 13} ${eyeY + 2}`} />
          <path d={`M ${rx - 13} ${eyeY + 2} Q ${rx} ${eyeY + 8} ${rx + 13} ${eyeY + 2}`} />
        </g>
      );
    }

    const blinkScaleY = 1 - effectiveBlink * 0.85;

    switch (eyes) {
      case 'wide':
        return (
          <g>
            {/* Left wide eye with subtle 3D eyeball shading & catchlight */}
            <circle cx={lx} cy={eyeY} r={21} fill="#FFFFFF" stroke={INK} strokeWidth={5.2} />
            <path d={`M ${lx - 18} ${eyeY - 8} A 20 20 0 0 1 ${lx + 18} ${eyeY - 8}`} fill="none" stroke="#D8D6E0" strokeWidth={5} opacity={0.55} />
            <circle cx={lx + lookX * 0.35} cy={eyeY + lookY * 0.3} r={7.2} fill={INK} />
            <circle cx={lx + lookX * 0.35 - 2.4} cy={eyeY + lookY * 0.3 - 2.6} r={2.4} fill="#FFFFFF" />

            {/* Right wide eye */}
            <circle cx={rx} cy={eyeY} r={21} fill="#FFFFFF" stroke={INK} strokeWidth={5.2} />
            <path d={`M ${rx - 18} ${eyeY - 8} A 20 20 0 0 1 ${rx + 18} ${eyeY - 8}`} fill="none" stroke="#D8D6E0" strokeWidth={5} opacity={0.55} />
            <circle cx={rx + lookX * 0.35} cy={eyeY + lookY * 0.3} r={7.2} fill={INK} />
            <circle cx={rx + lookX * 0.35 - 2.4} cy={eyeY + lookY * 0.3 - 2.6} r={2.4} fill="#FFFFFF" />
          </g>
        );

      case 'skeptical':
        return (
          <g transform={`translate(0, ${eyeY}) scale(1, ${blinkScaleY}) translate(0, ${-eyeY})`}>
            <rect x={lx - 17} y={eyeY - 6} width={34} height={9.5} rx={4.8} fill={INK} />
            <circle cx={lx + 2} cy={eyeY + 6} r={7.8} fill={INK} />
            <circle cx={lx - 0.5} cy={eyeY + 3.5} r={2.3} fill="#FFFFFF" opacity={0.85} />

            <rect x={rx - 17} y={eyeY - 9} width={34} height={9.5} rx={4.8} fill={INK} />
            <circle cx={rx - 1} cy={eyeY + 3} r={7.8} fill={INK} />
            <circle cx={rx - 3.5} cy={eyeY + 0.5} r={2.3} fill="#FFFFFF" opacity={0.85} />
          </g>
        );

      case 'squint':
        return (
          <g transform={`translate(0, ${eyeY}) scale(1, ${blinkScaleY}) translate(0, ${-eyeY})`}>
            <rect x={lx - 15} y={eyeY - 4} width={30} height={8.5} rx={4} fill={INK} />
            <circle cx={lx + 2} cy={eyeY + 5} r={6.8} fill={INK} />
            <circle cx={lx} cy={eyeY + 2.8} r={2} fill="#FFFFFF" opacity={0.85} />
            <ellipse cx={rx} cy={eyeY + 1} rx={8} ry={12.5} fill={INK} />
            <circle cx={rx - 2.4} cy={eyeY - 3.5} r={2.8} fill="#FFFFFF" opacity={0.9} />
          </g>
        );

      case 'happyArc':
        return (
          <g fill="none" stroke={INK} strokeWidth={9.2} strokeLinecap="round">
            <path d={`M ${lx - 15} ${eyeY + 5} Q ${lx} ${eyeY - 15} ${lx + 15} ${eyeY + 5}`} />
            <path d={`M ${rx - 15} ${eyeY + 5} Q ${rx} ${eyeY - 15} ${rx + 15} ${eyeY + 5}`} />
          </g>
        );

      case 'closedLine':
        return (
          <g fill={INK}>
            <rect x={lx - 15} y={eyeY - 3} width={30} height={8.5} rx={4.2} />
            <rect x={rx - 15} y={eyeY - 3} width={30} height={8.5} rx={4.2} />
          </g>
        );

      case 'winkRight':
        return (
          <g>
            <path
              d={`M ${lx - 15} ${eyeY + 5} Q ${lx} ${eyeY - 15} ${lx + 15} ${eyeY + 5}`}
              fill="none"
              stroke={INK}
              strokeWidth={9.2}
              strokeLinecap="round"
            />
            <path
              d={`M ${rx - 14} ${eyeY + 3} Q ${rx} ${eyeY - 8} ${rx + 14} ${eyeY + 3}`}
              fill="none"
              stroke={INK}
              strokeWidth={8.5}
              strokeLinecap="round"
            />
          </g>
        );

      case 'winkLeft':
        return (
          <g>
            <rect x={lx - 15} y={eyeY - 3} width={30} height={8.5} rx={4.2} fill={INK} />
            <ellipse cx={rx} cy={eyeY} rx={8} ry={12.5} fill={INK} />
            <circle cx={rx - 2.4} cy={eyeY - 4} r={2.8} fill="#FFFFFF" opacity={0.9} />
          </g>
        );

      case 'angry':
        return (
          <g>
            <ellipse cx={lx} cy={eyeY + 4} rx={8} ry={11.5} fill={INK} />
            <circle cx={lx - 2.4} cy={eyeY + 0.5} r={2.5} fill="#FFFFFF" opacity={0.85} />
            <ellipse cx={rx} cy={eyeY + 4} rx={8} ry={11.5} fill={INK} />
            <circle cx={rx - 2.4} cy={eyeY + 0.5} r={2.5} fill="#FFFFFF" opacity={0.85} />
          </g>
        );

      case 'xPain':
        return (
          <g fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
            <polyline points={`${lx - 13},${eyeY - 11} ${lx + 9},${eyeY} ${lx - 13},${eyeY + 11}`} />
            <polyline points={`${rx + 13},${eyeY - 11} ${rx - 9},${eyeY} ${rx + 13},${eyeY + 11}`} />
          </g>
        );

      case 'sad':
        return (
          <g transform={`translate(0, ${eyeY + 6}) scale(1, ${blinkScaleY}) translate(0, ${-(eyeY + 6)})`}>
            <circle cx={lx} cy={eyeY + 6} r={8.5} fill={INK} />
            {/* Glossy watery sad eye catchlight! */}
            <circle cx={lx - 2.6} cy={eyeY + 3} r={2.8} fill="#FFFFFF" opacity={0.95} />
            <circle cx={lx + 2.5} cy={eyeY + 8.5} r={1.4} fill="#CBEBFF" opacity={0.8} />

            <circle cx={rx} cy={eyeY + 6} r={8.5} fill={INK} />
            <circle cx={rx - 2.6} cy={eyeY + 3} r={2.8} fill="#FFFFFF" opacity={0.95} />
            <circle cx={rx + 2.5} cy={eyeY + 8.5} r={1.4} fill="#CBEBFF" opacity={0.8} />
          </g>
        );

      case 'sideRight':
      case 'sideLeft': {
        const dx = eyes === 'sideRight' ? 10 : -10;
        return (
          <g transform={`translate(0, ${eyeY}) scale(1, ${blinkScaleY}) translate(0, ${-eyeY})`}>
            <ellipse cx={lx + dx} cy={eyeY} rx={8} ry={12.5} fill={INK} />
            <circle cx={lx + dx - 2.2} cy={eyeY - 4} r={2.6} fill="#FFFFFF" opacity={0.9} />
            <ellipse cx={rx + dx} cy={eyeY} rx={8} ry={12.5} fill={INK} />
            <circle cx={rx + dx - 2.2} cy={eyeY - 4} r={2.6} fill="#FFFFFF" opacity={0.9} />
          </g>
        );
      }

      case 'normal':
      default:
        return (
          <g transform={`translate(0, ${eyeY}) scale(1, ${blinkScaleY}) translate(0, ${-eyeY})`}>
            <ellipse cx={lx} cy={eyeY} rx={vinylStyle ? 9.4 : 9.0} ry={vinylStyle ? 14.5 : 14.6} fill={inkColor} />
            {vinylStyle && (
              <ellipse cx={lx} cy={eyeY + 4.8} rx={5.8} ry={5.2} fill={eyeAccent} opacity={0.72} />
            )}
            <circle cx={lx - 2.8} cy={eyeY - 5.0} r={vinylStyle ? 3.5 : 3.4} fill="#FFFFFF" opacity={0.96} />
            <circle cx={lx + 2.4} cy={eyeY + 4.6} r={vinylStyle ? 1.7 : 1.5} fill="#FFFFFF" opacity={0.72} />

            <ellipse cx={rx} cy={eyeY} rx={vinylStyle ? 9.4 : 9.0} ry={vinylStyle ? 14.5 : 14.6} fill={inkColor} />
            {vinylStyle && (
              <ellipse cx={rx} cy={eyeY + 4.8} rx={5.8} ry={5.2} fill={eyeAccent} opacity={0.72} />
            )}
            <circle cx={rx - 2.8} cy={eyeY - 5.0} r={vinylStyle ? 3.5 : 3.4} fill="#FFFFFF" opacity={0.96} />
            <circle cx={rx + 2.4} cy={eyeY + 4.6} r={vinylStyle ? 1.7 : 1.5} fill="#FFFFFF" opacity={0.72} />
          </g>
        );
    }
  };

  const renderBrows = () => {
    const by = eyeY - 22;
    switch (brows) {
      case 'none':
        return null;
      case 'neutral':
        return (
          <g stroke={INK} strokeWidth={7.5} strokeLinecap="round">
            <line x1={lx - 13} y1={by} x2={lx + 12} y2={by} />
            <line x1={rx - 12} y1={by} x2={rx + 13} y2={by} />
          </g>
        );
      case 'raised':
        return (
          <g fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round">
            <path d={`M ${lx - 14} ${by - 2} Q ${lx} ${by - 13} ${lx + 13} ${by - 2}`} />
            <path d={`M ${rx - 13} ${by - 2} Q ${rx} ${by - 13} ${rx + 14} ${by - 2}`} />
          </g>
        );
      case 'furrowed':
        return (
          <g stroke={INK} strokeWidth={8.5} strokeLinecap="round">
            <line x1={lx - 14} y1={by - 4} x2={lx + 14} y2={by + 9} />
            <line x1={rx - 14} y1={by + 9} x2={rx + 14} y2={by - 4} />
          </g>
        );
      case 'sad':
        return (
          <g stroke={INK} strokeWidth={8} strokeLinecap="round">
            <line x1={lx - 14} y1={by + 11} x2={lx + 12} y2={by} />
            <line x1={rx - 12} y1={by} x2={rx + 14} y2={by + 11} />
          </g>
        );
      case 'skeptical':
        return (
          <g stroke={INK} strokeWidth={8} strokeLinecap="round">
            <line x1={lx - 14} y1={by + 5} x2={lx + 14} y2={by + 5} />
            <path d={`M ${rx - 13} ${by - 2} Q ${rx} ${by - 11} ${rx + 13} ${by - 3}`} fill="none" />
          </g>
        );
      case 'skepticalRight':
        return (
          <g stroke={INK} strokeWidth={8} strokeLinecap="round">
            <path d={`M ${lx - 13} ${by - 2} Q ${lx} ${by - 11} ${lx + 13} ${by - 3}`} fill="none" />
            <line x1={rx - 14} y1={by + 5} x2={rx + 14} y2={by + 5} />
          </g>
        );
      case 'pacoWhite':
        return (
          <g>
            <ellipse cx={lx} cy={by - 3} rx={16.5} ry={6} fill="#EDEBF0" stroke={INK} strokeWidth={3.2} transform={`rotate(-6 ${lx} ${by - 3})`} />
            <ellipse cx={rx} cy={by - 3} rx={16.5} ry={6} fill="#EDEBF0" stroke={INK} strokeWidth={3.2} transform={`rotate(6 ${rx} ${by - 3})`} />
          </g>
        );
      case 'pacoAngry':
        return (
          <g>
            <ellipse cx={lx} cy={by + 2} rx={17.5} ry={6} fill="#EDEBF0" stroke={INK} strokeWidth={3.5} transform={`rotate(20 ${lx} ${by + 2})`} />
            <ellipse cx={rx} cy={by + 2} rx={17.5} ry={6} fill="#EDEBF0" stroke={INK} strokeWidth={3.5} transform={`rotate(-20 ${rx} ${by + 2})`} />
          </g>
        );
    }
  };

  const renderMouth = () => {
    const my = 28 + lookY * 0.4;
    const mx = lookX * 0.5 + turnOffset * 0.92;
    switch (mouth) {
      case 'none':
        return null;
      case 'smile':
        return (
          <path
            d={`M ${mx - 20} ${my - 4} Q ${mx} ${my + 15} ${mx + 20} ${my - 4}`}
            fill="none"
            stroke={INK}
            strokeWidth={8.8}
            strokeLinecap="round"
          />
        );
      case 'bigSmile':
        return (
          <g transform={`translate(${mx}, ${my - 5})`}>
            <defs>
              <linearGradient id="mouthCavity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1E141C" />
                <stop offset="100%" stopColor="#4A1E2A" />
              </linearGradient>
            </defs>
            <path
              d="M -34 0 C -34 30, -15 38, 0 38 C 15 38, 34 30, 34 0 Z"
              fill="url(#mouthCavity)"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            {/* Clean gleaming upper teeth band */}
            <path d="M -28 2 L 28 2 L 24 10 Q 0 13 -24 10 Z" fill="#FAF8F6" opacity={0.92} />
            {/* Soft warm 3D tongue */}
            <path d="M -18 30 Q 0 17 18 30 Q 0 37 -18 30 Z" fill="#D95D6C" />
            <ellipse cx={-4} cy={27} rx={7} ry={2.5} fill="#F294A0" opacity={0.55} />
          </g>
        );
      case 'openO':
        return (
          <g>
            <ellipse cx={mx} cy={my + 2} rx={12} ry={15} fill="#2A1620" stroke={INK} strokeWidth={3.5} />
            <ellipse cx={mx} cy={my + 10} rx={7} ry={4.5} fill="#B84B5A" opacity={0.75} />
          </g>
        );
      case 'shoutO':
        return (
          <g>
            <ellipse cx={mx} cy={my + 4} rx={16.5} ry={21} fill="#28141E" stroke={INK} strokeWidth={4} />
            <path d={`M ${mx - 11} ${my - 11} Q ${mx} ${my - 7} ${mx + 11} ${my - 11}`} stroke="#FAF8F6" strokeWidth={4.5} strokeLinecap="round" />
            <ellipse cx={mx} cy={my + 15} rx={10} ry={6} fill="#D65666" />
          </g>
        );
      case 'smallO':
        return <ellipse cx={mx} cy={my + 1} rx={9.5} ry={11.5} fill="#2A1620" stroke={INK} strokeWidth={3} />;
      case 'flat':
        return <line x1={mx - 16} y1={my + 2} x2={mx + 16} y2={my + 2} stroke={INK} strokeWidth={8.8} strokeLinecap="round" />;
      case 'frown':
      case 'sadArc':
        return (
          <path
            d={`M ${mx - 16} ${my + 10} Q ${mx} ${my - 5} ${mx + 16} ${my + 10}`}
            fill="none"
            stroke={INK}
            strokeWidth={8.5}
            strokeLinecap="round"
          />
        );
      case 'smirk':
        return (
          <path
            d={`M ${mx - 10} ${my} Q ${mx + 4} ${my + 8} ${mx + 16} ${my - 2}`}
            fill="none"
            stroke={INK}
            strokeWidth={8.8}
            strokeLinecap="round"
          />
        );
      case 'smirkLeft':
        return (
          <path
            d={`M ${mx - 18} ${my + 1} Q ${mx - 6} ${my + 9} ${mx + 7} ${my + 3}`}
            fill="none"
            stroke={INK}
            strokeWidth={8.8}
            strokeLinecap="round"
          />
        );
      case 'zipping':
      case 'zipped': {
        const p = mouth === 'zipped' ? 1 : zipProgress;
        const x1 = mx - 25;
        const x2 = x1 + 50 * p;
        const teethCount = Math.max(1, Math.floor(p * 7));
        return (
          <g>
            <line x1={x1} y1={my + 2} x2={mx + 25} y2={my + 2} stroke={INK} strokeWidth={5.2} strokeLinecap="round" />
            {Array.from({ length: teethCount }).map((_, i) => {
              const tx = x1 + 5 + i * 7;
              return (
                <line key={i} x1={tx} y1={my - 5.5} x2={tx} y2={my + 9.5} stroke="#B8BFC8" strokeWidth={3.6} strokeLinecap="round" />
              );
            })}
            {/* Metallic 3D zipper slider pull-tab */}
            <g transform={`translate(${x2}, ${my + 2})`}>
              <rect x={-5.5} y={-6} width={11} height={19} rx={3.5} fill="#DCE2EA" stroke={INK} strokeWidth={2.8} />
              <circle cx={0} cy={6} r={2.2} fill={INK} />
            </g>
          </g>
        );
      }
      case 'gritted':
        return (
          <g transform={`translate(${mx}, ${my + 2})`}>
            <rect x={-26} y={-13} width={52} height={26} rx={10} fill="#FAF8F6" stroke={INK} strokeWidth={4.5} />
            <line x1={-24} y1={0} x2={24} y2={0} stroke={INK} strokeWidth={3} />
            {[-12, 0, 12].map((tx) => (
              <line key={tx} x1={tx} y1={-12} x2={tx} y2={12} stroke={INK} strokeWidth={2.8} />
            ))}
          </g>
        );
      case 'sneezePuff':
        return (
          <g transform={`translate(${mx}, ${my + 2})`}>
            <rect x={-22} y={-12} width={44} height={24} rx={10} fill="#FAF8F6" stroke={INK} strokeWidth={4.2} />
            <line x1={-20} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={2.8} />
            {[-9, 0, 9].map((tx) => (
              <line key={tx} x1={tx} y1={-10} x2={tx} y2={10} stroke={INK} strokeWidth={2.4} />
            ))}
          </g>
        );
      case 'biteFist':
        return (
          <g transform={`translate(${mx}, ${my + 4})`}>
            <circle cx={0} cy={8} r={17} fill={INK} />
            <ellipse cx={-4} cy={3} rx={5} ry={3} fill="#4A4252" opacity={0.55} />
            <path d="M -22 -2 Q 0 11 22 -2" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <g>
      <defs>
        {/* Soft feathered rosy cheek blush */}
        <radialGradient id="softBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F898A8" stopOpacity="0.92" />
          <stop offset="65%" stopColor="#F8B0BC" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#F8B0BC" stopOpacity="0" />
        </radialGradient>
        {/* Glassy sweat droplet gradient */}
        <radialGradient id="sweatGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#E4F7FF" />
          <stop offset="55%" stopColor="#7FD0FA" />
          <stop offset="100%" stopColor="#3B9FE0" />
        </radialGradient>
      </defs>

      {/* Soft rosy puffed cheeks */}
      {blush > 0.05 && (
        <g opacity={blush}>
          <circle cx={-52 + turnOffset * 0.85} cy={22} r={24} fill="url(#softBlush)" />
          <path d={`M ${-58 + turnOffset * 0.85} 12 Q ${-67 + turnOffset * 0.85} 22 ${-57 + turnOffset * 0.85} 34`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <circle cx={52 + turnOffset * 0.85} cy={22} r={24} fill="url(#softBlush)" />
          <path d={`M ${58 + turnOffset * 0.85} 12 Q ${67 + turnOffset * 0.85} 22 ${57 + turnOffset * 0.85} 34`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      )}

      {renderEyes()}
      {renderBrows()}

      {/* Paco's glossy 3D eyeglasses with subtle teal lens tint & specular glint */}
      {glasses && (
        <g>
          <ellipse cx={lx} cy={eyeY + 12} rx={17} ry={11.5} fill="rgba(210, 238, 255, 0.34)" stroke={INK} strokeWidth={4.5} />
          <ellipse cx={rx} cy={eyeY + 12} rx={17} ry={11.5} fill="rgba(210, 238, 255, 0.34)" stroke={INK} strokeWidth={4.5} />
          <line x1={lx + 17} y1={eyeY + 11} x2={rx - 17} y2={eyeY + 11} stroke={INK} strokeWidth={4.2} />
          {/* Diagonal lens specular sheen */}
          {glassesGlint > 0 && (
            <g stroke="#FFFFFF" strokeWidth={3.2} strokeLinecap="round" opacity={0.75 * glassesGlint}>
              <line x1={lx - 8} y1={eyeY + 17} x2={lx + 3} y2={eyeY + 6} />
              <line x1={rx - 8} y1={eyeY + 17} x2={rx + 3} y2={eyeY + 6} />
            </g>
          )}
        </g>
      )}

      {/* Vinyl Chibi Signature: Soft warm natural cheek tint + adorable 3D sculpted button nose! */}
      {vinylStyle && (
        <g>
          {/* Delicate warm rose flush built naturally into lower cheeks */}
          <ellipse cx={-48 + turnOffset * 0.85} cy={14} rx={16} ry={10} fill="#FF7B78" opacity={Math.max(0.22, blush * 0.55)} />
          <ellipse cx={48 + turnOffset * 0.85} cy={14} rx={16} ry={10} fill="#FF7B78" opacity={Math.max(0.22, blush * 0.55)} />
          {/* 3D button nose anchoring 2.5D head-turn parallax */}
          {!mustache && (
            <g transform={`translate(${(turnOffset * 1.18 + lookX * 0.25).toFixed(1)}, ${(8 + lookY * 0.2).toFixed(1)})`}>
              <ellipse cx={0} cy={3.2} rx={8.2} ry={5.4} fill={inkColor} opacity={0.22} />
              <ellipse cx={0} cy={0} rx={8.5} ry={5.8} fill={noseColor} stroke={inkColor} strokeWidth={2.4} />
              <ellipse cx={-2.4} cy={-1.8} rx={2.8} ry={1.4} fill="#FFFFFF" opacity={0.68} />
            </g>
          )}
        </g>
      )}

      {/* Neighbor's sculpted curly mustache */}
      {mustache && (
        <path
          d={`M ${-25 + turnOffset} 14 Q ${-12 + turnOffset} 25 ${turnOffset} 14 Q ${12 + turnOffset} 25 ${25 + turnOffset} 14`}
          fill="none"
          stroke="#5C3A24"
          strokeWidth={8.5}
          strokeLinecap="round"
        />
      )}

      {renderMouth()}

      {/* 3D Glossy sweat drops with bob animation */}
      {sweat && (
        <g>
          {[
            { x: -88, y: -16 + (frame % 16) * 0.9 },
            { x: 88, y: -12 + ((frame + 8) % 16) * 0.9 },
          ].map((s, i) => (
            <g key={i} transform={`translate(${s.x}, ${s.y})`}>
              <path
                d="M 0 -14 Q -11 2 0 10 Q 11 2 0 -14 Z"
                fill="url(#sweatGrad)"
                stroke={INK}
                strokeWidth={2.8}
              />
              <ellipse cx={-3} cy={1} rx={2.2} ry={4} fill="#FFFFFF" opacity={0.85} />
            </g>
          ))}
        </g>
      )}

      {/* Cartoon anger steam puffs blasting from ears! */}
      {steam && (
        <g>
          {[-1, 1].map((side) => {
            const cyc = ((frame + (side > 0 ? 9 : 0)) % 18) / 18;
            const px = side * (98 + cyc * 46);
            const py = -12 - cyc * 34;
            const r = 10 + cyc * 14;
            const op = (1 - cyc) * 0.85;
            return (
              <g key={side} opacity={op}>
                <circle cx={px} cy={py} r={r} fill="#FFFFFF" stroke={INK} strokeWidth={2.6} />
                <circle cx={px + side * 10} cy={py - 8} r={r * 0.72} fill="#F4F0F4" />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};
