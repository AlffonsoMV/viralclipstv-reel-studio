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
  lerp,
} from '../../engine';
import {
  ApplauseBurst,
  NavalWarMapBackdrop,
  Starburst,
  Stickman,
} from '../../assets';
import { GUERRA_BEATS, GUERRA_SUBTITLES } from './subtitles';

export interface LaGuerraDe38MinutosProps {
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

const B = GUERRA_BEATS;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, cx: 360, cy: 620, zoom: 1.18 },
  { frame: 26, cx: 360, cy: 650, zoom: 1.0, ease: 'easeOut' },
  { frame: B.hook.endFrame, cx: 360, cy: 660, zoom: 1.04, ease: 'easeInOut' },
  { frame: B.setup.startFrame, cx: 420, cy: 680, zoom: 1.14 },
  { frame: B.setup.endFrame, cx: 360, cy: 665, zoom: 1.04, ease: 'easeInOut' },
  { frame: B.ultimatum.startFrame, cx: 290, cy: 680, zoom: 1.15 },
  { frame: B.ultimatum.endFrame, cx: 360, cy: 660, zoom: 1.05, ease: 'easeOut' },
  { frame: B.battle.startFrame, cx: 360, cy: 655, zoom: 1.12, shake: 6 },
  { frame: B.battle.endFrame, cx: 390, cy: 650, zoom: 1.06, shake: 2, ease: 'easeOut' },
  { frame: B.kicker.startFrame, cx: 360, cy: 660, zoom: 1.04 },
  { frame: B.kicker.endFrame, cx: 360, cy: 665, zoom: 1.0, ease: 'easeOut' },
];

export const LaGuerraDe38Minutos: React.FC<LaGuerraDe38MinutosProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCamera(frame, CAMERA_KEYFRAMES);

  const firing = frame >= B.battle.startFrame && frame < B.battle.endFrame - 24;
  const surrendered = frame >= B.battle.endFrame - 24;
  const minutesElapsed =
    frame < B.battle.startFrame
      ? 0
      : lerp(0, 38, clamp((frame - B.battle.startFrame) / (B.battle.endFrame - 24 - B.battle.startFrame), 0, 1));

  const sceneLight = {
    keyX: firing ? 290 : 360,
    keyY: firing ? 640 : 280,
    rimColor: firing ? '#FF9A44' : '#8CC8FF',
    rimIntensity: firing ? 0.96 : 0.68,
    backRimColor: '#FFE084',
    backRimIntensity: 0.3,
    bounceColor: '#3A82C8',
    bounceIntensity: 0.25,
    wallShadowOpacity: 0.3,
    shadowTint: '#0C1426',
  };

  const [keySx, keySy] = worldToScreen(firing ? 290 : 360, firing ? 640 : 280, cam);
  const rtxLights: RtxLight[] = [
    {
      x: keySx,
      y: keySy,
      color: firing ? [1.0, 0.56, 0.24] : [0.62, 0.82, 1.0],
      intensity: firing ? 1.08 : 0.72,
      radius: 740 * cam.zoom,
    },
  ];
  const [aSx, aSy] = worldToScreen(195, 790, cam);
  const rtxOccluders: RtxOccluder[] = [{ x: aSx, y: aSy, r: 64 * cam.zoom }];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <SceneLightProvider value={sceneLight}>
      <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#0E1628' }}>
        <Audio src={staticFile('videos/la-guerra-de-38-minutos/audio.m4a')} volume={0.95} />

        <Camera state={cam}>
          <NavalWarMapBackdrop
            frame={frame}
            minutesElapsed={minutesElapsed}
            firing={firing}
            surrendered={surrendered}
          />

          {/* British Naval Admiral (Left) */}
          <Stickman
            id="admiral"
            outfit="policeUniform"
            outfitColor="#1D2A4A"
            accentColor="#F8C846"
            hat="chauffeurCap"
            pose={{
              x: 185,
              y: 835,
              scale: 0.82,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.07, 3.5),
              leftArm: { elbow: [-90, -10], hand: [-102, 54], handShape: 'round' },
              rightArm:
                frame >= B.ultimatum.startFrame
                  ? { elbow: [106, -44], hand: [148, -96], handShape: 'point', handRotate: -18 }
                  : { elbow: [96, -18], hand: [122, -52], handShape: 'open' },
              face: {
                mustache: true,
                eyes: surrendered ? 'skeptical' : 'normal',
                brows: firing ? 'furrowed' : 'none',
                mouth: surrendered ? 'smirk' : firing ? 'shoutO' : 'flat',
              },
            }}
          />

          {/* Sultan of Zanzibar (Right — Royal Robe + Gold Crown!) */}
          <Stickman
            id="sultan"
            outfit="royalRobe"
            hat="crown"
            pose={{
              x: 535,
              y: 835,
              scale: 0.82,
              flipX: true,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.08, 3.8),
              bodyLean: surrendered ? -8 : 0,
              leftArm: surrendered
                ? { elbow: [-92, -58], hand: [-76, -142], handShape: 'open' }
                : { elbow: [-90, -10], hand: [-102, 56], handShape: 'round' },
              rightArm: surrendered
                ? { elbow: [92, -58], hand: [76, -142], handShape: 'open' }
                : { elbow: [98, -28], hand: [128, -74], handShape: 'fist' },
              face: {
                eyes: surrendered ? 'wide' : firing ? 'wide' : 'skeptical',
                brows: surrendered ? 'sad' : firing ? 'sad' : 'furrowed',
                mouth: surrendered ? 'openO' : firing ? 'shoutO' : 'smirk',
                sweat: firing || surrendered,
              },
            }}
          />

          {firing && (
            <Starburst
              x={380}
              y={610}
              size={76 * easeOutBack((frame % 18) / 18)}
              opacity={0.85}
            />
          )}
          {surrendered && <ApplauseBurst frame={frame} startFrame={B.kicker.startFrame + 8} cx={360} cy={470} />}

          <LightingOverlay night={0.22} bulbGlow={{ x: firing ? 290 : 360, y: firing ? 640 : 280, radius: 520, intensity: 0.6 }} />
        </Camera>

        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={rtxOccluders}
            volumetric={baseTheme.rtxVolumetric * 0.75}
            giBounce={baseTheme.rtxGiBounce * 0.65}
            grain={baseTheme.rtxGrain * 0.58}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={0.62}
          />
        )}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, 740, cam)[1]}
            wetness={0.32}
            painterlyShadows={0.28}
            lensDirt={0.12}
            grade="kodak2383"
          />
        )}
        <CinemaFXLayer camZoom={cam.zoom} particles="pollen" particleCount={8} foregroundBokeh halation={0.14} chromaticEdge={0.08} />
        {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
        {showSubtitles && <Subtitles cues={GUERRA_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
