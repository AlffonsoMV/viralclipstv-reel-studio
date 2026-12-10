import React from 'react';
import { useSceneLight } from './SceneContext';
import { clamp } from './math';

/**
 * Reel Studio Engine v3.0 — Real-Time PBR Normal-Map & Procedural Surface Material Defs
 *
 * Mount `<PbrWorldDefs />` inside your `<Camera>` SVG once per scene.
 * Every filter automatically tracks `useSceneLight()` (`keyX`, `keyY`, `rimColor`, `rimIntensity`)
 * using genuine SVG `<feSpecularLighting>` & `<feDiffuseLighting>` with `<fePointLight>`!
 *
 * Available Filter IDs:
 * - `url(#pbr-rim-normal)`    : Per-pixel 3D normal-map rim-light & velvet specular wrap for characters & animals
 * - `url(#pbr-wood-bump)`     : Procedural anisotropic oak wood-grain texture reacting to live light
 * - `url(#pbr-stone-bump)`    : Rough cobblestone / limestone bump micro-normal texture
 * - `url(#pbr-fabric-weave)`  : Tactile linen/wool fabric weave micro-texture
 * - `url(#pbr-ceramic-sheen)` : Glossy specular wall-tile sheen tracking swinging lightbulbs
 */
export const PbrWorldDefs: React.FC = () => {
  const light = useSceneLight();
  const lx = Math.round(light.keyX);
  const ly = Math.round(light.keyY);
  const rimSpec = clamp(0.35 + light.rimIntensity * 0.95, 0.25, 1.35);

  return (
    <defs>
      {/* 1. TRUE PER-PIXEL NORMAL-MAP RIM-LIGHT FILTER FOR CHARACTERS & ANIMALS
          Converts the character's alpha silhouette into a smooth 3D dome heightmap,
          computes exact Blinn-Phong specular normals against the live moving light (keyX, keyY, z=150),
          and screens the warm rim-light strictly inside the silhouette! */}
      <filter id="pbr-rim-normal" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="6.5" result="heightMap" />
        <feSpecularLighting
          in="heightMap"
          surfaceScale="7.5"
          specularConstant={rimSpec}
          specularExponent="18"
          lightingColor={light.rimColor}
          result="specRaw"
        >
          <fePointLight x={lx} y={ly} z="165" />
        </feSpecularLighting>
        {/* Mask specular strictly inside character alpha & keep subtle so matte-vinyl look shines */}
        <feComposite in="specRaw" in2="SourceAlpha" operator="in" result="specClipped" />
        <feColorMatrix
          in="specClipped"
          type="matrix"
          values="0.52 0 0 0 0  0 0.52 0 0 0  0 0 0.52 0 0  0 0 0 0.65 0"
          result="specSoft"
        />
        <feBlend in="SourceGraphic" in2="specSoft" mode="screen" />
      </filter>

      {/* 2. PROCEDURAL OAK WOOD-GRAIN BUMP TEXTURE (Light-Reactive) */}
      <filter id="pbr-wood-bump" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018 0.16" numOctaves="3" seed="12" result="grain" />
        <feDiffuseLighting
          in="grain"
          surfaceScale="2.2"
          diffuseConstant="1.12"
          lightingColor={light.rimColor}
          result="woodLit"
        >
          <fePointLight x={lx} y={ly} z="240" />
        </feDiffuseLighting>
        <feBlend in="SourceGraphic" in2="woodLit" mode="multiply" result="blended" />
        <feComposite in="blended" in2="SourceAlpha" operator="in" />
      </filter>

      {/* 3. PROCEDURAL STONE / COBBLESTONE MICRO-NORMAL TEXTURE */}
      <filter id="pbr-stone-bump" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="5" result="stoneNoise" />
        <feSpecularLighting
          in="stoneNoise"
          surfaceScale="2.4"
          specularConstant={0.28 + light.rimIntensity * 0.32}
          specularExponent="22"
          lightingColor={light.rimColor}
          result="stoneSpec"
        >
          <fePointLight x={lx} y={ly} z="220" />
        </feSpecularLighting>
        <feComposite in="stoneSpec" in2="SourceAlpha" operator="in" result="stoneClipped" />
        <feBlend in="SourceGraphic" in2="stoneClipped" mode="screen" />
      </filter>

      {/* 4. SUBTLE FABRIC WEAVE MICRO-TEXTURE (Awnings, Hoodies, Aprons) */}
      <pattern id="pbr-fabric-weave" width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill="transparent" />
        <line x1="0" y1="2" x2="8" y2="2" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.09" />
        <line x1="0" y1="6" x2="8" y2="6" stroke="#181222" strokeWidth="0.8" opacity="0.09" />
        <line x1="2" y1="0" x2="2" y2="8" stroke="#FFFFFF" strokeWidth="0.7" opacity="0.07" />
        <line x1="6" y1="0" x2="6" y2="8" stroke="#181222" strokeWidth="0.7" opacity="0.07" />
      </pattern>

      {/* 5. LIVE SPECULAR CERAMIC WALL TILE SHEEN TRACKING SWINGING BULB */}
      <radialGradient
        id="pbr-ceramic-sheen"
        gradientUnits="userSpaceOnUse"
        cx={lx}
        cy={ly + 65}
        r={520}
      >
        <stop offset="0%" stopColor={light.rimColor} stopOpacity={clamp(0.14 + light.rimIntensity * 0.24, 0.1, 0.42)} />
        <stop offset="45%" stopColor={light.rimColor} stopOpacity={clamp(0.05 + light.rimIntensity * 0.09, 0.03, 0.16)} />
        <stop offset="100%" stopColor={light.rimColor} stopOpacity="0" />
      </radialGradient>
    </defs>
  );
};

export interface DynamicWallShadowProps {
  /** Subject center X in world coordinates */
  x: number;
  /** Subject center Y in world coordinates */
  y: number;
  /** How far the subject stands in front of the back wall (0.5 = close, 1.5 = far -> bigger softer penumbra!) */
  wallDistance?: number;
  /** Shadow tint (cool indigo by default so shadows stay rich & cinematic) */
  tint?: string;
  /** Additional opacity multiplier */
  opacity?: number;
  /** The silhouette geometry to project onto the wall */
  children: React.ReactNode;
}

/**
 * Physically Projected Dynamic Wall Shadow!
 * Computes real perspective projection from the live moving `SceneLightContext` (e.g. swinging lightbulb!)
 * so the shadow pivots, stretches, shifts diagonally, and softens its penumbra realistically across the wall!
 */
export const DynamicWallShadow: React.FC<DynamicWallShadowProps> = ({
  x,
  y,
  wallDistance = 1.0,
  tint = '#140E24',
  opacity = 1,
  children,
}) => {
  const light = useSceneLight();
  if (light.wallShadowOpacity <= 0.01) return null;

  // Vector from live bulb/light to subject
  const vx = x - light.keyX;
  const vy = y - light.keyY;
  const dist = Math.max(80, Math.hypot(vx, vy));

  // Physical perspective projection onto back wall behind subject
  const projScale = clamp(1 + 0.14 * wallDistance * (340 / dist), 1.04, 1.32);
  const shiftX = clamp((vx / dist) * 58 * wallDistance, -72, 72);
  const shiftY = clamp((vy / dist) * 44 * wallDistance, -36, 58);
  const skewX = clamp((-vx / dist) * 10 * wallDistance, -14, 14);
  const penumbra = clamp(5 + wallDistance * 5.5 + (dist / 240) * 2.2, 5, 16);
  const uid = `dws-${Math.round(x)}-${Math.round(y)}`;

  return (
    <g>
      <defs>
        <filter id={uid} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={penumbra.toFixed(1)} />
        </filter>
      </defs>
      <g
        transform={`translate(${x + shiftX}, ${y + shiftY}) skewX(${skewX.toFixed(1)}) scale(${projScale.toFixed(3)}) translate(${-x}, ${-y})`}
        opacity={clamp(light.wallShadowOpacity * opacity, 0, 0.65)}
        filter={`url(#${uid})`}
        style={{ color: tint }}
      >
        {children}
      </g>
    </g>
  );
};
