import { CameraKeyframe, CameraState } from './types';

export const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const easeLinear = (t: number) => t;
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t: number) => t * t * t;
export const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** Damped elastic spring overshoot (t in 0..1) — gives Pixar-style snappy settles! */
export const easeSpring = (t: number, stiffness = 9, damping = 5.5): number => {
  const c = clamp(t, 0, 1);
  if (c === 0 || c === 1) return c;
  return 1 - Math.exp(-damping * c) * Math.cos(stiffness * c);
};

/** Punchy impact squash curve (peaks quickly at t=0.25, settles smoothly back to 0) */
export const impactPulse = (frame: number, triggerFrame: number, duration = 12, amp = 0.16): number => {
  const t = (frame - triggerFrame) / duration;
  if (t <= 0 || t >= 1) return 0;
  return Math.sin(t * Math.PI) * Math.exp(-2.2 * t) * amp;
};

/** Natural periodic eye blink (returns 0..1 blink closure, ~5 frames every ~105 frames) */
export const autoBlink = (frame: number, period = 108, phase = 0): number => {
  const m = (frame + phase) % period;
  if (m >= 0 && m < 5) {
    return Math.sin((m / 5) * Math.PI);
  }
  return 0;
};

export const applyEase = (
  t: number,
  ease: CameraKeyframe['ease'] = 'easeInOut'
): number => {
  const c = clamp(t, 0, 1);
  switch (ease) {
    case 'linear':
      return easeLinear(c);
    case 'easeOut':
      return easeOut(c);
    case 'easeIn':
      return easeIn(c);
    case 'easeOutBack':
      return easeOutBack(c);
    case 'easeInOut':
    default:
      return easeInOut(c);
  }
};

export function interpolateRange(
  frame: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number,
  ease: CameraKeyframe['ease'] = 'linear'
): number {
  if (inEnd === inStart) return outEnd;
  const raw = (frame - inStart) / (inEnd - inStart);
  return lerp(outStart, outEnd, applyEase(raw, ease));
}

export function evalCamera(
  frame: number,
  keyframes: CameraKeyframe[]
): CameraState {
  if (keyframes.length === 0) return { cx: 0, cy: 0, zoom: 1 };
  if (frame <= keyframes[0].frame) return keyframes[0];
  const last = keyframes[keyframes.length - 1];
  if (frame >= last.frame) return last;

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const t = applyEase((frame - a.frame) / (b.frame - a.frame), b.ease ?? 'easeInOut');
      return {
        cx: lerp(a.cx, b.cx, t),
        cy: lerp(a.cy, b.cy, t),
        zoom: lerp(a.zoom, b.zoom, t),
        rotate: lerp(a.rotate ?? 0, b.rotate ?? 0, t),
        shake: lerp(a.shake ?? 0, b.shake ?? 0, t),
      };
    }
  }
  return last;
}

/** Deterministic pseudo-random noise in [-1, 1] for camera shake & particles */
export function detNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

/** Smooth organic breathing / idle bob */
export function breathe(frame: number, speed = 0.12, amp = 2.6, phase = 0): number {
  return Math.sin(frame * speed + phase) * amp + Math.sin(frame * speed * 0.5 + phase) * (amp * 0.35);
}
