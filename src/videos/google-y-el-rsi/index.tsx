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
import { RSI_BEATS, RSI_DURATION, RSI_SUBTITLES } from './subtitles';

export interface GoogleYElRsiProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const INK = PALETTE.ink;
const B = RSI_BEATS;
const G_COLS = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];

/**
 * "¿GOOGLE YA CONSIGUIÓ LA RSI?" — v2 Pure Kinetic Motion-Graphics Edition (@unminutodeporques style)
 * ZERO static stickman — 5 completely distinct animated tech scenes synced to every spoken beat:
 *   Scene 1 (hook): Glowing Code Terminal writing itself + Google-spectrum spark igniting!
 *   Scene 2 (whatIsRsi): Kinetic Rotating RSI Loop Diagram (v1 -> escribe código -> v2 -> v3 -> ∞)!
 *   Scene 3 (googleMove): Macro Silicon TPU Chip Circuit lighting up & optimizing its own pathways!
 *   Scene 4 (explosion): Animated Exponential Bar Graph exploding vertically from "Décadas" to "Meses"!
 *   Scene 5 (kicker): Interactive Poll Card ("¿RSI REAL YA?" vs "FALTA MUCHO")!
 */
export const GoogleYElRsi: React.FC<GoogleYElRsiProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const rtxLights: RtxLight[] = [
    { x: 360, y: 490, color: [0.32, 0.76, 1.0], intensity: 0.94, radius: 760 },
  ];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#070B18' }}>
      <Audio src={staticFile('videos/google-y-el-rsi/audio.m4a')} volume={0.95} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <defs>
          <radialGradient id="rsi-bg" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#142246" />
            <stop offset="100%" stopColor="#070B18" />
          </radialGradient>
        </defs>
        <rect width={VIEW_W} height={VIEW_H} fill="url(#rsi-bg)" />

        {/* SCENE 1 (HOOK): Self-Writing Code Terminal + Google Spark */}
        <SceneCut frame={frame} from={0} to={B.whatIsRsi.startFrame} transition="zoomOut">
          {(lf, dur, p) => {
            const linesVisible = Math.floor(1 + p * 6);
            const codeLines = [
              'def mejorar_ia(modelo_v1):',
              '  nuevo_codigo = modelo_v1.reescribir()',
              '  eficiencia *= 10.4',
              '  return entrenar(nuevo_codigo) # v2',
              '>>> GOOGLE: CHISPA ENCENDIDA ⚡',
            ];
            return (
              <g transform="translate(360, 510)">
                <rect x={-285} y={-225} width={570} height={450} rx={22} fill="#0D1426" stroke="#4285F4" strokeWidth={6} />
                <rect x={-285} y={-225} width={570} height={56} rx={18} fill="#182442" />
                {G_COLS.map((c, i) => (
                  <circle key={i} cx={-240 + i * 28} cy={-197} r={9} fill={c} />
                ))}
                {codeLines.slice(0, linesVisible).map((line, i) => (
                  <text
                    key={i}
                    x={-248}
                    y={-110 + i * 62}
                    fill={i === 4 ? '#FBBC05' : i === 2 ? '#34A853' : '#96D4FF'}
                    fontFamily="monospace"
                    fontWeight="bold"
                    fontSize={22}
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          }}
        </SceneCut>

        {/* SCENE 2 (WHAT IS RSI): Rotating Recursive Self-Improvement Loop */}
        <SceneCut frame={frame} from={B.whatIsRsi.startFrame} to={B.googleMove.startFrame} transition="zoomIn">
          {(lf, dur, p) => {
            const gen = Math.max(1, Math.round(1 + p * 49));
            return (
              <g transform="translate(360, 520)">
                <g transform={`rotate(${lf * (2 + p * 4)})`}>
                  <circle cx={0} cy={0} r={215} fill="none" stroke="#4285F4" strokeWidth={10} strokeDasharray="78 30" />
                  {G_COLS.map((col, i) => {
                    const a = (i / 4) * Math.PI * 2;
                    return <circle key={i} cx={Math.cos(a) * 215} cy={Math.sin(a) * 215} r={22} fill={col} stroke="#FFFFFF" strokeWidth={4.5} />;
                  })}
                </g>
                <circle cx={0} cy={0} r={126} fill="#0B1328" stroke="#66F2FF" strokeWidth={6} />
                <text x={0} y={-18} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={58}>
                  RSI
                </text>
                <text x={0} y={32} textAnchor="middle" fill="#66F2FF" fontFamily="monospace" fontWeight="bold" fontSize={26}>
                  IA v{gen} → v{gen + 1}
                </text>
                <text x={0} y={70} textAnchor="middle" fill="#FBBC05" fontFamily="system-ui, sans-serif" fontWeight="800" fontSize={20}>
                  AUTO-MEJORA
                </text>
              </g>
            );
          }}
        </SceneCut>

        {/* SCENE 3 (GOOGLE MOVE): Macro TPU Chip Circuit Self-Optimizing! */}
        <SceneCut frame={frame} from={B.googleMove.startFrame} to={B.explosion.startFrame} transition="slideUp">
          {(lf, dur, p) => (
            <g transform="translate(360, 520)">
              {/* Glowing Silicon Traces radiating out */}
              {[-180, -110, -40, 40, 110, 180].map((offset, idx) => (
                <g key={idx}>
                  <line x1={offset} y1={-260} x2={offset} y2={260} stroke={G_COLS[idx % 4]} strokeWidth={5} opacity={0.45 + 0.45 * Math.sin(lf * 0.2 + idx)} />
                  <line x1={-260} y1={offset} x2={260} y2={offset} stroke={G_COLS[(idx + 1) % 4]} strokeWidth={5} opacity={0.45 + 0.45 * Math.cos(lf * 0.2 + idx)} />
                </g>
              ))}
              {/* Central Google TPU / AlphaEvolve Processor Die */}
              <rect x={-165} y={-165} width={330} height={330} rx={26} fill="#101A36" stroke="#66F2FF" strokeWidth={8} />
              <rect x={-125} y={-125} width={250} height={250} rx={16} fill="#182852" stroke="#4285F4" strokeWidth={4} />
              <text x={0} y={-24} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={36}>
                AlphaEvolve
              </text>
              <text x={0} y={24} textAnchor="middle" fill="#FBBC05" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={32}>
                + GEMINI TPU
              </text>
              <text x={0} y={76} textAnchor="middle" fill="#34A853" fontFamily="monospace" fontWeight="bold" fontSize={24}>
                SPEEDUP: +{(p * 420).toFixed(0)}%
              </text>
            </g>
          )}
        </SceneCut>

        {/* SCENE 4 (EXPLOSION): Exponential Bars Shooting Vertically! */}
        <SceneCut frame={frame} from={B.explosion.startFrame} to={B.kicker.startFrame} transition="flash">
          {(lf, dur, p) => (
            <g transform="translate(80, 210)">
              <rect x={0} y={0} width={560} height={640} rx={24} fill="#0D152C" stroke="#FBBC05" strokeWidth={5.5} />
              <text x={280} y={62} textAnchor="middle" fill="#FFE27A" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={32}>
                EXPLOSIÓN DE INTELIGENCIA
              </text>
              {[0.06, 0.14, 0.28, 0.56, 1.0].map((h, i) => {
                const bh = Math.max(12, 430 * h * easeInOut(clamp(p * 1.2, 0, 1)));
                return (
                  <rect
                    key={i}
                    x={58 + i * 96}
                    y={540 - bh}
                    width={64}
                    height={bh}
                    rx={10}
                    fill={i === 4 ? '#FBBC05' : G_COLS[i % 4]}
                    stroke={INK}
                    strokeWidth={3.5}
                  />
                );
              })}
              <text x={110} y={592} fill="#8EA6CC" fontFamily="monospace" fontWeight="bold" fontSize={22}>
                DÉCADAS
              </text>
              <text x={450} y={592} textAnchor="middle" fill="#FBBC05" fontFamily="monospace" fontWeight="900" fontSize={26}>
                → ¡MESES!
              </text>
            </g>
          )}
        </SceneCut>

        {/* SCENE 5 (KICKER): Debate Choice Card */}
        <SceneCut frame={frame} from={B.kicker.startFrame} to={RSI_DURATION + 10} transition="zoomIn">
          {(lf) => {
            const s = 1 + Math.sin(lf * 0.18) * 0.04;
            return (
              <g>
                <g transform={`translate(360, 390) scale(${s})`}>
                  <rect x={-260} y={-88} width={520} height={176} rx={24} fill="#14284C" stroke="#4285F4" strokeWidth={6} />
                  <text x={0} y={-8} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={34}>
                    🤖 YA ESTÁ CERCA
                  </text>
                  <text x={0} y={40} textAnchor="middle" fill="#88C8FF" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize={22}>
                    El bucle ya empezó
                  </text>
                </g>
                <g transform={`translate(360, 650) scale(${2 - s})`}>
                  <rect x={-260} y={-88} width={520} height={176} rx={24} fill="#2A1624" stroke="#EA4335" strokeWidth={6} />
                  <text x={0} y={-8} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={34}>
                    ⏳ TODAVÍA FALTA MUCHO
                  </text>
                  <text x={0} y={40} textAnchor="middle" fill="#FFB2A8" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize={22}>
                    Puro marketing tech
                  </text>
                </g>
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
          shadowDepth={0.2}
          opacity={0.62}
        />
      )}
      {rtxEnabled && (
        <CinemaPostShaderLayer lights={rtxLights} wetFloorY={1180} wetness={0.08} painterlyShadows={0.22} lensDirt={0.14} grade="kodak2383" />
      )}
      <CinemaFXLayer camZoom={1.06} particles="fireflies" particleColor="#66F2FF" particleCount={10} foregroundBokeh halation={0.15} chromaticEdge={0.08} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
      {showSubtitles && <Subtitles cues={RSI_SUBTITLES} y={1088} fontSize={44} />}
    </div>
  );
};
