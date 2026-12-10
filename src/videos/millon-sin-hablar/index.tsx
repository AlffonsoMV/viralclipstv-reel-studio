import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import { Camera, VIEW_W, VIEW_H } from '../../engine/Camera';
import { LightingOverlay } from '../../engine/Lighting';
import { RtxLight, RtxOccluder, RtxShaderLayer } from '../../engine/RtxShader';
import { CinemaFXLayer } from '../../engine/CinemaFX';
import { CinemaPostShaderLayer } from '../../engine/CinemaPostShader';
import { SceneLightProvider, SceneLightState } from '../../engine/SceneContext';
import { LIGHTING_THEMES } from '../../engine/themes';
import { Subtitles } from '../../engine/Subtitles';
import { Watermark } from '../../engine/Watermark';
import { CameraState, CharacterPose } from '../../engine/types';
import {
  breathe,
  clamp,
  easeInOut,
  easeOut,
  easeSpring,
  impactPulse,
  interpolateRange,
  lerp,
} from '../../engine/math';
import { MarketStall } from '../../assets/sets/MarketStall';
import { EnvelopeStage } from '../../assets/sets/EnvelopeStage';
import { Oscar, TopHatMan, Paco, Customer } from '../../assets/characters/presets';
import { Briefcase } from '../../assets/props/Briefcase';
import { Radio } from '../../assets/props/Radio';
import { WaxEnvelope, AceptoCard } from '../../assets/props/WaxEnvelope';
import { CardboardSign } from '../../assets/props/CardboardSign';
import { WoodenCrate } from '../../assets/sets/Produce';
import { DustPuff, ShoutWaves, Starburst } from '../../assets/props/Effects';
import { SUBTITLES, WATERMARK_KEYFRAMES } from './subtitles';

export interface MillonSinHablarProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

/**
 * 2.5D RTX-Enhanced Master Edition of "Le ofrecieron un millón por no decir una palabra."
 * - Multi-plane 2.5D parallax diorama (MarketStall + ParallaxLayer)
 * - Sculpted 3D matte-vinyl characters with volume-preserving squash & stretch,
 *   2.5D head-turn parallax, natural blinking, articulated hands & secondary inertia
 * - Real-time WebGL2 GLSL 2D Ray-Marched Volumetric Lighting (God Rays),
 *   penumbra shadows, warm counter GI bounce, anamorphic bloom & 35mm cinema grain!
 */
export const MillonSinHablar: React.FC<MillonSinHablarProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@unminutodeporques',
  rtxEnabled = true,
}) => {
  const f = useCurrentFrame();

  const worldToScreen = (wx: number, wy: number, cam: CameraState) => ({
    x: VIEW_W / 2 + (wx - cam.cx) * cam.zoom,
    y: VIEW_H / 2 + (wy - cam.cy) * cam.zoom,
  });

  const makeOcc = (wx: number, wy: number, r: number, cam: CameraState): RtxOccluder => {
    const p = worldToScreen(wx, wy, cam);
    return { x: p.x, y: p.y, r: r * cam.zoom };
  };

  const evalCalendarFlip = (
    startDay: number,
    endDay: number,
    fStart: number,
    fEnd: number
  ) => {
    if (f < fStart) return { day: startDay, falling: undefined };
    const totalDur = Math.max(1, fEnd - fStart);
    const elapsed = f - fStart;
    if (elapsed >= totalDur) {
      const tail = (elapsed - totalDur) / 7;
      if (tail < 1 && endDay > startDay) {
        return {
          day: endDay,
          falling: { day: endDay - 1, progress: 0.35 + tail * 0.65, direction: 1 },
        };
      }
      return { day: endDay, falling: undefined };
    }
    const steps = Math.min(4, Math.max(1, endDay - startDay));
    const stepDur = totalDur / steps;
    const stepIdx = Math.floor(elapsed / stepDur);
    const localP = (elapsed - stepIdx * stepDur) / stepDur;
    const prevDay =
      stepIdx === 0
        ? startDay
        : Math.round(lerp(startDay, endDay - 1, stepIdx / steps));
    const nextDay =
      stepIdx === steps - 1
        ? endDay
        : Math.round(lerp(startDay, endDay - 1, (stepIdx + 1) / steps));
    return {
      day: nextDay,
      falling: { day: prevDay, progress: localP, direction: stepIdx % 2 === 0 ? 1 : -1 },
    };
  };

  const renderScene = () => {
    // -----------------------------------------------------------------------
    // SHOT 1: f0000 - f0144 — Intro zoom out, briefcase pops with golden RTX burst
    // -----------------------------------------------------------------------
    if (f <= 144) {
      const zoomOutT = easeInOut(clamp((f - 18) / 20, 0, 1));
      const cam: CameraState = {
        cx: lerp(385, 360, zoomOutT),
        cy: lerp(605, 640, zoomOutT),
        zoom: lerp(1.82, 1.0, zoomOutT),
      };

      const briefOpen = easeSpring(clamp((f - 15) / 10, 0, 1), 8, 5);
      const billsFrame = f >= 16 ? f - 16 : 0;

      // Expressive squash & stretch when briefcase bursts open & Oscar jumps happily
      const shockSquash = impactPulse(f, 15, 14, -0.14);
      const happyBounce = f >= 38 && f < 78 ? Math.sin(f * 0.36) : 0;
      const oscarSquash = f >= 38 && f < 78 ? happyBounce * 0.08 : shockSquash;

      let oscarFace: CharacterPose['face'];
      let oscarLeftArm: CharacterPose['leftArm'] = { elbow: [-112, 18], hand: [-86, 88], handShape: 'round' };
      let oscarRightArm: CharacterPose['rightArm'] = { elbow: [112, 18], hand: [86, 88], handShape: 'round' };
      let oscarBob = breathe(f, 0.14, 2.2);
      let oscarTurn = 0.25;

      if (f < 7) {
        oscarFace = { eyes: 'closedLine', mouth: 'flat' };
        oscarRightArm = { elbow: [108, -18], hand: [132, -68], handShape: 'open', handRotate: -25 };
      } else if (f < 38) {
        oscarFace = { eyes: 'wide', mouth: 'openO' };
        oscarLeftArm = { elbow: [-112, -16], hand: [-122, -62], handShape: 'open', handRotate: -15 };
        oscarRightArm = { elbow: [112, -18], hand: [128, -68], handShape: 'open', handRotate: -25 };
        oscarBob = Math.sin(f * 0.45) * 4.5;
        oscarTurn = 0.35;
      } else if (f < 78) {
        oscarFace = { eyes: 'happyArc', mouth: 'bigSmile', blush: 0.28 };
        oscarBob = Math.abs(happyBounce) * -10;
        oscarLeftArm = { elbow: [-116, -6], hand: [-120, -42], handShape: 'open', handRotate: -10 };
        oscarRightArm = { elbow: [116, -6], hand: [120, -42], handShape: 'open', handRotate: -10 };
        oscarTurn = 0.22;
      } else if (f < 114) {
        oscarFace = { eyes: 'squint', mouth: 'openO', lookX: 6 };
        oscarTurn = 0.42;
      } else {
        oscarFace = { eyes: 'normal', mouth: 'openO', lookX: 10 };
        oscarTurn = 0.55;
      }

      const envT = easeSpring(clamp((f - 112) / 14, 0, 1), 8, 5.5);
      const topHatRightArm: CharacterPose['rightArm'] =
        envT > 0.05
          ? {
              elbow: [lerp(116, 124, envT), lerp(20, -45, envT)],
              hand: [lerp(88, 118, envT), lerp(92, -112, envT)],
              handShape: 'grab',
            }
          : { elbow: [116, 20], hand: [88, 92], handShape: 'round' };

      const topHatLeftArm: CharacterPose['leftArm'] =
        f < 14
          ? { elbow: [-118, -22], hand: [-142, -74], handShape: 'open', handRotate: 15 }
          : { elbow: [-116, 20], hand: [-88, 92], handShape: 'round' };

      const briefPos = worldToScreen(410, 640, cam);
      const lights: RtxLight[] = [
        // Warm market skylight shaft from top-left
        { x: 140, y: 120, color: [1.0, 0.94, 0.78], intensity: 0.48, radius: 760 },
        // Golden treasure radiance from open briefcase!
        ...(briefOpen > 0.1
          ? [
              {
                x: briefPos.x,
                y: briefPos.y,
                color: [1.0, 0.78, 0.26] as [number, number, number],
                intensity: 0.72 * clamp(briefOpen, 0, 1),
                radius: 360 * cam.zoom,
                anamorphic: 0.28 * clamp(briefOpen, 0, 1),
              },
            ]
          : []),
      ];

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={0}
              radioPlaying
              showCounterPyramids={false}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    bodyBob: oscarBob,
                    squash: oscarSquash,
                    headTurn: oscarTurn,
                    headTilt: f >= 38 && f < 78 ? Math.sin(f * 0.25) * 5 : 0,
                    face: oscarFace,
                    leftArm: oscarLeftArm,
                    rightArm: oscarRightArm,
                    frame: f,
                  }}
                />
              }
              onCounter={
                <Briefcase
                  x={410}
                  y={744}
                  open={clamp(briefOpen, 0, 1)}
                  flyingBillsFrame={billsFrame}
                  frame={f}
                />
              }
              inFrontOfCounter={
                <TopHatMan
                  pose={{
                    x: 568,
                    y: 738,
                    bodyBob: breathe(f, 0.11, 2, 1.2),
                    headTurn: -0.35,
                    face: {
                      eyes: 'skeptical',
                      mouth: f >= 114 ? 'smirk' : 'smirkLeft',
                    },
                    leftArm: topHatLeftArm,
                    rightArm: topHatRightArm,
                    frame: f,
                  }}
                  rightHandProp={
                    envT > 0.05 ? (
                      <WaxEnvelope x={-16} y={-8} scale={0.95 * clamp(envT, 0, 1.05)} rotate={-6} />
                    ) : undefined
                  }
                />
              }
            />
          </Camera>
          <LightingOverlay vignette={0.14} sunbeams={0.28} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={lights}
              occluders={[
                makeOcc(202, 500, 88, cam),
                makeOcc(568, 560, 95, cam),
              ]}
              volumetric={0.75}
              giBounce={0.55}
              grain={0.48}
              opacity={0.78}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 2: f0145 - f0200 — Tight close-up on Oscar thinking with 2.5D head turn
    // -----------------------------------------------------------------------
    if (f <= 200) {
      const local = f - 145;
      const cam: CameraState = {
        cx: interpolateRange(local, 0, 55, 245, 238, 'easeInOut'),
        cy: interpolateRange(local, 0, 55, 565, 550, 'easeInOut'),
        zoom: interpolateRange(local, 0, 55, 1.92, 2.12, 'easeInOut'),
      };
      const isSuspicious = local >= 20;
      const turn = interpolateRange(local, 0, 35, 0.25, 0.65, 'easeInOut');
      const briefPos = worldToScreen(410, 640, cam);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={0}
              radioPlaying
              showCounterPyramids={false}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    headTurn: turn,
                    headTilt: isSuspicious ? 7 + Math.sin(local * 0.15) * 1.8 : 4,
                    bodyLean: isSuspicious ? 5 : 2,
                    bodyBob: breathe(f, 0.12, 2.2),
                    squash: impactPulse(local, 20, 12, 0.07),
                    face: isSuspicious
                      ? { eyes: 'angry', brows: 'furrowed', mouth: 'smirkLeft', lookX: 8 }
                      : { eyes: 'closedLine', mouth: 'openO', lookX: 4 },
                    leftArm: { elbow: [-112, 18], hand: [-86, 88] },
                    rightArm: { elbow: [112, 18], hand: [86, 88] },
                    frame: f,
                  }}
                />
              }
              onCounter={<Briefcase x={410} y={744} open={1} frame={f} />}
            />
          </Camera>
          <LightingOverlay vignette={0.16} sunbeams={0.22} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                { x: 110, y: 120, color: [1.0, 0.94, 0.8], intensity: 0.45, radius: 720 },
                { x: briefPos.x, y: briefPos.y, color: [1.0, 0.72, 0.22], intensity: 0.65, radius: 420, anamorphic: 0.22 },
              ]}
              occluders={[makeOcc(202, 500, 92, cam)]}
              volumetric={0.75}
              giBounce={0.5}
              grain={0.5}
              opacity={0.75}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 3: f0201 - f0282 — Close-up on TopHatMan holding envelope + anamorphic gleam!
    // -----------------------------------------------------------------------
    if (f <= 282) {
      const local = f - 201;
      const cam: CameraState = {
        cx: interpolateRange(local, 0, 81, 570, 596, 'easeInOut'),
        cy: interpolateRange(local, 0, 81, 555, 540, 'easeInOut'),
        zoom: interpolateRange(local, 0, 81, 1.75, 2.28, 'easeInOut'),
      };

      const isWinking = local >= 32;
      const gleam =
        local >= 48 && local <= 80
          ? Math.sin(((local - 48) / 32) * Math.PI)
          : 0;
      const sealPos = worldToScreen(664, 616, cam);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={0}
              radioPlaying
              showCounterPyramids={false}
              frame={f}
              onCounter={<Briefcase x={410} y={744} open={1} frame={f} />}
              inFrontOfCounter={
                <TopHatMan
                  pose={{
                    x: 568,
                    y: 738,
                    bodyBob: breathe(f, 0.12, 2),
                    headTurn: isWinking ? -0.18 : -0.35,
                    headTilt: isWinking ? -5 + Math.sin(local * 0.12) * 1.5 : 0,
                    squash: impactPulse(local, 32, 12, 0.07),
                    face: isWinking
                      ? { eyes: 'winkRight', mouth: 'bigSmile' }
                      : { eyes: 'skeptical', mouth: 'smirk' },
                    leftArm: { elbow: [-116, 20], hand: [-88, 92] },
                    rightArm: { elbow: [118, -32], hand: [104, -112], handShape: 'grab' },
                    frame: f,
                  }}
                  rightHandProp={
                    <WaxEnvelope
                      x={-8}
                      y={-12}
                      scale={1.08}
                      rotate={-8 + Math.sin(local * 0.1) * 2.5}
                      gleam={gleam}
                    />
                  }
                />
              }
            />
          </Camera>
          <LightingOverlay vignette={0.18} sunbeams={0.2} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                { x: 180, y: 120, color: [1.0, 0.94, 0.82], intensity: 0.4, radius: 680 },
                ...(gleam > 0.04
                  ? [
                      {
                        x: sealPos.x,
                        y: sealPos.y,
                        color: [1.0, 0.84, 0.36] as [number, number, number],
                        intensity: 1.45 * gleam,
                        radius: 260,
                        anamorphic: 0.95 * gleam,
                      },
                    ]
                  : []),
              ]}
              occluders={[makeOcc(568, 560, 96, cam)]}
              volumetric={0.7}
              giBounce={0.4}
              grain={0.5}
              opacity={0.85}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 4: f0283 - f0500 — Rules, Calendar 0->1, "¡Acepto!" explosive jump & starburst!
    // -----------------------------------------------------------------------
    if (f <= 500) {
      let cam: CameraState;
      if (f < 374) {
        cam = { cx: 342, cy: 635, zoom: 1.0 };
      } else if (f < 386) {
        const t = easeInOut((f - 374) / 12);
        cam = { cx: lerp(342, 165, t), cy: lerp(635, 535, t), zoom: lerp(1.0, 1.08, t) };
      } else if (f < 404) {
        cam = { cx: 165, cy: 535, zoom: 1.08 };
      } else if (f < 416) {
        const t = easeInOut((f - 404) / 12);
        cam = { cx: lerp(165, 345, t), cy: lerp(535, 620, t), zoom: lerp(1.08, 1.06, t) };
      } else if (f < 435) {
        cam = { cx: 345, cy: 620, zoom: 1.06 };
      } else {
        const t = easeOut(clamp((f - 435) / 12, 0, 1));
        cam = { cx: lerp(345, 360, t), cy: lerp(620, 588, t), zoom: lerp(1.06, 1.24, t) };
      }

      const briefOpen = f < 312 ? 1 : 1 - easeInOut(clamp((f - 312) / 10, 0, 1));
      const calFlip = evalCalendarFlip(0, 1, 392, 401);
      const isAcepto = f >= 435;
      const aceptoStar = f >= 435 && f <= 462 ? Math.sin(((f - 435) / 27) * Math.PI) : 0;
      const calSparkle = f >= 390 && f <= 405 ? Math.sin(((f - 390) / 15) * Math.PI) : 0;

      let oscarFace: CharacterPose['face'];
      let oscarLeftArm: CharacterPose['leftArm'] = { elbow: [-112, 18], hand: [-86, 88] };
      let oscarRightArm: CharacterPose['rightArm'] = { elbow: [112, 18], hand: [86, 88] };
      let oscarBob = breathe(f, 0.14, 2);
      let oscarSquash = impactPulse(f, 435, 16, -0.15);

      if (f < 320) {
        oscarFace = { eyes: 'closedLine', mouth: 'flat' };
      } else if (f < 350) {
        oscarFace = { eyes: 'squint', mouth: 'flat' };
      } else if (f < 375) {
        oscarFace = { eyes: 'happyArc', mouth: 'bigSmile', blush: 0.25 };
        oscarBob = Math.abs(Math.sin(f * 0.3)) * -6;
      } else if (f < 406) {
        oscarFace = { eyes: 'wide', mouth: 'smallO' };
      } else if (f < 435) {
        oscarFace = { eyes: 'happyArc', mouth: 'smile' };
      } else {
        oscarFace = { eyes: 'happyArc', mouth: f < 458 ? 'shoutO' : 'bigSmile', blush: 0.35 };
        oscarRightArm = { elbow: [118, -28], hand: [152, -74], handShape: 'open', handRotate: -25 };
        oscarLeftArm = { elbow: [-112, -12], hand: [-126, -54], handShape: 'open', handRotate: -15 };
        oscarBob = Math.abs(Math.sin(f * 0.45)) * -12;
        oscarSquash += Math.sin(f * 0.45) * 0.06;
      }

      const talkCycle = Math.floor(f / 6) % 2 === 0;
      let thFace: CharacterPose['face'];
      let thLeftArm: CharacterPose['leftArm'] = { elbow: [-116, 20], hand: [-88, 92] };
      let thRightArm: CharacterPose['rightArm'] = { elbow: [115, -18], hand: [108, -74], handShape: 'grab' };

      if (f < 355) {
        thFace = { eyes: 'skeptical', mouth: talkCycle ? 'openO' : 'smirk' };
      } else if (f < 406) {
        thFace = { eyes: 'skeptical', mouth: talkCycle ? 'bigSmile' : 'openO' };
      } else if (f < 435) {
        thFace = { eyes: 'skeptical', mouth: 'openO' };
        thLeftArm = { elbow: [-125, -24], hand: [-155, -72], handShape: 'open', handRotate: 15 };
      } else {
        thFace = { eyes: 'happyArc', mouth: 'bigSmile' };
        thLeftArm = { elbow: [-122, -26], hand: [-152, -78], handShape: 'open', handRotate: 12 };
        thRightArm = { elbow: [122, -20], hand: [125, -75], handShape: 'grab' };
      }

      const starScreen = worldToScreen(390, 555, cam);
      const calScreen = worldToScreen(-20, 240, cam);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={calFlip.day}
              calendarFalling={calFlip.falling}
              radioPlaying
              showCounterPyramids={f >= 374 && f < 410}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    bodyBob: oscarBob,
                    squash: oscarSquash,
                    headTurn: 0.32,
                    headTilt: isAcepto ? Math.sin(f * 0.35) * 6 : 0,
                    face: oscarFace,
                    leftArm: oscarLeftArm,
                    rightArm: oscarRightArm,
                    frame: f,
                  }}
                />
              }
              onCounter={
                <>
                  <Briefcase x={410} y={744} open={briefOpen} frame={f} />
                  {calSparkle > 0.05 && (
                    <Starburst x={-20} y={240} size={95 * calSparkle} opacity={calSparkle} />
                  )}
                  {aceptoStar > 0.05 && (
                    <Starburst x={390} y={555} size={145 * aceptoStar} rotate={15} opacity={aceptoStar} />
                  )}
                </>
              }
              inFrontOfCounter={
                <TopHatMan
                  pose={{
                    x: 568,
                    y: 738,
                    bodyBob: isAcepto ? Math.abs(Math.sin(f * 0.4)) * -9 : breathe(f, 0.12, 2),
                    squash: impactPulse(f, 436, 15, -0.1),
                    headTurn: -0.32,
                    face: thFace,
                    leftArm: thLeftArm,
                    rightArm: thRightArm,
                    frame: f,
                  }}
                  rightHandProp={<WaxEnvelope x={-6} y={6} scale={0.9} rotate={-8} />}
                />
              }
            />
          </Camera>
          <LightingOverlay vignette={0.14} sunbeams={0.26} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                { x: 140, y: 120, color: [1.0, 0.94, 0.78], intensity: 0.48, radius: 760 },
                ...(aceptoStar > 0.04
                  ? [{ x: starScreen.x, y: starScreen.y, color: [1.0, 0.88, 0.45] as [number, number, number], intensity: 1.5 * aceptoStar, radius: 340, anamorphic: 0.9 * aceptoStar }]
                  : []),
                ...(calSparkle > 0.04
                  ? [{ x: calScreen.x, y: calScreen.y, color: [1.0, 0.88, 0.45] as [number, number, number], intensity: 1.1 * calSparkle, radius: 240, anamorphic: 0.6 * calSparkle }]
                  : []),
              ]}
              occluders={[makeOcc(202, 500, 86, cam), makeOcc(568, 560, 94, cam)]}
              volumetric={0.75}
              giBounce={0.5}
              grain={0.48}
              opacity={0.82}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 5: f0501 - f0596 — Oscar shouting + dramatic zoom out to sunlit Market Hall!
    // -----------------------------------------------------------------------
    if (f <= 596) {
      const zoomOutT = easeInOut(clamp((f - 518) / 36, 0, 1));
      const cam: CameraState = {
        cx: lerp(205, 118, zoomOutT),
        cy: lerp(515, 415, zoomOutT),
        zoom: lerp(1.68, 0.56, zoomOutT),
      };
      const shoutLocal = f - 501;
      const shoutSquash = Math.sin(f * 0.55) * 0.08;

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={1}
              radioPlaying
              showCounterPyramids
              showNeighbor
              pigeonsFlying={f >= 530}
              clockHour={10.58}
              clockMinute={35}
              frame={shoutLocal}
              behindCounter={
                <>
                  <ShoutWaves x={202} y={485} frame={shoutLocal} scale={1.18} />
                  <Oscar
                    pose={{
                      x: 202,
                      y: 662,
                      bodyLean: -6 + Math.sin(f * 0.4) * 3.5,
                      headTilt: Math.sin(f * 0.45) * 7,
                      bodyBob: Math.abs(Math.sin(f * 0.45)) * -7,
                      squash: shoutSquash,
                      face: {
                        eyes: 'normal',
                        brows: 'raised',
                        mouth: Math.floor(f / 5) % 2 === 0 ? 'shoutO' : 'openO',
                      },
                      leftArm: { elbow: [-112, -32], hand: [-42, -96], handShape: 'open', handRotate: 30 },
                      rightArm: { elbow: [112, -32], hand: [42, -96], handShape: 'open', handRotate: -30 },
                      frame: f,
                    }}
                  />
                </>
              }
            />
          </Camera>
          <LightingOverlay vignette={0.12} sunbeams={0.34} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                { x: 180, y: 120, color: [1.0, 0.95, 0.8], intensity: 0.56, radius: 850 },
                { x: 560, y: 200, color: [1.0, 0.9, 0.72], intensity: 0.35, radius: 700 },
              ]}
              occluders={[makeOcc(202, 500, 86, cam)]}
              volumetric={0.65}
              giBounce={0.45}
              grain={0.45}
              opacity={0.74}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 6: f0597 - f0764 — VERDURAS PACO stall — Paco belly-laughs & points!
    // -----------------------------------------------------------------------
    if (f <= 764) {
      const local = f - 597;
      const zoomT = easeInOut(clamp((local - 68) / 60, 0, 1));
      const cam: CameraState = {
        cx: lerp(360, 368, zoomT),
        cy: lerp(575, 565, zoomT),
        zoom: lerp(1.04, 1.62, zoomT),
      };

      const isLaughing = local >= 42 && local < 92;
      const talkOpen = Math.floor(local / 5) % 2 === 0;
      const laughWave = Math.sin(local * 0.65);

      let pacoFace: CharacterPose['face'];
      let pacoHeadTilt = 0;
      let pacoBob = breathe(f, 0.14, 2.2);
      let pacoSquash = 0;
      let pacoRightArm: CharacterPose['rightArm'] = { elbow: [112, 18], hand: [88, 90] };

      if (local < 42) {
        pacoFace = { eyes: 'skeptical', brows: 'pacoWhite', mouth: 'smirk', glasses: true, glassesGlint: 0.6 };
      } else if (isLaughing) {
        pacoFace = { eyes: 'happyArc', brows: 'pacoWhite', mouth: 'bigSmile', glasses: true, blush: 0.35, glassesGlint: 0.8 };
        pacoHeadTilt = -9 + laughWave * 7;
        pacoBob = Math.abs(laughWave) * -13;
        pacoSquash = laughWave * 0.09;
      } else {
        pacoFace = {
          eyes: local > 135 ? 'happyArc' : 'normal',
          brows: 'pacoWhite',
          mouth: local > 135 ? 'bigSmile' : talkOpen ? 'shoutO' : 'openO',
          glasses: true,
          glassesGlint: 0.75,
        };
        pacoHeadTilt = Math.sin(local * 0.25) * 4.5;
        pacoBob = Math.abs(Math.sin(local * 0.35)) * -6;
        pacoSquash = Math.sin(local * 0.35) * 0.05;
        pacoRightArm = { elbow: [130, -8], hand: [195, -26], handShape: 'point', handRotate: -8 };
      }

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="paco"
              showCounterPyramids
              frame={f}
              behindCounter={
                <Paco
                  pose={{
                    x: 360,
                    y: 660,
                    bodyBob: pacoBob,
                    squash: pacoSquash,
                    headTilt: pacoHeadTilt,
                    headTurn: local >= 92 ? 0.25 : 0,
                    face: pacoFace,
                    leftArm: { elbow: [-112, 18], hand: [-88, 90] },
                    rightArm: pacoRightArm,
                    frame: f,
                  }}
                />
              }
            />
          </Camera>
          <LightingOverlay vignette={0.14} sunbeams={0.28} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[{ x: 160, y: 120, color: [1.0, 0.92, 0.78], intensity: 0.5, radius: 780 }]}
              occluders={[makeOcc(360, 500, 92, cam)]}
              volumetric={0.75}
              giBounce={0.5}
              grain={0.48}
              opacity={0.75}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 7: f0765 - f0860 — Oscar zips mouth & snaps off backlit radio!
    // -----------------------------------------------------------------------
    if (f <= 860) {
      const local = f - 765;
      const panRightT = easeInOut(clamp((local - 42) / 18, 0, 1));
      const cam: CameraState = {
        cx: lerp(212, 268, panRightT),
        cy: lerp(548, 560, panRightT),
        zoom: lerp(2.02, 1.72, panRightT),
      };

      const zipP = clamp((local - 10) / 30, 0, 1);
      const radioOff = local >= 68;
      const reachT = easeInOut(clamp((local - 52) / 14, 0, 1));

      let rightArm: CharacterPose['rightArm'];
      if (local < 44) {
        rightArm = {
          elbow: [105, -24],
          hand: [lerp(-24, 34, zipP), -138],
          handShape: 'grab',
        };
      } else {
        rightArm = {
          elbow: [lerp(105, 138, reachT), lerp(-24, 18, reachT)],
          hand: [lerp(34, 198, reachT), lerp(-138, 32, reachT)],
          handShape: 'point',
          handRotate: 25,
        };
      }

      const radioDialPos = worldToScreen(455, 682, cam);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={1}
              showShelfRadio={false}
              showCounterPyramids={false}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    bodyBob: breathe(f, 0.12, 1.8),
                    squash: impactPulse(local, 68, 10, 0.06),
                    headTurn: local >= 50 ? 0.4 : 0.1,
                    headTilt: local >= 72 ? 5 : 0,
                    face:
                      local < 50
                        ? { eyes: 'angry', brows: 'furrowed', mouth: 'zipping', zipProgress: zipP }
                        : local < 70
                          ? { eyes: 'closedLine', brows: 'neutral', mouth: 'zipped', lookX: 12 }
                          : { eyes: 'closedLine', brows: 'none', mouth: 'smirk', lookX: 10 },
                    leftArm: { elbow: [-112, 18], hand: [-86, 88] },
                    rightArm,
                    frame: f,
                  }}
                />
              }
              onCounter={<Radio x={358} y={654} scale={1.08} playing={!radioOff} frame={f} />}
            />
          </Camera>
          <LightingOverlay vignette={0.14} sunbeams={0.24} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                { x: 140, y: 120, color: [1.0, 0.94, 0.78], intensity: 0.45, radius: 740 },
                ...(!radioOff
                  ? [{ x: radioDialPos.x, y: radioDialPos.y, color: [1.0, 0.85, 0.42] as [number, number, number], intensity: 0.55, radius: 180 }]
                  : []),
              ]}
              occluders={[makeOcc(202, 500, 92, cam)]}
              volumetric={0.7}
              giBounce={0.48}
              grain={0.48}
              opacity={0.75}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 8: f0861 - f0880 — Calendar Close-up DÍA 1
    // -----------------------------------------------------------------------
    if (f <= 880) {
      const local = f - 861;
      const cam: CameraState = {
        cx: -38,
        cy: 295,
        zoom: interpolateRange(local, 0, 19, 1.68, 1.76, 'easeOut'),
      };
      return (
        <>
          <Camera state={cam}>
            <MarketStall variant="oscar" calendarDay={1} radioPlaying={false} frame={f} />
          </Camera>
          <LightingOverlay vignette={0.14} sunbeams={0.24} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[{ x: 160, y: 140, color: [1.0, 0.95, 0.82], intensity: 0.45, radius: 700 }]}
              volumetric={0.4}
              giBounce={0.2}
              grain={0.45}
              opacity={0.7}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 9: f0881 - f0968 — Day 1: Selling oranges with spring-popped 3D cardboard signs
    // -----------------------------------------------------------------------
    if (f <= 968) {
      const local = f - 881;
      const cam: CameraState = { cx: 345, cy: 615, zoom: 1.12 };
      const showSign1 = local >= 10 && local < 50;
      const showSign2 = local >= 50;
      const sign1Scale = easeSpring(clamp((local - 10) / 11, 0, 1), 9, 5);
      const sign2Scale = easeSpring(clamp((local - 50) / 11, 0, 1), 9, 5);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={1}
              radioPlaying={false}
              showCounterPyramids={false}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    bodyBob: breathe(f, 0.16, 2.5),
                    squash: impactPulse(local, 10, 12, -0.09) + impactPulse(local, 50, 12, -0.09),
                    headTurn: 0.35,
                    face: { eyes: 'happyArc', mouth: 'smile', blush: 0.25 },
                    leftArm: { elbow: [-110, 4], hand: [-92, 40], showHandDot: false },
                    rightArm: { elbow: [110, 4], hand: [92, 40], showHandDot: false },
                    frame: f,
                  }}
                />
              }
              onCounter={
                <>
                  {showSign1 && (
                    <CardboardSign
                      x={206}
                      y={672}
                      width={244}
                      height={130}
                      fontSize={32}
                      lines={['NARANJAS', '2 €/KG']}
                      accentLineIndex={1}
                      scale={sign1Scale}
                      rotate={-1.5}
                    />
                  )}
                  {showSign2 && (
                    <CardboardSign
                      x={206}
                      y={672}
                      width={244}
                      height={130}
                      fontSize={27}
                      lines={['¡BUENÍSIMAS!']}
                      scale={sign2Scale}
                      rotate={1.5}
                    />
                  )}
                </>
              }
              inFrontOfCounter={
                <Customer
                  pose={{
                    x: 552,
                    y: 760,
                    bodyBob: breathe(f, 0.14, 2.2, 1),
                    squash: impactPulse(local, 58, 12, -0.08),
                    headTurn: -0.35,
                    face:
                      local >= 58
                        ? { eyes: 'happyArc', mouth: 'smile', blush: 0.25 }
                        : { eyes: 'skeptical', mouth: 'flat', lookX: -10 },
                    leftArm: { elbow: [-95, 18], hand: [-80, 84] },
                    rightArm:
                      local >= 58
                        ? { elbow: [108, -10], hand: [122, -48], handShape: 'thumbsUp' }
                        : { elbow: [95, 18], hand: [80, 84] },
                    frame: f,
                  }}
                />
              }
            />
          </Camera>
          <LightingOverlay vignette={0.14} sunbeams={0.26} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[{ x: 140, y: 120, color: [1.0, 0.94, 0.78], intensity: 0.48, radius: 760 }]}
              occluders={[makeOcc(202, 500, 86, cam), makeOcc(552, 590, 82, cam)]}
              volumetric={0.7}
              giBounce={0.5}
              grain={0.48}
              opacity={0.75}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 10: f0969 - f0986 — Calendar Close-up DÍA 1 -> 10
    // -----------------------------------------------------------------------
    if (f <= 986) {
      const calFlip = evalCalendarFlip(1, 10, 972, 982);
      return (
        <>
          <Camera state={{ cx: -38, cy: 295, zoom: 1.72 }}>
            <MarketStall
              variant="oscar"
              calendarDay={calFlip.day}
              calendarFalling={calFlip.falling}
              radioPlaying={false}
              frame={f}
            />
          </Camera>
          <LightingOverlay vignette={0.14} sunbeams={0.22} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[{ x: 160, y: 140, color: [1.0, 0.95, 0.82], intensity: 0.44, radius: 700 }]}
              volumetric={0.35}
              giBounce={0.2}
              grain={0.45}
              opacity={0.7}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 11: f0987 - f1059 — Explosive Sneeze Suppression with juicy squash & stretch!
    // -----------------------------------------------------------------------
    if (f <= 1059) {
      const local = f - 987;
      const sneezePeak = local >= 6 && local < 30;
      const cam: CameraState = {
        cx: 205,
        cy: 535,
        zoom: sneezePeak ? 2.18 : 1.98,
        shake: local >= 8 && local < 26 ? 9 : 0,
      };
      const blush = local < 32 ? 1 : interpolateRange(local, 32, 72, 0.9, 0.25, 'easeOut');
      // Inhale stretch -> explosive squash during suppressed sneeze -> sigh settle!
      const sneezeSquash =
        local < 6
          ? -0.1
          : sneezePeak
            ? 0.14 + Math.sin(local * 1.4) * 0.04
            : impactPulse(local, 30, 18, -0.09);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={10}
              radioPlaying={false}
              showCounterPyramids={false}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    flipX: sneezePeak,
                    headTilt: sneezePeak ? -10 : 0,
                    bodyLean: sneezePeak ? -6 : 0,
                    bodyBob: sneezePeak ? -10 : breathe(f, 0.14, 2),
                    squash: sneezeSquash,
                    face: sneezePeak
                      ? {
                          eyes: local < 16 ? 'wide' : 'closedLine',
                          brows: 'furrowed',
                          mouth: 'sneezePuff',
                          blush,
                          sweat: local >= 12,
                        }
                      : local < 50
                        ? { eyes: 'wide', brows: 'raised', mouth: 'smallO', blush }
                        : { eyes: 'closedLine', brows: 'neutral', mouth: 'smallO', blush },
                    leftArm: { elbow: [-118, 8], hand: [-96, 86], handShape: sneezePeak ? 'fist' : 'round' },
                    rightArm: { elbow: [118, 8], hand: [96, 86], handShape: sneezePeak ? 'fist' : 'round' },
                    frame: f,
                  }}
                />
              }
            />
          </Camera>
          <LightingOverlay vignette={0.15} sunbeams={0.24} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[{ x: 130, y: 110, color: [1.0, 0.94, 0.8], intensity: 0.45, radius: 740 }]}
              occluders={[makeOcc(202, 500, 94, cam)]}
              volumetric={0.7}
              giBounce={0.48}
              grain={0.48}
              opacity={0.74}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 12: f1060 - f1086 — Calendar Close-up DÍA 10 -> 20
    // -----------------------------------------------------------------------
    if (f <= 1086) {
      const calFlip = evalCalendarFlip(10, 20, 1066, 1077);
      return (
        <>
          <Camera state={{ cx: -38, cy: 295, zoom: 1.72 }}>
            <MarketStall
              variant="oscar"
              calendarDay={calFlip.day}
              calendarFalling={calFlip.falling}
              radioPlaying={false}
              frame={f}
            />
          </Camera>
          <LightingOverlay vignette={0.14} sunbeams={0.22} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[{ x: 160, y: 140, color: [1.0, 0.95, 0.82], intensity: 0.44, radius: 700 }]}
              volumetric={0.35}
              giBounce={0.2}
              grain={0.45}
              opacity={0.7}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 13: f1087 - f1175 — Crate pinch + red-hot face + cartoon anger steam puffs!
    // -----------------------------------------------------------------------
    if (f <= 1175) {
      const local = f - 1087;
      const isPinch = local >= 26 && local < 52;
      const isRedBite = local >= 52;

      const cam: CameraState = {
        cx: interpolateRange(local, 45, 70, 245, 212, 'easeInOut'),
        cy: interpolateRange(local, 45, 70, 565, 528, 'easeInOut'),
        zoom: interpolateRange(local, 45, 70, 1.76, 2.18, 'easeInOut'),
        shake: local >= 26 && local <= 42 ? 10 : isRedBite ? 3 : 0,
      };

      const crateDropY =
        local < 24
          ? 650 + Math.sin(local * 0.25) * 4
          : interpolateRange(local, 24, 30, 650, 742, 'easeIn');
      const redness = isRedBite ? easeOut(clamp((local - 52) / 14, 0, 1)) : 0;
      const pinchSquash = impactPulse(local, 26, 16, -0.15) + (isRedBite ? Math.sin(local * 1.1) * 0.04 : 0);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={20}
              radioPlaying={false}
              showCounterPyramids={false}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    flipX: isRedBite,
                    headTilt: isPinch ? -13 : isRedBite ? 4 : 0,
                    bodyLean: isPinch ? -8 : 0,
                    bodyBob: isPinch ? -9 : breathe(f, 0.2, 2),
                    squash: pinchSquash,
                    face: isRedBite
                      ? {
                          eyes: 'closedLine',
                          brows: 'furrowed',
                          mouth: 'biteFist',
                          redness,
                          sweat: true,
                          steam: redness > 0.5,
                        }
                      : isPinch
                        ? { eyes: 'xPain', mouth: 'gritted', sweat: true }
                        : { eyes: 'angry', brows: 'furrowed', mouth: 'flat', lookX: 12 },
                    leftArm: isRedBite
                      ? { elbow: [-110, 16], hand: [-90, 84], handShape: 'fist' }
                      : { elbow: [-110, 10], hand: [55, 16], handShape: 'grab' },
                    rightArm: isRedBite
                      ? { elbow: [76, -34], hand: [8, -108], handShape: 'fist' }
                      : { elbow: [110, 8], hand: [125, 16], handShape: 'grab' },
                    frame: f,
                  }}
                />
              }
              onCounter={
                <WoodenCrate
                  x={226}
                  y={crateDropY}
                  width={215}
                  height={102}
                  produce="apples"
                  idPrefix="pinchCrate"
                />
              }
            />
          </Camera>
          <LightingOverlay vignette={0.16} sunbeams={0.24} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                { x: 130, y: 120, color: [1.0, 0.94, 0.8], intensity: 0.44, radius: 740 },
                ...(redness > 0.3
                  ? [{ x: 360, y: 500, color: [1.0, 0.35, 0.2] as [number, number, number], intensity: 0.45 * redness, radius: 360 }]
                  : []),
              ]}
              occluders={[makeOcc(202, 500, 92, cam)]}
              volumetric={0.7}
              giBounce={0.48}
              grain={0.5}
              opacity={0.76}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 14: f1176 - f1446 — Paco pesters Oscar; Oscar replies with signs; Paco erupts with STEAM!
    // -----------------------------------------------------------------------
    if (f <= 1446) {
      const local = f - 1176;
      const zoomInT = easeInOut(clamp((local - 100) / 40, 0, 1));
      const cam: CameraState = {
        cx: lerp(342, 360, zoomInT),
        cy: lerp(620, 602, zoomInT),
        zoom: lerp(1.06, 1.24, zoomInT),
      };

      const isPacoAsking = local < 199;
      const sign1 = f >= 1375 && f < 1395;
      const sign2 = f >= 1395 && f < 1416;
      const sign3 = f >= 1416;
      const pacoFurious = f >= 1420;
      const pacoRed = pacoFurious ? easeOut(clamp((f - 1420) / 14, 0, 1)) : 0;

      const s1Scale = easeSpring(clamp((f - 1375) / 10, 0, 1), 9, 5);
      const s2Scale = easeSpring(clamp((f - 1395) / 10, 0, 1), 9, 5);
      const s3Scale = easeSpring(clamp((f - 1416) / 10, 0, 1), 9, 5);

      const pacoTalk = Math.floor(f / 5) % 2 === 0;
      const pacoLean = f >= 1280 && f < 1375 ? -10 - Math.sin(f * 0.28) * 4.5 : -4;

      let oscarFace: CharacterPose['face'];
      if (f < 1295) {
        oscarFace = { eyes: 'normal', brows: 'furrowed', mouth: 'flat', lookX: 12 };
      } else if (f < 1375) {
        oscarFace = { eyes: 'wide', brows: 'raised', mouth: 'flat', lookX: 14 };
      } else if (sign1) {
        oscarFace = { eyes: 'closedLine', mouth: 'flat' };
      } else if (sign2) {
        oscarFace = { eyes: 'angry', brows: 'furrowed', mouth: 'smirk' };
      } else {
        oscarFace = { eyes: 'happyArc', mouth: 'smile', blush: 0.3 };
      }

      const pacoHeadScreen = worldToScreen(545, 580, cam);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={20}
              radioPlaying
              showCounterPyramids={false}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    bodyBob: breathe(f, 0.14, 2),
                    squash: impactPulse(f, 1375, 10, -0.07) + impactPulse(f, 1395, 10, -0.07) + impactPulse(f, 1416, 10, -0.08),
                    headTurn: 0.38,
                    face: oscarFace,
                    leftArm: { elbow: [-108, 12], hand: [-88, 76], showHandDot: !(sign1 || sign2 || sign3) },
                    rightArm: { elbow: [108, 12], hand: [88, 76], showHandDot: !(sign1 || sign2 || sign3) },
                    frame: f,
                  }}
                />
              }
              onCounter={
                <>
                  {sign1 && (
                    <CardboardSign x={206} y={672} width={215} height={124} fontSize={38} lines={['LAS', '10:15']} scale={s1Scale} />
                  )}
                  {sign2 && (
                    <CardboardSign x={206} y={672} width={215} height={124} fontSize={36} lines={['2 €/KG']} scale={s2Scale} />
                  )}
                  {sign3 && (
                    <CardboardSign x={206} y={672} width={215} height={124} fontSize={38} lines={['ÓSCAR']} scale={s3Scale} />
                  )}
                </>
              }
              inFrontOfCounter={
                <Paco
                  pose={{
                    x: 545,
                    y: 758,
                    showLegs: true,
                    bodyLean: pacoFurious ? 0 : pacoLean,
                    bodyBob: pacoFurious ? Math.sin(f * 1.4) * 3.5 : breathe(f, 0.18, 2.5),
                    squash: pacoFurious ? Math.sin(f * 1.3) * 0.06 : 0,
                    headTurn: -0.4,
                    headTilt: pacoFurious ? Math.sin(f * 1.2) * 5.5 : isPacoAsking ? -6 : 0,
                    face: pacoFurious
                      ? {
                          eyes: 'angry',
                          brows: 'pacoAngry',
                          mouth: 'gritted',
                          glasses: true,
                          glassesGlint: 0.9,
                          redness: pacoRed,
                          sweat: true,
                          steam: true,
                        }
                      : {
                          eyes: isPacoAsking ? 'skeptical' : 'wide',
                          brows: 'pacoWhite',
                          mouth: isPacoAsking && pacoTalk ? 'openO' : 'smirk',
                          glasses: true,
                          glassesGlint: 0.55,
                          lookX: -10,
                        },
                    leftArm: isPacoAsking
                      ? { elbow: [-126, -16], hand: [-156, -42 + Math.sin(f * 0.4) * 14], handShape: 'point', handRotate: 12 }
                      : { elbow: [-106, 16], hand: [-90, 82], handShape: pacoFurious ? 'fist' : 'round' },
                    rightArm: { elbow: [108, 16], hand: [92, 82], handShape: pacoFurious ? 'fist' : 'round' },
                    frame: f,
                  }}
                />
              }
            />
          </Camera>
          <LightingOverlay vignette={0.14} sunbeams={0.26} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                { x: 140, y: 120, color: [1.0, 0.94, 0.78], intensity: 0.48, radius: 760 },
                ...(pacoRed > 0.2
                  ? [{ x: pacoHeadScreen.x, y: pacoHeadScreen.y, color: [1.0, 0.3, 0.18] as [number, number, number], intensity: 0.55 * pacoRed, radius: 300 }]
                  : []),
              ]}
              occluders={[makeOcc(202, 500, 86, cam), makeOcc(545, 585, 86, cam)]}
              volumetric={0.72}
              giBounce={0.5}
              grain={0.48}
              opacity={0.76}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 15: f1447 - f1467 — Night Calendar Close-up DÍA 20 -> 30
    // -----------------------------------------------------------------------
    if (f <= 1467) {
      const calFlip = evalCalendarFlip(20, 30, 1453, 1460);
      return (
        <>
          <Camera state={{ cx: -38, cy: 295, zoom: 1.72 }}>
            <MarketStall
              variant="oscar"
              calendarDay={calFlip.day}
              calendarFalling={calFlip.falling}
              radioPlaying={false}
              frame={f}
            />
          </Camera>
          <LightingOverlay night={0.78} vignette={0.22} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[{ x: 360, y: 180, color: [0.35, 0.52, 1.0], intensity: 0.42, radius: 640 }]}
              volumetric={0.3}
              giBounce={0}
              grain={0.6}
              opacity={0.75}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 16: f1468 - f1538 — Night Clock ticks to Midnight -> Fast pan into RTX night stall
    // -----------------------------------------------------------------------
    if (f <= 1538) {
      const panDownT = easeInOut(clamp((f - 1512) / 24, 0, 1));
      const cam: CameraState = {
        cx: lerp(188, 345, panDownT),
        cy: lerp(-420, 600, panDownT),
        zoom: 1.12,
      };

      const clockT = easeInOut(clamp((f - 1472) / 30, 0, 1));
      const clockHour = lerp(10.78, 12.0, clockT);
      const clockMinute = lerp(47, 60, clockT);
      const bulbLit = f >= 1534;
      const bulbScreen = worldToScreen(186, 252, cam);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={30}
              radioPlaying={false}
              clockHour={clockHour}
              clockMinute={clockMinute}
              showLightbulb
              bulbLit={bulbLit}
              showCounterPyramids={false}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    headTurn: 0.35,
                    face: { eyes: 'normal', brows: 'furrowed', mouth: 'flat' },
                    frame: f,
                  }}
                />
              }
              inFrontOfCounter={
                <TopHatMan
                  pose={{
                    x: interpolateRange(f, 1524, 1538, 690, 610, 'easeOut'),
                    y: 738,
                    walkPhase: (f - 1524) * 0.48,
                    headTurn: -0.35,
                    face: { eyes: 'skeptical', mouth: 'flat' },
                    frame: f,
                  }}
                />
              }
            />
          </Camera>
          <LightingOverlay
            night={bulbLit ? 0.72 : 0.9}
            bulbGlow={bulbLit ? { x: bulbScreen.x, y: bulbScreen.y, radius: 66, intensity: 1.0, zoom: cam.zoom } : undefined}
            vignette={0.22}
          />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={
                bulbLit
                  ? [{ x: bulbScreen.x, y: bulbScreen.y, color: [1.0, 0.86, 0.5], intensity: 1.4, radius: 520, anamorphic: 0.4 }]
                  : [{ x: 360, y: 380, color: [0.35, 0.55, 1.0], intensity: 0.45, radius: 580 }]
              }
              occluders={bulbLit ? [makeOcc(202, 500, 86, cam), makeOcc(610, 560, 92, cam)] : []}
              volumetric={0.9}
              giBounce={bulbLit ? 0.55 : 0}
              grain={0.62}
              opacity={0.88}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 17: f1539 - f1618 — Night Stall: RTX Volumetric Bulb + Golden Briefcase!
    // -----------------------------------------------------------------------
    if (f <= 1618) {
      const local = f - 1539;
      const cam: CameraState = { cx: 350, cy: 595, zoom: 1.16 };
      const walkT = easeOut(clamp(local / 22, 0, 1));
      const thX = lerp(610, 568, walkT);
      const briefPlaced = local >= 26;
      const briefOpen = easeSpring(clamp((local - 44) / 14, 0, 1), 8, 5);
      const bulbSway = Math.sin(f * 0.06) * 3;
      const bulbWorldX = 186 - Math.sin((bulbSway * Math.PI) / 180) * 252;
      const bulbScreen = worldToScreen(bulbWorldX, 252, cam);
      const briefScreen = worldToScreen(412, 620, cam);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={30}
              radioPlaying={false}
              showLightbulb
              bulbLit
              bulbSway={bulbSway}
              showCounterPyramids={false}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    bodyBob: breathe(f, 0.14, 2.2),
                    squash: impactPulse(local, 46, 14, -0.09),
                    headTurn: 0.35,
                    face:
                      briefOpen > 0.4
                        ? { eyes: 'happyArc', mouth: 'smile', blush: 0.3 }
                        : { eyes: 'squint', brows: 'furrowed', mouth: 'flat', lookX: 10 },
                    leftArm: { elbow: [-112, 18], hand: [-86, 88] },
                    rightArm: { elbow: [112, 18], hand: [86, 88] },
                    frame: f,
                  }}
                />
              }
              onCounter={
                briefPlaced ? (
                  <Briefcase x={412} y={718} open={clamp(briefOpen, 0, 1)} frame={f} />
                ) : undefined
              }
              inFrontOfCounter={
                <TopHatMan
                  pose={{
                    x: thX,
                    y: 738,
                    walkPhase: local < 22 ? local * 0.48 : 0,
                    bodyBob: breathe(f, 0.1, 1.8),
                    headTurn: -0.35,
                    face: { eyes: 'skeptical', mouth: 'smirkLeft' },
                    leftArm: briefPlaced
                      ? { elbow: [-116, 20], hand: [-88, 92] }
                      : { elbow: [-95, 22], hand: [-108, 72], handShape: 'grab' },
                    rightArm: { elbow: [116, 20], hand: [88, 92] },
                    frame: f,
                  }}
                  leftHandProp={
                    !briefPlaced ? <Briefcase x={0} y={55} scale={0.78} open={0} /> : undefined
                  }
                />
              }
            />
          </Camera>
          <LightingOverlay
            night={0.85}
            bulbGlow={{ x: bulbScreen.x, y: bulbScreen.y, radius: 66, intensity: 1.0, zoom: cam.zoom }}
            vignette={0.18}
          />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                // Swaying RTX tungsten hanging bulb casting real God Rays past Oscar & TopHatMan!
                { x: bulbScreen.x, y: bulbScreen.y, color: [1.0, 0.86, 0.5], intensity: 1.48, radius: 560, anamorphic: 0.42 },
                // Cool moonlit blue rim light from far right exterior
                { x: 700, y: 200, color: [0.22, 0.42, 0.95], intensity: 0.35, radius: 420 },
                // Golden briefcase cash glow!
                ...(briefPlaced && briefOpen > 0.1
                  ? [{ x: briefScreen.x, y: briefScreen.y, color: [1.0, 0.78, 0.24] as [number, number, number], intensity: 0.92 * clamp(briefOpen, 0, 1), radius: 340, anamorphic: 0.32 * clamp(briefOpen, 0, 1) }]
                  : []),
              ]}
              occluders={[makeOcc(202, 505, 86, cam), makeOcc(thX, 560, 94, cam)]}
              volumetric={0.95}
              giBounce={0.62}
              grain={0.58}
              opacity={0.9}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 18: f1619 - f1707 — Tight close-up on Oscar smiling proudly under RTX tungsten bulb
    // -----------------------------------------------------------------------
    if (f <= 1707) {
      const local = f - 1619;
      const cam: CameraState = {
        cx: 210,
        cy: 515,
        zoom: interpolateRange(local, 0, 88, 1.98, 2.12, 'easeInOut'),
      };
      const bulbSway = Math.sin(f * 0.06) * 3;
      const bulbWorldX = 186 - Math.sin((bulbSway * Math.PI) / 180) * 252;
      const bulbScreen = worldToScreen(bulbWorldX, 252, cam);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={30}
              radioPlaying={false}
              showLightbulb
              bulbLit
              bulbSway={bulbSway}
              showCounterPyramids={false}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    headTilt: Math.sin(local * 0.09) * 4,
                    headTurn: Math.sin(local * 0.06) * 0.18,
                    bodyBob: breathe(f, 0.14, 3.2),
                    squash: Math.sin(local * 0.14) * 0.035,
                    face: {
                      eyes: local < 25 ? 'closedLine' : 'happyArc',
                      mouth: 'smile',
                      blush: 0.65,
                    },
                    leftArm: { elbow: [-112, 18], hand: [-88, 88] },
                    rightArm: { elbow: [112, 18], hand: [88, 88] },
                    frame: f,
                  }}
                />
              }
              onCounter={<Briefcase x={412} y={744} open={1} frame={f} />}
            />
          </Camera>
          <LightingOverlay
            night={0.52}
            bulbGlow={{ x: bulbScreen.x, y: bulbScreen.y, radius: 74, intensity: 1.0, zoom: cam.zoom }}
            vignette={0.14}
          />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                { x: bulbScreen.x, y: bulbScreen.y, color: [1.0, 0.88, 0.52], intensity: 1.55, radius: 640, anamorphic: 0.5 },
                { x: 690, y: 740, color: [1.0, 0.72, 0.22], intensity: 0.58, radius: 360 },
              ]}
              occluders={[makeOcc(202, 505, 92, cam)]}
              volumetric={0.92}
              giBounce={0.6}
              grain={0.55}
              opacity={0.88}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 19: f1708 - f1839 — MACRO ENVELOPE REVEAL -> RTX Gold Foil Anamorphic Bloom!
    // -----------------------------------------------------------------------
    if (f <= 1839) {
      const local = f - 1708;
      const glint = local >= 92 ? clamp((local - 92) / 14, 0, 1) : 0;
      return (
        <>
          <EnvelopeStage localFrame={local} word="Acepto" />
          <LightingOverlay vignette={0.18} sunbeams={0} />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                // Warm blurred tungsten backlight bokeh
                { x: 240, y: 240, color: [1.0, 0.86, 0.52], intensity: 0.85, radius: 520, anamorphic: 0.25 },
                // Anamorphic golden flash on "Acepto" corner sparkle!
                ...(glint > 0.05
                  ? [{ x: 560, y: 390, color: [1.0, 0.9, 0.48] as [number, number, number], intensity: 1.35 * glint, radius: 320, anamorphic: 0.95 * glint }]
                  : []),
              ]}
              volumetric={0.45}
              giBounce={0.25}
              grain={0.55}
              opacity={0.85}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 20: f1840 - f1908 — TopHatMan shows "Acepto" card; Oscar smile -> shock -> heartbreak
    // -----------------------------------------------------------------------
    if (f <= 1908) {
      const local = f - 1840;
      const zoomT = easeInOut(clamp((local - 10) / 42, 0, 1));
      const cam: CameraState = {
        cx: lerp(342, 275, zoomT),
        cy: lerp(602, 558, zoomT),
        zoom: lerp(1.16, 1.62, zoomT),
      };
      const bulbScreen = worldToScreen(186, 252, cam);

      let oscarFace: CharacterPose['face'];
      let oscarTilt = 0;
      let oscarSquash = 0;
      if (local < 12) {
        oscarFace = { eyes: 'happyArc', mouth: 'smile', blush: 0.4 };
      } else if (local < 38) {
        oscarFace = { eyes: 'wide', brows: 'raised', mouth: 'openO', lookX: 10 };
        oscarTilt = -5;
        oscarSquash = impactPulse(local, 12, 14, -0.14);
      } else {
        oscarFace = { eyes: 'sad', brows: 'sad', mouth: 'sadArc', lookX: 8 };
        oscarTilt = 9;
        oscarSquash = 0.06;
      }

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={30}
              radioPlaying={false}
              showLightbulb
              bulbLit
              showCounterPyramids={false}
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662,
                    headTilt: oscarTilt,
                    headTurn: 0.4,
                    bodyBob: local >= 38 ? 8 : 0,
                    squash: oscarSquash,
                    face: oscarFace,
                    leftArm: { elbow: [-112, 18], hand: [-88, 88] },
                    rightArm: { elbow: [112, 18], hand: [88, 88] },
                    frame: f,
                  }}
                />
              }
              onCounter={<Briefcase x={412} y={744} open={1} frame={f} />}
              inFrontOfCounter={
                <TopHatMan
                  pose={{
                    x: 568,
                    y: 738,
                    headTurn: -0.4,
                    face: { eyes: 'skeptical', mouth: 'flat', lookX: -8 },
                    leftArm: { elbow: [-112, -22], hand: [-168, -110], handShape: 'grab' },
                    rightArm: { elbow: [116, 20], hand: [88, 92] },
                    frame: f,
                  }}
                  leftHandProp={<AceptoCard x={-18} y={-24} width={156} height={96} />}
                />
              }
            />
          </Camera>
          <LightingOverlay
            night={0.78}
            bulbGlow={{ x: bulbScreen.x, y: bulbScreen.y, radius: 70, intensity: 1.0, zoom: cam.zoom }}
            vignette={0.16}
          />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                { x: bulbScreen.x, y: bulbScreen.y, color: [1.0, 0.86, 0.5], intensity: 1.42, radius: 560, anamorphic: 0.4 },
                { x: 700, y: 240, color: [0.22, 0.42, 0.95], intensity: 0.32, radius: 400 },
              ]}
              occluders={[makeOcc(202, 505, 88, cam), makeOcc(568, 560, 94, cam)]}
              volumetric={0.92}
              giBounce={0.55}
              grain={0.58}
              opacity={0.88}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 21: f1909 - f1959 — Close-up: Briefcase SLAMS shut (golden light extinguished!)
    // -----------------------------------------------------------------------
    if (f <= 1959) {
      const local = f - 1909;
      const slamT = easeInOut(clamp((local - 18) / 8, 0, 1));
      const briefOpen = 1 - slamT;
      const isClosed = local >= 25;
      const cam: CameraState = {
        cx: 412,
        cy: 662,
        zoom: 1.88,
        shake: local >= 24 && local <= 32 ? 9 : 0,
      };
      const handY = lerp(552, 650, slamT);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={30}
              radioPlaying={false}
              showLightbulb
              bulbLit
              showCounterPyramids
              frame={f}
              onCounter={
                <>
                  <Briefcase
                    x={412}
                    y={744}
                    open={briefOpen}
                    pinchedBill={isClosed}
                    frame={f}
                  />
                  <DustPuff x={412} y={735} progress={clamp((local - 24) / 14, 0, 1)} scale={1.15} />
                  <line
                    x1={760}
                    y1={420}
                    x2={425}
                    y2={handY}
                    stroke="#241C24"
                    strokeWidth={11.5}
                    strokeLinecap="round"
                  />
                  <circle cx={425} cy={handY} r={12.5} fill="#241C24" />
                </>
              }
            />
          </Camera>
          <LightingOverlay
            night={0.48}
            bulbGlow={{ x: 260, y: 260, radius: 85, intensity: 0.9, zoom: cam.zoom }}
            vignette={0.16}
          />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                { x: 200, y: 120, color: [1.0, 0.88, 0.56], intensity: 1.15, radius: 640 },
                // Golden treasure glow cuts out sharply the moment the briefcase slams shut!
                ...(briefOpen > 0.05
                  ? [{ x: 360, y: 600, color: [1.0, 0.78, 0.25] as [number, number, number], intensity: 0.85 * briefOpen, radius: 340, anamorphic: 0.35 * briefOpen }]
                  : []),
              ]}
              volumetric={0.75}
              giBounce={0.5}
              grain={0.55}
              opacity={0.85}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 22: f1960 - f2045 — Oscar alone under swaying RTX tungsten bulb (cinematic pull-out)
    // -----------------------------------------------------------------------
    if (f <= 2045) {
      const local = f - 1960;
      const pullT = easeInOut(clamp(local / 82, 0, 1));
      const cam: CameraState = {
        cx: lerp(200, 172, pullT),
        cy: lerp(552, 488, pullT),
        zoom: lerp(1.48, 0.84, pullT),
      };
      const bulbSway = Math.sin(f * 0.05) * 3.5;
      const bulbWorldX = 186 - Math.sin((bulbSway * Math.PI) / 180) * 252;
      const bulbScreen = worldToScreen(bulbWorldX, 252, cam);

      return (
        <>
          <Camera state={cam}>
            <MarketStall
              variant="oscar"
              calendarDay={30}
              radioPlaying={false}
              showLightbulb
              bulbLit
              bulbSway={bulbSway}
              showCounterPyramids
              frame={f}
              behindCounter={
                <Oscar
                  pose={{
                    x: 202,
                    y: 662 + pullT * 28,
                    bodyLean: pullT * 12,
                    headTilt: pullT * 15,
                    squash: pullT * 0.07,
                    face: { eyes: 'sad', brows: 'sad', mouth: 'sadArc' },
                    leftArm: { elbow: [-102, 26], hand: [-86, 94] },
                    rightArm: { elbow: [102, 26], hand: [86, 94] },
                    frame: f,
                  }}
                />
              }
            />
          </Camera>
          <LightingOverlay
            night={0.84}
            bulbGlow={{ x: bulbScreen.x, y: bulbScreen.y, radius: 68, intensity: 1.0, zoom: cam.zoom }}
            vignette={0.2}
          />
          {rtxEnabled && (
            <RtxShaderLayer
              lights={[
                // Dramatic lonely spotlight cone streaming around Oscar's slumped silhouette!
                { x: bulbScreen.x, y: bulbScreen.y, color: [1.0, 0.85, 0.48], intensity: 1.55, radius: 540, anamorphic: 0.45 },
                { x: 640, y: 180, color: [0.18, 0.36, 0.92], intensity: 0.32, radius: 420 },
              ]}
              occluders={[makeOcc(202, 520 + pullT * 20, 88, cam)]}
              volumetric={1.0}
              giBounce={0.5}
              grain={0.62}
              opacity={0.92}
            />
          )}
        </>
      );
    }

    // -----------------------------------------------------------------------
    // SHOT 23: f2046 - f2152 — Flash scanline transition -> CINEMATIC SEPIA RTX FLASHBACK!
    // -----------------------------------------------------------------------
    const local = f - 2046;
    const flashOp = local < 6 ? local / 6 : local < 16 ? 1 - (local - 6) / 10 : 0;
    const cam: CameraState = {
      cx: interpolateRange(local, 10, 106, 355, 365, 'easeInOut'),
      cy: interpolateRange(local, 10, 106, 610, 595, 'easeInOut'),
      zoom: interpolateRange(local, 10, 106, 1.16, 1.26, 'easeInOut'),
    };
    const isShout = local >= 54;
    const starPulse = local >= 68 && local <= 96 ? Math.sin(((local - 68) / 28) * Math.PI) : 0;
    const starScreen = worldToScreen(392, 562, cam);

    return (
      <>
        <Camera
          state={cam}
          filter="sepia(0.95) saturate(1.9) hue-rotate(-14deg) brightness(0.97) contrast(1.05)"
        >
          <MarketStall
            variant="oscar"
            calendarDay={0}
            radioPlaying
            showCounterPyramids={false}
            frame={f}
            behindCounter={
              <Oscar
                pose={{
                  x: 202,
                  y: 662,
                  bodyBob: isShout ? Math.abs(Math.sin(f * 0.42)) * -10 : breathe(f, 0.14, 2),
                  squash: isShout ? Math.sin(f * 0.42) * 0.08 : 0,
                  headTurn: 0.35,
                  headTilt: isShout ? Math.sin(f * 0.35) * 6 : 0,
                  face: isShout
                    ? {
                        eyes: local < 92 ? 'closedLine' : 'happyArc',
                        mouth: local < 92 ? 'shoutO' : 'bigSmile',
                      }
                    : local < 42
                      ? { eyes: 'normal', mouth: 'openO' }
                      : { eyes: 'normal', mouth: 'flat' },
                  leftArm: isShout
                    ? { elbow: [-116, -24], hand: [-144, -68], handShape: 'open', handRotate: -15 }
                    : { elbow: [-112, -16], hand: [-136, -54], handShape: 'open' },
                  rightArm: isShout
                    ? { elbow: [118, -28], hand: [152, -74], handShape: 'open', handRotate: -25 }
                    : { elbow: [112, 18], hand: [86, 88] },
                  frame: f,
                }}
              />
            }
            onCounter={
              <>
                <Briefcase x={410} y={744} open={0} frame={f} />
                {starPulse > 0.05 && (
                  <Starburst x={392} y={562} size={160 * starPulse} rotate={18} opacity={starPulse} />
                )}
              </>
            }
            inFrontOfCounter={
              <TopHatMan
                pose={{
                  x: 568,
                  y: 738,
                  bodyBob: isShout ? Math.abs(Math.sin(f * 0.38)) * -8 : breathe(f, 0.12, 2),
                  squash: isShout ? Math.sin(f * 0.38) * 0.06 : 0,
                  headTurn: -0.35,
                  face:
                    local < 32
                      ? { eyes: 'skeptical', mouth: 'openO' }
                      : { eyes: local >= 72 ? 'happyArc' : 'closedLine', mouth: 'bigSmile' },
                  leftArm: { elbow: [-122, -22], hand: [-150, -68], handShape: 'open', handRotate: 15 },
                  rightArm: { elbow: [118, -16], hand: [118, -68], handShape: 'grab' },
                  frame: f,
                }}
                rightHandProp={
                  <WaxEnvelope
                    x={-6}
                    y={6}
                    scale={0.95}
                    rotate={-8}
                    gleam={local >= 36 && local <= 62 ? 0.65 : 0}
                  />
                }
              />
            }
          />
        </Camera>
        <LightingOverlay sepia={0.95} flash={flashOp} vignette={0.2} sunbeams={0} />
        {rtxEnabled && (
          <RtxShaderLayer
            lights={[
              { x: 240, y: 180, color: [1.0, 0.78, 0.38], intensity: 0.62, radius: 740 },
              ...(starPulse > 0.04
                ? [{ x: starScreen.x, y: starScreen.y, color: [1.0, 0.9, 0.45] as [number, number, number], intensity: 1.65 * starPulse, radius: 360, anamorphic: 1.0 * starPulse }]
                : []),
            ]}
            occluders={[makeOcc(202, 500, 88, cam), makeOcc(568, 560, 94, cam)]}
            volumetric={0.85}
            giBounce={0.55}
            grain={0.75}
            opacity={0.88}
          />
        )}
      </>
    );
  };

  // Compute unified reactive SceneLightState per frame (drives character rim-lights, swaying wall shadows & auto DoF!)
  const isCalendarShot =
    (f >= 861 && f <= 880) ||
    (f >= 969 && f <= 986) ||
    (f >= 1060 && f <= 1086) ||
    (f >= 1447 && f <= 1467);
  const isNightTungsten = f >= 1534 && f <= 2045;
  const isNightDark = (f >= 1447 && f <= 1533);
  const isSepia = f >= 2046;
  const liveBulbSway = Math.sin(f * 0.06) * 4.5;
  const liveBulbX = 186 - Math.sin((liveBulbSway * Math.PI) / 180) * 252;
  const isCloseUpShot =
    (f >= 186 && f <= 415) ||
    (f >= 480 && f <= 585) ||
    (f >= 690 && f <= 775) ||
    (f >= 987 && f <= 1059) ||
    (f >= 1170 && f <= 1265) ||
    (f >= 1650 && f <= 1930);

  const activeSceneLight: Partial<SceneLightState> = isSepia
    ? LIGHTING_THEMES.sepiaMemory.sceneLight
    : isNightTungsten
      ? {
          ...LIGHTING_THEMES.midnightTungsten.sceneLight,
          keyX: liveBulbX,
          keyY: 252,
          wallShadowOpacity: 0.46,
          sssIntensity: 0.65,
          bounceColor: '#FFD670',
          bounceIntensity: 0.34,
        }
      : isNightDark
        ? { ...LIGHTING_THEMES.midnightDark.sceneLight, dofStrength: 0 }
        : {
            ...LIGHTING_THEMES.daylightMarket.sceneLight,
            dofStrength: isCalendarShot ? 0 : 1.0,
            bounceColor: '#FFBA5C',
            bounceIntensity: 0.16,
          };

  return (
    <SceneLightProvider value={activeSceneLight}>
      <div
        style={{
          position: 'relative',
          width: VIEW_W,
          height: VIEW_H,
          overflow: 'hidden',
          backgroundColor: '#121016',
          filter: 'contrast(1.06) saturate(1.1)',
        }}
      >
        <Audio src={staticFile('videos/millon-sin-hablar/audio.m4a')} />
        {renderScene()}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={
              isNightTungsten
                ? [
                    { x: liveBulbX + 40, y: 252, color: [1.0, 0.85, 0.45], intensity: 1.45, radius: 560 },
                    { x: 420, y: 690, color: [1.0, 0.78, 0.28], intensity: 0.75, radius: 340 },
                  ]
                : [{ x: 140, y: 140, color: [1.0, 0.94, 0.78], intensity: 0.55, radius: 760 }]
            }
            wetFloorY={1076}
            wetness={isNightTungsten ? 0.24 : 0.08}
            painterlyShadows={isNightTungsten ? 0.34 : 0.2}
            lensDirt={isNightTungsten ? 0.14 : 0.05}
            grade={isNightTungsten ? 'kodak2383' : isSepia ? 'kodak2383' : 'ghibliPastel'}
          />
        )}
        <CinemaFXLayer
          camZoom={isCloseUpShot ? 1.65 : 1.0}
          particles={isNightTungsten ? 'pollen' : 'none'}
          particleColor="#FFE8A6"
          particleCount={7}
          foregroundBokeh={!isCalendarShot}
          halation={isNightTungsten ? 0.14 : 0.08}
          chromaticEdge={0.08}
        />
        {showWatermark && (
          <Watermark text={watermarkText} keyframes={WATERMARK_KEYFRAMES} />
        )}
        {showSubtitles && <Subtitles cues={SUBTITLES} />}
      </div>
    </SceneLightProvider>
  );
};
