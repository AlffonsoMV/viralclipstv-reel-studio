import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import {
  CinemaFXLayer,
  CinemaPostShaderLayer,
  LIGHTING_THEMES,
  PALETTE,
  RtxLight,
  RtxShaderLayer,
  SceneCut,
  Subtitles,
  VIEW_H,
  VIEW_W,
  Watermark,
  clamp,
  easeOut,
  easeOutBack,
  lerp,
} from '../../engine';
import { WarplaneBlueprintBackdrop } from '../../assets';
import { AVION_BEATS, AVION_DURATION, AVION_SUBTITLES } from './subtitles';

export interface LaParadojaDelAvionProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const INK = PALETTE.ink;
const B = AVION_BEATS;

/**
 * "EL ERROR MATEMÁTICO QUE SALVÓ MILES DE VIDAS" — v2 Pure Kinetic Blueprint Edition (@unminutodeporques style)
 * ZERO static standing characters — 5 kinetic visual scenes:
 *   Scene 1 (hook): WWII Bomber Squadron flying through flak clouds + red "ERROR MORTAL" stamp!
 *   Scene 2 (data): Macro WWII Bomber Blueprint with rapid-fire red bullet holes popping across wings & tail!
 *   Scene 3 (twist): Split-Screen "VOLVIERON (Alas)" vs "CAYERON (Motor)" with smoking plane plunging!
 *   Scene 4 (result): Emerald-Green Armor Shields locking onto untouched Engines & Cockpit!
 *   Scene 5 (kicker): Giant Glowing Iceberg Metaphor ("DATOS QUE VES" vs "DATOS QUE NO VES")!
 */
export const LaParadojaDelAvion: React.FC<LaParadojaDelAvionProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const isSolved = frame >= B.result.startFrame;
  const rtxLights: RtxLight[] = [
    { x: 360, y: 480, color: isSolved ? [0.34, 1.0, 0.64] : [1.0, 0.42, 0.34], intensity: 0.88, radius: 740 },
  ];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#091830' }}>
      <Audio src={staticFile('videos/la-paradoja-del-avion/audio.m4a')} volume={0.95} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <rect width={VIEW_W} height={VIEW_H} fill="#091830" />

        {/* SCENE 1 (HOOK): Flying WWII Bomber + "ERROR MORTAL" Stamp */}
        <SceneCut frame={frame} from={0} to={B.data.startFrame} transition="zoomOut">
          {(lf, dur, p) => (
            <g>
              <WarplaneBlueprintBackdrop frame={frame} bulletProgress={0.5} showArmorFix={false} />
              <g transform={`translate(360, 740) rotate(-6) scale(${easeOutBack(clamp((lf - 24) / 14, 0, 1))})`}>
                <rect x={-230} y={-52} width={460} height={104} rx={18} fill="#B81822" stroke="#FFE458" strokeWidth={7} />
                <text x={0} y={14} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={40}>
                  ⚠ ERROR MORTAL
                </text>
              </g>
            </g>
          )}
        </SceneCut>

        {/* SCENE 2 (DATA): Macro Zoom on Blueprint with Bullet Holes Popping Rapidly */}
        <SceneCut frame={frame} from={B.data.startFrame} to={B.twist.startFrame} transition="zoomIn">
          {(lf, dur, p) => (
            <g transform="translate(360, 520) scale(1.18) translate(-360, -480)">
              <WarplaneBlueprintBackdrop frame={frame} bulletProgress={p} showArmorFix={false} />
            </g>
          )}
        </SceneCut>

        {/* SCENE 3 (TWIST): Split-Screen Survivors vs Fallen Planes Hit in Engine! */}
        <SceneCut frame={frame} from={B.twist.startFrame} to={B.result.startFrame} transition="slideUp">
          {(lf, dur, p) => {
            const dropY = lerp(420, 780, easeOut(p));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="#0A162C" />
                <line x1={360} y1={140} x2={360} y2={940} stroke="#4C8CE0" strokeWidth={4} strokeDasharray="12 10" />

                {/* Left: Returned safely */}
                <text x={180} y={220} textAnchor="middle" fill="#52F29A" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={26}>
                  ✓ VOLVIERON
                </text>
                <text x={180} y={258} textAnchor="middle" fill="#9AC6F8" fontFamily="monospace" fontWeight="bold" fontSize={20}>
                  (Balas en alas)
                </text>
                <g transform={`translate(180, ${520 + Math.sin(lf * 0.14) * 14}) scale(0.55)`}>
                  <polygon points="0,-160 28,-40 210,10 210,45 28,25 22,150 75,180 75,205 -75,205 -75,180 -22,150 -28,25 -210,45 -210,10 -28,-40" fill="#2A62A8" stroke="#DCEFFF" strokeWidth={8} />
                  <circle cx={-120} cy={18} r={12} fill="#FF4238" />
                  <circle cx={135} cy={22} r={12} fill="#FF4238" />
                </g>

                {/* Right: Shot in engine -> Never came back! */}
                <text x={540} y={220} textAnchor="middle" fill="#FF5A4E" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={26}>
                  ✗ NO VOLVIERON
                </text>
                <text x={540} y={258} textAnchor="middle" fill="#FFB2A8" fontFamily="monospace" fontWeight="bold" fontSize={20}>
                  (Impacto en motor)
                </text>
                <g transform={`translate(540, ${dropY}) rotate(${145 + p * 25}) scale(0.55)`}>
                  <polygon points="0,-160 28,-40 210,10 210,45 28,25 22,150 75,180 75,205 -75,205 -75,180 -22,150 -28,25 -210,45 -210,10 -28,-40" fill="#463242" stroke="#FF6B5A" strokeWidth={8} />
                  <circle cx={0} cy={-70} r={24} fill="#FF6B24" />
                  <circle cx={0} cy={-70} r={12} fill="#FFE866" />
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* SCENE 4 (RESULT): Armor Shields Lock onto Untouched Engines & Cockpit */}
        <SceneCut frame={frame} from={B.result.startFrame} to={B.kicker.startFrame} transition="flash">
          {() => (
            <g transform="translate(360, 520) scale(1.16) translate(-360, -480)">
              <WarplaneBlueprintBackdrop frame={frame} bulletProgress={1} showArmorFix />
            </g>
          )}
        </SceneCut>

        {/* SCENE 5 (KICKER): Giant Glowing Iceberg Metaphor ("DATOS QUE NO VES") */}
        <SceneCut frame={frame} from={B.kicker.startFrame} to={AVION_DURATION + 10} transition="zoomIn">
          {(lf) => (
            <g>
              <rect width={VIEW_W} height={460} fill="#14325C" />
              <rect y={460} width={VIEW_W} height={820} fill="#081832" />
              <line x1={0} y1={460} x2={VIEW_W} y2={460} stroke="#72D8FF" strokeWidth={6} />
              {/* Visible Iceberg Tip */}
              <polygon points="360,260 470,460 250,460" fill="#DDF4FF" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
              {/* Massive Hidden Underwater Iceberg */}
              <polygon points="250,460 470,460 565,670 435,880 265,860 165,640" fill="#2A74B8" fillOpacity={0.85} stroke="#72D8FF" strokeWidth={6} strokeLinejoin="round" />
              <text x={360} y={415} textAnchor="middle" fill="#102442" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={24}>
                LO QUE VES
              </text>
              <text x={360} y={665} textAnchor="middle" fill="#FFE27A" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={36}>
                LOS DATOS QUE
              </text>
              <text x={360} y={715} textAnchor="middle" fill="#FFE27A" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={40}>
                NO VES
              </text>
            </g>
          )}
        </SceneCut>
      </svg>

      {rtxEnabled && (
        <RtxShaderLayer lights={rtxLights} occluders={[]} volumetric={baseTheme.rtxVolumetric * 0.68} giBounce={baseTheme.rtxGiBounce * 0.58} grain={0.45} shadowDepth={0.2} opacity={0.58} />
      )}
      {rtxEnabled && (
        <CinemaPostShaderLayer lights={rtxLights} wetFloorY={1180} wetness={0.08} painterlyShadows={0.22} lensDirt={0.1} grade="kodak2383" />
      )}
      <CinemaFXLayer camZoom={1.04} particles="pollen" particleColor="#8CC8FF" particleCount={8} foregroundBokeh halation={0.12} chromaticEdge={0.06} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
      {showSubtitles && <Subtitles cues={AVION_SUBTITLES} y={1088} fontSize={44} />}
    </div>
  );
};
