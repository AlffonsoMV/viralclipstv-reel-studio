import React from 'react';
import { PALETTE } from '../../engine/palette';
import { autoBlink, clamp } from '../../engine/math';
import { useSceneLight } from '../../engine/SceneContext';

const INK = PALETTE.ink;

export type DogEyeStyle = 'normal' | 'puppyWide' | 'happyArc' | 'crossed' | 'clenched' | 'smug';
export type DogMouthStyle = 'pant' | 'smile' | 'sealed' | 'puffed' | 'smirk' | 'drool';

export interface DogPose {
  x: number;
  y: number;
  scale?: number;
  flipX?: boolean;
  bodyBob?: number;
  headTilt?: number;
  squash?: number;
  /** Tail wag speed multiplier (0 = still, 1 = happy wag, 2 = frantic) */
  tailWag?: number;
  eyes?: DogEyeStyle;
  mouth?: DogMouthStyle;
  blush?: number;
  redness?: number;
  sweat?: boolean;
  /** Optional raised front paw (0..1) for high-five or holding a sign */
  pawRaise?: number;
  frame?: number;
}

function blendHex(a: string, b: string, t: number): string {
  const c = clamp(t, 0, 1);
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  return `rgb(${Math.round(pa[0] + (pb[0] - pa[0]) * c)},${Math.round(pa[1] + (pb[1] - pa[1]) * c)},${Math.round(pa[2] + (pb[2] - pa[2]) * c)})`;
}

/**
 * Reusable 2.5D Articulated Golden Park Dog ("Bruno")
 * Features: 3D spherical fur shading, live SceneLightContext rim-lights,
 * wagging curved tail, bouncing floppy ears, expressive eyes/mouths, squash & stretch!
 */
export const Dog: React.FC<{ pose: DogPose; pawProp?: React.ReactNode }> = ({ pose, pawProp }) => {
  const sceneLight = useSceneLight();
  const {
    x,
    y,
    scale = 1,
    flipX = false,
    bodyBob = 0,
    headTilt = 0,
    squash = 0,
    tailWag = 1,
    eyes = 'normal',
    mouth = 'smile',
    blush = 0,
    redness = 0,
    sweat = false,
    pawRaise = 0,
    frame = 0,
  } = pose;

  const sqX = 1 + clamp(squash, -0.22, 0.22);
  const sqY = 1 / sqX;
  const uid = `dog-${Math.round(x)}-${Math.round(y)}`;

  const furLight = blendHex('#FFD580', '#FF9880', redness);
  const furMid = blendHex('#F0A944', '#E65A46', redness);
  const furDark = blendHex('#B8701E', '#A82A1E', redness);

  const wagAngle = tailWag > 0 ? Math.sin(frame * 0.45 * tailWag) * 26 : 0;
  const earBounce = Math.sin(frame * 0.18) * 3 + bodyBob * 0.6;
  const blink = eyes === 'normal' || eyes === 'smug' ? autoBlink(frame, 102, 29) : 0;

  // Live light vector for reactive normal-map rim-light
  const ldx = sceneLight.keyX - x;
  const ldy = sceneLight.keyY - (y - 60);
  const ld = Math.max(1, Math.hypot(ldx, ldy));
  const lnx = (ldx / ld) * (flipX ? -1 : 1);
  const lny = ldy / ld;
  const localLx = clamp((ldx / Math.max(0.25, scale)) * (flipX ? -1 : 1), -600, 600);
  const localLy = clamp(ldy / Math.max(0.25, scale), -600, 600);
  const useNormalRim = sceneLight.rimIntensity > 0.28;

  return (
    <g transform={`translate(${x}, ${y + bodyBob}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <defs>
        <radialGradient id={`${uid}-fur`} cx={`${42 + lnx * 18}%`} cy="30%" r="74%">
          <stop offset="0%" stopColor={furLight} />
          <stop offset="56%" stopColor={furMid} />
          <stop offset="100%" stopColor={furDark} />
        </radialGradient>
        <radialGradient id={`${uid}-belly`} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#FFF7E6" />
          <stop offset="100%" stopColor="#E6D2B0" />
        </radialGradient>
        <clipPath id={`${uid}-headclip`}>
          <ellipse cx={0} cy={0} rx={66} ry={58} />
        </clipPath>
        {useNormalRim && (
          <filter id={`${uid}-nrim`} x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="5.5" result="dome" />
            <feSpecularLighting
              in="dome"
              surfaceScale="7"
              specularConstant={clamp(0.4 + sceneLight.rimIntensity * 0.8, 0.3, 1.25)}
              specularExponent="18"
              lightingColor={sceneLight.rimColor}
              result="spec"
            >
              <fePointLight x={Math.round(localLx)} y={Math.round(localLy)} z="155" />
            </feSpecularLighting>
            <feComposite in="spec" in2="SourceAlpha" operator="in" result="specClip" />
            <feColorMatrix in="specClip" type="matrix" values="0.48 0 0 0 0  0 0.48 0 0 0  0 0 0.48 0 0  0 0 0 0.58 0" result="specSoft" />
            <feBlend in="SourceGraphic" in2="specSoft" mode="screen" />
          </filter>
        )}
      </defs>

      {/* Dual-Layer Colored Contact AO Shadow shifting away from live light */}
      <ellipse cx={-lnx * 14} cy={76} rx={78} ry={16} fill={sceneLight.shadowTint ?? '#16102E'} opacity={0.24} />
      <ellipse cx={0} cy={76} rx={58} ry={6.5} fill="#0E081C" opacity={0.42} />

      <g transform={`translate(0, 72) scale(${sqX}, ${sqY}) translate(0, -72)`} filter={useNormalRim ? `url(#${uid}-nrim)` : undefined}>
        {/* Wagging curved 3D tail */}
        <g transform={`translate(-48, 22) rotate(${wagAngle})`}>
          <path
            d="M 0 0 Q -36 -28 -26 -62 Q -10 -46 -4 -14 Z"
            fill={`url(#${uid}-fur)`}
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path d="M -25 -58 Q -18 -46 -18 -36" stroke="#FFF4DC" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
        </g>

        {/* Seated plump 3D body */}
        <ellipse cx={-6} cy={22} rx={54} ry={56} fill={`url(#${uid}-fur)`} stroke={INK} strokeWidth={8.5} />
        {/* Creamy chest patch */}
        <ellipse cx={8} cy={26} rx={30} ry={40} fill={`url(#${uid}-belly)`} />
        {/* Upward color-bleed bounce (e.g. aqua water caustics or golden cash glow!) */}
        {(sceneLight.bounceIntensity ?? 0) > 0.05 && (
          <ellipse cx={4} cy={52} rx={36} ry={18} fill={sceneLight.bounceColor ?? '#7BE8FF'} opacity={(sceneLight.bounceIntensity ?? 0) * 0.4} />
        )}
        {/* Red leather dog collar + golden brass tag! */}
        <path d="M -38 -18 Q 2 -4 42 -18" fill="none" stroke="#D93632" strokeWidth={13} strokeLinecap="round" />
        <path d="M -38 -18 Q 2 -4 42 -18" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <circle cx={4} cy={-3} r={10} fill="#F2CA48" stroke={INK} strokeWidth={3} />
        <circle cx={1} cy={-6} r={2.5} fill="#FFF7C8" opacity={0.85} />

        {/* Back hind haunch + paws resting on ground */}
        <ellipse cx={-42} cy={66} rx={20} ry={12} fill={`url(#${uid}-belly)`} stroke={INK} strokeWidth={6.5} />
        <ellipse cx={28} cy={68} rx={18} ry={11} fill={`url(#${uid}-belly)`} stroke={INK} strokeWidth={6.5} />

        {/* Front left paw (can raise up for high-five / holding sign!) */}
        <g transform={`translate(${-14 + pawRaise * 16}, ${56 - pawRaise * 64}) rotate(${-pawRaise * 35})`}>
          <rect x={-12} y={-22} width={24} height={42} rx={12} fill={`url(#${uid}-fur)`} stroke={INK} strokeWidth={6.5} />
          <ellipse cx={2} cy={16} rx={15} ry={10} fill={`url(#${uid}-belly)`} stroke={INK} strokeWidth={6} />
          {pawProp && <g transform="translate(8, -14)">{pawProp}</g>}
        </g>

        {/* Sculpted 3D Dog Head */}
        <g transform={`translate(6, -64) rotate(${headTilt})`}>
          {/* Floppy bouncing back ears with KLAUS SUBSURFACE SCATTERING (SSS) warm backlit translucency! */}
          <g transform={`translate(-54, -22) rotate(${-18 - earBounce})`}>
            <ellipse cx={-8} cy={22} rx={22} ry={38} fill={furDark} stroke={INK} strokeWidth={7.5} />
            {(sceneLight.sssIntensity ?? 0.4) > 0.1 && (
              <ellipse
                cx={-14}
                cy={24}
                rx={11}
                ry={28}
                fill={sceneLight.sssColor ?? '#FF8648'}
                opacity={clamp((sceneLight.sssIntensity ?? 0.4) * (0.42 + sceneLight.rimIntensity * 0.5), 0.15, 0.72)}
              />
            )}
          </g>
          <g transform={`translate(54, -22) rotate(${18 + earBounce})`}>
            <ellipse cx={8} cy={22} rx={22} ry={38} fill={furDark} stroke={INK} strokeWidth={7.5} />
            {(sceneLight.sssIntensity ?? 0.4) > 0.1 && (
              <ellipse
                cx={14}
                cy={24}
                rx={11}
                ry={28}
                fill={sceneLight.sssColor ?? '#FF8648'}
                opacity={clamp((sceneLight.sssIntensity ?? 0.4) * (0.42 + sceneLight.rimIntensity * 0.5), 0.15, 0.72)}
              />
            )}
          </g>

          {/* Main 3D head oval */}
          <ellipse cx={0} cy={0} rx={66} ry={58} fill={`url(#${uid}-fur)`} />

          {/* Reactive SceneLight rim-light + upward color bounce inside head edge */}
          <g clipPath={`url(#${uid}-headclip)`}>
            {sceneLight.rimIntensity > 0.05 && (
              <ellipse
                cx={-lnx * 8}
                cy={-lny * 8}
                rx={66}
                ry={58}
                fill="none"
                stroke={sceneLight.rimColor}
                strokeWidth={9}
                opacity={sceneLight.rimIntensity * 0.55}
              />
            )}
            {/* Creamy lower cheek mask */}
            <ellipse cx={0} cy={28} rx={52} ry={32} fill={`url(#${uid}-belly)`} />
            {(sceneLight.bounceIntensity ?? 0) > 0.05 && (
              <ellipse cx={0} cy={50} rx={44} ry={16} fill={sceneLight.bounceColor ?? '#7BE8FF'} opacity={(sceneLight.bounceIntensity ?? 0) * 0.38} />
            )}
          </g>

          {/* Outer crisp ink head outline + Klaus Light-Reactive warm crown kiss */}
          <ellipse cx={0} cy={0} rx={66} ry={58} fill="none" stroke={INK} strokeWidth={8.5} />
          {sceneLight.rimIntensity > 0.35 && (
            <path
              d="M -42 -42 Q 0 -64 42 -42"
              fill="none"
              stroke={sceneLight.rimColor}
              strokeWidth={3.6}
              strokeLinecap="round"
              opacity={clamp(sceneLight.rimIntensity * 0.62, 0, 0.68)}
            />
          )}

          {/* Rosy blush cheeks */}
          {blush > 0.05 && (
            <g opacity={blush}>
              <circle cx={-38} cy={14} r={14} fill="#F898A8" opacity={0.75} />
              <circle cx={38} cy={14} r={14} fill="#F898A8" opacity={0.75} />
            </g>
          )}

          {/* Expressive Dog Eyes */}
          {blink > 0.6 ? (
            <g stroke={INK} strokeWidth={6.5} strokeLinecap="round" fill="none">
              <path d="M -34 -8 Q -22 -2 -10 -8" />
              <path d="M 10 -8 Q 22 -2 34 -8" />
            </g>
          ) : eyes === 'puppyWide' ? (
            <g>
              {[-22, 22].map((ex, i) => (
                <g key={i}>
                  <circle cx={ex} cy={-10} r={16} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
                  <circle cx={ex} cy={-10} r={9} fill={INK} />
                  <circle cx={ex - 3} cy={-13} r={3.6} fill="#FFFFFF" />
                  <circle cx={ex + 3} cy={-7} r={1.8} fill="#FFFFFF" opacity={0.85} />
                </g>
              ))}
            </g>
          ) : eyes === 'happyArc' ? (
            <g stroke={INK} strokeWidth={7.5} strokeLinecap="round" fill="none">
              <path d="M -34 -6 Q -22 -20 -10 -6" />
              <path d="M 10 -6 Q 22 -20 34 -6" />
            </g>
          ) : eyes === 'crossed' ? (
            <g>
              <circle cx={-22} cy={-10} r={15} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
              <circle cx={-14} cy={-7} r={6} fill={INK} />
              <circle cx={-16} cy={-9} r={2} fill="#FFFFFF" />
              <circle cx={22} cy={-10} r={15} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
              <circle cx={14} cy={-7} r={6} fill={INK} />
              <circle cx={12} cy={-9} r={2} fill="#FFFFFF" />
            </g>
          ) : eyes === 'clenched' ? (
            <g stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
              <polyline points="-32,-18 -14,-8 -32,2" />
              <polyline points="32,-18 14,-8 32,2" />
            </g>
          ) : eyes === 'smug' ? (
            <g>
              <rect x={-35} y={-16} width={26} height={8} rx={4} fill={INK} />
              <circle cx={-21} cy={-6} r={6.5} fill={INK} />
              <circle cx={-23} cy={-8} r={2} fill="#FFFFFF" />
              <rect x={9} y={-16} width={26} height={8} rx={4} fill={INK} />
              <circle cx={21} cy={-6} r={6.5} fill={INK} />
              <circle cx={19} cy={-8} r={2} fill="#FFFFFF" />
            </g>
          ) : (
            <g>
              {[-22, 22].map((ex, i) => (
                <g key={i}>
                  <ellipse cx={ex} cy={-10} rx={8} ry={11} fill={INK} />
                  <circle cx={ex - 2.5} cy={-14} r={3} fill="#FFFFFF" />
                </g>
              ))}
            </g>
          )}

          {/* Cute glossy black dog nose */}
          <ellipse cx={0} cy={10} rx={12} ry={8.5} fill={INK} />
          <ellipse cx={-3.5} cy={7.5} rx={4} ry={2.2} fill="#7A7288" opacity={0.75} />

          {/* Expressive Dog Mouth */}
          {mouth === 'pant' ? (
            <g>
              <path d="M -16 20 Q 0 32 16 20" fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
              {/* Happy pink wagging tongue */}
              <path
                d={`M -9 24 L 9 24 L 7 ${42 + Math.sin(frame * 0.5) * 3} Q 0 ${48 + Math.sin(frame * 0.5) * 3} -7 ${42 + Math.sin(frame * 0.5) * 3} Z`}
                fill="#F26E84"
                stroke={INK}
                strokeWidth={3.8}
                strokeLinejoin="round"
              />
              <line x1={0} y1={25} x2={0} y2={38} stroke="#C84A60" strokeWidth={2} />
            </g>
          ) : mouth === 'puffed' ? (
            <g>
              <path d="M -18 24 Q 0 18 18 24" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
              <path d="M -26 16 Q -34 24 -25 32" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
              <path d="M 26 16 Q 34 24 25 32" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            </g>
          ) : mouth === 'drool' ? (
            <g>
              <path d="M -14 24 Q 0 20 14 24" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
              <path
                d={`M 10 24 Q 16 ${38 + (frame % 12)} 10 ${44 + (frame % 12)} Q 4 ${38 + (frame % 12)} 10 24 Z`}
                fill="#9EE0FF"
                stroke={INK}
                strokeWidth={2.5}
              />
            </g>
          ) : mouth === 'sealed' ? (
            <line x1={-16} y1={24} x2={16} y2={24} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          ) : mouth === 'smirk' ? (
            <path d="M -10 24 Q 6 31 18 20" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          ) : (
            <path d="M -16 20 Q -8 29 0 21 Q 8 29 16 20" fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
          )}

          {/* Glossy sweat drops when holding back a bark! */}
          {sweat && (
            <g>
              <path d="M -60 -26 Q -70 -12 -60 -4 Q -50 -12 -60 -26 Z" fill="#8CD8FF" stroke={INK} strokeWidth={2.6} />
              <path d="M 60 -20 Q 70 -6 60 2 Q 50 -6 60 -20 Z" fill="#8CD8FF" stroke={INK} strokeWidth={2.6} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
