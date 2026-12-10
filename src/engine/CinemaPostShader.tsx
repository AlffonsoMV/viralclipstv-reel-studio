import React, { useLayoutEffect, useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { VIEW_W, VIEW_H } from './Camera';
import { RtxLight } from './RtxShader';

export type CinemaGradePreset = 'kodak2383' | 'arcaneNoir' | 'ghibliPastel' | 'tealOrange';

export interface CinemaPostShaderProps {
  lights: RtxLight[];
  /** Screen-space Y coordinate where the floor/cobblestone plane begins for wet reflections (default 920) */
  wetFloorY?: number;
  /** Strength of wet cobblestone/floor specular light reflections (0..1) */
  wetness?: number;
  /** Strength of Arcane/Spider-Verse shadow-selective painterly gouache grain & subtle cross-hatching (0..1) */
  painterlyShadows?: number;
  /** Optical cinema lens dust/dirt subtly illuminated around bright light sources (0..1) */
  lensDirt?: number;
  /** Film split-tone color grade preset */
  grade?: CinemaGradePreset;
  /** Overall intensity (0..1) */
  opacity?: number;
}

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

/**
 * PASS 1 — WET FLOOR SPECULAR REFLECTIONS & OPTICAL LENS DIRT (screen blend)
 * Computes physically rippled mirror reflections of all live lights across wet cobblestones/tiles
 * AND illuminates delicate organic cinema lens dust speckles near bright light halos!
 */
const FRAG_WET_AND_LENS = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_res;
uniform float u_frame;
uniform float u_wetFloorY;
uniform float u_wetness;
uniform float u_lensDirt;

uniform int u_numLights;
uniform vec4 u_lightPosRad[4];   // x, y, radius, anamorphic
uniform vec4 u_lightColInt[4];   // r, g, b, intensity

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  vec2 p = v_uv * u_res;
  vec3 col = vec3(0.0);

  // 1. NATURAL DAMP-STONE / POLISHED-TILE DIFFUSED FLOOR REFLECTIONS (zero wavy stripes!)
  if (u_wetness > 0.01 && p.y > u_wetFloorY - 12.0) {
    float floorMask = smoothstep(u_wetFloorY - 6.0, u_wetFloorY + 34.0, p.y);
    // Subtle organic damp-pavement sheen variation (broad & calm, never noisy streaks)
    float dampPatch = mix(0.55, 1.0, smoothstep(0.2, 0.8, vnoise(p * vec2(0.006, 0.012) + vec2(2.1, 5.4))));
    float fineGrain = 0.85 + 0.15 * vnoise(p * 0.08);

    for (int i = 0; i < 4; i++) {
      if (i >= u_numLights) break;
      vec2 lpos = u_lightPosRad[i].xy;
      float lrad = max(u_lightPosRad[i].z, 140.0);
      vec3 lcol = u_lightColInt[i].rgb;
      float lint = u_lightColInt[i].w;

      float dy = max(1.0, p.y - u_wetFloorY);
      float spread = 85.0 + dy * 0.65;
      float dx = (p.x - lpos.x) + (vnoise(p * 0.018) - 0.5) * 14.0;
      float colBeam = exp(-pow(dx / spread, 2.0));
      float vertAtten = exp(-dy / (lrad * 0.42 + 120.0));

      col += lcol * lint * colBeam * vertAtten * dampPatch * fineGrain * 0.24 * floorMask * u_wetness;
    }
  }

  // 2. ULTRA-SUBTLE OPTICAL CINEMA LENS DUST (whisper-soft, never cluttered)
  if (u_lensDirt > 0.01) {
    vec2 cell = floor(p / 96.0);
    vec2 local = fract(p / 96.0) - 0.5;
    float rnd = hash21(cell + 17.0);
    float speck = 0.0;
    if (rnd > 0.92) {
      vec2 off = vec2(hash21(cell + 3.1) - 0.5, hash21(cell + 9.7) - 0.5) * 0.45;
      float r = 0.05 + (rnd - 0.92) * 0.9;
      float d = length(local - off);
      speck = smoothstep(r, r * 0.25, d);
    }

    if (speck > 0.005) {
      for (int i = 0; i < 4; i++) {
        if (i >= u_numLights) break;
        vec2 lpos = u_lightPosRad[i].xy;
        float lrad = max(u_lightPosRad[i].z, 120.0);
        vec3 lcol = u_lightColInt[i].rgb;
        float lint = u_lightColInt[i].w;
        float dist = length(p - lpos);
        float halo = exp(-pow(dist / (lrad * 0.52), 2.0)) * smoothstep(38.0, 120.0, dist);
        col += lcol * lint * speck * halo * 0.14 * u_lensDirt;
      }
    }
  }

  // ACES-inspired soft highlight roll-off so highlights glow cream/gold instead of harsh clipping
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  outColor = vec4(col, 1.0);
}
`;

/**
 * PASS 2 — SHADOW-SELECTIVE PAINTERLY TEXTURE + COLORED SHADOW SPLIT-TONING (multiply/overlay blend)
 * Applies Arcane / Spider-Verse hand-painted gouache paper grain & subtle diagonal hatching
 * strictly in shadow areas, while coloring shadows with cool cobalt/indigo!
 */
const FRAG_PAINTERLY_GRADE = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_res;
uniform float u_frame;
uniform float u_painterly;
uniform int u_gradeMode;         // 0=kodak2383, 1=arcaneNoir, 2=ghibliPastel, 3=tealOrange

uniform int u_numLights;
uniform vec4 u_lightPosRad[4];
uniform vec4 u_lightColInt[4];

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec2 p = v_uv * u_res;

  // Compute local light energy (0 = deep shadow, 1 = brightly lit)
  float lightAmt = 0.0;
  for (int i = 0; i < 4; i++) {
    if (i >= u_numLights) break;
    vec2 lpos = u_lightPosRad[i].xy;
    float lrad = max(u_lightPosRad[i].z, 120.0);
    float lint = u_lightColInt[i].w;
    float d = length(p - lpos);
    lightAmt += lint * exp(-pow(d / (lrad * 0.95), 1.8));
  }
  float shadowMask = clamp(1.0 - lightAmt * 0.85, 0.0, 1.0);

  // Subtle 12fps hand-drawn paper tooth (updates every 3 frames for organic Arcane/Spider-Verse craft!)
  float boilStep = floor(u_frame / 3.0);
  float paper = vnoise(p * 0.22 + boilStep * 0.03) * 0.65 + vnoise(p * 0.065) * 0.35;

  // Delicate diagonal hand-inked cross-hatching strictly in deep shadows
  float hatchA = smoothstep(0.35, 0.88, sin((p.x + p.y) * 0.58 + paper * 2.2) * 0.5 + 0.5);
  float hatchB = smoothstep(0.45, 0.92, sin((p.x - p.y) * 0.44 - paper * 1.8) * 0.5 + 0.5);
  float painterlyDark = (1.0 - (0.065 * (1.0 - paper) + 0.055 * (1.0 - hatchA * hatchB)) * shadowMask * u_painterly);

  // Colored-shadow cinematic split-toning tint (multiplied cleanly over scene!)
  vec3 shadowTint = vec3(0.84, 0.88, 1.0);  // Kodak 2383 cool indigo shadows
  vec3 lightTint = vec3(1.0, 0.99, 0.96);   // Creamy warm highlights
  if (u_gradeMode == 1) {
    // Arcane Noir: deep cobalt/violet shadows + amber key
    shadowTint = vec3(0.76, 0.80, 1.0);
    lightTint = vec3(1.0, 0.97, 0.91);
  } else if (u_gradeMode == 2) {
    // Ghibli Pastel: soft airy sky-lavender shadows + sunlit ivory
    shadowTint = vec3(0.90, 0.94, 1.0);
    lightTint = vec3(1.0, 0.99, 0.95);
  } else if (u_gradeMode == 3) {
    // Teal & Orange Cinema
    shadowTint = vec3(0.76, 0.92, 0.98);
    lightTint = vec3(1.0, 0.96, 0.89);
  }

  vec3 gradeMul = mix(lightTint, shadowTint, shadowMask * 0.52) * painterlyDark;
  outColor = vec4(gradeMul, 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('CinemaPostShader compile error:', gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const p = gl.createProgram();
  if (!p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.error('CinemaPostShader link error:', gl.getProgramInfoLog(p));
    return null;
  }
  return p;
}

const GRADE_INDEX: Record<CinemaGradePreset, number> = {
  kodak2383: 0,
  arcaneNoir: 1,
  ghibliPastel: 2,
  tealOrange: 3,
};

/**
 * Reel Studio Engine v4.0 — 2-Pass WebGL2 Feature-Film Post-Processing Layer!
 * - Pass 1 (`screen`): Wet Cobblestone/Floor Reflections + Optical Cinema Lens Dirt + ACES Filmic Roll-Off
 * - Pass 2 (`multiply`): Arcane/Spider-Verse Shadow-Selective Painterly Paper Grain & Cross-Hatching + Colored Shadow LUT Grade
 */
export const CinemaPostShaderLayer: React.FC<CinemaPostShaderProps> = ({
  lights,
  wetFloorY = 920,
  wetness = 0.55,
  painterlyShadows = 0.68,
  lensDirt = 0.5,
  grade = 'kodak2383',
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const wetCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gradeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wetGlRef = useRef<{ gl: WebGL2RenderingContext; prog: WebGLProgram } | null>(null);
  const gradeGlRef = useRef<{ gl: WebGL2RenderingContext; prog: WebGLProgram } | null>(null);

  useLayoutEffect(() => {
    const nl = Math.min(4, lights.length);
    const lPos = new Float32Array(16);
    const lCol = new Float32Array(16);
    for (let i = 0; i < nl; i++) {
      lPos[i * 4 + 0] = lights[i].x;
      lPos[i * 4 + 1] = lights[i].y;
      lPos[i * 4 + 2] = lights[i].radius;
      lPos[i * 4 + 3] = lights[i].anamorphic ?? 0;
      lCol[i * 4 + 0] = lights[i].color[0];
      lCol[i * 4 + 1] = lights[i].color[1];
      lCol[i * 4 + 2] = lights[i].color[2];
      lCol[i * 4 + 3] = lights[i].intensity;
    }

    const setup = (
      canvas: HTMLCanvasElement | null,
      ref: React.MutableRefObject<{ gl: WebGL2RenderingContext; prog: WebGLProgram } | null>,
      fragSrc: string
    ) => {
      if (!canvas) return null;
      if (!ref.current) {
        const gl = canvas.getContext('webgl2', {
          alpha: true,
          premultipliedAlpha: false,
          preserveDrawingBuffer: true,
          antialias: false,
        });
        if (!gl) return null;
        const prog = createProgram(gl, VERT_SRC, fragSrc);
        if (!prog) return null;
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        ref.current = { gl, prog };
      }
      return ref.current;
    };

    // Pass 1: Wet Floor Reflections & Lens Dirt
    const wctx = setup(wetCanvasRef.current, wetGlRef, FRAG_WET_AND_LENS);
    if (wctx && wetCanvasRef.current) {
      const { gl, prog } = wctx;
      gl.viewport(0, 0, wetCanvasRef.current.width, wetCanvasRef.current.height);
      gl.useProgram(prog);
      gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), VIEW_W, VIEW_H);
      gl.uniform1f(gl.getUniformLocation(prog, 'u_frame'), frame);
      gl.uniform1f(gl.getUniformLocation(prog, 'u_wetFloorY'), wetFloorY);
      gl.uniform1f(gl.getUniformLocation(prog, 'u_wetness'), wetness);
      gl.uniform1f(gl.getUniformLocation(prog, 'u_lensDirt'), lensDirt);
      gl.uniform1i(gl.getUniformLocation(prog, 'u_numLights'), nl);
      gl.uniform4fv(gl.getUniformLocation(prog, 'u_lightPosRad'), lPos);
      gl.uniform4fv(gl.getUniformLocation(prog, 'u_lightColInt'), lCol);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.finish();
    }

    // Pass 2: Shadow-Selective Painterly Grain + Film LUT Split-Toning
    const gctx = setup(gradeCanvasRef.current, gradeGlRef, FRAG_PAINTERLY_GRADE);
    if (gctx && gradeCanvasRef.current) {
      const { gl, prog } = gctx;
      gl.viewport(0, 0, gradeCanvasRef.current.width, gradeCanvasRef.current.height);
      gl.useProgram(prog);
      gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), VIEW_W, VIEW_H);
      gl.uniform1f(gl.getUniformLocation(prog, 'u_frame'), frame);
      gl.uniform1f(gl.getUniformLocation(prog, 'u_painterly'), painterlyShadows);
      gl.uniform1i(gl.getUniformLocation(prog, 'u_gradeMode'), GRADE_INDEX[grade]);
      gl.uniform1i(gl.getUniformLocation(prog, 'u_numLights'), nl);
      gl.uniform4fv(gl.getUniformLocation(prog, 'u_lightPosRad'), lPos);
      gl.uniform4fv(gl.getUniformLocation(prog, 'u_lightColInt'), lCol);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.finish();
    }
  }, [frame, lights, wetFloorY, wetness, painterlyShadows, lensDirt, grade]);

  return (
    <>
      <canvas
        ref={gradeCanvasRef}
        width={VIEW_W / 2}
        height={VIEW_H / 2}
        style={{
          position: 'absolute',
          inset: 0,
          width: VIEW_W,
          height: VIEW_H,
          mixBlendMode: 'multiply',
          opacity,
          pointerEvents: 'none',
          zIndex: 31,
        }}
      />
      <canvas
        ref={wetCanvasRef}
        width={VIEW_W / 2}
        height={VIEW_H / 2}
        style={{
          position: 'absolute',
          inset: 0,
          width: VIEW_W,
          height: VIEW_H,
          mixBlendMode: 'screen',
          opacity,
          pointerEvents: 'none',
          zIndex: 33,
        }}
      />
    </>
  );
};
