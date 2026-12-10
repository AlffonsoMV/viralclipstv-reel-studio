import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import { Stickman } from '../../assets';
import {
  ANTON,
  ChapterTicks,
  CinemaFXLayer,
  Confetti,
  Counter,
  DateBadge,
  GridBG,
  ImpactFlash,
  KineticText,
  MONTSERRAT,
  NoiseDots,
  PunchStage,
  RadialBG,
  Shockwave,
  Sparks,
  SpeedLines,
  Stamp,
  SunburstBG,
  TURBO_INK,
  TurboShot,
  TurboSubtitles,
  VIEW_H,
  VIEW_W,
  Watermark,
  breathe,
  clamp,
  easeOut,
  easeOutBack,
  highlightFrames,
  lerp,
  pop,
  prog,
} from '../../engine';
import { MANDEL_BEATS, MANDEL_DURATION, MANDEL_SUBTITLES } from './subtitles';

export interface GanoLaLoteria14VecesProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const B = MANDEL_BEATS;
const PUNCHES = highlightFrames(MANDEL_SUBTITLES);
const SHAKES = [
  B.hook.startFrame + 32,
  B.romania.startFrame + 8,
  B.twist.startFrame + 88,
  B.jackpot.startFrame + 6,
  B.rules.startFrame + 34,
];

/** Glossy numbered lottery ball. */
const LottoBall: React.FC<{ x: number; y: number; n: string; r?: number; color?: string }> = ({
  x,
  y,
  n,
  r = 46,
  color = '#FFD54F',
}) => (
  <g transform={`translate(${x}, ${y})`}>
    <circle cx={0} cy={0} r={r} fill={color} stroke={TURBO_INK} strokeWidth={7} />
    <circle cx={0} cy={0} r={r * 0.62} fill="#FFFFFF" stroke={TURBO_INK} strokeWidth={4} />
    <text x={0} y={r * 0.24} textAnchor="middle" fontFamily={ANTON} fontSize={r * 0.78} fill={TURBO_INK}>
      {n}
    </text>
  </g>
);

export const GanoLaLoteria14Veces: React.FC<GanoLaLoteria14VecesProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
}) => {
  const frame = useCurrentFrame();
  const kickerMid = B.kicker.startFrame + 76;

  const chapterBounds = [
    0,
    B.who.startFrame,
    B.flaw.startFrame,
    B.romania.startFrame,
    B.virginia.startFrame,
    B.warehouse.startFrame,
    B.jackpot.startFrame,
    MANDEL_DURATION,
  ];

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#091612' }}>
      <Audio src={staticFile('videos/gano-la-loteria-14-veces/audio.m4a')} volume={0.96} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <PunchStage frame={frame} punches={PUNCHES} shakes={SHAKES} punchAmp={0.048} shakeAmp={19}>
          {/* 1. HOOK — Won the Lottery 14 Times with Math */}
          <TurboShot frame={frame} from={0} to={B.who.startFrame} transition="punch" drift={0.09} bg="#0A2117">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={520} colorA="#0A2418" colorB="#123D29" rays={16} speed={0.6} />
                {/* Orbiting lottery balls */}
                {['07', '14', '27', '42', '01', '19'].map((n, i) => {
                  const a = (i / 6) * Math.PI * 2 + lf * 0.04;
                  const bx = 360 + Math.cos(a) * 230;
                  const by = 540 + Math.sin(a) * 185;
                  return (
                    <LottoBall
                      key={n}
                      x={bx}
                      y={by}
                      n={n}
                      r={44}
                      color={i % 2 === 0 ? '#FFD54F' : '#5CE1E6'}
                    />
                  );
                })}
                {/* Giant center 14X badge */}
                <g transform={`translate(360, 540) scale(${pop(lf, 8, 10)})`}>
                  <circle cx={0} cy={0} r={136} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={10} />
                  <circle cx={0} cy={0} r={96} fill="#FFFFFF" stroke={TURBO_INK} strokeWidth={6} />
                  <text x={0} y={40} textAnchor="middle" fontFamily={ANTON} fontSize={122} fill={TURBO_INK}>
                    14X
                  </text>
                </g>
                <KineticText lf={lf} text="GANÓ LA LOTERÍA" y={225} size={78} color="#FFFFFF" at={2} entry="slam" />
                <Stamp lf={lf} at={32} text="MATEMÁTICAS" x={360} y={785} color="#69F0AE" size={76} rotate={-6} />
                <Shockwave lf={lf} at={32} x={360} y={540} color="#FFD54F" maxR={480} />
              </g>
            )}
          </TurboShot>

          {/* 2. WHO — Stefan Mandel, Romanian Economist */}
          <TurboShot frame={frame} from={B.who.startFrame} to={B.flaw.startFrame} transition="whipLeft" drift={0.07} bg="#161820">
            {(lf) => (
              <g>
                <RadialBG id="mn-who" inner="#2C3140" outer="#0E1016" />
                <DateBadge lf={lf} text="STEFAN MANDEL · RUMANÍA" y={195} color="#FFD54F" />
                <Stickman
                  id="mandel-who"
                  outfit="professorTweed"
                  hat="none"
                  pose={{
                    x: 265,
                    y: 785 + breathe(lf, 0.16, 3),
                    scale: 0.98,
                    frame: lf,
                    face: { eyes: 'sad', brows: 'sad', mouth: 'frown', glasses: true },
                  }}
                />
                {/* Tiny paycheck card */}
                <g transform={`translate(515, 530) rotate(5) scale(${pop(lf, 24, 10)})`}>
                  <rect x={-145} y={-85} width={290} height={170} rx={18} fill="#F2EAD5" stroke={TURBO_INK} strokeWidth={8} />
                  <text x={0} y={-25} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={24} fill="#555">
                    SUELDO MENSUAL
                  </text>
                  <text x={0} y={42} textAnchor="middle" fontFamily={ANTON} fontSize={74} fill="#D92638">
                    $88
                  </text>
                </g>
              </g>
            )}
          </TurboShot>

          {/* 3. FLAW — Buy EVERY Combination = 100% Guaranteed Win */}
          <TurboShot frame={frame} from={B.flaw.startFrame} to={B.rule.startFrame} transition="glitch" drift={0.08} bg="#0A1926">
            {(lf) => {
              const filled = Math.floor(prog(lf, 10, 60) * 25);
              return (
                <g>
                  <GridBG lf={lf} bg="#081826" color="#1B496E" />
                  <KineticText lf={lf} text="EL FALLO DEL SISTEMA" y={215} size={64} color="#5CE1E6" at={2} entry="slam" />
                  {/* 5x5 matrix of all combinations lighting up 100% */}
                  <g transform="translate(150, 310)">
                    {Array.from({ length: 25 }).map((_, i) => {
                      const col = i % 5;
                      const row = Math.floor(i / 5);
                      const on = i < filled;
                      const isWinner = i === 17 && filled >= 25;
                      return (
                        <rect
                          key={i}
                          x={col * 86}
                          y={row * 86}
                          width={74}
                          height={74}
                          rx={12}
                          fill={isWinner ? '#FFD54F' : on ? '#3CE398' : '#16293D'}
                          stroke={TURBO_INK}
                          strokeWidth={5}
                        />
                      );
                    })}
                  </g>
                  <Stamp lf={lf} at={64} text="100% SEGURO" x={360} y={810} color="#69F0AE" size={76} rotate={-4} />
                </g>
              );
            }}
          </TurboShot>

          {/* 4. RULE — Jackpot >> Cost of All Tickets */}
          <TurboShot frame={frame} from={B.rule.startFrame} to={B.romania.startFrame} transition="whipUp" drift={0.07} bg="#121E18">
            {(lf) => {
              const tilt = lerp(0, 14, prog(lf, 18, 22, easeOutBack));
              return (
                <g>
                  <RadialBG id="mn-rule" inner="#1D3D2B" outer="#0B140F" />
                  <KineticText lf={lf} text="LA REGLA DE ORO" y={215} size={72} color="#FFD54F" at={2} entry="pop" />
                  {/* Balance scale tilting heavily toward JACKPOT */}
                  <g transform="translate(360, 580)">
                    <polygon points="0,-20 -55,155 55,155" fill="#46586B" stroke={TURBO_INK} strokeWidth={8} />
                    <g transform={`rotate(${tilt})`}>
                      <rect x={-260} y={-14} width={520} height={28} rx={12} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={7} />
                      {/* Left pan: ticket cost */}
                      <rect x={-265} y={-130} width={170} height={106} rx={18} fill="#FF5D73" stroke={TURBO_INK} strokeWidth={7} />
                      <text x={-180} y={-80} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={22} fill="#FFFFFF">
                        BOLETOS
                      </text>
                      <text x={-180} y={-40} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill="#FFFFFF">
                        $7M
                      </text>
                      {/* Right pan: huge jackpot */}
                      <rect x={75} y={-185} width={200} height={160} rx={22} fill="#3CE398" stroke={TURBO_INK} strokeWidth={8} />
                      <text x={175} y={-122} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={26} fill={TURBO_INK}>
                        BOTE
                      </text>
                      <text x={175} y={-55} textAnchor="middle" fontFamily={ANTON} fontSize={68} fill={TURBO_INK}>
                        $27M
                      </text>
                    </g>
                  </g>
                  <KineticText lf={lf} text="BOTE > COSTE = BENEFICIO" y={830} size={48} color="#69F0AE" at={34} entry="pop" />
                </g>
              );
            }}
          </TurboShot>

          {/* 5. ROMANIA -> AUSTRALIA — Syndicate of Investors */}
          <TurboShot frame={frame} from={B.romania.startFrame} to={B.streak.startFrame} transition="whipRight" drift={0.08} bg="#0E1B2B">
            {(lf) => {
              const flyT = prog(lf, 10, 48, easeOut);
              return (
                <g>
                  <GridBG lf={lf} bg="#0D1A2B" color="#1E3F66" />
                  <KineticText lf={lf} text="RUMANÍA ──▶ AUSTRALIA" y={230} size={58} color="#FFD54F" at={4} entry="slam" />
                  {/* Curved flight path */}
                  <path d="M 110 470 Q 360 280 610 470" fill="none" stroke="#5CE1E6" strokeWidth={8} strokeDasharray="16 12" />
                  <circle cx={lerp(110, 610, flyT)} cy={470 - Math.sin(flyT * Math.PI) * 95} r={20} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={5} />
                  {/* Investor syndicate ring */}
                  <g transform={`translate(360, 675) scale(${pop(lf, 36, 10)})`}>
                    <rect x={-260} y={-110} width={520} height={220} rx={24} fill="#142942" stroke="#69F0AE" strokeWidth={7} />
                    <text x={0} y={-20} textAnchor="middle" fontFamily={ANTON} fontSize={78} fill="#69F0AE">
                      +2,500
                    </text>
                    <text x={0} y={48} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={32} fill="#FFFFFF">
                      INVERSORES EN SU FONDO
                    </text>
                  </g>
                </g>
              );
            }}
          </TurboShot>

          {/* 6. STREAK — Winning Again & Again (1 -> 13) */}
          <TurboShot frame={frame} from={B.streak.startFrame} to={B.virginia.startFrame} transition="punch" drift={0.11} bg="#0B2418">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={520} colorA="#0B2418" colorB="#14452E" rays={16} speed={0.9} />
                <Confetti lf={lf} at={0} colors={['#FFD54F', '#69F0AE', '#FFFFFF']} />
                <KineticText lf={lf} text="RACHA IMPARABLE" y={240} size={74} color="#FFD54F" at={2} entry="slam" />
                <Counter lf={lf} from={1} to={13} start={6} len={64} y={575} size={240} color="#69F0AE" suffix="X" />
                <Stamp lf={lf} at={46} text="¡OTRA VEZ!" x={360} y={760} color="#FFD54F" size={78} rotate={-7} />
              </g>
            )}
          </TurboShot>

          {/* 7. VIRGINIA 1992 — The Final Heist */}
          <TurboShot frame={frame} from={B.virginia.startFrame} to={B.numbers.startFrame} transition="flash" drift={0.09} bg="#1B1026">
            {(lf) => (
              <g>
                <RadialBG id="mn-vir" inner="#421F5E" outer="#100818" />
                <SpeedLines lf={lf} cy={540} color="#FFD54F" opacity={0.28} inner={220} />
                <DateBadge lf={lf} text="1992 · VIRGINIA, EE. UU." y={215} color="#FF2E4D" textColor="#FFFFFF" />
                <KineticText lf={lf} text="EL GOLPE FINAL" y={420} size={104} color="#FFD54F" at={10} entry="slam" />
                <g transform={`translate(360, 650) scale(${pop(lf, 26, 10)})`}>
                  <rect x={-265} y={-105} width={530} height={210} rx={26} fill="#1E132E" stroke="#5CE1E6" strokeWidth={8} />
                  <text x={0} y={-20} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={32} fill="#5CE1E6">
                    LOTERÍA DE VIRGINIA
                  </text>
                  <text x={0} y={56} textAnchor="middle" fontFamily={ANTON} fontSize={78} fill="#FFFFFF">
                    OBJETIVO #14
                  </text>
                </g>
              </g>
            )}
          </TurboShot>

          {/* 8. NUMBERS — 7M Combinations x $1 vs $27M Jackpot */}
          <TurboShot frame={frame} from={B.numbers.startFrame} to={B.warehouse.startFrame} transition="whipLeft" drift={0.07} bg="#0E1722">
            {(lf) => (
              <g>
                <GridBG lf={lf} bg="#0B1520" color="#1B3C5E" />
                <g transform={`translate(360, 320) scale(${pop(lf, 4, 10)})`}>
                  <rect x={-275} y={-110} width={550} height={220} rx={24} fill="#142336" stroke="#5CE1E6" strokeWidth={7} />
                  <text x={0} y={-40} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={28} fill="#8CC8FF">
                    COMBINACIONES ($1 CADA UNA)
                  </text>
                  <Counter lf={lf} from={0} to={7000000} start={8} len={44} x={0} y={56} size={92} color="#FFFFFF" />
                </g>
                <g transform={`translate(360, 645) scale(${pop(lf, 54, 10)})`}>
                  <rect x={-275} y={-125} width={550} height={250} rx={26} fill="#0F2E1E" stroke="#69F0AE" strokeWidth={9} />
                  <text x={0} y={-45} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={32} fill="#69F0AE">
                    BOTE ACUMULADO
                  </text>
                  <Counter lf={lf} from={0} to={27000000} start={58} len={44} x={0} y={65} size={98} color="#FFD54F" prefix="$" />
                </g>
              </g>
            )}
          </TurboShot>

          {/* 9. WAREHOUSE — Printing Millions of Tickets & Buying Across Stores */}
          <TurboShot frame={frame} from={B.warehouse.startFrame} to={B.twist.startFrame} transition="slideUp" drift={0.08} bg="#1A1822">
            {(lf) => (
              <g>
                <RadialBG id="mn-wh" inner="#342E4A" outer="#100E16" />
                <KineticText lf={lf} text="IMPRENTA 24/7" y={215} size={82} color="#FFD54F" at={2} entry="slam" />
                {/* Falling stream of printed tickets */}
                {Array.from({ length: 14 }).map((_, i) => {
                  const y = ((lf * 16 + i * 95) % 680) + 250;
                  const x = 120 + (i % 4) * 160;
                  return (
                    <g key={i} transform={`translate(${x}, ${y}) rotate(${(i % 2 ? 1 : -1) * 8})`}>
                      <rect x={-55} y={-32} width={110} height={64} rx={8} fill="#FFFDF4" stroke={TURBO_INK} strokeWidth={5} />
                      <line x1={-36} y1={-10} x2={36} y2={-10} stroke="#D92638" strokeWidth={5} />
                      <line x1={-36} y1={10} x2={22} y2={10} stroke="#444" strokeWidth={5} />
                    </g>
                  );
                })}
                <DateBadge lf={lf} at={28} text="TIENDAS DE TODO VIRGINIA" y={830} color="#5CE1E6" />
              </g>
            )}
          </TurboShot>

          {/* 10. TWIST — Ran Out of Time... Still Had the Winning Ticket! */}
          <TurboShot frame={frame} from={B.twist.startFrame} to={B.jackpot.startFrame} transition="glitch" drift={0.09} bg="#1E0C12">
            {(lf) => {
              const won = lf >= 88;
              const pct = prog(lf, 4, 42) * 0.72;
              return (
                <g>
                  <RadialBG id="mn-tw" inner={won ? '#1C4D30' : '#4D141F'} outer="#0C070A" />
                  <KineticText
                    lf={lf}
                    text={won ? '¡PERO DA IGUAL!' : 'SE ACABÓ EL TIEMPO'}
                    y={230}
                    size={76}
                    color={won ? '#69F0AE' : '#FF5D73'}
                    at={2}
                    entry="slam"
                  />
                  {/* Progress bar stalling at 5M / 7M */}
                  <rect x={90} y={350} width={540} height={74} rx={20} fill="#141820" stroke="#FFFFFF" strokeWidth={6} />
                  <rect x={98} y={358} width={524 * pct} height={58} rx={14} fill={won ? '#3CE398' : '#FF3B4E'} />
                  <text x={360} y={402} textAnchor="middle" fontFamily={ANTON} fontSize={40} fill="#FFFFFF">
                    5M / 7M BOLETOS
                  </text>
                  {won && (
                    <g transform={`translate(360, 625) scale(${pop(lf, 88, 10)})`}>
                      <rect x={-250} y={-115} width={500} height={230} rx={24} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={10} />
                      <text x={0} y={-20} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={32} fill={TURBO_INK}>
                        BOLETO GANADOR:
                      </text>
                      <text x={0} y={62} textAnchor="middle" fontFamily={ANTON} fontSize={88} fill="#145C32">
                        ¡ES SUYO! ✓
                      </text>
                    </g>
                  )}
                  <Shockwave lf={lf} at={88} x={360} y={625} color="#FFD54F" maxR={520} />
                  <ImpactFlash lf={lf} at={88} color="#FFD54F" len={10} max={0.55} />
                </g>
              );
            }}
          </TurboShot>

          {/* 11. JACKPOT — $27,000,000 Explosion */}
          <TurboShot frame={frame} from={B.jackpot.startFrame} to={B.rules.startFrame} transition="punch" drift={0.12} bg="#0C2618">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={520} colorA="#0C2919" colorB="#184D30" rays={18} speed={1.1} />
                <Confetti lf={lf} at={0} count={44} colors={['#FFD54F', '#69F0AE', '#FFFFFF', '#5CE1E6']} />
                <KineticText lf={lf} text="$27,000,000" y={520} size={126} color="#FFD54F" at={2} entry="slam" />
                <KineticText lf={lf} text="JACKPOT" y={360} size={92} color="#69F0AE" at={0} entry="pop" />
                <Shockwave lf={lf} at={6} x={360} y={500} color="#FFD54F" maxR={600} width={26} />
              </g>
            )}
          </TurboShot>

          {/* 12. RULES — Lotteries Changed the Rules Forever */}
          <TurboShot frame={frame} from={B.rules.startFrame} to={B.kicker.startFrame} transition="whipRight" drift={0.07} bg="#1A1218">
            {(lf) => (
              <g>
                <RadialBG id="mn-rl" inner="#3D1C2A" outer="#10090E" />
                <g transform={`translate(360, 505) scale(${pop(lf, 4, 10)})`}>
                  <rect x={-260} y={-210} width={520} height={420} rx={22} fill="#FAF2DC" stroke={TURBO_INK} strokeWidth={9} />
                  <text x={0} y={-130} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill={TURBO_INK}>
                    NUEVAS LEYES DE LOTERÍA
                  </text>
                  <line x1={-215} y1={-105} x2={215} y2={-105} stroke={TURBO_INK} strokeWidth={5} />
                  <text x={0} y={-35} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={30} fill="#B81D24">
                    ❌ PROHIBIDO IMPRIMIR BOLETOS
                  </text>
                  <text x={0} y={25} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={30} fill="#B81D24">
                    ❌ PROHIBIDO COMPRAS MASIVAS
                  </text>
                </g>
                <Stamp lf={lf} at={34} text="PARCHEADO" x={360} y={645} color="#D92638" size={82} rotate={-9} />
              </g>
            )}
          </TurboShot>

          {/* 13A. KICKER PART 1 — Retired on a Pacific Island */}
          <TurboShot frame={frame} from={B.kicker.startFrame} to={kickerMid} transition="slideUp" drift={0.07} bg="#0E2E3D">
            {(lf) => (
              <g>
                <RadialBG id="mn-isl" inner="#1C6B8A" outer="#0B2433" />
                <circle cx={560} cy={270} r={84} fill="#FFE066" />
                {/* Island sand & ocean */}
                <rect x={0} y={760} width={VIEW_W} height={520} fill="#1480A8" />
                <ellipse cx={360} cy={800} rx={290} ry={85} fill="#F2D07E" stroke={TURBO_INK} strokeWidth={7} />
                <Stickman
                  id="mandel-beach"
                  outfit="casualTee"
                  hat="none"
                  outfitColor="#FF7B54"
                  pose={{
                    x: 360,
                    y: 730 + breathe(lf, 0.18, 4),
                    scale: 0.94,
                    frame: lf,
                    face: { eyes: 'happyArc', brows: 'raised', mouth: 'bigSmile', glasses: true },
                    rightArm: { elbow: [74, -20], hand: [115, -75], handShape: 'thumbsUp' },
                  }}
                />
                <DateBadge lf={lf} text="ISLA DEL PACÍFICO 🌴" y={215} color="#FFD54F" />
              </g>
            )}
          </TurboShot>

          {/* 13B. KICKER POLL — Trampa vs Genialidad */}
          <TurboShot frame={frame} from={kickerMid} to={MANDEL_DURATION + 1} transition="punch" drift={0.05} bg="#0E0C18">
            {(lf) => (
              <g>
                <rect x={0} y={0} width={360} height={VIEW_H} fill="#631626" />
                <rect x={360} y={0} width={360} height={VIEW_H} fill="#124A34" />
                <line x1={360} y1={0} x2={360} y2={VIEW_H} stroke="#FFD54F" strokeWidth={10} />
                <KineticText lf={lf} text="TRAMPA" x={180} y={540} size={82} color="#FF5D73" at={4} entry="pop" />
                <KineticText lf={lf} text="GENIALIDAD" x={540} y={540} size={66} color="#69F0AE" at={10} entry="pop" />
                <circle cx={360} cy={510} r={54} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={8} />
                <text x={360} y={530} textAnchor="middle" fontFamily={ANTON} fontSize={52} fill={TURBO_INK}>
                  O
                </text>
                <KineticText lf={lf} text="¿TÚ QUÉ OPINAS? 👇" y={265} size={58} color="#FFFFFF" at={2} entry="drop" />
              </g>
            )}
          </TurboShot>
        </PunchStage>

        <ChapterTicks frame={frame} boundaries={chapterBounds} y={64} color="#69F0AE" />
      </svg>

      <CinemaFXLayer camZoom={1.06} particles="pollen" particleColor="#69F0AE" particleCount={10} halation={0.14} chromaticEdge={0.08} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={88} opacity={0.72} />}
      {showSubtitles && <TurboSubtitles cues={MANDEL_SUBTITLES} y={1020} fontSize={54} highlightPill="#00B86B" />}
    </div>
  );
};
