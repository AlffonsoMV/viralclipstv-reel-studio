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
  clamp,
  easeInOut,
  easeOut,
  easeOutBack,
  evalCamera,
  lerp,
} from '../../engine';
import {
  ApplauseBurst,
  FloatingCrumbs,
  SpaceCapsuleBackdrop,
  SpaceSandwich,
  Starburst,
  Stickman,
} from '../../assets';
import { SANDWICH_BEATS, SANDWICH_SUBTITLES } from './subtitles';

export interface ElSandwichEspacialProps {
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

const B = SANDWICH_BEATS;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Hook: Epic space porthole + floating zero-G sandwich pattern interrupt!
  { frame: 0, cx: 360, cy: 560, zoom: 1.18 },
  { frame: 28, cx: 360, cy: 640, zoom: 1.0, ease: 'easeOut' },
  { frame: B.hook.endFrame, cx: 360, cy: 650, zoom: 1.04, ease: 'easeInOut' },

  // Context: Slight zoom toward Astronaut John Young grinning with smuggled sandwich
  { frame: B.context.startFrame, cx: 310, cy: 675, zoom: 1.14 },
  { frame: B.context.endFrame, cx: 325, cy: 670, zoom: 1.18, ease: 'easeInOut' },

  // Reveal: Wide shot of both astronauts floating above Earth porthole
  { frame: B.reveal.startFrame, cx: 360, cy: 640, zoom: 1.02 },
  { frame: B.reveal.endFrame, cx: 360, cy: 655, zoom: 1.08, ease: 'easeOut' },

  // Chaos + Danger: Shaky urgent push-in as bread crumbs explode toward the circuits!
  { frame: B.chaos.startFrame, cx: 360, cy: 675, zoom: 1.16, shake: 5 },
  { frame: B.chaos.endFrame, cx: 400, cy: 730, zoom: 1.24, shake: 4, ease: 'easeInOut' },
  { frame: B.danger.startFrame, cx: 360, cy: 680, zoom: 1.22, shake: 3 },
  { frame: B.danger.endFrame, cx: 360, cy: 660, zoom: 1.1, ease: 'easeOut' },

  // Kicker: Smooth pull-back to wide cockpit comedic resolution (tortillas!)
  { frame: B.kicker.startFrame, cx: 360, cy: 645, zoom: 1.02 },
  { frame: B.kicker.endFrame, cx: 360, cy: 640, zoom: 0.98, ease: 'easeOut' },
];

/**
 * "EL SÁNDWICH PROHIBIDO EN EL ESPACIO" — True 1965 NASA Gemini 3 Story (John Young)
 * Features Neural Spanish Voiceover + Auto-Synced Subtitles + 2.5D Spacecraft Cockpit + Zero-G Physics + RTX!
 */
export const ElSandwichEspacial: React.FC<ElSandwichEspacialProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCamera(frame, CAMERA_KEYFRAMES);

  const isChaos = frame >= B.chaos.startFrame && frame < B.kicker.startFrame;
  const isKicker = frame >= B.kicker.startFrame;
  const showSandwich = frame < B.danger.endFrame - 15;

  // Zero-G gentle sinusoidal floating for BOTH astronauts!
  const floatY1 = Math.sin(frame * 0.06) * 18;
  const floatY2 = Math.cos(frame * 0.055 + 1.2) * 18;
  const floatRot1 = Math.sin(frame * 0.04) * 5;
  const floatRot2 = Math.cos(frame * 0.045) * 5;

  // Floating sandwich position (starts held by John -> tumbles in center during chaos!)
  const sandT = easeInOut(clamp((frame - B.reveal.startFrame) / 30, 0, 1));
  const sandX = lerp(295, 365, sandT) + Math.sin(frame * 0.09) * 14;
  const sandY = lerp(695, 625, sandT) + Math.cos(frame * 0.08) * 16;
  const sandRot = isChaos ? frame * 4.5 : Math.sin(frame * 0.07) * 16;

  const sceneLight = {
    keyX: 360,
    keyY: 360,
    rimColor: isChaos ? '#FF5E4E' : '#7EE8FF',
    rimIntensity: isChaos ? 0.96 : 0.85,
    backRimColor: '#FFE084',
    backRimIntensity: 0.35,
    bounceColor: '#36C8FF',
    bounceIntensity: 0.32,
    wallShadowOpacity: 0.38,
    shadowTint: '#080C1C',
  };

  const [earthSx, earthSy] = worldToScreen(360, 390, cam);
  const [panelSx, panelSy] = worldToScreen(540, 1068, cam);
  const rtxLights: RtxLight[] = [
    {
      x: earthSx,
      y: earthSy,
      color: isChaos ? [1.0, 0.32, 0.26] : [0.38, 0.86, 1.0],
      intensity: isChaos ? 0.92 : 0.96,
      radius: 760 * cam.zoom,
    },
    {
      x: panelSx,
      y: panelSy,
      color: isChaos ? [1.0, 0.25, 0.2] : [0.35, 1.0, 0.65],
      intensity: isChaos ? 0.82 : 0.42,
      radius: 420 * cam.zoom,
    },
  ];

  const [a1Sx, a1Sy] = worldToScreen(205, 745 + floatY1, cam);
  const [a2Sx, a2Sy] = worldToScreen(515, 745 + floatY2, cam);
  const rtxOccluders: RtxOccluder[] = [
    { x: a1Sx, y: a1Sy, r: 66 * cam.zoom },
    { x: a2Sx, y: a2Sy, r: 66 * cam.zoom },
  ];

  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <SceneLightProvider value={sceneLight}>
      <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#070A16' }}>
        <Audio src={staticFile('videos/el-sandwich-espacial/audio.m4a')} volume={0.95} />

        <Camera state={cam}>
          {/* 1. Breathtaking 2.5D Gemini 3 Spacecraft Cockpit + Luminous Earth Horizon */}
          <SpaceCapsuleBackdrop frame={frame} alarmActive={isChaos} />

          {/* 2. Astronaut John Young (Left — smug -> panicked -> sheepish grin!) */}
          <Stickman
            id="john-young"
            outfit="astronaut"
            hat="astronautVisor"
            pose={{
              x: 202,
              y: 775 + floatY1,
              scale: 0.82,
              frame,
              showLegs: true,
              bodyLean: floatRot1 + (isChaos ? -6 : 4),
              headTilt: isChaos ? -8 : 5,
              leftArm: isChaos
                ? { elbow: [-95, -55], hand: [-75, -135], handShape: 'open' }
                : { elbow: [-92, -16], hand: [-106, 48], handShape: 'round' },
              rightArm: isChaos
                ? { elbow: [108, -42], hand: [152, -96], handShape: 'grab' }
                : isKicker
                  ? { elbow: [104, -36], hand: [142, -88], handShape: 'thumbsUp' }
                  : { elbow: [102, -26], hand: [134, -68], handShape: 'open' },
              face: {
                eyes: isChaos ? 'wide' : isKicker ? 'happyArc' : 'normal',
                brows: isChaos ? 'sad' : isKicker ? 'raised' : 'none',
                mouth: isChaos ? 'openO' : isKicker ? 'bigSmile' : 'smirk',
                sweat: isChaos,
                blush: isKicker ? 0.36 : 0.12,
              },
            }}
          />

          {/* 3. Commander Gus Grissom (Right — curious -> horrified -> facepalm!) */}
          <Stickman
            id="commander"
            outfit="astronaut"
            accentColor="#2B62B8"
            hat="astronautVisor"
            pose={{
              x: 518,
              y: 775 + floatY2,
              scale: 0.82,
              flipX: true,
              frame,
              showLegs: true,
              bodyLean: floatRot2 + (isChaos ? -8 : 0),
              headTilt: isKicker ? 10 : isChaos ? -6 : 0,
              leftArm: { elbow: [-92, -12], hand: [-104, 52], handShape: 'round' },
              rightArm: isChaos
                ? { elbow: [104, -56], hand: [82, -138], handShape: 'open' }
                : isKicker
                  ? { elbow: [92, -52], hand: [52, -122], handShape: 'open' }
                  : { elbow: [100, -28], hand: [132, -72], handShape: 'point', handRotate: -20 },
              face: {
                eyes: isChaos ? 'wide' : isKicker ? 'squint' : 'skeptical',
                brows: isChaos ? 'furrowed' : isKicker ? 'sad' : 'skeptical',
                mouth: isChaos ? 'shoutO' : isKicker ? 'flat' : 'smallO',
                sweat: isChaos,
                steam: isChaos,
              },
            }}
          />

          {/* Zero-G Floating Corned-Beef Rye Sandwich! */}
          {showSandwich && (
            <SpaceSandwich
              x={sandX}
              y={sandY}
              scale={isChaos ? 1.15 : 1.05}
              rotate={sandRot}
            />
          )}

          {/* Zero-G Floating Bread Crumbs Explosion toward the Circuits! */}
          {frame >= B.chaos.startFrame && frame < B.kicker.startFrame + 30 && (
            <FloatingCrumbs
              frame={frame}
              startFrame={B.chaos.startFrame}
              originX={365}
              originY={625}
            />
          )}

          {/* Starburst on Crumb Explosion & Golden Confetti on Tortilla Kicker */}
          {frame >= B.chaos.startFrame && frame <= B.chaos.startFrame + 28 && (
            <Starburst
              x={365}
              y={625}
              size={84 * easeOutBack(clamp((frame - B.chaos.startFrame) / 12, 0, 1))}
              opacity={clamp(1 - (frame - (B.chaos.startFrame + 14)) / 14, 0, 1)}
            />
          )}
          {isKicker && <ApplauseBurst frame={frame} startFrame={B.kicker.startFrame + 18} cx={360} cy={470} />}

          <LightingOverlay
            night={0.32}
            bulbGlow={{ x: 360, y: 360, radius: 560, intensity: isChaos ? 0.72 : 0.62 }}
          />
        </Camera>

        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={rtxOccluders}
            volumetric={baseTheme.rtxVolumetric * 0.78}
            giBounce={baseTheme.rtxGiBounce * 0.68}
            grain={baseTheme.rtxGrain * 0.55}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={0.68}
          />
        )}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, 960, cam)[1]}
            wetness={0.12}
            painterlyShadows={0.28}
            lensDirt={0.14}
            grade="kodak2383"
          />
        )}

        <CinemaFXLayer
          camZoom={cam.zoom}
          particles="fireflies"
          particleColor={isChaos ? '#FF7864' : '#8CEEFF'}
          particleCount={8}
          foregroundBokeh
          halation={0.14}
          chromaticEdge={0.08}
        />

        {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
        {showSubtitles && <Subtitles cues={SANDWICH_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
