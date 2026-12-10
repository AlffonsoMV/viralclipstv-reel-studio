import React from 'react';
import { PALETTE } from '../../engine/palette';

const INK = PALETTE.ink;

/**
 * 1. Retro 1975 Advertising Studio + Pet Rock Carrier Box + Skyrocketing $15M Chart
 */
export const PetRockStageBackdrop: React.FC<{
  frame: number;
  revenueMillions: number;
  showBox?: boolean;
}> = ({ frame, revenueMillions, showBox = true }) => {
  const barRatio = Math.min(1, revenueMillions / 15);
  return (
    <g>
      <defs>
        <linearGradient id="pr-wall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F8E7C8" />
          <stop offset="100%" stopColor="#DFC298" />
        </linearGradient>
        <linearGradient id="pr-floor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8C5E3C" />
          <stop offset="100%" stopColor="#52331E" />
        </linearGradient>
      </defs>

      {/* Warm 1975 Studio Wall + Retro Accent Stripes */}
      <rect x={-120} y={-100} width={960} height={1020} fill="url(#pr-wall)" />
      <rect x={-120} y={540} width={960} height={24} fill="#E06834" opacity={0.8} />
      <rect x={-120} y={572} width={960} height={16} fill="#E8A838" opacity={0.8} />

      {/* Giant Skyrocketing $15M Revenue Chart Board */}
      <g transform="translate(88, 165)">
        <rect x={8} y={10} width={544} height={290} rx={18} fill="#120E1C" opacity={0.22} />
        <rect x={0} y={0} width={544} height={290} rx={18} fill="#1B2032" stroke={INK} strokeWidth={7} />

        {/* Grid lines */}
        {[70, 130, 190, 245].map((gy) => (
          <line key={gy} x1={32} y1={gy} x2={512} y2={gy} stroke="#364260" strokeWidth={2} />
        ))}

        {/* Title & Live Revenue Counter */}
        <text x={36} y={48} fill="#9FB2D6" fontFamily="system-ui, sans-serif" fontWeight="800" fontSize={20}>
          VENTAS «PET ROCK» (1975)
        </text>
        <text x={508} y={52} textAnchor="end" fill="#5AF298" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={36}>
          ${revenueMillions.toFixed(1)}M
        </text>

        {/* Animated Exponential Growth Bars */}
        {[0.12, 0.24, 0.42, 0.65, 0.85, 1.0].map((mult, idx) => {
          const bh = Math.max(8, 168 * mult * barRatio);
          const bx = 56 + idx * 76;
          return (
            <g key={idx}>
              <rect
                x={bx}
                y={246 - bh}
                width={46}
                height={bh}
                rx={8}
                fill={idx === 5 ? '#5AF298' : '#F8C644'}
                stroke={INK}
                strokeWidth={3.5}
              />
            </g>
          );
        })}
      </g>

      {/* Polished Wooden Desk Floor */}
      <rect x={-120} y={900} width={960} height={440} fill="url(#pr-floor)" stroke={INK} strokeWidth={7} />

      {/* Iconic Pet Rock Cardboard Carrier Box (Centerpiece on Desk!) */}
      {showBox && (
        <g transform={`translate(360, ${792 + Math.sin(frame * 0.08) * 3})`}>
          <ellipse cx={0} cy={112} rx={120} ry={18} fill="#180E0A" opacity={0.38} />
          {/* Box Handle */}
          <path d="M -38 -62 C -38 -102, 38 -102, 38 -62" fill="none" stroke="#B6844E" strokeWidth={12} strokeLinecap="round" />
          <path d="M -38 -62 C -38 -102, 38 -102, 38 -62" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
          {/* Cardboard Box Body */}
          <rect x={-94} y={-64} width={188} height={168} rx={12} fill="#D4A066" stroke={INK} strokeWidth={7} />
          {/* Breathing Air Holes! */}
          {[-44, 0, 44].map((hx) => (
            <circle key={hx} cx={hx} cy={-34} r={10} fill="#362216" stroke={INK} strokeWidth={3.5} />
          ))}
          {/* Label Badge */}
          <rect x={-72} y={-4} width={144} height={44} rx={8} fill="#FFF7E4" stroke={INK} strokeWidth={4} />
          <text x={0} y={24} textAnchor="middle" fill="#C83428" fontFamily="Georgia, serif" fontWeight="bold" fontSize={23}>
            PET ROCK
          </text>
          {/* Cute Smooth Beach Rock with Googly Eyes peeking on top! */}
          <g transform="translate(0, 74)">
            <ellipse cx={0} cy={0} rx={52} ry={34} fill="#8A8E9A" stroke={INK} strokeWidth={6} />
            <ellipse cx={-12} cy={-12} rx={18} ry={8} fill="#B8BCC8" opacity={0.65} />
            <circle cx={-14} cy={-2} r={8} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
            <circle cx={-12} cy={-2} r={3.5} fill={INK} />
            <circle cx={14} cy={-2} r={8} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
            <circle cx={12} cy={-2} r={3.5} fill={INK} />
          </g>
        </g>
      )}
    </g>
  );
};

/**
 * 2. 1870s Oil Empire & Steam Railroad Backdrop (John D. Rockefeller)
 * Features golden-sunset oil derricks, passing steam train & animated 90% Monopoly Pie HUD!
 */
export const OilEmpireBackdrop: React.FC<{
  frame: number;
  monopolyPct: number;
}> = ({ frame, monopolyPct }) => {
  const trainX = ((frame * 7) % 1200) - 240;
  const pct = Math.min(90, Math.max(10, monopolyPct));
  const angle = (pct / 100) * Math.PI * 2;
  const largeArc = pct > 50 ? 1 : 0;
  const px = Math.sin(angle) * 58;
  const py = -Math.cos(angle) * 58;

  return (
    <g>
      <defs>
        <linearGradient id="oil-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E1832" />
          <stop offset="48%" stopColor="#9E4234" />
          <stop offset="100%" stopColor="#F2A84B" />
        </linearGradient>
        <linearGradient id="oil-ground" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2A2024" />
          <stop offset="100%" stopColor="#140E14" />
        </linearGradient>
      </defs>

      {/* Dramatic Golden-Crimson Industrial Sunset Sky */}
      <rect x={-120} y={-100} width={960} height={960} fill="url(#oil-sky)" />
      <circle cx={360} cy={520} r={140} fill="#FFE28C" opacity={0.45} />

      {/* Iconic Wooden Oil Derricks on Horizon */}
      {[105, 595].map((dx, idx) => (
        <g key={idx} transform={`translate(${dx}, 680)`}>
          <polygon points="-44,0 -10,-260 10,-260 44,0" fill="none" stroke="#1E141C" strokeWidth={8} strokeLinejoin="round" />
          <line x1={-32} y1={-70} x2={32} y2={-70} stroke="#1E141C" strokeWidth={5} />
          <line x1={-24} y1={-140} x2={24} y2={-140} stroke="#1E141C" strokeWidth={5} />
          <line x1={-16} y1={-200} x2={16} y2={-200} stroke="#1E141C" strokeWidth={5} />
          {/* Gushing black gold oil plume */}
          <path
            d={`M 0 -260 Q ${Math.sin(frame * 0.2 + idx) * 18} -310 ${-28 + idx * 56} -280`}
            fill="none"
            stroke="#16121A"
            strokeWidth={11}
            strokeLinecap="round"
            opacity={0.75}
          />
        </g>
      ))}

      {/* Railroad Trestle & Moving Steam Oil Tanker Train! */}
      <rect x={-120} y={718} width={960} height={16} fill="#18121A" />
      <g transform={`translate(${trainX}, 682)`}>
        {/* Locomotive */}
        <rect x={0} y={-10} width={94} height={46} rx={6} fill="#1E202E" stroke={INK} strokeWidth={4} />
        <rect x={68} y={-34} width={16} height={26} fill="#1E202E" stroke={INK} strokeWidth={3} />
        {/* Steam puff */}
        <circle cx={74 - (frame % 20)} cy={-48 - (frame % 15)} r={12} fill="#FAF4E8" opacity={0.5} />
        {/* Oil tanker cars */}
        {[-105, -210].map((cx) => (
          <g key={cx} transform={`translate(${cx}, 0)`}>
            <rect x={0} y={-4} width={92} height={38} rx={16} fill="#32384A" stroke={INK} strokeWidth={4} />
            <text x={46} y={20} textAnchor="middle" fill="#F8C846" fontFamily="Georgia, serif" fontWeight="bold" fontSize={13}>
              STANDARD OIL
            </text>
          </g>
        ))}
      </g>

      {/* Dark Oil-Rich Earth Floor */}
      <rect x={-120} y={840} width={960} height={500} fill="url(#oil-ground)" stroke={INK} strokeWidth={7} />

      {/* Animated 90% Monopoly Pie-Chart HUD */}
      <g transform="translate(360, 255)">
        <rect x={-230} y={-88} width={460} height={176} rx={20} fill="#161222" fillOpacity={0.92} stroke="#F8C644" strokeWidth={5.5} />
        {/* Pie Chart */}
        <g transform="translate(-134, 0)">
          <circle cx={0} cy={0} r={58} fill="#363B52" stroke={INK} strokeWidth={4} />
          <path
            d={`M 0 0 L 0 -58 A 58 58 0 ${largeArc} 1 ${px.toFixed(1)} ${py.toFixed(1)} Z`}
            fill="#F8C644"
            stroke={INK}
            strokeWidth={3.5}
          />
          <circle cx={0} cy={0} r={20} fill="#161222" />
        </g>
        {/* Stats */}
        <text x={-48} y={-22} fill="#D4CBE2" fontFamily="system-ui, sans-serif" fontWeight="800" fontSize={20}>
          CUOTA DE PETRÓLEO
        </text>
        <text x={-48} y={32} fill="#F8C644" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={54}>
          {Math.round(pct)}%
        </text>
        <text x={82} y={28} fill="#66F2C2" fontFamily="system-ui, sans-serif" fontWeight="800" fontSize={20}>
          MONOPOLIO
        </text>
      </g>
    </g>
  );
};

/**
 * 3. 1896 Geopolitical Naval Battle Backdrop (38-Minute Anglo-Zanzibar War!)
 * Features Indian Ocean twilight, British Ironclad Warship with cannon flashes,
 * Zanzibar Coastal Palace, Ticking 38:00 War Clock & White Surrender Flag!
 */
export const NavalWarMapBackdrop: React.FC<{
  frame: number;
  minutesElapsed: number;
  firing: boolean;
  surrendered: boolean;
}> = ({ frame, minutesElapsed, firing, surrendered }) => {
  const waveShift = Math.sin(frame * 0.08) * 14;
  const flash = firing && frame % 12 < 5;

  return (
    <g>
      <defs>
        <linearGradient id="war-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#161C34" />
          <stop offset="55%" stopColor={firing ? '#5E242E' : '#2C4268'} />
          <stop offset="100%" stopColor={firing ? '#D86A38' : '#7698B8'} />
        </linearGradient>
        <linearGradient id="war-sea" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1C3D64" />
          <stop offset="100%" stopColor="#0D1E36" />
        </linearGradient>
      </defs>

      {/* Dramatic Maritime Sky */}
      <rect x={-120} y={-100} width={960} height={840} fill="url(#war-sky)" />

      {/* Giant 38-Minute Countdown / Stopwatch HUD */}
      <g transform="translate(360, 215)">
        <rect x={-215} y={-64} width={430} height={128} rx={20} fill="#141624" fillOpacity={0.92} stroke={surrendered ? '#66F2C2' : '#FF5244'} strokeWidth={5.5} />
        <text x={0} y={-22} textAnchor="middle" fill="#D2D8EC" fontFamily="system-ui, sans-serif" fontWeight="800" fontSize={20}>
          🇬🇧 REINO UNIDO vs ZANZÍBAR (1896)
        </text>
        <text x={0} y={38} textAnchor="middle" fill={surrendered ? '#66F2C2' : '#FFE058'} fontFamily="monospace" fontWeight="900" fontSize={54}>
          09:{String(Math.min(38, Math.floor(minutesElapsed))).padStart(2, '0')} AM
        </text>
      </g>

      {/* Zanzibar Coastal Palace (Right Island) */}
      <g transform="translate(555, 650)">
        <path d="M -130 85 Q 0 55 150 85 L 170 130 L -150 130 Z" fill="#C8A26A" stroke={INK} strokeWidth={6} />
        {/* Palace walls & domes */}
        <rect x={-86} y={-55} width={172} height={130} rx={6} fill="#F2E4CC" stroke={INK} strokeWidth={6.5} />
        <path d="M -46 -55 C -46 -112, 46 -112, 46 -55 Z" fill="#D8B67A" stroke={INK} strokeWidth={6} />
        {[-52, 0, 52].map((wx) => (
          <path key={wx} d={`M ${wx - 14} 38 L ${wx - 14} 2 A 14 14 0 0 1 ${wx + 14} 2 L ${wx + 14} 38 Z`} fill="#2C2638" />
        ))}
        {/* Smoke plume when hit */}
        {(firing || surrendered) && (
          <g opacity={0.75}>
            <circle cx={-12 + Math.sin(frame * 0.1) * 10} cy={-125} r={28} fill="#464252" />
            <circle cx={22} cy={-156} r={34} fill="#5C586A" />
          </g>
        )}
        {/* White Surrender Flag waving at 9:38 AM! */}
        {surrendered && (
          <g transform="translate(0, -106)">
            <line x1={0} y1={0} x2={0} y2={-78} stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <path
              d={`M 0 -76 Q 32 ${-86 + Math.sin(frame * 0.25) * 8} 64 -74 L 64 -34 Q 32 ${-44 + Math.sin(frame * 0.25) * 8} 0 -36 Z`}
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth={4.5}
            />
          </g>
        )}
      </g>

      {/* British Ironclad Warship (Left Horizon) */}
      <g transform={`translate(175, ${695 + Math.sin(frame * 0.08) * 5})`}>
        {/* Steel hull */}
        <path d="M -135 0 L 125 0 L 105 46 L -118 46 Z" fill="#3A4458" stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
        {/* Superstructure & Smokestacks */}
        <rect x={-72} y={-44} width={118} height={44} rx={5} fill="#525E76" stroke={INK} strokeWidth={5.5} />
        <rect x={-48} y={-88} width={22} height={46} fill="#262C3A" stroke={INK} strokeWidth={4.5} />
        <rect x={6} y={-88} width={22} height={46} fill="#262C3A" stroke={INK} strokeWidth={4.5} />
        {/* Cannon barrel */}
        <line x1={55} y1={-18} x2={125} y2={-28} stroke={INK} strokeWidth={11} strokeLinecap="round" />
        {/* Muzzle flash! */}
        {flash && (
          <g transform="translate(135, -30)">
            <circle cx={0} cy={0} r={32} fill="#FFE866" opacity={0.9} />
            <circle cx={8} cy={0} r={16} fill="#FFFFFF" />
          </g>
        )}
      </g>

      {/* Indian Ocean Waves */}
      <rect x={-120} y={730} width={960} height={610} fill="url(#war-sea)" stroke={INK} strokeWidth={6} />
      {[790, 870, 960].map((wy, idx) => (
        <path
          key={wy}
          d={`M ${-80 + waveShift * (idx % 2 === 0 ? 1 : -1)} ${wy} Q 180 ${wy - 16} 360 ${wy} T 820 ${wy}`}
          fill="none"
          stroke="#5AA2E8"
          strokeWidth={4}
          opacity={0.28}
        />
      ))}
    </g>
  );
};
