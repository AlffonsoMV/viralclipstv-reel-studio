import React from 'react';
import { loadFont } from '@remotion/google-fonts/Montserrat';
import { PALETTE } from '../../engine/palette';
import { ParallaxLayer, useCamera } from '../../engine/Camera';
import { useSceneLight } from '../../engine/SceneContext';
import { ProduceDefs, ProduceKind, WoodenCrate, ProducePyramid } from './Produce';
import { WallClock, Pigeon } from '../props/WallClock';
import { Calendar } from '../props/Calendar';
import { Radio } from '../props/Radio';
import { Lightbulb } from '../props/Lightbulb';
import { Neighbor } from '../characters/presets';

const { fontFamily } = loadFont('normal', {
  weights: ['700', '800'],
  subsets: ['latin', 'latin-ext'],
});

const INK = PALETTE.ink;

/** Handcrafted miniature wooden chalkboard price stake tucked into market crates */
const MiniPriceTag: React.FC<{ x: number; y: number; text: string; rot?: number }> = ({
  x,
  y,
  text,
  rot = -5,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot})`}>
    <rect x={-2.5} y={8} width={5} height={18} fill="#B88248" stroke={INK} strokeWidth={1.8} />
    <rect x={-26} y={-14} width={52} height={24} rx={3} fill="#2A3230" stroke="#D9A86A" strokeWidth={2.6} />
    <rect x={-26} y={-14} width={52} height={24} rx={3} fill="none" stroke={INK} strokeWidth={1.6} />
    <text x={0} y={3} textAnchor="middle" fill="#FAF6EA" fontFamily={fontFamily} fontWeight={700} fontSize={12.5}>
      {text}
    </text>
  </g>
);

/** Curved wrought-iron shelf support bracket */
const ShelfBracket: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <path d="M -8 0 L 8 0 L 4 34 L -4 34 Z" fill="#322A38" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
    <path d="M -3 24 Q 10 18 14 2" fill="none" stroke="#322A38" strokeWidth={3.5} strokeLinecap="round" />
    <circle cx={0} cy={12} r={2} fill="#888096" />
  </g>
);

export interface MarketStallProps {
  variant: 'oscar' | 'paco';
  signText?: string;
  calendarDay?: number;
  calendarFalling?: { day: number; progress: number; direction?: number };
  showShelfRadio?: boolean;
  radioPlaying?: boolean;
  clockHour?: number;
  clockMinute?: number;
  pigeonsFlying?: boolean;
  showLightbulb?: boolean;
  bulbLit?: boolean;
  bulbSway?: number;
  showCounterPyramids?: boolean;
  showNeighbor?: boolean;
  frame?: number;
  behindCounter?: React.ReactNode;
  onCounter?: React.ReactNode;
  inFrontOfCounter?: React.ReactNode;
}

export const MarketStall: React.FC<MarketStallProps> = ({
  variant,
  signText,
  calendarDay = 0,
  calendarFalling,
  showShelfRadio = true,
  radioPlaying = true,
  clockHour = 10.6,
  clockMinute = 35,
  pigeonsFlying = false,
  showLightbulb = false,
  bulbLit = true,
  bulbSway = 0,
  showCounterPyramids = true,
  showNeighbor = true,
  frame = 0,
  behindCounter,
  onCounter,
  inFrontOfCounter,
}) => {
  const cam = useCamera();
  const sceneLight = useSceneLight();
  // Automatic Selective Optical Depth-of-Field blur on background wall & shelves on ALL close-ups!
  const bgBlur =
    cam.zoom > 1.22 && sceneLight.dofStrength > 0
      ? Math.min(3.6, (cam.zoom - 1.22) * 3.4) * sceneLight.dofStrength
      : 0;
  const dofFilterId = `auto-dof-${variant}`;

  const isOscar = variant === 'oscar';
  const awningColor = isOscar ? PALETTE.awningGreen : PALETTE.awningRed;
  const awningColorLight = isOscar ? '#48A46E' : '#F25A48';
  const awningColorDark = isOscar ? '#1D5434' : '#961E14';
  const signBg = isOscar ? PALETTE.signGreen : PALETTE.signRed;
  const signBgTop = isOscar ? '#328254' : '#9A3638';
  const title = signText ?? (isOscar ? 'FRUTAS ÓSCAR' : 'VERDURAS PACO');

  const stallLeft = -340;
  const stallRight = 716;
  const stallW = stallRight - stallLeft;
  const stallCenter = (stallLeft + stallRight) / 2;
  const stripeW = 88;
  const numStripes = 12;

  const oscarTopCrates: { x: number; w: number; produce: ProduceKind; tag?: string }[] = [
    { x: -308, w: 152, produce: 'oranges', tag: '2€/kg' },
    { x: 56, w: 152, produce: 'lemons', tag: '1.80€' },
    { x: 222, w: 152, produce: 'bananas', tag: 'BIO' },
    { x: 388, w: 152, produce: 'pears' },
    { x: 554, w: 146, produce: 'grapes' },
  ];

  const oscarBottomCrates: { x: number; w: number; produce: ProduceKind }[] = [
    { x: -308, w: 150, produce: 'lemons' },
    { x: -102, w: 150, produce: 'bananas' },
    { x: 60, w: 146, produce: 'pears' },
    { x: 224, w: 148, produce: 'grapes' },
    { x: 392, w: 148, produce: 'oranges' },
    { x: 556, w: 146, produce: 'apples' },
  ];

  const pacoTopCrates: { x: number; w: number; produce: ProduceKind; tag?: string }[] = [
    { x: -135, w: 148, produce: 'tomatoes' },
    { x: 36, w: 146, produce: 'cabbages', tag: '1.50€' },
    { x: 196, w: 146, produce: 'lemonLime' },
    { x: 356, w: 146, produce: 'onions', tag: 'BIO' },
    { x: 516, w: 146, produce: 'carrots', tag: '1.20€' },
    { x: 676, w: 146, produce: 'lemonLime' },
  ];

  const pacoBottomCrates: { x: number; w: number; produce: ProduceKind }[] = [
    { x: 34, w: 146, produce: 'onions' },
    { x: 196, w: 146, produce: 'carrots' },
    { x: 356, w: 146, produce: 'lemonLime' },
    { x: 516, w: 146, produce: 'tomatoes' },
    { x: 676, w: 146, produce: 'cabbages' },
  ];

  const topCrates = isOscar ? oscarTopCrates : pacoTopCrates;
  const bottomCrates = isOscar ? oscarBottomCrates : pacoBottomCrates;

  const effectiveCenter = isOscar ? stallCenter : 360;
  const effectiveLeft = isOscar ? stallLeft : -168;
  const effectiveRight = isOscar ? stallRight : 888;

  const tileSize = 44;
  const floorTile = 71.2;

  return (
    <g>
      <ProduceDefs />
      <defs>
        {/* Subtle glossy beveled ceramic wall tiles */}
        <pattern
          id={`wallTiles-${variant}`}
          width={tileSize}
          height={tileSize}
          patternUnits="userSpaceOnUse"
        >
          <rect width={tileSize} height={tileSize} fill={PALETTE.tileBg} />
          <rect x={2} y={2} width={tileSize - 4} height={tileSize - 4} fill="#F5F7F4" opacity={0.6} />
          <path d={`M ${tileSize} 0 L 0 0 0 ${tileSize}`} fill="none" stroke={PALETTE.tileGrout} strokeWidth={2.2} />
          <line x1={3} y1={3} x2={tileSize - 4} y2={3} stroke="#FFFFFF" strokeWidth={1.2} opacity={0.75} />
        </pattern>

        {/* Checkered ceramic floor with subtle sheen */}
        <pattern
          id={`floorCheck-${variant}`}
          x={26}
          y={1043}
          width={floorTile * 2}
          height={floorTile * 2}
          patternUnits="userSpaceOnUse"
        >
          <rect width={floorTile * 2} height={floorTile * 2} fill={PALETTE.floorLight} />
          <rect x={0} y={0} width={floorTile} height={floorTile} fill={PALETTE.floorDark} />
          <rect x={floorTile} y={floorTile} width={floorTile} height={floorTile} fill={PALETTE.floorDark} />
          <rect x={1} y={1} width={floorTile - 2} height={3} fill="#FFFFFF" opacity={0.14} />
          <rect x={floorTile + 1} y={1} width={floorTile - 2} height={3} fill="#FFFFFF" opacity={0.22} />
        </pattern>

        {/* Rich 3D oak counter front gradient */}
        <linearGradient id={`counterWood-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DDA862" />
          <stop offset="45%" stopColor="#CE9854" />
          <stop offset="88%" stopColor="#B48246" />
          <stop offset="100%" stopColor="#946632" />
        </linearGradient>

        {/* 3D pleated fabric gradients for awning stripes */}
        <linearGradient id={`awningPleatCol-${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={awningColorDark} />
          <stop offset="28%" stopColor={awningColorLight} />
          <stop offset="68%" stopColor={awningColor} />
          <stop offset="100%" stopColor={awningColorDark} />
        </linearGradient>
        <linearGradient id={`awningPleatWht-${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#CFD4CE" />
          <stop offset="28%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#ECEFE9" />
          <stop offset="100%" stopColor="#C4CAC4" />
        </linearGradient>

        {/* Deep ambient occlusion shadow bands (cast under shelves, awning & counter base!) */}
        <linearGradient id={`aoDown-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B1320" stopOpacity="0.32" />
          <stop offset="45%" stopColor="#1B1320" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#1B1320" stopOpacity="0" />
        </linearGradient>

        {/* Floor glossy specular reflection gradient */}
        <linearGradient id={`floorSheen-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1A110C" stopOpacity="0.26" />
          <stop offset="12%" stopColor="#1A110C" stopOpacity="0" />
          <stop offset="45%" stopColor="#FFF7E4" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#1A141E" stopOpacity="0.16" />
        </linearGradient>

        {/* 3D Sign plate gradient */}
        <linearGradient id={`sign3D-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={signBgTop} />
          <stop offset="100%" stopColor={signBg} />
        </linearGradient>

        {/* 3D Metallic Teal Pillar gradient */}
        <linearGradient id={`pillar3D-${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#205246" />
          <stop offset="35%" stopColor="#4A9E8A" />
          <stop offset="75%" stopColor={PALETTE.pillarTeal} />
          <stop offset="100%" stopColor="#1C483E" />
        </linearGradient>

        <clipPath id={`behindCounterClip-${variant}`}>
          <rect x={effectiveLeft - 100} y={-200} width={stallW + 400} height={936} />
        </clipPath>
        {bgBlur > 0.05 && (
          <filter id={dofFilterId} x="-4%" y="-4%" width="108%" height="108%">
            <feGaussianBlur stdDeviation={bgBlur} />
          </filter>
        )}
      </defs>

      {/* ========= PLANE 0: FAR EXTERIOR MARKET HALL (2.5D Parallax -0.07) ========= */}
      <ParallaxLayer depth={-0.07}>
        <rect x={-980} y={-900} width={2400} height={920} fill={PALETTE.extWall} />
        <rect x={-980} y={-900} width={2400} height={420} fill="#FFF8E4" opacity={0.28} />
        <g opacity={0.24} stroke="#8B8678" strokeWidth={4} fill="rgba(255,250,232,0.35)">
          <rect x={effectiveCenter - 170} y={-780} width={160} height={240} />
          <line x1={effectiveCenter - 90} y1={-780} x2={effectiveCenter - 90} y2={-540} />
          <line x1={effectiveCenter - 170} y1={-660} x2={effectiveCenter - 10} y2={-660} />
          <rect x={effectiveCenter + 10} y={-780} width={160} height={240} />
          <line x1={effectiveCenter + 90} y1={-780} x2={effectiveCenter + 90} y2={-540} />
          <line x1={effectiveCenter + 10} y1={-660} x2={effectiveCenter + 170} y2={-660} />
        </g>

        <rect x={effectiveCenter - 260} y={-850} width={32} height={740} fill={`url(#pillar3D-${variant})`} stroke={INK} strokeWidth={4} />
        <rect x={effectiveCenter + 228} y={-850} width={32} height={740} fill={`url(#pillar3D-${variant})`} stroke={INK} strokeWidth={4} />

        {isOscar && (
          <WallClock
            x={effectiveCenter}
            y={-455}
            radius={188}
            hour={clockHour}
            minute={clockMinute}
          />
        )}

        {isOscar && (() => {
          const flyT = pigeonsFlying ? Math.min(1, frame / 50) : 0;
          const pData = [
            { bx: -210, by: -175, fx: -330, fy: -490, flip: false, s: 1.0 },
            { bx: -140, by: -175, fx: -260, fy: -420, flip: true, s: 0.95 },
            { bx: 20, by: -165, fx: 210, fy: -380, flip: false, s: 0.9 },
            { bx: 340, by: -165, fx: 580, fy: -410, flip: true, s: 1.0 },
          ];
          return (
            <g>
              {pData.map((p, i) => (
                <Pigeon
                  key={i}
                  x={p.bx + (p.fx - p.bx) * flyT}
                  y={p.by + (p.fy - p.by) * flyT}
                  scale={p.s}
                  flipX={p.flip}
                  flying={pigeonsFlying}
                  frame={frame + i * 5}
                />
              ))}
            </g>
          );
        })()}
      </ParallaxLayer>

      {/* ========= NEIGHBORING FISHMONGER STALL ========= */}
      {isOscar && (
        <g>
          <rect x={-820} y={0} width={452} height={740} fill="#E6EEF5" />
          <rect x={-820} y={0} width={452} height={740} fill={`url(#wallTiles-${variant})`} opacity={0.65} />
          <rect x={-820} y={382} width={452} height={22} fill={PALETTE.shelfWood} stroke={INK} strokeWidth={3.5} />
          <rect x={-820} y={685} width={452} height={22} fill={PALETTE.shelfWood} stroke={INK} strokeWidth={3.5} />
          <WoodenCrate x={-600} y={382} width={160} height={72} produce="fish" idPrefix="nfish1" />
          <WoodenCrate x={-600} y={685} width={160} height={72} produce="fish" idPrefix="nfish2" />
          <rect x={-820} y={735} width={452} height={26} fill={PALETTE.fishCounterBlueDark} stroke={INK} strokeWidth={3.5} />
          <rect x={-820} y={761} width={452} height={282} fill={PALETTE.fishCounterBlue} stroke={INK} strokeWidth={3.5} />
          {showNeighbor && (
            <Neighbor
              pose={{
                x: -415,
                y: 805,
                scale: 0.9,
                showLegs: true,
                headTilt: Math.sin(frame * 0.12) * 3,
                leftArm: { elbow: [-80, 20], hand: [-75, 80] },
                rightArm: { elbow: [75, 10], hand: [68, 60] },
                frame,
              }}
            />
          )}
          {Array.from({ length: 5 }).map((_, i) => {
            const sx = -808 + i * stripeW;
            const isColor = i % 2 === 0;
            return (
              <path
                key={i}
                d={`M ${sx} 0 L ${sx + stripeW} 0 L ${sx + stripeW} 130 A ${stripeW / 2} 34 0 0 1 ${sx} 130 Z`}
                fill={isColor ? PALETTE.awningBlue : PALETTE.awningWhite}
                stroke={INK}
                strokeWidth={3.8}
              />
            );
          })}
          <rect x={-396} y={-120} width={28} height={1165} fill={`url(#pillar3D-${variant})`} stroke={INK} strokeWidth={4} />
        </g>
      )}

      {/* ========= BACKGROUND DEPTH GROUP (Auto Optical DoF softens subtly on close-ups!) ========= */}
      <g filter={bgBlur > 0.05 ? `url(#${dofFilterId})` : undefined}>
        {/* PLANE 1: BACK TILED WALL WITH 2.5D PARALLAX (-0.025) + LIVE PBR CERAMIC LIGHT SHEEN */}
        <ParallaxLayer depth={-0.025}>
          <rect x={effectiveLeft - 30} y={0} width={stallW + 60} height={750} fill={`url(#wallTiles-${variant})`} />
          <rect x={effectiveLeft - 30} y={0} width={stallW + 60} height={750} fill="url(#pbr-ceramic-sheen)" />
          <rect x={effectiveLeft} y={0} width={75} height={745} fill="#1E1826" opacity={0.07} />
          <rect x={effectiveRight - 75} y={0} width={75} height={745} fill="#1E1826" opacity={0.07} />
          <rect x={effectiveLeft} y={132} width={stallW} height={120} fill={`url(#aoDown-${variant})`} />
        </ParallaxLayer>

        {/* PLANE 2: UPPER & LOWER 3D SHELVES + CRATES + CHALKBOARD TAGS + WROUGHT-IRON BRACKETS */}
        {topCrates.map((c, i) => (
          <g key={`top-${i}`}>
            <WoodenCrate x={c.x} y={382} width={c.w} height={76} produce={c.produce} idPrefix={`${variant}-top-${i}`} />
            {c.tag && <MiniPriceTag x={c.x + c.w * 0.72} y={294} text={c.tag} rot={i % 2 === 0 ? 6 : -5} />}
          </g>
        ))}

        {isOscar && <Calendar x={-114} y={192} day={calendarDay} fallingPage={calendarFalling} />}

        {/* Wrought-iron brackets supporting upper shelf */}
        {[effectiveLeft + 140, effectiveLeft + 460, effectiveLeft + 780].map((bx, i) => (
          <ShelfBracket key={`ub-${i}`} x={bx} y={404} />
        ))}

        {/* Top Wooden Shelf Plank + cast AO shadow */}
        <rect x={effectiveLeft} y={404} width={stallW} height={44} fill={`url(#aoDown-${variant})`} />
        <rect x={effectiveLeft} y={382} width={stallW} height={22} fill={PALETTE.shelfWood} stroke={INK} strokeWidth={4} />
        <rect x={effectiveLeft + 3} y={385} width={stallW - 6} height={4.5} fill="#E4B87E" opacity={0.5} />
        <rect x={effectiveLeft + 2} y={396} width={stallW - 4} height={6} fill={PALETTE.shelfWoodDark} opacity={0.62} />

        {isOscar && showShelfRadio && (
          <Radio x={516} y={298} scale={1.0} playing={radioPlaying} frame={frame} />
        )}

        {bottomCrates.map((c, i) => (
          <WoodenCrate key={`bot-${i}`} x={c.x} y={685} width={c.w} height={74} produce={c.produce} idPrefix={`${variant}-bot-${i}`} />
        ))}

        {/* Lower Wooden Shelf Plank + cast AO shadow */}
        <rect x={effectiveLeft} y={707} width={stallW} height={32} fill={`url(#aoDown-${variant})`} />
        <rect x={effectiveLeft} y={685} width={stallW} height={22} fill={PALETTE.shelfWood} stroke={INK} strokeWidth={4} />
        <rect x={effectiveLeft + 3} y={688} width={stallW - 6} height={4.5} fill="#E4B87E" opacity={0.5} />
        <rect x={effectiveLeft + 2} y={699} width={stallW - 4} height={6} fill={PALETTE.shelfWoodDark} opacity={0.62} />
      </g>

      {/* ========= PLANE 3: CHARACTERS BEHIND COUNTER (ALWAYS RAZOR-SHARP!) ========= */}
      <g clipPath={`url(#behindCounterClip-${variant})`}>{behindCounter}</g>

      {/* ========= COUNTERTOP 3D FRUIT PYRAMIDS ========= */}
      {showCounterPyramids && isOscar && (
        <>
          <ProducePyramid cx={-135} baseY={736} kind="oranges" scale={1.08} />
          <ProducePyramid cx={586} baseY={736} kind="apples" scale={1.04} />
        </>
      )}
      {showCounterPyramids && !isOscar && (
        <>
          <ProducePyramid cx={52} baseY={736} kind="tomatoes" scale={1.06} />
          <ProducePyramid cx={664} baseY={736} kind="cabbages" scale={1.06} />
        </>
      )}

      {/* ========= PLANE 4: 3D BEVELED WOODEN COUNTER WITH ORGANIC OAK GRAIN ========= */}
      <rect x={effectiveLeft} y={735} width={stallW} height={26} fill={PALETTE.counterLipTop} stroke={INK} strokeWidth={4.2} />
      <rect x={effectiveLeft + 3} y={738} width={stallW - 6} height={7} fill="#F2CA92" opacity={0.58} />
      <rect x={effectiveLeft + 3} y={754} width={stallW - 6} height={5} fill="#6E441E" opacity={0.48} />

      <rect x={effectiveLeft} y={761} width={stallW} height={282} fill={`url(#counterWood-${variant})`} stroke={INK} strokeWidth={4.2} />
      <rect x={effectiveLeft + 2} y={763} width={stallW - 4} height={28} fill={`url(#aoDown-${variant})`} />
      {Array.from({ length: 14 }).map((_, i) => {
        const px = effectiveLeft + 44 + i * 78;
        if (px >= effectiveRight - 10) return null;
        return (
          <g key={i}>
            <line x1={px} y1={763} x2={px} y2={1041} stroke={PALETTE.counterSeam} strokeWidth={2} opacity={0.42} />
            <line x1={px + 2.5} y1={763} x2={px + 2.5} y2={1041} stroke="#F5CD94" strokeWidth={1.3} opacity={0.28} />
            {/* Delicate organic oak grain wave per plank */}
            <path
              d={`M ${px + 22} 790 Q ${px + 34} 885 ${px + 20} 1010`}
              fill="none"
              stroke="#94622C"
              strokeWidth={1.6}
              opacity={0.14}
            />
          </g>
        );
      })}
      <rect x={effectiveLeft + 2} y={1026} width={stallW - 4} height={15} fill="#7B4E24" opacity={0.52} />

      {/* ========= CHECKERED CERAMIC FLOOR WITH GLOSSY SHEEN & BASEBOARD AO ========= */}
      <rect x={-900} y={1043} width={2200} height={550} fill={`url(#floorCheck-${variant})`} />
      <rect x={-900} y={1043} width={2200} height={320} fill={`url(#floorSheen-${variant})`} />
      <line x1={-900} y1={1043} x2={1300} y2={1043} stroke={INK} strokeWidth={4.2} />

      {/* ========= STALL METALLIC PILLARS, TRUSS, 3D SIGN & PLEATED AWNING ========= */}
      <rect x={effectiveLeft - 28} y={-120} width={28} height={1165} fill={`url(#pillar3D-${variant})`} stroke={INK} strokeWidth={4} />
      <rect x={effectiveRight} y={-120} width={28} height={1165} fill={`url(#pillar3D-${variant})`} stroke={INK} strokeWidth={4} />

      <rect x={-820} y={-136} width={2100} height={18} fill={`url(#pillar3D-${variant})`} stroke={INK} strokeWidth={4} />
      <rect x={-820} y={-20} width={2100} height={22} fill={INK} />
      <g stroke={INK} strokeWidth={3.5} fill="none" strokeLinejoin="round">
        {Array.from({ length: 24 }).map((_, i) => {
          const vx = -780 + i * 70;
          return <polyline key={i} points={`${vx},-118 ${vx + 35},-22 ${vx + 70},-118`} />;
        })}
      </g>

      {/* 3D Beveled Enamel Header Sign */}
      <g transform={`translate(${effectiveCenter}, -76)`}>
        <rect x={-356} y={-52} width={720} height={108} rx={14} fill="#140E18" opacity={0.28} />
        <rect x={-360} y={-58} width={720} height={108} rx={14} fill={`url(#sign3D-${variant})`} stroke={INK} strokeWidth={5} />
        <rect x={-348} y={-46} width={696} height={84} rx={8} fill="none" stroke={PALETTE.signGreenInner} strokeWidth={3.5} opacity={0.88} />
        {/* Glossy enamel top reflection strip */}
        <rect x={-342} y={-42} width={684} height={24} rx={5} fill="#FFFFFF" opacity={0.09} />
        <text x={0} y={20} textAnchor="middle" fill="#142218" fontFamily={fontFamily} fontWeight={800} fontSize={64} letterSpacing="0.03em" opacity={0.35}>
          {title}
        </text>
        <text x={0} y={17} textAnchor="middle" fill="#FAF7F0" fontFamily={fontFamily} fontWeight={800} fontSize={64} letterSpacing="0.03em">
          {title}
        </text>
      </g>

      {/* PLANE 5: 3D Pleated Scalloped Awning with Foreground Parallax (+0.015) */}
      <ParallaxLayer depth={0.015}>
        <g>
          {/* Curved scalloped drop shadow cast onto tiled wall */}
          {Array.from({ length: numStripes }).map((_, i) => {
            const ax = isOscar ? -315 + i * stripeW : effectiveLeft + i * stripeW;
            return (
              <path
                key={`sh-${i}`}
                d={`M ${ax} 12 L ${ax + stripeW} 12 L ${ax + stripeW} 144 A ${stripeW / 2} 36 0 0 1 ${ax} 144 Z`}
                fill="#181220"
                opacity={0.18}
              />
            );
          })}
          {/* 3D cylindrical pleated fabric stripes */}
          {Array.from({ length: numStripes }).map((_, i) => {
            const ax = isOscar ? -315 + i * stripeW : effectiveLeft + i * stripeW;
            const isColored = i % 2 === 0;
            return (
              <g key={i}>
                <path
                  d={`M ${ax} 0 L ${ax + stripeW} 0 L ${ax + stripeW} 130 A ${stripeW / 2} 35 0 0 1 ${ax} 130 Z`}
                  fill={isColored ? `url(#awningPleatCol-${variant})` : `url(#awningPleatWht-${variant})`}
                  stroke={INK}
                  strokeWidth={4}
                  strokeLinejoin="round"
                />
                {/* Subtle sunlit ridge highlight along front crest of pleat */}
                <line x1={ax + 24} y1={8} x2={ax + 24} y2={132} stroke="#FFFFFF" strokeWidth={5} opacity={isColored ? 0.14 : 0.4} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      </ParallaxLayer>

      {/* Hanging Vintage Tungsten Lightbulb */}
      {showLightbulb && (
        <Lightbulb x={186} topY={0} bulbY={252} swayDeg={bulbSway} lit={bulbLit} />
      )}

      {/* Props on counter */}
      {onCounter}

      {/* Characters standing in front of counter on the checkered floor */}
      {inFrontOfCounter}
    </g>
  );
};
