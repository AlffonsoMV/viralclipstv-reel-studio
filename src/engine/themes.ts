import { SceneLightState } from './SceneContext';
import { RtxLight } from './RtxShader';

export type LightingThemeName =
  | 'daylightMarket'
  | 'goldenHour'
  | 'midnightTungsten'
  | 'midnightDark'
  | 'sepiaMemory';

export interface LightingThemePreset {
  sceneLight: Partial<SceneLightState>;
  night: number;
  sunbeams: number;
  sepia: number;
  vignette: number;
  rtxVolumetric: number;
  rtxGiBounce: number;
  rtxGrain: number;
  rtxShadowDepth: number;
  defaultLights: RtxLight[];
}

/**
 * Reusable Cinematic Color-Script & RTX Lighting Presets.
 * Drop any preset into a future video for instant Pixar/Fortiche-grade lighting cohesion!
 */
export const LIGHTING_THEMES: Record<LightingThemeName, LightingThemePreset> = {
  daylightMarket: {
    sceneLight: {
      keyX: 110,
      keyY: 120,
      rimColor: '#FFF7DA',
      rimIntensity: 0.46,
      backRimColor: '#D2EBFF',
      backRimIntensity: 0.16,
      wallShadowOpacity: 0.18,
      dofStrength: 1.0,
    },
    night: 0,
    sunbeams: 0.3,
    sepia: 0,
    vignette: 0.14,
    rtxVolumetric: 0.78,
    rtxGiBounce: 0.55,
    rtxGrain: 0.45,
    rtxShadowDepth: 0.22,
    defaultLights: [
      { x: 130, y: 110, color: [1.0, 0.94, 0.78], intensity: 0.52, radius: 780 },
    ],
  },

  goldenHour: {
    sceneLight: {
      keyX: 60,
      keyY: 220,
      rimColor: '#FFD57A',
      rimIntensity: 0.68,
      backRimColor: '#8FB2FF',
      backRimIntensity: 0.25,
      wallShadowOpacity: 0.22,
      dofStrength: 1.0,
    },
    night: 0.14,
    sunbeams: 0.48,
    sepia: 0.18,
    vignette: 0.18,
    rtxVolumetric: 0.9,
    rtxGiBounce: 0.7,
    rtxGrain: 0.52,
    rtxShadowDepth: 0.32,
    defaultLights: [
      { x: 90, y: 200, color: [1.0, 0.76, 0.36], intensity: 0.95, radius: 740, anamorphic: 0.35 },
    ],
  },

  midnightTungsten: {
    sceneLight: {
      keyX: 186,
      keyY: 252,
      rimColor: '#FFE89A',
      rimIntensity: 0.78,
      backRimColor: '#5B92FF',
      backRimIntensity: 0.44,
      wallShadowOpacity: 0.32,
      dofStrength: 1.0,
    },
    night: 0.84,
    sunbeams: 0,
    sepia: 0,
    vignette: 0.18,
    rtxVolumetric: 0.96,
    rtxGiBounce: 0.62,
    rtxGrain: 0.58,
    rtxShadowDepth: 0.52,
    defaultLights: [
      { x: 240, y: 252, color: [1.0, 0.86, 0.48], intensity: 1.5, radius: 560, anamorphic: 0.45 },
      { x: 700, y: 210, color: [0.22, 0.44, 0.98], intensity: 0.38, radius: 440 },
    ],
  },

  midnightDark: {
    sceneLight: {
      keyX: 360,
      keyY: 100,
      rimColor: '#7EA8FF',
      rimIntensity: 0.42,
      backRimColor: '#3A5CCC',
      backRimIntensity: 0.2,
      wallShadowOpacity: 0.25,
      dofStrength: 0.8,
    },
    night: 0.86,
    sunbeams: 0,
    sepia: 0,
    vignette: 0.24,
    rtxVolumetric: 0.4,
    rtxGiBounce: 0,
    rtxGrain: 0.62,
    rtxShadowDepth: 0.4,
    defaultLights: [
      { x: 360, y: 260, color: [0.32, 0.54, 1.0], intensity: 0.48, radius: 620 },
    ],
  },

  sepiaMemory: {
    sceneLight: {
      keyX: 240,
      keyY: 160,
      rimColor: '#FFE4A0',
      rimIntensity: 0.62,
      backRimColor: '#D89A48',
      backRimIntensity: 0.2,
      wallShadowOpacity: 0.22,
      dofStrength: 1.0,
    },
    night: 0,
    sunbeams: 0,
    sepia: 0.95,
    vignette: 0.22,
    rtxVolumetric: 0.88,
    rtxGiBounce: 0.58,
    rtxGrain: 0.72,
    rtxShadowDepth: 0.28,
    defaultLights: [
      { x: 240, y: 180, color: [1.0, 0.78, 0.38], intensity: 0.65, radius: 740 },
    ],
  },
};
