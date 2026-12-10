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
import { EMU_BEATS, EMU_DURATION, EMU_SUBTITLES } from './subtitles';

export interface LaGuerraDeLosEmusProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const B = EMU_BEATS;
const PUNCHES = highlightFrames(EMU_SUBTITLES);
const SHAKES = [
  B.hook.startFrame + 36,
  B.army.startFrame + 14,
  B.try2.startFrame + 58,
  B.twist.startFrame + 28,
  B.kicker.startFrame + 24,
];

/** Expressive cartoon Emu with running legs, bobbing neck, optional crown & sunglasses. */
const Emu: React.FC<{
  x: number;
  y: number;
  scale?: number;
  lf?: number;
  running?: boolean;
  flipX?: boolean;
  crown?: boolean;
  shades?: boolean;
}> = ({ x, y, scale = 1, lf = 0, running = false, flipX = false, crown = false, shades = false }) => {
  const stride = running ? Math.sin(lf * 0.7) * 32 : 0;
  const bob = running ? Math.abs(Math.sin(lf * 0.7)) * -12 : breathe(lf, 0.18, 3);
  return (
    <g transform={`translate(${x}, ${y + bob}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Legs */}
      <line x1={-16} y1={45} x2={-16 - stride} y2={132} stroke="#D99B4E" strokeWidth={11} strokeLinecap="round" />
      <line x1={18} y1={45} x2={18 + stride} y2={132} stroke="#D99B4E" strokeWidth={11} strokeLinecap="round" />
      {/* Fluffy body */}
      <ellipse cx={0} cy={12} rx={68} ry={48} fill="#7A5A3E" stroke={TURBO_INK} strokeWidth={8} />
      <path d="M -52 -4 Q -10 -34 45 -6" fill="none" stroke="#9E7958" strokeWidth={7} strokeLinecap="round" />
      {/* Tail feathers */}
      <path d="M -62 6 L -95 -14 L -86 14 L -98 28 L -60 28 Z" fill="#5D422B" stroke={TURBO_INK} strokeWidth={7} strokeLinejoin="round" />
      {/* Long curved neck */}
      <path d="M 42 -8 Q 62 -74 54 -132" fill="none" stroke="#8C6A4C" strokeWidth={24} strokeLinecap="round" />
      <path d="M 42 -8 Q 62 -74 54 -132" fill="none" stroke={TURBO_INK} strokeWidth={7} strokeLinecap="round" />
      {/* Head */}
      <circle cx={56} cy={-144} r={26} fill="#7A5A3E" stroke={TURBO_INK} strokeWidth={7} />
      {/* Beak */}
      <polygon points="78,-150 116,-140 78,-130" fill="#F2B84B" stroke={TURBO_INK} strokeWidth={6} strokeLinejoin="round" />
      {/* Eye or cool shades */}
      {shades ? (
        <g>
          <rect x={44} y={-158} width={36} height={18} rx={4} fill="#141414" stroke="#FFD54F" strokeWidth={3} />
          <line x1={48} y1={-152} x2={58} y2={-144} stroke="#FFFFFF" strokeWidth={3} />
        </g>
      ) : (
        <g>
          <circle cx={64} cy={-148} r={8} fill="#FFFFFF" stroke={TURBO_INK} strokeWidth={3} />
          <circle cx={66} cy={-148} r={4} fill={TURBO_INK} />
        </g>
      )}
      {crown && (
        <polygon
          points="36,-168 44,-196 56,-178 68,-196 76,-168"
          fill="#FFD54F"
          stroke={TURBO_INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      )}
    </g>
  );
};

export const LaGuerraDeLosEmus: React.FC<LaGuerraDeLosEmusProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
}) => {
  const frame = useCurrentFrame();
  const try3Mid = Math.round((B.try3.startFrame + B.try3.endFrame) / 2);
  const kickerMid = B.kicker.startFrame + 98;

  const chapterBounds = [
    0,
    B.invasion.startFrame,
    B.army.startFrame,
    B.try1.startFrame,
    B.try2.startFrame,
    B.try3.startFrame,
    B.twist.startFrame,
    EMU_DURATION,
  ];

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#1A120A' }}>
      <Audio src={staticFile('videos/la-guerra-de-los-emus/audio.m4a')} volume={0.96} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <PunchStage frame={frame} punches={PUNCHES} shakes={SHAKES} punchAmp={0.05} shakeAmp={18}>
          {/* 1. HOOK — Giant Smug Emu vs Australian Army */}
          <TurboShot frame={frame} from={0} to={B.invasion.startFrame} transition="punch" drift={0.09} bg="#2B1609">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={560} colorA="#C45A1A" colorB="#9E4212" rays={16} speed={0.6} />
                <rect x={0} y={810} width={VIEW_W} height={470} fill="#6E2E14" stroke={TURBO_INK} strokeWidth={7} />
                <Emu x={340} y={665} scale={1.45} lf={lf} shades crown />
                <KineticText lf={lf} text="AUSTRALIA · 1932" y={205} size={66} color="#FFD54F" at={2} entry="slam" />
                <KineticText lf={lf} text="GUERRA CONTRA PÁJAROS" y={288} size={62} color="#FFFFFF" at={14} entry="pop" />
                <Stamp lf={lf} at={36} text="PERDIÓ EL EJÉRCITO" x={360} y={760} color="#FFD54F" size={56} rotate={-6} />
                <Shockwave lf={lf} at={36} x={360} y={760} color="#FFD54F" maxR={440} />
              </g>
            )}
          </TurboShot>

          {/* 2. INVASION — 20,000 Emus Stampeding Wheat Fields */}
          <TurboShot frame={frame} from={B.invasion.startFrame} to={B.farmers.startFrame} transition="whipLeft" drift={0.08} bg="#36240B">
            {(lf) => (
              <g>
                <RadialBG id="em-inv" inner="#B57A1F" outer="#38220A" />
                {/* Golden wheat stalks */}
                <rect x={0} y={720} width={VIEW_W} height={560} fill="#D9A336" stroke={TURBO_INK} strokeWidth={7} />
                {/* Stampeding emus running across screen */}
                {[0, 1, 2, 3, 4].map((i) => {
                  const ex = ((lf * (14 + i * 2) + i * 190) % 980) - 130;
                  return <Emu key={i} x={ex} y={615 + (i % 2) * 75} scale={0.78 + (i % 2) * 0.14} lf={lf + i * 5} running />;
                })}
                <Counter lf={lf} from={0} to={20000} start={4} len={40} y={290} size={132} color="#FFD54F" />
                <KineticText lf={lf} text="EMÚS INVADEN LOS CAMPOS" y={370} size={52} color="#FFFFFF" at={14} entry="pop" />
              </g>
            )}
          </TurboShot>

          {/* 3. FARMERS — Veterans Begging the Government for Help */}
          <TurboShot frame={frame} from={B.farmers.startFrame} to={B.army.startFrame} transition="slideUp" drift={0.07} bg="#291E12">
            {(lf) => (
              <g>
                <RadialBG id="em-frm" inner="#6B4F2A" outer="#1E140B" />
                <rect x={0} y={815} width={VIEW_W} height={465} fill="#5C3F1E" stroke={TURBO_INK} strokeWidth={7} />
                <Emu x={555} y={705} scale={0.95} lf={lf} flipX />
                <Stickman
                  id="farmer"
                  outfit="flannelApron"
                  hat="baseballCap"
                  outfitColor="#C44D2B"
                  pose={{
                    x: 235,
                    y: 775 + breathe(lf, 0.25, 4),
                    scale: 0.98,
                    frame: lf,
                    face: { eyes: 'wide', brows: 'sad', mouth: 'shoutO', sweat: true },
                    leftArm: { elbow: [-75, -35], hand: [-110, -100], handShape: 'open' },
                    rightArm: { elbow: [75, -35], hand: [110, -100], handShape: 'open' },
                  }}
                />
                <KineticText lf={lf} text="«¡SOCORRO GOBIERNO!»" y={230} size={62} color="#FFD54F" at={6} entry="slam" />
                <DateBadge lf={lf} at={28} text="GRANJEROS VETERANOS" y={325} color="#FF5D73" textColor="#FFFFFF" />
              </g>
            )}
          </TurboShot>

          {/* 4. ARMY — The Government Sends... Machine Guns! */}
          <TurboShot frame={frame} from={B.army.startFrame} to={B.major.startFrame} transition="flash" drift={0.11} bg="#121E12">
            {(lf) => (
              <g>
                <RadialBG id="em-arm" inner="#2B4728" outer="#0B140A" />
                <SpeedLines lf={lf} cy={540} color="#FFD54F" opacity={0.28} inner={220} />
                {/* Stylized Lewis Machine Gun */}
                <g transform={`translate(360, 560) scale(${pop(lf, 10, 10)})`}>
                  <rect x={-195} y={-28} width={340} height={54} rx={10} fill="#39423B" stroke={TURBO_INK} strokeWidth={8} />
                  <rect x={140} y={-14} width={95} height={26} rx={6} fill="#252B26" stroke={TURBO_INK} strokeWidth={7} />
                  {/* Round drum magazine on top */}
                  <ellipse cx={-30} cy={-44} rx={66} ry={22} fill="#5C6B5E" stroke={TURBO_INK} strokeWidth={7} />
                  {/* Tripod legs */}
                  <line x1={30} y1={26} x2={-45} y2={145} stroke={TURBO_INK} strokeWidth={12} strokeLinecap="round" />
                  <line x1={30} y1={26} x2={115} y2={145} stroke={TURBO_INK} strokeWidth={12} strokeLinecap="round" />
                </g>
                <KineticText lf={lf} text="RESPUESTA OFICIAL:" y={225} size={56} color="#A6E3A1" at={2} entry="pop" />
                <KineticText lf={lf} text="AMETRALLADORAS" y={315} size={86} color="#FFD54F" at={14} entry="slam" />
                <Shockwave lf={lf} at={14} x={360} y={560} color="#FFD54F" maxR={480} />
              </g>
            )}
          </TurboShot>

          {/* 5. MAJOR MEREDITH — Loadout HUD */}
          <TurboShot frame={frame} from={B.major.startFrame} to={B.try1.startFrame} transition="whipRight" drift={0.07} bg="#111A14">
            {(lf) => (
              <g>
                <GridBG lf={lf} bg="#101A13" color="#22402A" />
                <DateBadge lf={lf} text="MAYOR MEREDITH" y={195} color="#FFD54F" />
                <Stickman
                  id="meredith"
                  outfit="policeUniform"
                  hat="policeCap"
                  outfitColor="#4A5D3B"
                  hatColor="#3A4A2D"
                  pose={{
                    x: 200,
                    y: 775,
                    scale: 0.92,
                    headTurn: 0.35,
                    frame: lf,
                    face: { eyes: 'angry', brows: 'furrowed', mouth: 'smirk' },
                    rightArm: { elbow: [74, -20], hand: [115, -75], handShape: 'point' },
                  }}
                />
                {/* Loadout stat boxes */}
                <g transform={`translate(500, 440) scale(${pop(lf, 12, 9)})`}>
                  <rect x={-165} y={-72} width={330} height={144} rx={20} fill="#1B2B20" stroke="#69F0AE" strokeWidth={6} />
                  <text x={0} y={-8} textAnchor="middle" fontFamily={ANTON} fontSize={68} fill="#69F0AE">
                    2
                  </text>
                  <text x={0} y={44} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={26} fill="#FFFFFF">
                    AMETRALLADORAS
                  </text>
                </g>
                <g transform={`translate(500, 625) scale(${pop(lf, 28, 9)})`}>
                  <rect x={-165} y={-72} width={330} height={144} rx={20} fill="#1B2B20" stroke="#FFD54F" strokeWidth={6} />
                  <text x={0} y={-8} textAnchor="middle" fontFamily={ANTON} fontSize={64} fill="#FFD54F">
                    10,000
                  </text>
                  <text x={0} y={44} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={26} fill="#FFFFFF">
                    BALAS
                  </text>
                </g>
              </g>
            )}
          </TurboShot>

          {/* 6. TRY 1 — Emus Scatter in All Directions */}
          <TurboShot frame={frame} from={B.try1.startFrame} to={B.try2.startFrame} transition="cut" drift={0.09} bg="#2B1C0E">
            {(lf) => {
              const sc = prog(lf, 16, 48, easeOut);
              return (
                <g>
                  <RadialBG id="em-t1" inner="#6E441F" outer="#1E1208" />
                  <DateBadge lf={lf} text="INTENTO #1" y={195} color="#FF5D73" textColor="#FFFFFF" />
                  {/* Emus scattering radially outward */}
                  {[0, 1, 2, 3, 4, 5].map((i) => {
                    const a = (i / 6) * Math.PI * 2 + 0.3;
                    const dist = 40 + sc * 280;
                    return (
                      <Emu
                        key={i}
                        x={360 + Math.cos(a) * dist}
                        y={560 + Math.sin(a) * dist * 0.72}
                        scale={0.62}
                        lf={lf + i * 3}
                        running
                        flipX={Math.cos(a) < 0}
                      />
                    );
                  })}
                  <Stamp lf={lf} at={64} text="SE DISPERSAN" x={360} y={560} color="#FFD54F" size={76} rotate={-7} />
                </g>
              );
            }}
          </TurboShot>

          {/* 7. TRY 2 — Ambush at the Dam... Gun Jams! */}
          <TurboShot frame={frame} from={B.try2.startFrame} to={B.try3.startFrame} transition="whipLeft" drift={0.08} bg="#162229">
            {(lf) => {
              const jammed = lf >= 54;
              return (
                <g>
                  <RadialBG id="em-t2" inner="#244252" outer="#0E171C" />
                  <DateBadge lf={lf} text="INTENTO #2 · EMBOSCADA" y={195} color="#5CE1E6" />
                  {/* Soldier trying to shoot */}
                  <Stickman
                    id="meredith-jam"
                    outfit="policeUniform"
                    hat="policeCap"
                    outfitColor="#4A5D3B"
                    hatColor="#3A4A2D"
                    pose={{
                      x: 240,
                      y: 780,
                      scale: 0.96,
                      frame: lf,
                      face: {
                        eyes: jammed ? 'xPain' : 'squint',
                        brows: 'furrowed',
                        mouth: jammed ? 'shoutO' : 'flat',
                        sweat: jammed,
                      },
                      rightArm: { elbow: [75, -15], hand: [125, -25], handShape: 'fist' },
                    }}
                  />
                  {/* Emus casually strolling past */}
                  <Emu x={lerp(620, 470, prog(lf, 0, 80))} y={710} scale={0.85} lf={lf} running flipX />
                  {jammed && (
                    <g>
                      <KineticText lf={lf} text="*CLIC*" y={370} size={118} color="#FF5D73" at={54} entry="slam" rotate={-8} />
                      <Stamp lf={lf} at={66} text="ATASCADA" x={360} y={515} color="#FFD54F" size={82} rotate={7} />
                      <Sparks lf={lf} at={54} x={360} y={520} color="#FF5D73" count={14} />
                    </g>
                  )}
                </g>
              );
            }}
          </TurboShot>

          {/* 8A. TRY 3 PART 1 — Machine Gun Mounted on Bouncing Truck */}
          <TurboShot frame={frame} from={B.try3.startFrame} to={try3Mid} transition="whipRight" drift={0.08} bg="#2B1B0D">
            {(lf) => {
              const bump = Math.sin(lf * 1.1) * 14;
              return (
                <g>
                  <RadialBG id="em-t3a" inner="#7D4C1E" outer="#1C1007" />
                  <DateBadge lf={lf} text="INTENTO #3 · CAMIÓN" y={195} color="#FFD54F" />
                  <rect x={0} y={760} width={VIEW_W} height={520} fill="#5E3514" stroke={TURBO_INK} strokeWidth={7} />
                  {/* Bouncing army truck */}
                  <g transform={`translate(245, ${665 + bump}) rotate(${Math.sin(lf * 1.1) * 4})`}>
                    <rect x={-135} y={-68} width={220} height={115} rx={14} fill="#4D5E3E" stroke={TURBO_INK} strokeWidth={8} />
                    <rect x={80} y={-40} width={95} height={87} rx={12} fill="#3E4D32" stroke={TURBO_INK} strokeWidth={8} />
                    <rect x={95} y={-24} width={60} height={38} rx={6} fill="#9EE0FF" stroke={TURBO_INK} strokeWidth={5} />
                    <circle cx={-70} cy={55} r={34} fill="#1E2024" stroke="#A0A8B0" strokeWidth={7} />
                    <circle cx={115} cy={55} r={34} fill="#1E2024" stroke="#A0A8B0" strokeWidth={7} />
                  </g>
                  {/* Emu sprinting effortlessly ahead */}
                  <Emu x={580} y={665} scale={0.92} lf={lf} running shades />
                </g>
              );
            }}
          </TurboShot>

          {/* 8B. TRY 3 PART 2 — 50 KM/H Speedometer */}
          <TurboShot frame={frame} from={try3Mid} to={B.twist.startFrame} transition="punch" drift={0.1} bg="#16141E">
            {(lf) => {
              const spd = prog(lf, 4, 34, easeOut);
              const ang = lerp(-120, 75, spd);
              return (
                <g>
                  <RadialBG id="em-spd" inner="#3A223D" outer="#0E0B14" />
                  <SpeedLines lf={lf} cy={530} color="#FFD54F" opacity={0.3} inner={220} />
                  {/* Giant Speedometer */}
                  <g transform="translate(360, 535)">
                    <circle cx={0} cy={0} r={215} fill="#141824" stroke="#FFD54F" strokeWidth={12} />
                    <line
                      x1={0}
                      y1={0}
                      x2={Math.sin((ang * Math.PI) / 180) * 165}
                      y2={-Math.cos((ang * Math.PI) / 180) * 165}
                      stroke="#FF2E4D"
                      strokeWidth={14}
                      strokeLinecap="round"
                    />
                    <circle cx={0} cy={0} r={22} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={6} />
                  </g>
                  <Counter lf={lf} from={0} to={50} start={4} len={34} y={660} size={118} color="#3CE398" suffix=" KM/H" />
                  <KineticText lf={lf} text="VELOCIDAD DEL EMÚ" y={235} size={64} color="#FFFFFF" at={2} entry="pop" />
                </g>
              );
            }}
          </TurboShot>

          {/* 9. TWIST — 10,000 Bullets Fired, Army Retreats! */}
          <TurboShot frame={frame} from={B.twist.startFrame} to={B.quote.startFrame} transition="flash" drift={0.08} bg="#1C0C12">
            {(lf) => (
              <g>
                <RadialBG id="em-tw" inner="#4A1A26" outer="#12070A" />
                <KineticText lf={lf} text="BALANCE FINAL" y={210} size={74} color="#FFD54F" at={2} entry="slam" />
                {/* Ratio Card */}
                <g transform={`translate(360, 495) scale(${pop(lf, 8, 10)})`}>
                  <rect x={-265} y={-165} width={530} height={330} rx={26} fill="#1A1016" stroke="#FF5D73" strokeWidth={8} />
                  <text x={0} y={-65} textAnchor="middle" fontFamily={ANTON} fontSize={68} fill="#FFFFFF">
                    10,000 BALAS
                  </text>
                  <line x1={-205} y1={-32} x2={205} y2={-32} stroke="#FF5D73" strokeWidth={5} />
                  <text x={0} y={55} textAnchor="middle" fontFamily={ANTON} fontSize={74} fill="#FFD54F">
                    10 BALAS / EMÚ
                  </text>
                  <text x={0} y={120} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={30} fill="#FF8A9B">
                    EL EJÉRCITO SE RETIRA 🏳️
                  </text>
                </g>
                <Stamp lf={lf} at={28} text="RETIRADA" x={360} y={760} color="#FF2E4D" size={86} rotate={-7} />
                <Shockwave lf={lf} at={28} x={360} y={760} color="#FF2E4D" maxR={420} />
              </g>
            )}
          </TurboShot>

          {/* 10. QUOTE INTRO — Meredith Admits Defeat */}
          <TurboShot frame={frame} from={B.quote.startFrame} to={B.quote2.startFrame} transition="zoomIn" drift={0.09} bg="#181F1A">
            {(lf) => (
              <g>
                <RadialBG id="em-q1" inner="#2F3D33" outer="#0E1410" />
                <Stickman
                  id="meredith-defeat"
                  outfit="policeUniform"
                  hat="policeCap"
                  outfitColor="#4A5D3B"
                  hatColor="#3A4A2D"
                  pose={{
                    x: 360,
                    y: 785,
                    scale: 1.15,
                    frame: lf,
                    face: { eyes: 'sad', brows: 'sad', mouth: 'frown', sweat: true },
                  }}
                />
                <KineticText lf={lf} text="MAYOR MEREDITH ADMITIÓ:" y={240} size={56} color="#FFD54F" at={2} entry="pop" />
              </g>
            )}
          </TurboShot>

          {/* 11. QUOTE 2 — Iconic Quote About Tank-Proof Birds */}
          <TurboShot frame={frame} from={B.quote2.startFrame} to={B.kicker.startFrame} transition="slideUp" drift={0.06} bg="#16141C">
            {(lf) => (
              <g>
                <RadialBG id="em-q2" inner="#382A24" outer="#100C0A" />
                <g transform="translate(360, 480)">
                  <rect x={-275} y={-205} width={550} height={410} rx={26} fill="#FAF2DC" stroke="#FFD54F" strokeWidth={10} />
                  <TypeOn lf={lf} text="«CON UN EJÉRCITO QUE" start={4} cps={1.3} x={0} y={-85} size={30} color={TURBO_INK} />
                  <TypeOn lf={lf} text="AGUANTARA LAS BALAS" start={24} cps={1.3} x={0} y={-30} size={30} color="#D92638" />
                  <TypeOn lf={lf} text="COMO ESTOS PÁJAROS," start={44} cps={1.3} x={0} y={25} size={30} color={TURBO_INK} />
                  <TypeOn lf={lf} text="VENCERÍAMOS A CUALQUIERA»" start={64} cps={1.3} x={0} y={90} size={28} color="#1A5C38" />
                </g>
                <Emu x={555} y={765} scale={0.72} lf={lf} flipX crown shades />
              </g>
            )}
          </TurboShot>

          {/* 12A. KICKER PART 1 — The Great Emu War — Emus Win! */}
          <TurboShot frame={frame} from={B.kicker.startFrame} to={kickerMid} transition="punch" drift={0.08} bg="#1A120A">
            {(lf) => (
              <g>
                <SunburstBG lf={lf} cy={520} colorA="#241508" colorB="#42240C" rays={16} speed={0.7} />
                <Confetti lf={lf} at={6} colors={['#FFD54F', '#69F0AE', '#FF5D73', '#FFFFFF']} />
                <KineticText lf={lf} text="LA GRAN GUERRA DEL EMÚ" y={230} size={62} color="#FFD54F" at={2} entry="slam" />
                <Emu x={360} y={595} scale={1.38} lf={lf} crown shades />
                <Stamp lf={lf} at={24} text="GANAN LOS EMÚS 🏆" x={360} y={785} color="#3CE398" size={56} rotate={-4} />
              </g>
            )}
          </TurboShot>

          {/* 12B. KICKER POLL — Team Emu vs Team Army */}
          <TurboShot frame={frame} from={kickerMid} to={EMU_DURATION + 1} transition="punch" drift={0.05} bg="#0E0C12">
            {(lf) => (
              <g>
                <rect x={0} y={0} width={360} height={VIEW_H} fill="#9E4212" />
                <rect x={360} y={0} width={360} height={VIEW_H} fill="#2B4229" />
                <line x1={360} y1={0} x2={360} y2={VIEW_H} stroke="#FFD54F" strokeWidth={10} />
                <KineticText lf={lf} text="EQUIPO" x={180} y={485} size={56} color="#FFFFFF" at={2} entry="pop" />
                <KineticText lf={lf} text="EMÚ" x={180} y={575} size={96} color="#FFD54F" at={6} entry="pop" />
                <KineticText lf={lf} text="EQUIPO" x={540} y={485} size={56} color="#FFFFFF" at={8} entry="pop" />
                <KineticText lf={lf} text="EJÉRCITO" x={540} y={575} size={74} color="#69F0AE" at={12} entry="pop" />
                <circle cx={360} cy={520} r={54} fill="#FFD54F" stroke={TURBO_INK} strokeWidth={8} />
                <text x={360} y={540} textAnchor="middle" fontFamily={ANTON} fontSize={52} fill={TURBO_INK}>
                  VS
                </text>
                <KineticText lf={lf} text="¿DE QUÉ LADO ESTÁS? 👇" y={265} size={54} color="#FFFFFF" at={2} entry="drop" />
              </g>
            )}
          </TurboShot>
        </PunchStage>

        <ChapterTicks frame={frame} boundaries={chapterBounds} y={64} color="#FFD54F" />
      </svg>

      <CinemaFXLayer camZoom={1.06} particles="pollen" particleColor="#FFD54F" particleCount={10} halation={0.14} chromaticEdge={0.08} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={88} opacity={0.72} />}
      {showSubtitles && <TurboSubtitles cues={EMU_SUBTITLES} y={1020} fontSize={54} highlightPill="#FF5722" />}
    </div>
  );
};
