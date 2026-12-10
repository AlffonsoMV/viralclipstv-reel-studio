import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import { Stickman } from '../../assets';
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
import { GUERRA_BEATS, GUERRA_DURATION, GUERRA_SUBTITLES } from './subtitles';

export interface LaGuerraDe38MinutosProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const INK = PALETTE.ink;
const B = GUERRA_BEATS;

/**
 * "LA GUERRA DE 38 MINUTOS" — v2 Kinetic Multi-Scene Edition (@unminutodeporques style)
 * 5 completely distinct geopolitical/historical action scenes synced to every spoken beat:
 *   Scene 1 (hook): Giant Ticking Military Stopwatch ("00:38:00") + Bullet Invoice Slam!
 *   Scene 2 (setup): 1896 Zanzibar Palace — Sultan snatching the crown & barricading the throne!
 *   Scene 3 (ultimatum): 5 British Warships gliding into formation around the island + Giant 09:00 AM Ultimatum Clock!
 *   Scene 4 (battle): 09:00 → 09:38 Live Bombardment! Cannon flashes, palace crumbling, and White Flag raising at 09:38!
 *   Scene 5 (kicker): Split Scoreboard ("UK: 1 herido") + Giant Invoice for the Bullets sent to Zanzibar!
 */
export const LaGuerraDe38Minutos: React.FC<LaGuerraDe38MinutosProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();

  const isBattle = frame >= B.battle.startFrame && frame < B.kicker.startFrame;
  const rtxLights: RtxLight[] = [
    {
      x: 360,
      y: 440,
      color: isBattle ? [1.0, 0.45, 0.25] : [0.55, 0.78, 1.0],
      intensity: 0.9,
      radius: 760,
    },
  ];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#0B101A' }}>
      <Audio src={staticFile('videos/la-guerra-de-38-minutos/audio.m4a')} volume={0.95} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <defs>
          <radialGradient id="gue-bg-navy" cx="50%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#1B2E4E" />
            <stop offset="100%" stopColor="#080E1A" />
          </radialGradient>
          <radialGradient id="gue-bg-fire" cx="50%" cy="45%" r="70%">
            <stop offset="0%" stopColor="#4A1A14" />
            <stop offset="100%" stopColor="#120808" />
          </radialGradient>
          <radialGradient id="gue-bg-palace" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#3B2B1B" />
            <stop offset="100%" stopColor="#120D08" />
          </radialGradient>
        </defs>

        {/* ================================================================
            SCENE 1 (hook): Giant 38:00 Military Stopwatch + Bullet Receipt
            ================================================================ */}
        <SceneCut frame={frame} from={0} to={B.setup.startFrame} transition="zoomIn">
          {(lf) => {
            const mins = Math.min(38, Math.floor(lerp(0, 38, easeOut(clamp((lf - 20) / 70, 0, 1)))));
            const angle = (mins / 60) * 360;
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#gue-bg-navy)" />
                <text x={360} y={162} textAnchor="middle" fill="#FFD54F" fontSize={32} fontWeight={900} fontFamily="system-ui">
                  LA GUERRA MÁS CORTA DE LA HISTORIA
                </text>

                {/* Giant Stopwatch */}
                <g transform="translate(360, 495)">
                  <rect x={-32} y={-255} width={64} height={42} rx={10} fill="#B8C4D8" stroke={INK} strokeWidth={7} />
                  <circle cx={0} cy={0} r={215} fill="#141C2B" stroke="#FFD54F" strokeWidth={14} />
                  <circle cx={0} cy={0} r={185} fill="#0C121E" stroke="#36486B" strokeWidth={4} />
                  {/* Sweeping Red 38-min wedge */}
                  <line
                    x1={0}
                    y1={0}
                    x2={Math.sin((angle * Math.PI) / 180) * 145}
                    y2={-Math.cos((angle * Math.PI) / 180) * 145}
                    stroke="#FF4B5C"
                    strokeWidth={12}
                    strokeLinecap="round"
                  />
                  <circle cx={0} cy={0} r={18} fill="#FFD54F" stroke={INK} strokeWidth={5} />
                  <text x={0} y={102} textAnchor="middle" fill="#FFFFFF" fontSize={74} fontWeight={900} fontFamily="monospace">
                    00:{String(mins).padStart(2, '0')}
                  </text>
                </g>

                <rect x={110} y={755} width={500} height={86} rx={24} fill="#2A1218" stroke="#FF4B5C" strokeWidth={5} />
                <text x={360} y={810} textAnchor="middle" fill="#FF7B89" fontSize={32} fontWeight={900} fontFamily="system-ui">
                  💥 Y EL PERDEDOR PAGÓ LAS BALAS
                </text>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 2 (setup): 1896 Zanzibar Palace — Sultan Seizes Throne!
            ================================================================ */}
        <SceneCut frame={frame} from={B.setup.startFrame} to={B.ultimatum.startFrame} transition="slideUp">
          {(lf) => {
            const crownDrop = easeOutBack(clamp((lf - 35) / 20, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#gue-bg-palace)" />
                <text x={360} y={165} textAnchor="middle" fill="#FFD54F" fontSize={34} fontWeight={900} fontFamily="monospace">
                  ZANZÍBAR — AGOSTO 1896
                </text>

                {/* Palace Archway Silhouette */}
                <path d="M 110 830 L 110 380 Q 360 190 610 380 L 610 830 Z" fill="#2A1E15" stroke="#D9A76A" strokeWidth={8} />
                <rect x={0} y={825} width={720} height={455} fill="#1B130E" stroke={INK} strokeWidth={6} />

                {/* Sultan Sitting/Standing Defiantly on Throne */}
                <Stickman
                  id="sultan-throne"
                  outfit="royalRobe"
                  hat="crown"
                  pose={{
                    x: 360,
                    y: 775,
                    scale: 0.78,
                    frame: lf,
                    face: { eyes: 'squint', brows: 'raised', mouth: 'smirk' },
                    leftArm: { elbow: [-68, -24], hand: [-96, -78], handShape: 'fist' },
                    rightArm: { elbow: [68, -24], hand: [96, -78], handShape: 'fist' },
                  }}
                />

                {/* Giant Golden Crown / Banner */}
                <g transform={`translate(360, 345) scale(${crownDrop})`}>
                  <rect x={-225} y={-54} width={450} height={108} rx={24} fill="#1A120D" stroke="#FFD54F" strokeWidth={6} />
                  <text x={0} y={-8} textAnchor="middle" fill="#FFD54F" fontSize={30} fontWeight={900} fontFamily="system-ui">
                    👑 TOMÓ EL TRONO SIN PERMISO
                  </text>
                  <text x={0} y={32} textAnchor="middle" fill="#FF7B89" fontSize={26} fontWeight={800} fontFamily="system-ui">
                    del Imperio Británico 🇬🇧
                  </text>
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 3 (ultimatum): 5 British Warships Surrounding Island + 09:00 AM!
            ================================================================ */}
        <SceneCut frame={frame} from={B.ultimatum.startFrame} to={B.battle.startFrame} transition="cut">
          {(lf) => {
            const slide = easeOut(clamp(lf / 55, 0, 1));
            const clockPop = easeOutBack(clamp((lf - 75) / 16, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#gue-bg-navy)" />
                {/* Ocean Horizon */}
                <rect x={0} y={530} width={720} height={750} fill="#10294D" />
                <line x1={0} y1={530} x2={720} y2={530} stroke="#66E0FF" strokeWidth={4} opacity={0.5} />

                {/* 5 British Warships Sliding Into Formation */}
                {[0, 1, 2, 3, 4].map((i) => {
                  const targetX = 110 + i * 125;
                  const shipX = lerp(targetX + 360, targetX, slide);
                  const shipY = 545 + (i % 2) * 58 + Math.sin(lf * 0.14 + i) * 5;
                  return (
                    <g key={i} transform={`translate(${shipX}, ${shipY})`}>
                      <polygon points="-52,0 52,0 38,24 -42,24" fill="#4E5B70" stroke={INK} strokeWidth={4.5} />
                      <rect x={-24} y={-24} width={44} height={24} fill="#6E7C94" stroke={INK} strokeWidth={4} />
                      <rect x={-8} y={-44} width={14} height={22} fill="#2A303D" stroke={INK} strokeWidth={3.5} />
                    </g>
                  );
                })}

                <text x={360} y={168} textAnchor="middle" fill="#8CC8FF" fontSize={34} fontWeight={900} fontFamily="system-ui">
                  🚢 5 ACORAZADOS BRITÁNICOS
                </text>

                {/* Giant 09:00 AM Ultimatum Card */}
                <g transform={`translate(360, 330) scale(${clockPop})`} opacity={clockPop}>
                  <rect x={-260} y={-95} width={520} height={190} rx={28} fill="#2A0F16" stroke="#FF4B5C" strokeWidth={7} />
                  <text x={0} y={-32} textAnchor="middle" fill="#FFA8B2" fontSize={28} fontWeight={900} fontFamily="system-ui">
                    ULTIMÁTUM DE LONDRES:
                  </text>
                  <text x={0} y={48} textAnchor="middle" fill="#FFD54F" fontSize={68} fontWeight={900} fontFamily="monospace">
                    09:00 AM ⏰
                  </text>
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 4 (battle): 09:00 → 09:38 Bombardment & White Flag!
            ================================================================ */}
        <SceneCut frame={frame} from={B.battle.startFrame} to={B.kicker.startFrame} transition="flash">
          {(lf) => {
            const min = Math.min(38, Math.floor(lerp(0, 38, clamp(lf / 155, 0, 1))));
            const isSurrender = min >= 38;
            const shake = !isSurrender && lf % 18 < 6 ? Math.sin(lf * 4.2) * 11 : 0;
            return (
              <g transform={`translate(${shake}, 0)`}>
                <rect width={VIEW_W} height={VIEW_H} fill={isSurrender ? 'url(#gue-bg-navy)' : 'url(#gue-bg-fire)'} />

                {/* Live Battle Clock */}
                <rect x={165} y={135} width={390} height={92} rx={26} fill="#140C10" stroke={isSurrender ? '#3CE398' : '#FF4B5C'} strokeWidth={6} />
                <text x={360} y={198} textAnchor="middle" fill={isSurrender ? '#3CE398' : '#FFD54F'} fontSize={58} fontWeight={900} fontFamily="monospace">
                  09:{String(min).padStart(2, '0')} AM
                </text>

                {/* Palace Crumbling */}
                <g transform="translate(360, 620)">
                  <rect x={-195} y={-110 + (min / 38) * 55} width={390} height={190 - (min / 38) * 55} rx={14} fill="#5C4430" stroke={INK} strokeWidth={8} />
                  {!isSurrender ? (
                    /* Cannon Fireballs & Smoke */
                    [0, 1, 2].map((i) => {
                      const p = ((lf + i * 14) % 36) / 36;
                      return (
                        <g key={i}>
                          <circle
                            cx={-110 + i * 110}
                            cy={-80 - p * 95}
                            r={28 + p * 44}
                            fill={p < 0.35 ? '#FFD54F' : '#FF5722'}
                            opacity={1 - p}
                          />
                        </g>
                      );
                    })
                  ) : (
                    /* White Surrender Flag Waving! */
                    <g transform="translate(0, -140)">
                      <line x1={0} y1={95} x2={0} y2={-95} stroke="#DDD" strokeWidth={10} strokeLinecap="round" />
                      <path
                        d={`M 0 -90 Q 65 ${-105 + Math.sin(lf * 0.4) * 14} 135 -85 L 135 -15 Q 65 ${-35 + Math.sin(lf * 0.4) * 14} 0 -20 Z`}
                        fill="#FFFFFF"
                        stroke={INK}
                        strokeWidth={6}
                      />
                    </g>
                  )}
                </g>

                {isSurrender && (
                  <rect x={120} y={760} width={480} height={82} rx={24} fill="#142C22" stroke="#3CE398" strokeWidth={5} />
                )}
                {isSurrender && (
                  <text x={360} y={812} textAnchor="middle" fill="#3CE398" fontSize={36} fontWeight={900} fontFamily="system-ui">
                    🏳️ RENDICIÓN EN 38 MINUTOS
                  </text>
                )}
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 5 (kicker): "1 Herido" + Giant Invoice for the Bullets!
            ================================================================ */}
        <SceneCut frame={frame} from={B.kicker.startFrame} to={GUERRA_DURATION + 1} transition="zoomOut">
          {(lf) => {
            const billPop = easeOutBack(clamp((lf - 52) / 18, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#gue-bg-navy)" />
                {/* Scoreboard */}
                <rect x={95} y={145} width={530} height={110} rx={26} fill="#162238" stroke="#8CC8FF" strokeWidth={6} />
                <text x={360} y={192} textAnchor="middle" fill="#8CC8FF" fontSize={28} fontWeight={900} fontFamily="system-ui">
                  BAJAS DEL REINO UNIDO 🇬🇧
                </text>
                <text x={360} y={238} textAnchor="middle" fill="#FFFFFF" fontSize={40} fontWeight={900} fontFamily="system-ui">
                  SOLO 1 HERIDO
                </text>

                {/* Giant Ammo Invoice */}
                <g transform={`translate(360, 515) rotate(-3) scale(${billPop})`} opacity={billPop}>
                  <rect x={-260} y={-185} width={520} height={370} rx={26} fill="#FFFDF4" stroke={INK} strokeWidth={9} />
                  <text x={0} y={-110} textAnchor="middle" fill="#D92638" fontSize={36} fontWeight={900} fontFamily="monospace">
                    FACTURA OFICIAL 🇬🇧
                  </text>
                  <line x1={-205} y1={-80} x2={205} y2={-80} stroke="#CCC" strokeWidth={5} />
                  <text x={0} y={-12} textAnchor="middle" fill={INK} fontSize={34} fontWeight={900} fontFamily="system-ui">
                    CONCEPTO:
                  </text>
                  <text x={0} y={48} textAnchor="middle" fill="#D92638" fontSize={44} fontWeight={900} fontFamily="system-ui">
                    LA MUNICIÓN USADA 💥
                  </text>
                  <text x={0} y={118} textAnchor="middle" fill="#444" fontSize={28} fontWeight={800} fontFamily="system-ui">
                    PAGADO POR: ZANZÍBAR 💀
                  </text>
                </g>

                <text x={360} y={815} textAnchor="middle" fill="#FFD54F" fontSize={34} fontWeight={900} fontFamily="system-ui">
                  ¿CONOCÍAS ESTA HISTORIA? 👇
                </text>
              </g>
            );
          }}
        </SceneCut>
      </svg>

      {rtxEnabled && (
        <RtxShaderLayer
          lights={rtxLights}
          occluders={[]}
          volumetric={baseTheme.rtxVolumetric * 0.72}
          giBounce={baseTheme.rtxGiBounce * 0.62}
          grain={baseTheme.rtxGrain * 0.5}
          shadowDepth={0.22}
          opacity={0.62}
        />
      )}
      {rtxEnabled && (
        <CinemaPostShaderLayer
          lights={rtxLights}
          wetFloorY={1180}
          wetness={0.08}
          painterlyShadows={0.22}
          lensDirt={0.14}
          grade="kodak2383"
        />
      )}
      <CinemaFXLayer camZoom={1.06} particles="fireflies" particleColor="#FF7B54" particleCount={10} foregroundBokeh halation={0.16} chromaticEdge={0.08} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
      {showSubtitles && <Subtitles cues={GUERRA_SUBTITLES} y={1088} fontSize={44} />}
    </div>
  );
};
