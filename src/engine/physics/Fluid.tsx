import React from 'react';
import { PALETTE } from '../palette';
import { useSceneLight } from '../SceneContext';
import { clamp, detNoise } from '../math';
import { evalFluidWaveY } from './verlet';

const INK = PALETTE.ink;

export interface LiquidSurfaceProps {
  x: number;
  y: number;
  width: number;
  height: number;
  frame: number;
  /** Top sunlit water color */
  surfaceColor?: string;
  /** Deep refractive underwater color */
  deepColor?: string;
  /** Wave height amplitude in px */
  waveAmp?: number;
  /** Optional droplet ripple events */
  ripples?: { x: number; startFrame: number; strength?: number }[];
  /** Rounded basin corner radius */
  rx?: number;
}

/**
 * Crystalline Volumetric 2D/2.5D Liquid Surface (Studio Ghibli / Pixar Crystal Water Style)!
 * Translucent rather than opaque: lets submerged details shine through while showing
 * a 3D perspective top meniscus plane, clean Snell-refracted underwater light shafts,
 * soft caustic pool on the floor, and a delicate glossy surface highlight!
 */
export const LiquidSurface: React.FC<LiquidSurfaceProps> = ({
  x,
  y,
  width,
  height,
  frame,
  surfaceColor = '#B6F5FF',
  deepColor = '#28A2DC',
  waveAmp = 5.5,
  ripples = [],
  rx = 16,
}) => {
  const sceneLight = useSceneLight();
  const uid = `liq-${Math.round(x)}-${Math.round(y)}`;
  const samples = 28;

  // Back & front wave ridges form a true 3D translucent top meniscus plane!
  const backPts: string[] = [];
  const frontPts: string[] = [];
  const backArr: [number, number][] = [];
  const frontArr: [number, number][] = [];

  for (let i = 0; i <= samples; i++) {
    const nx = i / samples;
    const px = x + nx * width;
    const by = y - 14 + evalFluidWaveY(nx, frame - 10, waveAmp * 0.58, 2.0, 0.11);
    const fy = y + evalFluidWaveY(nx, frame, waveAmp, 2.3, 0.15, ripples);
    backArr.push([px, by]);
    frontArr.push([px, fy]);
    backPts.push(`${px.toFixed(1)},${by.toFixed(1)}`);
    frontPts.push(`${px.toFixed(1)},${fy.toFixed(1)}`);
  }

  // Translucent 3D top meniscus ribbon connecting back ridge -> front ridge
  const meniscusD = `M ${backPts.join(' L ')} L ${[...frontPts].reverse().join(' L ')} Z`;
  const bodyD = `M ${x} ${y + height} L ${frontPts.join(' L ')} L ${x + width} ${y + height} Z`;
  const frontCrestD = `M ${frontPts.join(' L ')}`;
  const backCrestD = `M ${backPts.join(' L ')}`;

  // Compute Snell's Law refracted underwater light ray direction from live SceneLight!
  const ldx = (x + width * 0.5) - sceneLight.keyX;
  const ldy = Math.max(80, y - sceneLight.keyY);
  // Air (n=1.0) -> Water (n=1.333) bends ray steeper toward vertical!
  const sinIn = clamp(ldx / Math.hypot(ldx, ldy), -0.85, 0.85);
  const sinRef = sinIn / 1.333;
  const tanRef = sinRef / Math.sqrt(Math.max(0.1, 1 - sinRef * sinRef));
  const rayDx = tanRef * height;
  const entryCenter = clamp(sceneLight.keyX, x + width * 0.18, x + width * 0.82);

  return (
    <g>
      <defs>
        {/* Translucent crystal-clear water depth gradient (NOT opaque!) */}
        <linearGradient id={`${uid}-vol`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={surfaceColor} stopOpacity="0.24" />
          <stop offset="42%" stopColor={deepColor} stopOpacity="0.38" />
          <stop offset="100%" stopColor="#0E5A94" stopOpacity="0.56" />
        </linearGradient>

        {/* Luminous translucent top meniscus surface sheen */}
        <linearGradient id={`${uid}-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E6FBFF" stopOpacity="0.52" />
          <stop offset="100%" stopColor={surfaceColor} stopOpacity="0.22" />
        </linearGradient>

        {/* Soft refracted underwater light shaft gradient */}
        <linearGradient id={`${uid}-shaft`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sceneLight.rimColor} stopOpacity="0.34" />
          <stop offset="55%" stopColor="#B8F6FF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#9EEFFF" stopOpacity="0.02" />
        </linearGradient>

        {/* Delicate caustic floor pool where refracted rays land */}
        <radialGradient id={`${uid}-floorGlow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={sceneLight.rimColor} stopOpacity="0.46" />
          <stop offset="55%" stopColor="#94F2FF" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#94F2FF" stopOpacity="0" />
        </radialGradient>

        <clipPath id={`${uid}-clip`}>
          <rect x={x} y={y - 32} width={width} height={height + 32} rx={rx} />
        </clipPath>
        <clipPath id={`${uid}-bodyClip`}>
          <path d={bodyD} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${uid}-clip)`}>
        {/* 1. Translucent 3D perspective top surface plane */}
        <path d={meniscusD} fill={`url(#${uid}-top)`} />

        {/* 2. Crystal-clear translucent water volume (lets submerged pebbles/tiles shine through!) */}
        <path d={bodyD} fill={`url(#${uid}-vol)`} />

        {/* 3. Clean Snell-refracted light shafts bending downward through the crystal water */}
        <g clipPath={`url(#${uid}-bodyClip)`}>
          {[-0.26, -0.09, 0.08, 0.24].map((off, i) => {
            const topX = entryCenter + off * width + Math.sin(frame * 0.08 + i * 1.9) * 14;
            const topW = 24 + (i % 2) * 14;
            const botX = topX + rayDx;
            const botW = topW * 1.65;
            const sway = Math.cos(frame * 0.11 + i * 2.3) * 10;
            return (
              <polygon
                key={i}
                points={`${(topX - topW / 2).toFixed(1)},${y - 12} ${(topX + topW / 2).toFixed(1)},${y - 12} ${(botX + botW / 2 + sway).toFixed(1)},${y + height} ${(botX - botW / 2 + sway).toFixed(1)},${y + height}`}
                fill={`url(#${uid}-shaft)`}
                opacity={0.55 + 0.35 * Math.sin(frame * 0.1 + i * 1.5)}
              />
            );
          })}

          {/* Soft glowing refracted caustic pool resting gently on the tank bottom */}
          <ellipse
            cx={clamp(entryCenter + rayDx * 0.85, x + 70, x + width - 70)}
            cy={y + height - 10}
            rx={width * 0.34}
            ry={18}
            fill={`url(#${uid}-floorGlow)`}
          />
          {/* Minimalist delicate caustic light filaments right on the bottom bed */}
          {[-0.18, 0, 0.18].map((off, i) => {
            const cx = clamp(entryCenter + rayDx * 0.85 + off * width + Math.sin(frame * 0.1 + i * 2) * 12, x + 40, x + width - 40);
            return (
              <ellipse
                key={`c-${i}`}
                cx={cx}
                cy={y + height - 9 + (i % 2) * 3}
                rx={28 + Math.sin(frame * 0.14 + i) * 9}
                ry={3.2}
                fill="#EEFDFF"
                opacity={0.42}
              />
            );
          })}
        </g>

        {/* 4. Ultra-clean luminous meniscus glass highlights along the wave crests */}
        <path d={backCrestD} fill="none" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" opacity={0.42} />
        <path d={frontCrestD} fill="none" stroke="#FFFFFF" strokeWidth={3.6} strokeLinecap="round" opacity={0.88} />
        <path d={frontCrestD} fill="none" stroke={surfaceColor} strokeWidth={7} strokeLinecap="round" opacity={0.22} />

        {/* Subtle rising tiny crystal air bubbles */}
        {[0, 1, 2, 3, 4].map((i) => {
          const bx = x + width * (0.16 + i * 0.17) + Math.sin(frame * 0.1 + i * 2.4) * 9;
          const prog = ((frame * (0.65 + (i % 3) * 0.22) + i * 31) % height) / height;
          const by = y + height - prog * (height - 14);
          const br = 2.4 + (i % 3) * 1.3;
          return (
            <g key={`bub-${i}`} opacity={0.62 * (1 - prog * 0.4)}>
              <circle cx={bx} cy={by} r={br} fill="none" stroke="#FFFFFF" strokeWidth={1.4} />
              <circle cx={bx - br * 0.35} cy={by - br * 0.35} r={br * 0.3} fill="#FFFFFF" />
            </g>
          );
        })}
      </g>
    </g>
  );
};

export interface ViscousBlobProps {
  x: number;
  y: number;
  frame: number;
  /** Width of viscous puddle/drip source */
  width?: number;
  /** Primary viscous color (e.g. '#F5A623' honey, '#5EE648' slime, '#C82834' wax/jam) */
  color?: string;
  /** Darker core/edge tint */
  darkColor?: string;
  /** Specular gloss color */
  highlightColor?: string;
  /** Viscosity 0.2 (runny syrup) .. 1.0 (thick honey/slime) */
  viscosity?: number;
  /** Number of oozing metaball drips */
  drips?: number;
}

/**
 * True SVG Metaball Viscous Fluid Engine (Honey, Slime, Melted Wax, Jam, Lava, Drool)!
 * Uses `feGaussianBlur` + steep alpha-threshold `feColorMatrix` so droplets physically merge,
 * stretch into thin necks, pinch off under gravity, and coalesce with glossy specular sheen!
 */
export const ViscousBlob: React.FC<ViscousBlobProps> = ({
  x,
  y,
  frame,
  width = 140,
  color = '#F5A824',
  darkColor = '#B8640A',
  highlightColor = '#FFF5C4',
  viscosity = 0.72,
  drips = 4,
}) => {
  const uid = `visc-${Math.round(x)}-${Math.round(y)}`;
  const speed = 0.045 * (1.25 - clamp(viscosity, 0.2, 1.0) * 0.85);

  return (
    <g transform={`translate(${x}, ${y})`}>
      <defs>
        {/* True Metaball Threshold Goo Filter! */}
        <filter id={`${uid}-goo`} x="-35%" y="-35%" width="170%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
        <linearGradient id={`${uid}-grad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} />
          <stop offset="75%" stopColor={darkColor} />
          <stop offset="100%" stopColor={darkColor} />
        </linearGradient>
      </defs>

      {/* Gooey metaball outer ink silhouette */}
      <g filter={`url(#${uid}-goo)`}>
        {/* Main thick reservoir blob */}
        <ellipse cx={0} cy={0} rx={width * 0.52} ry={19} fill={darkColor} />
        <ellipse cx={0} cy={-2} rx={width * 0.48} ry={16} fill={`url(#${uid}-grad)`} />

        {/* Stretching gravity drips that elongate, pinch off & fall */}
        {Array.from({ length: drips }).map((_, i) => {
          const frac = drips === 1 ? 0 : i / (drips - 1) - 0.5;
          const dx = frac * (width * 0.72);
          const phase = (frame * speed + i * 0.37) % 1;
          // Slow elastic stretch -> rapid pinch-off fall
          const stretchY = phase < 0.65 ? Math.pow(phase / 0.65, 1.6) * 58 : 58 + Math.pow((phase - 0.65) / 0.35, 2) * 86;
          const neckR = phase < 0.65 ? 11 - (phase / 0.65) * 4.5 : 5;
          const dropR = phase < 0.65 ? 9 + (phase / 0.65) * 6 : 14 * (1 - (phase - 0.65) * 0.6);

          return (
            <g key={i}>
              {/* Elastic stretching meniscus neck */}
              <ellipse cx={dx} cy={Math.min(26, stretchY * 0.42)} rx={neckR} ry={Math.min(28, stretchY * 0.45 + 8)} fill={color} />
              {/* Teardrop metaball bulb */}
              <circle cx={dx} cy={stretchY} r={Math.max(4, dropR)} fill={color} />
            </g>
          );
        })}
      </g>

      {/* Wet glossy specular catchlights (drawn crisp above metaball threshold!) */}
      <ellipse cx={-width * 0.22} cy={-6} rx={width * 0.16} ry={4.2} fill={highlightColor} opacity={0.85} />
      <ellipse cx={width * 0.18} cy={-5} rx={width * 0.08} ry={3} fill={highlightColor} opacity={0.7} />
      {Array.from({ length: drips }).map((_, i) => {
        const frac = drips === 1 ? 0 : i / (drips - 1) - 0.5;
        const dx = frac * (width * 0.72);
        const phase = (frame * speed + i * 0.37) % 1;
        const stretchY = phase < 0.65 ? Math.pow(phase / 0.65, 1.6) * 58 : 58 + Math.pow((phase - 0.65) / 0.35, 2) * 86;
        return (
          <circle
            key={`glint-${i}`}
            cx={dx - 3.5}
            cy={stretchY - 3.5}
            r={3.2}
            fill={highlightColor}
            opacity={phase < 0.9 ? 0.85 : 0}
          />
        );
      })}
    </g>
  );
};

/**
 * Ballistic Liquid Splash & Droplet Burst Emitter (water, milk, juice, paint)!
 * Droplets stretch dynamically along their velocity vector and spawn expanding impact ripples!
 */
export const SplashEmitter: React.FC<{
  x: number;
  y: number;
  frame: number;
  /** Frame when splash triggers (or loopPeriod for continuous fountain splashes) */
  triggerFrame?: number;
  loopPeriod?: number;
  count?: number;
  color?: string;
  spreadX?: number;
  launchVy?: number;
  gravity?: number;
}> = ({
  x,
  y,
  frame,
  triggerFrame = 0,
  loopPeriod = 0,
  count = 10,
  color = '#A6EEFF',
  spreadX = 75,
  launchVy = -11,
  gravity = 0.72,
}) => {
  const localF = loopPeriod > 0 ? (frame - triggerFrame + loopPeriod * 100) % loopPeriod : frame - triggerFrame;
  if (localF < 0 || localF > 42) return null;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Expanding surface splash ring */}
      {localF < 26 && (
        <ellipse
          cx={0}
          cy={2}
          rx={10 + localF * 3.8}
          ry={3 + localF * 0.9}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={Math.max(1, 3.2 - localF * 0.1)}
          opacity={clamp(1 - localF / 26, 0, 0.85)}
        />
      )}

      {/* Velocity-stretched ballistic droplets */}
      {Array.from({ length: count }).map((_, i) => {
        const vx = detNoise(i * 17.3 + 1) * spreadX * 0.14;
        const vy0 = launchVy * (0.65 + (detNoise(i * 9.1 + 4) * 0.5 + 0.5) * 0.55);
        const dt = localF - (i % 3) * 1.2;
        if (dt <= 0) return null;
        const px = vx * dt;
        const py = vy0 * dt + 0.5 * gravity * dt * dt;
        if (py > 18) return null;

        const vy = vy0 + gravity * dt;
        const ang = (Math.atan2(vy, vx) * 180) / Math.PI;
        const speedMag = Math.hypot(vx, vy);
        const stretch = clamp(1 + speedMag * 0.08, 1, 2.3);
        const r = 3.2 + (i % 3) * 1.4;
        const op = clamp(1 - dt / 34, 0, 0.92);

        return (
          <g key={i} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${stretch.toFixed(2)}, ${(1 / Math.sqrt(stretch)).toFixed(2)})`} opacity={op}>
            <circle cx={0} cy={0} r={r} fill={color} stroke={INK} strokeWidth={1.3} />
            <circle cx={-r * 0.25} cy={-r * 0.25} r={r * 0.36} fill="#FFFFFF" opacity={0.85} />
          </g>
        );
      })}
    </g>
  );
};
