import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import { Briefcase, Stickman } from '../../assets';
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
  TypeOn,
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
import { EIFFEL_BEATS, EIFFEL_DURATION, EIFFEL_SUBTITLES } from './subtitles';

export interface ElHombreQueVendioLaTorreEiffelProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const B = EIFFEL_BEATS;
const PUNCHES = highlightFrames(EIFFEL_SUBTITLES);
const SHAKES = [
  B.hook.startFrame + 32,
  B.fake.startFrame + 24,
  B.bribe.startFrame + 22,
  B.capone.startFrame + 4,
  B.reward.startFrame + 36,
  B.kicker.startFrame + 38,
];

/** Reusable crisp vector Eiffel Tower with optional rust patches & cut lines. */
const EiffelTower: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  color?: string;
  rust?: boolean;
  blueprint?: boolean;
  lf?: number;
}> = ({ x = 360, y = 780, scale = 1, color = '#2A2334', rust = false, blueprint = false, lf = 0 }) => {
  const stroke = blueprint ? '#5CE1E6' : TURBO_INK;
  const fill = blueprint ? 'rgba(92,225,230,0.14)' : color;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Spire */}
      <line x1={0} y1={-470} x2={0} y2={-415} stroke={stroke} strokeWidth={8} strokeLinecap="round" />
      <circle cx={0} cy={-474} r={7} fill={blueprint ? '#5CE1E6' : '#FFD54F'} stroke={TURBO_INK} strokeWidth={3} />
      {/* Upper tapered lattice */}
      <path
        d="M -14 -415 L 14 -415 L 44 -205 L -44 -205 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      {/* Mid platform */}
      <rect x={-64} y={-212} width={128} height={24} rx={5} fill={blueprint ? '#0F2537' : '#3C324B'} stroke={stroke} strokeWidth={6} />
      {/* Mid legs */}
      <path
        d="M -52 -188 L 52 -188 L 106 -90 L 58 -90 L 22 -152 L -22 -152 L -58 -90 L -106 -90 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      {/* Lower platform */}
      <rect x={-124} y={-96} width={248} height={26} rx={5} fill={blueprint ? '#0F2537' : '#3C324B'} stroke={stroke} strokeWidth={6} />
      {/* Base legs with classic arch */}
      <path
        d="M -112 -70 L 112 -70 L 165 0 L 96 0 C 76 -48, -76 -48, -96 0 L -165 0 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      {/* Cross bracing */}
      <g stroke={blueprint ? '#5CE1E6' : '#524464'} strokeWidth={4} opacity={0.85}>
        <line x1={-16} y1={-370} x2={22} y2={-320} />
        <line x1={16} y1={-370} x2={-22} y2={-320} />
        <line x1={-24} y1={-310} x2={34} y2={-250} />
        <line x1={24} y1={-310} x2={-34} y2={-250} />
        <line x1={-55} y1={-178} x2={-88} y2={-110} />
        <line x1={55} y1={-178} x2={88} y2={-110} />
      </g>
      {rust && (
        <g>
          {[
            [-14, -330, 14],
            [22, -250, 16],
            [-68, -140, 20],
            [62, -130, 18],
            [-115, -38, 22],
            [110, -42, 19],
          ].map(([rx, ry, rr], i) => (
            <circle key={i} cx={rx} cy={ry} r={rr} fill="#B84B1E" opacity={0.78} />
          ))}
          {/* Falling rust flakes */}
          {[0, 1, 2, 3, 4].map((i) => {
            const p = ((lf * 2.5 + i * 19) % 80) / 80;
            return (
              <rect
                key={i}
                x={-80 + i * 42}
                y={-260 + p * 280}
                width={10}
                height={10}
                rx={2}
                fill="#D45B26"
                opacity={1 - p}
                transform={`rotate(${lf * 6 + i * 40} ${-80 + i * 42} ${-260 + p * 280})`}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};

export const ElHombreQueVendioLaTorreEiffel: React.FC<ElHombreQueVendioLaTorreEiffelProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
}) => {
  const frame = useCurrentFrame();

  const parisMid = Math.round((B.paris.startFrame + B.paris.endFrame) / 2);
  const pitchMid = Math.round((B.pitch.startFrame + B.pitch.endFrame) / 2);
  const safeMid = Math.round((B.safe.startFrame + B.safe.endFrame) / 2);
  const kickerMid = B.kicker.startFrame + 82;

  const chapterBounds = [
    0,
    B.paris.startFrame,
    B.fake.startFrame,
    B.poisson.startFrame,
    B.twist.startFrame,
    B.capone.startFrame,
    B.kicker.startFrame,
    EIFFEL_DURATION,
  ];

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#0E0A16' }}>
      <Audio src={staticFile('videos/el-hombre-que-vendio-la-torre-eiffel/audio.m4a')} volume={0.96} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <PunchStage frame={frame} punches={PUNCHES} shakes={SHAKES} punchAmp={0.048} shakeAmp={18}>
          {/* 1. HOOK — Eiffel Tower + swinging "SE VENDE" tag + Lustig + "VENDIDA" stamp */}
          <TurboShot frame={frame} from={0} to={B.paris.startFrame} transition="punch" drift={0.09} bg="#1A1128">
            {(lf) => {
              const tagSwing = Math.sin(lf * 0.24) * 14 * Math.exp(-lf * 0.015);
              return (
                <g>
                  <SunburstBG lf={lf} cy={520} colorA="#1B122A" colorB="#2A1B42" rays={16} speed={0.5} />
                  <EiffelTower x={440} y={890} scale={1.18} color="#342848" />
                  {/* Giant swinging price tag on the tower */}
                  <g transform={`translate(455, 420) rotate(${-8 + tagSwing})`}>
                    <line x1={0} y1={-40} x2={0} y2={0} stroke="#FFD54F" strokeWidth={6} />
                    <path
                      d="M -115 0 L 115 0 L 145 55 L 115 110 L -115 110 Z"
                      fill="#FF2E4D"
                      stroke={TURBO_INK}
                      strokeWidth={8}
                      strokeLinejoin="round"
                    />
                    <circle cx={-88} cy={55} r={11} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={4} />
                    <text x={15} y={70} textAnchor="middle" fontFamily={ANTON} fontSize={48} fill="#FFFFFF">
                      SE VENDE
                    </text>
                  </g>
                  {/* Victor Lustig conman */}
                  <Stickman
                    id="lustig-hook"
                    outfit="tuxedo"
                    hat="topHat"
                    pose={{
                      x: 185,
                      y: 780 + breathe(lf, 0.16, 4),
                      scale: 0.92,
                      headTurn: 0.35,
                      bodyLean: 5,
                      frame: lf,
                      face: { eyes: 'squint', brows: 'raised', mouth: 'smirk' },
                      leftArm: { elbow: [-70, 20], hand: [-42, 70], handShape: 'fist' },
                      rightArm: { elbow: [78, -20], hand: [120, -78], handShape: 'point' },
                    }}
                  />
                  <KineticText lf={lf} text="VENDIÓ LA" y={210} size={76} color="#FFD54F" at={2} entry="slam" />
                  <KineticText lf={lf} text="TORRE EIFFEL" y={295} size={88} color="#FFFFFF" at={10} entry="pop" />
                  <Stamp lf={lf} at={32} text="VENDIDA" x={360} y={640} color="#FF2E4D" size={92} rotate={-11} />
                  <Shockwave lf={lf} at={32} x={360} y={640} color="#FFD54F" maxR={480} />
                  <Sparks lf={lf} at={32} x={360} y={640} color="#FFD54F" count={18} />
                </g>
              );
            }}
          </TurboShot>

          {/* 2A. PARIS 1925 — Rusty Eiffel Tower */}
          <TurboShot frame={frame} from={B.paris.startFrame} to={parisMid} transition="whipLeft" drift={0.08} bg="#2B1C12">
            {(lf) => (
              <g>
                <RadialBG id="ef-paris" inner="#5C3B24" outer="#1A100A" />
                {/* Vintage Paris rooftops */}
                <path
                  d="M 0 920 L 0 740 L 110 700 L 190 740 L 190 770 L 310 770 L 310 710 L 420 690 L 520 740 L 630 705 L 720 750 L 720 920 Z"
                  fill="#23160E"
                />
                <EiffelTower x={360} y={880} scale={1.12} color="#6E3B20" rust lf={lf} />
                <DateBadge lf={lf} text="PARÍS · 1925" y={215} color="#FFD54F" />
                <Stamp lf={lf} at={28} text="OXIDADA" x={360} y={560} color="#FF6B2B" size={88} rotate={7} />
                <NoiseDots lf={lf} color="#FF9E5E" count={22} rise={-1.8} opacity={0.45} />
              </g>
            )}
          </TurboShot>

          {/* 2B. PARIS COST — Budget bleeding */}
          <TurboShot frame={frame} from={parisMid} to={B.idea.startFrame} transition="punch" drift={0.09} bg="#240910">
            {(lf) => {
              const barH = prog(lf, 6, 45) * 340;
              return (
                <g>
                  <RadialBG id="ef-cost" inner="#4D111E" outer="#140509" />
                  <KineticText lf={lf} text="COSTE DE MANTENIMIENTO" y={250} size={50} color="#FF8A9B" at={0} entry="pop" />
                  {/* Giant red bar chart shooting up */}
                  <rect x={120} y={330} width={480} height={420} rx={28} fill="#18080D" stroke="#FF2E4D" strokeWidth={6} />
                  {[0, 1, 2, 3].map((i) => {
                    const h = barH * (0.28 + i * 0.24);
                    return (
                      <rect
                        key={i}
                        x={168 + i * 102}
                        y={710 - h}
                        width={74}
                        height={h}
                        rx={10}
                        fill={i === 3 ? '#FF2E4D' : '#8A2136'}
                        stroke={TURBO_INK}
                        strokeWidth={5}
                      />
                    );
                  })}
                  <Counter lf={lf} from={12000} to={950000} start={4} len={48} y={850} size={96} color="#FFD54F" prefix="-" suffix=" FF" />
                </g>
              );
            }}
          </TurboShot>

          {/* 3. IDEA — Spinning Newspaper -> Lightbulb Moment */}
          <TurboShot frame={frame} from={B.idea.startFrame} to={B.fake.startFrame} transition="spin" drift={0.07} bg="#161224">
            {(lf) => {
              const paperT = prog(lf, 0, 16, easeOutBack);
              const bulbT = pop(lf, 44, 10);
              return (
                <g>
                  <RadialBG id="ef-idea" inner="#2F254A" outer="#0E0B18" />
                  {lf >= 44 && <SpeedLines lf={lf} cy={380} color="#FFD54F" opacity={0.35} inner={180} />}
                  {/* Spinning vintage newspaper */}
                  <g transform={`translate(360, 440) rotate(${lerp(-28, -5, paperT)}) scale(${lerp(0.2, 1, paperT)})`}>
                    <rect x={-265} y={-185} width={530} height={370} rx={12} fill="#F4EAD2" stroke={TURBO_INK} strokeWidth={9} />
                    <text x={0} y={-115} textAnchor="middle" fontFamily={ANTON} fontSize={54} fill={TURBO_INK}>
                      LE MATIN · PARÍS
                    </text>
                    <line x1={-225} y1={-95} x2={225} y2={-95} stroke={TURBO_INK} strokeWidth={5} />
                    <text x={0} y={-32} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={36} fill="#B81D24">
                      «¿DEMOLER LA TORRE?»
                    </text>
                    <rect x={-220} y={-4} width={200} height={155} rx={8} fill="#DFD1B0" stroke={TURBO_INK} strokeWidth={4} />
                    <EiffelTower x={-120} y={145} scale={0.3} color="#4A3E52" />
                    {[15, 45, 75, 105, 135].map((ly) => (
                      <rect key={ly} x={10} y={ly} width={205} height={13} rx={4} fill="#8C7E66" />
                    ))}
                  </g>
                  {/* Lustig peeking & getting the lightbulb */}
                  <Stickman
                    id="lustig-idea"
                    outfit="tuxedo"
                    hat="topHat"
                    pose={{
                      x: 360,
                      y: 830,
                      scale: 0.92,
                      frame: lf,
                      face: {
                        eyes: lf >= 44 ? 'wide' : 'skeptical',
                        brows: 'raised',
                        mouth: lf >= 44 ? 'bigSmile' : 'smirk',
                      },
                      rightArm: { elbow: [80, -30], hand: [120, -100], handShape: 'point' },
                    }}
                  />
                  {lf >= 44 && (
                    <g transform={`translate(540, 620) scale(${bulbT})`}>
                      <circle cx={0} cy={0} r={78} fill="#FFD54F" opacity={0.28} />
                      <circle cx={0} cy={0} r={46} fill="#FFE866" stroke={TURBO_INK} strokeWidth={7} />
                      <rect x={-20} y={40} width={40} height={26} rx={6} fill="#9AA4B2" stroke={TURBO_INK} strokeWidth={5} />
                      <text x={0} y={16} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill={TURBO_INK}>
                        !
                      </text>
                    </g>
                  )}
                  <KineticText lf={lf} text="VICTOR LUSTIG" y={180} size={74} color="#FFD54F" at={4} entry="slideL" />
                  <Shockwave lf={lf} at={44} x={540} y={620} color="#FFD54F" maxR={260} />
                </g>
              );
            }}
          </TurboShot>

          {/* 4. FAKE — Forged Government Letter + 6 VIP Invitations */}
          <TurboShot frame={frame} from={B.fake.startFrame} to={B.pitch.startFrame} transition="whipUp" drift={0.07} bg="#121826">
            {(lf) => (
              <g>
                <GridBG lf={lf} bg="#101726" color="#263B5E" />
                {/* Forged official document */}
                <g transform={`translate(360, 445) rotate(-3) scale(${pop(lf, 0, 10)})`}>
                  <rect x={-255} y={-215} width={510} height={430} rx={18} fill="#FAF5E6" stroke={TURBO_INK} strokeWidth={9} />
                  <rect x={-255} y={-215} width={170} height={18} fill="#0055A4" />
                  <rect x={-85} y={-215} width={170} height={18} fill="#FFFFFF" />
                  <rect x={85} y={-215} width={170} height={18} fill="#EF4135" />
                  <text x={0} y={-140} textAnchor="middle" fontFamily={ANTON} fontSize={36} fill={TURBO_INK}>
                    RÉPUBLIQUE FRANÇAISE
                  </text>
                  <TypeOn lf={lf} text="SUBDIRECTOR GENERAL" start={8} cps={1.3} x={0} y={-85} size={26} color="#1E3A5F" />
                  <TypeOn lf={lf} text="REUNIÓN CONFIDENCIAL" start={22} cps={1.3} x={0} y={-35} size={26} color="#B81D24" />
                  <TypeOn lf={lf} text="HOTEL DE CRILLON · PARÍS" start={36} cps={1.3} x={0} y={15} size={24} color="#444" />
                  {/* Fake wax seal */}
                  <g transform={`translate(155, 115) scale(${pop(lf, 24, 8)})`}>
                    <circle cx={0} cy={0} r={54} fill="#D92638" stroke={TURBO_INK} strokeWidth={6} />
                    <circle cx={0} cy={0} r={38} fill="none" stroke="#FFD54F" strokeWidth={3} strokeDasharray="6 4" />
                    <text x={0} y={12} textAnchor="middle" fontFamily={ANTON} fontSize={30} fill="#FFD54F">
                      FALSO
                    </text>
                  </g>
                </g>
                {/* 6 Scrap-metal dealers cards popping along bottom */}
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const s = pop(lf, 42 + i * 7, 8);
                  return (
                    <g key={i} transform={`translate(${95 + i * 106}, 795) scale(${s})`}>
                      <rect x={-44} y={-58} width={88} height={116} rx={14} fill="#1E2B44" stroke="#FFD54F" strokeWidth={4} />
                      <circle cx={0} cy={-18} r={22} fill="#FAF7F2" stroke={TURBO_INK} strokeWidth={4} />
                      <path d="M -26 42 Q 0 6 26 42 Z" fill="#465878" stroke={TURBO_INK} strokeWidth={4} />
                    </g>
                  );
                })}
                <KineticText lf={lf} text="6 CHATARREROS VIP" y={905} size={46} color="#FFD54F" at={48} entry="pop" />
                <Stamp lf={lf} at={24} text="FALSIFICADO" x={290} y={535} color="#FF2E4D" size={64} rotate={-14} />
              </g>
            )}
          </TurboShot>

          {/* 5A. PITCH PART 1 — Lustig whispering at the Hotel de Crillon */}
          <TurboShot frame={frame} from={B.pitch.startFrame} to={pitchMid} transition="cut" drift={0.08} bg="#1E1418">
            {(lf) => (
              <g>
                <RadialBG id="ef-hotel" inner="#4A2B2A" outer="#12090B" />
                {/* Chandelier glow */}
                <circle cx={360} cy={170} r={190} fill="#FFD54F" opacity={0.14} />
                <Stickman
                  id="lustig-pitch"
                  outfit="tuxedo"
                  hat="topHat"
                  pose={{
                    x: 185,
                    y: 740 + breathe(lf, 0.18, 3),
                    scale: 0.98,
                    headTurn: 0.65,
                    bodyLean: 10,
                    frame: lf,
                    face: { eyes: 'squint', brows: 'raised', mouth: 'smirk' },
                    rightArm: { elbow: [75, -18], hand: [120, -45], handShape: 'open' },
                  }}
                />
                {/* Whisper speech bubble */}
                <g transform={`translate(505, 445) scale(${pop(lf, 12, 10)})`}>
                  <rect x={-185} y={-110} width={370} height={220} rx={28} fill="#FFFDF5" stroke={TURBO_INK} strokeWidth={8} />
                  <polygon points="-165,65 -215,105 -125,95" fill="#FFFDF5" stroke={TURBO_INK} strokeWidth={8} strokeLinejoin="round" />
                  <text x={0} y={-30} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill="#D92638">
                    «EL ESTADO VA A
                  </text>
                  <text x={0} y={24} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill={TURBO_INK}>
                    DESMONTAR
                  </text>
                  <text x={0} y={76} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill="#D92638">
                    LA TORRE...»
                  </text>
                </g>
                <DateBadge lf={lf} text="HOTEL DE CRILLON" y={180} color="#E8B84B" />
              </g>
            )}
          </TurboShot>

          {/* 5B. PITCH PART 2 — Blueprint 7,000 tons of iron */}
          <TurboShot frame={frame} from={pitchMid} to={B.poisson.startFrame} transition="glitch" drift={0.09} bg="#0A1B2E">
            {(lf) => (
              <g>
                <GridBG lf={lf} bg="#081A2E" color="#1B4D78" size={48} speed={0.9} />
                <EiffelTower x={360} y={840} scale={1.15} blueprint lf={lf} />
                {/* Animated red dashed demolition cut lines */}
                {[440, 585, 705].map((cy, i) => {
                  const p = prog(lf, 8 + i * 10, 20);
                  return (
                    <line
                      key={cy}
                      x1={lerp(360, 120, p)}
                      y1={cy}
                      x2={lerp(360, 600, p)}
                      y2={cy}
                      stroke="#FF3B5C"
                      strokeWidth={7}
                      strokeDasharray="18 12"
                    />
                  );
                })}
                <Counter lf={lf} from={0} to={7000} start={4} len={44} y={270} size={118} color="#5CE1E6" suffix=" T" />
                <KineticText lf={lf} text="DE HIERRO PURO" y={345} size={48} color="#FFD54F" at={16} entry="pop" />
              </g>
            )}
          </TurboShot>

          {/* 6. POISSON — The mark gets locked on */}
          <TurboShot frame={frame} from={B.poisson.startFrame} to={B.bribe.startFrame} transition="zoomIn" drift={0.1} bg="#16221C">
            {(lf) => {
              const lockT = prog(lf, 10, 20, easeOutBack);
              return (
                <g>
                  <SunburstBG lf={lf} cy={580} colorA="#11241B" colorB="#193829" rays={14} speed={0.4} />
                  <Stickman
                    id="poisson"
                    outfit="businessSuit"
                    hat="beret"
                    outfitColor="#3C4E68"
                    pose={{
                      x: 360,
                      y: 760 + breathe(lf, 0.25, 4),
                      scale: 1.12,
                      frame: lf,
                      face: { eyes: 'wide', brows: 'raised', mouth: 'openO', sweat: true },
                      leftArm: { elbow: [-80, -10], hand: [-110, -70], handShape: 'open' },
                      rightArm: { elbow: [80, -10], hand: [110, -70], handShape: 'open' },
                    }}
                  />
                  {/* Red target crosshair locking onto Poisson */}
                  <g transform={`translate(360, 510) scale(${lerp(2.2, 1, lockT)})`} opacity={lockT}>
                    <circle cx={0} cy={0} r={148} fill="none" stroke="#FF2E4D" strokeWidth={8} strokeDasharray="24 14" />
                    <line x1={-185} y1={0} x2={-110} y2={0} stroke="#FF2E4D" strokeWidth={8} />
                    <line x1={110} y1={0} x2={185} y2={0} stroke="#FF2E4D" strokeWidth={8} />
                    <line x1={0} y1={-185} x2={0} y2={-110} stroke="#FF2E4D" strokeWidth={8} />
                    <line x1={0} y1={110} x2={0} y2={185} stroke="#FF2E4D" strokeWidth={8} />
                  </g>
                  <KineticText lf={lf} text="ANDRÉ POISSON" y={210} size={74} color="#FFD54F" at={2} entry="slam" />
                  <Stamp lf={lf} at={28} text="CAYÓ ENTERO" x={360} y={325} color="#3CE398" size={62} rotate={-5} />
                </g>
              );
            }}
          </TurboShot>

          {/* 7. BRIBE — Pays the tower + slides a bribe under the table */}
          <TurboShot frame={frame} from={B.bribe.startFrame} to={B.escape.startFrame} transition="whipRight" drift={0.07} bg="#1A1510">
            {(lf) => {
              const stackY = lerp(-200, 480, prog(lf, 4, 18, easeOutBack));
              const envX = lerp(-240, 360, prog(lf, 42, 22, easeOutBack));
              return (
                <g>
                  <RadialBG id="ef-bribe" inner="#3A2D1A" outer="#120E09" />
                  {/* Table */}
                  <rect x={40} y={540} width={640} height={42} rx={12} fill="#7B4B24" stroke={TURBO_INK} strokeWidth={8} />
                  {/* Huge stack of francs slamming onto table */}
                  <g transform={`translate(360, ${stackY})`}>
                    {[0, 1, 2, 3].map((i) => (
                      <rect
                        key={i}
                        x={-165 + (i % 2) * 8}
                        y={-i * 28}
                        width={330}
                        height={54}
                        rx={10}
                        fill="#4CAF50"
                        stroke={TURBO_INK}
                        strokeWidth={6}
                      />
                    ))}
                    <rect x={-45} y={-95} width={90} height={150} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={5} />
                    <text x={0} y={-5} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill={TURBO_INK}>
                      $$$
                    </text>
                  </g>
                  <KineticText lf={lf} text="PAGA LA TORRE" y={240} size={68} color="#69F0AE" at={8} entry="slam" />
                  {/* Sneaky bribe envelope sliding UNDER the table */}
                  <g transform={`translate(${envX}, 715) rotate(-4)`}>
                    <rect x={-165} y={-72} width={330} height={144} rx={16} fill="#F3DFB1" stroke={TURBO_INK} strokeWidth={8} />
                    <polyline points="-160,-68 0,25 160,-68" fill="none" stroke={TURBO_INK} strokeWidth={6} />
                    <text x={0} y={48} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill="#D92638">
                      + SOBORNO EXTRA
                    </text>
                  </g>
                  <Shockwave lf={lf} at={22} x={360} y={480} color="#69F0AE" maxR={320} />
                </g>
              );
            }}
          </TurboShot>

          {/* 8. ESCAPE — Train blasting Paris -> Vienna with cash flying */}
          <TurboShot frame={frame} from={B.escape.startFrame} to={B.twist.startFrame} transition="whipLeft" drift={0.08} bg="#0E1A2B">
            {(lf, dur) => {
              const t = prog(lf, 0, dur, easeOut);
              const trainX = lerp(-180, 740, t);
              return (
                <g>
                  <GridBG lf={lf} bg="#0D192B" color="#213D63" speed={2.5} />
                  <SpeedLines lf={lf} cx={trainX} cy={610} color="#FFD54F" opacity={0.25} inner={220} />
                  {/* Route line Paris -> Vienna */}
                  <line x1={120} y1={310} x2={600} y2={310} stroke="#3B5C87" strokeWidth={10} strokeDasharray="16 12" />
                  <line x1={120} y1={310} x2={lerp(120, 600, t)} y2={310} stroke="#FFD54F" strokeWidth={10} />
                  <circle cx={120} cy={310} r={22} fill="#FF2E4D" stroke={TURBO_INK} strokeWidth={6} />
                  <circle cx={600} cy={310} r={22} fill="#3CE398" stroke={TURBO_INK} strokeWidth={6} />
                  <text x={120} y={265} textAnchor="middle" fontFamily={ANTON} fontSize={38} fill="#FFFFFF">
                    PARÍS
                  </text>
                  <text x={600} y={265} textAnchor="middle" fontFamily={ANTON} fontSize={38} fill="#3CE398">
                    VIENA
                  </text>
                  {/* Tracks */}
                  <rect x={0} y={700} width={720} height={18} fill="#445269" stroke={TURBO_INK} strokeWidth={5} />
                  {/* Express Train + Briefcase */}
                  <g transform={`translate(${trainX}, 610)`}>
                    <rect x={-190} y={-85} width={310} height={155} rx={18} fill="#1E3F66" stroke={TURBO_INK} strokeWidth={8} />
                    <polygon points="120,-85 190,-15 190,70 120,70" fill="#D92638" stroke={TURBO_INK} strokeWidth={8} />
                    <rect x={-155} y={-55} width={75} height={52} rx={8} fill="#FFE082" stroke={TURBO_INK} strokeWidth={5} />
                    <rect x={-55} y={-55} width={75} height={52} rx={8} fill="#FFE082" stroke={TURBO_INK} strokeWidth={5} />
                    <circle cx={-120} cy={82} r={26} fill="#2A303D" stroke="#FFD54F" strokeWidth={6} />
                    <circle cx={-10} cy={82} r={26} fill="#2A303D" stroke="#FFD54F" strokeWidth={6} />
                    <circle cx={110} cy={82} r={26} fill="#2A303D" stroke="#FFD54F" strokeWidth={6} />
                  </g>
                  <Briefcase x={360} y={845} scale={0.78} open={0.75} flyingBillsFrame={lf} frame={lf} />
                </g>
              );
            }}
          </TurboShot>

          {/* 9. TWIST — Poisson too embarrassed to call the police */}
          <TurboShot frame={frame} from={B.twist.startFrame} to={B.again.startFrame} transition="flash" drift={0.09} bg="#240D15">
            {(lf) => {
              const ring = Math.sin(lf * 1.4) * 8;
              return (
                <g>
                  <RadialBG id="ef-shame" inner="#4D1A2B" outer="#14060B" />
                  <Stickman
                    id="poisson-shame"
                    outfit="businessSuit"
                    hat="beret"
                    outfitColor="#3C4E68"
                    pose={{
                      x: 245,
                      y: 770,
                      scale: 0.96,
                      frame: lf,
                      face: { eyes: 'xPain', brows: 'sad', mouth: 'gritted', redness: 0.92, sweat: true },
                      leftArm: { elbow: [-70, -30], hand: [-40, -100], handShape: 'open' },
                      rightArm: { elbow: [70, -30], hand: [40, -100], handShape: 'open' },
                    }}
                  />
                  {/* Ringing red police phone untouched */}
                  <g transform={`translate(525, 620) rotate(${ring})`}>
                    <rect x={-85} y={-20} width={170} height={115} rx={24} fill="#D92638" stroke={TURBO_INK} strokeWidth={8} />
                    <path d="M -98 -25 Q 0 -92 98 -25 L 82 5 Q 0 -42 -82 5 Z" fill="#FF4B5C" stroke={TURBO_INK} strokeWidth={8} />
                    <circle cx={0} cy={38} r={34} fill="#FFFDF5" stroke={TURBO_INK} strokeWidth={5} />
                    <text x={0} y={48} textAnchor="middle" fontFamily={ANTON} fontSize={28} fill={TURBO_INK}>
                      POLICÍA
                    </text>
                  </g>
                  {/* Big X over the phone */}
                  <g opacity={prog(lf, 32, 12)}>
                    <line x1={445} y1={525} x2={605} y2={715} stroke="#FF2E4D" strokeWidth={18} strokeLinecap="round" />
                    <line x1={605} y1={525} x2={445} y2={715} stroke="#FF2E4D" strokeWidth={18} strokeLinecap="round" />
                  </g>
                  <KineticText lf={lf} text="0 DENUNCIAS" y={230} size={86} color="#FF5D73" at={4} entry="slam" />
                  <Stamp lf={lf} at={46} text="VERGÜENZA" x={360} y={365} color="#FFD54F" size={76} rotate={-7} />
                </g>
              );
            }}
          </TurboShot>

          {/* 10. AGAIN — Lustig comes BACK to Paris to sell it a 2nd time! */}
          <TurboShot frame={frame} from={B.again.startFrame} to={B.capone.startFrame} transition="whipRight" drift={0.1} bg="#1E132E">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={520} colorA="#1E132E" colorB="#301E4D" rays={16} speed={-0.7} />
                <EiffelTower x={360} y={870} scale={1.1} color="#3B2E52" />
                <KineticText lf={lf} text="OTRA VEZ" y={260} size={108} color="#FFD54F" at={8} entry="slam" rotate={-5} />
                <Stamp lf={lf} at={30} text="2ª VENTA" x={360} y={530} color="#3CE398" size={96} rotate={9} />
                <Sparks lf={lf} at={30} x={360} y={530} color="#3CE398" count={20} />
              </g>
            )}
          </TurboShot>

          {/* 11. AL CAPONE — Chicago Noir Smash Cut */}
          <TurboShot frame={frame} from={B.capone.startFrame} to={B.safe.startFrame} transition="glitch" drift={0.1} bg="#16080C">
            {(lf) => (
              <g>
                <RadialBG id="ef-cap" inner="#52121F" outer="#0D0407" />
                <SpeedLines lf={lf} cy={560} color="#FF2E4D" opacity={0.32} inner={210} />
                <Stickman
                  id="capone"
                  outfit="detectiveTrench"
                  hat="detectiveFedora"
                  outfitColor="#2B2736"
                  hatColor="#1D1A26"
                  pose={{
                    x: 360,
                    y: 785 + breathe(lf, 0.14, 3),
                    scale: 1.12,
                    frame: lf,
                    face: { eyes: 'angry', brows: 'furrowed', mouth: 'flat' },
                    leftArm: { elbow: [-82, 15], hand: [-42, 62], handShape: 'fist' },
                    rightArm: { elbow: [82, 15], hand: [42, 62], handShape: 'fist' },
                  }}
                />
                <DateBadge lf={lf} text="CHICAGO" y={180} color="#FF2E4D" textColor="#FFFFFF" />
                <KineticText lf={lf} text="AL CAPONE" y={305} size={104} color="#FFD54F" at={4} entry="slam" />
                <ImpactFlash lf={lf} at={0} color="#FF2E4D" len={7} max={0.55} />
              </g>
            )}
          </TurboShot>

          {/* 12A. SAFE PART 1 — $50,000 locked in a vault for 2 months */}
          <TurboShot frame={frame} from={B.safe.startFrame} to={safeMid} transition="punch" drift={0.07} bg="#111924">
            {(lf) => {
              const wheelRot = lf * 8;
              return (
                <g>
                  <RadialBG id="ef-safe" inner="#22344D" outer="#0A1018" />
                  <Counter lf={lf} from={0} to={50000} start={2} len={26} y={240} size={108} color="#69F0AE" prefix="$" />
                  {/* Bank Vault Door */}
                  <g transform="translate(360, 560)">
                    <rect x={-215} y={-215} width={430} height={430} rx={40} fill="#4E5C70" stroke={TURBO_INK} strokeWidth={11} />
                    <circle cx={0} cy={0} r={145} fill="#364254" stroke={TURBO_INK} strokeWidth={9} />
                    <g transform={`rotate(${wheelRot})`}>
                      {[0, 60, 120, 180, 240, 300].map((a) => (
                        <line
                          key={a}
                          x1={0}
                          y1={0}
                          x2={Math.cos((a * Math.PI) / 180) * 105}
                          y2={Math.sin((a * Math.PI) / 180) * 105}
                          stroke="#FFD54F"
                          strokeWidth={14}
                          strokeLinecap="round"
                        />
                      ))}
                      <circle cx={0} cy={0} r={30} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={6} />
                    </g>
                  </g>
                  <DateBadge lf={lf} at={28} text="2 MESES EN CAJA FUERTE" y={845} color="#FFD54F" />
                </g>
              );
            }}
          </TurboShot>

          {/* 12B. SAFE PART 2 — Returned 100% intact! */}
          <TurboShot frame={frame} from={safeMid} to={B.reward.startFrame} transition="flash" drift={0.08} bg="#0E261B">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={540} colorA="#0C2418" colorB="#143D28" rays={16} speed={0.5} />
                <KineticText lf={lf} text="DEVUELTOS" y={230} size={86} color="#FFFFFF" at={2} entry="slam" />
                <KineticText lf={lf} text="$50,000 INTACTOS" y={320} size={72} color="#69F0AE" at={10} entry="pop" />
                <Briefcase x={360} y={620} scale={1.15} open={0.9} flyingBillsFrame={lf} frame={lf} />
                <Stamp lf={lf} at={26} text="100% INTACTO" x={360} y={815} color="#69F0AE" size={64} rotate={-4} />
              </g>
            )}
          </TurboShot>

          {/* 13. REWARD — Impressed Capone gifts $5,000 */}
          <TurboShot frame={frame} from={B.reward.startFrame} to={B.kicker.startFrame} transition="zoomIn" drift={0.08} bg="#1A1526">
            {(lf) => (
              <g>
                <RadialBG id="ef-rew" inner="#3A284F" outer="#110B1A" />
                <Confetti lf={lf} at={16} colors={['#69F0AE', '#FFD54F', '#FFFFFF', '#FF5D73']} />
                <Stickman
                  id="capone-happy"
                  outfit="detectiveTrench"
                  hat="detectiveFedora"
                  outfitColor="#2B2736"
                  hatColor="#1D1A26"
                  pose={{
                    x: 205,
                    y: 785 + breathe(lf, 0.2, 4),
                    scale: 0.88,
                    headTurn: 0.4,
                    frame: lf,
                    face: { eyes: 'happyArc', brows: 'raised', mouth: 'bigSmile' },
                    rightArm: { elbow: [75, -20], hand: [120, -65], handShape: 'open' },
                  }}
                />
                <Stickman
                  id="lustig-win"
                  outfit="tuxedo"
                  hat="topHat"
                  pose={{
                    x: 525,
                    y: 785 + breathe(lf, 0.22, 4, 2),
                    scale: 0.88,
                    headTurn: -0.4,
                    frame: lf,
                    face: { eyes: 'squint', brows: 'raised', mouth: 'bigSmile' },
                    leftArm: { elbow: [-75, -20], hand: [-110, -55], handShape: 'grab' },
                  }}
                />
                <KineticText lf={lf} text="REGALO DE CAPONE" y={230} size={58} color="#FFD54F" at={4} entry="pop" />
                <Counter lf={lf} from={0} to={5000} start={14} len={26} y={370} size={136} color="#69F0AE" prefix="+$" />
                <Stamp lf={lf} at={36} text="POR HONRADO" x={360} y={485} color="#FFD54F" size={62} rotate={-6} />
                <Shockwave lf={lf} at={36} x={360} y={370} color="#69F0AE" maxR={420} />
              </g>
            )}
          </TurboShot>

          {/* 14A. KICKER — Death certificate: Profession = Salesman */}
          <TurboShot frame={frame} from={B.kicker.startFrame} to={kickerMid} transition="slideUp" drift={0.06} bg="#16141C">
            {(lf) => (
              <g>
                <RadialBG id="ef-cert" inner="#2B2538" outer="#0E0C14" />
                <g transform={`translate(360, 495) rotate(-2) scale(${pop(lf, 0, 10)})`}>
                  <rect x={-265} y={-230} width={530} height={460} rx={16} fill="#F3E8CE" stroke={TURBO_INK} strokeWidth={9} />
                  <text x={0} y={-155} textAnchor="middle" fontFamily={ANTON} fontSize={36} fill={TURBO_INK}>
                    CERTIFICADO DE DEFUNCIÓN
                  </text>
                  <line x1={-220} y1={-130} x2={220} y2={-130} stroke={TURBO_INK} strokeWidth={4} />
                  <text x={-210} y={-68} fontFamily={MONTSERRAT} fontWeight={800} fontSize={26} fill="#555">
                    NOMBRE: VICTOR LUSTIG
                  </text>
                  <text x={-210} y={-15} fontFamily={MONTSERRAT} fontWeight={800} fontSize={26} fill="#555">
                    AÑO: 1947 · ALCATRAZ
                  </text>
                  <text x={-210} y={55} fontFamily={MONTSERRAT} fontWeight={800} fontSize={26} fill="#555">
                    PROFESIÓN:
                  </text>
                  <Stamp lf={lf} at={38} text="VENDEDOR" x={0} y={135} color="#D92638" size={82} rotate={-4} />
                </g>
              </g>
            )}
          </TurboShot>

          {/* 14B. KICKER POLL — Genio vs Villano */}
          <TurboShot frame={frame} from={kickerMid} to={EIFFEL_DURATION + 1} transition="punch" drift={0.05} bg="#100C1A">
            {(lf) => (
              <g>
                <rect x={0} y={0} width={360} height={VIEW_H} fill="#143A5E" />
                <rect x={360} y={0} width={360} height={VIEW_H} fill="#5E1426" />
                <line x1={360} y1={0} x2={360} y2={VIEW_H} stroke="#FFD54F" strokeWidth={10} />
                <KineticText lf={lf} text="GENIO" x={180} y={540} size={86} color="#5CE1E6" at={4} entry="pop" />
                <KineticText lf={lf} text="VILLANO" x={540} y={540} size={86} color="#FF5D73" at={10} entry="pop" />
                <circle cx={360} cy={510} r={54} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={8} />
                <text x={360} y={530} textAnchor="middle" fontFamily={ANTON} fontSize={52} fill={TURBO_INK}>
                  VS
                </text>
                <KineticText lf={lf} text="¿TÚ QUÉ OPINAS? 👇" y={270} size={58} color="#FFFFFF" at={2} entry="drop" />
              </g>
            )}
          </TurboShot>
        </PunchStage>

        <ChapterTicks frame={frame} boundaries={chapterBounds} y={64} color="#FFD54F" />
      </svg>

      <CinemaFXLayer camZoom={1.06} particles="pollen" particleColor="#FFD54F" particleCount={10} halation={0.14} chromaticEdge={0.08} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={88} opacity={0.72} />}
      {showSubtitles && <TurboSubtitles cues={EIFFEL_SUBTITLES} y={1020} fontSize={54} highlightPill="#FF2E4D" />}
    </div>
  );
};
