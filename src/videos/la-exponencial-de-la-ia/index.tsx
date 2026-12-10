import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import {
  Camera,
  CameraKeyframe,
  CinemaFXLayer,
  CinemaPostShaderLayer,
  LIGHTING_THEMES,
  LightingOverlay,
  RtxLight,
  RtxOccluder,
  RtxShaderLayer,
  SceneLightProvider,
  Subtitles,
  VIEW_H,
  VIEW_W,
  Watermark,
  breathe,
  clamp,
  easeInOut,
  easeOut,
  evalCamera,
} from '../../engine';
import {
  ExponentialTimelineBackdrop,
  Stickman,
} from '../../assets';
import { EXPONENCIAL_BEATS, EXPONENCIAL_SUBTITLES } from './subtitles';

export interface LaExponencialDeLaIaProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const worldToScreen = (
  wx: number,
  wy: number,
  cam: { cx: number; cy: number; zoom: number }
): [number, number] => [
  VIEW_W / 2 + (wx - cam.cx) * cam.zoom,
  VIEW_H / 2 + (wy - cam.cy) * cam.zoom,
];

const B = EXPONENCIAL_BEATS;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, cx: 360, cy: 560, zoom: 1.15 },
  { frame: 32, cx: 360, cy: 635, zoom: 1.0, ease: 'easeOut' },
  { frame: B.hook.endFrame, cx: 360, cy: 630, zoom: 1.04, ease: 'easeInOut' },
  { frame: B.curve.startFrame, cx: 360, cy: 600, zoom: 1.08 },
  { frame: B.curve.endFrame, cx: 390, cy: 560, zoom: 1.16, ease: 'easeInOut' },
  { frame: B.unknown.startFrame, cx: 430, cy: 510, zoom: 1.2 },
  { frame: B.unknown.endFrame, cx: 380, cy: 590, zoom: 1.06, ease: 'easeOut' },
  { frame: B.horizon.startFrame, cx: 360, cy: 620, zoom: 1.04 },
  { frame: B.kicker.endFrame, cx: 360, cy: 640, zoom: 0.98, ease: 'easeOut' },
];

/**
 * "LA EXPONENCIAL DE LA IA: RUMBO A LO DESCONOCIDO" (@viralclipstv)
 * Eerie, awe-inspiring mystery tone: from high-school math 1 year ago -> Riemann Hypothesis today -> ???
 */
export const LaExponencialDeLaIa: React.FC<LaExponencialDeLaIaProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCamera(frame, CAMERA_KEYFRAMES);

  const curveProgress = easeInOut(clamp((frame - 10) / (B.unknown.startFrame + 60), 0.15, 1));
  const showUnknown = frame >= B.unknown.startFrame;
  const isAwe = frame >= B.unknown.startFrame;

  const sceneLight = {
    keyX: 535,
    keyY: 220,
    rimColor: isAwe ? '#FFE27A' : '#B88CFF',
    rimIntensity: 0.96,
    backRimColor: '#46C8FF',
    backRimIntensity: 0.48,
    bounceColor: '#7A5CFF',
    bounceIntensity: 0.3,
    wallShadowOpacity: 0.38,
    shadowTint: '#050410',
  };

  const [portalSx, portalSy] = worldToScreen(535, 220, cam);
  const rtxLights: RtxLight[] = [
    {
      x: portalSx,
      y: portalSy,
      color: isAwe ? [0.96, 0.82, 0.45] : [0.64, 0.48, 1.0],
      intensity: 1.08,
      radius: 820 * cam.zoom,
    },
  ];
  const [sSx, sSy] = worldToScreen(240, 815, cam);
  const rtxOccluders: RtxOccluder[] = [{ x: sSx, y: sSy, r: 66 * cam.zoom }];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <SceneLightProvider value={sceneLight}>
      <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#05040D' }}>
        <Audio src={staticFile('videos/la-exponencial-de-la-ia/audio.m4a')} volume={0.95} />

        <Camera state={cam}>
          <ExponentialTimelineBackdrop
            frame={frame}
            curveProgress={curveProgress}
            showUnknown={showUnknown}
          />

          {/* Lone Human Observer staring up into the blinding exponential curve of the unknown */}
          <Stickman
            id="observer"
            outfit="hoodie"
            outfitColor="#222038"
            hat="none"
            pose={{
              x: 225,
              y: 830,
              scale: 0.82,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.06, 3.2),
              headTilt: isAwe ? -12 : -6,
              headTurn: 0.45,
              leftArm: { elbow: [-90, -10], hand: [-102, 56], handShape: 'round' },
              rightArm: isAwe
                ? { elbow: [104, -56], hand: [148, -132], handShape: 'open' }
                : { elbow: [96, -24], hand: [128, -68], handShape: 'point', handRotate: -32 },
              face: {
                eyes: isAwe ? 'wide' : 'normal',
                brows: isAwe ? 'raised' : 'none',
                mouth: isAwe ? 'smallO' : 'flat',
                lookX: 6,
                lookY: -5,
              },
            }}
          />

          <LightingOverlay night={0.34} bulbGlow={{ x: 535, y: 220, radius: 580, intensity: 0.72 }} />
        </Camera>

        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={rtxOccluders}
            volumetric={baseTheme.rtxVolumetric * 0.82}
            giBounce={baseTheme.rtxGiBounce * 0.7}
            grain={baseTheme.rtxGrain * 0.56}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={0.72}
          />
        )}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, 920, cam)[1]}
            wetness={0.28}
            painterlyShadows={0.3}
            lensDirt={0.16}
            grade="kodak2383"
          />
        )}
        <CinemaFXLayer
          camZoom={cam.zoom}
          particles="fireflies"
          particleColor={isAwe ? '#FFE27A' : '#B88CFF'}
          particleCount={10}
          foregroundBokeh
          halation={0.18}
          chromaticEdge={0.09}
        />
        {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
        {showSubtitles && <Subtitles cues={EXPONENCIAL_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
