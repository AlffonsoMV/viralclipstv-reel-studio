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
  ApplauseBurst,
  Starburst,
  Stickman,
  WarplaneBlueprintBackdrop,
} from '../../assets';
import { AVION_BEATS, AVION_SUBTITLES } from './subtitles';

export interface LaParadojaDelAvionProps {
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

const B = AVION_BEATS;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, cx: 360, cy: 520, zoom: 1.18 },
  { frame: 26, cx: 360, cy: 615, zoom: 1.0, ease: 'easeOut' },
  { frame: B.data.startFrame, cx: 360, cy: 530, zoom: 1.14 },
  { frame: B.data.endFrame, cx: 360, cy: 560, zoom: 1.1, ease: 'easeInOut' },
  { frame: B.twist.startFrame, cx: 360, cy: 635, zoom: 1.06 },
  { frame: B.result.startFrame, cx: 360, cy: 545, zoom: 1.14, ease: 'easeOut' },
  { frame: B.kicker.startFrame, cx: 360, cy: 620, zoom: 1.02 },
  { frame: B.kicker.endFrame, cx: 360, cy: 635, zoom: 1.0, ease: 'easeOut' },
];

/**
 * "EL ERROR MATEMÁTICO QUE SALVÓ MILES DE VIDAS" — Abraham Wald & Survivorship Bias (1943)
 * High-substance math/logic viral Reel with animated WWII bomber blueprint!
 */
export const LaParadojaDelAvion: React.FC<LaParadojaDelAvionProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCamera(frame, CAMERA_KEYFRAMES);

  const bulletProgress = easeOut(clamp((frame - 15) / (B.data.endFrame - 15), 0.15, 1));
  const showArmorFix = frame >= B.twist.startFrame + 24;

  const sceneLight = {
    keyX: 360,
    keyY: 460,
    rimColor: showArmorFix ? '#52FF9E' : '#FF6B5A',
    rimIntensity: 0.85,
    backRimColor: '#66B8FF',
    backRimIntensity: 0.4,
    bounceColor: '#3A7AE0',
    bounceIntensity: 0.25,
    wallShadowOpacity: 0.3,
    shadowTint: '#071226',
  };

  const [bpSx, bpSy] = worldToScreen(360, 460, cam);
  const rtxLights: RtxLight[] = [
    {
      x: bpSx,
      y: bpSy,
      color: showArmorFix ? [0.32, 1.0, 0.62] : [1.0, 0.38, 0.32],
      intensity: 0.92,
      radius: 740 * cam.zoom,
    },
  ];
  const [gSx, gSy] = worldToScreen(185, 815, cam);
  const [wSx, wSy] = worldToScreen(535, 815, cam);
  const rtxOccluders: RtxOccluder[] = [
    { x: gSx, y: gSy, r: 64 * cam.zoom },
    { x: wSx, y: wSy, r: 64 * cam.zoom },
  ];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <SceneLightProvider value={sceneLight}>
      <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#091830' }}>
        <Audio src={staticFile('videos/la-paradoja-del-avion/audio.m4a')} volume={0.95} />

        <Camera state={cam}>
          <WarplaneBlueprintBackdrop
            frame={frame}
            bulletProgress={bulletProgress}
            showArmorFix={showArmorFix}
          />

          {/* Military General (Left — insists on armoring bullet holes -> mind blown!) */}
          <Stickman
            id="general"
            outfit="policeUniform"
            outfitColor="#2E4432"
            accentColor="#F6C84C"
            hat="chauffeurCap"
            pose={{
              x: 185,
              y: 830,
              scale: 0.8,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.08, 3.6),
              leftArm: { elbow: [-90, -10], hand: [-102, 54], handShape: 'round' },
              rightArm: showArmorFix
                ? { elbow: [96, -54], hand: [74, -130], handShape: 'open' }
                : { elbow: [104, -44], hand: [144, -102], handShape: 'point', handRotate: -32 },
              face: {
                mustache: true,
                eyes: showArmorFix ? 'wide' : 'angry',
                brows: showArmorFix ? 'raised' : 'furrowed',
                mouth: showArmorFix ? 'openO' : 'flat',
                sweat: showArmorFix,
              },
            }}
          />

          {/* Mathematician Abraham Wald (Right — calm genius pointing at the engines!) */}
          <Stickman
            id="abraham-wald"
            outfit="professorTweed"
            hat="bowlHair"
            pose={{
              x: 535,
              y: 830,
              scale: 0.8,
              flipX: true,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.07, 3.6),
              leftArm: { elbow: [-90, -10], hand: [-100, 56], handShape: 'round' },
              rightArm: showArmorFix
                ? { elbow: [106, -50], hand: [148, -118], handShape: 'point', handRotate: -38 }
                : { elbow: [98, -22], hand: [126, -62], handShape: 'open' },
              face: {
                glasses: true,
                eyes: showArmorFix ? 'happyArc' : 'skeptical',
                brows: showArmorFix ? 'raised' : 'none',
                mouth: showArmorFix ? 'bigSmile' : 'smirk',
                blush: showArmorFix ? 0.28 : 0,
              },
            }}
          />

          {showArmorFix && (
            <>
              <Starburst
                x={360}
                y={420}
                size={84 * easeOutBack(clamp((frame - (B.twist.startFrame + 24)) / 14, 0, 1))}
                opacity={clamp(1 - (frame - (B.twist.startFrame + 40)) / 16, 0, 1)}
              />
              <ApplauseBurst frame={frame} startFrame={B.result.startFrame + 6} cx={360} cy={460} />
            </>
          )}

          <LightingOverlay night={0.2} bulbGlow={{ x: 360, y: 460, radius: 540, intensity: 0.6 }} />
        </Camera>

        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={rtxOccluders}
            volumetric={baseTheme.rtxVolumetric * 0.72}
            giBounce={baseTheme.rtxGiBounce * 0.64}
            grain={baseTheme.rtxGrain * 0.52}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={0.62}
          />
        )}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, 910, cam)[1]}
            wetness={0.14}
            painterlyShadows={0.24}
            lensDirt={0.1}
            grade="kodak2383"
          />
        )}
        <CinemaFXLayer
          camZoom={cam.zoom}
          particles="pollen"
          particleColor="#8CC8FF"
          particleCount={8}
          foregroundBokeh
          halation={0.12}
          chromaticEdge={0.07}
        />
        {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
        {showSubtitles && <Subtitles cues={AVION_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
