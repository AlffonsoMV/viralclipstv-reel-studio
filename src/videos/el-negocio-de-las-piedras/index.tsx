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
  PetRockStageBackdrop,
  Starburst,
  Stickman,
} from '../../assets';
import { PIEDRAS_BEATS, PIEDRAS_SUBTITLES } from './subtitles';

export interface ElNegocioDeLasPiedrasProps {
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

const B = PIEDRAS_BEATS;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, cx: 360, cy: 660, zoom: 1.18 },
  { frame: 24, cx: 360, cy: 675, zoom: 1.0, ease: 'easeOut' },
  { frame: B.hook.endFrame, cx: 360, cy: 680, zoom: 1.04, ease: 'easeInOut' },
  { frame: B.idea.startFrame, cx: 320, cy: 700, zoom: 1.12 },
  { frame: B.idea.endFrame, cx: 360, cy: 685, zoom: 1.04, ease: 'easeInOut' },
  { frame: B.packaging.startFrame, cx: 360, cy: 720, zoom: 1.16 },
  { frame: B.packaging.endFrame, cx: 360, cy: 680, zoom: 1.08, ease: 'easeOut' },
  { frame: B.explosion.startFrame, cx: 360, cy: 640, zoom: 1.02 },
  { frame: B.explosion.endFrame, cx: 360, cy: 655, zoom: 1.08, ease: 'easeInOut' },
  { frame: B.kicker.startFrame, cx: 360, cy: 675, zoom: 1.04 },
  { frame: B.kicker.endFrame, cx: 360, cy: 680, zoom: 1.0, ease: 'easeOut' },
];

export const ElNegocioDeLasPiedras: React.FC<ElNegocioDeLasPiedrasProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCamera(frame, CAMERA_KEYFRAMES);

  const isExploding = frame >= B.explosion.startFrame;
  const revT = easeOut(clamp((frame - B.packaging.startFrame) / (B.explosion.endFrame - B.packaging.startFrame), 0, 1));
  const revenueMillions = frame < B.packaging.startFrame ? 0.1 : lerp(0.1, 15.0, revT);

  const sceneLight = {
    keyX: 360,
    keyY: 220,
    rimColor: '#FFE8A4',
    rimIntensity: 0.6,
    backRimColor: '#66E8C2',
    backRimIntensity: 0.25,
    bounceColor: '#E8B878',
    bounceIntensity: 0.22,
    wallShadowOpacity: 0.22,
    shadowTint: '#241812',
  };

  const [lSx, lSy] = worldToScreen(360, 200, cam);
  const rtxLights: RtxLight[] = [{ x: lSx, y: lSy, color: [1.0, 0.9, 0.68], intensity: 0.7, radius: 740 * cam.zoom }];
  const [gSx, gSy] = worldToScreen(175, 780, cam);
  const rtxOccluders: RtxOccluder[] = [{ x: gSx, y: gSy, r: 66 * cam.zoom }];
  const baseTheme = LIGHTING_THEMES.goldenHour;

  return (
    <SceneLightProvider value={sceneLight}>
      <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#1A1412' }}>
        <Audio src={staticFile('videos/el-negocio-de-las-piedras/audio.m4a')} volume={0.95} />

        <Camera state={cam}>
          <PetRockStageBackdrop frame={frame} revenueMillions={revenueMillions} showBox />

          {/* Gary Dahl (Genius 1975 Marketer in Tweed/Suit!) */}
          <Stickman
            id="gary-dahl"
            outfit="businessSuit"
            outfitColor="#3A4868"
            accentColor="#E88834"
            hat="bowlHair"
            pose={{
              x: 168,
              y: 818,
              scale: 0.82,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.08, 4),
              headTilt: isExploding ? -4 : 3,
              leftArm: { elbow: [-92, -10], hand: [-104, 54], handShape: 'round' },
              rightArm: isExploding
                ? { elbow: [108, -46], hand: [148, -110], handShape: 'thumbsUp' }
                : { elbow: [104, -30], hand: [144, -76], handShape: 'point', handRotate: -20 },
              face: {
                eyes: isExploding ? 'happyArc' : 'normal',
                brows: isExploding ? 'raised' : 'none',
                mouth: isExploding ? 'bigSmile' : 'smirk',
                blush: isExploding ? 0.35 : 0.14,
              },
            }}
          />

          {/* Amazed Buyer / Friend on Right */}
          <Stickman
            id="buyer-1975"
            outfit="casualTee"
            outfitColor="#D8523E"
            hat="beanie"
            hatColor="#2E8E88"
            pose={{
              x: 552,
              y: 818,
              scale: 0.82,
              flipX: true,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.09, 3.8),
              leftArm: { elbow: [-90, -10], hand: [-96, 56], handShape: 'round' },
              rightArm: isExploding
                ? { elbow: [104, -52], hand: [84, -128], handShape: 'open' }
                : { elbow: [98, -22], hand: [122, -60], handShape: 'open' },
              face: {
                eyes: isExploding ? 'wide' : 'skeptical',
                brows: isExploding ? 'raised' : 'skeptical',
                mouth: isExploding ? 'openO' : 'smallO',
                sweat: isExploding,
              },
            }}
          />

          {isExploding && (
            <>
              <Starburst
                x={360}
                y={580}
                size={84 * easeOutBack(clamp((frame - B.explosion.startFrame) / 14, 0, 1))}
                opacity={clamp(1 - (frame - (B.explosion.startFrame + 16)) / 16, 0, 1)}
              />
              <ApplauseBurst frame={frame} startFrame={B.explosion.startFrame + 8} cx={360} cy={520} />
            </>
          )}

          <LightingOverlay night={0.08} bulbGlow={{ x: 360, y: 200, radius: 560, intensity: 0.45 }} />
        </Camera>

        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={rtxOccluders}
            volumetric={baseTheme.rtxVolumetric * 0.65}
            giBounce={baseTheme.rtxGiBounce * 0.6}
            grain={baseTheme.rtxGrain * 0.55}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={0.48}
          />
        )}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, 900, cam)[1]}
            wetness={0.08}
            painterlyShadows={0.22}
            lensDirt={0.08}
            grade="kodak2383"
          />
        )}
        <CinemaFXLayer camZoom={cam.zoom} particles="pollen" particleCount={8} foregroundBokeh halation={0.08} chromaticEdge={0.06} />
        {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
        {showSubtitles && <Subtitles cues={PIEDRAS_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
