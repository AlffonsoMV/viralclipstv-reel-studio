import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import {
  Camera,
  CameraKeyframe,
  CharacterPose,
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
  AuditoriumForegroundSeats,
  ChalkStick,
  Chauffeur,
  DustPuff,
  Einstein,
  FormulaQuestionBubble,
  LectureHallBackdrop,
  LectureMood,
  LecturePodium,
  Starburst,
  UniversityProfessor,
} from '../../assets';
import { EINSTEIN_SUBTITLES } from './subtitles';

export interface ElTrucoDeEinsteinProps {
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

/**
 * "EL TRUCO DE EINSTEIN Y SU CHOFER" — 30-second (900-frame @ 30fps) Viral Reel for @viralclipstv
 *
 * Classic historical anecdote staged in the 2.5D University Lecture Hall with
 * Polished Stickmen, dynamic theater spotlights, WebGL2 RTX lighting, outfit-swap comedy,
 * and Auto-DoF cinematic camera cuts.
 */
const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Act 1 (0..219): Warm wide hall -> push-in on Einstein & Chauffeur chatting
  { frame: 0, cx: 360, cy: 690, zoom: 0.98 },
  { frame: 45, cx: 360, cy: 695, zoom: 1.02, ease: 'easeOut' },
  { frame: 219, cx: 370, cy: 705, zoom: 1.12, ease: 'easeInOut' },

  // Act 2 (220..389): Outfit swap pop -> Chauffeur commanding the podium!
  { frame: 220, cx: 360, cy: 700, zoom: 1.04 },
  { frame: 280, cx: 360, cy: 690, zoom: 1.08, ease: 'easeOut' },
  { frame: 389, cx: 360, cy: 660, zoom: 1.16, ease: 'easeInOut' },

  // Act 3 (390..510): Professor jumps up with the impossible quantum tensor question!
  { frame: 390, cx: 470, cy: 760, zoom: 1.24 },
  { frame: 510, cx: 485, cy: 740, zoom: 1.32, ease: 'easeOut' },

  // Act 3b (511..629): Dramatic spotlight close-up on the sweating Chauffeur!
  { frame: 511, cx: 360, cy: 660, zoom: 1.48 },
  { frame: 629, cx: 360, cy: 650, zoom: 1.62, ease: 'easeInOut' },

  // Act 4a (630..734): Chauffeur relaxes with a sly grin and points to the front row!
  { frame: 630, cx: 360, cy: 675, zoom: 1.26 },
  { frame: 734, cx: 345, cy: 700, zoom: 1.14, ease: 'easeOut' },

  // Act 4b (735..899): Spotlight snaps to Einstein in Chauffeur cap standing up to teach!
  { frame: 735, cx: 245, cy: 735, zoom: 1.28 },
  { frame: 825, cx: 335, cy: 700, zoom: 1.06, ease: 'easeInOut' },
  { frame: 899, cx: 350, cy: 690, zoom: 1.02, ease: 'easeOut' },
];

export const ElTrucoDeEinstein: React.FC<ElTrucoDeEinsteinProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCamera(frame, CAMERA_KEYFRAMES);

  // Story phase flags
  const isSwapped = frame >= 245;
  const swapPuff = frame >= 238 && frame <= 268;
  const isLecture = frame >= 305;
  const isQuestion = frame >= 390 && frame < 630;
  const isSweating = frame >= 510 && frame < 630;
  const isPunchline = frame >= 630;
  const isEinsteinStand = frame >= 745;

  // Dynamic theater lighting mood
  const mood: LectureMood = isSweating
    ? 'spotlight'
    : isQuestion
      ? 'dramatic'
      : isPunchline
        ? 'spotlight'
        : 'golden';

  const spotlightX = isEinsteinStand
    ? lerp(360, 210, easeOut(clamp((frame - 745) / 22, 0, 1)))
    : isQuestion && frame < 511
      ? lerp(360, 535, easeOut(clamp((frame - 390) / 24, 0, 1)))
      : 360;

  // Dynamic SceneLight for CharacterRig rim-lighting & wall shadows
  const sceneLight = {
    keyX: spotlightX,
    keyY: 160,
    rimColor: isSweating ? '#FFF2B8' : isPunchline ? '#FFE48A' : '#FFD894',
    rimIntensity: mood === 'spotlight' ? 0.92 : mood === 'dramatic' ? 0.72 : 0.56,
    backRimColor: '#6EA4FF',
    backRimIntensity: mood === 'golden' ? 0.25 : 0.48,
    bounceColor: '#D8A262',
    bounceIntensity: 0.24,
    wallShadowOpacity: mood === 'golden' ? 0.22 : 0.38,
    shadowTint: '#140C20',
  };

  // --- Character Poses ---

  // 1. Chauffeur (starts right of Einstein -> swaps clothes -> commands stage podium!)
  const walkToStageT = easeInOut(clamp((frame - 260) / 48, 0, 1));
  const chauffeurX = isLecture ? 360 : lerp(495, 360, walkToStageT);
  const chauffeurY = isLecture ? 805 : lerp(825, 805, walkToStageT);
  const chauffeurBob = breathe(frame, 0.08, 4.5);

  const chauffeurPose: CharacterPose = {
    x: chauffeurX,
    y: chauffeurY,
    scale: isLecture ? 0.86 : 0.84,
    flipX: !isLecture && frame < 260,
    frame,
    showLegs: !isLecture,
    walkPhase: frame >= 260 && frame < 308 ? (frame - 260) * 0.42 : 0,
    bodyBob: chauffeurBob,
    bodyLean: isSweating ? Math.sin(frame * 0.9) * 2.2 : isPunchline ? -3 : 0,
    headTilt: isSweating ? -6 + Math.sin(frame * 0.65) * 3 : isPunchline ? 4 : Math.sin(frame * 0.07) * 3,
    headTurn: isPunchline ? -0.55 : isQuestion ? 0.35 : 0,
    leftArm: isSweating
      ? { elbow: [-95, -55], hand: [-75, -135], handShape: 'open' }
      : isPunchline
        ? { elbow: [-110, -45], hand: [-155, -18], handShape: 'point', handRotate: 14 }
        : isLecture
          ? { elbow: [-105, -25], hand: [-130, -80 + Math.sin(frame * 0.18) * 14], handShape: 'open' }
          : { elbow: [-90, -10], hand: [-105, 58], handShape: 'round' },
    rightArm: isSweating
      ? { elbow: [95, -55], hand: [75, -135], handShape: 'open' }
      : isPunchline
        ? { elbow: [92, 10], hand: [68, 52], handShape: 'round' }
        : isLecture
          ? { elbow: [108, -35], hand: [148, -95 + Math.cos(frame * 0.16) * 12], handShape: 'point', handRotate: -22 }
          : { elbow: [102, -30], hand: [128, -72], handShape: 'thumbsUp' },
    face: {
      eyes: isSweating ? 'wide' : isPunchline ? 'happyArc' : isQuestion ? 'wide' : 'normal',
      brows: isSweating ? 'sad' : isPunchline ? 'raised' : 'none',
      mouth: isSweating ? 'gritted' : isPunchline ? 'bigSmile' : isLecture ? 'openO' : 'smile',
      sweat: isSweating,
      blush: isPunchline ? 0.32 : 0,
    },
  };

  // 2. Einstein (starts left chatting -> swaps into chauffeur uniform -> sits front row -> stands up heroically!)
  const einsteinWalkOutT = easeInOut(clamp((frame - 260) / 52, 0, 1));
  const einsteinStandT = easeOutBack(clamp((frame - 745) / 24, 0, 1));
  const einsteinX = isLecture ? 185 : lerp(225, 185, einsteinWalkOutT);
  const einsteinY = isLecture ? lerp(1045, 865, einsteinStandT) : 825;

  const einsteinPose: CharacterPose = {
    x: einsteinX,
    y: einsteinY,
    scale: isLecture ? lerp(0.76, 0.86, einsteinStandT) : 0.84,
    flipX: false,
    frame,
    showLegs: !isLecture || einsteinStandT > 0.35,
    bodyBob: breathe(frame, 0.07, 4),
    bodyLean: isEinsteinStand ? 4 : 0,
    headTilt: isEinsteinStand ? -5 : Math.sin(frame * 0.06) * 3,
    headTurn: isEinsteinStand ? 0.45 : 0.25,
    leftArm: { elbow: [-95, -14], hand: [-108, 56], handShape: 'round' },
    rightArm: isEinsteinStand
      ? { elbow: [105, -45], hand: [152, -118], handShape: 'point', handRotate: -26 }
      : frame < 220
        ? { elbow: [98, -22], hand: [128, -58 + Math.sin(frame * 0.14) * 10], handShape: 'open' }
        : { elbow: [95, 5], hand: [88, 62], handShape: 'round' },
    face: {
      eyes: isEinsteinStand ? 'happyArc' : isPunchline ? 'skeptical' : 'normal',
      brows: isEinsteinStand ? 'raised' : 'none',
      mouth: isEinsteinStand ? 'bigSmile' : 'smile',
      blush: isEinsteinStand ? 0.38 : 0.12,
    },
  };

  // 3. University Professor in the right audience row (stands up to ask the impossible question!)
  const profRiseT = easeOutBack(clamp((frame - 392) / 22, 0, 1));
  const profDropT = easeInOut(clamp((frame - 730) / 25, 0, 1));
  const profHeight = profRiseT * (1 - profDropT * 0.45);
  const showProfessor = frame >= 380;

  const professorPose: CharacterPose = {
    x: 560,
    y: lerp(1090, 865, profHeight),
    scale: 0.82,
    flipX: true,
    frame,
    showLegs: true,
    bodyBob: breathe(frame, 0.09, 3.5),
    headTilt: isEinsteinStand ? 12 : -4,
    leftArm: { elbow: [-90, 0], hand: [-96, 56], handShape: 'round' },
    rightArm:
      frame >= 395 && frame < 640
        ? { elbow: [105, -60], hand: [130, -152 + Math.sin(frame * 0.18) * 6], handShape: 'point', handRotate: -65 }
        : { elbow: [90, 5], hand: [95, 60], handShape: 'round' },
    face: {
      eyes: isEinsteinStand ? 'wide' : 'skeptical',
      brows: isEinsteinStand ? 'raised' : 'furrowed',
      mouth: isEinsteinStand ? 'openO' : frame >= 400 && frame < 520 ? 'shoutO' : 'frown',
      sweat: isEinsteinStand,
    },
  };

  // WebGL2 RTX Light Sources in screen space
  const [spotSx, spotSy] = worldToScreen(spotlightX, 150, cam);
  const [sconceLx, sconceLy] = worldToScreen(34, 330, cam);
  const [sconceRx, sconceRy] = worldToScreen(686, 330, cam);

  const rtxLights: RtxLight[] = [
    {
      x: spotSx,
      y: spotSy,
      color: mood === 'spotlight' ? [1.0, 0.88, 0.56] : [1.0, 0.84, 0.58],
      intensity: mood === 'spotlight' ? 1.05 : mood === 'dramatic' ? 0.82 : 0.65,
      radius: (mood === 'spotlight' ? 680 : 820) * cam.zoom,
    },
    {
      x: sconceLx,
      y: sconceLy,
      color: [1.0, 0.74, 0.36],
      intensity: 0.36,
      radius: 360 * cam.zoom,
    },
    {
      x: sconceRx,
      y: sconceRy,
      color: [1.0, 0.74, 0.36],
      intensity: 0.36,
      radius: 360 * cam.zoom,
    },
  ];

  const [chSx, chSy] = worldToScreen(chauffeurX, chauffeurY - 60, cam);
  const [eiSx, eiSy] = worldToScreen(einsteinX, einsteinY - 50, cam);
  const rtxOccluders: RtxOccluder[] = [
    { x: chSx, y: chSy, r: 72 * cam.zoom },
    ...(isLecture ? [{ x: eiSx, y: eiSy, r: 66 * cam.zoom }] : []),
  ];

  const baseTheme = mood === 'golden' ? LIGHTING_THEMES.goldenHour : LIGHTING_THEMES.midnightTungsten;

  return (
    <SceneLightProvider value={sceneLight}>
      <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#140F1C' }}>
        <Audio src={staticFile('videos/el-truco-de-einstein/audio.m4a')} volume={0.9} />

        <Camera state={cam}>
          {/* 1. Background: 2.5D University Lecture Hall & Chalkboard */}
          <LectureHallBackdrop
            frame={frame}
            mood={mood}
            spotlightX={spotlightX}
            equationHighlight={isEinsteinStand ? 0.95 : isLecture ? 0.55 : 0.25}
          />

          {/* 2. Stage Characters */}
          <Chauffeur
            pose={chauffeurPose}
            disguisedAsEinstein={isSwapped}
            rightHandProp={isLecture && !isSweating && !isPunchline ? <ChalkStick /> : undefined}
          />

          {/* Wooden Lecture Podium sits in front of the speaker once lecture begins */}
          {isLecture && <LecturePodium x={360} y={962} scale={0.95} />}

          {/* Einstein (backstage before swap, front-row seat after swap, stands up on punchline!) */}
          <Einstein
            pose={einsteinPose}
            disguisedAsChauffeur={isSwapped}
            rightHandProp={isEinsteinStand ? <ChalkStick /> : undefined}
          />

          {/* University Professor asking the impossible equation */}
          {showProfessor && <UniversityProfessor pose={professorPose} />}

          {/* Cartoon outfit-swap puff cloud! */}
          {swapPuff && (
            <g>
              <DustPuff x={240} y={760} progress={(frame - 238) / 30} />
              <DustPuff x={480} y={760} progress={(frame - 238) / 30} />
              <Starburst
                x={360}
                y={690}
                size={68 * easeOutBack(clamp((frame - 242) / 14, 0, 1))}
                opacity={clamp(1 - (frame - 252) / 14, 0, 1)}
              />
            </g>
          )}

          {/* Floating Impossible Quantum Formula Bubble */}
          {frame >= 402 && frame <= 622 && (
            <FormulaQuestionBubble
              x={510}
              y={485}
              scale={
                easeOutBack(clamp((frame - 402) / 14, 0, 1)) *
                clamp(1 - (frame - 608) / 14, 0, 1) *
                0.88
              }
              opacity={clamp((frame - 402) / 8, 0, 1) * clamp(1 - (frame - 608) / 14, 0, 1)}
              frame={frame}
            />
          )}

          {/* Foreground Auditorium Red Velvet Seats */}
          {isLecture && <AuditoriumForegroundSeats y={1175} />}

          {/* Comedic Punchline Applause Stars! */}
          <ApplauseBurst frame={frame} startFrame={758} cx={230} cy={610} />
          <ApplauseBurst frame={frame} startFrame={795} cx={460} cy={520} />

          {/* Atmospheric SVG Lighting Overlay inside Camera */}
          <LightingOverlay
            night={mood === 'golden' ? 0.12 : 0.42}
            bulbGlow={{ x: spotlightX, y: 150, radius: 520, intensity: mood === 'spotlight' ? 0.85 : 0.5 }}
          />
        </Camera>

        {/* Real-time WebGL2 RTX Volumetric Lighting & Soft Shadows */}
        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={rtxOccluders}
            volumetric={baseTheme.rtxVolumetric * 0.75}
            giBounce={baseTheme.rtxGiBounce * 0.68}
            grain={baseTheme.rtxGrain * 0.6}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={mood === 'spotlight' ? 0.68 : 0.52}
          />
        )}

        {/* Cinema Post-Processing Shader (warm film LUT + painterly shadow texture) */}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, 920, cam)[1]}
            wetness={0.1}
            painterlyShadows={0.28}
            lensDirt={0.12}
            grade="kodak2383"
          />
        )}

        {/* CinemaFX: Floating Dust Motes, Subtle Bokeh & 35mm Halation */}
        <CinemaFXLayer
          camZoom={cam.zoom}
          particles="pollen"
          particleCount={10}
          foregroundBokeh
          halation={mood === 'spotlight' ? 0.14 : 0.08}
          chromaticEdge={0.07}
        />

        {/* Channel Watermark: @viralclipstv */}
        {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}

        {/* Viral Spanish Captions */}
        {showSubtitles && <Subtitles cues={EINSTEIN_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
