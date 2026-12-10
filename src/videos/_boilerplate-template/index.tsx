import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Camera, VIEW_W, VIEW_H } from '../../engine/Camera';
import { LightingOverlay } from '../../engine/Lighting';
import { RtxShaderLayer } from '../../engine/RtxShader';
import { CinemaPostShaderLayer } from '../../engine/CinemaPostShader';
import { CinemaFXLayer } from '../../engine/CinemaFX';
import { SceneLightProvider } from '../../engine/SceneContext';
import { LIGHTING_THEMES, LightingThemeName } from '../../engine/themes';
import { Subtitles } from '../../engine/Subtitles';
import { Watermark } from '../../engine/Watermark';
import { evalCamera, breathe, clamp, easeSpring, impactPulse } from '../../engine/math';
import { CameraKeyframe, SubtitleCue } from '../../engine/types';
import { MarketStall } from '../../assets/sets/MarketStall';
import { Oscar, TopHatMan } from '../../assets/characters/presets';
import { Briefcase } from '../../assets/props/Briefcase';
import { CardboardSign } from '../../assets/props/CardboardSign';

/**
 * SCALABLE BOILERPLATE TEMPLATE — REEL STUDIO ENGINE v4.0 (@viralclipstv)
 *
 * Includes out of the box:
 * - 2.5D Multi-Plane Parallax + Auto Selective DoF (3 planes)
 * - Per-Pixel Normal-Map Rim-Light + Klaus SSS + Light-Reactive Ink + Dynamic Wall Shadows
 * - 2-Pass WebGL2 RTX God Rays & SDF Shadows
 * - 2-Pass WebGL2 CinemaPostShader (Wet Floor Reflections + Arcane Painterly Shadows + Lens Dirt + Film LUTs)
 * - CinemaFX (Foreground Bokeh + Ambient Particles + 35mm Halation)
 */

const ACTIVE_THEME: LightingThemeName = 'goldenHour';

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, cx: 340, cy: 640, zoom: 1.0 },
  { frame: 45, cx: 340, cy: 640, zoom: 1.0, ease: 'easeInOut' },
  { frame: 80, cx: 215, cy: 555, zoom: 1.65, ease: 'easeInOut' },
  { frame: 150, cx: 215, cy: 555, zoom: 1.65 },
];

const DEMO_SUBTITLES: SubtitleCue[] = [
  { startFrame: 0, endFrame: 44, words: [{ text: 'Crea' }, { text: 'nuevos' }, { text: 'videos', highlight: true }] },
  { startFrame: 45, endFrame: 95, words: [{ text: 'con' }, { text: 'Engine v4', highlight: true }, { text: 'y' }, { text: 'RTX 2D.' }] },
  { startFrame: 96, endFrame: 150, words: [{ text: '¡100%' }, { text: 'escalable!', highlight: true }] },
];

export const BoilerplateTemplate: React.FC = () => {
  const f = useCurrentFrame();
  const theme = LIGHTING_THEMES[ACTIVE_THEME];
  const cam = evalCamera(f, CAMERA_KEYFRAMES);
  const briefOpen = easeSpring(clamp((f - 20) / 12, 0, 1), 8, 5);
  const lights = [
    ...theme.defaultLights,
    { x: 410, y: 640, color: [1.0, 0.78, 0.25] as [number, number, number], intensity: 0.7 * clamp(briefOpen, 0, 1), radius: 360, anamorphic: 0.3 },
  ];

  return (
    <SceneLightProvider value={{ ...theme.sceneLight, sssIntensity: 0.65, bounceColor: '#FFD670', bounceIntensity: 0.28 }}>
      <div
        style={{
          position: 'relative',
          width: VIEW_W,
          height: VIEW_H,
          overflow: 'hidden',
          background: '#121016',
          filter: 'contrast(1.06) saturate(1.1)',
        }}
      >
        <Camera state={cam}>
          <MarketStall
            variant="oscar"
            signText="TU PUESTO AQUÍ"
            calendarDay={1}
            radioPlaying
            showCounterPyramids={false}
            frame={f}
            behindCounter={
              <Oscar
                pose={{
                  x: 202,
                  y: 662,
                  bodyBob: breathe(f, 0.16, 3),
                  squash: impactPulse(f, 20, 14, -0.12),
                  headTurn: 0.3,
                  face: f > 60 ? { eyes: 'happyArc', mouth: 'bigSmile', blush: 0.35 } : { eyes: 'wide', mouth: 'openO' },
                  frame: f,
                }}
              />
            }
            onCounter={
              f > 85 ? (
                <CardboardSign x={206} y={672} lines={['¡FÁCIL', 'DE EDITAR!']} accentLineIndex={1} />
              ) : (
                <Briefcase x={410} y={744} open={clamp(briefOpen, 0, 1)} flyingBillsFrame={f > 22 ? f - 22 : 0} frame={f} />
              )
            }
            inFrontOfCounter={
              <TopHatMan
                pose={{
                  x: 568,
                  y: 738,
                  bodyBob: breathe(f, 0.12, 2, 1),
                  headTurn: -0.35,
                  face: { eyes: 'skeptical', mouth: 'smirk' },
                  frame: f,
                }}
              />
            }
          />
        </Camera>
        <LightingOverlay
          night={theme.night}
          sunbeams={theme.sunbeams}
          sepia={theme.sepia}
          vignette={theme.vignette}
        />
        <RtxShaderLayer
          lights={lights}
          occluders={[{ x: 202, y: 500, r: 86 }]}
          volumetric={theme.rtxVolumetric * 0.8}
          giBounce={theme.rtxGiBounce * 0.7}
          grain={theme.rtxGrain * 0.6}
          shadowDepth={theme.rtxShadowDepth}
          opacity={0.7}
        />
        <CinemaPostShaderLayer
          lights={lights}
          wetFloorY={1070}
          wetness={0.22}
          painterlyShadows={0.3}
          lensDirt={0.1}
          grade="kodak2383"
        />
        <CinemaFXLayer camZoom={cam.zoom} particles="pollen" particleCount={8} foregroundBokeh halation={0.12} chromaticEdge={0.08} />
        <Watermark text="@viralclipstv" defaultX={74} defaultY={126} />
        <Subtitles cues={DEMO_SUBTITLES} />
      </div>
    </SceneLightProvider>
  );
};
