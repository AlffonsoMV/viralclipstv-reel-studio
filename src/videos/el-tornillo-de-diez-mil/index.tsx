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
  ChalkStick,
  FactoryRoomBackdrop,
  FactoryState,
  InvoiceSlamCard,
  Starburst,
  Stickman,
} from '../../assets';
import { TORNILLO_BEATS, TORNILLO_SUBTITLES } from './subtitles';

export interface ElTornilloDeDiezMilProps {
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

const B = TORNILLO_BEATS;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Hook: Fast dramatic zoom onto broken sparking turbine + chalk X tease
  { frame: 0, cx: 360, cy: 660, zoom: 1.18 },
  { frame: 25, cx: 360, cy: 680, zoom: 1.04, ease: 'easeOut' },
  { frame: B.hook.endFrame, cx: 360, cy: 690, zoom: 1.02, ease: 'easeInOut' },

  // Problem: Pan slightly toward panicking Henry Ford beside broken generator
  { frame: B.problem.startFrame, cx: 320, cy: 710, zoom: 1.14 },
  { frame: B.problem.endFrame, cx: 300, cy: 700, zoom: 1.22, ease: 'easeInOut' },

  // Arrival: Wide shot as genius Charles Steinmetz calmly walks in & marks the X
  { frame: B.arrival.startFrame, cx: 360, cy: 690, zoom: 1.02 },
  { frame: B.arrival.startFrame + 60, cx: 410, cy: 685, zoom: 1.18, ease: 'easeOut' },
  { frame: B.arrival.endFrame, cx: 420, cy: 675, zoom: 1.28, ease: 'easeInOut' },

  // Fixed: Wide heroic shot as turbine roars back to emerald-green life!
  { frame: B.fixed.startFrame, cx: 360, cy: 670, zoom: 1.0 },
  { frame: B.fixed.endFrame, cx: 360, cy: 685, zoom: 1.08, ease: 'easeOut' },

  // Invoice Shock: Tight push-in on Ford's outraged reaction + $10,000 invoice card
  { frame: B.invoiceShock.startFrame, cx: 360, cy: 640, zoom: 1.06 },
  { frame: B.invoiceShock.endFrame, cx: 360, cy: 620, zoom: 1.12, ease: 'easeInOut' },

  // Twist: Itemized breakdown ($1 chalk / $9,999 knowing where)
  { frame: B.twist.startFrame, cx: 360, cy: 625, zoom: 1.14 },
  { frame: B.twist.endFrame, cx: 360, cy: 645, zoom: 1.08, ease: 'easeOut' },

  // Kicker: Triumphant pull-back as Ford stamps PAGADO ✓ and smiles!
  { frame: B.kicker.startFrame, cx: 360, cy: 660, zoom: 1.04 },
  { frame: B.kicker.endFrame, cx: 360, cy: 675, zoom: 1.0, ease: 'easeOut' },
];

/**
 * "EL TORNILLO DE $10,000" — True Viral Story (Henry Ford & Charles Steinmetz)
 * Features Neural Spanish Voiceover + Auto-Synced Subtitles + 2.5D FactoryRoom + WebGL2 RTX!
 */
export const ElTornilloDeDiezMil: React.FC<ElTornilloDeDiezMilProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCamera(frame, CAMERA_KEYFRAMES);

  const isFixed = frame >= B.fixed.startFrame + 35;
  const isInspecting = frame >= B.arrival.startFrame && !isFixed;
  const factoryState: FactoryState = isFixed ? 'fixed' : isInspecting ? 'inspecting' : 'broken';

  const chalkDrawStart = B.arrival.endFrame - 42;
  const showChalkX = frame >= chalkDrawStart;
  const chalkProgress = clamp((frame - chalkDrawStart) / 26, 0, 1);

  const showInvoice = frame >= B.invoiceShock.startFrame + 10;
  const invoiceScale = easeOutBack(clamp((frame - (B.invoiceShock.startFrame + 10)) / 16, 0, 1));
  const showBreakdown = frame >= B.twist.startFrame + 14;
  const stampProgress = easeOutBack(clamp((frame - (B.kicker.startFrame + 8)) / 14, 0, 1));

  // Steinmetz walks in smoothly from right
  const steinmetzIn = easeOut(clamp((frame - B.arrival.startFrame) / 36, 0, 1));
  const steinmetzX = frame < B.arrival.startFrame ? 860 : lerp(820, 515, steinmetzIn);
  const steinmetzWalking = frame >= B.arrival.startFrame && frame < B.arrival.startFrame + 36;

  const isFordOutraged = frame >= B.invoiceShock.startFrame && frame < B.twist.endFrame - 12;
  const isFordSmiling = frame >= B.kicker.startFrame;

  const sceneLight = {
    keyX: 360,
    keyY: 360,
    rimColor: isFixed ? '#96FFD0' : '#FF8266',
    rimIntensity: isFixed ? 0.72 : 0.84,
    backRimColor: '#6EA8FF',
    backRimIntensity: 0.42,
    bounceColor: isFixed ? '#E8C272' : '#D65A42',
    bounceIntensity: 0.25,
    wallShadowOpacity: 0.34,
    shadowTint: '#140E1C',
  };

  const [beaconSx, beaconSy] = worldToScreen(360, 474, cam);
  const [winLx, winLy] = worldToScreen(130, 235, cam);
  const [winRx, winRy] = worldToScreen(590, 235, cam);

  const rtxLights: RtxLight[] = [
    {
      x: beaconSx,
      y: beaconSy,
      color: isFixed ? [0.38, 1.0, 0.68] : [1.0, 0.34, 0.24],
      intensity: isFixed ? 0.85 : 0.72 + 0.28 * Math.sin(frame * 0.38),
      radius: 640 * cam.zoom,
    },
    { x: winLx, y: winLy, color: [1.0, 0.88, 0.68], intensity: 0.44, radius: 480 * cam.zoom },
    { x: winRx, y: winRy, color: [1.0, 0.88, 0.68], intensity: 0.44, radius: 480 * cam.zoom },
  ];

  const [fSx, fSy] = worldToScreen(195, 760, cam);
  const [sSx, sSy] = worldToScreen(steinmetzX, 760, cam);
  const rtxOccluders: RtxOccluder[] = [
    { x: fSx, y: fSy, r: 66 * cam.zoom },
    ...(frame >= B.arrival.startFrame ? [{ x: sSx, y: sSy, r: 66 * cam.zoom }] : []),
  ];

  const baseTheme = isFixed ? LIGHTING_THEMES.goldenHour : LIGHTING_THEMES.midnightTungsten;

  return (
    <SceneLightProvider value={sceneLight}>
      <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#14121C' }}>
        <Audio src={staticFile('videos/el-tornillo-de-diez-mil/audio.m4a')} volume={0.95} />

        <Camera state={cam}>
          {/* 1. Ultra-Detailed 2.5D Ford Industrial Turbine Hall */}
          <FactoryRoomBackdrop
            frame={frame}
            state={factoryState}
            showChalkX={showChalkX}
            chalkProgress={chalkProgress}
          />

          {/* 2. Henry Ford (Business Suit CEO — panicking -> outraged -> smiling!) */}
          <Stickman
            id="ford"
            outfit="businessSuit"
            outfitColor="#252C3E"
            accentColor="#C82A36"
            hat="topHat"
            pose={{
              x: 195,
              y: 808,
              scale: 0.84,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.08, 4),
              bodyLean: isFordOutraged ? 6 : !isFixed ? -4 : 0,
              headTilt: isFordOutraged ? -8 : isFordSmiling ? 4 : -3,
              leftArm: isFordOutraged
                ? { elbow: [-102, -55], hand: [-120, -130], handShape: 'fist' }
                : { elbow: [-92, -10], hand: [-105, 55], handShape: 'round' },
              rightArm: isFordSmiling
                ? { elbow: [105, -38], hand: [142, -96], handShape: 'thumbsUp' }
                : isFordOutraged
                  ? { elbow: [108, -58], hand: [145, -135], handShape: 'point', handRotate: -32 }
                  : !isFixed
                    ? { elbow: [92, -50], hand: [70, -130], handShape: 'open' }
                    : { elbow: [98, -22], hand: [128, -56], handShape: 'open' },
              face: {
                eyes: isFordSmiling ? 'happyArc' : isFordOutraged ? 'angry' : !isFixed ? 'wide' : 'normal',
                brows: isFordOutraged ? 'furrowed' : isFordSmiling ? 'raised' : !isFixed ? 'sad' : 'none',
                mouth: isFordSmiling ? 'bigSmile' : isFordOutraged ? 'shoutO' : !isFixed ? 'openO' : 'smile',
                sweat: !isFixed && !isFordOutraged,
                steam: isFordOutraged,
                redness: isFordOutraged ? 0.55 : 0,
                blush: isFordSmiling ? 0.32 : 0,
              },
            }}
          />

          {/* 3. Charles Steinmetz (Calm Genius Engineer in Tweed Jacket + Glasses + Chalk!) */}
          {frame >= B.arrival.startFrame && (
            <Stickman
              id="steinmetz"
              outfit="professorTweed"
              outfitColor="#6D523E"
              hat="beret"
              rightHandProp={<ChalkStick rotate={-28} />}
              pose={{
                x: steinmetzX,
                y: 812,
                scale: 0.84,
                flipX: true,
                frame,
                showLegs: true,
                walkPhase: steinmetzWalking ? (frame - B.arrival.startFrame) * 0.45 : 0,
                bodyBob: breathe(frame, 0.07, 3.8),
                headTilt: showBreakdown ? 5 : 0,
                leftArm: { elbow: [-94, -14], hand: [-106, 54], handShape: 'round' },
                rightArm:
                  frame >= chalkDrawStart && frame < B.fixed.startFrame
                    ? { elbow: [106, -54], hand: [152, -112 + Math.sin(frame * 0.5) * 8], handShape: 'point', handRotate: -20 }
                    : showBreakdown
                      ? { elbow: [104, -44], hand: [145, -108], handShape: 'point', handRotate: -34 }
                      : { elbow: [95, -20], hand: [122, -62], handShape: 'open' },
                face: {
                  glasses: true,
                  mustache: true,
                  eyes: isFordSmiling ? 'happyArc' : showBreakdown ? 'skeptical' : 'normal',
                  brows: showBreakdown ? 'raised' : 'none',
                  mouth: isFordSmiling ? 'bigSmile' : showBreakdown ? 'smirk' : 'smile',
                },
              }}
            />
          )}

          {/* Spark starburst the instant the turbine roars back to life! */}
          {frame >= B.fixed.startFrame + 32 && frame <= B.fixed.startFrame + 64 && (
            <Starburst
              x={360}
              y={540}
              size={92 * easeOutBack(clamp((frame - (B.fixed.startFrame + 32)) / 14, 0, 1))}
              opacity={clamp(1 - (frame - (B.fixed.startFrame + 48)) / 16, 0, 1)}
            />
          )}

          {/* Dramatic $10,000 Invoice Slam Card + "PAGADO ✓" Stamp */}
          {showInvoice && (
            <InvoiceSlamCard
              scale={invoiceScale * 0.94}
              opacity={clamp((frame - (B.invoiceShock.startFrame + 10)) / 8, 0, 1)}
              showBreakdown={showBreakdown}
              stampProgress={stampProgress}
            />
          )}

          {/* Golden Celebration Stars on Kicker */}
          <ApplauseBurst frame={frame} startFrame={B.kicker.startFrame + 12} cx={360} cy={460} />

          <LightingOverlay
            night={isFixed ? 0.14 : 0.34}
            bulbGlow={{ x: 360, y: 474, radius: 520, intensity: isFixed ? 0.72 : 0.56 }}
          />
        </Camera>

        {/* Quarter-Res Fast WebGL2 RTX & CinemaPost */}
        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={rtxOccluders}
            volumetric={baseTheme.rtxVolumetric * 0.76}
            giBounce={baseTheme.rtxGiBounce * 0.66}
            grain={baseTheme.rtxGrain * 0.58}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={0.62}
          />
        )}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, 920, cam)[1]}
            wetness={0.14}
            painterlyShadows={0.26}
            lensDirt={0.1}
            grade="kodak2383"
          />
        )}

        <CinemaFXLayer
          camZoom={cam.zoom}
          particles="pollen"
          particleCount={9}
          foregroundBokeh
          halation={0.12}
          chromaticEdge={0.07}
        />

        {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
        {showSubtitles && <Subtitles cues={TORNILLO_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
