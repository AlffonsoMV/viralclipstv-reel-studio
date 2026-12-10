import React from 'react';
import { useCurrentFrame } from 'remotion';
import { loadFont as loadAnton } from '@remotion/google-fonts/Anton';
import { loadFont as loadMontserrat } from '@remotion/google-fonts/Montserrat';
import { VIEW_H, VIEW_W } from './Camera';
import { clamp, detNoise, easeIn, easeInOut, easeOut, easeOutBack, lerp } from './math';
import { SubtitleCue } from './types';

/**
 * ============================================================================
 *  TURBO KIT v7 — Ultra-dynamic, low-skip-rate editing toolkit (@viralclipstv)
 * ============================================================================
 *  Everything a "turbo" reel needs so that the picture NEVER stands still:
 *   - <TurboShot>       Scene wrapper with 10 snappy transitions + automatic Ken-Burns drift.
 *   - <PunchStage>      Global camera that punches in on every highlighted narrated word + hit shakes.
 *   - <PanZoom>         In-shot virtual camera move (world point + zoom → world point + zoom).
 *   - Backgrounds:      <SunburstBG>, <GridBG>, <RadialBG>, <SpeedLines>, <NoiseDots>.
 *   - Typography:       <KineticText> (Anton / Montserrat), <Stamp>, <Counter>, <DateBadge>, <TypeOn>.
 *   - FX:               <Shockwave>, <ImpactFlash>, <Sparks>, <Confetti>, <GlitchBars>, <MotionStreaks>.
 *   - <TurboSubtitles>  Karaoke captions: active word pops, highlights get a colored pill.
 *  All components are deterministic (frame-driven) and render-safe in parallel.
 */

export const ANTON = loadAnton('normal', { weights: ['400'], subsets: ['latin', 'latin-ext'] }).fontFamily;
export const MONTSERRAT = loadMontserrat('normal', {
  weights: ['700', '800', '900'],
  subsets: ['latin', 'latin-ext'],
}).fontFamily;

export const TURBO_INK = '#140F16';

// ----------------------------------------------------------------------------
// Timing helpers
// ----------------------------------------------------------------------------

/** 0..1 progress of `lf` inside [start, start+len] with optional easing. */
export const prog = (lf: number, start: number, len: number, ease: (t: number) => number = easeOut) =>
  ease(clamp((lf - start) / Math.max(1, len), 0, 1));

/** Pop-in scale (easeOutBack) starting at `start` lasting `len` frames. Returns 0 before start. */
export const pop = (lf: number, start: number, len = 9) => (lf < start ? 0 : easeOutBack(clamp((lf - start) / len, 0, 1)));

/** Split [from, to) into n equal sub-shots → boundaries array of length n+1. */
export const splitRange = (from: number, to: number, n: number): number[] =>
  Array.from({ length: n + 1 }, (_, i) => Math.round(from + ((to - from) * i) / n));

/** Index of the sub-shot (0..n-1) that local frame `lf` falls into for a shot of `dur` frames. */
export const subShot = (lf: number, dur: number, n: number) => clamp(Math.floor((lf / Math.max(1, dur)) * n), 0, n - 1);

/** Frame numbers where each highlighted word starts (absolute frames). */
export const highlightFrames = (cues: SubtitleCue[]): number[] => {
  const out: number[] = [];
  for (const c of cues) {
    c.words.forEach((w, i) => {
      if (w.highlight) out.push(w.startFrame ?? c.startFrame + i * 6);
    });
  }
  return out;
};

/** Sharp-attack / exponential-decay impulse summed over a list of hit frames. */
export const impulse = (frame: number, hits: number[], decay = 4, attack = 2): number => {
  let v = 0;
  for (const h of hits) {
    const k = frame - h;
    if (k < 0 || k > decay * 6) continue;
    v = Math.max(v, k < attack ? k / attack : Math.exp(-(k - attack) / decay));
  }
  return v;
};

// ----------------------------------------------------------------------------
// TurboShot — scene wrapper with transitions + continuous drift
// ----------------------------------------------------------------------------

export type TurboTransition =
  | 'cut'
  | 'punch'
  | 'whipLeft'
  | 'whipRight'
  | 'whipUp'
  | 'slideUp'
  | 'zoomIn'
  | 'zoomOut'
  | 'flash'
  | 'glitch'
  | 'spin';

export interface TurboShotProps {
  frame: number;
  from: number;
  to: number;
  transition?: TurboTransition;
  /** Transition length in frames (default 7) */
  tf?: number;
  /** Continuous Ken-Burns push over the shot (0.06 = +6% zoom by the end). Negative = pull-out. */
  drift?: number;
  /** Drift pivot in screen space */
  pivot?: [number, number];
  /** Optional slow rotation drift in degrees across the shot */
  roll?: number;
  /** Background fill painted under the shot (avoids holes during transitions) */
  bg?: string;
  children: (lf: number, dur: number, p: number) => React.ReactNode;
}

export const TurboShot: React.FC<TurboShotProps> = ({
  frame,
  from,
  to,
  transition = 'cut',
  tf = 7,
  drift = 0.07,
  pivot = [360, 560],
  roll = 0,
  bg,
  children,
}) => {
  if (frame < from || frame >= to) return null;
  const lf = frame - from;
  const dur = Math.max(1, to - from);
  const p = clamp(lf / dur, 0, 1);
  const t = clamp(lf / tf, 0, 1);

  let tx = 0;
  let ty = 0;
  let s = 1 + drift * easeInOut(p);
  let rot = roll * (p - 0.5);

  switch (transition) {
    case 'punch':
      s *= lerp(1.32, 1, easeOut(t));
      break;
    case 'zoomIn':
      s *= lerp(0.72, 1, easeOutBack(t));
      break;
    case 'zoomOut':
      s *= lerp(1.5, 1, easeOut(t));
      break;
    case 'whipLeft':
      tx = (1 - easeOut(t)) * 760;
      break;
    case 'whipRight':
      tx = -(1 - easeOut(t)) * 760;
      break;
    case 'whipUp':
      ty = (1 - easeOut(t)) * 1300;
      break;
    case 'slideUp':
      ty = (1 - easeOut(t)) * 160;
      break;
    case 'spin':
      rot += (1 - easeOut(t)) * -24;
      s *= lerp(1.45, 1, easeOut(t));
      break;
    case 'glitch':
      tx = t < 1 ? detNoise(lf * 7.1) * 38 : 0;
      break;
    default:
      break;
  }

  const [px, py] = pivot;
  const transform = `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) translate(${px}, ${py}) rotate(${rot.toFixed(3)}) scale(${s.toFixed(
    4
  )}) translate(${-px}, ${-py})`;

  const flash = transition === 'flash' ? Math.max(0, 1 - lf / 7) * 0.85 : 0;
  const whip = transition.startsWith('whip') && t < 1;

  return (
    <g>
      {bg && <rect x={-40} y={-40} width={VIEW_W + 80} height={VIEW_H + 80} fill={bg} />}
      <g transform={transform}>{children(lf, dur, p)}</g>
      {whip && <MotionStreaks lf={lf} intensity={1 - t} vertical={transition === 'whipUp'} />}
      {transition === 'glitch' && t < 1 && <GlitchBars lf={lf} intensity={1 - t} />}
      {flash > 0.01 && <rect x={-60} y={-60} width={VIEW_W + 120} height={VIEW_H + 120} fill="#FFFFFF" opacity={flash} />}
    </g>
  );
};

// ----------------------------------------------------------------------------
// PunchStage — global camera punches on highlighted words + explicit hit shakes
// ----------------------------------------------------------------------------

export interface PunchStageProps {
  frame: number;
  /** Absolute frames to punch the zoom on (e.g. highlightFrames(SUBTITLES)) */
  punches?: number[];
  /** Absolute frames for violent camera shakes (explosions, slams) */
  shakes?: number[];
  punchAmp?: number;
  shakeAmp?: number;
  /** Constant handheld micro-wobble amplitude (px) */
  handheld?: number;
  children: React.ReactNode;
}

export const PunchStage: React.FC<PunchStageProps> = ({
  frame,
  punches = [],
  shakes = [],
  punchAmp = 0.045,
  shakeAmp = 16,
  handheld = 2.2,
  children,
}) => {
  const pz = impulse(frame, punches, 4.5, 2) * punchAmp;
  const sk = impulse(frame, shakes, 5, 1);
  const sx = detNoise(frame * 1.7) * shakeAmp * sk + Math.sin(frame * 0.09) * handheld;
  const sy = detNoise(frame * 2.3 + 9) * shakeAmp * sk + Math.cos(frame * 0.07) * handheld;
  const rot = detNoise(frame * 0.9 + 3) * 1.4 * sk;
  const s = 1 + pz + sk * 0.03;
  return (
    <g transform={`translate(${(360 + sx).toFixed(2)}, ${(600 + sy).toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${s.toFixed(4)}) translate(-360, -600)`}>
      {children}
    </g>
  );
};

// ----------------------------------------------------------------------------
// PanZoom — in-shot virtual camera (world coordinates)
// ----------------------------------------------------------------------------

export const PanZoom: React.FC<{
  lf: number;
  dur: number;
  /** [worldX, worldY, zoom] at shot start */
  a: [number, number, number];
  /** [worldX, worldY, zoom] at shot end */
  b: [number, number, number];
  ease?: (t: number) => number;
  /** Optional delay / duration override in frames */
  start?: number;
  len?: number;
  children: React.ReactNode;
}> = ({ lf, dur, a, b, ease = easeInOut, start = 0, len, children }) => {
  const t = ease(clamp((lf - start) / Math.max(1, len ?? dur - start), 0, 1));
  const cx = lerp(a[0], b[0], t);
  const cy = lerp(a[1], b[1], t);
  const z = lerp(a[2], b[2], t);
  return <g transform={`translate(360, 640) scale(${z.toFixed(4)}) translate(${-cx.toFixed(2)}, ${-cy.toFixed(2)})`}>{children}</g>;
};

// ----------------------------------------------------------------------------
// Backgrounds
// ----------------------------------------------------------------------------

export const RadialBG: React.FC<{ id: string; inner: string; outer: string; cx?: string; cy?: string }> = ({
  id,
  inner,
  outer,
  cx = '50%',
  cy = '42%',
}) => (
  <g>
    <defs>
      <radialGradient id={id} cx={cx} cy={cy} r="75%">
        <stop offset="0%" stopColor={inner} />
        <stop offset="100%" stopColor={outer} />
      </radialGradient>
    </defs>
    <rect x={-80} y={-80} width={VIEW_W + 160} height={VIEW_H + 160} fill={`url(#${id})`} />
  </g>
);

/** Rotating comic sunburst rays — instant energy behind any subject. */
export const SunburstBG: React.FC<{
  lf: number;
  cx?: number;
  cy?: number;
  colorA: string;
  colorB: string;
  rays?: number;
  speed?: number;
  opacity?: number;
}> = ({ lf, cx = 360, cy = 560, colorA, colorB, rays = 18, speed = 0.35, opacity = 1 }) => {
  const R = 1600;
  const step = 360 / rays;
  return (
    <g opacity={opacity}>
      <rect x={-80} y={-80} width={VIEW_W + 160} height={VIEW_H + 160} fill={colorA} />
      <g transform={`translate(${cx}, ${cy}) rotate(${(lf * speed) % 360})`}>
        {Array.from({ length: rays }).map((_, i) => {
          if (i % 2) return null;
          const a0 = (i * step * Math.PI) / 180;
          const a1 = ((i + 1) * step * Math.PI) / 180;
          return (
            <path
              key={i}
              d={`M 0 0 L ${Math.cos(a0) * R} ${Math.sin(a0) * R} L ${Math.cos(a1) * R} ${Math.sin(a1) * R} Z`}
              fill={colorB}
            />
          );
        })}
      </g>
    </g>
  );
};

/** Scrolling blueprint / tactical grid. */
export const GridBG: React.FC<{ lf: number; color?: string; bg?: string; size?: number; speed?: number; opacity?: number }> = ({
  lf,
  color = '#2E4A6B',
  bg = '#0B1522',
  size = 60,
  speed = 0.6,
  opacity = 0.55,
}) => {
  const off = (lf * speed) % size;
  const cols = Math.ceil(VIEW_W / size) + 3;
  const rows = Math.ceil(VIEW_H / size) + 3;
  return (
    <g>
      <rect x={-80} y={-80} width={VIEW_W + 160} height={VIEW_H + 160} fill={bg} />
      <g opacity={opacity} transform={`translate(${-size + off}, ${-size + off})`}>
        {Array.from({ length: cols }).map((_, i) => (
          <line key={`v${i}`} x1={i * size} y1={0} x2={i * size} y2={rows * size} stroke={color} strokeWidth={i % 4 === 0 ? 2.2 : 1} />
        ))}
        {Array.from({ length: rows }).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={i * size} x2={cols * size} y2={i * size} stroke={color} strokeWidth={i % 4 === 0 ? 2.2 : 1} />
        ))}
      </g>
    </g>
  );
};

/** Anime radial speed lines converging on (cx, cy). Re-randomised every 2 frames. */
export const SpeedLines: React.FC<{ lf: number; cx?: number; cy?: number; color?: string; count?: number; inner?: number; opacity?: number }> = ({
  lf,
  cx = 360,
  cy = 560,
  color = '#FFFFFF',
  count = 46,
  inner = 260,
  opacity = 0.55,
}) => {
  const seed = Math.floor(lf / 2);
  return (
    <g opacity={opacity}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + detNoise(seed * 31 + i) * 0.06;
        const r0 = inner + (detNoise(seed * 17 + i * 3) + 1) * 90;
        const r1 = 1100;
        const w = 3 + (detNoise(seed * 7 + i) + 1) * 5;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const nx = -sa * w;
        const ny = ca * w;
        return (
          <path
            key={i}
            d={`M ${cx + ca * r0} ${cy + sa * r0} L ${cx + ca * r1 + nx} ${cy + sa * r1 + ny} L ${cx + ca * r1 - nx} ${cy + sa * r1 - ny} Z`}
            fill={color}
          />
        );
      })}
    </g>
  );
};

/** Floating dust / ember particles (deterministic). */
export const NoiseDots: React.FC<{ lf: number; count?: number; color?: string; opacity?: number; rise?: number }> = ({
  lf,
  count = 26,
  color = '#FFFFFF',
  opacity = 0.35,
  rise = 1.2,
}) => (
  <g opacity={opacity}>
    {Array.from({ length: count }).map((_, i) => {
      const x = ((detNoise(i * 13.1) + 1) / 2) * VIEW_W + Math.sin(lf * 0.03 + i) * 18;
      const y = ((((detNoise(i * 7.7) + 1) / 2) * VIEW_H - lf * rise * (0.5 + ((detNoise(i * 3.3) + 1) / 2))) % VIEW_H + VIEW_H) % VIEW_H;
      const r = 1.5 + ((detNoise(i * 5.9) + 1) / 2) * 3.5;
      return <circle key={i} cx={x} cy={y} r={r} fill={color} />;
    })}
  </g>
);

// ----------------------------------------------------------------------------
// Typography
// ----------------------------------------------------------------------------

export interface KineticTextProps {
  lf: number;
  text: string;
  x?: number;
  y: number;
  size?: number;
  color?: string;
  stroke?: string;
  strokeWidth?: number;
  /** Local frame at which the text pops in */
  at?: number;
  rotate?: number;
  font?: 'anton' | 'montserrat';
  /** Continuous wobble / shake while visible */
  wobble?: number;
  /** Optional pill background color */
  pill?: string;
  pillPad?: number;
  anchor?: 'start' | 'middle' | 'end';
  letterSpacing?: number;
  /** Entry style */
  entry?: 'pop' | 'slam' | 'slideL' | 'slideR' | 'drop' | 'none';
  opacity?: number;
}

export const KineticText: React.FC<KineticTextProps> = ({
  lf,
  text,
  x = 360,
  y,
  size = 86,
  color = '#FFFFFF',
  stroke = TURBO_INK,
  strokeWidth,
  at = 0,
  rotate = 0,
  font = 'anton',
  wobble = 0,
  pill,
  pillPad = 22,
  anchor = 'middle',
  letterSpacing = 0,
  entry = 'pop',
  opacity = 1,
}) => {
  if (lf < at) return null;
  const k = lf - at;
  let s = 1;
  let dx = 0;
  let dy = 0;
  let op = opacity;
  if (entry === 'pop') s = easeOutBack(clamp(k / 8, 0, 1));
  else if (entry === 'slam') {
    const t = clamp(k / 6, 0, 1);
    s = lerp(2.6, 1, easeIn(t));
    op *= clamp(k / 3, 0, 1);
  } else if (entry === 'slideL') dx = -(1 - easeOut(clamp(k / 8, 0, 1))) * 600;
  else if (entry === 'slideR') dx = (1 - easeOut(clamp(k / 8, 0, 1))) * 600;
  else if (entry === 'drop') dy = -(1 - easeOutBack(clamp(k / 10, 0, 1))) * 400;
  const wob = wobble ? Math.sin(k * 0.5) * wobble : 0;
  const fam = font === 'anton' ? ANTON : MONTSERRAT;
  const weight = font === 'anton' ? 400 : 900;
  const sw = strokeWidth ?? Math.max(6, size * 0.16);
  const estW = text.length * size * (font === 'anton' ? 0.5 : 0.66) + letterSpacing * text.length;
  const pillX = anchor === 'middle' ? -estW / 2 : anchor === 'end' ? -estW : 0;
  return (
    <g transform={`translate(${x + dx}, ${y + dy}) rotate(${rotate + wob}) scale(${s.toFixed(4)})`} opacity={op}>
      {pill && (
        <rect
          x={pillX - pillPad}
          y={-size * 0.86 - pillPad * 0.45}
          width={estW + pillPad * 2}
          height={size * 1.06 + pillPad * 0.9}
          rx={18}
          fill={pill}
          stroke={TURBO_INK}
          strokeWidth={6}
        />
      )}
      <text
        x={0}
        y={0}
        textAnchor={anchor}
        fontFamily={fam}
        fontWeight={weight}
        fontSize={size}
        letterSpacing={letterSpacing}
        fill={color}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
        paintOrder="stroke fill"
      >
        {text}
      </text>
    </g>
  );
};

/** Rubber stamp that slams onto the scene ("ESTAFA", "TOP SECRET", "PAGADO"). */
export const Stamp: React.FC<{
  lf: number;
  at: number;
  text: string;
  x?: number;
  y?: number;
  color?: string;
  size?: number;
  rotate?: number;
  width?: number;
}> = ({ lf, at, text, x = 360, y = 560, color = '#E3243B', size = 74, rotate = -12, width }) => {
  if (lf < at) return null;
  const k = lf - at;
  const t = clamp(k / 6, 0, 1);
  const s = lerp(2.8, 1, easeIn(t)) + (t >= 1 ? Math.exp(-(k - 6) / 3) * 0.06 * Math.sin((k - 6) * 1.6) : 0);
  const w = width ?? text.length * size * 0.56 + 70;
  const h = size * 1.45;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${s.toFixed(4)})`} opacity={clamp(k / 2, 0, 1) * 0.94}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="none" stroke={color} strokeWidth={11} />
      <rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={h - 24} rx={8} fill="none" stroke={color} strokeWidth={4} />
      <text
        x={0}
        y={size * 0.36}
        textAnchor="middle"
        fontFamily={ANTON}
        fontSize={size}
        fill={color}
        letterSpacing={4}
      >
        {text}
      </text>
    </g>
  );
};

/** Rolling number counter. */
export const Counter: React.FC<{
  lf: number;
  from: number;
  to: number;
  start?: number;
  len?: number;
  x?: number;
  y: number;
  size?: number;
  color?: string;
  prefix?: string;
  suffix?: string;
  format?: (n: number) => string;
  font?: 'anton' | 'montserrat';
}> = ({ lf, from, to, start = 0, len = 30, x = 360, y, size = 110, color = '#FFD54F', prefix = '', suffix = '', format, font = 'anton' }) => {
  const t = easeOut(clamp((lf - start) / len, 0, 1));
  const v = Math.round(lerp(from, to, t));
  const str = format ? format(v) : v.toLocaleString('es-ES');
  const tick = t < 1 ? 1 + Math.sin(lf * 2.2) * 0.02 : 1 + impulse(lf, [start + len], 3) * 0.12;
  return (
    <g transform={`translate(${x}, ${y}) scale(${tick.toFixed(4)})`}>
      <text
        textAnchor="middle"
        fontFamily={font === 'anton' ? ANTON : MONTSERRAT}
        fontWeight={font === 'anton' ? 400 : 900}
        fontSize={size}
        fill={color}
        stroke={TURBO_INK}
        strokeWidth={size * 0.14}
        paintOrder="stroke fill"
        strokeLinejoin="round"
      >
        {prefix}
        {str}
        {suffix}
      </text>
    </g>
  );
};

/** Slide-in location/date chip ("PARÍS · 1925"). */
export const DateBadge: React.FC<{ lf: number; at?: number; text: string; x?: number; y?: number; color?: string; textColor?: string }> = ({
  lf,
  at = 0,
  text,
  x = 360,
  y = 210,
  color = '#FFD54F',
  textColor = TURBO_INK,
}) => {
  if (lf < at) return null;
  const k = lf - at;
  const t = easeOutBack(clamp(k / 9, 0, 1));
  const w = text.length * 22 + 70;
  return (
    <g transform={`translate(${x}, ${y}) scale(${t.toFixed(4)}, 1)`}>
      <rect x={-w / 2} y={-34} width={w} height={68} rx={34} fill={color} stroke={TURBO_INK} strokeWidth={6} />
      <text x={0} y={12} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={34} fill={textColor} letterSpacing={2}>
        {text}
      </text>
    </g>
  );
};

/** Typewriter text (letters revealed over time) — great for telegrams, documents, quotes. */
export const TypeOn: React.FC<{
  lf: number;
  text: string;
  start?: number;
  cps?: number;
  x?: number;
  y: number;
  size?: number;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  font?: string;
  weight?: number;
  cursor?: boolean;
}> = ({ lf, text, start = 0, cps = 1.4, x = 360, y, size = 34, color = '#1B1B1B', anchor = 'middle', font = 'Courier New, monospace', weight = 700, cursor = true }) => {
  const n = clamp(Math.floor((lf - start) * cps), 0, text.length);
  const shown = text.slice(0, n);
  const blink = cursor && n < text.length && Math.floor(lf / 4) % 2 === 0;
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontWeight={weight} fontSize={size} fill={color}>
      {shown}
      {blink ? '▌' : ''}
    </text>
  );
};

// ----------------------------------------------------------------------------
// FX
// ----------------------------------------------------------------------------

export const Shockwave: React.FC<{ lf: number; at: number; x?: number; y?: number; color?: string; maxR?: number; len?: number; width?: number }> = ({
  lf,
  at,
  x = 360,
  y = 560,
  color = '#FFFFFF',
  maxR = 520,
  len = 16,
  width = 18,
}) => {
  const k = lf - at;
  if (k < 0 || k > len) return null;
  const t = easeOut(k / len);
  return <circle cx={x} cy={y} r={20 + t * maxR} fill="none" stroke={color} strokeWidth={width * (1 - t) + 1} opacity={1 - t} />;
};

export const ImpactFlash: React.FC<{ lf: number; at: number; color?: string; len?: number; max?: number }> = ({
  lf,
  at,
  color = '#FFFFFF',
  len = 8,
  max = 0.9,
}) => {
  const k = lf - at;
  if (k < 0 || k > len) return null;
  return <rect x={-80} y={-80} width={VIEW_W + 160} height={VIEW_H + 160} fill={color} opacity={(1 - k / len) * max} />;
};

/** Burst of sparks flying out from a point. */
export const Sparks: React.FC<{ lf: number; at: number; x?: number; y?: number; color?: string; count?: number; spread?: number; len?: number }> = ({
  lf,
  at,
  x = 360,
  y = 560,
  color = '#FFD54F',
  count = 16,
  spread = 340,
  len = 22,
}) => {
  const k = lf - at;
  if (k < 0 || k > len) return null;
  const t = easeOut(k / len);
  return (
    <g opacity={1 - t * 0.9}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + detNoise(i * 4.1 + at) * 0.4;
        const d = spread * (0.55 + (detNoise(i * 2.3 + at) + 1) * 0.25) * t;
        const len2 = 26 * (1 - t) + 6;
        const x1 = x + Math.cos(a) * d;
        const y1 = y + Math.sin(a) * d + t * t * 60;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x1 - Math.cos(a) * len2}
            y2={y1 - Math.sin(a) * len2}
            stroke={color}
            strokeWidth={6}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/** Falling paper confetti / money rain. */
export const Confetti: React.FC<{ lf: number; at?: number; count?: number; colors?: string[]; w?: number; h?: number; speed?: number }> = ({
  lf,
  at = 0,
  count = 34,
  colors = ['#FFD54F', '#FF5D73', '#4FC3F7', '#69F0AE', '#FFFFFF'],
  w = 16,
  h = 26,
  speed = 9,
}) => {
  const k = lf - at;
  if (k < 0) return null;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const x0 = ((detNoise(i * 9.7) + 1) / 2) * VIEW_W;
        const y = -60 - ((detNoise(i * 4.4) + 1) / 2) * 500 + k * speed * (0.7 + ((detNoise(i * 2.2) + 1) / 2) * 0.6);
        const x = x0 + Math.sin(k * 0.12 + i) * 30;
        const r = k * (6 + i % 7) + i * 40;
        const flip = Math.abs(Math.cos(k * 0.2 + i));
        return (
          <rect
            key={i}
            x={-w / 2}
            y={-h / 2}
            width={w}
            height={h * (0.3 + flip * 0.7)}
            rx={3}
            fill={colors[i % colors.length]}
            stroke={TURBO_INK}
            strokeWidth={2}
            transform={`translate(${x}, ${y}) rotate(${r})`}
          />
        );
      })}
    </g>
  );
};

export const GlitchBars: React.FC<{ lf: number; intensity?: number }> = ({ lf, intensity = 1 }) => (
  <g opacity={0.85 * intensity}>
    {Array.from({ length: 7 }).map((_, i) => {
      const y = ((detNoise(lf * 3.3 + i * 11) + 1) / 2) * VIEW_H;
      const h = 8 + ((detNoise(lf * 1.9 + i) + 1) / 2) * 46;
      const c = i % 3 === 0 ? '#FF2A6D' : i % 3 === 1 ? '#05D9E8' : '#FFFFFF';
      return <rect key={i} x={detNoise(lf + i) * 60} y={y} width={VIEW_W} height={h} fill={c} opacity={0.35} />;
    })}
  </g>
);

export const MotionStreaks: React.FC<{ lf: number; intensity?: number; vertical?: boolean; color?: string }> = ({
  lf,
  intensity = 1,
  vertical = false,
  color = '#FFFFFF',
}) => (
  <g opacity={0.6 * intensity}>
    {Array.from({ length: 16 }).map((_, i) => {
      const p = (detNoise(i * 5.1 + Math.floor(lf / 2)) + 1) / 2;
      const L = 220 + p * 420;
      const th = 3 + p * 7;
      return vertical ? (
        <rect key={i} x={p * VIEW_W} y={((detNoise(i * 2.7) + 1) / 2) * VIEW_H - L / 2} width={th} height={L} fill={color} rx={th / 2} />
      ) : (
        <rect key={i} x={((detNoise(i * 2.7) + 1) / 2) * VIEW_W - L / 2} y={p * VIEW_H} width={L} height={th} fill={color} rx={th / 2} />
      );
    })}
  </g>
);

/** Cinematic black bars + vignette overlay inside the SVG. */
export const Letterbox: React.FC<{ amount?: number }> = ({ amount = 1 }) => {
  const h = 70 * clamp(amount, 0, 1);
  if (h <= 0.5) return null;
  return (
    <g>
      <rect x={-40} y={-40} width={VIEW_W + 80} height={h + 40} fill="#000" />
      <rect x={-40} y={VIEW_H - h} width={VIEW_W + 80} height={h + 40} fill="#000" />
    </g>
  );
};

// ----------------------------------------------------------------------------
// TurboSubtitles — karaoke captions
// ----------------------------------------------------------------------------

export interface TurboSubtitlesProps {
  cues: SubtitleCue[];
  y?: number;
  fontSize?: number;
  /** Active (currently spoken) word color */
  activeColor?: string;
  /** Pill color behind highlighted keywords */
  highlightPill?: string;
  highlightText?: string;
  uppercase?: boolean;
}

export const TurboSubtitles: React.FC<TurboSubtitlesProps> = ({
  cues,
  y = 1010,
  fontSize = 58,
  activeColor = '#FFE14D',
  highlightPill = '#FF2E63',
  highlightText = '#FFFFFF',
  uppercase = true,
}) => {
  const frame = useCurrentFrame();
  const active = cues.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;
  const localF = frame - active.startFrame;
  const cueScale = 0.84 + 0.16 * easeOutBack(clamp(localF / 5, 0, 1));
  const tilt = ((active.startFrame * 7) % 5) - 2; // tiny deterministic tilt variety per cue

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: y - fontSize * 0.75,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      <div
        style={{
          fontFamily: MONTSERRAT,
          fontWeight: 900,
          fontSize,
          lineHeight: 1.18,
          letterSpacing: '-0.01em',
          transform: `scale(${cueScale}) rotate(${tilt * 0.4}deg)`,
          textAlign: 'center',
          padding: '0 30px',
          maxWidth: 680,
          filter: 'drop-shadow(0px 6px 0px rgba(0,0,0,0.55))',
        }}
      >
        {active.words.map((w, i) => {
          const sf = w.startFrame ?? active.startFrame;
          const spoken = frame >= sf;
          const k = frame - sf;
          const isCurrent = spoken && (i === active.words.length - 1 || frame < (active.words[i + 1].startFrame ?? Infinity));
          const wordPop = spoken ? 1 + Math.max(0, 1 - k / 6) * 0.14 : 1;
          const txt = uppercase ? w.text.toUpperCase() : w.text;
          const isHl = !!w.highlight;
          return (
            <React.Fragment key={i}>
              {i > 0 ? ' ' : ''}
              <span
                style={{
                  display: 'inline-block',
                  transform: `scale(${wordPop})`,
                  color: isHl ? highlightText : isCurrent ? activeColor : '#FFFFFF',
                  opacity: spoken ? 1 : 0.55,
                  background: isHl && spoken ? highlightPill : 'transparent',
                  borderRadius: 14,
                  padding: isHl ? '0 12px' : 0,
                  boxShadow: isHl && spoken ? `0 0 0 5px ${TURBO_INK}` : 'none',
                  WebkitTextStroke: `${Math.round(fontSize * 0.2)}px ${TURBO_INK}`,
                  paintOrder: 'stroke fill',
                  margin: isHl ? '4px 2px' : 0,
                }}
              >
                {txt}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// HookProgress — tiny "story chapter" ticks at the very top (optional)
// ----------------------------------------------------------------------------

/** Optional segmented chapter ticks — signals "lots happening" without revealing remaining time. */
export const ChapterTicks: React.FC<{ frame: number; boundaries: number[]; y?: number; color?: string }> = ({
  frame,
  boundaries,
  y = 64,
  color = '#FFE14D',
}) => {
  const n = boundaries.length - 1;
  const gap = 6;
  const total = 560;
  const w = (total - gap * (n - 1)) / n;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a = boundaries[i];
        const b = boundaries[i + 1];
        const f = clamp((frame - a) / Math.max(1, b - a), 0, 1);
        const x = 80 + i * (w + gap);
        return (
          <g key={i}>
            <rect x={x} y={y} width={w} height={7} rx={3.5} fill="#FFFFFF" opacity={0.25} />
            <rect x={x} y={y} width={w * f} height={7} rx={3.5} fill={color} />
          </g>
        );
      })}
    </g>
  );
};
