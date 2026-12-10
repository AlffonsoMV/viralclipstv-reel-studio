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
import { PUDINES_BEATS, PUDINES_DURATION, PUDINES_SUBTITLES } from './subtitles';

export interface ElHombreDeLosPudinesProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const INK = PALETTE.ink;
const B = PUDINES_BEATS;

/**
 * "EL HOMBRE DE LOS 12,150 PUDINES" — v2 Kinetic Multi-Scene Edition (@unminutodeporques style)
 * 6 completely distinct kinetic scenes synced to every spoken beat:
 *   Scene 1 (hook): Rain of chocolate pudding cups turning into a soaring First-Class Jet!
 *   Scene 2 (discovery): Macro Promo Sticker Zoom ("10 CÓDIGOS = 1,000 MILLAS" + "$0.25 c/u" math explosion)!
 *   Scene 3 (buying): David sprinting across the supermarket pushing a towering mountain of pudding carts + shocked cashier!
 *   Scene 4 (charity): Mountain of 12,150 peeling barcode stickers → Donation handoff to food bank volunteers!
 *   Scene 5 (payoff): Glowing 1,250,000 Miles Odometer + IRS Tax Deduction Green Checkmark!
 *   Scene 6 (kicker): David relaxing on a golden first-class jet flying around the globe ("Lee la letra pequeña")!
 */
export const ElHombreDeLosPudines: React.FC<ElHombreDeLosPudinesProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();

  const isSky = frame >= B.payoff.startFrame;
  const rtxLights: RtxLight[] = [
    {
      x: 360,
      y: 420,
      color: isSky ? [0.46, 0.82, 1.0] : [1.0, 0.78, 0.44],
      intensity: 0.88,
      radius: 750,
    },
  ];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#110E18' }}>
      <Audio src={staticFile('videos/el-hombre-de-los-pudines/audio.m4a')} volume={0.95} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <defs>
          <radialGradient id="pud-bg-warm" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#32211C" />
            <stop offset="100%" stopColor="#100A0C" />
          </radialGradient>
          <radialGradient id="pud-bg-sky" cx="50%" cy="35%" r="72%">
            <stop offset="0%" stopColor="#1B3C6E" />
            <stop offset="100%" stopColor="#091326" />
          </radialGradient>
          <radialGradient id="pud-bg-green" cx="50%" cy="42%" r="70%">
            <stop offset="0%" stopColor="#14362B" />
            <stop offset="100%" stopColor="#081410" />
          </radialGradient>
        </defs>

        {/* ================================================================
            SCENE 1 (hook): 12,150 Puddings → Free Airplane Hack!
            ================================================================ */}
        <SceneCut frame={frame} from={0} to={B.discovery.startFrame} transition="zoomIn">
          {(lf) => {
            const jetX = lerp(-240, 960, clamp((lf - 75) / 85, 0, 1));
            const jetY = lerp(650, 260, clamp((lf - 75) / 85, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#pud-bg-warm)" />
                {/* Falling chocolate pudding cups */}
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                  const y = ((lf * (8 + (i % 3) * 3) + i * 165) % 1050) - 90;
                  const x = 90 + i * 78;
                  const rot = (lf * (i % 2 === 0 ? 3 : -3) + i * 40) % 360;
                  return (
                    <g key={i} transform={`translate(${x}, ${y}) rotate(${rot})`}>
                      <polygon points="-28,-22 28,-22 20,24 -20,24" fill="#6B3E26" stroke={INK} strokeWidth={5} />
                      <rect x={-32} y={-28} width={64} height={12} rx={4} fill="#FFD54F" stroke={INK} strokeWidth={4} />
                    </g>
                  );
                })}

                {/* Center Big Stat Badge */}
                <g transform={`translate(360, 470) scale(${easeOutBack(clamp(lf / 18, 0, 1))})`}>
                  <rect x={-265} y={-145} width={530} height={290} rx={32} fill="#1A1320" stroke="#FFD54F" strokeWidth={8} />
                  <text x={0} y={-55} textAnchor="middle" fill="#FFB86C" fontSize={36} fontWeight={900} fontFamily="system-ui">
                    12,150 PUDINES
                  </text>
                  <text x={0} y={32} textAnchor="middle" fill="#FFFFFF" fontSize={68} fontWeight={900} fontFamily="system-ui">
                    = VUELOS
                  </text>
                  <text x={0} y={102} textAnchor="middle" fill="#3CE398" fontSize={54} fontWeight={900} fontFamily="system-ui">
                    GRATIS ✈
                  </text>
                </g>

                {/* Soaring Jet Crossing Screen */}
                {lf >= 75 && (
                  <g transform={`translate(${jetX}, ${jetY}) rotate(-22)`}>
                    <path d="M -90 0 L 85 -16 L 120 0 L 85 16 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
                    <path d="M -15 -12 L -50 -78 L -18 -78 L 28 -12 Z" fill="#66E0FF" stroke={INK} strokeWidth={5} />
                    <path d="M -15 12 L -50 78 L -18 78 L 28 12 Z" fill="#66E0FF" stroke={INK} strokeWidth={5} />
                  </g>
                )}
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 2 (discovery): Macro Promo Sticker + $0.25 Math Breakdown
            ================================================================ */}
        <SceneCut frame={frame} from={B.discovery.startFrame} to={B.buying.startFrame} transition="slideUp">
          {(lf) => {
            const card1 = easeOutBack(clamp(lf / 18, 0, 1));
            const card2 = easeOutBack(clamp((lf - 135) / 18, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#pud-bg-sky)" />
                <text x={360} y={168} textAnchor="middle" fill="#8CC8FF" fontSize={30} fontWeight={900} fontFamily="monospace">
                  1999 — EL FALLO EN LA PROMOCIÓN
                </text>

                {/* Macro Promo Coupon */}
                <g transform={`translate(360, 415) rotate(-3) scale(${card1})`}>
                  <rect x={-270} y={-155} width={540} height={310} rx={28} fill="#FFFDF2" stroke={INK} strokeWidth={9} />
                  <rect x={-270} y={-155} width={540} height={74} rx={24} fill="#E53935" stroke={INK} strokeWidth={8} />
                  <text x={0} y={-105} textAnchor="middle" fill="#FFFFFF" fontSize={34} fontWeight={900} fontFamily="system-ui">
                    OFERTA HEALTHY CHOICE
                  </text>
                  <text x={0} y={-5} textAnchor="middle" fill={INK} fontSize={42} fontWeight={900} fontFamily="system-ui">
                    10 CÓDIGOS DE PUDÍN
                  </text>
                  <text x={0} y={56} textAnchor="middle" fill="#E53935" fontSize={44} fontWeight={900} fontFamily="system-ui">
                    ↓
                  </text>
                  <text x={0} y={120} textAnchor="middle" fill="#1565C0" fontSize={54} fontWeight={900} fontFamily="system-ui">
                    1,000 MILLAS ✈
                  </text>
                </g>

                {/* $0.25 Price Tag Pop */}
                <g transform={`translate(360, 725) scale(${card2})`} opacity={card2}>
                  <rect x={-250} y={-76} width={500} height={152} rx={26} fill="#142920" stroke="#3CE398" strokeWidth={7} />
                  <text x={0} y={-12} textAnchor="middle" fill="#A6F7D0" fontSize={28} fontWeight={800} fontFamily="system-ui">
                    PRECIO POR PUDÍN EN LIQUIDACIÓN
                  </text>
                  <text x={0} y={52} textAnchor="middle" fill="#3CE398" fontSize={64} fontWeight={900} fontFamily="monospace">
                    $0.25 USD 🔥
                  </text>
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 3 (buying): David Pushing Towering Pudding Cart + Shocked Cashier!
            ================================================================ */}
        <SceneCut frame={frame} from={B.buying.startFrame} to={B.charity.startFrame} transition="cut">
          {(lf) => {
            const cartX = lerp(-120, 290, easeOut(clamp(lf / 75, 0, 1)));
            const runCycle = lf < 75 ? Math.sin(lf * 0.55) : 0;
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#pud-bg-warm)" />
                {/* Supermarket Shelves & Floor */}
                <rect x={0} y={240} width={720} height={580} fill="#252033" />
                {[310, 440, 570].map((sy) => (
                  <g key={sy}>
                    <rect x={30} y={sy} width={660} height={18} fill="#463E5C" stroke={INK} strokeWidth={4} />
                    <text x={360} y={sy - 14} textAnchor="middle" fill="#FF6B7A" fontSize={22} fontWeight={900} fontFamily="monospace">
                      AGOTADO — SIN STOCK
                    </text>
                  </g>
                ))}
                <rect x={0} y={820} width={720} height={460} fill="#181524" stroke={INK} strokeWidth={6} />

                {/* Shocked Cashier on Right */}
                <Stickman
                  id="cashier-shock"
                  outfit="flannelApron"
                  hat="orangeCap"
                  pose={{
                    x: 590,
                    y: 780,
                    scale: 0.68,
                    flipX: true,
                    frame: lf,
                    face: { eyes: 'wide', brows: 'raised', mouth: 'shoutO', sweat: true },
                    leftArm: { elbow: [-72, -40], hand: [-96, -110], handShape: 'open' },
                    rightArm: { elbow: [72, -40], hand: [96, -110], handShape: 'open' },
                  }}
                />

                {/* David Running & Pushing Giant Shopping Cart */}
                <g transform={`translate(${cartX}, 0)`}>
                  <Stickman
                    id="david-push"
                    outfit="casualTee"
                    hat="beanie"
                    pose={{
                      x: -95,
                      y: 785 + Math.abs(runCycle) * -14,
                      scale: 0.68,
                      bodyLean: 16,
                      walkPhase: lf < 75 ? lf * 0.55 : 0,
                      frame: lf,
                      face: { eyes: 'happyArc', brows: 'raised', mouth: 'bigSmile' },
                      rightArm: { elbow: [58, -10], hand: [108, -28], handShape: 'grab' },
                      leftArm: { elbow: [46, 0], hand: [96, -16], handShape: 'grab' },
                    }}
                  />
                  {/* Giant Shopping Cart Overflowing with Puddings */}
                  <g transform="translate(80, 740)">
                    {/* Pyramid of pudding cups */}
                    {[
                      [-55, -80], [0, -80], [55, -80],
                      [-35, -130], [20, -130],
                      [-8, -180],
                    ].map(([px, py], idx) => (
                      <g key={idx} transform={`translate(${px}, ${py})`}>
                        <polygon points="-24,-22 24,-22 18,22 -18,22" fill="#7A4428" stroke={INK} strokeWidth={4.5} />
                        <rect x={-26} y={-28} width={52} height={10} rx={3} fill="#FFD54F" stroke={INK} strokeWidth={3.5} />
                      </g>
                    ))}
                    <polygon points="-85,-65 95,-65 75,35 -65,35" fill="#7C8FA8" fillOpacity={0.65} stroke={INK} strokeWidth={7} />
                    <circle cx={-50} cy={52} r={18} fill="#2A2F3D" stroke={INK} strokeWidth={5} />
                    <circle cx={60} cy={52} r={18} fill="#2A2F3D" stroke={INK} strokeWidth={5} />
                  </g>
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 4 (charity): Peeling 12,150 Labels → Donation Deal!
            ================================================================ */}
        <SceneCut frame={frame} from={B.charity.startFrame} to={B.payoff.startFrame} transition="zoomIn">
          {(lf) => {
            const donatePhase = lf >= 120;
            const labelCount = Math.min(12150, Math.floor(lerp(0, 12150, clamp(lf / 220, 0, 1))));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#pud-bg-green)" />
                {/* Giant Counter */}
                <rect x={95} y={132} width={530} height={88} rx={24} fill="#10241C" stroke="#3CE398" strokeWidth={5} />
                <text x={360} y={190} textAnchor="middle" fill="#3CE398" fontSize={44} fontWeight={900} fontFamily="monospace">
                  🏷 {labelCount.toLocaleString('en-US')} / 12,150
                </text>

                {!donatePhase ? (
                  /* Macro Peeling Barcode Sticker Animation */
                  <g transform="translate(360, 520)">
                    <rect x={-210} y={-140} width={420} height={280} rx={26} fill="#6B3E26" stroke={INK} strokeWidth={8} />
                    <g transform={`translate(${Math.sin(lf * 0.25) * 28}, ${-Math.abs(Math.sin(lf * 0.25)) * 45}) rotate(${Math.sin(lf * 0.25) * 14})`}>
                      <rect x={-145} y={-85} width={290} height={170} rx={14} fill="#FFFDF4" stroke={INK} strokeWidth={6} />
                      {[-110, -85, -68, -42, -20, 6, 25, 52, 74, 96].map((bx, i) => (
                        <rect key={i} x={bx} y={-55} width={i % 2 === 0 ? 12 : 6} height={85} fill={INK} />
                      ))}
                      <text x={0} y={62} textAnchor="middle" fill={INK} fontSize={22} fontWeight={900} fontFamily="monospace">
                        DESPEGAR A MANO...
                      </text>
                    </g>
                  </g>
                ) : (
                  /* Donation Handoff to Food Bank */
                  <g>
                    <rect x={0} y={825} width={720} height={455} fill="#0E221A" stroke={INK} strokeWidth={6} />
                    <rect x={140} y={265} width={440} height={68} rx={34} fill="#1E4D3B" stroke="#FFD54F" strokeWidth={4} />
                    <text x={360} y={310} textAnchor="middle" fill="#FFD54F" fontSize={30} fontWeight={900} fontFamily="system-ui">
                      🤝 TRATO CON COMEDOR SOCIAL
                    </text>
                    {/* Donation Box in Center */}
                    <g transform="translate(360, 660)">
                      <rect x={-95} y={-70} width={190} height={140} rx={16} fill="#D9A066" stroke={INK} strokeWidth={7} />
                      <text x={0} y={-10} textAnchor="middle" fill={INK} fontSize={26} fontWeight={900} fontFamily="system-ui">
                        DONACIÓN
                      </text>
                      <text x={0} y={32} textAnchor="middle" fill="#E53935" fontSize={34} fontWeight={900}>
                        ❤️ 12,150
                      </text>
                    </g>
                    <Stickman
                      id="david-donate"
                      outfit="casualTee"
                      hat="beanie"
                      pose={{
                        x: 165,
                        y: 785,
                        scale: 0.68,
                        frame: lf,
                        face: { eyes: 'happyArc', brows: 'raised', mouth: 'bigSmile' },
                        rightArm: { elbow: [64, -14], hand: [112, -38], handShape: 'open' },
                      }}
                    />
                    <Stickman
                      id="volunteer-happy"
                      outfit="denimApron"
                      hat="none"
                      pose={{
                        x: 555,
                        y: 785,
                        scale: 0.68,
                        flipX: true,
                        frame: lf,
                        face: { eyes: 'happyArc', brows: 'raised', mouth: 'bigSmile' },
                        leftArm: { elbow: [-64, -14], hand: [-112, -38], handShape: 'open' },
                      }}
                    />
                  </g>
                )}
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 5 (payoff): 1,250,000 Miles + Tax Deduction Double Win!
            ================================================================ */}
        <SceneCut frame={frame} from={B.payoff.startFrame} to={B.kicker.startFrame} transition="flash">
          {(lf) => {
            const miles = Math.floor(lerp(0, 1250000, easeOut(clamp(lf / 65, 0, 1))));
            const taxCard = easeOutBack(clamp((lf - 85) / 16, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#pud-bg-sky)" />
                <g transform="translate(360, 390)">
                  <rect x={-295} y={-130} width={590} height={260} rx={30} fill="#101E38" stroke="#66E0FF" strokeWidth={8} />
                  <text x={0} y={-62} textAnchor="middle" fill="#8CC8FF" fontSize={30} fontWeight={900} fontFamily="system-ui">
                    ✈ MILLAS ACUMULADAS
                  </text>
                  <text x={0} y={38} textAnchor="middle" fill="#FFD54F" fontSize={78} fontWeight={900} fontFamily="monospace">
                    {miles.toLocaleString('en-US')}
                  </text>
                  <text x={0} y={96} textAnchor="middle" fill="#FFFFFF" fontSize={26} fontWeight={800} fontFamily="system-ui">
                    DE POR VIDA — NIVEL VIP
                  </text>
                </g>

                <g transform={`translate(360, 680) scale(${taxCard})`} opacity={taxCard}>
                  <rect x={-265} y={-88} width={530} height={176} rx={26} fill="#133026" stroke="#3CE398" strokeWidth={7} />
                  <text x={0} y={-16} textAnchor="middle" fill="#3CE398" fontSize={38} fontWeight={900} fontFamily="system-ui">
                    ✓ DESGRAVADO EN IMPUESTOS
                  </text>
                  <text x={0} y={42} textAnchor="middle" fill="#D5F7E6" fontSize={28} fontWeight={800} fontFamily="system-ui">
                    ¡Le salió prácticamente GRATIS!
                  </text>
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 6 (kicker): First-Class Jet Orbiting Earth + Takeaway
            ================================================================ */}
        <SceneCut frame={frame} from={B.kicker.startFrame} to={PUDINES_DURATION + 1} transition="zoomOut">
          {(lf) => {
            const orbitAngle = lf * 2.2;
            const rad = (orbitAngle * Math.PI) / 180;
            const px = 360 + Math.cos(rad) * 235;
            const py = 515 + Math.sin(rad) * 235;
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#pud-bg-sky)" />
                {/* Stylized Globe */}
                <circle cx={360} cy={515} r={175} fill="#1D6FA8" stroke={INK} strokeWidth={8} />
                <path d="M 270 460 Q 340 410 410 470 Q 370 540 290 525 Z" fill="#3CE398" opacity={0.85} />
                <path d="M 380 545 Q 450 530 475 600 Q 415 645 360 605 Z" fill="#3CE398" opacity={0.85} />
                <circle cx={360} cy={515} r={235} fill="none" stroke="#FFD54F" strokeWidth={4} strokeDasharray="12 10" opacity={0.65} />

                {/* Orbiting Golden Jet */}
                <g transform={`translate(${px}, ${py}) rotate(${orbitAngle + 90})`}>
                  <polygon points="0,-32 24,22 0,10 -24,22" fill="#FFD54F" stroke={INK} strokeWidth={5} />
                </g>

                <rect x={85} y={145} width={550} height={82} rx={26} fill="#101B33" stroke="#FFD54F" strokeWidth={5} />
                <text x={360} y={198} textAnchor="middle" fill="#FFD54F" fontSize={36} fontWeight={900} fontFamily="system-ui">
                  SIEMPRE LEE LA LETRA PEQUEÑA 🔍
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
      <CinemaFXLayer camZoom={1.06} particles="fireflies" particleColor="#FFD54F" particleCount={10} foregroundBokeh halation={0.16} chromaticEdge={0.08} />
      {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
      {showSubtitles && <Subtitles cues={PUDINES_SUBTITLES} y={1088} fontSize={44} />}
    </div>
  );
};
