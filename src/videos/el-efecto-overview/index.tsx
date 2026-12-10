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
  easeInOut,
  easeOut,
  easeOutBack,
  lerp,
} from '../../engine';
import { OVERVIEW_BEATS, OVERVIEW_DURATION, OVERVIEW_SUBTITLES } from './subtitles';

export interface ElEfectoOverviewProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const INK = PALETTE.ink;
const B = OVERVIEW_BEATS;

/**
 * "EL EFECTO PERSPECTIVA (THE OVERVIEW EFFECT)" — v2 Pure Cosmic Visuals Edition (@unminutodeporques style)
 * ZERO static standing stickman — 5 breathtaking cosmic scenes synced to every spoken beat:
 *   Scene 1 (hook): Glowing Human Brain silhouette lighting up inside an Astronaut Visor reflecting Earth!
 *   Scene 2 (phenomenon): Macro Globe where red country border lines literally DISSOLVE into pure blue ocean!
 *   Scene 3 (fragile): Macro Cross-Section comparing a crisp Red Apple Skin vs Earth's razor-thin blue Atmosphere!
 *   Scene 4 (impact): Dramatic Zoom-Out into the Pitch-Black Void until Earth becomes a tiny Pale Blue Dot!
 *   Scene 5 (kicker): Serene Glowing Pale Blue Dot with "GUARDA ESTE VÍDEO" reflection frame!
 */
export const ElEfectoOverview: React.FC<ElEfectoOverviewProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const rtxLights: RtxLight[] = [{ x: 360, y: 480, color: [0.38, 0.86, 1.0], intensity: 0.96, radius: 780 }];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#040712' }}>
      <Audio src={staticFile('videos/el-efecto-overview/audio.m4a')} volume={0.95} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <defs>
          <radialGradient id="ov-earth" cx="38%" cy="34%" r="68%">
            <stop offset="0%" stopColor="#72E6FF" />
            <stop offset="45%" stopColor="#2684E8" />
            <stop offset="100%" stopColor="#092056" />
          </radialGradient>
          <radialGradient id="ov-halo" cx="50%" cy="50%" r="50%">
            <stop offset="72%" stopColor="#58ECFF" stopOpacity="0" />
            <stop offset="88%" stopColor="#58ECFF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#58ECFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width={VIEW_W} height={VIEW_H} fill="#040712" />
        {[
          [90, 170], [230, 120], [540, 150], [640, 290], [110, 420],
          [620, 540], [130, 740], [590, 800], [310, 240], [490, 320],
        ].map(([sx, sy], i) => (
          <circle key={i} cx={sx} cy={sy} r={2 + (i % 3) * 0.7} fill="#FFFFFF" opacity={0.3 + 0.65 * Math.sin(frame * 0.08 + i * 1.6)} />
        ))}

        {/* SCENE 1 (HOOK): Macro Astronaut Helmet Visor Reflecting Glowing Earth! */}
        <SceneCut frame={frame} from={0} to={B.phenomenon.startFrame} transition="zoomOut">
          {(lf) => (
            <g transform={`translate(360, 520) translate(0, ${Math.sin(lf * 0.07) * 10})`}>
              <circle cx={0} cy={0} r={245} fill="#EAEFF8" stroke={INK} strokeWidth={10} />
              <ellipse cx={0} cy={8} rx={198} ry={162} fill="#0B162C" stroke={INK} strokeWidth={8} />
              {/* Earth reflected inside visor */}
              <circle cx={0} cy={18} r={108} fill="url(#ov-earth)" stroke="#88F2FF" strokeWidth={4} />
              <path d="M -85 0 Q 0 -30 85 10" fill="none" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.55} />
              <path d="M -135 -85 Q -35 -135 95 -98" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.45} />
            </g>
          )}
        </SceneCut>

        {/* SCENE 2 (PHENOMENON): Earth Globe with Dissolving Red Borders! */}
        <SceneCut frame={frame} from={B.phenomenon.startFrame} to={B.fragile.startFrame} transition="zoomIn">
          {(lf, dur, p) => {
            const borderOpacity = clamp(1 - p * 1.4, 0, 1);
            return (
              <g transform="translate(360, 515)">
                <circle cx={0} cy={0} r={265} fill="url(#ov-halo)" />
                <circle cx={0} cy={0} r={220} fill="url(#ov-earth)" stroke="#72ECFF" strokeWidth={6} />
                {/* Stylized continents */}
                <path d="M -110 -80 Q -40 -120 20 -55 Q 50 15 -25 85 Q -95 65 -110 -80 Z" fill="#32B872" opacity={0.82} />
                <path d="M 65 -95 Q 145 -60 155 45 Q 105 110 55 35 Z" fill="#32B872" opacity={0.82} />
                {/* Red Country Border Lines Dissolving Away! */}
                <g opacity={borderOpacity}>
                  <path d="M -95 -20 L 25 -10 M -40 -95 L -20 75 M 70 -45 L 150 5" stroke="#FF4842" strokeWidth={7} strokeDasharray="14 8" />
                  <text x={0} y={-245} textAnchor="middle" fill="#FF6B62" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={26}>
                    FRONTERAS DESAPARECIENDO...
                  </text>
                </g>
                {borderOpacity < 0.2 && (
                  <text x={0} y={-245} textAnchor="middle" fill="#88F4FF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={28}>
                    UN SOLO PLANETA 🌍
                  </text>
                )}
              </g>
            );
          }}
        </SceneCut>

        {/* SCENE 3 (FRAGILE): Macro Split Comparison — Apple Skin vs Atmosphere! */}
        <SceneCut frame={frame} from={B.fragile.startFrame} to={B.impact.startFrame} transition="slideUp">
          {(lf, dur, p) => (
            <g>
              {/* Top Half: Macro Red Apple Cross-Section */}
              <g transform={`translate(360, 345) scale(${easeOutBack(clamp(p * 3, 0, 1))})`}>
                <circle cx={0} cy={0} r={126} fill="#D82834" stroke={INK} strokeWidth={7} />
                <circle cx={0} cy={0} r={116} fill="#FFF4D4" />
                <path d="M 0 -126 Q 18 -166 44 -156" fill="none" stroke="#5A3620" strokeWidth={8} strokeLinecap="round" />
                <text x={0} y={8} textAnchor="middle" fill="#2A1E24" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={26}>
                  PIEL DE MANZANA
                </text>
              </g>

              <text x={360} y={515} textAnchor="middle" fill="#FFE27A" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={36}>
                =
              </text>

              {/* Bottom Half: Earth with Razor-Thin Blue Atmosphere Ring */}
              <g transform={`translate(360, 695) scale(${easeOutBack(clamp((p - 0.18) * 3, 0, 1))})`}>
                <circle cx={0} cy={0} r={134} fill="none" stroke="#66F2FF" strokeWidth={7} />
                <circle cx={0} cy={0} r={124} fill="url(#ov-earth)" />
                <text x={0} y={8} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={24}>
                  NUESTRA ATMÓSFERA
                </text>
              </g>
            </g>
          )}
        </SceneCut>

        {/* SCENE 4 (IMPACT): Dramatic Zoom-Out into Pitch-Black Void -> Pale Blue Dot! */}
        <SceneCut frame={frame} from={B.impact.startFrame} to={B.kicker.startFrame} transition="zoomOut">
          {(lf, dur, p) => {
            const earthR = lerp(195, 11, easeInOut(p));
            return (
              <g transform="translate(360, 520)">
                <circle cx={0} cy={0} r={earthR * 2.4} fill="url(#ov-halo)" />
                <circle cx={0} cy={0} r={earthR} fill="url(#ov-earth)" />
                {p > 0.65 && (
                  <g opacity={clamp((p - 0.65) / 0.25, 0, 1)}>
                    <circle cx={0} cy={0} r={46} fill="none" stroke="#FFE27A" strokeWidth={3.5} strokeDasharray="10 8" />
                    <text x={0} y={96} textAnchor="middle" fill="#FFE27A" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={28}>
                      TODO LO QUE CONOCEMOS
                    </text>
                  </g>
                )}
              </g>
            );
          }}
        </SceneCut>

        {/* SCENE 5 (KICKER): Serene Pale Blue Dot + Save Card */}
        <SceneCut frame={frame} from={B.kicker.startFrame} to={OVERVIEW_DURATION + 10} transition="cut">
          {(lf) => (
            <g transform="translate(360, 500)">
              <circle cx={0} cy={0} r={38 + Math.sin(lf * 0.14) * 5} fill="#58ECFF" opacity={0.28} />
              <circle cx={0} cy={0} r={12} fill="#8CF2FF" />
              <g transform="translate(0, 155)">
                <rect x={-230} y={-44} width={460} height={88} rx={20} fill="#0D1830" stroke="#66F2FF" strokeWidth={5} />
                <text x={0} y={10} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={28}>
                  🔖 GUARDA ESTE VÍDEO
                </text>
              </g>
            </g>
          )}
        </SceneCut>
      </svg>

      {rtxEnabled && (
        <RtxShaderLayer lights={rtxLights} occluders={[]} volumetric={baseTheme.rtxVolumetric * 0.72} giBounce={0.5} grain={0.45} shadowDepth={0.18} opacity={0.62} />
      )}
      {rtxEnabled && (
        <CinemaPostShaderLayer lights={rtxLights} wetFloorY={1180} wetness={0.06} painterlyShadows={0.2} lensDirt={0.12} grade="kodak2383" />
      )}
      <CinemaFXLayer camZoom={1.06} particles="fireflies" particleColor="#8CF2FF" particleCount={10} foregroundBokeh halation={0.16} chromaticEdge={0.07} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
      {showSubtitles && <Subtitles cues={OVERVIEW_SUBTITLES} y={1088} fontSize={44} />}
    </div>
  );
};
