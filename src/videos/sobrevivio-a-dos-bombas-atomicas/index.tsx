import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import { Stickman } from '../../assets';
import {
  ANTON,
  ChapterTicks,
  CinemaFXLayer,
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
import { YAMAGUCHI_BEATS, YAMAGUCHI_DURATION, YAMAGUCHI_SUBTITLES } from './subtitles';

export interface SobrevivioADosBombasAtomicasProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const B = YAMAGUCHI_BEATS;
const PUNCHES = highlightFrames(YAMAGUCHI_SUBTITLES);
const SHAKES = [
  B.hook.startFrame + 16,
  B.flash1.startFrame + 28,
  B.home.startFrame + 24,
  B.twist.startFrame + 32,
  B.again.startFrame + 48,
];

/** Stylised radiation / shockwave emblem. */
const AtomicBadge: React.FC<{ x: number; y: number; scale?: number; rot?: number; color?: string }> = ({
  x,
  y,
  scale = 1,
  rot = 0,
  color = '#FF3B4E',
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <circle cx={0} cy={0} r={62} fill="#120B12" stroke={color} strokeWidth={7} />
    {[0, 120, 240].map((a) => (
      <path
        key={a}
        d="M 0 0 L -16 -44 A 46 46 0 0 1 16 -44 Z"
        fill={color}
        transform={`rotate(${a})`}
      />
    ))}
    <circle cx={0} cy={0} r={14} fill="#120B12" stroke={color} strokeWidth={4} />
  </g>
);

export const SobrevivioADosBombasAtomicas: React.FC<SobrevivioADosBombasAtomicasProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
}) => {
  const frame = useCurrentFrame();
  const recordMid = Math.round((B.record.startFrame + B.record.endFrame) / 2);
  const kickerMid = B.kicker.startFrame + 82;

  const chapterBounds = [
    0,
    B.trip.startFrame,
    B.flash1.startFrame,
    B.train.startFrame,
    B.office.startFrame,
    B.twist.startFrame,
    B.record.startFrame,
    YAMAGUCHI_DURATION,
  ];

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#0B0A10' }}>
      <Audio src={staticFile('videos/sobrevivio-a-dos-bombas-atomicas/audio.m4a')} volume={0.96} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <PunchStage frame={frame} punches={PUNCHES} shakes={SHAKES} punchAmp={0.045} shakeAmp={20}>
          {/* 1. HOOK — 2 Bombs, 3 Days Apart, 1 Man */}
          <TurboShot frame={frame} from={0} to={B.who.startFrame} transition="punch" drift={0.09} bg="#16080C">
            {(lf) => (
              <g>
                <RadialBG id="ym-hook" inner="#4D1119" outer="#0B0609" />
                <SpeedLines lf={lf} cy={520} color="#FF3B4E" opacity={0.22} inner={240} />
                {/* Left bomb card: Hiroshima */}
                <g transform={`translate(190, 520) scale(${pop(lf, 4, 9)})`}>
                  <rect x={-145} y={-165} width={290} height={330} rx={24} fill="#1A0E14" stroke="#FF3B4E" strokeWidth={6} />
                  <AtomicBadge x={0} y={-45} scale={1.05} rot={lf * 1.6} color="#FF3B4E" />
                  <text x={0} y={70} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill="#FFFFFF">
                    HIROSHIMA
                  </text>
                  <text x={0} y={118} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={28} fill="#FFD54F">
                    6 AGOSTO
                  </text>
                </g>
                {/* Right bomb card: Nagasaki */}
                <g transform={`translate(530, 520) scale(${pop(lf, 46, 9)})`}>
                  <rect x={-145} y={-165} width={290} height={330} rx={24} fill="#1A0E14" stroke="#FFD54F" strokeWidth={6} />
                  <AtomicBadge x={0} y={-45} scale={1.05} rot={-lf * 1.6} color="#FFD54F" />
                  <text x={0} y={70} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill="#FFFFFF">
                    NAGASAKI
                  </text>
                  <text x={0} y={118} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={28} fill="#FF5D73">
                    9 AGOSTO
                  </text>
                </g>
                <KineticText lf={lf} text="SOBREVIVIÓ A" y={215} size={74} color="#FFFFFF" at={0} entry="slam" />
                <KineticText lf={lf} text="2 BOMBAS ATÓMICAS" y={300} size={72} color="#FFD54F" at={14} entry="pop" />
                <DateBadge lf={lf} at={60} text="EN SOLO 3 DÍAS" y={780} color="#FF2E4D" textColor="#FFFFFF" />
                <Shockwave lf={lf} at={16} x={190} y={475} color="#FF3B4E" maxR={360} />
                <Shockwave lf={lf} at={52} x={530} y={475} color="#FFD54F" maxR={360} />
              </g>
            )}
          </TurboShot>

          {/* 2. WHO — Tsutomu Yamaguchi, Naval Engineer at Mitsubishi */}
          <TurboShot frame={frame} from={B.who.startFrame} to={B.trip.startFrame} transition="whipLeft" drift={0.07} bg="#0A1829">
            {(lf) => (
              <g>
                <GridBG lf={lf} bg="#091829" color="#1B476E" size={48} />
                {/* Naval ship blueprint silhouette in background */}
                <g opacity={0.35} transform="translate(360, 410)">
                  <path d="M -290 40 L -240 -20 L 250 -20 L 300 40 L 240 105 L -240 105 Z" fill="none" stroke="#5CE1E6" strokeWidth={5} />
                  <rect x={-110} y={-95} width={170} height={75} fill="none" stroke="#5CE1E6" strokeWidth={5} />
                  <rect x={-45} y={-145} width={50} height={50} fill="none" stroke="#5CE1E6" strokeWidth={5} />
                </g>
                <Stickman
                  id="yamaguchi-who"
                  outfit="businessSuit"
                  hat="none"
                  outfitColor="#2D3B4E"
                  accentColor="#E5E9F0"
                  pose={{
                    x: 360,
                    y: 780 + breathe(lf, 0.14, 3),
                    scale: 1.02,
                    frame: lf,
                    face: { eyes: 'normal', brows: 'neutral', mouth: 'smile', glasses: true },
                    rightArm: { elbow: [78, 10], hand: [120, -40], handShape: 'open' },
                  }}
                />
                <KineticText lf={lf} text="TSUTOMU YAMAGUCHI" y={215} size={66} color="#FFFFFF" at={4} entry="slam" />
                <DateBadge lf={lf} at={24} text="INGENIERO NAVAL · MITSUBISHI" y={300} color="#5CE1E6" />
              </g>
            )}
          </TurboShot>

          {/* 3. TRIP — August 1945, Business Trip to Hiroshima */}
          <TurboShot frame={frame} from={B.trip.startFrame} to={B.flash1.startFrame} transition="slideUp" drift={0.08} bg="#151822">
            {(lf) => {
              const pinT = pop(lf, 26, 10);
              return (
                <g>
                  <RadialBG id="ym-map" inner="#22304A" outer="#0B101C" />
                  {/* Stylized Honshu/Kyushu Japan islands */}
                  <path
                    d="M 105 740 Q 145 640 215 620 L 255 680 Q 190 770 120 795 Z"
                    fill="#2C3E5A"
                    stroke="#5CE1E6"
                    strokeWidth={5}
                  />
                  <path
                    d="M 225 605 Q 340 530 485 450 L 580 310 L 635 350 L 545 505 Q 405 605 265 655 Z"
                    fill="#344B6E"
                    stroke="#5CE1E6"
                    strokeWidth={5}
                  />
                  {/* Nagasaki dot (dimmed for now) */}
                  <circle cx={165} cy={705} r={10} fill="#88A4C4" />
                  {/* Hiroshima target pin */}
                  <g transform={`translate(355, 565) scale(${pinT})`}>
                    <circle cx={0} cy={0} r={46 + Math.sin(lf * 0.25) * 8} fill="#FF3B4E" opacity={0.25} />
                    <circle cx={0} cy={0} r={18} fill="#FF3B4E" stroke="#FFFFFF" strokeWidth={5} />
                  </g>
                  <KineticText lf={lf} text="HIROSHIMA" x={355} y={485} size={68} color="#FF5D73" at={26} entry="pop" />
                  <DateBadge lf={lf} text="AGOSTO · 1945" y={210} color="#FFD54F" />
                  <KineticText lf={lf} text="VIAJE DE TRABAJO" y={815} size={50} color="#A6C8FF" at={14} entry="slideL" />
                </g>
              );
            }}
          </TurboShot>

          {/* 4. FLASH 1 — 08:15 AM Blinding Nuclear Flash */}
          <TurboShot frame={frame} from={B.flash1.startFrame} to={B.injury.startFrame} transition="cut" drift={0.12} bg="#0E0A12">
            {(lf) => {
              const hit = lf >= 28;
              const cloudT = prog(lf, 28, 35, easeOut);
              return (
                <g>
                  <RadialBG id="ym-f1" inner={hit ? '#FFE6A3' : '#262C42'} outer={hit ? '#6B1A14' : '#0A0D18'} />
                  {/* Digital/analog 08:15 clock */}
                  <g transform="translate(360, 255)">
                    <rect x={-195} y={-68} width={390} height={136} rx={24} fill="#120C14" stroke={hit ? '#FF3B4E' : '#FFD54F'} strokeWidth={7} />
                    <text x={0} y={24} textAnchor="middle" fontFamily={ANTON} fontSize={84} fill={hit ? '#FF3B4E' : '#FFD54F'}>
                      08:15 AM
                    </text>
                  </g>
                  {/* Rising mushroom cloud after frame 28 */}
                  {hit && (
                    <g transform={`translate(360, 820) scale(${0.3 + cloudT * 0.85})`}>
                      <rect x={-55} y={-320} width={110} height={320} rx={30} fill="#FF8A3D" stroke={TURBO_INK} strokeWidth={8} />
                      <ellipse cx={0} cy={-350} rx={210} ry={125} fill="#FFE082" stroke={TURBO_INK} strokeWidth={9} />
                      <ellipse cx={0} cy={-370} rx={150} ry={75} fill="#FFFFFF" opacity={0.75} />
                      <ellipse cx={0} cy={-180} rx={135} ry={34} fill="#FFFFFF" opacity={0.5} />
                    </g>
                  )}
                  <Shockwave lf={lf} at={28} x={360} y={560} color="#FFFFFF" maxR={650} width={28} />
                  <ImpactFlash lf={lf} at={28} color="#FFFFFF" len={16} max={0.96} />
                </g>
              );
            }}
          </TurboShot>

          {/* 5. INJURY — 3 km from Ground Zero */}
          <TurboShot frame={frame} from={B.injury.startFrame} to={B.train.startFrame} transition="glitch" drift={0.08} bg="#1A0B0E">
            {(lf) => (
              <g>
                <RadialBG id="ym-rad" inner="#3D1219" outer="#0E0608" />
                {/* Blast radius radar rings */}
                <g transform="translate(360, 540)">
                  {[300, 215, 130].map((r, i) => (
                    <circle
                      key={r}
                      cx={0}
                      cy={0}
                      r={r}
                      fill={i === 2 ? 'rgba(255,59,78,0.22)' : 'none'}
                      stroke="#FF3B4E"
                      strokeWidth={i === 0 ? 5 : 3}
                      strokeDasharray={i === 0 ? 'none' : '12 10'}
                      opacity={0.75}
                    />
                  ))}
                  <circle cx={0} cy={0} r={18} fill="#FFFFFF" />
                  <text x={0} y={-28} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={22} fill="#FFD54F">
                    ZONA CERO
                  </text>
                  {/* Yamaguchi 3 km dot */}
                  <g transform="translate(205, 120)">
                    <circle cx={0} cy={0} r={22 + Math.sin(lf * 0.4) * 6} fill="#FFD54F" opacity={0.35} />
                    <circle cx={0} cy={0} r={12} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={4} />
                  </g>
                </g>
                <KineticText lf={lf} text="A SOLO 3 KM" y={210} size={96} color="#FFD54F" at={4} entry="slam" />
                <KineticText lf={lf} text="TÍMPANOS ROTOS · QUEMADURAS" y={870} size={38} color="#FF8A9B" at={34} entry="pop" pill="#2A0E15" />
                <NoiseDots lf={lf} color="#FF7B54" count={26} rise={1.6} opacity={0.5} />
              </g>
            )}
          </TurboShot>

          {/* 6. TRAIN — Night train heading home */}
          <TurboShot frame={frame} from={B.train.startFrame} to={B.home.startFrame} transition="whipLeft" drift={0.07} bg="#0B101C">
            {(lf, dur) => {
              const t = prog(lf, 0, dur, easeOut);
              const tx = lerp(-150, 560, t);
              return (
                <g>
                  <RadialBG id="ym-trn" inner="#1D2A44" outer="#080C16" />
                  {/* Night sky stars */}
                  <NoiseDots lf={lf} color="#DCE8FF" count={30} rise={0.2} opacity={0.5} />
                  {/* Tracks */}
                  <rect x={0} y={715} width={720} height={22} fill="#364154" stroke={TURBO_INK} strokeWidth={5} />
                  {/* Headlight beam */}
                  <polygon points={`${tx + 170},605 ${tx + 520},525 ${tx + 520},705`} fill="#FFE082" opacity={0.24} />
                  {/* Train */}
                  <g transform={`translate(${tx}, 620)`}>
                    <rect x={-210} y={-80} width={380} height={155} rx={16} fill="#25324A" stroke={TURBO_INK} strokeWidth={8} />
                    <rect x={-165} y={-48} width={80} height={54} rx={8} fill="#FFE082" stroke={TURBO_INK} strokeWidth={5} />
                    <rect x={-55} y={-48} width={80} height={54} rx={8} fill="#FFE082" stroke={TURBO_INK} strokeWidth={5} />
                    <rect x={55} y={-48} width={80} height={54} rx={8} fill="#FFE082" stroke={TURBO_INK} strokeWidth={5} />
                    <circle cx={-130} cy={86} r={24} fill="#1A202C" stroke="#8898B0" strokeWidth={5} />
                    <circle cx={0} cy={86} r={24} fill="#1A202C" stroke="#8898B0" strokeWidth={5} />
                    <circle cx={120} cy={86} r={24} fill="#1A202C" stroke="#8898B0" strokeWidth={5} />
                  </g>
                  <DateBadge lf={lf} text="TREN DE VUELTA A CASA" y={225} color="#FFD54F" />
                  <KineticText lf={lf} text="HIROSHIMA ──▶ ???" y={340} size={62} color="#FFFFFF" at={16} entry="pop" />
                </g>
              );
            }}
          </TurboShot>

          {/* 7. HOME — NAGASAKI Reveal Smash! */}
          <TurboShot frame={frame} from={B.home.startFrame} to={B.office.startFrame} transition="punch" drift={0.12} bg="#21080C">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={540} colorA="#24080D" colorB="#3D0D16" rays={16} speed={0.8} />
                <KineticText lf={lf} text="¿DÓNDE VIVÍA?" y={330} size={62} color="#FFA8B2" at={0} entry="pop" />
                <KineticText lf={lf} text="NAGASAKI" y={540} size={136} color="#FFD54F" at={24} entry="slam" />
                <AtomicBadge x={360} y={725} scale={1.15} rot={lf * 2.5} color="#FF3B4E" />
                <Shockwave lf={lf} at={24} x={360} y={540} color="#FF3B4E" maxR={520} width={22} />
                <Sparks lf={lf} at={24} x={360} y={540} color="#FFD54F" count={18} />
              </g>
            )}
          </TurboShot>

          {/* 8. OFFICE — Aug 9, Bandaged Yamaguchi Back at Work */}
          <TurboShot frame={frame} from={B.office.startFrame} to={B.crazy.startFrame} transition="slideUp" drift={0.07} bg="#1B1F29">
            {(lf) => (
              <g>
                <RadialBG id="ym-off" inner="#2D3648" outer="#11151E" />
                {/* Office window on back right */}
                <rect x={445} y={240} width={210} height={260} rx={12} fill="#88C8FF" stroke={TURBO_INK} strokeWidth={8} />
                <line x1={550} y1={240} x2={550} y2={500} stroke={TURBO_INK} strokeWidth={6} />
                <line x1={445} y1={370} x2={655} y2={370} stroke={TURBO_INK} strokeWidth={6} />
                {/* Bandaged Yamaguchi explaining */}
                <Stickman
                  id="yama-bandaged"
                  outfit="businessSuit"
                  hat="headband"
                  hatColor="#FFFFFF"
                  outfitColor="#2D3B4E"
                  pose={{
                    x: 230,
                    y: 790 + breathe(lf, 0.2, 3),
                    scale: 0.94,
                    headTurn: 0.45,
                    bodyLean: 8,
                    frame: lf,
                    face: { eyes: 'wide', brows: 'raised', mouth: 'openO', sweat: true },
                    rightArm: { elbow: [78, -24], hand: [128, -72], handShape: 'open' },
                  }}
                />
                {/* Boss across the desk */}
                <Stickman
                  id="boss-desk"
                  outfit="professorTweed"
                  hat="none"
                  pose={{
                    x: 530,
                    y: 790,
                    scale: 0.94,
                    headTurn: -0.45,
                    frame: lf,
                    face: { eyes: 'skeptical', brows: 'skeptical', mouth: 'flat', glasses: true },
                  }}
                />
                <DateBadge lf={lf} text="9 DE AGOSTO · OFICINA" y={185} color="#FFD54F" />
              </g>
            )}
          </TurboShot>

          {/* 9. CRAZY — Boss thinks he's lost his mind */}
          <TurboShot frame={frame} from={B.crazy.startFrame} to={B.twist.startFrame} transition="zoomIn" drift={0.09} bg="#1E1826">
            {(lf) => (
              <g>
                <RadialBG id="ym-crz" inner="#382A4D" outer="#120E18" />
                <Stickman
                  id="boss-crazy"
                  outfit="professorTweed"
                  hat="none"
                  pose={{
                    x: 360,
                    y: 800,
                    scale: 1.15,
                    frame: lf,
                    face: { eyes: 'skeptical', brows: 'furrowed', mouth: 'smirk', glasses: true },
                    rightArm: { elbow: [85, -35], hand: [130, -85], handShape: 'open' },
                  }}
                />
                <KineticText lf={lf} text="«UNA SOLA BOMBA" y={230} size={58} color="#FFFFFF" at={4} entry="pop" />
                <KineticText lf={lf} text="DESTRUYÓ UNA CIUDAD»" y={300} size={52} color="#FFD54F" at={14} entry="pop" />
                <Stamp lf={lf} at={64} text="ESTÁS LOCO" x={360} y={440} color="#FF2E4D" size={82} rotate={-8} />
              </g>
            )}
          </TurboShot>

          {/* 10. TWIST — Second blinding white flash through the office window! */}
          <TurboShot frame={frame} from={B.twist.startFrame} to={B.again.startFrame} transition="cut" drift={0.14} bg="#141824">
            {(lf) => {
              const hit = lf >= 32;
              return (
                <g>
                  <RadialBG id="ym-tw" inner={hit ? '#FFFFFF' : '#26314A'} outer={hit ? '#FFB347' : '#0B0F1A'} />
                  {/* Giant office window */}
                  <rect x={95} y={240} width={530} height={540} rx={18} fill={hit ? '#FFFFFF' : '#80B8E8'} stroke={TURBO_INK} strokeWidth={12} />
                  <line x1={360} y1={240} x2={360} y2={780} stroke={TURBO_INK} strokeWidth={10} />
                  <line x1={95} y1={510} x2={625} y2={510} stroke={TURBO_INK} strokeWidth={10} />
                  {hit && <SpeedLines lf={lf} cx={360} cy={510} color="#FFFFFF" opacity={0.75} inner={120} />}
                  <DateBadge lf={lf} at={32} text="11:02 AM · NAGASAKI" y={185} color="#FF2E4D" textColor="#FFFFFF" />
                  <Shockwave lf={lf} at={32} x={360} y={510} color="#FFFFFF" maxR={660} width={30} />
                  <ImpactFlash lf={lf} at={32} color="#FFFFFF" len={22} max={0.98} />
                </g>
              );
            }}
          </TurboShot>

          {/* 11. AGAIN — 3 km AGAIN, and survives AGAIN */}
          <TurboShot frame={frame} from={B.again.startFrame} to={B.record.startFrame} transition="flash" drift={0.08} bg="#0E1D19">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={540} colorA="#0C1F1A" colorB="#14362C" rays={14} speed={0.4} />
                {/* Two side-by-side survival badges */}
                <g transform={`translate(190, 480) scale(${pop(lf, 4, 10)})`}>
                  <rect x={-145} y={-145} width={290} height={290} rx={24} fill="#122B24" stroke="#3CE398" strokeWidth={7} />
                  <text x={0} y={-55} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill="#FFFFFF">
                    HIROSHIMA
                  </text>
                  <text x={0} y={20} textAnchor="middle" fontFamily={ANTON} fontSize={72} fill="#FFD54F">
                    3 KM
                  </text>
                  <text x={0} y={96} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={36} fill="#3CE398">
                    ✓ VIVIÓ
                  </text>
                </g>
                <g transform={`translate(530, 480) scale(${pop(lf, 24, 10)})`}>
                  <rect x={-145} y={-145} width={290} height={290} rx={24} fill="#122B24" stroke="#3CE398" strokeWidth={7} />
                  <text x={0} y={-55} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill="#FFFFFF">
                    NAGASAKI
                  </text>
                  <text x={0} y={20} textAnchor="middle" fontFamily={ANTON} fontSize={72} fill="#FFD54F">
                    3 KM
                  </text>
                  <text x={0} y={96} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={36} fill="#3CE398">
                    ✓ VIVIÓ
                  </text>
                </g>
                <Stamp lf={lf} at={48} text="SOBREVIVIÓ A LAS 2" x={360} y={760} color="#3CE398" size={58} rotate={-4} />
                <Shockwave lf={lf} at={48} x={360} y={760} color="#3CE398" maxR={420} />
              </g>
            )}
          </TurboShot>

          {/* 12A. RECORD PART 1 — 64 Years Later (1945 -> 2009) */}
          <TurboShot frame={frame} from={B.record.startFrame} to={recordMid} transition="whipRight" drift={0.07} bg="#16141F">
            {(lf) => (
              <g>
                <RadialBG id="ym-rec1" inner="#2F2640" outer="#0E0B14" />
                <Counter lf={lf} from={1945} to={2009} start={4} len={44} y={480} size={156} color="#FFD54F" format={(n) => String(n)} />
                <KineticText lf={lf} text="64 AÑOS DESPUÉS" y={610} size={64} color="#FFFFFF" at={20} entry="pop" />
                <DateBadge lf={lf} text="GOBIERNO DE JAPÓN" y={230} color="#FF3B4E" textColor="#FFFFFF" />
              </g>
            )}
          </TurboShot>

          {/* 12B. RECORD PART 2 — Only Official Double Survivor */}
          <TurboShot frame={frame} from={recordMid} to={B.kicker.startFrame} transition="zoomIn" drift={0.08} bg="#1B1810">
            {(lf) => (
              <g>
                <RadialBG id="ym-rec2" inner="#42351A" outer="#120E08" />
                <g transform={`translate(360, 520) scale(${pop(lf, 0, 10)})`}>
                  <rect x={-265} y={-215} width={530} height={430} rx={22} fill="#FAF2DC" stroke="#FFD54F" strokeWidth={10} />
                  <circle cx={0} cy={-110} r={46} fill="#D92638" />
                  <text x={0} y={-8} textAnchor="middle" fontFamily={ANTON} fontSize={46} fill={TURBO_INK}>
                    ÚNICO SUPERVIVIENTE
                  </text>
                  <text x={0} y={52} textAnchor="middle" fontFamily={ANTON} fontSize={46} fill="#D92638">
                    OFICIAL DE LAS 2 BOMBAS
                  </text>
                  <text x={0} y={135} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={32} fill="#555">
                    HIROSHIMA + NAGASAKI
                  </text>
                </g>
              </g>
            )}
          </TurboShot>

          {/* 13A. KICKER PART 1 — Lived to 93 years old */}
          <TurboShot frame={frame} from={B.kicker.startFrame} to={kickerMid} transition="slideUp" drift={0.06} bg="#1B2638">
            {(lf) => (
              <g>
                <RadialBG id="ym-end" inner="#5C4438" outer="#141C2B" cy="35%" />
                <circle cx={360} cy={380} r={140} fill="#FFD54F" opacity={0.22} />
                <Counter lf={lf} from={29} to={93} start={6} len={40} y={520} size={172} color="#FFD54F" />
                <KineticText lf={lf} text="AÑOS DE VIDA" y={625} size={68} color="#FFFFFF" at={16} entry="pop" />
                <DateBadge lf={lf} text="1916 — 2010" y={230} color="#FFFFFF" />
              </g>
            )}
          </TurboShot>

          {/* 13B. KICKER POLL — Suerte vs Destino */}
          <TurboShot frame={frame} from={kickerMid} to={YAMAGUCHI_DURATION + 1} transition="punch" drift={0.05} bg="#0E0C18">
            {(lf) => (
              <g>
                <rect x={0} y={0} width={360} height={VIEW_H} fill="#144A39" />
                <rect x={360} y={0} width={360} height={VIEW_H} fill="#3B1A5C" />
                <line x1={360} y1={0} x2={360} y2={VIEW_H} stroke="#FFD54F" strokeWidth={10} />
                <KineticText lf={lf} text="SUERTE" x={180} y={540} size={82} color="#69F0AE" at={4} entry="pop" />
                <KineticText lf={lf} text="DESTINO" x={540} y={540} size={82} color="#FFD54F" at={10} entry="pop" />
                <circle cx={360} cy={510} r={54} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={8} />
                <text x={360} y={530} textAnchor="middle" fontFamily={ANTON} fontSize={52} fill={TURBO_INK}>
                  O
                </text>
                <KineticText lf={lf} text="¿TÚ QUÉ CREES? 👇" y={270} size={58} color="#FFFFFF" at={2} entry="drop" />
              </g>
            )}
          </TurboShot>
        </PunchStage>

        <ChapterTicks frame={frame} boundaries={chapterBounds} y={64} color="#FF3B4E" />
      </svg>

      <CinemaFXLayer camZoom={1.06} particles="fireflies" particleColor="#FF7B54" particleCount={10} halation={0.14} chromaticEdge={0.08} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={88} opacity={0.72} />}
      {showSubtitles && <TurboSubtitles cues={YAMAGUCHI_SUBTITLES} y={1020} fontSize={54} highlightPill="#FF2E4D" />}
    </div>
  );
};
