import React from 'react';
import { PALETTE } from '../../engine/palette';

const INK = PALETTE.ink;

/** Oscar's sculpted 3D orange market cap with panel stitching + detailed wooden pencil */
export const OrangeCap: React.FC<{ hasPencil?: boolean; turnOffset?: number; lagY?: number }> = ({
  hasPencil = true,
  turnOffset = 0,
  lagY = 0,
}) => (
  <g transform={`translate(${turnOffset * 0.28}, ${lagY})`}>
    <defs>
      <radialGradient id="oscarCap3D" cx="34%" cy="22%" r="72%">
        <stop offset="0%" stopColor="#FFD27A" />
        <stop offset="38%" stopColor={PALETTE.oscarCapTop} />
        <stop offset="76%" stopColor={PALETTE.oscarCapMid} />
        <stop offset="100%" stopColor="#B85D14" />
      </radialGradient>
      <linearGradient id="visorSheen" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#1D1720" />
        <stop offset="38%" stopColor="#463C4C" />
        <stop offset="72%" stopColor="#2A222E" />
        <stop offset="100%" stopColor="#17121A" />
      </linearGradient>
    </defs>

    {/* Soft cast shadow from visor onto forehead */}
    <path
      d="M -86 -20 Q 0 -40 86 -20 L 82 -10 Q 0 -28 -82 -10 Z"
      fill="#261A28"
      opacity={0.14}
    />

    {/* Cap dome with spherical 3D shading */}
    <path
      d="M -90 -36 C -88 -94, -46 -110, 0 -110 C 46 -110, 88 -94, 90 -36 Q 0 -52 -90 -36 Z"
      fill="url(#oscarCap3D)"
      stroke={INK}
      strokeWidth={9.5}
      strokeLinejoin="round"
    />

    {/* Subtle stitched cap crown seam & top button */}
    <path
      d={`M ${turnOffset * 0.4} -109 Q ${-10 + turnOffset * 0.5} -78 ${-4 + turnOffset * 0.5} -46`}
      fill="none"
      stroke="#B85D14"
      strokeWidth={2.2}
      strokeDasharray="5 4"
      opacity={0.45}
    />
    <ellipse cx={turnOffset * 0.3} cy={-110} rx={9} ry={4.5} fill="#E07D20" stroke={INK} strokeWidth={3.5} />

    {/* Specular curved highlight along lit crown */}
    <ellipse cx={-22 + turnOffset * 0.2} cy={-86} rx={36} ry={10} fill="#FFF0C4" opacity={0.48} transform="rotate(-10 -22 -86)" />

    {/* Sculpted 3D visor brim */}
    <path
      d="M -95 -34 Q 0 -58 95 -34 L 93 -21 Q 0 -44 -93 -21 Z"
      fill="url(#visorSheen)"
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    {/* Crisp visor edge rim light */}
    <path d="M -78 -33 Q 0 -53 78 -33" fill="none" stroke="#7A6E82" strokeWidth={2.2} opacity={0.5} />

    {/* Detailed 3D wooden carpenter pencil tucked behind Oscar's ear */}
    {hasPencil && (
      <g transform={`translate(${-88 + turnOffset * 0.2}, ${-28 + lagY * 0.6}) rotate(${36 + lagY * 1.4})`}>
        {/* Soft drop shadow on head */}
        <rect x={-36} y={-2} width={62} height={12} rx={3} fill="#241C24" opacity={0.18} />
        {/* Pink rubber eraser */}
        <rect x={-40} y={-6.5} width={11} height={13} rx={3} fill="#E67A72" stroke={INK} strokeWidth={2.8} />
        {/* Metallic silver/brass ferrule crimp */}
        <rect x={-30} y={-6.5} width={7} height={13} fill="#D8DCE2" stroke={INK} strokeWidth={2.4} />
        {/* Faceted 3D yellow pencil barrel */}
        <rect x={-23} y={-6.5} width={40} height={13} fill={PALETTE.pencilYellow} stroke={INK} strokeWidth={2.8} />
        <rect x={-22} y={-5.5} width={38} height={4} fill="#FFE990" opacity={0.75} />
        <rect x={-22} y={2} width={38} height={3.5} fill="#C89B22" opacity={0.55} />
        {/* Sharpened cedar wood cone */}
        <polygon points="17,-6.5 34,0 17,6.5" fill={PALETTE.pencilWood} stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
        {/* Graphite tip */}
        <polygon points="27,-2.8 34,0 27,2.8" fill={INK} />
      </g>
    )}
  </g>
);

/** TopHatMan's luxurious silky 3D cylinder top hat with folded crimson satin ribbon */
export const TopHat: React.FC<{ turnOffset?: number; lagY?: number }> = ({
  turnOffset = 0,
  lagY = 0,
}) => (
  <g transform={`translate(${turnOffset * 0.25}, ${-68 + lagY})`}>
    <defs>
      <linearGradient id="topHatSilk" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#16121E" />
        <stop offset="18%" stopColor="#4A455A" />
        <stop offset="28%" stopColor="#7A748E" />
        <stop offset="36%" stopColor="#565168" />
        <stop offset="58%" stopColor="#231E2D" />
        <stop offset="86%" stopColor="#181420" />
        <stop offset="100%" stopColor="#322C40" />
      </linearGradient>
      <linearGradient id="topHatSilkBand" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#6D181E" />
        <stop offset="28%" stopColor="#E4464C" />
        <stop offset="48%" stopColor="#C23036" />
        <stop offset="80%" stopColor="#861D23" />
        <stop offset="100%" stopColor="#5C1318" />
      </linearGradient>
    </defs>

    {/* Cast shadow on forehead */}
    <ellipse cx={0} cy={12} rx={82} ry={14} fill="#201828" opacity={0.18} />

    {/* Curled 3D Brim */}
    <ellipse cx={0} cy={0} rx={88} ry={18} fill="#252030" stroke={INK} strokeWidth={8} />
    <ellipse cx={-6} cy={-4} rx={78} ry={10} fill="none" stroke="#68627A" strokeWidth={3} opacity={0.55} />

    {/* Tall silky flared crown */}
    <path
      d="M -60 -4 L -67 -130 Q 0 -140 67 -130 L 60 -4 Q 0 11 -60 -4 Z"
      fill="url(#topHatSilk)"
      stroke={INK}
      strokeWidth={8.5}
      strokeLinejoin="round"
    />

    {/* Crisp silk rim highlight on left edge */}
    <line x1={-50} y1={-122} x2={-46} y2={-16} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.22} />

    {/* Top flat crown oval with subtle sheen */}
    <ellipse cx={0} cy={-130} rx={66} ry={11.5} fill="#363144" stroke={INK} strokeWidth={5} />
    <ellipse cx={-12} cy={-131} rx={36} ry={5} fill="#625C74" opacity={0.45} />

    {/* Crimson satin hatband with subtle pleat */}
    <path
      d="M -61 -28 Q 0 -15 61 -28 L 60 -4 Q 0 9 -60 -4 Z"
      fill="url(#topHatSilkBand)"
      stroke={INK}
      strokeWidth={4}
    />
    {/* Satin band glossy highlight */}
    <path d="M -46 -22 Q -24 -17 -12 -18" fill="none" stroke="#FF9498" strokeWidth={3} strokeLinecap="round" opacity={0.5} />
  </g>
);

/** Paco's sculpted wool French beret + layered 3D silver-white side hair tufts */
export const BeretWithTufts: React.FC<{ turnOffset?: number; lagY?: number }> = ({
  turnOffset = 0,
  lagY = 0,
}) => (
  <g transform={`translate(${turnOffset * 0.2}, ${lagY})`}>
    {/* Sculpted silver-white side hair tufts */}
    <g>
      <path
        d="M -90 -30 L -104 -32 C -108 -8, -100 18, -86 26 C -89 6, -89 -14, -90 -30 Z"
        fill="#ECEBF0"
        stroke={INK}
        strokeWidth={6.5}
        strokeLinejoin="round"
      />
      <path d="M -95 -20 C -98 -6, -94 10, -88 18" fill="none" stroke="#C6C4CE" strokeWidth={3} />

      <path
        d="M 90 -30 L 104 -32 C 108 -8, 100 18, 86 26 C 89 6, 89 -14, 90 -30 Z"
        fill="#ECEBF0"
        stroke={INK}
        strokeWidth={6.5}
        strokeLinejoin="round"
      />
      <path d="M 95 -20 C 98 -6, 94 10, 88 18" fill="none" stroke="#C6C4CE" strokeWidth={3} />
    </g>

    {/* Cast shadow under beret onto forehead */}
    <ellipse cx={2} cy={-44} rx={86} ry={14} fill="#1E1826" opacity={0.18} />

    {/* Tilted 3D wool beret */}
    <g transform={`translate(4, -68) rotate(${-5 + lagY * 0.8})`}>
      <defs>
        <radialGradient id="beret3D" cx="35%" cy="25%" r="70%">
          <stop offset="0%" stopColor="#58526E" />
          <stop offset="50%" stopColor={PALETTE.pacoBeret} />
          <stop offset="100%" stopColor="#15121E" />
        </radialGradient>
      </defs>
      {/* Beret little top stem */}
      <path d="M -4 -30 Q -2 -44 1 -48" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path
        d="M -106 4 C -108 -29, -50 -42, 6 -40 C 68 -38, 112 -22, 106 6 C 100 28, 42 33, -4 31 C -58 29, -104 24, -106 4 Z"
        fill="url(#beret3D)"
        stroke={INK}
        strokeWidth={8.5}
        strokeLinejoin="round"
      />
      {/* Cozy wool highlight crescent */}
      <ellipse cx={-20} cy={-18} rx={48} ry={9} fill="#857EA2" opacity={0.34} transform="rotate(-5 -20 -18)" />
    </g>
  </g>
);

/** Day-1 Customer's sculpted 3D brown bowl hair */
export const BowlHair: React.FC<{ turnOffset?: number; lagY?: number }> = ({
  turnOffset = 0,
  lagY = 0,
}) => (
  <g transform={`translate(${turnOffset * 0.2}, ${lagY})`}>
    <defs>
      <radialGradient id="bowlHair3D" cx="35%" cy="25%" r="72%">
        <stop offset="0%" stopColor="#9A6B4A" />
        <stop offset="55%" stopColor={PALETTE.customerHair} />
        <stop offset="100%" stopColor="#462B1A" />
      </radialGradient>
    </defs>
    <path
      d="M -86 -20 C -86 -82, -45 -98, 0 -98 C 45 -98, 86 -82, 86 -20 Q 45 -33 0 -28 Q -45 -33 -86 -20 Z"
      fill="url(#bowlHair3D)"
      stroke={INK}
      strokeWidth={9}
      strokeLinejoin="round"
    />
    <ellipse cx={-20} cy={-68} rx={32} ry={9} fill="#C2906C" opacity={0.42} transform="rotate(-8 -20 -68)" />
  </g>
);

/** Fishmonger Neighbor's brown side-parted hair */
export const NeighborHair: React.FC = () => (
  <g>
    <path
      d="M -84 -18 C -86 -80, -42 -98, 4 -98 C 48 -98, 86 -78, 84 -18 Q 20 -36 -84 -18 Z"
      fill="#6C452B"
      stroke={INK}
      strokeWidth={9}
      strokeLinejoin="round"
    />
    <ellipse cx={-16} cy={-70} rx={28} ry={8} fill="#9C6E4C" opacity={0.45} />
  </g>
);

/** Mateo's cozy ribbed mustard/amber knit beanie hat with pom-pom */
export const BeanieHat: React.FC<{ turnOffset?: number; lagY?: number; color?: string }> = ({
  turnOffset = 0,
  lagY = 0,
  color = '#E89B34',
}) => (
  <g transform={`translate(${turnOffset * 0.22}, ${lagY})`}>
    <defs>
      <radialGradient id="beanie3D" cx="34%" cy="24%" r="72%">
        <stop offset="0%" stopColor="#FFD882" />
        <stop offset="55%" stopColor={color} />
        <stop offset="100%" stopColor="#A65E14" />
      </radialGradient>
    </defs>
    {/* Cute knit pom-pom on top */}
    <circle cx={turnOffset * 0.25} cy={-114} r={18} fill="url(#beanie3D)" stroke={INK} strokeWidth={6.5} />
    {/* Knit dome */}
    <path
      d="M -90 -30 C -88 -92, -46 -110, 0 -110 C 46 -110, 88 -92, 90 -30 Z"
      fill="url(#beanie3D)"
      stroke={INK}
      strokeWidth={9}
      strokeLinejoin="round"
    />
    {/* Folded ribbed cuff */}
    <path
      d="M -96 -34 Q 0 -54 96 -34 L 94 -12 Q 0 -32 -94 -12 Z"
      fill="#D48224"
      stroke={INK}
      strokeWidth={7.5}
      strokeLinejoin="round"
    />
    {/* Vertical knit rib texture lines */}
    {[-64, -36, -10, 16, 42, 68].map((rx) => (
      <line key={rx} x1={rx} y1={-38} x2={rx} y2={-18} stroke={INK} strokeWidth={2.5} opacity={0.35} strokeLinecap="round" />
    ))}
  </g>
);

/** Iconic fluffy wild silver-white scientist hair (Einstein) */
export const EinsteinHair: React.FC<{ turnOffset?: number; lagY?: number }> = ({
  turnOffset = 0,
  lagY = 0,
}) => (
  <g transform={`translate(${turnOffset * 0.22}, ${lagY})`}>
    <defs>
      <radialGradient id="einsteinHair3D" cx="40%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="65%" stopColor="#E6E4EE" />
        <stop offset="100%" stopColor="#B8B4C8" />
      </radialGradient>
    </defs>
    {/* Left & right fluffy wild tufts */}
    <path
      d="M -78 -16 C -118 -24, -130 -64, -96 -74 C -114 -102, -74 -128, -42 -106 C -26 -130, 26 -130, 42 -106 C 74 -128, 114 -102, 96 -74 C 130 -64, 118 -24, 78 -16 C 84 -42, 62 -64, 34 -68 C 12 -74, -12 -74, -34 -68 C -62 -64, -84 -42, -78 -16 Z"
      fill="url(#einsteinHair3D)"
      stroke={INK}
      strokeWidth={8.2}
      strokeLinejoin="round"
    />
    {/* Fluffy highlight wisps */}
    <path d="M -86 -52 C -96 -62, -84 -80, -68 -78" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
    <path d="M 86 -52 C 96 -62, 84 -80, 68 -78" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
    <path d="M -26 -104 C -10 -116, 14 -116, 28 -102" fill="none" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" opacity={0.8} />
  </g>
);

/** Vintage peaked navy-and-gold chauffeur cap with glossy visor */
export const ChauffeurCap: React.FC<{ turnOffset?: number; lagY?: number }> = ({
  turnOffset = 0,
  lagY = 0,
}) => (
  <g transform={`translate(${turnOffset * 0.24}, ${lagY})`}>
    <defs>
      <linearGradient id="chauffeurCrown3D" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B4260" />
        <stop offset="55%" stopColor="#20253A" />
        <stop offset="100%" stopColor="#101320" />
      </linearGradient>
    </defs>
    {/* Cast shadow onto forehead */}
    <ellipse cx={0} cy={-44} rx={84} ry={12} fill="#120E1D" opacity={0.22} />
    {/* Cap crown */}
    <path
      d="M -86 -48 C -98 -96, -54 -116, 0 -116 C 54 -116, 98 -96, 86 -48 Z"
      fill="url(#chauffeurCrown3D)"
      stroke={INK}
      strokeWidth={8.5}
      strokeLinejoin="round"
    />
    {/* Gold cap band */}
    <path
      d="M -86 -50 Q 0 -64 86 -50 L 84 -36 Q 0 -50 -84 -36 Z"
      fill="#E8B84B"
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    {/* Glossy black visor */}
    <path
      d="M -88 -38 Q 0 -56 88 -38 C 98 -22, 46 -12, 0 -14 C -46 -12, -98 -22, -88 -38 Z"
      fill="#161822"
      stroke={INK}
      strokeWidth={7.5}
      strokeLinejoin="round"
    />
    {/* Glossy visor specular highlight */}
    <path d="M -52 -32 Q 0 -42 52 -32" fill="none" stroke="#8C98C8" strokeWidth={4} strokeLinecap="round" opacity={0.5} />
    {/* Gold emblem badge */}
    <circle cx={turnOffset * 0.3} cy={-74} r={11} fill="#F8D264" stroke={INK} strokeWidth={4.5} />
    <circle cx={turnOffset * 0.3 - 2} cy={-77} r={3.5} fill="#FFF8D8" opacity={0.9} />
  </g>
);


