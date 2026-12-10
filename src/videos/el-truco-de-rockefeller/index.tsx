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
import { ROCKEFELLER_BEATS, ROCKEFELLER_DURATION, ROCKEFELLER_SUBTITLES } from './subtitles';

export interface ElTrucoDeRockefellerProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const INK = PALETTE.ink;
const B = ROCKEFELLER_BEATS;

/**
 * "EL TRUCO DE ROCKEFELLER" — v2 Kinetic Multi-Scene Edition (@unminutodeporques style)
 * 5 completely distinct industrial-cinema scenes synced to every spoken beat:
 *   Scene 1 (hook): Giant Golden Oil Crown + Monopoly Chessboard crushing rival pieces!
 *   Scene 2 (insight): Split-Screen "❌ EXCAVAR POZOS (Azar)" vs "✅ CONTROLAR REFINERÍAS + TRENES (Chokepoint)"!
 *   Scene 3 (rebate): Moving Steam Train carrying oil barrels — EVERY rival barrel drops golden coins straight into Rockefeller's pocket!
 *   Scene 4 (monopoly): Domino chain of rival oil companies collapsing ("QUIEBRA") → Market Share Pie surging to 90%!
 *   Scene 5 (kicker): Rockefeller holding the master railroad lever ("Quien controla la distribución, controla el juego")!
 */
export const ElTrucoDeRockefeller: React.FC<ElTrucoDeRockefellerProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();

  const rtxLights: RtxLight[] = [
    {
      x: 360,
      y: 420,
      color: frame >= B.monopoly.startFrame ? [1.0, 0.78, 0.34] : [0.95, 0.65, 0.35],
      intensity: 0.9,
      radius: 760,
    },
  ];
  const baseTheme = LIGHTING_THEMES.midnightTungsten;

  return (
    <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#0E0B10' }}>
      <Audio src={staticFile('videos/el-truco-de-rockefeller/audio.m4a')} volume={0.95} />

      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ display: 'block' }}>
        <defs>
          <radialGradient id="roc-bg-gold" cx="50%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#3B2914" />
            <stop offset="100%" stopColor="#0C0908" />
          </radialGradient>
          <radialGradient id="roc-bg-rail" cx="50%" cy="40%" r="72%">
            <stop offset="0%" stopColor="#262033" />
            <stop offset="100%" stopColor="#0C0A12" />
          </radialGradient>
          <radialGradient id="roc-bg-red" cx="50%" cy="42%" r="70%">
            <stop offset="0%" stopColor="#3D171C" />
            <stop offset="100%" stopColor="#10080A" />
          </radialGradient>
        </defs>

        {/* ================================================================
            SCENE 1 (hook): Rockefeller's Brutal Monopoly Move
            ================================================================ */}
        <SceneCut frame={frame} from={0} to={B.insight.startFrame} transition="zoomIn">
          {(lf) => {
            const kingDrop = easeOutBack(clamp((lf - 35) / 18, 0, 1));
            const rivalsFall = easeOut(clamp((lf - 46) / 22, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#roc-bg-gold)" />
                <text x={360} y={168} textAnchor="middle" fill="#FFD54F" fontSize={34} fontWeight={900} fontFamily="system-ui">
                  EL HOMBRE MÁS RICO DE LA HISTORIA
                </text>

                {/* Oil Chessboard Platform */}
                <polygon points="80,680 640,680 580,540 140,540" fill="#2A201A" stroke="#FFD54F" strokeWidth={6} />

                {/* Rival Oil Barrels Getting Knocked Over */}
                {[-160, 160].map((dx, i) => (
                  <g
                    key={i}
                    transform={`translate(${360 + dx + (i === 0 ? -rivalsFall * 55 : rivalsFall * 55)}, ${585 + rivalsFall * 25}) rotate(${
                      (i === 0 ? -75 : 75) * rivalsFall
                    })`}
                  >
                    <rect x={-36} y={-55} width={72} height={100} rx={10} fill="#4A4E5E" stroke={INK} strokeWidth={6} />
                    <text x={0} y={8} textAnchor="middle" fill="#FF6B7A" fontSize={20} fontWeight={900}>
                      RIVAL
                    </text>
                  </g>
                ))}

                {/* Giant Golden Standard Oil Barrel Slamming Center */}
                <g transform={`translate(360, ${lerp(220, 520, kingDrop)})`}>
                  <rect x={-78} y={-110} width={156} height={200} rx={18} fill="#FFD54F" stroke={INK} strokeWidth={9} />
                  <rect x={-78} y={-40} width={156} height={24} fill="#181410" />
                  <rect x={-78} y={32} width={156} height={24} fill="#181410" />
                  <text x={0} y={10} textAnchor="middle" fill={INK} fontSize={30} fontWeight={900} fontFamily="system-ui">
                    STANDARD
                  </text>
                  {/* Crown on top */}
                  <polygon points="-52,-112 -65,-165 -20,-135 0,-180 20,-135 65,-165 52,-112" fill="#FFF176" stroke={INK} strokeWidth={6} />
                </g>

                <rect x={115} y={735} width={490} height={86} rx={24} fill="#1A120E" stroke="#FFD54F" strokeWidth={5} />
                <text x={360} y={790} textAnchor="middle" fill="#FFD54F" fontSize={38} fontWeight={900} fontFamily="system-ui">
                  EL TRUCO DEL MONOPOLIO 👑
                </text>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 2 (insight): Split-Screen — Drilling Oil vs Refineries + Trains!
            ================================================================ */}
        <SceneCut frame={frame} from={B.insight.startFrame} to={B.rebate.startFrame} transition="slideUp">
          {(lf) => {
            const secretPop = easeOutBack(clamp((lf - 90) / 18, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#roc-bg-rail)" />
                {/* Top Card: Drilling = Gamble */}
                <rect x={55} y={150} width={610} height={275} rx={28} fill="#261922" stroke="#FF5E6C" strokeWidth={5} />
                <text x={360} y={210} textAnchor="middle" fill="#FF7B89" fontSize={30} fontWeight={900} fontFamily="system-ui">
                  ❌ TODOS BUSCABAN PETRÓLEO
                </text>
                <text x={360} y={320} textAnchor="middle" fontSize={78}>
                  ⛏️ 💨 🎲
                </text>
                <text x={360} y={388} textAnchor="middle" fill="#DDD" fontSize={26} fontWeight={800} fontFamily="system-ui">
                  Alto riesgo, pura suerte
                </text>

                {/* Bottom Card: Refineries + Secret Train Pact */}
                <g transform={`translate(360, 650) scale(${secretPop})`} opacity={secretPop}>
                  <rect x={-305} y={-185} width={610} height={370} rx={28} fill="#162920" stroke="#FFD54F" strokeWidth={7} />
                  <text x={0} y={-122} textAnchor="middle" fill="#FFD54F" fontSize={32} fontWeight={900} fontFamily="system-ui">
                    ✅ ROCKEFELLER: EL CUELLO DE BOTELLA
                  </text>
                  <text x={0} y={-20} textAnchor="middle" fontSize={82}>
                    🏭 + 🚂
                  </text>
                  <text x={0} y={65} textAnchor="middle" fill="#3CE398" fontSize={34} fontWeight={900} fontFamily="system-ui">
                    REFINERÍAS + PACTO CON TRENES
                  </text>
                  <text x={0} y={120} textAnchor="middle" fill="#D5F7E6" fontSize={24} fontWeight={800} fontFamily="system-ui">
                    (El famoso “Rebate” secreto)
                  </text>
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 3 (rebate): Moving Freight Train Paying Commission to Rockefeller!
            ================================================================ */}
        <SceneCut frame={frame} from={B.rebate.startFrame} to={B.monopoly.startFrame} transition="cut">
          {(lf) => {
            const trainX = ((lf * 9) % 1050) - 260;
            const coinPop = ((lf % 28) / 28);
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#roc-bg-rail)" />
                <text x={360} y={168} textAnchor="middle" fill="#FFD54F" fontSize={32} fontWeight={900} fontFamily="system-ui">
                  EL PACTO SECRETO DE LOS TRENES
                </text>

                {/* Railroad Tracks */}
                <rect x={0} y={540} width={720} height={18} fill="#7B8599" stroke={INK} strokeWidth={4} />
                {[40, 120, 200, 280, 360, 440, 520, 600, 680].map((tx) => (
                  <rect key={tx} x={tx} y={554} width={28} height={16} fill="#5C3D28" />
                ))}

                {/* Moving Oil Freight Train */}
                <g transform={`translate(${trainX}, 475)`}>
                  {/* Rival Oil Tanker Car */}
                  <rect x={-210} y={-40} width={170} height={85} rx={14} fill="#525A6E" stroke={INK} strokeWidth={6} />
                  <text x={-125} y={10} textAnchor="middle" fill="#FF7B89" fontSize={22} fontWeight={900}>
                    BARRIL RIVAL
                  </text>
                  {/* Locomotive */}
                  <rect x={-20} y={-55} width={150} height={100} rx={12} fill="#2A2F3D" stroke={INK} strokeWidth={6} />
                  <rect x={85} y={-95} width={32} height={45} fill="#1E222E" stroke={INK} strokeWidth={5} />
                  {[-175, -80, 15, 95].map((wx) => (
                    <circle key={wx} cx={wx} cy={52} r={18} fill="#FFD54F" stroke={INK} strokeWidth={5} />
                  ))}
                </g>

                {/* Commission Coins Flying from Rival Train Straight into Rockefeller's Hand! */}
                <g transform={`translate(${lerp(240, 495, coinPop)}, ${lerp(460, 690, coinPop) - Math.sin(coinPop * Math.PI) * 140})`}>
                  <circle cx={0} cy={0} r={28} fill="#FFD54F" stroke={INK} strokeWidth={5} />
                  <text x={0} y={10} textAnchor="middle" fill={INK} fontSize={30} fontWeight={900}>
                    $
                  </text>
                </g>

                {/* Rockefeller Smirking & Collecting Commission */}
                <Stickman
                  id="rock-collect"
                  outfit="tuxedo"
                  hat="topHat"
                  pose={{
                    x: 525,
                    y: 785,
                    scale: 0.72,
                    flipX: true,
                    frame: lf,
                    face: { eyes: 'squint', brows: 'raised', mouth: 'smirk' },
                    leftArm: { elbow: [-64, -22], hand: [-102, -62], handShape: 'grab' },
                  }}
                />

                <rect x={55} y={640} width={360} height={145} rx={22} fill="#182B20" stroke="#3CE398" strokeWidth={5} />
                <text x={235} y={695} textAnchor="middle" fill="#3CE398" fontSize={28} fontWeight={900} fontFamily="system-ui">
                  💰 COBRABA COMISIÓN
                </text>
                <text x={235} y={736} textAnchor="middle" fill="#FFFFFF" fontSize={24} fontWeight={800} fontFamily="system-ui">
                  por cada barril que
                </text>
                <text x={235} y={766} textAnchor="middle" fill="#FFD54F" fontSize={24} fontWeight={900} fontFamily="system-ui">
                  enviaba su COMPETENCIA
                </text>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 4 (monopoly): Rivals Bankrupt → 90% Market Share Pie Surge!
            ================================================================ */}
        <SceneCut frame={frame} from={B.monopoly.startFrame} to={B.kicker.startFrame} transition="flash">
          {(lf) => {
            const pct = Math.min(90, Math.floor(lerp(15, 90, easeOut(clamp((lf - 65) / 90, 0, 1)))));
            const dash = (pct / 100) * (2 * Math.PI * 165);
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#roc-bg-red)" />
                {/* 3 Rival Badges Getting Stamped "COMPRADA" */}
                {[
                  { x: 145, delay: 12 },
                  { x: 360, delay: 34 },
                  { x: 575, delay: 56 },
                ].map((r, i) => {
                  const dead = lf >= r.delay;
                  return (
                    <g key={i} transform={`translate(${r.x}, 215)`}>
                      <rect x={-90} y={-52} width={180} height={104} rx={18} fill={dead ? '#2A1218' : '#262B38'} stroke={dead ? '#FF4B5C' : '#666'} strokeWidth={5} />
                      <text x={0} y={-8} textAnchor="middle" fill="#CCC" fontSize={22} fontWeight={900}>
                        RIVAL #{i + 1}
                      </text>
                      <text x={0} y={32} textAnchor="middle" fill={dead ? '#FF4B5C' : '#888'} fontSize={26} fontWeight={900}>
                        {dead ? '❌ QUIEBRA' : 'ACTIVO'}
                      </text>
                    </g>
                  );
                })}

                {/* Giant 90% Monopoly Gauge */}
                <g transform="translate(360, 565)">
                  <circle cx={0} cy={0} r={165} fill="#181216" stroke="#3A2D36" strokeWidth={38} />
                  <circle
                    cx={0}
                    cy={0}
                    r={165}
                    fill="none"
                    stroke="#FFD54F"
                    strokeWidth={38}
                    strokeDasharray={`${dash} 1100`}
                    transform="rotate(-90)"
                  />
                  <text x={0} y={18} textAnchor="middle" fill="#FFD54F" fontSize={92} fontWeight={900} fontFamily="monospace">
                    {pct}%
                  </text>
                  <text x={0} y={66} textAnchor="middle" fill="#FFFFFF" fontSize={26} fontWeight={900} fontFamily="system-ui">
                    DEL PETRÓLEO MUNDIAL
                  </text>
                </g>
              </g>
            );
          }}
        </SceneCut>

        {/* ================================================================
            SCENE 5 (kicker): Distribution Controls the Game + Save Card
            ================================================================ */}
        <SceneCut frame={frame} from={B.kicker.startFrame} to={ROCKEFELLER_DURATION + 1} transition="zoomOut">
          {(lf) => {
            const cardPop = easeOutBack(clamp(lf / 18, 0, 1));
            return (
              <g>
                <rect width={VIEW_W} height={VIEW_H} fill="url(#roc-bg-gold)" />
                <g transform={`translate(360, 395) scale(${cardPop})`}>
                  <rect x={-295} y={-165} width={590} height={330} rx={32} fill="#161210" stroke="#FFD54F" strokeWidth={8} />
                  <text x={0} y={-75} textAnchor="middle" fill="#FFE699" fontSize={32} fontWeight={900} fontFamily="system-ui">
                    LA REGLA DE ORO:
                  </text>
                  <text x={0} y={12} textAnchor="middle" fill="#FFFFFF" fontSize={44} fontWeight={900} fontFamily="system-ui">
                    QUIEN CONTROLA LA
                  </text>
                  <text x={0} y={74} textAnchor="middle" fill="#FFD54F" fontSize={54} fontWeight={900} fontFamily="system-ui">
                    DISTRIBUCIÓN
                  </text>
                  <text x={0} y={132} textAnchor="middle" fill="#3CE398" fontSize={36} fontWeight={900} fontFamily="system-ui">
                    CONTROLA EL JUEGO ♟️
                  </text>
                </g>

                <Stickman
                  id="rock-boss"
                  outfit="tuxedo"
                  hat="topHat"
                  pose={{
                    x: 360,
                    y: 800,
                    scale: 0.72,
                    frame: lf,
                    face: { eyes: 'squint', brows: 'raised', mouth: 'smirk' },
                    rightArm: { elbow: [64, -22], hand: [104, -74], handShape: 'point' },
                  }}
                />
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
      {showSubtitles && <Subtitles cues={ROCKEFELLER_SUBTITLES} y={1088} fontSize={44} />}
    </div>
  );
};
