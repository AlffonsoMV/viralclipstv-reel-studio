import React from 'react';

export interface SceneLightState {
  /** World-space primary key light X */
  keyX: number;
  /** World-space primary key light Y */
  keyY: number;
  /** Rim-light highlight color catching character silhouettes facing the key light */
  rimColor: string;
  /** 0..1 intensity of character edge rim-light */
  rimIntensity: number;
  /** Secondary counter-rim color on opposite edge (e.g. cool moonlight at night!) */
  backRimColor?: string;
  backRimIntensity?: number;
  /** Cast wall-shadow opacity behind characters standing near the back wall */
  wallShadowOpacity: number;
  /** Automatic Optical Depth-of-Field blur strength on background planes during close-ups (0..1) */
  dofStrength: number;
  /** Subsurface Scattering (Klaus-style warm translucent ear/edge glow, 0..1) */
  sssIntensity?: number;
  sssColor?: string;
  /** Upward colored bounce light / radiosity bleed (e.g. aqua water caustics or golden cash glow!) */
  bounceColor?: string;
  bounceIntensity?: number;
  /** Colored shadow tint (cool cobalt/violet instead of muddy gray!) */
  shadowTint?: string;
}

export const DEFAULT_SCENE_LIGHT: SceneLightState = {
  keyX: 120,
  keyY: 140,
  rimColor: '#FFF5D6',
  rimIntensity: 0.42,
  backRimColor: '#DCEEFF',
  backRimIntensity: 0.14,
  wallShadowOpacity: 0.18,
  dofStrength: 1.0,
  sssIntensity: 0.45,
  sssColor: '#FF8648',
  bounceColor: '#7BE8FF',
  bounceIntensity: 0.0,
  shadowTint: '#16102E',
};

export const SceneLightContext = React.createContext<SceneLightState>(DEFAULT_SCENE_LIGHT);

export const SceneLightProvider: React.FC<{
  value: Partial<SceneLightState>;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <SceneLightContext.Provider value={{ ...DEFAULT_SCENE_LIGHT, ...value }}>
    {children}
  </SceneLightContext.Provider>
);

export const useSceneLight = () => React.useContext(SceneLightContext);
