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
  easeOut,
  evalCamera,
} from '../../engine';
import {
  SpaceCapsuleBackdrop,
  Stickman,
} from '../../assets';
import { OVERVIEW_BEATS, OVERVIEW_SUBTITLES } from './subtitles';

export interface ElEfectoOverviewProps {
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

const B = OVERVIEW_BEATS;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { frame: 0, cx: 360, cy: 520, zoom: 1.24 },
  { frame: 36, cx: 360, cy: 615, zoom: 1.02, ease: 'easeOut' },
  { frame: B.phenomenon.startFrame, cx: 360, cy: 575, zoom: 1.1 },
  { frame: B.fragile.startFrame, cx: 360, cy: 500, zoom: 1.22, ease: 'easeInOut' },
  { frame: B.impact.startFrame, cx: 360, cy: 645, zoom: 1.06, ease: 'easeOut' },
  { frame: B.kicker.endFrame, cx: 360, cy: 620, zoom: 0.98, ease: 'easeOut' },
];

/**
 * "EL EFECTO PERSPECTIVA (THE OVERVIEW EFFECT)" (@viralclipstv)
 * Profound, high-save science/psychology Reel floating in orbit above Earth.
 */
export const ElEfectoOverview: React.FC<ElEfectoOverviewProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCamera(frame, CAMERA_KEYFRAMES);

  const floatY = Math.sin(frame * 0.05) * 16;
  const floatRot = Math.sin(frame * 0.035) * 4;
  const isMoved = frame >= B.impact.startFrame;

  const sceneLight = {
    keyX: 360,
    keyY: 360,
    rimColor: '#7EE8FF',
    rimIntensity: 0.94,
    backRimColor: '#FFE8A4',
    backRimIntensity: 0.35,
    bounceColor: '#36C8FF',
    bounceIntensity: 0.34,
    wallShadowOpacity: 0.34,
    shadowTint: '#060A18',
  };

  const [earthSx, earthSy] = worldToScreen(360, 380, cam);
  const rtxLights: RtxLight[] = [
    { x: earthSx, y: earthSy, color: [0.36, 0.86, 1.0], intensity: 1.04, radius: 800 * cam.zoom },
  ];
  const [aSx, aSy] = worldToScreen(360, 765 + floatY, cam);
  const rtxOccluders: RtxOccluder[] = [{ x: aSx, y: aSy, r: 66 * cam.zoom }];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <SceneLightProvider value={sceneLight}>
      <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#060914' }}>
        <Audio src={staticFile('videos/el-efecto-overview/audio.m4a')} volume={0.95} />

        <Camera state={cam}>
          <SpaceCapsuleBackdrop frame={frame} alarmActive={false} />

          {/* Floating Badge explaining The Overview Effect */}
          <g transform="translate(360, 148)" opacity={clamp((frame - 12) / 16, 0, 1)}>
            <rect x={-215} y={-32} width={430} height={64} rx={16} fill="#0A1428" fillOpacity={0.9} stroke="#66E8FF" strokeWidth={4} />
            <text x={0} y={8} textAnchor="middle" fill="#8CF2FF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={23}>
              🌍 EL EFECTO PERSPECTIVA
            </text>
          </g>

          {/* Lone Astronaut floating peacefully in awe of Earth */}
          <Stickman
            id="overview-astro"
            outfit="astronaut"
            hat="astronautVisor"
            pose={{
              x: 360,
              y: 780 + floatY,
              scale: 0.86,
              frame,
              showLegs: true,
              bodyLean: floatRot,
              headTilt: -8 + Math.sin(frame * 0.04) * 3,
              leftArm: { elbow: [-102, -32], hand: [-136, -86], handShape: 'open' },
              rightArm: { elbow: [102, -32], hand: [136, -86], handShape: 'open' },
              face: {
                eyes: isMoved ? 'happyArc' : 'wide',
                brows: 'raised',
                mouth: isMoved ? 'smile' : 'smallO',
                blush: isMoved ? 0.34 : 0.12,
                lookY: -6,
              },
            }}
          />

          <LightingOverlay night={0.28} bulbGlow={{ x: 360, y: 360, radius: 580, intensity: 0.68 }} />
        </Camera>

        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={rtxOccluders}
            volumetric={baseTheme.rtxVolumetric * 0.82}
            giBounce={baseTheme.rtxGiBounce * 0.72}
            grain={baseTheme.rtxGrain * 0.5}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={0.7}
          />
        )}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, 960, cam)[1]}
            wetness={0.14}
            painterlyShadows={0.26}
            lensDirt={0.14}
            grade="kodak2383"
          />
        )}
        <CinemaFXLayer
          camZoom={cam.zoom}
          particles="fireflies"
          particleColor="#8CF2FF"
          particleCount={10}
          foregroundBokeh
          halation={0.16}
          chromaticEdge={0.08}
        />
        {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
        {showSubtitles && <Subtitles cues={OVERVIEW_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
