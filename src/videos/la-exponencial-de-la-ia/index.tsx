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
import { EXPONENCIAL_BEATS, EXPONENCIAL_DURATION, EXPONENCIAL_SUBTITLES } from './subtitles';

export interface LaExponencialDeLaIaProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const INK = PALETTE.ink;
const B = EXPONENCIAL_BEATS;

/**
 * "LA EXPONENCIAL DE LA IA: RUMBO A LO DESCONOCIDO" — v2 Kinetic Multi-Scene Edition (@unminutodeporques style)
 * ZERO static standing characters — 5 completely distinct, kinetic visual scenes synced to every narrated beat:
 *   Scene 1 (hook): High-School Math Exam sheet ("A+") shatters into a swirling golden Riemann Zeta Spiral!
 *   Scene 2 (curve): Split-screen Linear Human Staircase vs Vertical Blazing AI Rocket blasting past milestones!
 *   Scene 3 (unknown): Rapid-flipping Cosmic Year Counter (2024 → 2029) tearing open a glowing Event Horizon portal!
 *   Scene 4 (horizon): 3 Kinetic Discovery Cards slamming in sequence (New Physics / Impossible Cures / Unknown Mind)!
 *   Scene 5 (kicker): Dramatic Point-of-No-Return Split Choice (⚡ EMOCIÓN vs 🌀 VÉRTIGO)!
 */
export const LaExponencialDeLaIa: React.FC<LaExponencialDeLaIaProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();

  const isUnknown = frame >= B.unknown.startFrame;
  const rtxLights: RtxLight[] = [
    {
      x: 360,
      y: isUnknown ? 540 : 480,
      color: frame >= B.kicker.startFrame ? [1.0, 0.42, 0.36] : isUnknown ? [0.98, 0.82, 0.42] : [0.52, 0.68, 1.0],
      intensity: 0.92,
      radius: 760,
    },
  ];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#070612' }}>
      <Audio src={staticFile('videos/la-exponencial-de-la-ia/audio.m4a')} volume={0.95} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <defs>
          <radialGradient id="exp-void" cx="50%" cy="42%" r="68%">
            <stop offset="0%" stopColor="#1A1338" />
            <stop offset="100%" stopColor="#060510" />
          </radialGradient>
          <linearGradient id="exp-rocket-beam" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#46C8FF" />
            <stop offset="55%" stopColor="#A66CFF" />
            <stop offset="100%" stopColor="#FFE27A" />
          </linearGradient>
          <radialGradient id="exp-portal-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF6D6" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#B87CFF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#120E28" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Deep Cosmic Background + Subtle Drifting Stars */}
        <rect width={VIEW_W} height={VIEW_H} fill="url(#exp-void)" />
        {[
          [85, 180], [210, 120], [560, 150], [645, 290], [115, 420],
          [610, 520], [95, 760], [635, 810], [290, 260], [470, 340],
        ].map(([sx, sy], i) => (
          <circle
            key={i}
            cx={sx}
            cy={sy}
            r={2.2 + (i % 3) * 0.8}
            fill="#EAE6FF"
            opacity={0.25 + 0.65 * Math.sin(frame * 0.1 + i * 1.7)}
          />
        ))}

        {/* ================================================================ */}
        {/* SCENE 1 (HOOK): High-School Math Exam -> Shatters into Riemann! */}
        {/* ================================================================ */}
        <SceneCut frame={frame} from={0} to={B.curve.startFrame} transition="zoomOut">
          {(lf, dur) => {
            const splitF = Math.floor(dur * 0.48);
            const inRiemann = lf >= splitF;
            const examPop = easeOutBack(clamp(lf / 14, 0, 1));
            const riemannT = easeOutBack(clamp((lf - splitF) / 16, 0, 1));
            return (
              <g>
                {!inRiemann ? (
                  /* Part 1A: Crisp High-School Math Exam Paper */
                  <g transform={`translate(360, 540) rotate(${-4 + Math.sin(lf * 0.08) * 2}) scale(${examPop})`}>
                    <rect x={-210} y={-255} width={420} height={510} rx={18} fill="#FCF8EC" stroke={INK} strokeWidth={8} />
                    <rect x={-210} y={-255} width={420} height={74} rx={16} fill="#2A3B64" stroke={INK} strokeWidth={6} />
                    <text x={0} y={-208} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={26}>
                      EXAMEN DE INSTITUTO · 2025
                    </text>
                    <text x={-165} y={-110} fill="#2A2438" fontFamily="Georgia, serif" fontWeight="bold" fontSize={32}>
                      1) 3x + 7 = 22  →  x = 5
                    </text>
                    <text x={-165} y={-40} fill="#2A2438" fontFamily="Georgia, serif" fontWeight="bold" fontSize={32}>
                      2) ∫ 2x dx = x² + C
                    </text>
                    <text x={-165} y={30} fill="#2A2438" fontFamily="Georgia, serif" fontWeight="bold" fontSize={32}>
                      3) sin²(θ) + cos²(θ) = 1
                    </text>
                    {/* Big Red "10 / 10 A+" Stamp */}
                    <g transform={`translate(95, 135) rotate(-14) scale(${easeOutBack(clamp((lf - 18) / 12, 0, 1))})`}>
                      <circle cx={0} cy={0} r={74} fill="#E6FFF0" stroke="#18A858" strokeWidth={8} />
                      <text x={0} y={14} textAnchor="middle" fill="#18A858" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={44}>
                        10/10
                      </text>
                    </g>
                  </g>
                ) : (
                  /* Part 1B: Swirling Cosmic Golden Riemann Zeta Spiral! */
                  <g transform={`translate(360, 535) scale(${riemannT})`}>
                    <circle cx={0} cy={0} r={260} fill="url(#exp-portal-core)" />
                    {/* Rotating Prime-Zero Cosmic Rings */}
                    <g transform={`rotate(${(lf - splitF) * 2.2})`}>
                      <circle cx={0} cy={0} r={210} fill="none" stroke="#B87CFF" strokeWidth={5} strokeDasharray="36 18" opacity={0.85} />
                      <circle cx={0} cy={0} r={155} fill="none" stroke="#FFE27A" strokeWidth={4} strokeDasharray="18 14" opacity={0.9} />
                      {Array.from({ length: 12 }).map((_, i) => {
                        const a = (i / 12) * Math.PI * 2;
                        const rad = 110 + (i % 3) * 48;
                        return <circle key={i} cx={Math.cos(a) * rad} cy={Math.sin(a) * rad} r={8} fill="#FFE27A" />;
                      })}
                    </g>
                    <rect x={-235} y={-72} width={470} height={144} rx={22} fill="#120E28" fillOpacity={0.92} stroke="#FFE27A" strokeWidth={6} />
                    <text x={0} y={-8} textAnchor="middle" fill="#FFE27A" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="bold" fontSize={50}>
                      ζ(s) = Σ 1/nˢ = 0
                    </text>
                    <text x={0} y={42} textAnchor="middle" fill="#C6B4FF" fontFamily="monospace" fontWeight="bold" fontSize={23}>
                      HOY: HIPÓTESIS DE RIEMANN
                    </text>
                  </g>
                )}
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================ */}
        {/* SCENE 2 (CURVE): Split-Screen Human Linear vs AI Vertical Rocket */}
        {/* ================================================================ */}
        <SceneCut frame={frame} from={B.curve.startFrame} to={B.unknown.startFrame} transition="slideUp">
          {(lf, dur, p) => {
            const rocketY = lerp(820, 210, easeInOut(clamp(p * 1.25, 0, 1)));
            const milestones = [
              { y: 740, label: 'Correos', show: p > 0.1 },
              { y: 600, label: 'Código', show: p > 0.28 },
              { y: 460, label: 'Olimpiadas', show: p > 0.48 },
              { y: 310, label: 'TEOREMAS', show: p > 0.68 },
            ];
            return (
              <g>
                {/* Vertical Split Divider */}
                <line x1={360} y1={140} x2={360} y2={930} stroke="#4C4478" strokeWidth={4} strokeDasharray="12 10" />

                {/* LEFT: Human Linear Brain (Slow Flat Steps) */}
                <text x={180} y={195} textAnchor="middle" fill="#9EB0D4" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={24}>
                  CEREBRO HUMANO
                </text>
                <text x={180} y={228} textAnchor="middle" fill="#6F80A8" fontFamily="monospace" fontWeight="bold" fontSize={18}>
                  LÍNEA RECTA
                </text>
                {/* Tiny flat staircase */}
                <path
                  d="M 55 820 L 115 820 L 115 790 L 175 790 L 175 760 L 235 760 L 235 730 L 305 730"
                  fill="none"
                  stroke="#6C7EA8"
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Slow moving dot */}
                <circle cx={lerp(65, 295, p)} cy={lerp(810, 720, p)} r={16} fill="#8CA4D4" stroke="#FFFFFF" strokeWidth={4} />

                {/* RIGHT: AI Exponential Vertical Beam */}
                <text x={540} y={195} textAnchor="middle" fill="#FFE27A" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={24}>
                  INTELIGENCIA ARTIFICIAL
                </text>
                <text x={540} y={228} textAnchor="middle" fill="#B88CFF" fontFamily="monospace" fontWeight="bold" fontSize={18}>
                  CURVA VERTICAL
                </text>

                {/* Blazing Vertical Energy Trail */}
                <line x1={540} y1={840} x2={540} y2={rocketY} stroke="url(#exp-rocket-beam)" strokeWidth={18} strokeLinecap="round" />

                {/* Blazing AI Rocket Tip */}
                <g transform={`translate(540, ${rocketY})`}>
                  <circle cx={0} cy={0} r={34} fill="#FFE27A" opacity={0.35} />
                  <polygon points="0,-38 22,12 0,2 -22,12" fill="#FFFFFF" stroke="#FFE27A" strokeWidth={4} />
                </g>

                {/* Milestones lighting up as rocket blasts past! */}
                {milestones.map((m, idx) => (
                  <g key={idx} transform={`translate(540, ${m.y})`} opacity={m.show ? 1 : 0.15}>
                    <rect x={-130} y={-24} width={260} height={48} rx={12} fill="#161230" stroke={idx === 3 ? '#FFE27A' : '#A67CFF'} strokeWidth={4} />
                    <text x={0} y={8} textAnchor="middle" fill={idx === 3 ? '#FFE27A' : '#FFFFFF'} fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={22}>
                      {m.label}
                    </text>
                  </g>
                ))}
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================ */}
        {/* SCENE 3 (UNKNOWN): Fast-Flipping Cosmic Year Counter + Portal!   */}
        {/* ================================================================ */}
        <SceneCut frame={frame} from={B.unknown.startFrame} to={B.horizon.startFrame} transition="zoomIn">
          {(lf, dur, p) => {
            const year = Math.min(2029, Math.floor(lerp(2024, 2029.9, easeInOut(p))));
            const portalScale = 0.45 + 0.75 * easeOut(p);
            return (
              <g>
                {/* Giant Swirling Event Horizon Portal */}
                <g transform={`translate(360, 520) scale(${portalScale})`}>
                  <circle cx={0} cy={0} r={290} fill="url(#exp-portal-core)" />
                  <g transform={`rotate(${lf * 3.5})`}>
                    <circle cx={0} cy={0} r={220} fill="none" stroke="#FFE27A" strokeWidth={6} strokeDasharray="55 24" opacity={0.85} />
                  </g>
                  <g transform={`rotate(${-lf * 5})`}>
                    <circle cx={0} cy={0} r={160} fill="none" stroke="#66F2FF" strokeWidth={5} strokeDasharray="28 18" opacity={0.85} />
                  </g>
                  <circle cx={0} cy={0} r={104} fill="#080614" stroke="#FFE27A" strokeWidth={7} />
                  <text x={0} y={24} textAnchor="middle" fill="#FFE27A" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={88}>
                    ?
                  </text>
                </g>

                {/* Rapid-Flipping Digital Year Card */}
                <g transform="translate(360, 210)">
                  <rect x={-175} y={-52} width={350} height={104} rx={20} fill="#120E28" stroke="#A67CFF" strokeWidth={5.5} />
                  <text x={0} y={22} textAnchor="middle" fill={year >= 2029 ? '#FFE27A' : '#FFFFFF'} fontFamily="monospace" fontWeight="900" fontSize={64}>
                    {year >= 2029 ? '2029...' : year}
                  </text>
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================ */}
        {/* SCENE 4 (HORIZON): 3 Kinetic Discovery Cards Popping in Sequence */}
        {/* ================================================================ */}
        <SceneCut frame={frame} from={B.horizon.startFrame} to={B.kicker.startFrame} transition="flash">
          {(lf, dur, p) => {
            const c1 = easeOutBack(clamp(p / 0.25, 0, 1));
            const c2 = easeOutBack(clamp((p - 0.28) / 0.25, 0, 1));
            const c3 = easeOutBack(clamp((p - 0.56) / 0.25, 0, 1));
            return (
              <g>
                {/* Card 1: New Laws of Physics (Glowing Atom) */}
                <g transform={`translate(360, 275) scale(${c1})`} opacity={c1}>
                  <rect x={-265} y={-88} width={530} height={176} rx={24} fill="#141834" stroke="#52D8FF" strokeWidth={5.5} />
                  <g transform="translate(-175, 0)">
                    <ellipse cx={0} cy={0} rx={48} ry={18} fill="none" stroke="#52D8FF" strokeWidth={4} transform={`rotate(${lf * 3})`} />
                    <ellipse cx={0} cy={0} rx={48} ry={18} fill="none" stroke="#52D8FF" strokeWidth={4} transform={`rotate(${lf * 3 + 60})`} />
                    <ellipse cx={0} cy={0} rx={48} ry={18} fill="none" stroke="#52D8FF" strokeWidth={4} transform={`rotate(${lf * 3 + 120})`} />
                    <circle cx={0} cy={0} r={11} fill="#FFE27A" />
                  </g>
                  <text x={-96} y={-8} fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={30}>
                    NUEVAS LEYES FÍSICAS
                  </text>
                  <text x={-96} y={32} fill="#8CD8FF" fontFamily="monospace" fontWeight="bold" fontSize={20}>
                    Fusión · Gravedad Cuántica
                  </text>
                </g>

                {/* Card 2: Impossible Cures (Glowing DNA Helix) */}
                <g transform={`translate(360, 510) scale(${c2})`} opacity={c2}>
                  <rect x={-265} y={-88} width={530} height={176} rx={24} fill="#12242A" stroke="#52F29A" strokeWidth={5.5} />
                  <g transform="translate(-175, 0)">
                    {[-32, -16, 0, 16, 32].map((dy, i) => {
                      const w = Math.sin(lf * 0.12 + i * 0.9) * 28;
                      return (
                        <g key={i}>
                          <line x1={-w} y1={dy} x2={w} y2={dy} stroke="#52F29A" strokeWidth={4} />
                          <circle cx={-w} cy={dy} r={6} fill="#FFFFFF" />
                          <circle cx={w} cy={dy} r={6} fill="#52F29A" />
                        </g>
                      );
                    })}
                  </g>
                  <text x={-96} y={-8} fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={30}>
                    CURAS IMPOSIBLES
                  </text>
                  <text x={-96} y={32} fill="#88F6B8" fontFamily="monospace" fontWeight="bold" fontSize={20}>
                    Biología · Longevidad
                  </text>
                </g>

                {/* Card 3: Beyond Human Comprehension */}
                <g transform={`translate(360, 745) scale(${c3})`} opacity={c3}>
                  <rect x={-265} y={-88} width={530} height={176} rx={24} fill="#241432" stroke="#D88CFF" strokeWidth={5.5} />
                  <g transform="translate(-175, 0)">
                    <circle cx={0} cy={0} r={42} fill="#341B4C" stroke="#D88CFF" strokeWidth={4.5} />
                    <text x={0} y={18} textAnchor="middle" fill="#FFE27A" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={52}>
                      ?
                    </text>
                  </g>
                  <text x={-96} y={-8} fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={28}>
                    LO INCOMPRENSIBLE
                  </text>
                  <text x={-96} y={32} fill="#E4B8FF" fontFamily="monospace" fontWeight="bold" fontSize={19}>
                    Más allá de la mente humana
                  </text>
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================ */}
        {/* SCENE 5 (KICKER): Point of No Return — Emotion vs Vertigo!       */}
        {/* ================================================================ */}
        <SceneCut frame={frame} from={B.kicker.startFrame} to={EXPONENCIAL_DURATION + 10} transition="zoomIn">
          {(lf) => {
            const pulse = 1 + Math.sin(lf * 0.18) * 0.04;
            return (
              <g>
                <g transform="translate(360, 290)">
                  <rect x={-250} y={-46} width={500} height={92} rx={20} fill="#1A122C" stroke="#FF5850" strokeWidth={5.5} />
                  <text x={0} y={12} textAnchor="middle" fill="#FFE27A" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={32}>
                    PUNTO DE NO RETORNO
                  </text>
                </g>

                {/* Split Interactive Engagement Cards */}
                <g transform={`translate(190, 610) scale(${pulse})`}>
                  <rect x={-142} y={-150} width={284} height={300} rx={26} fill="#10243C" stroke="#52D8FF" strokeWidth={6} />
                  <text x={0} y={-20} textAnchor="middle" fontSize={78}>⚡</text>
                  <text x={0} y={70} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={32}>
                    EMOCIÓN
                  </text>
                </g>

                <g transform={`translate(530, 610) scale(${2 - pulse})`}>
                  <rect x={-142} y={-150} width={284} height={300} rx={26} fill="#2C1222" stroke="#FF5850" strokeWidth={6} />
                  <text x={0} y={-20} textAnchor="middle" fontSize={78}>🌀</text>
                  <text x={0} y={70} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={32}>
                    VÉRTIGO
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
      <CinemaFXLayer camZoom={1.06} particles="fireflies" particleColor="#B88CFF" particleCount={10} foregroundBokeh halation={0.16} chromaticEdge={0.08} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
      {showSubtitles && <Subtitles cues={EXPONENCIAL_SUBTITLES} y={1088} fontSize={44} />}
    </div>
  );
};
