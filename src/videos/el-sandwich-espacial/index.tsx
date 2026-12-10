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
import { SANDWICH_BEATS, SANDWICH_DURATION, SANDWICH_SUBTITLES } from './subtitles';

export interface ElSandwichEspacialProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const INK = PALETTE.ink;
const B = SANDWICH_BEATS;

/**
 * "EL SÁNDWICH PROHIBIDO EN EL ESPACIO" — v2 Kinetic Multi-Scene Edition (@unminutodeporques style)
 * 6 completely distinct zero-gravity & NASA scenes synced to every spoken beat:
 *   Scene 1 (hook): Macro "CONTRABANDO NASA 1965" — Giant Corned Beef Sandwich floating inside a rocket porthole!
 *   Scene 2 (context): Split-screen: Gross Space Paste Tube ("❌ ASCO") vs Sneaky Astronaut sliding real sandwich into pocket!
 *   Scene 3 (reveal): Earth glowing through Gemini capsule window — John Young floating & offering the sandwich to his Commander!
 *   Scene 4 (chaos): First bite explosion! 24 crumbs erupting in zero-G toward glowing green cockpit circuits!
 *   Scene 5 (danger): Red Alert Short-Circuit sparks! Crumb hitting circuit panel + panicked astronaut stuffing it back!
 *   Scene 6 (kicker): US Congress gavel slam → NASA's official solution: Giant Zero-Crumb Space Tortilla!
 */
export const ElSandwichEspacial: React.FC<ElSandwichEspacialProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();

  const isDanger = frame >= B.chaos.startFrame && frame < B.kicker.startFrame;
  const rtxLights: RtxLight[] = [
    {
      x: 360,
      y: 440,
      color: isDanger ? [1.0, 0.32, 0.28] : [0.45, 0.78, 1.0],
      intensity: 0.9,
      radius: 760,
    },
  ];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#070B18' }}>
      <Audio src={staticFile('videos/el-sandwich-espacial/audio.m4a')} volume={0.95} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <defs>
          <radialGradient id="san-space" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#142347" />
            <stop offset="100%" stopColor="#050814" />
          </radialGradient>
          <radialGradient id="san-alert" cx="50%" cy="45%" r="68%">
            <stop offset="0%" stopColor="#42121A" />
            <stop offset="100%" stopColor="#10060A" />
          </radialGradient>
        </defs>

        {/* ================================================================
            SCENE 1 (hook): Macro Floating Sandwich + NASA Contraband Stamp
            ================================================================ */}
        <SceneCut frame={frame} from={0} to={B.context.startFrame} transition="zoomIn">
          {(lf) => {
            const floatY = Math.sin(lf * 0.11) * 18;
            const rot = Math.sin(lf * 0.08) * 10;
            const stampT = easeOutBack(clamp((lf - 52) / 14, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#san-space)" />
                {/* Capsule Porthole */}
                <circle cx={360} cy={490} r={245} fill="#0A142B" stroke="#6E7F9C" strokeWidth={24} />
                {/* Floating Macro Sandwich */}
                <g transform={`translate(360, ${495 + floatY}) rotate(${rot})`}>
                  <ellipse cx={0} cy={52} rx={155} ry={42} fill="#E0A96D" stroke={INK} strokeWidth={8} />
                  <path d="M -145 20 Q -70 -10 0 18 Q 75 -8 145 20 L 140 50 L -140 50 Z" fill="#C94B4B" stroke={INK} strokeWidth={6} />
                  <path d="M -142 0 Q -70 -24 0 2 Q 70 -22 142 0 L 138 22 L -138 22 Z" fill="#52C46A" stroke={INK} strokeWidth={5} />
                  <ellipse cx={0} cy={-26} rx={155} ry={48} fill="#E8B87D" stroke={INK} strokeWidth={8} />
                </g>

                {/* CONTRABANDO NASA Stamp */}
                {lf >= 52 && (
                  <g transform={`translate(360, 745) rotate(-6) scale(${lerp(2.1, 1, stampT)})`}>
                    <rect x={-245} y={-56} width={490} height={112} rx={20} fill="#2A0B12" stroke="#FF4B5C" strokeWidth={8} />
                    <text x={0} y={18} textAnchor="middle" fill="#FF4B5C" fontSize={46} fontWeight={900} fontFamily="system-ui">
                      🚨 CONTRABANDO NASA
                    </text>
                  </g>
                )}

                <text x={360} y={168} textAnchor="middle" fill="#8CC8FF" fontSize={32} fontWeight={900} fontFamily="monospace">
                  MISIÓN GEMINI 3 — 1965
                </text>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 2 (context): Gross Space Tube vs Sneaky Pocket Smuggling!
            ================================================================ */}
        <SceneCut frame={frame} from={B.context.startFrame} to={B.reveal.startFrame} transition="slideUp">
          {(lf) => {
            const pocketT = clamp((lf - 95) / 45, 0, 1);
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#san-space)" />
                {/* Top Half: Gross Paste Tube */}
                <rect x={55} y={150} width={610} height={285} rx={28} fill="#182238" stroke="#FF5E6C" strokeWidth={5} />
                <text x={360} y={208} textAnchor="middle" fill="#FF7B89" fontSize={30} fontWeight={900} fontFamily="system-ui">
                  ❌ COMIDA OFICIAL: PASTA EN TUBO
                </text>
                <g transform="translate(360, 320) rotate(-8)">
                  <rect x={-130} y={-36} width={220} height={72} rx={12} fill="#C6D1E0" stroke={INK} strokeWidth={6} />
                  <rect x={90} y={-18} width={35} height={36} rx={6} fill="#7B8BA3" stroke={INK} strokeWidth={5} />
                  <path d="M 125 0 Q 175 -14 195 16" fill="none" stroke="#8F9E58" strokeWidth={20} strokeLinecap="round" />
                  <text x={-20} y={10} textAnchor="middle" fill={INK} fontSize={26} fontWeight={900} fontFamily="monospace">
                    PASTA NASA
                  </text>
                </g>

                {/* Bottom Half: Sneaky Astronaut Stashing Real Sandwich */}
                <rect x={55} y={475} width={610} height={385} rx={28} fill="#122B24" stroke="#3CE398" strokeWidth={5} />
                <text x={360} y={530} textAnchor="middle" fill="#3CE398" fontSize={30} fontWeight={900} fontFamily="system-ui">
                  ✅ PLAN SECRETO: AL BOLSILLO
                </text>
                <Stickman
                  id="john-sneak"
                  outfit="astronaut"
                  hat="astronautVisor"
                  pose={{
                    x: 280,
                    y: 785,
                    scale: 0.72,
                    frame: lf,
                    face: { eyes: 'squint', brows: 'raised', mouth: 'smirk' },
                    rightArm: { elbow: [62, lerp(-30, 12, easeOut(pocketT))], hand: [lerp(115, 58, easeOut(pocketT)), lerp(-55, 42, easeOut(pocketT))], handShape: 'grab' },
                  }}
                />
                {/* Sandwich sliding into suit pocket */}
                <g transform={`translate(${lerp(475, 315, easeOut(pocketT))}, ${lerp(640, 745, easeOut(pocketT))}) scale(${lerp(0.85, 0.48, easeOut(pocketT))})`}>
                  <ellipse cx={0} cy={14} rx={65} ry={22} fill="#E0A96D" stroke={INK} strokeWidth={6} />
                  <rect x={-55} y={-8} width={110} height={20} rx={6} fill="#C94B4B" stroke={INK} strokeWidth={5} />
                  <ellipse cx={0} cy={-16} rx={65} ry={22} fill="#E8B87D" stroke={INK} strokeWidth={6} />
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 3 (reveal): Zero-G Orbit — Offering the Sandwich to Commander!
            ================================================================ */}
        <SceneCut frame={frame} from={B.reveal.startFrame} to={B.chaos.startFrame} transition="zoomOut">
          {(lf) => {
            const drift = Math.sin(lf * 0.09) * 18;
            const passT = easeOut(clamp((lf - 35) / 45, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#san-space)" />
                {/* Glowing Earth Curve Behind Window */}
                <circle cx={360} cy={980} r={520} fill="#1E6FD9" stroke="#66E0FF" strokeWidth={10} opacity={0.82} />
                <text x={360} y={168} textAnchor="middle" fill="#FFD54F" fontSize={36} fontWeight={900} fontFamily="system-ui">
                  “¿QUIERES UN BOCADO?” 🥪
                </text>

                {/* Two Floating Astronauts in Zero-G */}
                <g transform={`translate(0, ${drift})`}>
                  <Stickman
                    id="john-orbit"
                    outfit="astronaut"
                    hat="astronautVisor"
                    pose={{
                      x: 195,
                      y: 620,
                      scale: 0.72,
                      bodyLean: 14,
                      frame: lf,
                      face: { eyes: 'happyArc', brows: 'raised', mouth: 'bigSmile' },
                      rightArm: { elbow: [78, -18], hand: [145, -42], handShape: 'open' },
                    }}
                  />
                </g>
                <g transform={`translate(0, ${-drift})`}>
                  <Stickman
                    id="cmd-orbit"
                    outfit="astronaut"
                    hat="astronautVisor"
                    pose={{
                      x: 530,
                      y: 635,
                      scale: 0.72,
                      flipX: true,
                      bodyLean: -12,
                      frame: lf,
                      face: { eyes: 'wide', brows: 'raised', mouth: 'openO' },
                      leftArm: { elbow: [-72, -16], hand: [-130, -40], handShape: 'open' },
                    }}
                  />
                </g>

                {/* Floating Sandwich Passing Between Them */}
                <g transform={`translate(${lerp(310, 405, passT)}, ${545 + Math.sin(lf * 0.2) * 12}) rotate(${lf * 1.4})`}>
                  <ellipse cx={0} cy={12} rx={58} ry={20} fill="#E0A96D" stroke={INK} strokeWidth={5} />
                  <rect x={-48} y={-6} width={96} height={16} rx={5} fill="#C94B4B" stroke={INK} strokeWidth={4} />
                  <ellipse cx={0} cy={-14} rx={58} ry={20} fill="#E8B87D" stroke={INK} strokeWidth={5} />
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 4 (chaos): First Bite → Crumb Explosion Toward Circuits!
            ================================================================ */}
        <SceneCut frame={frame} from={B.chaos.startFrame} to={B.danger.startFrame} transition="flash">
          {(lf) => {
            const burst = clamp(lf / 95, 0, 1);
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#san-alert)" />
                {/* Electronic Circuit Board Walls */}
                <rect x={40} y={145} width={640} height={190} rx={22} fill="#143326" stroke="#3CE398" strokeWidth={6} />
                <text x={360} y={208} textAnchor="middle" fill="#63F5B0" fontSize={30} fontWeight={900} fontFamily="monospace">
                  PANEL DE CIRCUITOS GEMINI
                </text>
                {[110, 210, 310, 410, 510, 610].map((cx) => (
                  <g key={cx}>
                    <rect x={cx - 24} y={235} width={48} height={66} rx={8} fill="#0C1C16" stroke="#3CE398" strokeWidth={3} />
                    <circle cx={cx} cy={268} r={10} fill={lf % 12 < 6 ? '#FF4B5C' : '#FFD54F'} />
                  </g>
                ))}

                {/* Bitten Sandwich at Bottom Center */}
                <g transform="translate(360, 665)">
                  <ellipse cx={0} cy={0} rx={125} ry={46} fill="#E8B87D" stroke={INK} strokeWidth={8} />
                  <circle cx={88} cy={-12} r={44} fill="#341016" />
                </g>

                {/* 22 Zero-G Crumbs Drifting Upward into the Circuits! */}
                {Array.from({ length: 22 }).map((_, i) => {
                  const angle = -Math.PI * 0.9 + (i / 21) * Math.PI * 0.8;
                  const speed = 220 + (i % 5) * 95;
                  const cx = 360 + Math.cos(angle) * speed * burst;
                  const cy = 640 + Math.sin(angle) * speed * burst;
                  return (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r={7 + (i % 4) * 3}
                      fill={i % 2 === 0 ? '#FFD54F' : '#E8B87D'}
                      stroke={INK}
                      strokeWidth={3}
                    />
                  );
                })}
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 5 (danger): Short-Circuit Sparks + Panicked Astronaut!
            ================================================================ */}
        <SceneCut frame={frame} from={B.danger.startFrame} to={B.kicker.startFrame} transition="zoomIn">
          {(lf) => {
            const shake = Math.sin(lf * 3.1) * 7;
            const spark = lf % 10 < 5;
            return (
              <g transform={`translate(${shake}, 0)`}>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#san-alert)" />
                {/* Flashing Red Alert Banner */}
                <rect x={85} y={138} width={550} height={74} rx={22} fill="#FF3B4E" stroke={INK} strokeWidth={6} />
                <text x={360} y={188} textAnchor="middle" fill="#FFFFFF" fontSize={36} fontWeight={900} fontFamily="system-ui">
                  ⚡ RIESGO DE CORTOCIRCUITO
                </text>

                {/* Macro Crumb Hitting Sparking Wire */}
                <g transform="translate(360, 415)">
                  <rect x={-230} y={-110} width={460} height={220} rx={26} fill="#141C2B" stroke="#FF4B5C" strokeWidth={7} />
                  <line x1={-190} y1={0} x2={-22} y2={0} stroke="#FFD54F" strokeWidth={14} strokeLinecap="round" />
                  <line x1={22} y1={0} x2={190} y2={0} stroke="#66E0FF" strokeWidth={14} strokeLinecap="round" />
                  <circle cx={0} cy={0} r={22} fill="#E8B87D" stroke={INK} strokeWidth={5} />
                  {spark && (
                    <g stroke="#FFF176" strokeWidth={7} strokeLinecap="round">
                      <line x1={0} y1={-32} x2={-22} y2={-78} />
                      <line x1={18} y1={-24} x2={64} y2={-64} />
                      <line x1={-18} y1={24} x2={-62} y2={66} />
                      <line x1={14} y1={28} x2={48} y2={74} />
                    </g>
                  )}
                </g>

                {/* Panicked Astronaut Swatting Crumbs */}
                <Stickman
                  id="john-panic"
                  outfit="astronaut"
                  hat="astronautVisor"
                  pose={{
                    x: 360,
                    y: 830,
                    scale: 0.78,
                    bodyLean: Math.sin(lf * 0.7) * 12,
                    frame: lf,
                    face: { eyes: 'wide', brows: 'raised', mouth: 'shoutO', sweat: true },
                    leftArm: { elbow: [-74, -36 + Math.sin(lf * 0.9) * 22], hand: [-108, -108 + Math.sin(lf * 0.9) * 28], handShape: 'open' },
                    rightArm: { elbow: [74, -36 - Math.sin(lf * 0.9) * 22], hand: [108, -108 - Math.sin(lf * 0.9) * 28], handShape: 'open' },
                  }}
                />
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 6 (kicker): NASA's Solution — Giant Zero-Crumb Space Tortilla!
            ================================================================ */}
        <SceneCut frame={frame} from={B.kicker.startFrame} to={SANDWICH_DURATION + 1} transition="zoomOut">
          {(lf) => {
            const tortT = easeOutBack(clamp((lf - 52) / 18, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#san-space)" />
                {/* Congress Scolding Badge */}
                <rect x={95} y={145} width={530} height={74} rx={24} fill="#1E2542" stroke="#FFD54F" strokeWidth={5} />
                <text x={360} y={193} textAnchor="middle" fill="#FFD54F" fontSize={32} fontWeight={900} fontFamily="system-ui">
                  ⚖ EL CONGRESO LE REGAÑÓ
                </text>

                {/* Giant Golden Space Tortilla */}
                <g transform={`translate(360, 520) rotate(${lf * 0.9}) scale(${tortT})`}>
                  <circle cx={0} cy={0} r={190} fill="#F5D799" stroke={INK} strokeWidth={9} />
                  {[
                    [-70, -60], [65, -45], [-35, 75], [85, 55], [10, -105], [-95, 25],
                  ].map(([tx, ty], i) => (
                    <ellipse key={i} cx={tx} cy={ty} rx={22} ry={13} fill="#C99449" opacity={0.55} />
                  ))}
                </g>

                <rect x={110} y={755} width={500} height={96} rx={26} fill="#132E24" stroke="#3CE398" strokeWidth={6} />
                <text x={360} y={814} textAnchor="middle" fill="#3CE398" fontSize={38} fontWeight={900} fontFamily="system-ui">
                  🌮 HOY USAN TORTILLAS (0 MIGAS)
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
      <CinemaFXLayer camZoom={1.06} particles="fireflies" particleColor="#66E0FF" particleCount={10} foregroundBokeh halation={0.16} chromaticEdge={0.08} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
      {showSubtitles && <Subtitles cues={SANDWICH_SUBTITLES} y={1088} fontSize={44} />}
    </div>
  );
};
