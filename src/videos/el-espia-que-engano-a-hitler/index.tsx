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
import { GARBO_BEATS, GARBO_DURATION, GARBO_SUBTITLES } from './subtitles';

export interface ElEspiaQueEnganoAHitlerProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const B = GARBO_BEATS;
const PUNCHES = highlightFrames(GARBO_SUBTITLES);
const SHAKES = [
  B.hook.startFrame + 24,
  B.who.startFrame + 82,
  B.nazis.startFrame + 16,
  B.mi5.startFrame + 24,
  B.dday.startFrame + 8,
  B.medals.startFrame + 22,
  B.both.startFrame + 16,
];

export const ElEspiaQueEnganoAHitler: React.FC<ElEspiaQueEnganoAHitlerProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
}) => {
  const frame = useCurrentFrame();
  const netMid = Math.round((B.network.startFrame + B.network.endFrame) / 2);
  const ddayMid = Math.round((B.dday.startFrame + B.dday.endFrame) / 2);
  const kickerMid = B.kicker.startFrame + 94;

  const chapterBounds = [
    0,
    B.who.startFrame,
    B.lisbon.startFrame,
    B.network.startFrame,
    B.mi5.startFrame,
    B.dday.startFrame,
    B.medals.startFrame,
    GARBO_DURATION,
  ];

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#0B1114' }}>
      <Audio src={staticFile('videos/el-espia-que-engano-a-hitler/audio.m4a')} volume={0.96} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <PunchStage frame={frame} punches={PUNCHES} shakes={SHAKES} punchAmp={0.048} shakeAmp={18}>
          {/* 1. HOOK — Spanish Spy + 27 Ghost Agents */}
          <TurboShot frame={frame} from={0} to={B.who.startFrame} transition="punch" drift={0.09} bg="#121A1D">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={560} colorA="#101B20" colorB="#192D36" rays={16} speed={0.5} />
                {/* Ring of ghost spy silhouettes */}
                {Array.from({ length: 12 }).map((_, i) => {
                  const a = (i / 12) * Math.PI * 2 + lf * 0.015;
                  const gx = 360 + Math.cos(a) * 245;
                  const gy = 590 + Math.sin(a) * 195;
                  return (
                    <g key={i} transform={`translate(${gx}, ${gy})`} opacity={0.34}>
                      <circle cx={0} cy={-16} r={16} fill="#5CE1E6" />
                      <path d="M -22 22 Q 0 -2 22 22 Z" fill="#5CE1E6" />
                    </g>
                  );
                })}
                <Stickman
                  id="garbo-hook"
                  outfit="detectiveTrench"
                  hat="detectiveFedora"
                  outfitColor="#3C352E"
                  hatColor="#241F1B"
                  pose={{
                    x: 360,
                    y: 785 + breathe(lf, 0.16, 4),
                    scale: 1.04,
                    frame: lf,
                    face: { eyes: 'squint', brows: 'raised', mouth: 'smirk' },
                    rightArm: { elbow: [78, -16], hand: [120, -68], handShape: 'point' },
                  }}
                />
                <KineticText lf={lf} text="27 ESPÍAS FALSOS" y={240} size={86} color="#FFD54F" at={2} entry="slam" />
                <Stamp lf={lf} at={24} text="ENGAÑÓ A HITLER" x={360} y={355} color="#FF2E4D" size={62} rotate={-6} />
                <Shockwave lf={lf} at={24} x={360} y={355} color="#FFD54F" maxR={440} />
              </g>
            )}
          </TurboShot>

          {/* 2. WHO — Juan Pujol Rejected by Britain Again & Again */}
          <TurboShot frame={frame} from={B.who.startFrame} to={B.nazis.startFrame} transition="whipLeft" drift={0.07} bg="#1A1518">
            {(lf) => (
              <g>
                <RadialBG id="gb-who" inner="#362830" outer="#120D10" />
                {/* British embassy application folder */}
                <g transform="translate(360, 480)">
                  <rect x={-230} y={-200} width={460} height={400} rx={18} fill="#F3E9D2" stroke={TURBO_INK} strokeWidth={9} />
                  <text x={0} y={-125} textAnchor="middle" fontFamily={ANTON} fontSize={40} fill={TURBO_INK}>
                    SOLICITUD MI5 🇬🇧
                  </text>
                  <line x1={-190} y1={-100} x2={190} y2={-100} stroke={TURBO_INK} strokeWidth={4} />
                  <text x={0} y={-35} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={34} fill="#333">
                    JUAN PUJOL GARCÍA
                  </text>
                  <text x={0} y={20} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={26} fill="#666">
                    VOLUNTARIO ESPAÑOL
                  </text>
                </g>
                <Stamp lf={lf} at={64} text="RECHAZADO" x={360} y={440} color="#D92638" size={76} rotate={-12} />
                <Stamp lf={lf} at={92} text="NO" x={495} y={580} color="#D92638" size={88} rotate={11} />
                <Stamp lf={lf} at={116} text="DENEGADO" x={265} y={625} color="#D92638" size={64} rotate={-5} />
                <DateBadge lf={lf} text="JUAN PUJOL · ESPAÑA" y={200} color="#FFD54F" />
              </g>
            )}
          </TurboShot>

          {/* 3. NAZIS — Absurd Plan B */}
          <TurboShot frame={frame} from={B.nazis.startFrame} to={B.lisbon.startFrame} transition="glitch" drift={0.11} bg="#1C090C">
            {(lf) => (
              <g>
                <RadialBG id="gb-nazi" inner="#52121C" outer="#100507" />
                <SpeedLines lf={lf} cy={560} color="#FF3B4E" opacity={0.3} inner={200} />
                <Stickman
                  id="garbo-planb"
                  outfit="detectiveTrench"
                  hat="detectiveFedora"
                  outfitColor="#3C352E"
                  hatColor="#241F1B"
                  pose={{
                    x: 360,
                    y: 780,
                    scale: 1.12,
                    frame: lf,
                    face: { eyes: 'winkRight', brows: 'raised', mouth: 'bigSmile' },
                    rightArm: { elbow: [80, -30], hand: [120, -90], handShape: 'thumbsUp' },
                  }}
                />
                <KineticText lf={lf} text="PLAN B:" y={230} size={74} color="#FFD54F" at={2} entry="pop" />
                <KineticText lf={lf} text="SE OFRECIÓ A LOS NAZIS" y={325} size={62} color="#FF5D73" at={16} entry="slam" />
              </g>
            )}
          </TurboShot>

          {/* 4. LISBON — Split Screen: Told them London, actually in Lisbon */}
          <TurboShot frame={frame} from={B.lisbon.startFrame} to={B.reports.startFrame} transition="whipUp" drift={0.07} bg="#0E1520">
            {(lf) => (
              <g>
                {/* Top Half: "London" (rainy grey) */}
                <rect x={0} y={0} width={VIEW_W} height={590} fill="#1E2B3D" />
                <KineticText lf={lf} text="LES DIJO: LONDRES 🇬🇧" y={225} size={60} color="#8CC8FF" at={4} entry="slideL" />
                {/* Big Ben silhouette */}
                <g transform="translate(360, 480)">
                  <rect x={-48} y={-190} width={96} height={240} fill="#324663" stroke={TURBO_INK} strokeWidth={7} />
                  <polygon points="-56,-190 0,-255 56,-190" fill="#26364D" stroke={TURBO_INK} strokeWidth={7} />
                  <circle cx={0} cy={-130} r={30} fill="#FFE082" stroke={TURBO_INK} strokeWidth={5} />
                </g>
                <Stamp lf={lf} at={30} text="MENTIRA" x={510} y={400} color="#FF2E4D" size={56} rotate={12} />

                {/* Divider */}
                <line x1={0} y1={590} x2={VIEW_W} y2={590} stroke="#FFD54F" strokeWidth={10} />

                {/* Bottom Half: "Lisbon" (sunny orange) */}
                <rect x={0} y={590} width={VIEW_W} height={690} fill="#C96F28" />
                <circle cx={590} cy={700} r={62} fill="#FFE066" />
                <KineticText lf={lf} text="REALIDAD: LISBOA 🇵🇹" y={715} size={60} color="#FFFFFF" at={48} entry="slideR" />
                <Stickman
                  id="garbo-lisbon"
                  outfit="casualTee"
                  hat="baseballCap"
                  outfitColor="#5CE1E6"
                  pose={{
                    x: 220,
                    y: 910 + breathe(lf, 0.2, 4),
                    scale: 0.72,
                    frame: lf,
                    face: { eyes: 'happyArc', brows: 'raised', mouth: 'bigSmile' },
                  }}
                />
              </g>
            )}
          </TurboShot>

          {/* 5. REPORTS — Inventing Intel from Tourist Guide, Maps & Cinema */}
          <TurboShot frame={frame} from={B.reports.startFrame} to={B.network.startFrame} transition="spin" drift={0.07} bg="#1A1713">
            {(lf) => (
              <g>
                <RadialBG id="gb-rep" inner="#3A3124" outer="#110E0A" />
                <KineticText lf={lf} text="SUS «FUENTES» SECRETAS" y={215} size={58} color="#FFD54F" at={2} entry="pop" />
                {/* 3 hilarious prop cards */}
                {[
                  { x: 145, label: 'GUÍA', sub: 'TURÍSTICA', color: '#4FC3F7', at: 12 },
                  { x: 360, label: 'MAPAS', sub: 'DE CALLE', color: '#69F0AE', at: 28 },
                  { x: 575, label: 'CINE', sub: 'NOTICIARIOS', color: '#FF7B54', at: 44 },
                ].map((c) => (
                  <g key={c.label} transform={`translate(${c.x}, 435) scale(${pop(lf, c.at, 10)})`}>
                    <rect x={-96} y={-115} width={192} height={230} rx={20} fill="#231F1A" stroke={c.color} strokeWidth={7} />
                    <text x={0} y={-15} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill={c.color}>
                      {c.label}
                    </text>
                    <text x={0} y={40} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={22} fill="#FFFFFF">
                      {c.sub}
                    </text>
                  </g>
                ))}
                {/* Typewriter fake report */}
                <g transform={`translate(360, 740) scale(${pop(lf, 54, 10)})`}>
                  <rect x={-260} y={-95} width={520} height={190} rx={16} fill="#F5ECD7" stroke={TURBO_INK} strokeWidth={8} />
                  <TypeOn lf={lf} text="INFORME SECRETO #42:" start={58} cps={1.3} x={0} y={-25} size={28} color="#B81D24" />
                  <TypeOn lf={lf} text="«100% INVENTADO EN CASA»" start={74} cps={1.3} x={0} y={35} size={28} color={TURBO_INK} />
                </g>
              </g>
            )}
          </TurboShot>

          {/* 6A. NETWORK PART 1 — Conspiracy Board Spawning Agents */}
          <TurboShot frame={frame} from={B.network.startFrame} to={netMid} transition="cut" drift={0.08} bg="#141820">
            {(lf) => (
              <g>
                <GridBG lf={lf} bg="#111722" color="#24354F" />
                <KineticText lf={lf} text="RED DE ESPÍAS" y={210} size={78} color="#FFD54F" at={2} entry="slam" />
                {/* Red string web + agent cards popping in */}
                {[
                  [160, 380],
                  [360, 350],
                  [560, 380],
                  [130, 565],
                  [360, 550],
                  [590, 565],
                  [200, 745],
                  [520, 745],
                ].map(([nx, ny], i) => {
                  const s = pop(lf, 6 + i * 8, 8);
                  return (
                    <g key={i}>
                      <line x1={360} y1={550} x2={nx} y2={ny} stroke="#FF2E4D" strokeWidth={4} opacity={s * 0.8} />
                      <g transform={`translate(${nx}, ${ny}) scale(${s})`}>
                        <rect x={-52} y={-62} width={104} height={124} rx={12} fill="#1F2C40" stroke="#5CE1E6" strokeWidth={5} />
                        <circle cx={0} cy={-14} r={22} fill="#FAF7F2" stroke={TURBO_INK} strokeWidth={4} />
                        <text x={0} y={42} textAnchor="middle" fontFamily={ANTON} fontSize={26} fill="#FFD54F">
                          #{String(i + 1).padStart(2, '0')}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>
            )}
          </TurboShot>

          {/* 6B. NETWORK PART 2 — Counter rolling up to 27 FAKE AGENTS */}
          <TurboShot frame={frame} from={netMid} to={B.salaries.startFrame} transition="punch" drift={0.1} bg="#0E1521">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={520} colorA="#0E1521" colorB="#172438" rays={16} speed={0.6} />
                <Counter lf={lf} from={1} to={27} start={2} len={36} y={510} size={220} color="#5CE1E6" />
                <KineticText lf={lf} text="AGENTES FICTICIOS" y={630} size={66} color="#FFFFFF" at={14} entry="pop" />
                <Stamp lf={lf} at={38} text="0 REALES" x={360} y={760} color="#FF2E4D" size={76} rotate={-6} />
              </g>
            )}
          </TurboShot>

          {/* 7. SALARIES — Nazis paying salaries to people who don't exist */}
          <TurboShot frame={frame} from={B.salaries.startFrame} to={B.mi5.startFrame} transition="whipRight" drift={0.07} bg="#122118">
            {(lf) => (
              <g>
                <RadialBG id="gb-sal" inner="#1E422E" outer="#0A140F" />
                <Confetti lf={lf} at={6} colors={['#69F0AE', '#FFD54F', '#A5D6A7']} w={28} h={16} />
                <KineticText lf={lf} text="NÓMINA ALEMANA" y={230} size={74} color="#FFD54F" at={2} entry="slam" />
                {/* 3 empty ghost chairs getting paid */}
                {[165, 360, 555].map((cx, i) => (
                  <g key={i} transform={`translate(${cx}, 560)`}>
                    <rect x={-72} y={-95} width={144} height={190} rx={18} fill="none" stroke="#69F0AE" strokeWidth={5} strokeDasharray="12 8" />
                    <text x={0} y={-10} textAnchor="middle" fontFamily={ANTON} fontSize={72} fill="#69F0AE" opacity={0.45}>
                      ?
                    </text>
                    <text x={0} y={62} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={26} fill="#FFD54F">
                      $$$ PAGADO
                    </text>
                  </g>
                ))}
                <Stamp lf={lf} at={42} text="NO EXISTÍAN" x={360} y={785} color="#FF2E4D" size={72} rotate={-5} />
              </g>
            )}
          </TurboShot>

          {/* 8. MI5 — British Intelligence Hires Him Instantly */}
          <TurboShot frame={frame} from={B.mi5.startFrame} to={B.dday.startFrame} transition="flash" drift={0.09} bg="#0E1A30">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={520} colorA="#0E1B33" colorB="#172E54" rays={16} speed={0.5} />
                <KineticText lf={lf} text="MI5 · LONDRES 🇬🇧" y={225} size={74} color="#8CC8FF" at={2} entry="pop" />
                <g transform={`translate(360, 515) scale(${pop(lf, 8, 10)})`}>
                  <rect x={-250} y={-165} width={500} height={330} rx={26} fill="#14233D" stroke="#FFD54F" strokeWidth={9} />
                  <text x={0} y={-55} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={32} fill="#8CC8FF">
                    NOMBRE EN CLAVE:
                  </text>
                  <text x={0} y={55} textAnchor="middle" fontFamily={ANTON} fontSize={116} fill="#FFD54F">
                    GARBO
                  </text>
                </g>
                <Stamp lf={lf} at={24} text="FICHADO ✓" x={360} y={765} color="#3CE398" size={76} rotate={-6} />
                <Shockwave lf={lf} at={24} x={360} y={765} color="#3CE398" maxR={420} />
              </g>
            )}
          </TurboShot>

          {/* 9A. D-DAY PART 1 — June 1944 Map: Normandy vs Calais */}
          <TurboShot frame={frame} from={B.dday.startFrame} to={ddayMid} transition="punch" drift={0.08} bg="#0D1924">
            {(lf) => (
              <g>
                <GridBG lf={lf} bg="#0C1722" color="#1E3C57" />
                <DateBadge lf={lf} text="JUNIO 1944 · DÍA D" y={195} color="#FF2E4D" textColor="#FFFFFF" />
                {/* Simplified English Channel map */}
                <path d="M 0 280 Q 320 360 720 260 L 720 240 L 0 240 Z" fill="#2A4259" />
                <path d="M 0 650 Q 260 610 470 540 L 720 490 L 720 920 L 0 920 Z" fill="#2C4034" stroke="#69F0AE" strokeWidth={5} />
                <text x={360} y={325} textAnchor="middle" fontFamily={ANTON} fontSize={36} fill="#8CC8FF">
                  REINO UNIDO 🇬🇧
                </text>
                {/* Real attack: Normandy */}
                <g transform="translate(215, 675)">
                  <circle cx={0} cy={0} r={24} fill="#3CE398" stroke="#FFFFFF" strokeWidth={5} />
                  <text x={0} y={62} textAnchor="middle" fontFamily={ANTON} fontSize={40} fill="#3CE398">
                    NORMANDÍA
                  </text>
                  <text x={0} y={98} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={24} fill="#FFFFFF">
                    (ATAQUE REAL)
                  </text>
                </g>
                {/* Fake target: Calais */}
                <g transform="translate(530, 565)">
                  <circle cx={0} cy={0} r={28 + Math.sin(lf * 0.35) * 6} fill="#FF2E4D" opacity={0.35} />
                  <circle cx={0} cy={0} r={20} fill="#FF2E4D" stroke="#FFD54F" strokeWidth={5} />
                  <text x={0} y={62} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill="#FFD54F">
                    CALAIS
                  </text>
                  <text x={0} y={98} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={24} fill="#FF8A9B">
                    (SEÑUELO)
                  </text>
                </g>
              </g>
            )}
          </TurboShot>

          {/* 9B. D-DAY PART 2 — Radio Telegram Deception */}
          <TurboShot frame={frame} from={ddayMid} to={B.twist.startFrame} transition="glitch" drift={0.07} bg="#15121A">
            {(lf) => (
              <g>
                <RadialBG id="gb-rad" inner="#382128" outer="#0E0B12" />
                <KineticText lf={lf} text="MENSAJE A BERLÍN" y={225} size={62} color="#FF5D73" at={2} entry="pop" />
                {/* Pulsing radio waves */}
                {[0, 1, 2].map((i) => {
                  const p = ((lf + i * 16) % 48) / 48;
                  return <circle key={i} cx={360} cy={340} r={40 + p * 180} fill="none" stroke="#FFD54F" strokeWidth={5} opacity={1 - p} />;
                })}
                <g transform="translate(360, 595)">
                  <rect x={-275} y={-145} width={550} height={290} rx={22} fill="#FAF2DC" stroke={TURBO_INK} strokeWidth={9} />
                  <TypeOn lf={lf} text="«NORMANDÍA ES UNA" start={6} cps={1.3} x={0} y={-45} size={32} color={TURBO_INK} />
                  <TypeOn lf={lf} text="DISTRACCIÓN." start={24} cps={1.3} x={0} y={10} size={36} color="#D92638" />
                  <TypeOn lf={lf} text="EL ATAQUE ES EN CALAIS»" start={42} cps={1.3} x={0} y={72} size={30} color={TURBO_INK} />
                </g>
              </g>
            )}
          </TurboShot>

          {/* 10. TWIST — Hitler Believes It! Divisions Stuck in Calais */}
          <TurboShot frame={frame} from={B.twist.startFrame} to={B.medals.startFrame} transition="flash" drift={0.09} bg="#1A1214">
            {(lf) => {
              const wks = Math.min(7, 1 + Math.floor(lf / 18));
              return (
                <g>
                  <RadialBG id="gb-tw" inner="#422226" outer="#10090B" />
                  <KineticText lf={lf} text="HITLER LE CREE" y={230} size={86} color="#FFD54F" at={4} entry="slam" />
                  {/* Parked tanks waiting in Calais */}
                  {[160, 360, 560].map((tx, i) => (
                    <g key={i} transform={`translate(${tx}, 520)`}>
                      <rect x={-64} y={-22} width={128} height={54} rx={12} fill="#4E5B52" stroke={TURBO_INK} strokeWidth={6} />
                      <rect x={-34} y={-50} width={68} height={32} rx={8} fill="#627367" stroke={TURBO_INK} strokeWidth={5} />
                      <line x1={32} y1={-36} x2={78} y2={-36} stroke={TURBO_INK} strokeWidth={9} strokeLinecap="round" />
                      <rect x={-68} y={30} width={136} height={24} rx={12} fill="#252B27" stroke={TURBO_INK} strokeWidth={5} />
                    </g>
                  ))}
                  <DateBadge lf={lf} text={`ESPERANDO EN CALAIS · SEMANA ${wks}`} y={700} color="#FF2E4D" textColor="#FFFFFF" />
                  <Stamp lf={lf} at={54} text="TRAMPA PERFECTA" x={360} y={825} color="#3CE398" size={58} rotate={-4} />
                </g>
              );
            }}
          </TurboShot>

          {/* 11. MEDALS — Iron Cross (Germany) + MBE (UK) */}
          <TurboShot frame={frame} from={B.medals.startFrame} to={B.both.startFrame} transition="zoomIn" drift={0.08} bg="#16141F">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={520} colorA="#16141F" colorB="#242038" rays={16} speed={0.4} />
                {/* Left Medal: Iron Cross */}
                <g transform={`translate(190, 520) scale(${pop(lf, 12, 10)})`}>
                  <rect x={-145} y={-185} width={290} height={370} rx={24} fill="#1E1824" stroke="#FF5D73" strokeWidth={7} />
                  <path d="M -18 -95 L 18 -95 L 18 -38 L 75 -38 L 75 -2 L 18 -2 L 18 55 L -18 55 L -18 -2 L -75 -2 L -75 -38 L -18 -38 Z" fill="#2A2E38" stroke="#FFFFFF" strokeWidth={6} />
                  <text x={0} y={115} textAnchor="middle" fontFamily={ANTON} fontSize={36} fill="#FFFFFF">
                    CRUZ DE HIERRO
                  </text>
                  <text x={0} y={154} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={24} fill="#FF5D73">
                    ALEMANIA
                  </text>
                </g>
                {/* Right Medal: British MBE */}
                <g transform={`translate(530, 520) scale(${pop(lf, 56, 10)})`}>
                  <rect x={-145} y={-185} width={290} height={370} rx={24} fill="#1E1824" stroke="#FFD54F" strokeWidth={7} />
                  <circle cx={0} cy={-20} r={64} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={7} />
                  <text x={0} y={-4} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill={TURBO_INK}>
                    MBE
                  </text>
                  <text x={0} y={115} textAnchor="middle" fontFamily={ANTON} fontSize={36} fill="#FFFFFF">
                    MEDALLA DEL REY
                  </text>
                  <text x={0} y={154} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={24} fill="#5CE1E6">
                    REINO UNIDO 🇬🇧
                  </text>
                </g>
                <KineticText lf={lf} text="RESULTADO" y={215} size={78} color="#FFD54F" at={2} entry="slam" />
                <Sparks lf={lf} at={22} x={190} y={500} color="#FF5D73" />
                <Sparks lf={lf} at={60} x={530} y={500} color="#FFD54F" />
              </g>
            )}
          </TurboShot>

          {/* 12. BOTH — Decorated by BOTH Sides of the Same War */}
          <TurboShot frame={frame} from={B.both.startFrame} to={B.kicker.startFrame} transition="punch" drift={0.1} bg="#16221C">
            {(lf) => (
              <g>
                <RadialBG id="gb-both" inner="#224A38" outer="#0B1410" />
                <Confetti lf={lf} at={4} colors={['#FFD54F', '#5CE1E6', '#FF5D73', '#FFFFFF']} />
                <Stickman
                  id="garbo-hero"
                  outfit="detectiveTrench"
                  hat="detectiveFedora"
                  outfitColor="#3C352E"
                  hatColor="#241F1B"
                  pose={{
                    x: 360,
                    y: 785 + breathe(lf, 0.2, 4),
                    scale: 1.05,
                    frame: lf,
                    face: { eyes: 'happyArc', brows: 'raised', mouth: 'bigSmile' },
                    leftArm: { elbow: [-80, -30], hand: [-120, -90], handShape: 'open' },
                    rightArm: { elbow: [80, -30], hand: [120, -90], handShape: 'open' },
                  }}
                />
                <KineticText lf={lf} text="CONDECORADO POR" y={240} size={62} color="#FFFFFF" at={2} entry="pop" />
                <KineticText lf={lf} text="LOS 2 BANDOS" y={345} size={98} color="#FFD54F" at={14} entry="slam" />
                <Shockwave lf={lf} at={16} x={360} y={345} color="#FFD54F" maxR={480} />
              </g>
            )}
          </TurboShot>

          {/* 13A. KICKER PART 1 — Faked his own death & disappeared to Venezuela */}
          <TurboShot frame={frame} from={B.kicker.startFrame} to={kickerMid} transition="slideUp" drift={0.07} bg="#12242E">
            {(lf) => (
              <g>
                <RadialBG id="gb-ven" inner="#1D4A5E" outer="#0A161F" />
                {/* Fake tombstone on left, sunny palm tree on right */}
                <g transform={`translate(205, 575) scale(${pop(lf, 4, 10)})`}>
                  <path d="M -85 95 L -85 -45 A 85 85 0 0 1 85 -45 L 85 95 Z" fill="#6E7885" stroke={TURBO_INK} strokeWidth={8} />
                  <text x={0} y={-20} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill={TURBO_INK}>
                    R.I.P.
                  </text>
                  <text x={0} y={35} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={22} fill="#D92638">
                    (FINGIDA)
                  </text>
                </g>
                <g transform={`translate(525, 575) scale(${pop(lf, 32, 10)})`}>
                  <circle cx={0} cy={-30} r={92} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={8} />
                  <text x={0} y={-12} textAnchor="middle" fontFamily={ANTON} fontSize={42} fill={TURBO_INK}>
                    VENEZUELA
                  </text>
                  <text x={0} y={35} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={28} fill="#1A5C38">
                    🌴 LIBRE
                  </text>
                </g>
                <KineticText lf={lf} text="FINGIÓ SU MUERTE" y={230} size={74} color="#FFD54F" at={4} entry="slam" />
              </g>
            )}
          </TurboShot>

          {/* 13B. KICKER POLL — Best Spy in History? */}
          <TurboShot frame={frame} from={kickerMid} to={GARBO_DURATION + 1} transition="punch" drift={0.05} bg="#0E101C">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={520} colorA="#0E1426" colorB="#172442" rays={16} speed={0.5} />
                <KineticText lf={lf} text="¿EL MEJOR ESPÍA" y={360} size={78} color="#FFFFFF" at={2} entry="slam" />
                <KineticText lf={lf} text="DE LA HISTORIA?" y={455} size={86} color="#FFD54F" at={10} entry="pop" />
                <KineticText lf={lf} text="COMENTA 👇" y={635} size={64} color="#5CE1E6" at={20} entry="pop" pill="#142642" />
              </g>
            )}
          </TurboShot>
        </PunchStage>

        <ChapterTicks frame={frame} boundaries={chapterBounds} y={64} color="#5CE1E6" />
      </svg>

      <CinemaFXLayer camZoom={1.06} particles="pollen" particleColor="#5CE1E6" particleCount={10} halation={0.14} chromaticEdge={0.08} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={88} opacity={0.72} />}
      {showSubtitles && <TurboSubtitles cues={GARBO_SUBTITLES} y={1020} fontSize={54} highlightPill="#FF2E4D" />}
    </div>
  );
};
