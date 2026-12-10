import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import {
  Camera,
  CameraKeyframe,
  CinemaFXLayer,
  CinemaPostShaderLayer,
  LIGHTING_THEMES,
  LightingOverlay,
  RtxLight,
  RtxOccluder,
  RtxShaderLayer,
  SceneLightProvider,
  Subtitles,
  VIEW_H,
  VIEW_W,
  Watermark,
  breathe,
  clamp,
  easeInOut,
  easeOut,
  easeOutBack,
  evalCamera,
  lerp,
} from '../../engine';
import {
  AirportLoungeBackdrop,
  ApplauseBurst,
  Briefcase,
  Starburst,
  Stickman,
  SupermarketAisleBackdrop,
} from '../../assets';
import { PUDINES_BEATS, PUDINES_SUBTITLES } from './subtitles';

export interface ElHombreDeLosPudinesProps {
  showSubtitles?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  rtxEnabled?: boolean;
}

const worldToScreen = (
  wx: number,
  wy: number,
  cam: { cx: number; cy: number; zoom: number }
): [number, number] => [
  VIEW_W / 2 + (wx - cam.cx) * cam.zoom,
  VIEW_H / 2 + (wy - cam.cy) * cam.zoom,
];

const B = PUDINES_BEATS;

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Hook: Punchy zoom onto giant chocolate pudding pyramid & counter!
  { frame: 0, cx: 360, cy: 660, zoom: 1.15 },
  { frame: 28, cx: 360, cy: 675, zoom: 1.0, ease: 'easeOut' },
  { frame: B.hook.endFrame, cx: 360, cy: 680, zoom: 1.04, ease: 'easeInOut' },

  // Discovery: Zoom toward the 1999 promo banner & David's eureka expression
  { frame: B.discovery.startFrame, cx: 340, cy: 620, zoom: 1.12 },
  { frame: B.discovery.endFrame, cx: 320, cy: 650, zoom: 1.18, ease: 'easeInOut' },

  // Buying: Wide comic shot showing David + bewildered cashier beside the pudding mountain
  { frame: B.buying.startFrame, cx: 360, cy: 700, zoom: 1.0 },
  { frame: B.buying.endFrame, cx: 410, cy: 710, zoom: 1.12, ease: 'easeOut' },

  // Charity: Heartwarming medium shot of David & helper peeling labels together
  { frame: B.charity.startFrame, cx: 360, cy: 700, zoom: 1.08 },
  { frame: B.charity.endFrame, cx: 360, cy: 685, zoom: 1.14, ease: 'easeInOut' },

  // Payoff + Kicker: Cut to Golden-Hour VIP Airport Lounge with jet taking off!
  { frame: B.payoff.startFrame, cx: 360, cy: 660, zoom: 1.06 },
  { frame: B.payoff.endFrame, cx: 360, cy: 640, zoom: 1.0, ease: 'easeOut' },
  { frame: B.kicker.startFrame, cx: 360, cy: 655, zoom: 1.06 },
  { frame: B.kicker.endFrame, cx: 360, cy: 665, zoom: 1.02, ease: 'easeOut' },
];

/**
 * "EL TRUCO DE LOS 12.150 PUDINES" — True 1999 Viral Story (David Phillips, "The Pudding Guy")
 * Features Neural Spanish Voiceover + Auto-Synced Subtitles + Supermarket & Golden-Hour Airport Sets!
 */
export const ElHombreDeLosPudines: React.FC<ElHombreDeLosPudinesProps> = ({
  showSubtitles = true,
  showWatermark = true,
  watermarkText = '@viralclipstv',
  rtxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCamera(frame, CAMERA_KEYFRAMES);

  const inAirport = frame >= B.payoff.startFrame;
  const isBuying = frame >= B.buying.startFrame && frame < B.charity.startFrame;
  const isCharity = frame >= B.charity.startFrame && !inAirport;

  // Live animated viral pudding & airline miles counter!
  const countT = easeOut(clamp((frame - 15) / (B.charity.endFrame - 40), 0, 1));
  const puddingCount = Math.round(lerp(10, 12150, countT));
  const milesCount = Math.round(lerp(1000, 1250000, countT));

  const sceneLight = inAirport
    ? {
        keyX: 530,
        keyY: 470,
        rimColor: '#FFD682',
        rimIntensity: 0.88,
        backRimColor: '#7698FF',
        backRimIntensity: 0.35,
        bounceColor: '#FF9E54',
        bounceIntensity: 0.3,
        wallShadowOpacity: 0.25,
        shadowTint: '#1C1226',
      }
    : {
        keyX: 360,
        keyY: 140,
        rimColor: '#FFF6D8',
        rimIntensity: 0.45,
        backRimColor: '#FFE09E',
        backRimIntensity: 0.2,
        bounceColor: '#E8C496',
        bounceIntensity: 0.18,
        wallShadowOpacity: 0.18,
        shadowTint: '#241B20',
      };

  const [sunSx, sunSy] = worldToScreen(inAirport ? 530 : 360, inAirport ? 470 : 120, cam);
  const rtxLights: RtxLight[] = [
    {
      x: sunSx,
      y: sunSy,
      color: inAirport ? [1.0, 0.78, 0.42] : [1.0, 0.96, 0.86],
      intensity: inAirport ? 1.02 : 0.56,
      radius: (inAirport ? 780 : 720) * cam.zoom,
    },
  ];

  const [dSx, dSy] = worldToScreen(inAirport ? 320 : 185, 770, cam);
  const rtxOccluders: RtxOccluder[] = [{ x: dSx, y: dSy, r: 66 * cam.zoom }];
  const baseTheme = inAirport ? LIGHTING_THEMES.goldenHour : LIGHTING_THEMES.daylightMarket;

  return (
    <SceneLightProvider value={sceneLight}>
      <div style={{ width: VIEW_W, height: VIEW_H, position: 'relative', overflow: 'hidden', background: '#1A1624' }}>
        <Audio src={staticFile('videos/el-hombre-de-los-pudines/audio.m4a')} volume={0.95} />

        <Camera state={cam}>
          {/* 1. Background Set: Supermarket Aisle -> Golden-Hour VIP Airport Lounge! */}
          {!inAirport ? (
            <SupermarketAisleBackdrop
              frame={frame}
              puddingCount={puddingCount}
              milesCount={milesCount}
              showCounter
            />
          ) : (
            <AirportLoungeBackdrop frame={frame} />
          )}

          {/* 2. David Phillips (Smart Everyday Guy in Hoodie -> Upgrades to VIP Business Suit in Airport!) */}
          <Stickman
            id="david"
            outfit={inAirport ? 'businessSuit' : 'hoodie'}
            outfitColor={inAirport ? '#242C44' : '#2E86C1'}
            accentColor="#F8C846"
            hat={inAirport ? 'detectiveFedora' : 'baseballCap'}
            hatColor={inAirport ? '#D8B27A' : '#E84A3A'}
            pose={{
              x: inAirport ? 300 : 178,
              y: inAirport ? 825 : 815,
              scale: inAirport ? 0.88 : 0.82,
              frame,
              showLegs: true,
              bodyBob: breathe(frame, 0.08, 4),
              bodyLean: inAirport ? -3 : 3,
              headTilt: Math.sin(frame * 0.07) * 3.5,
              leftArm: inAirport
                ? { elbow: [-96, -12], hand: [-108, 52], handShape: 'round' }
                : { elbow: [-92, -16], hand: [-104, 52], handShape: 'round' },
              rightArm: inAirport
                ? { elbow: [108, -42], hand: [148, -104], handShape: 'thumbsUp' }
                : isCharity
                  ? { elbow: [104, -30], hand: [146, -68 + Math.sin(frame * 0.25) * 14], handShape: 'open' }
                  : { elbow: [106, -42], hand: [144, -92], handShape: 'point', handRotate: -24 },
              face: {
                eyes: inAirport ? 'happyArc' : isCharity ? 'happyArc' : 'normal',
                brows: inAirport ? 'raised' : 'none',
                mouth: inAirport ? 'bigSmile' : isCharity ? 'bigSmile' : 'smirk',
                blush: inAirport || isCharity ? 0.34 : 0.12,
              },
            }}
          />

          {/* 3. Bewildered Supermarket Cashier / Charity Volunteer (Right side in Supermarket) */}
          {!inAirport && (
            <Stickman
              id="cashier"
              outfit={isCharity ? 'casualTee' : 'flannelApron'}
              outfitColor="#2CA678"
              hat={isCharity ? 'beanie' : 'orangeCap'}
              pose={{
                x: 545,
                y: 815,
                scale: 0.82,
                flipX: true,
                frame,
                showLegs: true,
                bodyBob: breathe(frame, 0.09, 3.8),
                bodyLean: isBuying ? -6 : 2,
                leftArm: { elbow: [-90, -10], hand: [-96, 56], handShape: 'round' },
                rightArm: isBuying
                  ? { elbow: [98, -56], hand: [76, -132], handShape: 'open' }
                  : isCharity
                    ? { elbow: [102, -32], hand: [142, -74 + Math.cos(frame * 0.24) * 14], handShape: 'thumbsUp' }
                    : { elbow: [96, -24], hand: [120, -64], handShape: 'open' },
                face: {
                  eyes: isBuying ? 'wide' : isCharity ? 'happyArc' : 'skeptical',
                  brows: isBuying ? 'raised' : isCharity ? 'none' : 'skeptical',
                  mouth: isBuying ? 'openO' : isCharity ? 'bigSmile' : 'flat',
                  sweat: isBuying,
                  blush: isCharity ? 0.3 : 0,
                },
              }}
            />
          )}

          {/* VIP Suitcase / Flying Miles Money Burst in Airport! */}
          {inAirport && (
            <g transform="translate(505, 895) scale(0.76)">
              <Briefcase
                x={0}
                y={0}
                open={easeOut(clamp((frame - B.payoff.startFrame - 10) / 18, 0, 1))}
                flyingBillsFrame={Math.max(0, frame - (B.payoff.startFrame + 18))}
                frame={frame}
              />
            </g>
          )}

          {/* Celebration Starburst & Confetti on Airport Payoff! */}
          {inAirport && (
            <>
              <Starburst
                x={360}
                y={460}
                size={84 * easeOutBack(clamp((frame - B.payoff.startFrame) / 14, 0, 1))}
                opacity={clamp(1 - (frame - (B.payoff.startFrame + 18)) / 18, 0, 1)}
              />
              <ApplauseBurst frame={frame} startFrame={B.payoff.startFrame + 10} cx={360} cy={520} />
              <ApplauseBurst frame={frame} startFrame={B.kicker.startFrame + 8} cx={360} cy={450} />
            </>
          )}

          <LightingOverlay
            night={inAirport ? 0.16 : 0.04}
            bulbGlow={{ x: inAirport ? 530 : 360, y: inAirport ? 470 : 120, radius: 560, intensity: inAirport ? 0.72 : 0.35 }}
          />
        </Camera>

        {rtxEnabled && (
          <RtxShaderLayer
            lights={rtxLights}
            occluders={rtxOccluders}
            volumetric={baseTheme.rtxVolumetric * 0.72}
            giBounce={baseTheme.rtxGiBounce * 0.65}
            grain={baseTheme.rtxGrain * 0.55}
            shadowDepth={baseTheme.rtxShadowDepth}
            opacity={inAirport ? 0.66 : 0.42}
          />
        )}
        {rtxEnabled && (
          <CinemaPostShaderLayer
            lights={rtxLights}
            wetFloorY={worldToScreen(360, inAirport ? 770 : 890, cam)[1]}
            wetness={inAirport ? 0.24 : 0.08}
            painterlyShadows={0.22}
            lensDirt={inAirport ? 0.14 : 0.05}
            grade={inAirport ? 'kodak2383' : 'ghibliPastel'}
          />
        )}

        <CinemaFXLayer
          camZoom={cam.zoom}
          particles="pollen"
          particleCount={8}
          foregroundBokeh
          halation={inAirport ? 0.14 : 0.06}
          chromaticEdge={0.06}
        />

        {showWatermark && <Watermark text={watermarkText} defaultX={74} defaultY={118} opacity={0.68} />}
        {showSubtitles && <Subtitles cues={PUDINES_SUBTITLES} y={1088} fontSize={44} />}
      </div>
    </SceneLightProvider>
  );
};
