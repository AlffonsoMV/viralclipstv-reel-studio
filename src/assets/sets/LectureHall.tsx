import React from 'react';
import { PALETTE } from '../../engine/palette';

const INK = PALETTE.ink;

export type LectureMood = 'golden' | 'dramatic' | 'spotlight';

export interface LectureHallProps {
  frame: number;
  mood?: LectureMood;
  /** X position of active stage spotlight in SVG world coordinates */
  spotlightX?: number;
  /** Intensity of chalkboard equations glow (0..1) */
  equationHighlight?: number;
}

/**
 * Reusable 2.5D University Auditorium / Lecture Hall Set:
 * - Warm oak wainscot paneling, arched gothic windows with sunlit dust shafts or dramatic theater dim
 * - Giant slate-green chalkboard with E=mc², relativity field equation & chalk ledge
 * - Warm brass wall sconces, polished oak lecture floor & wooden podium
 */
export const LectureHallBackdrop: React.FC<LectureHallProps> = ({
  frame,
  mood = 'golden',
  spotlightX = 360,
  equationHighlight = 0.25,
}) => {
  const isDramatic = mood === 'dramatic' || mood === 'spotlight';
  const wallTop = isDramatic ? '#2A233A' : '#58443A';
  const wallBot = isDramatic ? '#1C1728' : '#3C2C24';
  const floorTop = isDramatic ? '#2E222A' : '#6A4732';
  const floorBot = isDramatic ? '#16101A' : '#3E271A';
  const winGlow = isDramatic ? '#4E6CA8' : '#FFE4A6';
  const lampPulse = 0.92 + Math.sin(frame * 0.08) * 0.08;

  return (
    <g>
      <defs>
        <linearGradient id="lh-wall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={wallTop} />
          <stop offset="100%" stopColor={wallBot} />
        </linearGradient>
        <linearGradient id="lh-floor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={floorTop} />
          <stop offset="100%" stopColor={floorBot} />
        </linearGradient>
        <linearGradient id="lh-chalkboard" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#264C3F" />
          <stop offset="55%" stopColor="#1D3D33" />
          <stop offset="100%" stopColor="#142C24" />
        </linearGradient>
        <radialGradient id="lh-sconce" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF4C2" stopOpacity={0.9 * lampPulse} />
          <stop offset="45%" stopColor="#FFB84A" stopOpacity={0.38 * lampPulse} />
          <stop offset="100%" stopColor="#FF9624" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lh-spot" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFF7D6" stopOpacity={mood === 'spotlight' ? 0.42 : 0.24} />
          <stop offset="65%" stopColor="#FFD478" stopOpacity={mood === 'spotlight' ? 0.16 : 0.08} />
          <stop offset="100%" stopColor="#FFB848" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Main wood-paneled wall */}
      <rect x={-120} y={-100} width={960} height={1060} fill="url(#lh-wall)" />

      {/* Subtle architectural wood molding ribs */}
      {[-60, 40, 140, 240, 340, 440, 540, 640, 740].map((wx) => (
        <line key={wx} x1={wx} y1={-60} x2={wx} y2={940} stroke="#0E0A14" strokeWidth={3} opacity={0.22} />
      ))}

      {/* Tall Arched University Windows (left & right flanks) */}
      {[-35, 655].map((wx, idx) => (
        <g key={idx} transform={`translate(${wx}, 130)`}>
          <path
            d="M 0 380 L 0 90 A 50 50 0 0 1 100 90 L 100 380 Z"
            fill={winGlow}
            opacity={isDramatic ? 0.28 : 0.72}
            stroke={INK}
            strokeWidth={7}
          />
          {/* Window mullions */}
          <line x1={50} y1={40} x2={50} y2={380} stroke={INK} strokeWidth={5} />
          <line x1={0} y1={180} x2={100} y2={180} stroke={INK} strokeWidth={5} />
          <line x1={0} y1={280} x2={100} y2={280} stroke={INK} strokeWidth={5} />
        </g>
      ))}

      {/* Lower Oak Wainscoting */}
      <rect x={-120} y={660} width={960} height={290} fill={isDramatic ? '#241A24' : '#523424'} stroke={INK} strokeWidth={6} />
      <line x1={-120} y1={676} x2={840} y2={676} stroke="#A8784E" strokeWidth={4} opacity={0.45} />

      {/* Giant Slate-Green Chalkboard */}
      <g transform="translate(88, 225)">
        {/* Drop shadow */}
        <rect x={10} y={14} width={544} height={352} rx={12} fill="#0D0814" opacity={0.42} />
        {/* Wooden oak frame */}
        <rect x={-14} y={-14} width={572} height={380} rx={14} fill="#7B4E2D" stroke={INK} strokeWidth={8} />
        {/* Chalkboard slate */}
        <rect x={0} y={0} width={544} height={352} rx={6} fill="url(#lh-chalkboard)" stroke={INK} strokeWidth={5} />

        {/* Subtle chalk dust smudge */}
        <ellipse cx={270} cy={175} rx={210} ry={115} fill="#E4F2EA" opacity={0.055} />

        {/* Iconic Chalk Equations */}
        <g opacity={0.78 + equationHighlight * 0.22}>
          <text
            x={272}
            y={112}
            textAnchor="middle"
            fill="#F6FAF4"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontWeight="bold"
            fontSize={72}
          >
            E = mc²
          </text>
          {/* Chalk underline */}
          <path d="M 140 132 Q 272 124 404 134" fill="none" stroke="#F4DF8E" strokeWidth={4} strokeLinecap="round" opacity={0.85} />

          {/* Relativity Field Equation */}
          <text
            x={272}
            y={202}
            textAnchor="middle"
            fill="#DCEAE2"
            fontFamily="Georgia, serif"
            fontSize={30}
            opacity={0.82}
          >
            Rμν − ½Rgμν = (8πG / c⁴) Tμν
          </text>

          {/* Curved spacetime grid sketch */}
          <g transform="translate(152, 232)" stroke="#AEE2CE" strokeWidth={2.2} fill="none" opacity={0.62}>
            <path d="M 0 18 Q 120 56 240 18" />
            <path d="M 0 42 Q 120 82 240 42" />
            <path d="M 0 66 Q 120 96 240 66" />
            <path d="M 48 6 Q 60 48 48 84" />
            <path d="M 120 12 Q 120 56 120 92" />
            <path d="M 192 6 Q 180 48 192 84" />
            <circle cx={120} cy={46} r={14} fill="#F4DF8E" opacity={0.45} stroke="#FFF6D2" />
          </g>
        </g>

        {/* Chalk tray ledge with chalk sticks & eraser */}
        <rect x={-18} y={352} width={580} height={18} rx={4} fill="#5C381E" stroke={INK} strokeWidth={6} />
        <rect x={60} y={343} width={44} height={9} rx={3} fill="#FAF8F4" stroke={INK} strokeWidth={2.5} />
        <rect x={118} y={343} width={32} height={9} rx={3} fill="#FFE88A" stroke={INK} strokeWidth={2.5} />
        <rect x={410} y={336} width={68} height={16} rx={3} fill="#362822" stroke={INK} strokeWidth={3} />
      </g>

      {/* Warm Brass Wall Sconces */}
      {[34, 686].map((sx, idx) => (
        <g key={idx} transform={`translate(${sx}, 340)`}>
          <circle cx={0} cy={-16} r={105} fill="url(#lh-sconce)" />
          <rect x={-7} y={0} width={14} height={36} rx={5} fill="#C8963E" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-14} rx={18} ry={22} fill="#FFF3C4" stroke={INK} strokeWidth={4.5} />
        </g>
      ))}

      {/* Polished Oak Stage Floor */}
      <rect x={-120} y={920} width={960} height={420} fill="url(#lh-floor)" stroke={INK} strokeWidth={7} />
      {/* Floor plank perspective lines */}
      {[-40, 120, 280, 440, 600, 760].map((fx) => (
        <line key={fx} x1={fx} y1={920} x2={fx + (fx - 360) * 0.45} y2={1340} stroke="#140C10" strokeWidth={3} opacity={0.25} />
      ))}

      {/* Overhead Theater Spotlight Cone */}
      <polygon
        points={`${spotlightX - 46},-60 ${spotlightX + 46},-60 ${spotlightX + 260},1260 ${spotlightX - 260},1260`}
        fill="url(#lh-spot)"
      />
      {/* Floor spotlight pool */}
      <ellipse
        cx={spotlightX}
        cy={1010}
        rx={210}
        ry={44}
        fill="#FFE8A8"
        opacity={mood === 'spotlight' ? 0.28 : 0.14}
      />
    </g>
  );
};

/** Foreground Wooden Lecture Podium with Brass Microphone */
export const LecturePodium: React.FC<{ x?: number; y?: number; scale?: number }> = ({
  x = 360,
  y = 955,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Floor contact shadow */}
    <ellipse cx={0} cy={96} rx={115} ry={18} fill="#0E0814" opacity={0.4} />
    {/* Podium pedestal */}
    <path
      d="M -68 -88 L 68 -88 L 82 88 L -82 88 Z"
      fill="#6B4024"
      stroke={INK}
      strokeWidth={7.5}
      strokeLinejoin="round"
    />
    {/* Recessed wood panel */}
    <rect x={-46} y={-56} width={92} height={116} rx={6} fill="#52301A" stroke={INK} strokeWidth={4.5} />
    {/* University gold crest */}
    <circle cx={0} cy={-8} r={20} fill="#E6B64A" stroke={INK} strokeWidth={4} />
    <text x={0} y={-1} textAnchor="middle" fill={INK} fontFamily="Georgia, serif" fontWeight="bold" fontSize={20}>
      U
    </text>
    {/* Slanted lectern top */}
    <path
      d="M -98 -108 L 98 -108 L 84 -78 L -84 -78 Z"
      fill="#8B5632"
      stroke={INK}
      strokeWidth={7.5}
      strokeLinejoin="round"
    />
    {/* Gooseneck brass microphone */}
    <path d="M 52 -106 Q 62 -152 24 -162" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <ellipse cx={16} cy={-164} rx={12} ry={8} fill="#363B4E" stroke={INK} strokeWidth={4} transform="rotate(-18 16 -164)" />
    {/* Paper lecture notes */}
    <rect x={-42} y={-114} width={62} height={10} rx={2} fill="#FAF6EC" stroke={INK} strokeWidth={3} />
  </g>
);

/** Foreground Red Velvet Auditorium Seat Backs (adds 2.5D depth in front of stage) */
export const AuditoriumForegroundSeats: React.FC<{ y?: number; opacity?: number }> = ({
  y = 1175,
  opacity = 0.94,
}) => (
  <g transform={`translate(0, ${y})`} opacity={opacity}>
    {[-30, 125, 280, 435, 590].map((sx, idx) => (
      <g key={idx} transform={`translate(${sx}, 0)`}>
        <rect x={0} y={0} width={140} height={135} rx={36} fill="#5C1826" stroke={INK} strokeWidth={7} />
        <path d="M 18 22 Q 70 8 122 22" fill="none" stroke="#8C283C" strokeWidth={5} strokeLinecap="round" opacity={0.65} />
      </g>
    ))}
  </g>
);
