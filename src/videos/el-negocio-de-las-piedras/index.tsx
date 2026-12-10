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
import { PIEDRAS_BEATS, PIEDRAS_DURATION, PIEDRAS_SUBTITLES } from './subtitles';

export interface ElNegocioDeLasPiedrasProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const INK = PALETTE.ink;
const B = PIEDRAS_BEATS;

/**
 * "GANÓ $15 MILLONES VENDIENDO PIEDRAS" — v2 Kinetic Multi-Scene Edition (@unminutodeporques style)
 * 5 completely distinct kinetic scenes synced to every spoken beat:
 *   Scene 1 (hook): Plain gray street rock transforms in a flash into a glowing "$15,000,000" gold-pedestal trophy!
 *   Scene 2 (idea): 1975 Bar table — Stressed friend complaining about pets vs Gary Dahl laughing with a lightbulb + rock!
 *   Scene 3 (packaging): Conveyor-belt assembly line: $0.01 beach rock drops into Pet Rock box with air holes + humor manual!
 *   Scene 4 (explosion): "$4 USD" retail rocket + 3 viral checklists ("Nunca muere / No ensucia / No come") + 1,500,000 sold odometer!
 *   Scene 5 (kicker): Split comparison "PIEDRA ($0.01)" vs "HISTORIA ($15,000,000)" + Debate Poll ("¿Comprarías una?")!
 */
export const ElNegocioDeLasPiedras: React.FC<ElNegocioDeLasPiedrasProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();

  const isGold = frame >= B.explosion.startFrame;
  const rtxLights: RtxLight[] = [
    {
      x: 360,
      y: 440,
      color: isGold ? [1.0, 0.84, 0.36] : [0.96, 0.72, 0.44],
      intensity: 0.9,
      radius: 750,
    },
  ];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#120E14' }}>
      <Audio src={staticFile('videos/el-negocio-de-las-piedras/audio.m4a')} volume={0.95} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <defs>
          <radialGradient id="pie-bg-gold" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#3B2B14" />
            <stop offset="100%" stopColor="#100B08" />
          </radialGradient>
          <radialGradient id="pie-bg-bar" cx="50%" cy="42%" r="70%">
            <stop offset="0%" stopColor="#2D1D34" />
            <stop offset="100%" stopColor="#0E0914" />
          </radialGradient>
          <radialGradient id="pie-bg-green" cx="50%" cy="42%" r="70%">
            <stop offset="0%" stopColor="#123626" />
            <stop offset="100%" stopColor="#07120E" />
          </radialGradient>
        </defs>

        {/* ================================================================
            SCENE 1 (hook): Ordinary Street Rock → $15,000,000 Gold Pedestal!
            ================================================================ */}
        <SceneCut frame={frame} from={0} to={B.idea.startFrame} transition="zoomIn">
          {(lf) => {
            const pop = easeOutBack(clamp(lf / 18, 0, 1));
            const money = Math.floor(lerp(0, 15000000, easeOut(clamp((lf - 14) / 55, 0, 1))));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#pie-bg-gold)" />
                {/* Spotlight Rays */}
                <polygon points="360,80 120,860 600,860" fill="#FFD54F" opacity={0.1} />

                {/* Giant $15M Counter at Top */}
                <rect x={75} y={135} width={570} height={115} rx={28} fill="#181210" stroke="#FFD54F" strokeWidth={7} />
                <text x={360} y={180} textAnchor="middle" fill="#FFE699" fontSize={26} fontWeight={900} fontFamily="system-ui">
                  EN SOLO 6 MESES VENDIENDO ESTO:
                </text>
                <text x={360} y={232} textAnchor="middle" fill="#3CE398" fontSize={54} fontWeight={900} fontFamily="monospace">
                  ${money.toLocaleString('en-US')}
                </text>

                {/* Ordinary Gray Rock on Velvet Cushion */}
                <g transform={`translate(360, 560) scale(${pop})`}>
                  <rect x={-180} y={70} width={360} height={90} rx={22} fill="#8E2434" stroke={INK} strokeWidth={8} />
                  <path
                    d="M -135 55 C -155 -20, -85 -115, 10 -110 C 110 -105, 155 -25, 132 55 C 90 92, -90 92, -135 55 Z"
                    fill="#8A909B"
                    stroke={INK}
                    strokeWidth={9}
                  />
                  <path d="M -80 -55 Q -20 -82 55 -58" fill="none" stroke="#B6BDC9" strokeWidth={12} strokeLinecap="round" opacity={0.65} />
                  {/* Googly cute eyes? No, just a deadpan rock! */}
                  <text x={0} y={128} textAnchor="middle" fill="#FFD54F" fontSize={32} fontWeight={900} fontFamily="system-ui">
                    🪨 UNA PIEDRA DE LA CALLE
                  </text>
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 2 (idea): 1975 Bar — Friend Complaining vs Gary Dahl Eureka!
            ================================================================ */}
        <SceneCut frame={frame} from={B.idea.startFrame} to={B.packaging.startFrame} transition="slideUp">
          {(lf) => {
            const eureka = lf >= 115;
            const bulbT = easeOutBack(clamp((lf - 115) / 16, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#pie-bg-bar)" />
                <text x={360} y={168} textAnchor="middle" fill="#E8B8FF" fontSize={32} fontWeight={900} fontFamily="monospace">
                  CALIFORNIA — 1975
                </text>

                {/* Bar Counter */}
                <rect x={30} y={775} width={660} height={110} rx={18} fill="#5C3624" stroke={INK} strokeWidth={8} />

                {/* Stressed Friend Complaining */}
                <Stickman
                  id="friend-complain"
                  outfit="hoodie"
                  hat="none"
                  pose={{
                    x: 190,
                    y: 745,
                    scale: 0.72,
                    bodyLean: Math.sin(lf * 0.4) * 6,
                    frame: lf,
                    face: { eyes: 'angry', brows: 'furrowed', mouth: 'shoutO', steam: true },
                    rightArm: { elbow: [64, -28 + Math.sin(lf * 0.6) * 18], hand: [108, -88 + Math.sin(lf * 0.6) * 24], handShape: 'fist' },
                  }}
                />
                {/* Thought bubble: noisy pets */}
                <g transform="translate(180, 420)">
                  <rect x={-125} y={-55} width={250} height={110} rx={24} fill="#FFFDF4" stroke={INK} strokeWidth={6} />
                  <text x={0} y={-8} textAnchor="middle" fill="#D92638" fontSize={26} fontWeight={900} fontFamily="system-ui">
                    🐶 MI PERRO ROMPE
                  </text>
                  <text x={0} y={32} textAnchor="middle" fill="#D92638" fontSize={26} fontWeight={900} fontFamily="system-ui">
                    TODO EN CASA...
                  </text>
                </g>

                {/* Gary Dahl Laughing & Having the Million-Dollar Joke */}
                <Stickman
                  id="gary-eureka"
                  outfit="businessSuit"
                  hat="none"
                  pose={{
                    x: 525,
                    y: 745,
                    scale: 0.72,
                    flipX: true,
                    frame: lf,
                    face: { eyes: eureka ? 'happyArc' : 'squint', brows: 'raised', mouth: eureka ? 'bigSmile' : 'smirk' },
                    leftArm: eureka ? { elbow: [-68, -42], hand: [-102, -112], handShape: 'point' } : { elbow: [-48, 16], hand: [-58, 68], handShape: 'round' },
                  }}
                />

                {eureka && (
                  <g transform={`translate(525, 395) scale(${bulbT})`}>
                    <circle cx={0} cy={0} r={85} fill="#FFD54F" opacity={0.25} />
                    <rect x={-145} y={-62} width={290} height={124} rx={24} fill="#18221A" stroke="#FFD54F" strokeWidth={6} />
                    <text x={0} y={-8} textAnchor="middle" fill="#FFD54F" fontSize={28} fontWeight={900} fontFamily="system-ui">
                      💡 “MI MASCOTA
                    </text>
                    <text x={0} y={34} textAnchor="middle" fill="#FFFFFF" fontSize={32} fontWeight={900} fontFamily="system-ui">
                      ES UNA PIEDRA”
                    </text>
                  </g>
                )}
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 3 (packaging): Conveyor Belt — $0.01 Rock → Pet Rock Box + Manual!
            ================================================================ */}
        <SceneCut frame={frame} from={B.packaging.startFrame} to={B.explosion.startFrame} transition="cut">
          {(lf) => {
            const dropT = easeOut(clamp((lf - 35) / 38, 0, 1));
            const manualT = easeOutBack(clamp((lf - 115) / 16, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#pie-bg-gold)" />
                <text x={360} y={168} textAnchor="middle" fill="#FFD54F" fontSize={34} fontWeight={900} fontFamily="system-ui">
                  EL SECRETO: PACKAGING GENIAL 📦
                </text>

                {/* Falling $0.01 Beach Rock into Carrier Box */}
                <g transform={`translate(360, ${lerp(280, 505, dropT)})`}>
                  <ellipse cx={0} cy={0} rx={58} ry={40} fill="#8A909B" stroke={INK} strokeWidth={7} />
                  <text x={0} y={10} textAnchor="middle" fill="#FFF" fontSize={26} fontWeight={900} fontFamily="monospace">
                    $0.01
                  </text>
                </g>

                {/* Iconic Pet Rock Carrier Box with Breathing Holes */}
                <g transform="translate(360, 585)">
                  <rect x={-195} y={-85} width={390} height={210} rx={18} fill="#D9A76A" stroke={INK} strokeWidth={8} />
                  <path d="M -95 -85 L -75 -135 L 75 -135 L 95 -85 Z" fill="#C48F52" stroke={INK} strokeWidth={7} />
                  {/* Breathing holes */}
                  {[-120, -40, 40, 120].map((hx) => (
                    <circle key={hx} cx={hx} cy={-30} r={14} fill="#1E1712" stroke={INK} strokeWidth={4} />
                  ))}
                  <text x={0} y={45} textAnchor="middle" fill={INK} fontSize={44} fontWeight={900} fontFamily="system-ui">
                    PET ROCK ™
                  </text>
                  <text x={0} y={88} textAnchor="middle" fill="#4A2E14" fontSize={22} fontWeight={900} fontFamily="monospace">
                    (CON AGUJEROS PARA RESPIRAR 😂)
                  </text>
                </g>

                {/* Manual de Entrenamiento Pop-up */}
                <g transform={`translate(545, 345) rotate(9) scale(${manualT})`} opacity={manualT}>
                  <rect x={-110} y={-78} width={220} height={156} rx={16} fill="#FFFDF4" stroke={INK} strokeWidth={6} />
                  <text x={0} y={-22} textAnchor="middle" fill="#D92638" fontSize={24} fontWeight={900} fontFamily="system-ui">
                    📖 MANUAL
                  </text>
                  <text x={0} y={14} textAnchor="middle" fill={INK} fontSize={21} fontWeight={800} fontFamily="system-ui">
                    “Cómo entrenar
                  </text>
                  <text x={0} y={42} textAnchor="middle" fill={INK} fontSize={21} fontWeight={800} fontFamily="system-ui">
                    a tu piedra”
                  </text>
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 4 (explosion): $4 Price Tag + 3 Viral Benefits + 1.5M Sold!
            ================================================================ */}
        <SceneCut frame={frame} from={B.explosion.startFrame} to={B.kicker.startFrame} transition="flash">
          {(lf) => {
            const sold = Math.floor(lerp(0, 1500000, easeOut(clamp((lf - 110) / 75, 0, 1))));
            const perks = [
              { label: '✓ NUNCA MUERE', delay: 45 },
              { label: '✓ NO ENSUCIA', delay: 72 },
              { label: '✓ NO PIDE COMIDA', delay: 96 },
            ];
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#pie-bg-green)" />
                {/* Price Badge */}
                <g transform={`translate(360, 225) scale(${easeOutBack(clamp(lf / 16, 0, 1))})`}>
                  <rect x={-230} y={-68} width={460} height={136} rx={26} fill="#FFD54F" stroke={INK} strokeWidth={8} />
                  <text x={0} y={24} textAnchor="middle" fill={INK} fontSize={64} fontWeight={900} fontFamily="system-ui">
                    PRECIO: $4 USD
                  </text>
                </g>

                {/* 3 Kinetic Checklist Cards */}
                {perks.map((p, i) => {
                  const s = easeOutBack(clamp((lf - p.delay) / 14, 0, 1));
                  return (
                    <g key={i} transform={`translate(360, ${380 + i * 108}) scale(${s})`} opacity={s}>
                      <rect x={-260} y={-40} width={520} height={80} rx={20} fill="#142C22" stroke="#3CE398" strokeWidth={5} />
                      <text x={0} y={14} textAnchor="middle" fill="#FFFFFF" fontSize={36} fontWeight={900} fontFamily="system-ui">
                        {p.label}
                      </text>
                    </g>
                  );
                })}

                {/* 1,500,000 Sold Odometer */}
                <rect x={85} y={705} width={550} height={132} rx={26} fill="#0E1B16" stroke="#FFD54F" strokeWidth={6} />
                <text x={360} y={754} textAnchor="middle" fill="#A6F7D0" fontSize={26} fontWeight={900} fontFamily="system-ui">
                  UNIDADES VENDIDAS
                </text>
                <text x={360} y={815} textAnchor="middle" fill="#FFD54F" fontSize={60} fontWeight={900} fontFamily="monospace">
                  {sold.toLocaleString('en-US')} 🔥
                </text>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 5 (kicker): "NO VENDIÓ UNA PIEDRA, VENDIÓ UNA HISTORIA"
            ================================================================ */}
        <SceneCut frame={frame} from={B.kicker.startFrame} to={PIEDRAS_DURATION + 1} transition="zoomOut">
          {(lf) => {
            const rightPop = easeOutBack(clamp((lf - 36) / 16, 0, 1));
            const pollPop = easeOutBack(clamp((lf - 92) / 16, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#pie-bg-gold)" />
                {/* Split Comparison */}
                <rect x={55} y={180} width={285} height={360} rx={26} fill="#25232A" stroke="#7A7A8C" strokeWidth={6} />
                <text x={198} y={248} textAnchor="middle" fill="#AAA" fontSize={28} fontWeight={900} fontFamily="system-ui">
                  ❌ PRODUCTO
                </text>
                <ellipse cx={198} cy={355} rx={68} ry={46} fill="#8A909B" stroke={INK} strokeWidth={7} />
                <text x={198} y={480} textAnchor="middle" fill="#CCC" fontSize={44} fontWeight={900} fontFamily="monospace">
                  $0.01
                </text>

                <g transform={`translate(522, 360) scale(${rightPop})`} opacity={rightPop}>
                  <rect x={-142} y={-180} width={285} height={360} rx={26} fill="#1F2E22" stroke="#FFD54F" strokeWidth={7} />
                  <text x={0} y={-112} textAnchor="middle" fill="#FFD54F" fontSize={28} fontWeight={900} fontFamily="system-ui">
                    ✅ HISTORIA
                  </text>
                  <text x={0} y={18} textAnchor="middle" fontSize={88}>
                    📦✨
                  </text>
                  <text x={0} y={120} textAnchor="middle" fill="#3CE398" fontSize={44} fontWeight={900} fontFamily="monospace">
                    $15M
                  </text>
                </g>

                {/* Engagement Question Card */}
                <g transform={`translate(360, 710) scale(${pollPop})`} opacity={pollPop}>
                  <rect x={-285} y={-92} width={570} height={184} rx={28} fill="#18121E" stroke="#FFD54F" strokeWidth={6} />
                  <text x={0} y={-18} textAnchor="middle" fill="#FFFFFF" fontSize={36} fontWeight={900} fontFamily="system-ui">
                    ¿TÚ COMPRARÍAS UNA? 🤔
                  </text>
                  <text x={0} y={44} textAnchor="middle" fill="#FFD54F" fontSize={30} fontWeight={800} fontFamily="system-ui">
                    GENIO DEL MARKETING vs. LOCURA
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
      <CinemaFXLayer camZoom={1.06} particles="fireflies" particleColor="#FFD54F" particleCount={10} foregroundBokeh halation={0.16} chromaticEdge={0.08} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
      {showSubtitles && <Subtitles cues={PIEDRAS_SUBTITLES} y={1088} fontSize={44} />}
    </div>
  );
};
