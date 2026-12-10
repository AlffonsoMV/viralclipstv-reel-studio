import React from 'react';
import { PALETTE } from '../../engine/palette';
import { CharacterPose } from '../../engine/types';
import { CharacterRig } from './CharacterRig';
import {
  BeanieHat,
  BeretWithTufts,
  BowlHair,
  ChauffeurCap,
  EinsteinHair,
  NeighborHair,
  OrangeCap,
  TopHat,
} from './Hats';
import {
  ChauffeurOutfit,
  CustomerOutfit,
  HoodieOutfit,
  NeighborOutfit,
  OscarOutfit,
  PacoOutfit,
  ProfessorOutfit,
  TopHatOutfit,
} from './Outfits';

const INK = PALETTE.ink;

/** Shared cylindrical 3D torso volume shading for all wardrobe outfits */
const WardrobeVolume: React.FC<{ id: string }> = ({ id }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#140D1C" stopOpacity={0.34} />
        <stop offset="22%" stopColor="#FFFFFF" stopOpacity={0.14} />
        <stop offset="48%" stopColor="#FFFFFF" stopOpacity={0.04} />
        <stop offset="82%" stopColor="#140D1C" stopOpacity={0.16} />
        <stop offset="100%" stopColor="#140D1C" stopOpacity={0.42} />
      </linearGradient>
    </defs>
    <rect x={-90} y={-125} width={180} height={250} fill={`url(#${id})`} />
  </>
);

// ============================================================================
// 1. OUTFIT CATALOG (22 Modular 2.5D Studio Outfits)
// ============================================================================

export type OutfitId =
  | 'flannelApron'
  | 'tuxedo'
  | 'denimApron'
  | 'stripedShirt'
  | 'stripedSweater'
  | 'hoodie'
  | 'professorTweed'
  | 'chauffeurUniform'
  | 'doctorCoat'
  | 'chefUniform'
  | 'policeUniform'
  | 'firefighter'
  | 'astronaut'
  | 'businessSuit'
  | 'detectiveTrench'
  | 'leatherJacket'
  | 'sportJersey'
  | 'royalRobe'
  | 'pirateCoat'
  | 'ninjaGi'
  | 'knightArmor'
  | 'casualTee';

export const OUTFIT_IDS: OutfitId[] = [
  'flannelApron',
  'tuxedo',
  'denimApron',
  'stripedShirt',
  'stripedSweater',
  'hoodie',
  'professorTweed',
  'chauffeurUniform',
  'doctorCoat',
  'chefUniform',
  'policeUniform',
  'firefighter',
  'astronaut',
  'businessSuit',
  'detectiveTrench',
  'leatherJacket',
  'sportJersey',
  'royalRobe',
  'pirateCoat',
  'ninjaGi',
  'knightArmor',
  'casualTee',
];

export interface OutfitRendererProps {
  outfit: OutfitId;
  primaryColor?: string;
  accentColor?: string;
  jerseyNumber?: string;
}

/** Renders any of the 22 studio outfits clipped cleanly inside CharacterRig's torso capsule */
export const OutfitRenderer: React.FC<OutfitRendererProps> = ({
  outfit,
  primaryColor,
  accentColor,
  jerseyNumber = '10',
}) => {
  switch (outfit) {
    case 'flannelApron':
      return <OscarOutfit />;
    case 'tuxedo':
      return <TopHatOutfit />;
    case 'denimApron':
      return <PacoOutfit />;
    case 'stripedShirt':
      return <CustomerOutfit />;
    case 'stripedSweater':
      return <NeighborOutfit />;
    case 'hoodie':
      return <HoodieOutfit color={primaryColor ?? '#2E8E88'} />;
    case 'professorTweed':
      return <ProfessorOutfit jacketColor={primaryColor ?? '#7C5D46'} />;
    case 'chauffeurUniform':
      return <ChauffeurOutfit />;

    case 'doctorCoat':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#F6F8FA'} />
          {/* Teal scrubs V-neck underneath */}
          <path d="M -28 -116 L 0 -30 L 28 -116 Z" fill={accentColor ?? '#2CA6A4'} stroke={INK} strokeWidth={4} />
          {/* Lab coat lapels */}
          <path d="M -28 -116 L -44 -48 L -10 -24 L 0 -30" fill="#E4EAF0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M 28 -116 L 44 -48 L 10 -24 L 0 -30" fill="#E4EAF0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <line x1={0} y1={-30} x2={0} y2={115} stroke={INK} strokeWidth={4} />
          {/* Stethoscope draped around neck */}
          <path d="M -32 -104 C -36 -28, 36 -28, 32 -104" fill="none" stroke="#2D3448" strokeWidth={7} strokeLinecap="round" />
          <circle cx={0} cy={-38} r={11} fill="#C6D0DC" stroke={INK} strokeWidth={3.5} />
          {/* Breast pocket with red & blue pens */}
          <rect x={24} y={-16} width={7} height={22} rx={2} fill="#D9383A" stroke={INK} strokeWidth={2.5} />
          <rect x={35} y={-14} width={7} height={20} rx={2} fill="#2A74C8" stroke={INK} strokeWidth={2.5} />
          <rect x={18} y={0} width={34} height={24} rx={4} fill="#EAF0F6" stroke={INK} strokeWidth={3.5} />
          <WardrobeVolume id="doc3D" />
        </g>
      );

    case 'chefUniform':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#FAF8F4'} />
          {/* Red chef neckerchief */}
          <path d="M -38 -114 Q 0 -76 38 -114 L 18 -76 L 0 -58 L -18 -76 Z" fill={accentColor ?? '#D63638'} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {/* Double-breasted diagonal panel */}
          <path d="M -28 -74 L 22 -74 L 28 116 L -28 116 Z" fill="#EFECE4" stroke={INK} strokeWidth={3.5} />
          {[-42, -6, 30, 66].map((by) => (
            <g key={by}>
              <circle cx={-16} cy={by} r={5.5} fill={INK} />
              <circle cx={16} cy={by} r={5.5} fill={INK} />
            </g>
          ))}
          <WardrobeVolume id="chef3D" />
        </g>
      );

    case 'policeUniform':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#283C66'} />
          {/* Crisp collar & black tie */}
          <path d="M -32 -114 L 0 -72 L 32 -114 Z" fill="#1E2E50" stroke={INK} strokeWidth={4} />
          <path d="M -8 -94 L 8 -94 L 11 18 L 0 36 L -11 18 Z" fill="#161A28" stroke={INK} strokeWidth={3.5} />
          {/* Gold shield badge */}
          <path d="M 22 -54 L 46 -54 L 48 -32 Q 34 -18 20 -32 Z" fill={accentColor ?? '#F6C84C'} stroke={INK} strokeWidth={3.5} />
          <circle cx={34} cy={-38} r={4.5} fill="#FFF5C4" />
          {/* Utility belt with silver buckle */}
          <rect x={-85} y={66} width={170} height={20} fill="#181A24" stroke={INK} strokeWidth={4} />
          <rect x={-16} y={62} width={32} height={28} rx={4} fill="#D8E0EC" stroke={INK} strokeWidth={3.5} />
          <WardrobeVolume id="police3D" />
        </g>
      );

    case 'firefighter':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#2A262E'} />
          {/* High-vis lime-yellow reflective stripes */}
          <rect x={-85} y={-18} width={170} height={24} fill={accentColor ?? '#D8F238'} stroke={INK} strokeWidth={3.5} />
          <rect x={-85} y={-10} width={170} height={8} fill="#F8FFE0" opacity={0.75} />
          <rect x={-85} y={56} width={170} height={24} fill={accentColor ?? '#D8F238'} stroke={INK} strokeWidth={3.5} />
          <rect x={-85} y={64} width={170} height={8} fill="#F8FFE0" opacity={0.75} />
          {/* Center storm flap & metal clasps */}
          <rect x={-14} y={-115} width={28} height={235} fill="#3C3642" stroke={INK} strokeWidth={4} />
          {[-68, -28, 22].map((cy) => (
            <rect key={cy} x={-18} y={cy} width={36} height={11} rx={3} fill="#C8D2DC" stroke={INK} strokeWidth={3} />
          ))}
          <WardrobeVolume id="fire3D" />
        </g>
      );

    case 'astronaut':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#F2F4F8'} />
          {/* Shoulder blue & orange mission stripes */}
          <rect x={-85} y={-96} width={170} height={14} fill={accentColor ?? '#E8682C'} stroke={INK} strokeWidth={3} />
          <rect x={-85} y={-78} width={170} height={10} fill="#2B62B8" stroke={INK} strokeWidth={2.5} />
          {/* Chest life-support control module */}
          <rect x={-38} y={-44} width={76} height={62} rx={10} fill="#DCE2EC" stroke={INK} strokeWidth={4.5} />
          <circle cx={-18} cy={-24} r={7} fill="#E84238" stroke={INK} strokeWidth={2.5} />
          <circle cx={2} cy={-24} r={7} fill="#36B864" stroke={INK} strokeWidth={2.5} />
          <rect x={16} y={-30} width={14} height={14} rx={2} fill="#2B84E8" stroke={INK} strokeWidth={2.5} />
          <rect x={-26} y={-6} width={52} height={14} rx={3} fill="#202636" />
          {/* Harness straps */}
          <line x1={-46} y1={-116} x2={-46} y2={116} stroke="#8B96A8" strokeWidth={8} />
          <line x1={46} y1={-116} x2={46} y2={116} stroke="#8B96A8" strokeWidth={8} />
          <WardrobeVolume id="astro3D" />
        </g>
      );

    case 'businessSuit':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#2C3347'} />
          {/* Crisp white dress shirt */}
          <path d="M -30 -116 L 0 -16 L 30 -116 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          {/* Power tie */}
          <path d="M -9 -104 L 9 -104 L 13 -32 L 0 -12 L -13 -32 Z" fill={accentColor ?? '#D4323C'} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          {/* Tailored suit lapels */}
          <path d="M -30 -116 L -48 -44 L -12 -18 L 0 -16" fill="#202636" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M 30 -116 L 48 -44 L 12 -18 L 0 -16" fill="#202636" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {/* Pocket square */}
          <polygon points="24,-34 46,-34 38,-48 28,-42" fill="#FFFFFF" stroke={INK} strokeWidth={2.5} />
          <line x1={22} y1={-34} x2={48} y2={-34} stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={18} r={5.5} fill="#141822" />
          <circle cx={0} cy={54} r={5.5} fill="#141822" />
          <WardrobeVolume id="suit3D" />
        </g>
      );

    case 'detectiveTrench':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#C6A06C'} />
          {/* Popped collar & dark scarf */}
          <path d="M -36 -116 L 0 -46 L 36 -116 Z" fill={accentColor ?? '#4A3628'} stroke={INK} strokeWidth={4} />
          <path d="M -38 -116 L -58 -48 L -14 -28 L 0 -46" fill="#B08A56" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M 38 -116 L 58 -48 L 14 -28 L 0 -46" fill="#B08A56" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          {/* Double-breasted tortoise buttons */}
          {[-22, 14].map((by) => (
            <g key={by}>
              <circle cx={-18} cy={by} r={6} fill="#5C3A20" stroke={INK} strokeWidth={3} />
              <circle cx={18} cy={by} r={6} fill="#5C3A20" stroke={INK} strokeWidth={3} />
            </g>
          ))}
          {/* Belted trench waist */}
          <rect x={-85} y={42} width={170} height={20} fill="#9C7644" stroke={INK} strokeWidth={4} />
          <rect x={-16} y={38} width={32} height={28} rx={4} fill="#5C3A20" stroke={INK} strokeWidth={3.5} />
          <WardrobeVolume id="trench3D" />
        </g>
      );

    case 'leatherJacket':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#22202A'} />
          {/* White rockstar tee underneath */}
          <path d="M -28 -116 L 0 -22 L 28 -116 Z" fill={accentColor ?? '#FAF8F4'} stroke={INK} strokeWidth={4} />
          {/* Asymmetric leather lapels */}
          <path d="M -28 -116 L -54 -44 L -14 -26 L 0 -22" fill="#323040" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M 28 -116 L 54 -44 L 14 -26 L 0 -22" fill="#323040" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          {/* Diagonal silver zipper & studs */}
          <line x1={10} y1={-22} x2={-16} y2={116} stroke="#C8D2E0" strokeWidth={5} strokeDasharray="6 4" />
          <circle cx={-42} cy={-44} r={4.5} fill="#DCE4F0" />
          <circle cx={42} cy={-44} r={4.5} fill="#DCE4F0" />
          <line x1={22} y1={14} x2={52} y2={30} stroke="#C8D2E0" strokeWidth={4} strokeLinecap="round" />
          <WardrobeVolume id="leather3D" />
        </g>
      );

    case 'sportJersey':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#246CE0'} />
          {/* Athletic V-collar & side stripes */}
          <path d="M -34 -116 Q 0 -76 34 -116" fill="none" stroke={accentColor ?? '#FFD23F'} strokeWidth={12} strokeLinecap="round" />
          <path d="M -34 -116 Q 0 -76 34 -116" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <rect x={-78} y={-120} width={14} height={240} fill={accentColor ?? '#FFD23F'} />
          <rect x={64} y={-120} width={14} height={240} fill={accentColor ?? '#FFD23F'} />
          {/* Bold jersey number */}
          <text
            x={0}
            y={32}
            textAnchor="middle"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={5}
            paintOrder="stroke"
            fontFamily="system-ui, sans-serif"
            fontWeight="900"
            fontSize={72}
          >
            {jerseyNumber}
          </text>
          <WardrobeVolume id="jersey3D" />
        </g>
      );

    case 'royalRobe':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#A81C2E'} />
          {/* Ermine white fur collar & center trim */}
          <path d="M -68 -116 Q 0 -64 68 -116 L 62 -68 Q 0 -24 -62 -68 Z" fill="#FAF6EE" stroke={INK} strokeWidth={4.5} />
          <rect x={-16} y={-44} width={32} height={164} fill="#FAF6EE" stroke={INK} strokeWidth={4} />
          {/* Ermine spots */}
          {[-38, 0, 38].map((ex) => (
            <ellipse key={ex} cx={ex} cy={-78} rx={4} ry={6} fill={INK} />
          ))}
          {[-12, 24, 60].map((ey) => (
            <ellipse key={ey} cx={0} cy={ey} rx={4} ry={6} fill={INK} />
          ))}
          {/* Gold royal medallion clasp */}
          <circle cx={0} cy={-56} r={14} fill={accentColor ?? '#F8CA44'} stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={-56} r={5} fill="#D82838" />
          <WardrobeVolume id="royal3D" />
        </g>
      );

    case 'pirateCoat':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#7A202C'} />
          {/* Billowy white pirate shirt */}
          <path d="M -28 -116 L 28 -116 L 18 116 L -18 116 Z" fill="#F8F2E4" stroke={INK} strokeWidth={4} />
          {/* Criss-cross collar laces */}
          <path d="M -14 -90 L 14 -72 M 14 -90 L -14 -72 M -14 -64 L 14 -46 M 14 -64 L -14 -46" stroke={INK} strokeWidth={3.5} />
          {/* Diagonal leather baldric belt with gold buckle */}
          <path d="M -78 -86 L 80 62 L 64 84 L -94 -64 Z" fill="#4C2E1B" stroke={INK} strokeWidth={4.5} />
          <rect x={-12} y={-16} width={28} height={28} rx={4} fill={accentColor ?? '#F0C04A'} stroke={INK} strokeWidth={3.5} transform="rotate(42 2 -2)" />
          <WardrobeVolume id="pirate3D" />
        </g>
      );

    case 'ninjaGi':
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#1E202E'} />
          {/* Crossed shinobi gi wrap */}
          <path d="M -60 -116 L 32 48 L 14 58 L -78 -106 Z" fill="#2E3246" stroke={INK} strokeWidth={4} />
          <path d="M 60 -116 L -32 48 L -14 58 L 78 -106 Z" fill="#282B3E" stroke={INK} strokeWidth={4} />
          {/* Crimson martial-arts waist sash */}
          <rect x={-85} y={42} width={170} height={24} fill={accentColor ?? '#C82834'} stroke={INK} strokeWidth={4} />
          <path d="M 10 54 L 36 102 L 16 106 L -4 62 Z" fill={accentColor ?? '#C82834'} stroke={INK} strokeWidth={3.5} />
          <WardrobeVolume id="ninja3D" />
        </g>
      );

    case 'knightArmor':
      return (
        <g>
          <defs>
            <linearGradient id="steelPlate" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E6EEF8" />
              <stop offset="45%" stopColor="#A6B4C6" />
              <stop offset="100%" stopColor="#647286" />
            </linearGradient>
          </defs>
          <rect x={-85} y={-120} width={170} height={240} fill="url(#steelPlate)" />
          {/* Central ridge & specular steel sheen */}
          <line x1={0} y1={-116} x2={0} y2={116} stroke={INK} strokeWidth={4} />
          <polygon points="-50,-90 -24,-90 -36,80 -58,80" fill="#FFFFFF" opacity={0.32} />
          {/* Gold crusader/royal emblem */}
          <rect x={-8} y={-56} width={16} height={74} rx={3} fill={accentColor ?? '#F2C044'} stroke={INK} strokeWidth={3.5} />
          <rect x={-32} y={-32} width={64} height={16} rx={3} fill={accentColor ?? '#F2C044'} stroke={INK} strokeWidth={3.5} />
          {/* Waist plate rivets */}
          <rect x={-85} y={54} width={170} height={18} fill="#7A889C" stroke={INK} strokeWidth={4} />
          {[-46, 0, 46].map((rx) => (
            <circle key={rx} cx={rx} cy={63} r={4} fill="#E6EEF8" stroke={INK} strokeWidth={2} />
          ))}
        </g>
      );

    case 'casualTee':
    default:
      return (
        <g>
          <rect x={-85} y={-120} width={170} height={240} fill={primaryColor ?? '#E85D4A'} />
          {/* Crew neck collar */}
          <path d="M -32 -116 Q 0 -86 32 -116" fill="none" stroke={accentColor ?? '#FAF6EE'} strokeWidth={10} strokeLinecap="round" />
          <path d="M -32 -116 Q 0 -86 32 -116" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          {/* Horizontal retro chest stripe */}
          <rect x={-85} y={-22} width={170} height={24} fill={accentColor ?? '#FAF6EE'} opacity={0.92} />
          <WardrobeVolume id="tee3D" />
        </g>
      );
  }
};

// ============================================================================
// 2. HAT & HAIRSTYLE CATALOG (17 Mix-and-Match Headpieces)
// ============================================================================

export type HatId =
  | 'none'
  | 'orangeCap'
  | 'topHat'
  | 'beret'
  | 'bowlHair'
  | 'neighborHair'
  | 'beanie'
  | 'einsteinHair'
  | 'chauffeurCap'
  | 'chefToque'
  | 'crown'
  | 'detectiveFedora'
  | 'policeCap'
  | 'headband'
  | 'baseballCap'
  | 'gradCap'
  | 'astronautVisor';

export const HAT_IDS: HatId[] = [
  'none',
  'orangeCap',
  'topHat',
  'beret',
  'bowlHair',
  'neighborHair',
  'beanie',
  'einsteinHair',
  'chauffeurCap',
  'chefToque',
  'crown',
  'detectiveFedora',
  'policeCap',
  'headband',
  'baseballCap',
  'gradCap',
  'astronautVisor',
];

export const HatRenderer: React.FC<{
  hat: HatId;
  color?: string;
  turnOffset?: number;
  lagY?: number;
}> = ({ hat, color, turnOffset = 0, lagY = 0 }) => {
  switch (hat) {
    case 'none':
      return null;
    case 'orangeCap':
      return <OrangeCap turnOffset={turnOffset} lagY={lagY} />;
    case 'topHat':
      return <TopHat turnOffset={turnOffset} lagY={lagY} />;
    case 'beret':
      return <BeretWithTufts turnOffset={turnOffset} lagY={lagY} />;
    case 'bowlHair':
      return <BowlHair turnOffset={turnOffset} lagY={lagY} />;
    case 'neighborHair':
      return <NeighborHair />;
    case 'beanie':
      return <BeanieHat color={color} turnOffset={turnOffset} lagY={lagY} />;
    case 'einsteinHair':
      return <EinsteinHair turnOffset={turnOffset} lagY={lagY} />;
    case 'chauffeurCap':
      return <ChauffeurCap turnOffset={turnOffset} lagY={lagY} />;

    case 'chefToque':
      return (
        <g transform={`translate(${turnOffset * 0.22}, ${lagY})`}>
          <path
            d="M -68 -52 C -102 -84, -84 -138, -40 -132 C -24 -162, 24 -162, 40 -132 C 84 -138, 102 -84, 68 -52 Z"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={8}
            strokeLinejoin="round"
          />
          <rect x={-70} y={-64} width={140} height={24} rx={8} fill="#F0ECE4" stroke={INK} strokeWidth={7} />
          <line x1={-28} y1={-124} x2={-24} y2={-70} stroke="#D4D0C8" strokeWidth={4} strokeLinecap="round" />
          <line x1={0} y1={-132} x2={0} y2={-70} stroke="#D4D0C8" strokeWidth={4} strokeLinecap="round" />
          <line x1={28} y1={-124} x2={24} y2={-70} stroke="#D4D0C8" strokeWidth={4} strokeLinecap="round" />
        </g>
      );

    case 'crown':
      return (
        <g transform={`translate(${turnOffset * 0.22}, ${lagY})`}>
          <path
            d="M -62 -52 L -74 -116 L -30 -86 L 0 -130 L 30 -86 L 74 -116 L 62 -52 Z"
            fill={color ?? '#F8C63A'}
            stroke={INK}
            strokeWidth={7.5}
            strokeLinejoin="round"
          />
          <rect x={-64} y={-62} width={128} height={18} rx={6} fill="#E4A824" stroke={INK} strokeWidth={6} />
          <circle cx={0} cy={-53} r={7} fill="#D82436" stroke={INK} strokeWidth={2.5} />
          <circle cx={-34} cy={-53} r={5.5} fill="#2A74E8" stroke={INK} strokeWidth={2.5} />
          <circle cx={34} cy={-53} r={5.5} fill="#2A74E8" stroke={INK} strokeWidth={2.5} />
        </g>
      );

    case 'detectiveFedora':
      return (
        <g transform={`translate(${turnOffset * 0.24}, ${lagY})`}>
          <path
            d="M -76 -52 C -74 -106, -34 -116, 0 -106 C 34 -116, 74 -106, 76 -52 Z"
            fill={color ?? '#B8925E'}
            stroke={INK}
            strokeWidth={8}
            strokeLinejoin="round"
          />
          <rect x={-76} y={-62} width={152} height={15} fill="#3E2A1E" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-48} rx={116} ry={18} fill={color ?? '#C8A26E'} stroke={INK} strokeWidth={8} />
        </g>
      );

    case 'policeCap':
      return (
        <g transform={`translate(${turnOffset * 0.24}, ${lagY})`}>
          <path
            d="M -86 -48 C -98 -98, -54 -118, 0 -118 C 54 -118, 98 -98, 86 -48 Z"
            fill={color ?? '#243862'}
            stroke={INK}
            strokeWidth={8.5}
            strokeLinejoin="round"
          />
          <path
            d="M -88 -42 Q 0 -58 88 -42 C 98 -24, 46 -14, 0 -16 C -46 -14, -98 -24, -88 -42 Z"
            fill="#141822"
            stroke={INK}
            strokeWidth={7.5}
          />
          <polygon points="0,-96 14,-86 10,-66 0,-58 -10,-66 -14,-86" fill="#F6C84C" stroke={INK} strokeWidth={4} />
        </g>
      );

    case 'headband':
      return (
        <g transform={`translate(${turnOffset * 0.16}, ${lagY * 0.6})`}>
          <path d="M -92 -38 Q 0 -56 92 -38 L 90 -18 Q 0 -36 -90 -18 Z" fill={color ?? '#D82C38'} stroke={INK} strokeWidth={6.5} />
          {/* Trailing cloth ribbon tails */}
          <path d="M 88 -30 Q 124 -16 138 12" fill="none" stroke={color ?? '#D82C38'} strokeWidth={13} strokeLinecap="round" />
          <path d="M 88 -30 Q 124 -16 138 12" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      );

    case 'baseballCap':
      return (
        <g transform={`translate(${turnOffset * 0.24}, ${lagY})`}>
          <path
            d="M -88 -38 C -86 -98, -42 -114, 0 -114 C 42 -114, 86 -98, 88 -38 Z"
            fill={color ?? '#2874E0'}
            stroke={INK}
            strokeWidth={8.5}
            strokeLinejoin="round"
          />
          <path
            d="M -20 -42 C 42 -50, 118 -38, 124 -20 C 102 -12, 34 -18, -22 -26 Z"
            fill={color ?? '#1E5BB4'}
            stroke={INK}
            strokeWidth={7.5}
            strokeLinejoin="round"
          />
          <circle cx={0} cy={-114} r={7} fill="#FAF8F4" stroke={INK} strokeWidth={4} />
        </g>
      );

    case 'gradCap':
      return (
        <g transform={`translate(${turnOffset * 0.22}, ${lagY})`}>
          <path d="M -56 -56 L -56 -88 L 56 -88 L 56 -56 Q 0 -44 -56 -56 Z" fill="#1E202C" stroke={INK} strokeWidth={7} />
          <polygon points="0,-122 116,-90 0,-64 -116,-90" fill="#2A2D3E" stroke={INK} strokeWidth={7.5} strokeLinejoin="round" />
          {/* Golden tassel */}
          <path d="M 0 -92 Q 56 -88 84 -42" fill="none" stroke="#F6C84C" strokeWidth={5.5} strokeLinecap="round" />
          <ellipse cx={84} cy={-32} rx={7} ry={12} fill="#F6C84C" stroke={INK} strokeWidth={3} />
        </g>
      );

    case 'astronautVisor':
      return (
        <g transform={`translate(${turnOffset * 0.14}, ${lagY * 0.4})`}>
          <ellipse cx={0} cy={-4} rx={112} ry={102} fill="#DCE8F8" fillOpacity={0.28} stroke="#F0F4FA" strokeWidth={11} />
          <ellipse cx={0} cy={-4} rx={112} ry={102} fill="none" stroke={INK} strokeWidth={5} />
          {/* Curved glass highlight */}
          <path d="M -72 -58 Q -32 -84 22 -74" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.75} />
        </g>
      );
  }
};

// ============================================================================
// 3. UNIVERSAL ONE-LINE <Stickman /> COMPONENT
// ============================================================================

export interface StickmanProps {
  id: string;
  pose: CharacterPose;
  outfit?: OutfitId;
  hat?: HatId;
  outfitColor?: string;
  accentColor?: string;
  hatColor?: string;
  jerseyNumber?: string;
  leftHandProp?: React.ReactNode;
  rightHandProp?: React.ReactNode;
  blinkPhase?: number;
}

/**
 * Universal one-line Polished Stickman character builder with 22 outfits & 17 hats!
 * Example:
 *   <Stickman id="doc" outfit="doctorCoat" hat="none" pose={{ x: 360, y: 820, showLegs: true }} />
 */
export const Stickman: React.FC<StickmanProps> = ({
  id,
  pose,
  outfit = 'casualTee',
  hat = 'none',
  outfitColor,
  accentColor,
  hatColor,
  jerseyNumber,
  leftHandProp,
  rightHandProp,
  blinkPhase = 23,
}) => (
  <CharacterRig
    id={id}
    pose={{ showLegs: true, ...pose }}
    outfit={
      <OutfitRenderer
        outfit={outfit}
        primaryColor={outfitColor}
        accentColor={accentColor}
        jerseyNumber={jerseyNumber}
      />
    }
    hat={({ turnOffset, lagY }) => (
      <HatRenderer hat={hat} color={hatColor} turnOffset={turnOffset} lagY={lagY} />
    )}
    blinkPhase={blinkPhase}
    leftHandProp={leftHandProp}
    rightHandProp={rightHandProp}
  />
);
