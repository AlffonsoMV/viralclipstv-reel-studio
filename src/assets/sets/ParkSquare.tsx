import React from 'react';
import { PALETTE } from '../../engine/palette';
import { ParallaxLayer, useCamera } from '../../engine/Camera';
import { useSceneLight } from '../../engine/SceneContext';
import { ParkBench, StoneFountain, VictorianLamp } from '../props/ParkProps';
import { ClothBanner } from '../../engine/physics/Cloth';
import { DepthHazeLayer, ForegroundFrame } from '../../engine/DepthAtmosphere';
import { InteractiveLeaves, VolumetricSteam } from '../../engine/physics/Atmosphere';
import { detNoise } from '../../engine/math';

const INK = PALETTE.ink;

export type ParkTimeOfDay = 'day' | 'goldenHour' | 'night';

export interface ParkSquareProps {
  timeOfDay?: ParkTimeOfDay;
  /** Lit Victorian streetlamps (automatic at night, optional at goldenHour) */
  lampsLit?: boolean;
  frame?: number;
  /** Optional world X & frame of a physical impact/step to swirl fallen park leaves! */
  leafDisturb?: { x: number; frame: number };
  /** Characters/animals sitting behind or beside the fountain */
  midground?: React.ReactNode;
  /** Characters/animals sitting on or near the park bench */
  onBench?: React.ReactNode;
  /** Main foreground characters, animals & props standing on the plaza */
  foreground?: React.ReactNode;
}

/**
 * Reusable 2.5D Multi-Plane Parallax European Town Park & Fountain Plaza (Engine v4.0):
 * - Plane 0 (depth -0.10): Dynamic Day / Golden Hour / Starry Night Sky + Clouds/Moon + Distant Rooftops
 * - Aerial Perspective DepthHazeLayer separating distant sky/town from park foliage
 * - Plane 1 (depth -0.045): Lush 3D park trees, iron fence & Verlet cloth festival flag (Auto Selective DoF on close-ups!)
 * - Plane 2 (depth 0): Tiered animated StoneFountain with splash & mist vapor, Victorian streetlamp, oak ParkBench, swirling InteractiveLeaves & PBR cobblestone plaza
 * - Plane 3 (depth +0.18): Blurred ForegroundFrame overhanging branches sweeping across camera corners!
 */
export const ParkSquare: React.FC<ParkSquareProps> = ({
  timeOfDay = 'day',
  lampsLit,
  frame = 0,
  leafDisturb,
  midground,
  onBench,
  foreground,
}) => {
  const cam = useCamera();
  const sceneLight = useSceneLight();
  const isNight = timeOfDay === 'night';
  const isGolden = timeOfDay === 'goldenHour';
  const lampOn = lampsLit ?? (isNight || isGolden);

  const bgBlur =
    cam.zoom > 1.22 && sceneLight.dofStrength > 0
      ? Math.min(3.8, (cam.zoom - 1.22) * 3.5) * sceneLight.dofStrength
      : 0;
  const dofId = `park-dof-${timeOfDay}`;

  // Sky palette per time of day
  const skyTop = isNight ? '#0B1330' : isGolden ? '#3F4C86' : '#58A8EC';
  const skyMid = isNight ? '#162552' : isGolden ? '#DC7C56' : '#96D4FA';
  const skyBot = isNight ? '#24366A' : isGolden ? '#FFD47E' : '#EBF7FF';

  const treeLight = isNight ? '#2B4E56' : isGolden ? '#76A84C' : '#6CC258';
  const treeMid = isNight ? '#1A343E' : isGolden ? '#487A3A' : '#459642';
  const treeDark = isNight ? '#10212B' : isGolden ? '#2B4E2C' : '#286432';

  const cobbleLight = isNight ? '#4A526E' : isGolden ? '#E0B996' : '#DBD4C8';
  const cobbleDark = isNight ? '#3A415A' : isGolden ? '#C69A76' : '#C6BEB0';

  return (
    <g>
      <defs>
        <linearGradient id={`parkSky-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="56%" stopColor={skyMid} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>

        <radialGradient id={`treeCanopy-${timeOfDay}`} cx="34%" cy="26%" r="72%">
          <stop offset="0%" stopColor={treeLight} />
          <stop offset="58%" stopColor={treeMid} />
          <stop offset="100%" stopColor={treeDark} />
        </radialGradient>

        {/* Cobblestone plaza tile pattern */}
        <pattern id={`cobble-${timeOfDay}`} width={96} height={52} patternUnits="userSpaceOnUse">
          <rect width={96} height={52} fill={cobbleDark} />
          <rect x={3} y={3} width={42} height={21} rx={6} fill={cobbleLight} stroke={INK} strokeWidth={1.6} opacity={0.85} />
          <rect x={50} y={3} width={43} height={21} rx={6} fill={cobbleLight} stroke={INK} strokeWidth={1.6} opacity={0.78} />
          <rect x={24} y={28} width={44} height={21} rx={6} fill={cobbleLight} stroke={INK} strokeWidth={1.6} opacity={0.82} />
          <rect x={-22} y={28} width={42} height={21} rx={6} fill={cobbleLight} stroke={INK} strokeWidth={1.6} opacity={0.75} />
          <rect x={72} y={28} width={42} height={21} rx={6} fill={cobbleLight} stroke={INK} strokeWidth={1.6} opacity={0.75} />
        </pattern>

        <linearGradient id="plazaSheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141020" stopOpacity="0.22" />
          <stop offset="18%" stopColor="#141020" stopOpacity="0" />
          <stop offset="70%" stopColor="#FFF7E2" stopOpacity={isNight ? 0.05 : 0.14} />
          <stop offset="100%" stopColor="#100C1C" stopOpacity="0.26" />
        </linearGradient>

        {bgBlur > 0.05 && (
          <filter id={dofId} x="-4%" y="-4%" width="108%" height="108%">
            <feGaussianBlur stdDeviation={bgBlur} />
          </filter>
        )}
      </defs>

      {/* ========= PLANE 0: FAR SKY, CLOUDS / STARS & TOWN SILHOUETTE (depth -0.10) ========= */}
      <g filter={bgBlur > 0.05 ? `url(#${dofId})` : undefined}>
        <ParallaxLayer depth={-0.1}>
          <rect x={-900} y={-600} width={2500} height={1450} fill={`url(#parkSky-${timeOfDay})`} />

          {/* Glowing low golden sunset sun */}
          {isGolden && (
            <g>
              <circle cx={140} cy={310} r={190} fill="#FFE69A" opacity={0.28} />
              <circle cx={140} cy={310} r={86} fill="#FFF2BA" opacity={0.85} />
            </g>
          )}

          {/* Twinkling starry sky + crescent moon at night */}
          {isNight && (
            <g>
              {Array.from({ length: 38 }).map((_, i) => {
                const sx = -260 + (detNoise(i * 19.7) * 0.5 + 0.5) * 1280;
                const sy = -120 + (detNoise(i * 41.3) * 0.5 + 0.5) * 560;
                const twinkle = 0.45 + 0.55 * Math.sin(frame * 0.08 + i * 1.9);
                return <circle key={i} cx={sx} cy={sy} r={1.8 + (i % 3) * 0.9} fill="#FFF8DC" opacity={twinkle} />;
              })}
              {/* Glowing crescent moon */}
              <g transform="translate(560, 150)">
                <circle cx={0} cy={0} r={74} fill="#88B4FF" opacity={0.16} />
                <path d="M 10 -42 A 44 44 0 1 0 36 32 A 34 34 0 1 1 10 -42 Z" fill="#FFF7D4" />
              </g>
            </g>
          )}

          {/* Drifting fluffy 3D clouds in day / golden hour */}
          {!isNight && (
            <g opacity={isGolden ? 0.72 : 0.92}>
              {[
                { bx: 80, by: 165, s: 1.05 },
                { bx: 480, by: 120, s: 0.85 },
                { bx: 780, by: 210, s: 0.95 },
              ].map((c, i) => {
                const cx = c.bx + ((frame * (0.28 + i * 0.08)) % 220) - 60;
                return (
                  <g key={i} transform={`translate(${cx}, ${c.by}) scale(${c.s})`}>
                    <ellipse cx={0} cy={0} rx={68} ry={26} fill={isGolden ? '#FFE0BA' : '#FFFFFF'} />
                    <circle cx={-28} cy={-16} r={28} fill={isGolden ? '#FFE9CC' : '#FFFFFF'} />
                    <circle cx={14} cy={-22} r={34} fill={isGolden ? '#FFF0D8' : '#FFFFFF'} />
                    <circle cx={42} cy={-10} r={22} fill={isGolden ? '#FFE4C2' : '#FFFFFF'} />
                  </g>
                );
              })}
            </g>
          )}

          {/* Distant European town silhouette with tiny lit windows at night */}
          <g opacity={isNight ? 0.65 : 0.32} fill={isNight ? '#151E3E' : isGolden ? '#8C6268' : '#7A9CB8'}>
            <rect x={-400} y={420} width={150} height={360} />
            <polygon points="-400,420 -325,360 -250,420" />
            <rect x={-230} y={470} width={170} height={310} />
            <rect x={440} y={440} width={160} height={340} />
            <polygon points="440,440 520,380 600,440" />
            <rect x={620} y={480} width={180} height={300} />
          </g>
        </ParallaxLayer>

        {/* AERIAL PERSPECTIVE DEPTH HAZE separating distant town from mid park trees! */}
        <DepthHazeLayer
          color={isNight ? '#243C7A' : isGolden ? '#FFBE78' : '#CBEBFF'}
          opacity={isNight ? 0.34 : isGolden ? 0.28 : 0.24}
          y={280}
          height={560}
        />

        {/* ========= PLANE 1: LUSH 3D PARK TREES, HEDGES & WROUGHT-IRON FENCE (depth -0.045) ========= */}
        <ParallaxLayer depth={-0.045}>
          {/* Lush rolling green park lawn */}
          <path
            d="M -600 720 Q 120 660 440 715 Q 760 665 1300 725 L 1300 1000 L -600 1000 Z"
            fill={isNight ? '#19353B' : isGolden ? '#6C9842' : '#6AC256'}
            stroke={INK}
            strokeWidth={4}
          />

          {/* 3D Rounded Park Trees framing left & right */}
          {[
            { tx: -110, ty: 560, s: 1.2 },
            { tx: 78, ty: 590, s: 0.96 },
            { tx: 650, ty: 575, s: 1.15 },
            { tx: 830, ty: 610, s: 0.95 },
          ].map((t, i) => (
            <g key={i} transform={`translate(${t.tx}, ${t.ty}) scale(${t.s})`}>
              {/* Trunk */}
              <path d="M -20 175 L -14 0 L 14 0 L 22 175 Z" fill="#6E482C" stroke={INK} strokeWidth={4.5} />
              {/* Layered 3D spherical foliage canopy */}
              <circle cx={-56} cy={-38} r={66} fill={`url(#treeCanopy-${timeOfDay})`} stroke={INK} strokeWidth={4.5} />
              <circle cx={56} cy={-34} r={64} fill={`url(#treeCanopy-${timeOfDay})`} stroke={INK} strokeWidth={4.5} />
              <circle cx={0} cy={-95} r={78} fill={`url(#treeCanopy-${timeOfDay})`} stroke={INK} strokeWidth={4.5} />
              <ellipse cx={-22} cy={-128} rx={36} ry={16} fill="#FFFFFF" opacity={isNight ? 0.08 : 0.22} />
            </g>
          ))}

          {/* Decorative black wrought-iron park railing along back hedge */}
          <g stroke={INK} strokeWidth={3.5} opacity={0.75}>
            <line x1={-500} y1={725} x2={1200} y2={725} strokeWidth={5} />
            <line x1={-500} y1={795} x2={1200} y2={795} strokeWidth={5} />
            {Array.from({ length: 42 }).map((_, i) => {
              const rx = -480 + i * 40;
              return <line key={i} x1={rx} y1={715} x2={rx} y2={805} />;
            })}
          </g>

          {/* Manicured lush park hedge bushes */}
          <g fill={`url(#treeCanopy-${timeOfDay})`} stroke={INK} strokeWidth={4}>
            {[-260, -140, -20, 100, 560, 680, 800].map((bx, i) => (
              <circle key={i} cx={bx} cy={805} r={62 + (i % 2) * 14} />
            ))}
          </g>

          {/* Verlet 2D Cloth Park Pennant Banner fluttering gently in the breeze! */}
          <ClothBanner
            x={168}
            y={565}
            width={118}
            height={58}
            frame={frame}
            pinMode="left"
            color={isNight ? '#B83440' : '#E0443A'}
            accentColor="#F7CF4E"
            wind={0.85}
            windTurbulence={0.55}
            gravity={0.45}
            showPole
          />
        </ParallaxLayer>
      </g>

      {/* ========= PLANE 2: MAIN COBBLESTONE PLAZA STAGE (RAZOR-SHARP!) ========= */}
      {/* Raised stone plaza curb */}
      <rect x={-700} y={825} width={2200} height={24} fill={isNight ? '#5C6482' : '#E2DACD'} stroke={INK} strokeWidth={4} />
      {/* Cobblestone walkway floor + live PBR light sheen */}
      <rect x={-700} y={849} width={2200} height={650} fill={`url(#cobble-${timeOfDay})`} />
      <rect x={-700} y={849} width={2200} height={650} fill="url(#plazaSheen)" />
      <rect x={-700} y={849} width={2200} height={650} fill="url(#pbr-ceramic-sheen)" opacity={0.55} />

      {/* Ornate Tiered Limestone Fountain centered in plaza + delicate mist vapor */}
      <StoneFountain x={360} baseY={868} scale={0.98} frame={frame} />
      <VolumetricSteam x={360} y={770} frame={frame} riseHeight={95} spread={75} puffs={5} opacity={isNight ? 0.16 : 0.08} />

      {/* Interactive Fallen Park Leaves that swirl up on footsteps/impacts! */}
      <InteractiveLeaves
        floorY={1025}
        xStart={65}
        xEnd={655}
        count={7}
        frame={frame}
        disturbX={leafDisturb?.x ?? 360}
        disturbFrame={leafDisturb?.frame ?? -999}
      />

      {/* Midground slot (e.g. Michi the Cat perched near fountain or pigeons) */}
      {midground}

      {/* Glowing Victorian Streetlamp on left plaza edge */}
      <VictorianLamp x={92} baseY={920} height={585} lit={lampOn} />

      {/* Cozy Oak & Wrought-Iron Park Bench */}
      <ParkBench x={215} baseY={992} width={310} />

      {/* Characters sitting on or right beside bench */}
      {onBench}

      {/* Main foreground characters, Dog, Cat, Briefcase & Props */}
      {foreground}

      {/* ========= PLANE 3: SUBTLE FOREGROUND SILHOUETTE FRAMING (depth +0.18) ========= */}
      <ForegroundFrame kind="parkBranches" isNight={isNight} frame={frame} opacity={isNight ? 0.42 : 0.28} />
    </g>
  );
};
