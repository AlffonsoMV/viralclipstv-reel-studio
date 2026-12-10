import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import { Camera, VIEW_W, VIEW_H } from '../../engine/Camera';
import { LightingOverlay } from '../../engine/Lighting';
import { RtxLight, RtxOccluder, RtxShaderLayer } from '../../engine/RtxShader';
import { WaterShaderLayer } from '../../engine/WaterShader';
import { CinemaFXLayer } from '../../engine/CinemaFX';
import { CinemaPostShaderLayer } from '../../engine/CinemaPostShader';
import { SmearTrail } from '../../engine/physics/Atmosphere';
import { SceneLightProvider } from '../../engine/SceneContext';
import { LIGHTING_THEMES, LightingThemeName } from '../../engine/themes';
import { Subtitles } from '../../engine/Subtitles';
import { Watermark } from '../../engine/Watermark';
import {
  breathe,
  clamp,
  easeInOut,
  easeOut,
  easeOutBack,
  easeSpring,
  evalCamera,
  impactPulse,
  lerp,
} from '../../engine/math';
import { CameraKeyframe, CharacterPose } from '../../engine/types';
import { ParkSquare, ParkTimeOfDay } from '../../assets/sets/ParkSquare';
import { Mateo, TopHatMan } from '../../assets/characters/presets';
import { Dog, DogPose } from '../../assets/animals/Dog';
import { Cat } from '../../assets/animals/Cat';
import { Butterfly } from '../../assets/animals/Butterfly';
import { Briefcase } from '../../assets/props/Briefcase';
import { CardboardSign } from '../../assets/props/CardboardSign';
import { DogBone } from '../../assets/props/ParkProps';
import { Pigeon } from '../../assets/props/WallClock';
import { DustPuff, Starburst } from '../../assets/props/Effects';
import { PERRO_SUBTITLES } from './subtitles';

export interface ElTratoDelPerroProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

/**
 * "EL PERRO QUE NUNCA LADRABA" — Original 30-second (900-frame @ 30fps) Viral Reel for @viralclipstv
 *
 * Proves full scalability of the Reel Studio 2.5D + WebGL2 RTX engine to a completely new story,
 * outdoor Park Plaza environment, animated animals (Dog, Cat, Butterfly, Pigeons), and lighting
 * progression (Daylight -> Golden Hour -> Starry Midnight RTX) while reusing existing engine & assets!
 */

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Shot 1 (0..119): Establishing wide park plaza -> smooth push-in as briefcase snaps open
  { frame: 0, cx: 360, cy: 670, zoom: 0.98 },
  { frame: 35, cx: 360, cy: 675, zoom: 1.0, ease: 'easeOut' },
  { frame: 119, cx: 375, cy: 695, zoom: 1.08, ease: 'easeInOut' },

  // Shot 2 (120..209): Crisp Auto-DoF close-up on Mateo & angelic Bruno holding "¡TRATO HECHO!"
  { frame: 120, cx: 270, cy: 760, zoom: 1.52 },
  { frame: 148, cx: 280, cy: 775, zoom: 1.62, ease: 'easeOut' },
  { frame: 209, cx: 285, cy: 780, zoom: 1.66, ease: 'easeInOut' },

  // Shot 3 (210..329): Golden Hour — Medium two-shot as Michi struts right in front of Bruno!
  { frame: 210, cx: 415, cy: 810, zoom: 1.32 },
  { frame: 255, cx: 410, cy: 845, zoom: 1.48, ease: 'easeInOut' },
  { frame: 329, cx: 400, cy: 855, zoom: 1.54, ease: 'easeInOut' },

  // Shot 4 (330..439): Golden Hour — Tight Auto-DoF macro on Bruno crossing eyes at Butterfly!
  { frame: 330, cx: 342, cy: 865, zoom: 1.92 },
  { frame: 385, cx: 342, cy: 872, zoom: 2.08, ease: 'easeInOut' },
  { frame: 439, cx: 342, cy: 874, zoom: 2.12, ease: 'easeInOut' },

  // Shot 5 (440..549): Golden Hour — Medium-tight on Bruno turning bright red resisting giant DogBone!
  { frame: 440, cx: 420, cy: 785, zoom: 1.38 },
  { frame: 510, cx: 385, cy: 830, zoom: 1.62, ease: 'easeInOut' },
  { frame: 549, cx: 375, cy: 840, zoom: 1.68, ease: 'easeInOut' },

  // Shot 6 (550..659): Starry Midnight RTX! Wide cinematic vista under glowing Victorian streetlamp
  { frame: 550, cx: 345, cy: 675, zoom: 1.0 },
  { frame: 605, cx: 315, cy: 715, zoom: 1.12, ease: 'easeInOut' },
  { frame: 659, cx: 300, cy: 730, zoom: 1.16, ease: 'easeInOut' },

  // Shot 7 (660..739): Mateo jumps celebrating as TopHatMan walks defeated into the night
  { frame: 660, cx: 290, cy: 720, zoom: 1.14 },
  { frame: 739, cx: 265, cy: 725, zoom: 1.2, ease: 'easeInOut' },

  // Shot 8 (740..899): Midnight Twist Punchline! Tight Auto-DoF close-up on Bruno & accomplice Michi!
  { frame: 740, cx: 365, cy: 880, zoom: 1.68 },
  { frame: 795, cx: 362, cy: 890, zoom: 1.82, ease: 'easeInOut' },
  { frame: 825, cx: 362, cy: 885, zoom: 1.92, ease: 'easeOut' },
  { frame: 899, cx: 362, cy: 885, zoom: 1.96, ease: 'easeInOut' },
];

function worldToScreen(wx: number, wy: number, cam: { cx: number; cy: number; zoom: number }): [number, number] {
  return [(wx - cam.cx) * cam.zoom + VIEW_W / 2, (wy - cam.cy) * cam.zoom + VIEW_H / 2];
}

export const ElTratoDelPerro: React.FC<ElTratoDelPerroProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const f = useCurrentFrame();

  // Determine lighting & time-of-day arc
  let timeOfDay: ParkTimeOfDay = 'day';
  let themeName: LightingThemeName = 'daylightMarket';
  if (f >= 550) {
    timeOfDay = 'night';
    themeName = 'midnightTungsten';
  } else if (f >= 210) {
    timeOfDay = 'goldenHour';
    themeName = 'goldenHour';
  }

  const baseTheme = LIGHTING_THEMES[themeName];

  // Camera state with tactile impact shake on briefcase slam (f585) and high-five punchline (f815)!
  const rawCam = evalCamera(f, CAMERA_KEYFRAMES);
  const slamShake = f >= 584 && f < 596 ? (1 - (f - 584) / 12) * 5.5 : 0;
  const highFiveShake = f >= 814 && f < 828 ? (1 - (f - 814) / 14) * 7.5 : 0;
  const trembleShake =
    f >= 475 && f < 549 ? clamp((f - 475) / 60, 0, 1) * 1.6 : 0;
  const cam = {
    ...rawCam,
    shake: slamShake + highFiveShake + trembleShake,
  };

  // World-space key light position matched exactly to Sun (day/golden) or Victorian Lamp Lantern (92, 363)!
  const keyWorldX = timeOfDay === 'night' ? 92 : timeOfDay === 'goldenHour' ? 140 : 120;
  const keyWorldY = timeOfDay === 'night' ? 363 : timeOfDay === 'goldenHour' ? 310 : 120;

  // ==================== CHARACTER & ANIMAL CHOREOGRAPHY ====================

  // --- Briefcase animation ---
  const showBriefcaseShot1 = f < 120;
  const briefOpenShot1 = easeSpring(clamp((f - 28) / 12, 0, 1), 8, 5);
  const showBriefcaseNight = f >= 570 && f < 740;
  const briefDropT = easeOut(clamp((f - 570) / 15, 0, 1));
  const briefNightY = lerp(820, 926, briefDropT);
  const briefNightOpen = easeSpring(clamp((f - 594) / 12, 0, 1), 8, 5);
  const slamDustProg = f >= 584 && f < 608 ? (f - 584) / 24 : 0;

  // --- Mateo (Dog Owner in teal hoodie & mustard beanie) ---
  const showMateo = f < 210 || (f >= 550 && f < 740);
  const mateoJumpT = f >= 662 && f < 720 ? Math.abs(Math.sin(((f - 662) / 16) * Math.PI)) : 0;
  const mateoY = 740 - mateoJumpT * 42;
  const mateoSquash =
    impactPulse(f, 28, 14, -0.1) +
    impactPulse(f, 136, 12, -0.09) +
    (f >= 662 && f < 720 ? (mateoJumpT > 0.35 ? -0.11 : 0.1) : 0);

  const mateoPose: CharacterPose = {
    x: f >= 550 ? 156 : 185,
    y: mateoY,
    scale: 0.85,
    bodyBob: breathe(f, 0.15, 2.5),
    squash: mateoSquash,
    headTurn: f < 120 ? 0.38 : f < 210 ? 0.25 : f < 660 ? 0.35 : 0.15,
    headTilt: f >= 662 ? Math.sin(f * 0.35) * 6 : 0,
    face:
      f < 28
        ? { eyes: 'normal', mouth: 'smile' }
        : f < 120
        ? { eyes: 'wide', mouth: 'openO', blush: 0.2 }
        : f < 210
        ? { eyes: 'happyArc', mouth: 'bigSmile', blush: 0.4 }
        : f < 595
        ? { eyes: 'wide', mouth: 'smile' }
        : f < 660
        ? { eyes: 'wide', mouth: 'bigSmile', blush: 0.35 }
        : { eyes: 'happyArc', mouth: 'bigSmile', blush: 0.55 },
    leftArm:
      f >= 662
        ? { elbow: [-126, -72], hand: [-110, -155], handShape: 'open' }
        : { elbow: [-102, 24], hand: [-76, 86], handShape: 'round' },
    rightArm:
      f >= 662
        ? { elbow: [126, -72], hand: [110, -155], handShape: 'open' }
        : f >= 134 && f < 210
        ? { elbow: [110, -12], hand: [118, -58], handShape: 'thumbsUp' }
        : { elbow: [108, 18], hand: [96, 78], handShape: 'round' },
    frame: f,
  };

  // --- TopHatMan (The Wealthy Stranger — REUSED ASSET!) ---
  const showTopHat = f < 120 || (f >= 210 && f < 330) || (f >= 440 && f < 740);
  const thExitT = f >= 665 ? clamp((f - 665) / 68, 0, 1) : 0;
  const topHatX = f >= 665 ? lerp(552, 860, easeInOut(thExitT)) : f >= 440 && f < 550 ? 540 : 560;
  const boneWave = Math.sin(f * 0.42) * 16;
  const topHatPose: CharacterPose = {
    x: topHatX,
    y: 734,
    scale: 0.87,
    flipX: f >= 665,
    bodyBob: f >= 665 ? Math.abs(Math.sin(f * 0.38)) * -8 : breathe(f, 0.12, 2.2, 1.4),
    walkPhase: f >= 665 ? (f - 665) * 0.38 : 0,
    squash: impactPulse(f, 28, 12, -0.09) + impactPulse(f, 584, 14, 0.1),
    headTurn: f >= 665 ? 0.35 : -0.4,
    headTilt: f >= 550 && f < 665 ? -8 : 0,
    face:
      f < 120
        ? { eyes: 'skeptical', brows: 'skeptical', mouth: 'smirk' }
        : f < 330
        ? { eyes: 'skeptical', brows: 'skeptical', mouth: 'smirk' }
        : f < 515
        ? { eyes: 'skeptical', brows: 'raised', mouth: 'smile' }
        : f < 550
        ? { eyes: 'wide', brows: 'furrowed', mouth: 'gritted', sweat: true }
        : { eyes: 'sad', brows: 'sad', mouth: 'frown', sweat: f < 640 },
    leftArm:
      f < 120
        ? { elbow: [-114, 10], hand: [-102, 58], handShape: 'open' }
        : f >= 440 && f < 550
        ? { elbow: [-108, 18], hand: [-136, 98 + boneWave], handShape: 'grab' }
        : f >= 550 && f < 588
        ? { elbow: [-122, 18], hand: [-158, 92], handShape: 'grab' }
        : { elbow: [-106, 26], hand: [-86, 94], handShape: 'round' },
    rightArm:
      f >= 210 && f < 330
        ? { elbow: [112, 14], hand: [94, 72], handShape: 'point' }
        : { elbow: [108, 26], hand: [88, 94], handShape: 'round' },
    frame: f,
  };

  // --- Bruno (The Golden Park Dog — NEW ANIMAL ASSET!) ---
  const brunoX = f >= 740 ? lerp(342, 294, easeInOut(clamp((f - 745) / 22, 0, 1))) : 342;
  const brunoHighFiveT = f >= 804 ? easeSpring(clamp((f - 804) / 14, 0, 1), 9, 5) : 0;
  const brunoSignPop = f >= 826 ? easeOutBack(clamp((f - 826) / 14, 0, 1)) : 0;
  const brunoRedness =
    f >= 445 && f < 550 ? clamp((f - 455) / 75, 0, 0.82) : 0;
  const brunoShakeX =
    f >= 475 && f < 550 ? Math.sin(f * 3.8) * clamp((f - 475) / 55, 0, 1) * 4.5 : 0;

  let brunoEyes: DogPose['eyes'] = 'puppyWide';
  let brunoMouth: DogPose['mouth'] = 'pant';
  let brunoTailWag = 1.1;
  let brunoBlush = 0.2;
  let brunoSweat = false;
  let brunoTilt = 0;

  if (f < 120) {
    brunoEyes = f > 32 ? 'puppyWide' : 'normal';
    brunoMouth = 'pant';
    brunoTailWag = f > 32 ? 1.8 : 1.0;
    brunoTilt = Math.sin(f * 0.08) * 5;
  } else if (f < 210) {
    brunoEyes = 'happyArc';
    brunoMouth = 'smile';
    brunoTailWag = 1.6;
    brunoBlush = 0.55;
    brunoTilt = 6;
  } else if (f < 330) {
    // Holding back bark as Michi struts past!
    brunoEyes = 'normal';
    brunoMouth = 'puffed';
    brunoTailWag = 0.2;
    brunoBlush = 0.78;
    brunoSweat = f > 250;
    brunoTilt = -5;
  } else if (f < 440) {
    // Butterfly lands on nose -> cross-eyed!
    brunoEyes = f > 352 ? 'crossed' : 'puppyWide';
    brunoMouth = f > 352 ? 'sealed' : 'puffed';
    brunoTailWag = 0;
    brunoBlush = 0.45;
    brunoSweat = f > 368;
    brunoTilt = Math.sin(f * 0.25) * 2.5;
  } else if (f < 550) {
    // Giant DogBone shaken in his face -> clenched red face + drool!
    brunoEyes = f > 465 ? 'clenched' : 'puppyWide';
    brunoMouth = 'drool';
    brunoTailWag = 0;
    brunoBlush = 0.9;
    brunoSweat = true;
    brunoTilt = Math.sin(f * 1.4) * 3;
  } else if (f < 660) {
    // Midnight victory calm!
    brunoEyes = 'puppyWide';
    brunoMouth = 'smile';
    brunoTailWag = 1.2;
    brunoBlush = 0.35;
  } else if (f < 740) {
    brunoEyes = 'happyArc';
    brunoMouth = 'pant';
    brunoTailWag = 2.0;
    brunoBlush = 0.55;
  } else {
    // TWIST! Smug accomplice Bruno high-fiving Michi!
    brunoEyes = f >= 815 ? 'happyArc' : 'smug';
    brunoMouth = 'smirk';
    brunoTailWag = 1.7;
    brunoBlush = f >= 815 ? 0.65 : 0.25;
    brunoTilt = f >= 815 ? -7 : 4;
  }

  const brunoSquash =
    impactPulse(f, 28, 12, -0.1) +
    impactPulse(f, 355, 10, 0.08) +
    impactPulse(f, 815, 14, -0.16);

  // --- Michi (The Tuxedo Accomplice Cat — NEW ANIMAL ASSET!) ---
  // Easter egg: secretly perched on the StoneFountain rim in midground during shots 1, 2, 4, 5, 6, 7!
  const michiInMidground = (f < 210) || (f >= 330 && f < 748);
  const michiInShot3 = f >= 210 && f < 330;
  const michiInTwist = f >= 748;

  // Shot 3 strut animation
  const strutT = easeInOut(clamp((f - 214) / 48, 0, 1));
  const michiShot3X = lerp(615, 456, strutT);

  // Shot 8 twist hop down from fountain beside Bruno!
  const hopT = clamp((f - 752) / 26, 0, 1);
  const hopEased = easeOut(hopT);
  const michiTwistX = lerp(520, 428, hopEased);
  const michiTwistY = lerp(820, 956, hopEased) - Math.sin(hopT * Math.PI) * 110;
  const michiHighFiveT = f >= 804 ? easeSpring(clamp((f - 804) / 14, 0, 1), 9, 5) : 0;

  // --- Butterfly & Pigeons in Shot 4 ---
  const showButterfly = f >= 330 && f < 440;
  const bflyT = easeOut(clamp((f - 332) / 24, 0, 1));
  const bflyX = lerp(475, 348, bflyT) + (bflyT >= 1 ? Math.sin(f * 0.2) * 2.5 : 0);
  const bflyY = lerp(740, 902, bflyT) - Math.sin(bflyT * Math.PI) * 55;

  // --- High-Five Starburst at f815 ---
  const showHighFiveBurst = f >= 813;
  const burstPop = easeOutBack(clamp((f - 813) / 10, 0, 1));

  // ==================== REAL-TIME SCREEN-SPACE RTX LIGHTS & OCCLUDERS ====================
  const [keyScrX, keyScrY] = worldToScreen(keyWorldX, keyWorldY, cam);
  const [moonScrX, moonScrY] = worldToScreen(560, 150, cam);
  const [briefScrX, briefScrY] = worldToScreen(
    showBriefcaseShot1 ? 476 : 284,
    showBriefcaseShot1 ? 820 : 870,
    cam
  );
  const [starScrX, starScrY] = worldToScreen(360, 916, cam);

  const rtxLights: RtxLight[] = [];
  if (timeOfDay === 'night') {
    // Primary glowing Victorian streetlamp tungsten lantern casting God Rays!
    rtxLights.push({
      x: keyScrX,
      y: keyScrY,
      color: [1.0, 0.84, 0.44],
      intensity: f >= 740 ? 1.15 : 1.58,
      radius: 620 * Math.min(cam.zoom, 1.35),
      anamorphic: 0.48,
    });
    // Cool silver-blue moonlight rim from upper-right crescent moon
    rtxLights.push({
      x: moonScrX,
      y: moonScrY,
      color: [0.28, 0.52, 1.0],
      intensity: 0.45,
      radius: 520,
    });
    // Open golden cash briefcase glow on park bench!
    if (showBriefcaseNight && briefNightOpen > 0.1) {
      rtxLights.push({
        x: briefScrX,
        y: briefScrY,
        color: [1.0, 0.8, 0.28],
        intensity: 0.95 * clamp(briefNightOpen, 0, 1),
        radius: 320,
        anamorphic: 0.32,
      });
    }
    // Triumphant High-Five golden sparkle flare in Shot 8!
    if (showHighFiveBurst) {
      rtxLights.push({
        x: starScrX,
        y: starScrY,
        color: [1.0, 0.9, 0.42],
        intensity: 1.35 * clamp(burstPop, 0, 1.15) * (0.85 + 0.15 * Math.sin(f * 0.4)),
        radius: 380,
        anamorphic: 0.72,
      });
    }
  } else if (timeOfDay === 'goldenHour') {
    rtxLights.push({
      x: keyScrX,
      y: keyScrY,
      color: [1.0, 0.75, 0.36],
      intensity: 1.05,
      radius: 780,
      anamorphic: 0.38,
    });
  } else {
    rtxLights.push({
      x: keyScrX,
      y: keyScrY,
      color: [1.0, 0.95, 0.8],
      intensity: 0.56,
      radius: 820,
    });
    if (showBriefcaseShot1 && briefOpenShot1 > 0.1) {
      rtxLights.push({
        x: briefScrX,
        y: briefScrY,
        color: [1.0, 0.82, 0.3],
        intensity: 0.72 * clamp(briefOpenShot1, 0, 1),
        radius: 340,
        anamorphic: 0.3,
      });
    }
  }

  // Dynamic SDF occluders matching heads/bodies so volumetric rays carve real shadow shafts!
  const occluders: RtxOccluder[] = [];
  if (showMateo) {
    const [mx, my] = worldToScreen(f >= 550 ? 156 : 185, mateoY - 125, cam);
    occluders.push({ x: mx, y: my, r: 68 * cam.zoom });
  }
  const [bx, by] = worldToScreen(brunoX, 886, cam);
  occluders.push({ x: bx, y: by, r: 54 * cam.zoom });
  if (showTopHat && topHatX < 740) {
    const [tx, ty] = worldToScreen(topHatX, 600, cam);
    occluders.push({ x: tx, y: ty, r: 72 * cam.zoom });
  }
  if (michiInTwist) {
    const [cx, cy] = worldToScreen(michiTwistX, michiTwistY - 48, cam);
    occluders.push({ x: cx, y: cy, r: 46 * cam.zoom });
  }

  return (
    <SceneLightProvider
      value={{
        ...baseTheme.sceneLight,
        keyX: keyWorldX,
        keyY: keyWorldY,
        sssIntensity: timeOfDay === 'goldenHour' ? 0.85 : timeOfDay === 'night' ? 0.65 : 0.45,
        bounceColor: showBriefcaseNight || showHighFiveBurst ? '#FFD868' : '#7EE8FF',
        bounceIntensity: showBriefcaseNight ? 0.38 : showHighFiveBurst ? 0.48 : 0.14,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: VIEW_W,
          height: VIEW_H,
          overflow: 'hidden',
          background: '#0D1226',
          filter: 'contrast(1.06) saturate(1.1)',
        }}
      >
        {/* Synthesized whimsical park soundtrack + comedic beat SFX */}
        <Audio src={staticFile('videos/el-trato-del-perro/audio.m4a')} volume={0.9} />

        <Camera state={cam}>
          <ParkSquare
            timeOfDay={timeOfDay}
            lampsLit={timeOfDay !== 'day'}
            frame={f}
            leafDisturb={
              f >= 810
                ? { x: 360, frame: 814 }
                : f >= 580
                ? { x: 284, frame: 584 }
                : undefined
            }
            midground={
              <g>
                {/* Easter Egg: Michi secretly perched on the stone fountain basin watching the bet! */}
                {michiInMidground && (
                  <Cat
                    pose={{
                      x: f < 120 ? 312 : 452,
                      y: 722,
                      scale: 0.66,
                      flipX: f >= 120,
                      eyes: 'smug',
                      tailSwish: 0.9,
                      frame: f,
                    }}
                  />
                )}

                {/* Park Pigeons strolling / fluttering in Shots 1, 4 & 5 */}
                {f < 210 && (
                  <g>
                    <Pigeon x={535 + Math.sin(f * 0.05) * 14} y={856} scale={0.9} flipX />
                    <Pigeon x={592} y={866} scale={0.82} />
                  </g>
                )}
                {f >= 330 && f < 440 && (
                  <g>
                    <Pigeon
                      x={lerp(180, 560, (f - 330) / 110)}
                      y={730 + Math.sin(f * 0.25) * 24}
                      scale={0.95}
                      flying
                      frame={f}
                    />
                    <Pigeon
                      x={lerp(560, 170, (f - 330) / 110)}
                      y={695 + Math.cos(f * 0.22) * 22}
                      scale={0.86}
                      flipX
                      flying
                      frame={f + 7}
                    />
                  </g>
                )}
              </g>
            }
            onBench={
              <g>
                {/* Mateo standing right beside the park bench */}
                {showMateo && <Mateo pose={mateoPose} />}

                {/* Cardboard Sign held proudly by Mateo in Shot 2 ("¡TRATO HECHO!") */}
                {f >= 134 && f < 210 && (
                  <CardboardSign
                    x={218}
                    y={720}
                    width={205}
                    height={96}
                    fontSize={27}
                    lines={['¡TRATO', 'HECHO!']}
                    accentLineIndex={1}
                    rotate={-4}
                    scale={easeOutBack(clamp((f - 134) / 12, 0, 1)) * 0.92}
                  />
                )}

                {/* Glowing Open Briefcase dropped on park bench in Shot 6 & 7 */}
                {showBriefcaseNight && (
                  <g>
                    <Briefcase
                      x={284}
                      y={briefNightY}
                      scale={0.78}
                      open={clamp(briefNightOpen, 0, 1)}
                      flyingBillsFrame={f > 596 ? f - 596 : 0}
                      frame={f}
                    />
                    {slamDustProg > 0 && <DustPuff x={284} y={928} progress={slamDustProg} scale={0.85} />}
                  </g>
                )}
              </g>
            }
            foreground={
              <g>
                {/* TopHatMan — reused billionaire antagonist! */}
                {showTopHat && <TopHatMan pose={topHatPose} />}

                {/* Shot 1: Floating open cash briefcase bursting with 50€ bills! */}
                {showBriefcaseShot1 && (
                  <Briefcase
                    x={476}
                    y={872 + breathe(f, 0.14, 4)}
                    scale={0.78}
                    open={clamp(briefOpenShot1, 0, 1)}
                    flyingBillsFrame={f > 30 ? f - 30 : 0}
                    frame={f}
                  />
                )}

                {/* Bruno the Golden Dog — Star of the show! */}
                <Dog
                  pose={{
                    x: brunoX + brunoShakeX,
                    y: 948,
                    scale: 0.96,
                    bodyBob: breathe(f, 0.18, 2.2),
                    headTilt: brunoTilt,
                    squash: brunoSquash,
                    tailWag: brunoTailWag,
                    eyes: brunoEyes,
                    mouth: brunoMouth,
                    blush: brunoBlush,
                    redness: brunoRedness,
                    sweat: brunoSweat,
                    pawRaise: f >= 804 ? clamp(brunoHighFiveT, 0, 1) : 0,
                    frame: f,
                  }}
                />

                {/* Shot 5: Juicy 3D DogBone waved clearly in front of Bruno's face! */}
                {f >= 440 && f < 550 && (
                  <DogBone
                    x={422}
                    y={822 + boneWave}
                    scale={1.14}
                    rotate={-18 + Math.sin(f * 0.55) * 22}
                  />
                )}

                {/* Shot 3: Michi struts smugly right in front of Bruno! */}
                {michiInShot3 && (
                  <Cat
                    pose={{
                      x: michiShot3X,
                      y: 960 + Math.abs(Math.sin(f * 0.35)) * (strutT < 1 ? -6 : 0),
                      scale: 0.96,
                      flipX: true,
                      headTilt: Math.sin(f * 0.14) * 6,
                      eyes: 'smug',
                      tailSwish: 1.5,
                      frame: f,
                    }}
                  />
                )}

                {/* Shot 4: Animated 3D Butterfly landing delicately on Bruno's nose! */}
                {showButterfly && <Butterfly x={bflyX} y={bflyY} scale={0.72} color="#58C4FF" frame={f} />}

                {/* Shot 8 TWIST: Accomplice Michi (with crimson bowtie!) hops in for a triumphant High-Five! */}
                {michiInTwist && (
                  <Cat
                    pose={{
                      x: michiTwistX,
                      y: michiTwistY,
                      scale: 0.98,
                      flipX: true,
                      bodyBob: breathe(f, 0.16, 2),
                      headTilt: f >= 815 ? 8 : -5,
                      squash: impactPulse(f, 778, 12, 0.16) + impactPulse(f, 815, 14, -0.15),
                      eyes: f >= 815 ? 'happyArc' : 'smug',
                      tailSwish: 1.8,
                      hasBowtie: true,
                      pawRaise: f >= 804 ? clamp(michiHighFiveT, 0, 1) : 0,
                      frame: f,
                    }}
                  />
                )}

                {/* Spider-Verse Motion Smear Arc during fast High-Five snap! */}
                {f >= 806 && f <= 820 && (
                  <SmearTrail
                    x1={315}
                    y1={965}
                    x2={398}
                    y2={920}
                    intensity={1 - Math.abs(f - 813) / 7}
                    color="#FFE88A"
                    thickness={26}
                  />
                )}

                {/* Golden Starburst right where Bruno's & Michi's paws high-five! */}
                {showHighFiveBurst && (
                  <Starburst
                    x={358}
                    y={926}
                    size={54 * clamp(burstPop, 0, 1.2)}
                    rotate={f * 2.4}
                    opacity={clamp(burstPop, 0, 1)}
                  />
                )}

                {/* Punchline Cardboard Sign: "TRATO: 50 / 50" */}
                {f >= 826 && (
                  <CardboardSign
                    x={360}
                    y={762}
                    width={248}
                    height={104}
                    fontSize={31}
                    lines={['TRATO:', '50 / 50']}
                    accentLineIndex={1}
                    rotate={-3}
                    scale={clamp(brunoSignPop, 0, 1.05) * 0.86}
                    showGripHands={false}
                  />
                )}
              </g>
            }
          />
        </Camera>

        {/* Atmospheric 2D Lighting Layer */}
        <LightingOverlay
          night={timeOfDay === 'night' ? 0.58 : baseTheme.night}
          bulbGlow={
            timeOfDay === 'night'
              ? { x: keyScrX, y: keyScrY, zoom: cam.zoom, intensity: 1.0 }
              : undefined
          }
          sunbeams={baseTheme.sunbeams}
          sepia={baseTheme.sepia}
          vignette={baseTheme.vignette}
        />

        {/* WebGL2 Interactive Water Caustics, Droplet Ripples & Live Streetlamp Reflections on StoneFountain! */}
        {rtxEnabled && (() => {
          const [fwx, fwy] = worldToScreen(360, 868 - 104 * 0.98, cam);
          const [rlx, rly] = worldToScreen(360 - 96 * 0.98, 868 - 108 * 0.98, cam);
          const [rrx, rry] = worldToScreen(360 + 96 * 0.98, 868 - 108 * 0.98, cam);
          const occRects: { x: number; y: number; hw: number; hh: number }[] = [];
          if (showBriefcaseNight) {
            const [bxo, byo] = worldToScreen(284, briefNightY - 82, cam);
            occRects.push({ x: bxo, y: byo, hw: 82 * cam.zoom, hh: 92 * cam.zoom });
          }
          if (f >= 826) {
            const [sxo, syo] = worldToScreen(360, 762, cam);
            occRects.push({ x: sxo, y: syo, hw: 112 * cam.zoom, hh: 52 * cam.zoom });
          }
          if (michiInMidground) {
            const [cxo, cyo] = worldToScreen(f < 120 ? 312 : 452, 728, cam);
            occRects.push({ x: cxo, y: cyo, hw: 34 * cam.zoom, hh: 52 * cam.zoom });
          }
          return (
            <WaterShaderLayer
              zones={[
                {
                  x: fwx,
                  y: fwy,
                  rx: 150 * 0.98 * cam.zoom,
                  ry: 24 * 0.98 * cam.zoom,
                  shape: 'ellipse',
                  caustics: timeOfDay === 'night' ? 1.15 : 0.92,
                  reflectivity: timeOfDay === 'night' ? 1.45 : 0.95,
                },
              ]}
              lights={rtxLights}
              ripples={[
                { x: rlx, y: rly, phase: 0 },
                { x: rrx, y: rry, phase: 21 },
              ]}
              occludeRects={occRects}
              opacity={0.95}
            />
          );
        })()}

        {/* 2-Pass WebGL2 Real-Time Ray-Marched 2D RTX Shader (Crisp & Balanced!) */}
        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={occluders}
            volumetric={baseTheme.rtxVolumetric * 0.82}
            giBounce={baseTheme.rtxGiBounce * 0.7}
            grain={baseTheme.rtxGrain * 0.65}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={0.72}
          />
        )}

        {/* ENGINE v4.0 BALANCED FEATURE-FILM POST SHADER: NATURAL DAMP COBBLESTONE SHEEN + FILM LUT */}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, 865, cam)[1]}
            wetness={timeOfDay === 'night' ? 0.42 : timeOfDay === 'goldenHour' ? 0.16 : 0.06}
            painterlyShadows={timeOfDay === 'night' ? 0.36 : 0.22}
            lensDirt={timeOfDay === 'night' ? 0.14 : 0.06}
            grade={timeOfDay === 'night' ? 'kodak2383' : timeOfDay === 'goldenHour' ? 'kodak2383' : 'ghibliPastel'}
          />
        )}

        {/* Hollywood CinemaFX: Whisper-Subtle Edge Bokeh, Delicate Night Fireflies & Clean 35mm Halation */}
        <CinemaFXLayer
          camZoom={cam.zoom}
          particles={timeOfDay === 'night' ? 'fireflies' : 'pollen'}
          particleCount={timeOfDay === 'night' ? 9 : 8}
          foregroundBokeh
          halation={timeOfDay === 'night' ? 0.14 : 0.08}
          chromaticEdge={0.08}
        />

        {/* Channel Watermark: @viralclipstv */}
        {showWatermark && (
          <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />
        )}

        {/* Punchy Spanish Subtitles */}
        {showSubtitles && <Subtitles cues={PERRO_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
