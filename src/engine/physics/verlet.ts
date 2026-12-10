/**
 * Deterministic 2D Physics Solver for Remotion (Reel Studio Engine v3.0)
 *
 * Because Remotion renders frames in parallel and out-of-order, every physics simulation
 * runs deterministically from a fixed seed & time/frame so frame N is ALWAYS 100% identical
 * regardless of render order, with zero flicker!
 */

export interface Vec2 {
  x: number;
  y: number;
}

export interface ChainSimOptions {
  /** Number of segments (nodes = segments + 1) */
  segments?: number;
  /** Length of each segment in px */
  segLen?: number;
  /** Gravity acceleration (px/step^2) */
  gravity?: number;
  /** Horizontal ambient wind force */
  wind?: number;
  /** Gust turbulence amplitude */
  windTurbulence?: number;
  /** Damping factor (0.85..0.99) */
  damping?: number;
  /** Constraint solver iterations per step */
  iterations?: number;
  /** Optional deterministic phase seed */
  seed?: number;
  /** Optional circular collider obstacle (e.g., head or shoulder) */
  collider?: { x: number; y: number; r: number };
  /** Optional anchor motion callback evaluated at historical step `s` */
  anchorAt?: (stepFrame: number) => Vec2;
}

/**
 * Deterministic Verlet Chain Simulation (ropes, hair strands, scarves, drawstrings, tails).
 * Runs a fast warm-up window (last 42 frames) so the chain naturally carries real inertia,
 * secondary lag, wind flutter, and collision wrap while staying <0.1ms per frame!
 */
export function simulateVerletChain(
  anchorX: number,
  anchorY: number,
  frame: number,
  opts: ChainSimOptions = {}
): Vec2[] {
  const {
    segments = 7,
    segLen = 14,
    gravity = 1.45,
    wind = 0.25,
    windTurbulence = 0.55,
    damping = 0.94,
    iterations = 5,
    seed = 0,
    collider,
    anchorAt,
  } = opts;

  const numNodes = segments + 1;
  const warmup = 38;
  const startF = Math.max(0, Math.floor(frame) - warmup);
  const endF = Math.floor(frame);

  const a0 = anchorAt ? anchorAt(startF) : { x: anchorX, y: anchorY };
  const px = new Float64Array(numNodes);
  const py = new Float64Array(numNodes);
  const ox = new Float64Array(numNodes);
  const oy = new Float64Array(numNodes);

  for (let i = 0; i < numNodes; i++) {
    px[i] = a0.x + i * wind * 2.0;
    py[i] = a0.y + i * segLen;
    ox[i] = px[i];
    oy[i] = py[i];
  }

  for (let step = startF; step <= endF; step++) {
    const t = step * 0.14 + seed;
    const anchor = anchorAt ? anchorAt(step) : { x: anchorX, y: anchorY };

    // Verlet integration
    for (let i = 1; i < numNodes; i++) {
      const vx = (px[i] - ox[i]) * damping;
      const vy = (py[i] - oy[i]) * damping;
      ox[i] = px[i];
      oy[i] = py[i];

      // Spatially varying harmonic wind gust
      const gust =
        Math.sin(t * 1.3 + i * 0.55) * windTurbulence +
        Math.cos(t * 2.1 - i * 0.35 + seed) * (windTurbulence * 0.45);
      px[i] += vx + wind + gust;
      py[i] += vy + gravity;
    }

    // Distance & collider constraint relaxation
    for (let it = 0; it < iterations; it++) {
      px[0] = anchor.x;
      py[0] = anchor.y;

      for (let i = 0; i < segments; i++) {
        const dx = px[i + 1] - px[i];
        const dy = py[i + 1] - py[i];
        const dist = Math.hypot(dx, dy) || 0.0001;
        const diff = (dist - segLen) / dist;
        if (i === 0) {
          px[i + 1] -= dx * diff;
          py[i + 1] -= dy * diff;
        } else {
          px[i] += dx * diff * 0.5;
          py[i] += dy * diff * 0.5;
          px[i + 1] -= dx * diff * 0.5;
          py[i + 1] -= dy * diff * 0.5;
        }
      }

      if (collider) {
        for (let i = 1; i < numNodes; i++) {
          const cdx = px[i] - collider.x;
          const cdy = py[i] - collider.y;
          const cd = Math.hypot(cdx, cdy) || 0.0001;
          if (cd < collider.r) {
            px[i] = collider.x + (cdx / cd) * collider.r;
            py[i] = collider.y + (cdy / cd) * collider.r;
          }
        }
      }
    }
  }

  const out: Vec2[] = [];
  for (let i = 0; i < numNodes; i++) {
    out.push({ x: px[i], y: py[i] });
  }
  return out;
}

export interface ClothGridOptions {
  cols: number;
  rows: number;
  width: number;
  height: number;
  /** Pin strategy: 'top' pins entire top edge, 'corners' pins top corners, 'left' pins left flagpole edge */
  pinMode?: 'top' | 'corners' | 'left';
  gravity?: number;
  wind?: number;
  windTurbulence?: number;
  damping?: number;
  seed?: number;
}

/**
 * Deterministic 2D Structural + Shear Verlet Cloth Mesh Simulator!
 * Produces genuine billowing waves, corner pinch creases, and gravity sag for banners, capes, curtains & flags.
 */
export function simulateClothGrid(
  originX: number,
  originY: number,
  frame: number,
  opts: ClothGridOptions
): Vec2[][] {
  const {
    cols,
    rows,
    width,
    height,
    pinMode = 'top',
    gravity = 0.85,
    wind = 0.6,
    windTurbulence = 0.65,
    damping = 0.94,
    seed = 0,
  } = opts;

  const dx0 = width / (cols - 1);
  const dy0 = height / (rows - 1);
  const diag0 = Math.hypot(dx0, dy0);
  const count = cols * rows;

  const px = new Float64Array(count);
  const py = new Float64Array(count);
  const ox = new Float64Array(count);
  const oy = new Float64Array(count);
  const pinned = new Uint8Array(count);

  const idx = (c: number, r: number) => r * cols + c;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = idx(c, r);
      px[k] = originX + c * dx0;
      py[k] = originY + r * dy0;
      ox[k] = px[k];
      oy[k] = py[k];
      if (pinMode === 'top' && r === 0) pinned[k] = 1;
      else if (pinMode === 'corners' && r === 0 && (c === 0 || c === cols - 1)) pinned[k] = 1;
      else if (pinMode === 'left' && c === 0) pinned[k] = 1;
    }
  }

  const warmup = 34;
  const startF = Math.max(0, Math.floor(frame) - warmup);
  const endF = Math.floor(frame);

  const satisfy = (a: number, b: number, rest: number) => {
    const dx = px[b] - px[a];
    const dy = py[b] - py[a];
    const dist = Math.hypot(dx, dy) || 0.0001;
    const diff = (dist - rest) / dist;
    if (pinned[a] && pinned[b]) return;
    if (pinned[a]) {
      px[b] -= dx * diff;
      py[b] -= dy * diff;
    } else if (pinned[b]) {
      px[a] += dx * diff;
      py[a] += dy * diff;
    } else {
      px[a] += dx * diff * 0.5;
      py[a] += dy * diff * 0.5;
      px[b] -= dx * diff * 0.5;
      py[b] -= dy * diff * 0.5;
    }
  };

  for (let step = startF; step <= endF; step++) {
    const t = step * 0.16 + seed;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = idx(c, r);
        if (pinned[k]) continue;
        const vx = (px[k] - ox[k]) * damping;
        const vy = (py[k] - oy[k]) * damping;
        ox[k] = px[k];
        oy[k] = py[k];

        const wave = Math.sin(t * 1.4 - c * 0.65 - r * 0.45) * windTurbulence;
        const flutter = Math.cos(t * 2.5 + c * 0.9 + seed) * (windTurbulence * 0.35);
        px[k] += vx + wind + wave;
        py[k] += vy + gravity + flutter * 0.55;
      }
    }

    for (let it = 0; it < 4; it++) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const k = idx(c, r);
          if (c < cols - 1) satisfy(k, idx(c + 1, r), dx0);
          if (r < rows - 1) satisfy(k, idx(c, r + 1), dy0);
          if (c < cols - 1 && r < rows - 1) satisfy(k, idx(c + 1, r + 1), diag0);
        }
      }
    }
  }

  const grid: Vec2[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: Vec2[] = [];
    for (let c = 0; c < cols; c++) {
      const k = idx(c, r);
      row.push({ x: px[k], y: py[k] });
    }
    grid.push(row);
  }
  return grid;
}

/** Convert a list of Vec2 points into a smooth quadratic Bezier SVG path string */
export function pointsToSmoothPath(pts: Vec2[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) * 0.5;
    const my = (pts[i].y + pts[i + 1].y) * 0.5;
    d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

/** Evaluate dispersive 1D fluid wave surface height at normalized x (0..1) and frame */
export function evalFluidWaveY(
  normX: number,
  frame: number,
  amp = 6,
  freq = 2.5,
  speed = 0.16,
  rippleCenters: { x: number; startFrame: number; strength?: number }[] = []
): number {
  const t = frame * speed;
  let y =
    Math.sin(normX * Math.PI * 2 * freq - t) * amp * 0.58 +
    Math.sin(normX * Math.PI * 2 * (freq * 1.85) + t * 1.35) * amp * 0.28 +
    Math.cos(normX * Math.PI * 2 * (freq * 3.2) - t * 2.1) * amp * 0.14;

  for (const rc of rippleCenters) {
    const age = frame - rc.startFrame;
    if (age < 0 || age > 90) continue;
    const dist = Math.abs(normX - rc.x);
    const waveFront = age * 0.022;
    const env = Math.exp(-Math.pow((dist - waveFront) * 9, 2)) * Math.exp(-age * 0.045);
    y += Math.sin((dist - waveFront) * 38) * (rc.strength ?? 9) * env;
  }
  return y;
}
