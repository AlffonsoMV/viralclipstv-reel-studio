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
  OilEmpireBackdrop,
  Starburst,
  Stickman,
} from '../../assets';
import { ROCKEFELLER_BEATS, ROCKEFELLER_SUBTITLES } from './subtitles';

export interface ElTrucoDeRockefellerProps {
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

const B = ROCKEFELLER_BEATS;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, cx: 360, cy: 650, zoom: 1.18 },
  { frame: 26, cx: 360, cy: 675, zoom: 1.0, ease: 'easeOut' },
  { frame: B.hook.endFrame, cx: 360, cy: 680, zoom: 1.05, ease: 'easeInOut' },
  { frame: B.insight.startFrame, cx: 320, cy: 695, zoom: 1.12 },
  { frame: B.insight.endFrame, cx: 360, cy: 680, zoom: 1.04, ease: 'easeInOut' },
  { frame: B.rebate.startFrame, cx: 380, cy: 685, zoom: 1.16 },
  { frame: B.rebate.endFrame, cx: 360, cy: 660, zoom: 1.08, ease: 'easeOut' },
  { frame: B.monopoly.startFrame, cx: 360, cy: 620, zoom: 1.04 },
  { frame: B.monopoly.endFrame, cx: 360, cy: 655, zoom: 1.1, ease: 'easeInOut' },
  { frame: B.kicker.startFrame, cx: 360, cy: 665, zoom: 1.02 },
  { frame: B.kicker.endFrame, cx: 360, cy: 670, zoom: 1.0, ease: 'easeOut' },
];

export const ElTrucoDeRockefeller: React.FC<ElTrucoDeRockefellerProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCamera(frame, CAMERA_KEYFRAMES);

  const monopolyT = easeInOut(clamp((frame - B.rebate.startFrame) / (B.monopoly.endFrame - B.rebate.startFrame), 0, 1));
  const monopolyPct = frame < B.rebate.startFrame ? 12 : lerp(12, 90, monopolyT);
  const isMonopoly = frame >= B.monopoly.startFrame;

  const sceneLight = {
    keyX: 360,
    keyY: 500,
    rimColor: '#FFD678',
    rimIntensity: 0.9,
    backRimColor: '#FF6B4A',
    backRimIntensity: 0.35,
    bounceColor: '#E89242',
    bounceIntensity: 0.28,
    wallShadowOpacity: 0.34,
    shadowTint: '#160C14',
  };

  const [sunSx, sunSy] = worldToScreen(360, 500, cam);
  const rtxLights: RtxLight[] = [{ x: sunSx, y: sunSy, color: [1.0, 0.72, 0.36], intensity: 0.98, radius: 780 * cam.zoom }];
  const [rSx, rSy] = worldToScreen(220, 770, cam);
  const rtxOccluders: RtxOccluder[] = [{ x: rSx, y: rSy, r: 66 * cam.zoom }];
  const baseTheme = LIGHTING_THEMES.goldenHour;

  return (
    <SceneLightProvider value={sceneLight}>
      <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#140E14' }}>
        <Audio src={staticFile('videos/el-truco-de-rockefeller/audio.m4a')} volume={0.95} />

        <Camera state={cam}>
          <OilEmpireBackdrop frame={frame} monopolyPct={monopolyPct} />

          {/* John D. Rockefeller (Tuxedo + TopHat billionaire titan!) */}
          <Stickman
            id="rockefeller"
            outfit="tuxedo"
            hat="topHat"
            pose={{
              x: 225,
              y: 805,
              scale: 0.86,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.07, 3.8),
              headTilt: isMonopoly ? -4 : 2,
              leftArm: { elbow: [-94, -12], hand: [-106, 54], handShape: 'round' },
              rightArm: isMonopoly
                ? { elbow: [108, -46], hand: [150, -112], handShape: 'point', handRotate: -26 }
                : { elbow: [100, -24], hand: [134, -68], handShape: 'open' },
              face: {
                eyes: isMonopoly ? 'skeptical' : 'normal',
                brows: isMonopoly ? 'raised' : 'none',
                mouth: isMonopoly ? 'bigSmile' : 'smirk',
                blush: isMonopoly ? 0.24 : 0,
              },
            }}
          />

          {/* Bankrupt Rival Refiner on Right */}
          <Stickman
            id="rival-oil"
            outfit="detectiveTrench"
            hat="detectiveFedora"
            pose={{
              x: 525,
              y: 812,
              scale: 0.82,
              flipX: true,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.09, 3.5),
              bodyLean: isMonopoly ? -7 : 0,
              leftArm: { elbow: [-90, -10], hand: [-96, 58], handShape: 'round' },
              rightArm: isMonopoly
                ? { elbow: [96, -54], hand: [74, -130], handShape: 'open' }
                : { elbow: [94, -18], hand: [118, -56], handShape: 'fist' },
              face: {
                eyes: isMonopoly ? 'xPain' : 'angry',
                brows: isMonopoly ? 'sad' : 'furrowed',
                mouth: isMonopoly ? 'openO' : 'frown',
                sweat: isMonopoly,
                steam: !isMonopoly && frame >= B.rebate.startFrame,
              },
            }}
          />

          {isMonopoly && (
            <>
              <Starburst
                x={360}
                y={460}
                size={82 * easeOutBack(clamp((frame - B.monopoly.startFrame) / 14, 0, 1))}
                opacity={clamp(1 - (frame - (B.monopoly.startFrame + 16)) / 16, 0, 1)}
              />
              <ApplauseBurst frame={frame} startFrame={B.kicker.startFrame + 6} cx={360} cy={490} />
            </>
          )}

          <LightingOverlay night={0.18} bulbGlow={{ x: 360, y: 500, radius: 560, intensity: 0.7 }} />
        </Camera>

        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={rtxOccluders}
            volumetric={baseTheme.rtxVolumetric * 0.78}
            giBounce={baseTheme.rtxGiBounce * 0.68}
            grain={baseTheme.rtxGrain * 0.6}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={0.64}
          />
        )}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, 840, cam)[1]}
            wetness={0.22}
            painterlyShadows={0.3}
            lensDirt={0.14}
            grade="kodak2383"
          />
        )}
        <CinemaFXLayer camZoom={cam.zoom} particles="pollen" particleCount={9} foregroundBokeh halation={0.14} chromaticEdge={0.07} />
        {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
        {showSubtitles && <Subtitles cues={ROCKEFELLER_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
