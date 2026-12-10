import React from 'react';
import { PALETTE } from '../../engine/palette';
import { autoBlink, clamp } from '../../engine/math';
import { useSceneLight } from '../../engine/SceneContext';

const INK = PALETTE.ink;

export type CatEyeStyle = 'smug' | 'normal' | 'happyArc' | 'wide';

export interface CatPose {
  x: number;
  y: number;
  scale?: number;
  flipX?: boolean;
  bodyBob?: number;
  headTilt?: number;
  squash?: number;
  eyes?: CatEyeStyle;
  /** Swishing S-curve tail animation speed */
  tailSwish?: number;
  /** Cute mischievous red bowtie (for the accomplice twist!) */
  hasBowtie?: boolean;
  /** Raised paw for high-five / wave (0..1) */
  pawRaise?: number;
  frame?: number;
}

/**
 * Reusable 2.5D Articulated Tuxedo Cat ("Michi")
 * Features: 3D shaded sleek charcoal & cream coat, glowing emerald eyes with vertical slits,
 * swishing S-tail, twitching triangular ears, whiskers, optional bowtie & live SceneLight rim-lights!
 */
export const Cat: React.FC<{ pose: CatPose }> = ({ pose }) => {
  const sceneLight = useSceneLight();
  const {
    x,
    y,
    scale = 1,
    flipX = false,
    bodyBob = 0,
    headTilt = 0,
    squash = 0,
    eyes = 'smug',
    tailSwish = 1,
    hasBowtie = false,
    pawRaise = 0,
    frame = 0,
  } = pose;

  const sqX = 1 + clamp(squash, -0.22, 0.22);
  const sqY = 1 / sqX;
  const uid = `cat-${Math.round(x)}-${Math.round(y)}`;
  const swish = Math.sin(frame * 0.16 * tailSwish) * 18;
  const earTwitch = frame % 95 < 6 ? 8 : 0;
  const blink = eyes === 'smug' || eyes === 'normal' ? autoBlink(frame, 128, 53) : 0;

  const ldx = sceneLight.keyX - x;
  const ldy = sceneLight.keyY - (y - 50);
  const ld = Math.max(1, Math.hypot(ldx, ldy));
  const lnx = (ldx / ld) * (flipX ? -1 : 1);
  const lny = ldy / ld;
  const localLx = clamp((ldx / Math.max(0.25, scale)) * (flipX ? -1 : 1), -600, 600);
  const localLy = clamp(ldy / Math.max(0.25, scale), -600, 600);
  const useNormalRim = sceneLight.rimIntensity > 0.28;

  return (
    <g transform={`translate(${x}, ${y + bodyBob}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <defs>
        <radialGradient id={`${uid}-coat`} cx={`${40 + lnx * 18}%`} cy="28%" r="74%">
          <stop offset="0%" stopColor="#565068" />
          <stop offset="52%" stopColor="#322C40" />
          <stop offset="100%" stopColor="#1B1726" />
        </radialGradient>
        <clipPath id={`${uid}-hclip`}>
          <ellipse cx={0} cy={0} rx={52} ry={44} />
        </clipPath>
        {useNormalRim && (
          <filter id={`${uid}-nrim`} x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="dome" />
            <feSpecularLighting
              in="dome"
              surfaceScale="7"
              specularConstant={clamp(0.45 + sceneLight.rimIntensity * 0.85, 0.35, 1.35)}
              specularExponent="18"
              lightingColor={sceneLight.rimColor}
              result="spec"
            >
              <fePointLight x={Math.round(localLx)} y={Math.round(localLy)} z="150" />
            </feSpecularLighting>
            <feComposite in="spec" in2="SourceAlpha" operator="in" result="specClip" />
            <feColorMatrix in="specClip" type="matrix" values="0.52 0 0 0 0  0 0.52 0 0 0  0 0 0.52 0 0  0 0 0 0.62 0" result="specSoft" />
            <feBlend in="SourceGraphic" in2="specSoft" mode="screen" />
          </filter>
        )}
      </defs>

      {/* Dual-Layer Colored Contact AO Shadow shifting away from live light */}
      <ellipse cx={-lnx * 12} cy={62} rx={60} ry={13} fill={sceneLight.shadowTint ?? '#16102E'} opacity={0.26} />
      <ellipse cx={0} cy={62} rx={42} ry={5} fill="#0E081C" opacity={0.44} />

      <g transform={`translate(0, 58) scale(${sqX}, ${sqY}) translate(0, -58)`} filter={useNormalRim ? `url(#${uid}-nrim)` : undefined}>
        {/* Swishing graceful S-curve cat tail */}
        <path
          d={`M -30 34 C ${-78} ${24 + swish * 0.4}, ${-82 + swish} ${-38}, ${-46 + swish * 0.8} ${-56}`}
          fill="none"
          stroke={INK}
          strokeWidth={15}
          strokeLinecap="round"
        />
        <path
          d={`M -30 34 C ${-78} ${24 + swish * 0.4}, ${-82 + swish} ${-38}, ${-46 + swish * 0.8} ${-56}`}
          fill="none"
          stroke="#3E384E"
          strokeWidth={7}
          strokeLinecap="round"
        />

        {/* Sleek seated cat body */}
        <ellipse cx={0} cy={18} rx={38} ry={44} fill={`url(#${uid}-coat)`} stroke={INK} strokeWidth={7.5} />
        {/* Tuxedo white bib */}
        <ellipse cx={6} cy={14} rx={19} ry={28} fill="#F7F4EE" />

        {/* Neat white tuxedo paws */}
        <ellipse cx={-16} cy={56} rx={13} ry={8.5} fill="#F7F4EE" stroke={INK} strokeWidth={5.5} />
        <ellipse
          cx={18 + pawRaise * 26}
          cy={56 - pawRaise * 58}
          rx={13}
          ry={9}
          fill="#F7F4EE"
          stroke={INK}
          strokeWidth={5.5}
          transform={`rotate(${-pawRaise * 30} ${18 + pawRaise * 26} ${56 - pawRaise * 58})`}
        />

        {/* Sculpted Cat Head */}
        <g transform={`translate(4, -52) rotate(${headTilt})`}>
          {/* Triangular ears with Klaus Subsurface Scattering translucent glow! */}
          <g transform={`rotate(${-earTwitch} -34 -34)`}>
            <polygon points="-44,-14 -42,-58 -8,-34" fill={`url(#${uid}-coat)`} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <polygon points="-38,-22 -36,-46 -18,-33" fill="#FF8CA8" />
            <polygon points="-36,-25 -35,-42 -22,-33" fill={sceneLight.sssColor ?? '#FF8648'} opacity={0.45 + sceneLight.rimIntensity * 0.35} />
          </g>
          <g transform={`rotate(${earTwitch} 34 -34)`}>
            <polygon points="44,-14 42,-58 8,-34" fill={`url(#${uid}-coat)`} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <polygon points="38,-22 36,-46 18,-33" fill="#FF8CA8" />
            <polygon points="36,-25 35,-42 22,-33" fill={sceneLight.sssColor ?? '#FF8648'} opacity={0.45 + sceneLight.rimIntensity * 0.35} />
          </g>

          <ellipse cx={0} cy={0} rx={52} ry={44} fill={`url(#${uid}-coat)`} />

          {/* Live rim-light + cute white tuxedo muzzle */}
          <g clipPath={`url(#${uid}-hclip)`}>
            {sceneLight.rimIntensity > 0.05 && (
              <ellipse
                cx={-lnx * 7}
                cy={-lny * 7}
                rx={52}
                ry={44}
                fill="none"
                stroke={sceneLight.rimColor}
                strokeWidth={8}
                opacity={sceneLight.rimIntensity * 0.55}
              />
            )}
            <ellipse cx={0} cy={24} rx={34} ry={22} fill="#F7F4EE" />
          </g>

          <ellipse cx={0} cy={0} rx={52} ry={44} fill="none" stroke={INK} strokeWidth={7.5} />

          {/* Glowing Emerald Cat Eyes */}
          {blink > 0.6 ? (
            <g stroke="#FAF6F0" strokeWidth={5} strokeLinecap="round" fill="none">
              <line x1={-28} y1={-4} x2={-10} y2={-4} />
              <line x1={10} y1={-4} x2={28} y2={-4} />
            </g>
          ) : eyes === 'happyArc' ? (
            <g stroke="#FAF6F0" strokeWidth={6} strokeLinecap="round" fill="none">
              <path d="M -29 -2 Q -19 -14 -9 -2" />
              <path d="M 9 -2 Q 19 -14 29 -2" />
            </g>
          ) : (
            <g>
              {[-19, 19].map((ex, i) => (
                <g key={i}>
                  <ellipse cx={ex} cy={-5} rx={11.5} ry={eyes === 'wide' ? 12 : 9.5} fill="#6CE68A" stroke={INK} strokeWidth={3.5} />
                  <ellipse cx={ex} cy={-5} rx={3.6} ry={eyes === 'wide' ? 8.5 : 7} fill={INK} />
                  <circle cx={ex - 3} cy={-8.5} r={2.6} fill="#FFFFFF" />
                  {eyes === 'smug' && (
                    <rect x={ex - 13} y={-15} width={26} height={7} rx={2} fill="#322C40" />
                  )}
                </g>
              ))}
            </g>
          )}

          {/* Tiny pink triangle nose + cheeky cat smile */}
          <polygon points="-5,9 5,9 0,15" fill="#F48EA4" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <path d="M -12 18 Q -6 25 0 18 Q 6 25 12 18" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />

          {/* Crisp whiskers */}
          <g stroke="#EAE6EE" strokeWidth={2.4} strokeLinecap="round" opacity={0.85}>
            <line x1={-34} y1={12} x2={-62} y2={8} />
            <line x1={-34} y1={18} x2={-60} y2={20} />
            <line x1={34} y1={12} x2={62} y2={8} />
            <line x1={34} y1={18} x2={60} y2={20} />
          </g>
        </g>

        {/* Optional crimson accomplice bowtie seated crisply at neck collar! */}
        {hasBowtie && (
          <g transform="translate(5, -3)">
            <polygon points="-20,-10 0,-1 -20,10" fill="#E83A3A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <polygon points="20,-10 0,-1 20,10" fill="#C92828" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <circle cx={0} cy={0} r={5.8} fill="#F7D24E" stroke={INK} strokeWidth={2.4} />
          </g>
        )}
      </g>
    </g>
  );
};
