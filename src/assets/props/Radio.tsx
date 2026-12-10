import React from 'react';
import { PALETTE } from '../../engine/palette';

interface RadioProps {
  x: number;
  y: number;
  scale?: number;
  playing?: boolean;
  frame?: number;
}

const INK = PALETTE.ink;

export const Radio: React.FC<RadioProps> = ({
  x,
  y,
  scale = 1,
  playing = true,
  frame = 0,
}) => {
  const pulse = playing ? 1 + Math.sin(frame * 0.38) * 0.018 : 1;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Contact shadow under radio feet */}
      <ellipse cx={64} cy={84} rx={62} ry={7} fill="#1E1414" opacity={0.28} />

      {/* Metallic chrome telescopic antenna */}
      <line x1={98} y1={4} x2={116} y2={-60} stroke={INK} strokeWidth={5.2} strokeLinecap="round" />
      <line x1={98} y1={4} x2={116} y2={-60} stroke="#D4DAE2" strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={116} cy={-60} r={4.5} fill="#E4EAF0" stroke={INK} strokeWidth={2.4} />

      {/* Radio Bakelite 3D body */}
      <g transform={`translate(64, 42) scale(${pulse}) translate(-64, -42)`}>
        <defs>
          <linearGradient id="radioBakelite3D" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5664E" />
            <stop offset="22%" stopColor="#E44C36" />
            <stop offset="82%" stopColor="#B83322" />
            <stop offset="100%" stopColor="#862114" />
          </linearGradient>
          <radialGradient id="dialGlow" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#FFF7C8" />
            <stop offset="100%" stopColor="#F2CE74" />
          </radialGradient>
        </defs>

        <rect
          x={0}
          y={0}
          width={128}
          height={82}
          rx={12}
          fill="url(#radioBakelite3D)"
          stroke={INK}
          strokeWidth={4}
        />
        {/* Glossy Bakelite top edge highlight */}
        <path d="M 12 6 L 116 6" stroke="#FFA896" strokeWidth={3.5} strokeLinecap="round" opacity={0.55} />

        {/* Recessed chrome bezel + slotted speaker grille */}
        <circle cx={38} cy={42} r={27} fill="#B8BFC8" stroke={INK} strokeWidth={3.2} />
        <circle cx={38} cy={42} r={23} fill={PALETTE.radioSpeaker} stroke="#8A8E96" strokeWidth={1.8} />
        {[-15, -7.5, 0, 7.5, 15].map((dx) => {
          const halfH = Math.sqrt(Math.max(0, 20.5 * 20.5 - dx * dx));
          return (
            <line
              key={dx}
              x1={38 + dx}
              y1={42 - halfH}
              x2={38 + dx}
              y2={42 + halfH}
              stroke={INK}
              strokeWidth={2}
              opacity={0.78}
            />
          );
        })}

        {/* Backlit amber tuning dial (glows warm when ON, turns cool dark glass when OFF!) */}
        <rect
          x={72}
          y={15}
          width={45}
          height={22}
          rx={4.5}
          fill={playing ? 'url(#dialGlow)' : '#8E949E'}
          stroke={INK}
          strokeWidth={2.8}
        />
        {/* Fine frequency scale ticks */}
        <line x1={77} y1={28} x2={112} y2={28} stroke={INK} strokeWidth={1.2} strokeDasharray="3 3" opacity={0.5} />
        {/* Red tuning needle */}
        <line x1={96} y1={17} x2={96} y2={35} stroke="#D62C28" strokeWidth={2.4} />
        {/* Glass reflection slash */}
        <line x1={76} y1={20} x2={84} y2={17} stroke="#FFFFFF" strokeWidth={2} opacity={0.65} strokeLinecap="round" />

        {/* Knurled 3D power / volume knob */}
        <circle cx={94} cy={56} r={11.5} fill="#2A222E" stroke={INK} strokeWidth={2.8} />
        <circle cx={94} cy={56} r={7.5} fill="#463C4D" />
        <circle cx={91} cy={53} r={2.4} fill="#968BA0" />
        {/* Tiny LED power indicator dot */}
        <circle cx={75} cy={56} r={3.2} fill={playing ? '#62F57A' : '#4D3C42'} stroke={INK} strokeWidth={1.5} />
      </g>

      {/* Pulsing acoustic wave arcs + floating musical notes when playing */}
      {playing && (
        <g>
          {/* Subtle sound ripple beside speaker */}
          <path
            d="M 134 22 Q 144 36 134 50"
            fill="none"
            stroke="#FFF4CC"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.45 + Math.sin(frame * 0.4) * 0.3}
          />
          {[0, 1].map((idx) => {
            const cycle = ((frame + idx * 24) % 48) / 48;
            const ny = -35 - cycle * 98;
            const nx = 115 + idx * 22 + Math.sin(cycle * Math.PI * 2) * 11;
            const op = cycle < 0.15 ? cycle / 0.15 : cycle > 0.75 ? (1 - cycle) / 0.25 : 1;
            return (
              <g key={idx} transform={`translate(${nx}, ${ny}) rotate(${Math.sin(cycle * 6) * 8}) scale(0.95)`} opacity={op}>
                {idx === 0 ? (
                  <g fill={INK}>
                    <ellipse cx={0} cy={14} rx={8} ry={6} transform="rotate(-20 0 14)" />
                    <rect x={5} y={-14} width={4} height={28} />
                    <path d="M 7 -14 Q 20 -10 17 2 Q 14 -6 7 -7 Z" />
                  </g>
                ) : (
                  <g fill={INK}>
                    <ellipse cx={-10} cy={16} rx={7} ry={5.5} transform="rotate(-20 -10 16)" />
                    <ellipse cx={12} cy={12} rx={7} ry={5.5} transform="rotate(-20 12 12)" />
                    <rect x={-5} y={-12} width={3.8} height={27} />
                    <rect x={17} y={-16} width={3.8} height={27} />
                    <polygon points="-5,-12 21,-16 21,-9 -5,-5" />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};
