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
  easeOutBack,
  evalCamera,
} from '../../engine';
import {
  AiNeuralLabBackdrop,
  ApplauseBurst,
  Starburst,
  Stickman,
} from '../../assets';
import { RSI_BEATS, RSI_SUBTITLES } from './subtitles';

export interface GoogleYElRsiProps {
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

const B = RSI_BEATS;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, cx: 360, cy: 560, zoom: 1.2 },
  { frame: 26, cx: 360, cy: 640, zoom: 1.0, ease: 'easeOut' },
  { frame: B.hook.endFrame, cx: 360, cy: 645, zoom: 1.05, ease: 'easeInOut' },
  { frame: B.whatIsRsi.startFrame, cx: 360, cy: 590, zoom: 1.14 },
  { frame: B.whatIsRsi.endFrame, cx: 360, cy: 640, zoom: 1.04, ease: 'easeInOut' },
  { frame: B.googleMove.startFrame, cx: 340, cy: 660, zoom: 1.12 },
  { frame: B.googleMove.endFrame, cx: 360, cy: 630, zoom: 1.06, ease: 'easeOut' },
  { frame: B.explosion.startFrame, cx: 360, cy: 600, zoom: 1.18, shake: 3 },
  { frame: B.explosion.endFrame, cx: 360, cy: 635, zoom: 1.04, ease: 'easeOut' },
  { frame: B.kicker.startFrame, cx: 360, cy: 650, zoom: 1.02 },
  { frame: B.kicker.endFrame, cx: 360, cy: 655, zoom: 1.0, ease: 'easeOut' },
];

export const GoogleYElRsi: React.FC<GoogleYElRsiProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCamera(frame, CAMERA_KEYFRAMES);

  const rsiLevel = easeInOut(clamp((frame - B.whatIsRsi.startFrame) / (B.explosion.endFrame - B.whatIsRsi.startFrame), 0, 1));
  const isExplosion = frame >= B.explosion.startFrame;

  const sceneLight = {
    keyX: 360,
    keyY: 390,
    rimColor: isExplosion ? '#FFE066' : '#66F2FF',
    rimIntensity: 0.94,
    backRimColor: '#4285F4',
    backRimIntensity: 0.45,
    bounceColor: '#34A853',
    bounceIntensity: 0.28,
    wallShadowOpacity: 0.34,
    shadowTint: '#060A18',
  };

  const [coreSx, coreSy] = worldToScreen(360, 390, cam);
  const rtxLights: RtxLight[] = [
    {
      x: coreSx,
      y: coreSy,
      color: isExplosion ? [0.98, 0.84, 0.36] : [0.32, 0.78, 1.0],
      intensity: 1.05,
      radius: 780 * cam.zoom,
    },
  ];
  const [rSx, rSy] = worldToScreen(220, 780, cam);
  const [eSx, eSy] = worldToScreen(500, 780, cam);
  const rtxOccluders: RtxOccluder[] = [
    { x: rSx, y: rSy, r: 64 * cam.zoom },
    { x: eSx, y: eSy, r: 64 * cam.zoom },
  ];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <SceneLightProvider value={sceneLight}>
      <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#070A16' }}>
        <Audio src={staticFile('videos/google-y-el-rsi/audio.m4a')} volume={0.95} />

        <Camera state={cam}>
          <AiNeuralLabBackdrop frame={frame} rsiLevel={rsiLevel} showGraph />

          {/* AI Researcher (Left — Doctor/Lab Coat + Glasses watching the RSI core ignite!) */}
          <Stickman
            id="ai-researcher"
            outfit="doctorCoat"
            accentColor="#4285F4"
            hat="bowlHair"
            pose={{
              x: 205,
              y: 820,
              scale: 0.82,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.08, 3.8),
              headTilt: isExplosion ? -8 : -4,
              leftArm: { elbow: [-92, -12], hand: [-104, 54], handShape: 'round' },
              rightArm: { elbow: [106, -54], hand: [148, -124], handShape: 'point', handRotate: -38 },
              face: {
                glasses: true,
                eyes: isExplosion ? 'wide' : 'normal',
                brows: 'raised',
                mouth: isExplosion ? 'openO' : 'smile',
                sweat: isExplosion,
              },
            }}
          />

          {/* Tech Engineer (Right — Hoodie + Cap reacting to the intelligence explosion!) */}
          <Stickman
            id="ai-engineer"
            outfit="hoodie"
            outfitColor="#2563EB"
            hat="baseballCap"
            hatColor="#EA4335"
            pose={{
              x: 515,
              y: 820,
              scale: 0.82,
              flipX: true,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.09, 3.8),
              leftArm: { elbow: [-92, -12], hand: [-102, 54], handShape: 'round' },
              rightArm: isExplosion
                ? { elbow: [102, -56], hand: [78, -134], handShape: 'open' }
                : { elbow: [98, -32], hand: [132, -82], handShape: 'open' },
              face: {
                eyes: isExplosion ? 'wide' : 'skeptical',
                brows: 'raised',
                mouth: isExplosion ? 'openO' : 'smallO',
              },
            }}
          />

          {isExplosion && (
            <>
              <Starburst
                x={360}
                y={390}
                size={96 * easeOutBack(clamp((frame - B.explosion.startFrame) / 14, 0, 1))}
                opacity={clamp(1 - (frame - (B.explosion.startFrame + 18)) / 18, 0, 1)}
              />
              <ApplauseBurst frame={frame} startFrame={B.explosion.startFrame + 6} cx={360} cy={410} />
            </>
          )}

          <LightingOverlay night={0.28} bulbGlow={{ x: 360, y: 390, radius: 560, intensity: 0.7 }} />
        </Camera>

        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={rtxOccluders}
            volumetric={baseTheme.rtxVolumetric * 0.8}
            giBounce={baseTheme.rtxGiBounce * 0.7}
            grain={baseTheme.rtxGrain * 0.52}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={0.72}
          />
        )}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, 910, cam)[1]}
            wetness={0.26}
            painterlyShadows={0.24}
            lensDirt={0.14}
            grade="kodak2383"
          />
        )}
        <CinemaFXLayer
          camZoom={cam.zoom}
          particles="fireflies"
          particleColor={isExplosion ? '#FBBC05' : '#66F2FF'}
          particleCount={9}
          foregroundBokeh
          halation={0.16}
          chromaticEdge={0.08}
        />
        {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
        {showSubtitles && <Subtitles cues={RSI_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
