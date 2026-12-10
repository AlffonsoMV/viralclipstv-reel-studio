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
import { TORNILLO_BEATS, TORNILLO_DURATION, TORNILLO_SUBTITLES } from './subtitles';

export interface ElTornilloDeDiezMilProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const INK = PALETTE.ink;
const B = TORNILLO_BEATS;

/**
 * "EL TORNILLO DE $10,000" — v2 Kinetic Multi-Scene Edition (@unminutodeporques style)
 * 7 completely distinct scenes synced to every spoken beat — active acting & macro prop shots:
 *   Scene 1 (hook): Macro chalk hand drawing a glowing white "X" + $10,000 stamp slam!
 *   Scene 2 (problem): Giant Ford Factory Turbine stalling & smoking + red money drain counter (-$10,000/min)!
 *   Scene 3 (arrival): Steinmetz walks briskly in, leans ear to turbine listening, then draws the chalk X!
 *   Scene 4 (fixed): Macro coil closeup ("16 ESPIRAS" cut) → Turbine roars back to life with golden sparks!
 *   Scene 5 (invoiceShock): Macro invoice "$10,000" slams onto Henry Ford's desk + Ford furious close-up!
 *   Scene 6 (twist): Giant itemized receipt split-reveal: "Marca de tiza: $1" vs "Saber dónde: $9,999"!
 *   Scene 7 (kicker): Ford smiling & stamping "PAGADO ✓" + punchy takeaway card ("Cobra por lo que sabes")!
 */
export const ElTornilloDeDiezMil: React.FC<ElTornilloDeDiezMilProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();

  const isAlert = frame >= B.problem.startFrame && frame < B.fixed.startFrame;
  const isRoar = frame >= B.fixed.startFrame && frame < B.invoiceShock.startFrame;
  const rtxLights: RtxLight[] = [
    {
      x: 360,
      y: 440,
      color: isAlert ? [1.0, 0.36, 0.28] : isRoar ? [1.0, 0.84, 0.38] : [0.95, 0.82, 0.56],
      intensity: 0.88,
      radius: 740,
    },
  ];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#111018' }}>
      <Audio src={staticFile('videos/el-tornillo-de-diez-mil/audio.m4a')} volume={0.95} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <defs>
          <radialGradient id="tor-bg-dark" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#262336" />
            <stop offset="100%" stopColor="#0E0D15" />
          </radialGradient>
          <radialGradient id="tor-bg-red" cx="50%" cy="42%" r="68%">
            <stop offset="0%" stopColor="#3B151B" />
            <stop offset="100%" stopColor="#12090C" />
          </radialGradient>
          <radialGradient id="tor-bg-gold" cx="50%" cy="42%" r="68%">
            <stop offset="0%" stopColor="#3A2D16" />
            <stop offset="100%" stopColor="#110E0A" />
          </radialGradient>
          <linearGradient id="tor-steel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6D7A8E" />
            <stop offset="50%" stopColor="#465063" />
            <stop offset="100%" stopColor="#2A303D" />
          </linearGradient>
        </defs>

        {/* ================================================================
            SCENE 1 (hook): Macro Chalk "X" + $10,000 Stamp Slam
            ================================================================ */}
        <SceneCut frame={frame} from={0} to={B.problem.startFrame} transition="zoomIn">
          {(lf) => {
            const x1 = clamp((lf - 18) / 22, 0, 1);
            const x2 = clamp((lf - 44) / 22, 0, 1);
            const stampT = easeOutBack(clamp((lf - 72) / 14, 0, 1));
            const shake = lf >= 72 && lf < 84 ? Math.sin(lf * 3.8) * 9 : 0;
            return (
              <g transform={`translate(${shake}, 0)`}>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#tor-bg-dark)" />
                {/* Macro riveted steel plate */}
                <rect x={60} y={240} width={600} height={580} rx={26} fill="url(#tor-steel)" stroke={INK} strokeWidth={8} />
                {[
                  [95, 275], [625, 275], [95, 785], [625, 785],
                  [95, 530], [625, 530],
                ].map(([rx, ry], i) => (
                  <circle key={i} cx={rx} cy={ry} r={12} fill="#8A97AB" stroke={INK} strokeWidth={4} />
                ))}
                {/* Chalk X drawn stroke by stroke */}
                <line
                  x1={230}
                  y1={370}
                  x2={lerp(230, 490, easeOut(x1))}
                  y2={lerp(370, 630, easeOut(x1))}
                  stroke="#FFFDF4"
                  strokeWidth={28}
                  strokeLinecap="round"
                  opacity={x1 > 0 ? 0.96 : 0}
                />
                <line
                  x1={490}
                  y1={370}
                  x2={lerp(490, 230, easeOut(x2))}
                  y2={lerp(370, 630, easeOut(x2))}
                  stroke="#FFFDF4"
                  strokeWidth={28}
                  strokeLinecap="round"
                  opacity={x2 > 0 ? 0.96 : 0}
                />
                {/* Chalk stick moving along the strokes */}
                {x1 > 0 && x2 < 1 && (
                  <g
                    transform={`translate(${
                      x1 < 1 ? lerp(230, 490, easeOut(x1)) : lerp(490, 230, easeOut(x2))
                    }, ${
                      x1 < 1 ? lerp(370, 630, easeOut(x1)) : lerp(370, 630, easeOut(x2))
                    }) rotate(-32)`}
                  >
                    <rect x={0} y={-14} width={92} height={28} rx={6} fill="#FAF7EC" stroke={INK} strokeWidth={5} />
                    <rect x={62} y={-14} width={22} height={28} fill="#E5C07B" opacity={0.45} />
                  </g>
                )}

                {/* $10,000 Golden Price Tag Slam */}
                {lf >= 72 && (
                  <g transform={`translate(360, 720) rotate(-7) scale(${lerp(2.2, 1, stampT)})`}>
                    <rect x={-210} y={-68} width={420} height={136} rx={22} fill="#FFD54F" stroke={INK} strokeWidth={9} />
                    <text x={0} y={24} textAnchor="middle" fill={INK} fontSize={78} fontWeight={900} fontFamily="system-ui">
                      $10,000
                    </text>
                  </g>
                )}

                <rect x={140} y={132} width={440} height={58} rx={29} fill="#211D30" stroke="#FFD54F" strokeWidth={3.5} />
                <text x={360} y={170} textAnchor="middle" fill="#FFD54F" fontSize={27} fontWeight={900} fontFamily="system-ui">
                  UNA RAYA DE TIZA = $10,000
                </text>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 2 (problem): Giant Ford Turbine Stalling + Money Drain
            ================================================================ */}
        <SceneCut frame={frame} from={B.problem.startFrame} to={B.arrival.startFrame} transition="flash">
          {(lf, dur) => {
            const stallSpin = lf < 45 ? lf * (1 - lf / 90) * 8 : 45 * 0.5 * 8;
            const alarmPulse = 0.5 + 0.5 * Math.sin(lf * 0.32);
            const lostMoney = Math.floor(lerp(500, 48000, clamp(lf / dur, 0, 1)));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#tor-bg-red)" />
                {/* Flashing red emergency siren */}
                <circle cx={360} cy={175} r={72 + alarmPulse * 24} fill="#FF3B4E" opacity={0.18 + alarmPulse * 0.2} />
                <rect x={315} y={145} width={90} height={54} rx={22} fill="#FF3B4E" stroke={INK} strokeWidth={6} />
                <text x={360} y={258} textAnchor="middle" fill="#FF7B89" fontSize={32} fontWeight={900} fontFamily="system-ui">
                  FÁBRICA FORD — PARADA TOTAL
                </text>

                {/* Giant Stalled Turbine */}
                <g transform="translate(360, 525)">
                  <rect x={-230} y={-155} width={460} height={310} rx={36} fill="url(#tor-steel)" stroke={INK} strokeWidth={9} />
                  <circle cx={0} cy={0} r={126} fill="#1B202B" stroke={INK} strokeWidth={8} />
                  <g transform={`rotate(${stallSpin})`}>
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                      <rect
                        key={a}
                        x={-15}
                        y={-110}
                        width={30}
                        height={220}
                        rx={8}
                        fill="#8A99B0"
                        stroke={INK}
                        strokeWidth={4}
                        transform={`rotate(${a})`}
                      />
                    ))}
                    <circle cx={0} cy={0} r={34} fill="#FF4B5C" stroke={INK} strokeWidth={6} />
                  </g>
                  {/* Rising smoke puffs */}
                  {[0, 1, 2, 3].map((i) => {
                    const p = ((lf + i * 28) % 90) / 90;
                    return (
                      <circle
                        key={i}
                        cx={-70 + i * 48 + Math.sin(p * 6) * 18}
                        cy={-160 - p * 140}
                        r={22 + p * 36}
                        fill="#5A5E70"
                        opacity={(1 - p) * 0.65}
                      />
                    );
                  })}
                </g>

                {/* Bleeding Money Counter */}
                <rect x={110} y={735} width={500} height={112} rx={24} fill="#1A0B10" stroke="#FF4B5C" strokeWidth={5} />
                <text x={360} y={778} textAnchor="middle" fill="#FFA8B2" fontSize={22} fontWeight={800} fontFamily="system-ui">
                  PÉRDIDAS EN TIEMPO REAL
                </text>
                <text x={360} y={828} textAnchor="middle" fill="#FF4B5C" fontSize={52} fontWeight={900} fontFamily="monospace">
                  -${lostMoney.toLocaleString('en-US')}
                </text>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 3 (arrival): Steinmetz Walks In, Listens & Marks the X!
            ================================================================ */}
        <SceneCut frame={frame} from={B.arrival.startFrame} to={B.fixed.startFrame} transition="slideUp">
          {(lf) => {
            const walkT = clamp(lf / 55, 0, 1);
            const steinX = lerp(-40, 225, easeOut(walkT));
            const walkCycle = walkT < 1 ? Math.sin(lf * 0.45) : 0;
            const isListening = lf >= 55 && lf < 145;
            const isMarking = lf >= 145;
            const markT = clamp((lf - 145) / 36, 0, 1);
            const timerSec = Math.min(10, Math.floor(clamp((lf - 55) / 9, 0, 10)));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#tor-bg-dark)" />
                {/* Factory Floor */}
                <rect x={0} y={860} width={VIEW_W} height={420} fill="#1B1926" stroke={INK} strokeWidth={6} />

                {/* Turbine Side Wall on Right */}
                <rect x={390} y={280} width={360} height={585} rx={22} fill="url(#tor-steel)" stroke={INK} strokeWidth={8} />
                {[330, 480, 630, 780].map((ry) => (
                  <circle key={ry} cx={426} cy={ry} r={10} fill="#95A4B8" stroke={INK} strokeWidth={3.5} />
                ))}

                {/* Acoustic sound waves while listening */}
                {isListening &&
                  [0, 1, 2].map((i) => {
                    const p = ((lf + i * 16) % 48) / 48;
                    return (
                      <path
                        key={i}
                        d={`M ${395 - p * 90} ${480 - p * 45} Q ${365 - p * 110} 540 ${395 - p * 90} ${600 + p * 45}`}
                        fill="none"
                        stroke="#66E0FF"
                        strokeWidth={6}
                        opacity={(1 - p) * 0.85}
                      />
                    );
                  })}

                {/* Glowing Chalk X on the turbine */}
                {isMarking && (
                  <g transform="translate(495, 535)">
                    <line
                      x1={-46}
                      y1={-46}
                      x2={lerp(-46, 46, clamp(markT * 2, 0, 1))}
                      y2={lerp(-46, 46, clamp(markT * 2, 0, 1))}
                      stroke="#FFFFFF"
                      strokeWidth={18}
                      strokeLinecap="round"
                    />
                    {markT > 0.5 && (
                      <line
                        x1={46}
                        y1={-46}
                        x2={lerp(46, -46, clamp((markT - 0.5) * 2, 0, 1))}
                        y2={lerp(-46, 46, clamp((markT - 0.5) * 2, 0, 1))}
                        stroke="#FFFFFF"
                        strokeWidth={18}
                        strokeLinecap="round"
                      />
                    )}
                  </g>
                )}

                {/* Active Steinmetz Character (walking → leaning ear → drawing X) */}
                <Stickman
                  id="steinmetz-act"
                  outfit="professorTweed"
                  hat="einsteinHair"
                  pose={{
                    x: steinX,
                    y: 790 + Math.abs(walkCycle) * -14,
                    scale: 0.72,
                    bodyLean: isListening ? 18 : isMarking ? 10 : walkCycle * 6,
                    headTilt: isListening ? 24 : 0,
                    walkPhase: walkT < 1 ? lf * 0.45 : 0,
                    frame: lf,
                    face: {
                      eyes: isMarking ? 'squint' : isListening ? 'sideRight' : 'normal',
                      brows: isListening ? 'furrowed' : 'raised',
                      mouth: isMarking ? 'smirk' : 'flat',
                      glasses: true,
                    },
                    rightArm: isMarking
                      ? { elbow: [78, -22], hand: [168, -68], handShape: 'point' }
                      : isListening
                        ? { elbow: [62, -45], hand: [92, -108], handShape: 'open' }
                        : { elbow: [46, 18], hand: [68, 72], handShape: 'round' },
                    leftArm: { elbow: [-52, 18], hand: [-62, 74], handShape: 'round' },
                  }}
                />

                {/* Top 10-Second Stopwatch Badge */}
                <rect x={175} y={135} width={370} height={68} rx={34} fill="#151424" stroke="#66E0FF" strokeWidth={4} />
                <text x={360} y={180} textAnchor="middle" fill="#66E0FF" fontSize={32} fontWeight={900} fontFamily="monospace">
                  ⏱ ESCUCHANDO: {timerSec}s / 10s
                </text>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 4 (fixed): Macro 16 Coils Cut → Turbine Roars Back to Life!
            ================================================================ */}
        <SceneCut frame={frame} from={B.fixed.startFrame} to={B.invoiceShock.startFrame} transition="zoomIn">
          {(lf) => {
            const cutDone = lf >= 78;
            const spinSpeed = cutDone ? (lf - 78) * 18 : 0;
            const glow = cutDone ? clamp((lf - 78) / 20, 0, 1) : 0;
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill={cutDone ? 'url(#tor-bg-gold)' : 'url(#tor-bg-dark)'} />
                {!cutDone ? (
                  /* Macro Copper Coils Cut */
                  <g transform="translate(360, 520)">
                    <rect x={-260} y={-200} width={520} height={400} rx={30} fill="#1C202E" stroke="#F6C84C" strokeWidth={6} />
                    <text x={0} y={-140} textAnchor="middle" fill="#FFD54F" fontSize={34} fontWeight={900} fontFamily="system-ui">
                      QUITEN 16 ESPIRAS AQUÍ
                    </text>
                    {Array.from({ length: 16 }).map((_, i) => {
                      const removed = lf > 18 + i * 3;
                      const col = i % 8;
                      const row = Math.floor(i / 8);
                      return (
                        <g
                          key={i}
                          transform={`translate(${-190 + col * 54}, ${-45 + row * 105 + (removed ? -28 : 0)})`}
                          opacity={removed ? 0.25 : 1}
                        >
                          <ellipse cx={0} cy={0} rx={18} ry={34} fill="none" stroke="#E88B48" strokeWidth={10} />
                        </g>
                      );
                    })}
                    <text x={0} y={160} textAnchor="middle" fill="#63F5B0" fontSize={28} fontWeight={900} fontFamily="monospace">
                      ESPIRAS RETIRADAS: {Math.min(16, Math.max(0, Math.floor((lf - 15) / 3)))} / 16
                    </text>
                  </g>
                ) : (
                  /* Turbine Roaring Back to Life with Golden Energy */
                  <g transform="translate(360, 520)">
                    <circle cx={0} cy={0} r={240 + Math.sin(lf * 0.6) * 18} fill="#FFD54F" opacity={0.18 * glow} />
                    <rect x={-230} y={-160} width={460} height={320} rx={36} fill="url(#tor-steel)" stroke="#FFD54F" strokeWidth={8} />
                    <circle cx={0} cy={0} r={126} fill="#1B202B" stroke="#FFD54F" strokeWidth={6} />
                    <g transform={`rotate(${spinSpeed})`}>
                      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                        <rect
                          key={a}
                          x={-15}
                          y={-110}
                          width={30}
                          height={220}
                          rx={8}
                          fill="#FFD54F"
                          stroke={INK}
                          strokeWidth={4}
                          transform={`rotate(${a})`}
                        />
                      ))}
                      <circle cx={0} cy={0} r={34} fill="#3CE398" stroke={INK} strokeWidth={6} />
                    </g>
                    <rect x={-190} y={-275} width={380} height={66} rx={33} fill="#162A22" stroke="#3CE398" strokeWidth={4} />
                    <text x={0} y={-232} textAnchor="middle" fill="#3CE398" fontSize={32} fontWeight={900} fontFamily="system-ui">
                      ⚡ 100% OPERATIVA AL INSTANTE
                    </text>
                  </g>
                )}
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 5 (invoiceShock): Invoice Slams + Henry Ford Furious!
            ================================================================ */}
        <SceneCut frame={frame} from={B.invoiceShock.startFrame} to={B.twist.startFrame} transition="flash">
          {(lf) => {
            const slamT = easeOutBack(clamp(lf / 16, 0, 1));
            const shake = lf >= 50 && lf < 85 ? Math.sin(lf * 3.5) * 10 : 0;
            return (
              <g transform={`translate(${shake}, 0)`}>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#tor-bg-red)" />
                {/* Macro Invoice Slamming at Top */}
                <g transform={`translate(360, 345) rotate(-4) scale(${lerp(1.8, 1, slamT)})`}>
                  <rect x={-230} y={-140} width={460} height={280} rx={18} fill="#FFFDF4" stroke={INK} strokeWidth={8} />
                  <text x={0} y={-80} textAnchor="middle" fill="#555" fontSize={26} fontWeight={800} fontFamily="monospace">
                    FACTURA — C. STEINMETZ
                  </text>
                  <line x1={-180} y1={-55} x2={180} y2={-55} stroke="#CCC" strokeWidth={4} />
                  <text x={0} y={35} textAnchor="middle" fill="#D92638" fontSize={84} fontWeight={900} fontFamily="system-ui">
                    $10,000
                  </text>
                  <text x={0} y={96} textAnchor="middle" fill="#333" fontSize={24} fontWeight={800} fontFamily="system-ui">
                    “EXIJO UN DESGLOSE POR ESCRITO”
                  </text>
                </g>

                {/* Furious Henry Ford Close-Up Slamming Hands */}
                <Stickman
                  id="ford-shock"
                  outfit="businessSuit"
                  hat="topHat"
                  pose={{
                    x: 360,
                    y: 880,
                    scale: 0.92,
                    flipX: true,
                    bodyLean: Math.sin(lf * 0.5) * 8,
                    frame: lf,
                    face: { eyes: 'angry', brows: 'furrowed', mouth: 'shoutO', steam: true, redness: 0.45 },
                    leftArm: { elbow: [-74, -22 + Math.sin(lf * 0.8) * 18], hand: [-108, -96 + Math.sin(lf * 0.8) * 20], handShape: 'fist' },
                    rightArm: { elbow: [74, -22 - Math.sin(lf * 0.8) * 18], hand: [108, -96 - Math.sin(lf * 0.8) * 20], handShape: 'fist' },
                  }}
                />
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 6 (twist): Giant Itemized Receipt Split-Reveal ($1 vs $9,999)
            ================================================================ */}
        <SceneCut frame={frame} from={B.twist.startFrame} to={B.kicker.startFrame} transition="slideUp">
          {(lf) => {
            const line1 = easeOutBack(clamp((lf - 22) / 16, 0, 1));
            const line2 = easeOutBack(clamp((lf - 98) / 18, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#tor-bg-gold)" />
                <rect x={68} y={185} width={584} height={680} rx={28} fill="#FFFDF4" stroke={INK} strokeWidth={9} />
                <text x={360} y={258} textAnchor="middle" fill={INK} fontSize={36} fontWeight={900} fontFamily="monospace">
                  DESGLOSE OFICIAL
                </text>
                <line x1={115} y1={286} x2={605} y2={286} stroke={INK} strokeWidth={5} strokeDasharray="10 8" />

                {/* Line 1: Chalk Mark = $1 */}
                <g transform={`translate(360, 410) scale(${line1})`} opacity={line1}>
                  <rect x={-245} y={-78} width={490} height={156} rx={20} fill="#F0EEE6" stroke={INK} strokeWidth={5} />
                  <text x={-210} y={-14} fill="#444" fontSize={28} fontWeight={800} fontFamily="system-ui">
                    1. Hacer marca de tiza
                  </text>
                  <text x={-210} y={48} fill={INK} fontSize={62} fontWeight={900} fontFamily="monospace">
                    $1.00
                  </text>
                </g>

                {/* Line 2: Knowing Where = $9,999 */}
                <g transform={`translate(360, 625) scale(${line2})`} opacity={line2}>
                  <rect x={-245} y={-92} width={490} height={184} rx={22} fill="#181626" stroke="#FFD54F" strokeWidth={7} />
                  <text x={-210} y={-24} fill="#FFD54F" fontSize={30} fontWeight={900} fontFamily="system-ui">
                    2. SABER DÓNDE HACERLA
                  </text>
                  <text x={-210} y={56} fill="#FFFFFF" fontSize={74} fontWeight={900} fontFamily="monospace">
                    $9,999.00
                  </text>
                </g>

                <text x={360} y={822} textAnchor="middle" fill="#666" fontSize={26} fontWeight={900} fontFamily="monospace">
                  TOTAL: $10,000.00
                </text>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 7 (kicker): "PAGADO ✓" Stamp + Cobra Por Lo Que Sabes
            ================================================================ */}
        <SceneCut frame={frame} from={B.kicker.startFrame} to={TORNILLO_DURATION + 1} transition="zoomOut">
          {(lf) => {
            const stamp = easeOutBack(clamp((lf - 16) / 14, 0, 1));
            const card = easeOutBack(clamp((lf - 68) / 16, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#tor-bg-gold)" />
                {/* Happy Ford stamping paid */}
                <Stickman
                  id="ford-happy"
                  outfit="businessSuit"
                  hat="topHat"
                  pose={{
                    x: 360,
                    y: 785,
                    scale: 0.82,
                    frame: lf,
                    face: { eyes: 'happyArc', brows: 'raised', mouth: 'bigSmile' },
                    rightArm: { elbow: [68, -32], hand: [118, -94], handShape: 'thumbsUp' },
                  }}
                />
                {/* PAGADO Green Stamp */}
                <g transform={`translate(360, 265) rotate(-8) scale(${lerp(2.2, 1, stamp)})`}>
                  <rect x={-210} y={-64} width={420} height={128} rx={20} fill="#163024" stroke="#3CE398" strokeWidth={9} />
                  <text x={0} y={24} textAnchor="middle" fill="#3CE398" fontSize={70} fontWeight={900} fontFamily="system-ui">
                    PAGADO ✓
                  </text>
                </g>

                {/* Punchy Takeaway Card */}
                <g transform={`translate(360, 465) scale(${card})`} opacity={card}>
                  <rect x={-275} y={-88} width={550} height={176} rx={28} fill="#161424" stroke="#FFD54F" strokeWidth={6} />
                  <text x={0} y={-18} textAnchor="middle" fill="#E8E4F8" fontSize={32} fontWeight={800} fontFamily="system-ui">
                    No cobres por tu tiempo...
                  </text>
                  <text x={0} y={46} textAnchor="middle" fill="#FFD54F" fontSize={44} fontWeight={900} fontFamily="system-ui">
                    COBRA POR LO QUE SABES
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
      {showSubtitles && <Subtitles cues={TORNILLO_SUBTITLES} y={1088} fontSize={44} />}
    </div>
  );
};
