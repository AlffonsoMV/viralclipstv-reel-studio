import React, { useLayoutEffect, useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { VIEW_W, VIEW_H } from './Camera';

export interface RtxLight {
  /** Screen-space X in px (0..720) */
  x: number;
  /** Screen-space Y in px (0..1280) */
  y: number;
  /** RGB color in 0..1 */
  color: [number, number, number];
  /** Intensity (0..2.5) */
  intensity: number;
  /** Falloff radius in px */
  radius: number;
  /** Enable horizontal anamorphic lens flare streak */
  anamorphic?: number;
}

export interface RtxOccluder {
  /** Screen-space center X in px */
  x: number;
  /** Screen-space center Y in px */
  y: number;
  /** Radius in px */
  r: number;
}

interface RtxShaderProps {
  lights: RtxLight[];
  occluders?: RtxOccluder[];
  /** Strength of volumetric ray-marched god rays (0..1) */
  volumetric?: number;
  /** Strength of warm counter bounce GI light (0..1) */
  giBounce?: number;
  /** Strength of 35mm film grain (0..1) */
  grain?: number;
  /** Strength of Pass 2 ray-marched velvety cool-indigo shadow casting (0..1) */
  shadowDepth?: number;
  /** Overall opacity (0..1) */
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
 * PASS 1 — RADIANCE & VOLUMETRIC GOD RAYS SHADER (blended via CSS screen)
 * Computes 24-step 2D ray-marched volumetric light shafts, inverse-square halation,
 * anamorphic lens flares, drifting optical bokeh light orbs, warm counter GI bounce & 35mm grain.
 */
const FRAG_RADIANCE = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_res;
uniform float u_frame;
uniform float u_volumetric;
uniform float u_giBounce;
uniform float u_grain;

uniform int u_numLights;
uniform vec4 u_lightPosRad[4];   // x, y, radius, anamorphic
uniform vec4 u_lightColInt[4];   // r, g, b, intensity

uniform int u_numOcc;
uniform vec3 u_occ[6];           // x, y, r

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float sceneSDF(vec2 p) {
  float d = 1e5;
  for (int i = 0; i < 6; i++) {
    if (i >= u_numOcc) break;
    float cd = length(p - u_occ[i].xy) - u_occ[i].z;
    d = min(d, cd);
  }
  return d;
}

// 12-step fast 2D soft-penumbra raymarch from pixel toward light source
float rayVisibility(vec2 p, vec2 lpos) {
  if (u_numOcc == 0) return 1.0;
  vec2 dir = lpos - p;
  float dist = length(dir);
  if (dist < 4.0) return 1.0;
  vec2 rd = dir / dist;

  float vis = 1.0;
  float t = 16.0;
  for (int step = 0; step < 12; step++) {
    if (t >= dist - 8.0) break;
    vec2 sp = p + rd * t;
    float d = sceneSDF(sp);
    float pen = clamp(0.5 + 0.5 * d / max(15.0, t * 0.11), 0.0, 1.0);
    vis = min(vis, mix(0.06, 1.0, pen));
    if (vis < 0.08) break;
    t += max(18.0, abs(d) * 0.92);
  }
  return vis;
}

void main() {
  vec2 px = v_uv * u_res;
  vec3 radiance = vec3(0.0);

  for (int i = 0; i < 4; i++) {
    if (i >= u_numLights) break;
    vec2 lpos = u_lightPosRad[i].xy;
    float rad = max(40.0, u_lightPosRad[i].z);
    float anam = u_lightPosRad[i].w;
    vec3 col = u_lightColInt[i].rgb;
    float intensity = u_lightColInt[i].a;

    float d = length(px - lpos);
    float normD = d / rad;
    if (normD > 1.3) continue;
    float atten = 1.0 / (1.0 + normD * normD * 5.0);
    atten *= smoothstep(1.28, 0.0, normD);

    float vis = (u_volumetric > 0.02 && atten > 0.015) ? mix(1.0, rayVisibility(px, lpos), u_volumetric) : 1.0;

    // Volumetric Mie forward scattering + crisp filament halation core
    float beam = pow(atten, 1.0) * vis;
    float core = exp(-d / (rad * 0.12)) * 0.58;
    float halo = exp(-d / (rad * 0.32)) * 0.2 * vis;

    radiance += col * intensity * (beam * 0.36 + halo + core);

    // Subtle procedural light rays angular shimmer (organic dust-beam streaks!)
    vec2 rel = px - lpos;
    float ang = atan(rel.y, rel.x);
    float rays = 0.5 + 0.5 * sin(ang * 9.0 + u_frame * 0.015) * cos(ang * 5.0 - u_frame * 0.01);
    radiance += col * intensity * rays * beam * 0.1 * u_volumetric;

    // Cinematic horizontal anamorphic lens flare streak
    if (anam > 0.01) {
      float dy = abs(px.y - lpos.y);
      float dx = abs(px.x - lpos.x);
      float streak = exp(-dy * 0.12) * exp(-dx / (rad * 0.92)) * anam * intensity;
      radiance += mix(col, vec3(1.0, 0.97, 0.88), 0.55) * streak * 0.48;
    }
  }

  // Warm Global Illumination bounce rising off the wooden market counter
  if (u_giBounce > 0.01) {
    float dy = abs(px.y - 740.0);
    float gi = exp(-dy / 160.0) * smoothstep(930.0, 640.0, px.y) * u_giBounce;
    radiance += vec3(1.0, 0.72, 0.32) * gi * 0.11;
  }

  // Soft out-of-focus cinematic bokeh light orbs drifting gently in foreground
  for (int b = 0; b < 5; b++) {
    float fb = float(b);
    vec2 bpos = vec2(
      fract(sin(fb * 91.7 + 1.3) * 43758.5) * u_res.x + sin(u_frame * 0.016 + fb * 2.0) * 32.0,
      mod(fract(sin(fb * 43.1 + 7.2) * 43758.5) * u_res.y - u_frame * (0.4 + fb * 0.12), u_res.y)
    );
    float br = 12.0 + mod(fb * 7.0, 14.0);
    float bd = length(px - bpos);
    float orb = smoothstep(br, br * 0.35, bd) * 0.065;
    radiance += vec3(1.0, 0.88, 0.62) * orb * max(0.3, u_giBounce);
  }

  // Ultra-fine deterministic 35mm cinema grain
  float n = (hash12(px + vec2(u_frame * 17.13, u_frame * 31.71)) - 0.5) * 0.03 * u_grain;
  radiance = max(vec3(0.0), radiance + vec3(n));

  vec3 mapped = 1.0 - exp(-radiance * 1.18);
  outColor = vec4(mapped, 1.0);
}
`;

/**
 * PASS 2 — VELVETY SPLIT-TONE RAY-MARCHED SHADOWS & COLOR SCRIPT SHADER (blended via CSS multiply)
 * Casts genuine soft penumbra cool-indigo occlusion shadows behind characters away from the primary key light,
 * creating sculpted 3D depth separation without ever muddying bright lit areas!
 */
const FRAG_SHADOW = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_res;
uniform float u_shadowDepth;
uniform vec4 u_keyPosRad;
uniform int u_numOcc;
uniform vec3 u_occ[6];

float sceneSDF(vec2 p) {
  float d = 1e5;
  for (int i = 0; i < 6; i++) {
    if (i >= u_numOcc) break;
    float cd = length(p - u_occ[i].xy) - u_occ[i].z;
    d = min(d, cd);
  }
  return d;
}

void main() {
  vec2 px = v_uv * u_res;
  vec2 lpos = u_keyPosRad.xy;
  float rad = max(80.0, u_keyPosRad.z);

  float vis = 1.0;
  float d = length(px - lpos);
  // Don't darken INSIDE the occluder itself (only cast shadows BEHIND it!) and early-out far from light
  float selfD = sceneSDF(px);
  if (u_numOcc > 0 && selfD > 4.0 && d < rad * 1.42) {
    vec2 dir = lpos - px;
    float dist = length(dir);
    if (dist > 8.0) {
      vec2 rd = dir / dist;
      float t = 16.0;
      for (int step = 0; step < 10; step++) {
        if (t >= dist - 8.0) break;
        vec2 sp = px + rd * t;
        float sd = sceneSDF(sp);
        float pen = clamp(0.5 + 0.5 * sd / max(18.0, t * 0.14), 0.0, 1.0);
        vis = min(vis, mix(0.35, 1.0, pen));
        if (vis < 0.37) break;
        t += max(20.0, abs(sd) * 0.92);
      }
    }
  }

  // Distance falloff so far shadows stay soft & natural
  float shadowMask = (1.0 - vis) * smoothstep(rad * 1.4, rad * 0.15, d) * u_shadowDepth;

  // Velvety Pixar-style cool plum-indigo shadow tint (never muddy gray!)
  vec3 shadowCol = mix(vec3(1.0), vec3(0.54, 0.56, 0.78), clamp(shadowMask, 0.0, 0.65));
  outColor = vec4(shadowCol, 1.0);
}
`;

function buildProgram(gl: WebGL2RenderingContext, fragSrc: string) {
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(`RTX Shader compile error: ${gl.getShaderInfoLog(s)}`);
    }
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT_SRC));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSrc));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(`RTX Program link error: ${gl.getProgramInfoLog(prog)}`);
  }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );
  const aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  return prog;
}

/**
 * 2-Pass WebGL2 Real-Time 2D RTX Shader Engine (Quarter-Res Accelerated):
 * - Pass 1 (Multiply): Soft ray-marched cool-indigo shadows cast behind characters
 * - Pass 2 (Screen): 12-step volumetric God Rays, angular dust beams, bokeh orbs,
 *   anamorphic lens streaks, warm oak GI bounce & 35mm cinema grain!
 */
export const RtxShaderLayer: React.FC<RtxShaderProps> = ({
  lights,
  occluders = [],
  volumetric = 0.85,
  giBounce = 0.45,
  grain = 0.48,
  shadowDepth = 0.34,
  opacity = 0.85,
}) => {
  const frame = useCurrentFrame();
  const radCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const shdCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const radState = useRef<{ gl: WebGL2RenderingContext; prog: WebGLProgram } | null>(null);
  const shdState = useRef<{ gl: WebGL2RenderingContext; prog: WebGLProgram } | null>(null);

  // 1/4 resolution (180x320) upscaled smoothly -> 4x faster on CPU/SwANGLE with silky volumetric gradients!
  const rw = VIEW_W / 4;
  const rh = VIEW_H / 4;

  useLayoutEffect(() => {
    const nLights = Math.min(4, lights.length);
    const posRad = new Float32Array(16);
    const colInt = new Float32Array(16);
    for (let i = 0; i < nLights; i++) {
      const l = lights[i];
      posRad[i * 4 + 0] = l.x;
      posRad[i * 4 + 1] = l.y;
      posRad[i * 4 + 2] = l.radius;
      posRad[i * 4 + 3] = l.anamorphic ?? 0;
      colInt[i * 4 + 0] = l.color[0];
      colInt[i * 4 + 1] = l.color[1];
      colInt[i * 4 + 2] = l.color[2];
      colInt[i * 4 + 3] = l.intensity;
    }

    const nOcc = Math.min(6, occluders.length);
    const occArr = new Float32Array(18);
    for (let i = 0; i < nOcc; i++) {
      occArr[i * 3 + 0] = occluders[i].x;
      occArr[i * 3 + 1] = occluders[i].y;
      occArr[i * 3 + 2] = occluders[i].r;
    }

    // ---- PASS 1: RADIANCE & VOLUMETRIC GOD RAYS ----
    const rc = radCanvasRef.current;
    if (rc) {
      if (!radState.current) {
        const gl = rc.getContext('webgl2', {
          alpha: true,
          premultipliedAlpha: true,
          preserveDrawingBuffer: true,
        });
        if (gl) radState.current = { gl, prog: buildProgram(gl, FRAG_RADIANCE) };
      }
      if (radState.current) {
        const { gl, prog } = radState.current;
        gl.viewport(0, 0, rw, rh);
        gl.useProgram(prog);
        gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), VIEW_W, VIEW_H);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_frame'), frame);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_volumetric'), volumetric);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_giBounce'), giBounce);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_grain'), grain);
        gl.uniform1i(gl.getUniformLocation(prog, 'u_numLights'), nLights);
        gl.uniform4fv(gl.getUniformLocation(prog, 'u_lightPosRad'), posRad);
        gl.uniform4fv(gl.getUniformLocation(prog, 'u_lightColInt'), colInt);
        gl.uniform1i(gl.getUniformLocation(prog, 'u_numOcc'), nOcc);
        gl.uniform3fv(gl.getUniformLocation(prog, 'u_occ'), occArr);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }

    // ---- PASS 2: RAY-MARCHED SHADOW CASTING ----
    const sc = shdCanvasRef.current;
    if (sc && shadowDepth > 0.01 && nLights > 0) {
      if (!shdState.current) {
        const gl = sc.getContext('webgl2', {
          alpha: true,
          premultipliedAlpha: true,
          preserveDrawingBuffer: true,
        });
        if (gl) shdState.current = { gl, prog: buildProgram(gl, FRAG_SHADOW) };
      }
      if (shdState.current) {
        const { gl, prog } = shdState.current;
        gl.viewport(0, 0, rw, rh);
        gl.useProgram(prog);
        gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), VIEW_W, VIEW_H);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_shadowDepth'), shadowDepth);
        gl.uniform4f(
          gl.getUniformLocation(prog, 'u_keyPosRad'),
          lights[0].x,
          lights[0].y,
          lights[0].radius,
          0
        );
        gl.uniform1i(gl.getUniformLocation(prog, 'u_numOcc'), nOcc);
        gl.uniform3fv(gl.getUniformLocation(prog, 'u_occ'), occArr);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }
  }, [frame, lights, occluders, volumetric, giBounce, grain, shadowDepth, rw, rh]);

  return (
    <>
      {shadowDepth > 0.01 && occluders.length > 0 && (
        <canvas
          ref={shdCanvasRef}
          width={rw}
          height={rh}
          style={{
            position: 'absolute',
            inset: 0,
            width: VIEW_W,
            height: VIEW_H,
            pointerEvents: 'none',
            mixBlendMode: 'multiply',
            opacity: 0.85,
            zIndex: 34,
          }}
        />
      )}
      <canvas
        ref={radCanvasRef}
        width={rw}
        height={rh}
        style={{
          position: 'absolute',
          inset: 0,
          width: VIEW_W,
          height: VIEW_H,
          pointerEvents: 'none',
          mixBlendMode: 'screen',
          opacity,
          zIndex: 35,
        }}
      />
    </>
  );
};
