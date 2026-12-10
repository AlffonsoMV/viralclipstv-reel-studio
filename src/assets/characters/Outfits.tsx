import React from 'react';
import { PALETTE } from '../../engine/palette';

const INK = PALETTE.ink;

/** Rich 3D cylindrical torso shading + deep neck ambient occlusion shadow under the chin */
const TorsoVolumeShading: React.FC<{ id: string }> = ({ id }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#180D16" stopOpacity="0.54" />
        <stop offset="18%" stopColor="#180D16" stopOpacity="0.12" />
        <stop offset="38%" stopColor="#FFF8EE" stopOpacity="0.18" />
        <stop offset="68%" stopColor="#180D16" stopOpacity="0.1" />
        <stop offset="92%" stopColor="#180D16" stopOpacity="0.54" />
        <stop offset="100%" stopColor="#6A5C78" stopOpacity="0.22" />
      </linearGradient>
      <radialGradient id={`${id}-neck`} cx="50%" cy="0%" r="75%">
        <stop offset="0%" stopColor="#160C14" stopOpacity="0.48" />
        <stop offset="55%" stopColor="#160C14" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#160C14" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x={-90} y={-125} width={180} height={250} fill={`url(#${id})`} />
    {/* Soft ambient occlusion cast by head onto upper chest */}
    <ellipse cx={0} cy={-105} rx={72} ry={34} fill={`url(#${id}-neck)`} />
  </>
);

/** Oscar's textured plaid flannel shirt + stitched 3D green canvas apron */
export const OscarOutfit: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="oscarApron3D" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#3B854C" />
        <stop offset="34%" stopColor="#58AE6B" />
        <stop offset="72%" stopColor="#429254" />
        <stop offset="100%" stopColor="#2A6237" />
      </linearGradient>
    </defs>

    {/* Base terracotta flannel */}
    <rect x={-85} y={-120} width={170} height={240} fill={PALETTE.oscarShirtBase} />

    {/* Plaid horizontal & vertical weave */}
    {[-85, -52, -19, 14, 47, 80].map((y) => (
      <rect key={`h-${y}`} x={-85} y={y} width={170} height={11} fill={PALETTE.oscarShirtDark} opacity={0.52} />
    ))}
    {[-55, -22, 11, 44].map((x) => (
      <rect key={`v-${x}`} x={x} y={-120} width={12} height={240} fill={PALETTE.oscarShirtGrid} opacity={0.46} />
    ))}
    {[-68, -35, -2, 31, 64].map((y) => (
      <line key={`hl-${y}`} x1={-85} y1={y} x2={85} y2={y} stroke="#FF9B7A" strokeWidth={2.4} opacity={0.48} />
    ))}
    {[-38, -5, 28].map((x) => (
      <line key={`vl-${x}`} x1={x} y1={-120} x2={x} y2={120} stroke="#FF9B7A" strokeWidth={1.8} opacity={0.32} />
    ))}

    <TorsoVolumeShading id="oscarShirt3D" />

    {/* Apron neck strap with subtle drop shadow */}
    <path d="M -30 -16 C -26 -86, 26 -86, 30 -16" fill="none" stroke="#180D14" strokeWidth={9} opacity={0.22} />
    <path d="M -30 -18 C -26 -86, 26 -86, 30 -18" fill="none" stroke="#429254" strokeWidth={7.5} />
    <path d="M -30 -18 C -26 -86, 26 -86, 30 -18" fill="none" stroke={INK} strokeWidth={2.5} />

    {/* Apron cast shadow on shirt */}
    <path d="M -34 -20 L 38 -20 L 62 118 L -58 118 Z" fill="#180D14" opacity={0.22} />

    {/* 3D Green Canvas Apron */}
    <path
      d="M -35 -24 L 35 -24 L 58 115 L -58 115 Z"
      fill="url(#oscarApron3D)"
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    {/* Subtle stitched border along apron bib */}
    <path
      d="M -30 -18 L 30 -18 L 50 108 L -50 108 Z"
      fill="none"
      stroke="#8AE09A"
      strokeWidth={1.8}
      strokeDasharray="6 5"
      opacity={0.45}
    />
    {/* Brass grommet rivets at strap attachment */}
    <circle cx={-28} cy={-18} r={3.2} fill="#E6C258" stroke={INK} strokeWidth={1.5} />
    <circle cx={28} cy={-18} r={3.2} fill="#E6C258" stroke={INK} strokeWidth={1.5} />

    {/* Folded white market cloth tucked in front pocket */}
    <rect x={-16} y={46} width={29} height={28} rx={3.5} fill="#FAF8F2" stroke={INK} strokeWidth={3.5} />
    <line x1={-6} y1={48} x2={-6} y2={68} stroke="#D8D2C8" strokeWidth={2.2} />
    {/* Stitched apron pocket */}
    <path
      d="M -29 66 L 29 66 L 33 106 L -33 106 Z"
      fill="#388049"
      stroke={INK}
      strokeWidth={4}
      strokeLinejoin="round"
    />
    <line x1={-25} y1={72} x2={25} y2={72} stroke="#74C886" strokeWidth={1.8} strokeDasharray="5 4" opacity={0.55} />
  </g>
);

/** TopHatMan's tailored satin-lapel tuxedo + 3D pleated crimson bowtie + crisp pocket square + metallic buttons */
export const TopHatOutfit: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="tux3D" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#14111D" />
        <stop offset="26%" stopColor="#464158" />
        <stop offset="44%" stopColor="#282436" />
        <stop offset="82%" stopColor="#161320" />
        <stop offset="100%" stopColor="#2D283D" />
      </linearGradient>
      <radialGradient id="goldButton" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#FFF5B8" />
        <stop offset="50%" stopColor="#F0C648" />
        <stop offset="100%" stopColor="#9A6D14" />
      </radialGradient>
    </defs>

    <rect x={-85} y={-120} width={170} height={240} fill="url(#tux3D)" />

    {/* Silky left specular highlight along chest */}
    <ellipse cx={-30} cy={6} rx={17} ry={82} fill="#8881A2" opacity={0.22} />

    {/* Satin tuxedo lapels with glossy rim */}
    <path d="M -39 -98 L -20 -18 L 0 -38 L 20 -18 L 39 -98" fill="#181522" stroke="#5D5674" strokeWidth={2.8} strokeLinejoin="round" />

    {/* Crisp white dress shirt V-front */}
    <polygon points="-24,-88 0,-52 24,-88" fill="#F8F6F2" stroke={INK} strokeWidth={2.5} />

    {/* Crisp folded white silk pocket square on chest! */}
    <polygon points="22,-42 42,-46 46,-34 24,-32" fill="#F6F4EE" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
    <line x1={22} y1={-32} x2={48} y2={-34} stroke="#5D5674" strokeWidth={2.5} />

    {/* 3D Pleated Crimson Silk Bowtie */}
    <g transform="translate(0, -68)">
      <ellipse cx={0} cy={4} rx={30} ry={11} fill="#0E0A14" opacity={0.35} />
      <polygon points="-30,-14 0,-3 -30,14" fill="#E03838" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
      <polygon points="30,-14 0,-3 30,14" fill="#C92828" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
      {/* Silk fold highlights */}
      <line x1={-22} y1={-6} x2={-8} y2={-2} stroke="#FF8C8C" strokeWidth={2.2} strokeLinecap="round" opacity={0.65} />
      <line x1={22} y1={-6} x2={8} y2={-2} stroke="#FF8C8C" strokeWidth={2.2} strokeLinecap="round" opacity={0.45} />
      <circle cx={0} cy={0} r={7.5} fill="url(#goldButton)" stroke={INK} strokeWidth={2.8} />
    </g>

    {/* Metallic 3D Gold Buttons */}
    <circle cx={0} cy={-16} r={6.5} fill="url(#goldButton)" stroke={INK} strokeWidth={2.4} />
    <circle cx={0} cy={30} r={6.5} fill="url(#goldButton)" stroke={INK} strokeWidth={2.4} />
  </g>
);

/** Paco's maroon wool shirt + stitched 3D blue denim market apron */
export const PacoOutfit: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="pacoApron3D" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#3269AA" />
        <stop offset="35%" stopColor="#589BE2" />
        <stop offset="72%" stopColor="#407EC6" />
        <stop offset="100%" stopColor="#265288" />
      </linearGradient>
    </defs>
    <rect x={-85} y={-120} width={170} height={240} fill={PALETTE.pacoShirt} />
    <TorsoVolumeShading id="pacoShirt3D" />

    {/* Crisp white collar arc */}
    <path d="M -28 -104 Q 0 -86 28 -104" fill="none" stroke="#F4F2EE" strokeWidth={6.5} strokeLinecap="round" />

    {/* Blue apron neck strap */}
    <path d="M -32 -18 C -26 -86, 26 -86, 32 -18" fill="none" stroke="#4482C8" strokeWidth={7.5} />
    <path d="M -32 -18 C -26 -86, 26 -86, 32 -18" fill="none" stroke={INK} strokeWidth={2.5} />

    {/* Apron shadow + 3D denim body */}
    <path d="M -36 -20 L 40 -20 L 62 118 L -58 118 Z" fill="#180D14" opacity={0.22} />
    <path
      d="M -36 -24 L 36 -24 L 58 115 L -58 115 Z"
      fill="url(#pacoApron3D)"
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <path
      d="M -31 -18 L 31 -18 L 51 108 L -51 108 Z"
      fill="none"
      stroke="#A8D4FF"
      strokeWidth={1.8}
      strokeDasharray="6 5"
      opacity={0.42}
    />
    <rect x={-26} y={42} width={52} height={38} rx={4} fill="#346CAE" stroke={INK} strokeWidth={3.5} />
    <line x1={-22} y1={48} x2={22} y2={48} stroke="#98C8FA" strokeWidth={1.8} strokeDasharray="5 4" opacity={0.5} />
  </g>
);

/** Day-1 Customer's vertical orange & white striped shirt with 3D cylindrical volume */
export const CustomerOutfit: React.FC = () => (
  <g>
    <rect x={-85} y={-120} width={170} height={240} fill={PALETTE.customerStripeWhite} />
    {[-68, -42, -16, 10, 36, 62].map((x) => (
      <rect key={x} x={x} y={-120} width={14} height={240} fill={PALETTE.customerStripeOrange} />
    ))}
    <TorsoVolumeShading id="custShirt3D" />
  </g>
);

/** Neighbor fishmonger's horizontal green & white striped sweater + cozy red knit scarf */
export const NeighborOutfit: React.FC = () => (
  <g>
    <rect x={-85} y={-120} width={170} height={240} fill={PALETTE.neighborLight} />
    {[-95, -62, -29, 4, 37, 70].map((y) => (
      <rect key={y} x={-85} y={y} width={170} height={17} fill={PALETTE.neighborGreen} />
    ))}
    <rect x={-70} y={-110} width={140} height={26} rx={10} fill={PALETTE.neighborScarf} stroke={INK} strokeWidth={4} />
    <TorsoVolumeShading id="neighShirt3D" />
  </g>
);

/** Mateo's cozy 3D teal hoodie with white drawstrings & front kangaroo pocket */
export const HoodieOutfit: React.FC<{ color?: string }> = ({ color = '#2E8E88' }) => (
  <g>
    <rect x={-85} y={-120} width={170} height={240} fill={color} />
    <TorsoVolumeShading id="hoodie3D" />
    {/* Soft hood collar fold around neck */}
    <path d="M -42 -96 Q 0 -70 42 -96" fill="none" stroke="#1E605C" strokeWidth={14} strokeLinecap="round" />
    <path d="M -42 -96 Q 0 -70 42 -96" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
    {/* Crisp white hoodie drawstrings */}
    <path d="M -16 -84 Q -20 -46 -14 -26" fill="none" stroke="#FAF8F2" strokeWidth={5} strokeLinecap="round" />
    <path d="M 16 -84 Q 20 -46 14 -26" fill="none" stroke="#FAF8F2" strokeWidth={5} strokeLinecap="round" />
    {/* Front kangaroo pocket with stitching */}
    <path
      d="M -44 26 L 44 26 L 56 84 L -56 84 Z"
      fill="#23706B"
      stroke={INK}
      strokeWidth={4}
      strokeLinejoin="round"
    />
    <line x1={-38} y1={34} x2={38} y2={34} stroke="#78D4CE" strokeWidth={1.8} strokeDasharray="6 5" opacity={0.45} />
  </g>
);

/** Vintage tweed professor jacket with cream shirt, burgundy bow tie & pocket chalk */
export const ProfessorOutfit: React.FC<{ jacketColor?: string }> = ({ jacketColor = '#7C5D46' }) => (
  <g>
    {/* Tweed jacket base */}
    <rect x={-85} y={-120} width={170} height={240} fill={jacketColor} />
    {/* Subtle tweed herringbone dashes */}
    {[-55, -25, 5, 35, 60].map((x) =>
      [-70, -30, 10, 50, 90].map((y) => (
        <line
          key={`${x}-${y}`}
          x1={x}
          y1={y}
          x2={x + 8}
          y2={y + 6}
          stroke="#4E3828"
          strokeWidth={2}
          opacity={0.28}
        />
      ))
    )}
    <TorsoVolumeShading id="profJacket3D" />
    {/* Cream shirt V-neck */}
    <path d="M -30 -116 L 0 -20 L 30 -116 Z" fill="#F8F3E6" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    {/* Jacket lapels */}
    <path d="M -30 -116 L -48 -52 L -14 -24 L 0 -20" fill="#634835" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d="M 30 -116 L 48 -52 L 14 -24 L 0 -20" fill="#634835" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    {/* Burgundy bow tie */}
    <path d="M -22 -96 L 0 -86 L -22 -74 Z" fill="#A62C38" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 22 -96 L 0 -86 L 22 -74 Z" fill="#A62C38" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={0} cy={-85} r={6} fill="#C83C4A" stroke={INK} strokeWidth={3.5} />
    {/* Brass buttons */}
    <circle cx={0} cy={14} r={5.5} fill="#2B2118" />
    <circle cx={0} cy={52} r={5.5} fill="#2B2118" />
    {/* Breast pocket with white chalk stick peeking out */}
    <rect x={28} y={-24} width={10} height={24} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={3} transform="rotate(12 33 -12)" />
    <rect x={18} y={-10} width={34} height={14} rx={3} fill="#5C4230" stroke={INK} strokeWidth={3.5} />
  </g>
);

/** Double-breasted dark navy chauffeur uniform with brass buttons & crisp white collar */
export const ChauffeurOutfit: React.FC = () => (
  <g>
    <rect x={-85} y={-120} width={170} height={240} fill="#242B42" />
    <TorsoVolumeShading id="chauffeur3D" />
    {/* Crisp white collar + dark tie */}
    <path d="M -26 -116 L 0 -58 L 26 -116 Z" fill="#FAF8F4" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -7 -94 L 7 -94 L 10 -64 L 0 -52 L -10 -64 Z" fill="#181C2C" stroke={INK} strokeWidth={3} />
    {/* Double-breasted brass buttons */}
    {[-36, 4, 44].map((by) => (
      <g key={by}>
        <circle cx={-20} cy={by} r={6} fill="#F2C65A" stroke={INK} strokeWidth={3} />
        <circle cx={20} cy={by} r={6} fill="#F2C65A" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    {/* Gold cuff/belt accent */}
    <rect x={-85} y={76} width={170} height={14} fill="#141826" stroke={INK} strokeWidth={3.5} />
    <rect x={-14} y={73} width={28} height={20} rx={4} fill="#F2C65A" stroke={INK} strokeWidth={3.5} />
  </g>
);


