import React, { useLayoutEffect, useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { VIEW_W, VIEW_H } from './Camera';
import { RtxLight } from './RtxShader';

export interface WaterZone {
  /** Screen-space center X (0..720) */
  x: number;
  /** Screen-space center Y (0..1280) */
  y: number;
  /** Half-width in screen px */
  rx: number;
  /** Half-height in screen px */
  ry: number;
  /** 0 = ellipse (fountain/puddle), 1 = rounded rect (water tank/pool) */
  shape?: 'ellipse' | 'rect';
  /** Caustic network brightness (0..1.5) */
  caustics?: number;
  /** Specular light reflection shimmer strength (0..1.5) */
  reflectivity?: number;
}

export interface WaterRipple {
  /** Screen-space ripple origin X */
  x: number;
  /** Screen-space ripple origin Y */
  y: number;
  /** Phase offset / impact frame */
  phase: number;
}

export interface WaterOccludeRect {
  /** Screen-space center X */
  x: number;
  /** Screen-space center Y */
  y: number;
  /** Half-width in screen px */
  hw: number;
  /** Half-height in screen px */
  hh: number;
}

interface WaterShaderProps {
  zones: WaterZone[];
  lights: RtxLight[];
  ripples?: WaterRipple[];
  /** Optional screen-space foreground rects (e.g. signs, briefcases) that sit in front of the water */
  occludeRects?: WaterOccludeRect[];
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
 * WebGL2 GLSL ES 3.00 Crystalline Water Refraction & Optical Dispersion Shader!
 * Designed to look clean, simple, translucent & luminous (Studio Ghibli / Pixar crystal water):
 * - Snell's Law refracted underwater light shafts bending smoothly from live lights into the volume
 * - Subtle rainbow-kissed chromatic caustic ribbons concentrated gently near the water floor
 * - Clean Fresnel surface glint along the top water meniscus & delicate expanding ripple rings
 * - Foreground prop occlusion masking (`u_occRects`)
 */
const FRAG_WATER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_res;
uniform float u_frame;
uniform int u_numZones;
uniform vec4 u_zoneGeom[3];     // x, y, rx, ry
uniform vec4 u_zoneParams[3];   // shape(0=ell,1=rect), caustics, reflectivity, 0

uniform int u_numLights;
uniform vec4 u_lightPosRad[4];  // x, y, radius, anamorphic
uniform vec4 u_lightColInt[4];  // r, g, b, intensity

uniform int u_numRipples;
uniform vec3 u_ripples[4];      // x, y, phase

uniform int u_numOccRects;
uniform vec4 u_occRects[4];     // cx, cy, hw, hh

// Smooth silky caustic ribbon wave (clean & organic, zero harsh spiderweb noise!)
float silkyCaustic(vec2 uv, float t) {
  float a = sin(uv.x * 5.2 + t * 1.1 + sin(uv.y * 3.8 - t * 0.9) * 1.3);
  float b = cos(uv.x * 3.7 - t * 0.85 + cos(uv.y * 4.4 + t * 0.7) * 1.2);
  float v = 1.0 - abs(a + b) * 0.5;
  return pow(clamp(v, 0.0, 1.0), 5.0);
}

void main() {
  vec2 p = v_uv * u_res;

  // Mask out any foreground props/signs sitting in front of the water!
  for (int o = 0; o < 4; o++) {
    if (o >= u_numOccRects) break;
    vec4 rc = u_occRects[o];
    if (abs(p.x - rc.x) < rc.z && abs(p.y - rc.y) < rc.w) {
      outColor = vec4(0.0);
      return;
    }
  }

  float t = u_frame * 0.055;
  vec3 col = vec3(0.0);
  float maskAccum = 0.0;

  for (int z = 0; z < 3; z++) {
    if (z >= u_numZones) break;
    vec4 g = u_zoneGeom[z];
    vec4 pr = u_zoneParams[z];
    vec2 rel = (p - g.xy) / max(g.zw, vec2(1.0));

    float isRect = pr.x;
    float sdf = isRect < 0.5
      ? length(rel) - 1.0
      : max(abs(rel.x), abs(rel.y)) - 1.0;

    float zoneMask = smoothstep(0.04, -0.05, sdf);
    if (zoneMask <= 0.001) continue;
    maskAccum = max(maskAccum, zoneMask);

    // Depth factor inside water volume: 0 at top surface -> 1 at bottom floor
    float depth01 = clamp(rel.y * 0.5 + 0.5, 0.0, 1.0);
    // For ellipse (top-down fountain), surface is everywhere; for rect (side-view tank), surface is at top!
    float topBand = isRect > 0.5 ? exp(-depth01 * 5.5) : 0.75;
    float floorBand = isRect > 0.5 ? smoothstep(0.45, 0.98, depth01) : 0.55;

    // Subtle concentric expanding ripple rings where droplets strike
    float rippleRings = 0.0;
    for (int r = 0; r < 4; r++) {
      if (r >= u_numRipples) break;
      vec2 rp = u_ripples[r].xy;
      float rAge = mod(u_frame + u_ripples[r].z, 42.0);
      vec2 dv = (p - rp) / vec2(1.0, 0.34);
      float dist = length(dv);
      float front = rAge * 2.9;
      float env = exp(-pow((dist - front) * 0.075, 2.0)) * exp(-rAge * 0.065);
      rippleRings += max(0.0, sin((dist - front) * 0.36)) * env * 0.42;
    }

    vec3 zCol = vec3(0.0);

    // 1. SNELL'S LAW REFRACTED UNDERWATER LIGHT SHAFTS + CHROMATIC DISPERSION!
    for (int i = 0; i < 4; i++) {
      if (i >= u_numLights) break;
      vec2 lpos = u_lightPosRad[i].xy;
      float lrad = max(u_lightPosRad[i].z, 120.0);
      vec3 lcol = u_lightColInt[i].rgb;
      float lint = u_lightColInt[i].w;

      // Incoming angle from light to water top -> Snell bend (n = 1.333)
      float dxTop = (g.x - lpos.x);
      float dyTop = max(90.0, (g.y - g.w) - lpos.y);
      float sinIn = clamp(dxTop / length(vec2(dxTop, dyTop)), -0.85, 0.85);
      float sinRef = sinIn / 1.333;
      float tanRef = sinRef / sqrt(max(0.12, 1.0 - sinRef * sinRef));

      // Trace pixel back along refracted ray to water top surface!
      float depthPx = depth01 * (g.w * 2.0);
      float entryX = p.x - tanRef * depthPx;
      float horizAtten = exp(-pow((entryX - lpos.x) / (g.z * 0.82 + 95.0), 2.0));
      float distAtten = exp(-abs(p.y - lpos.y) / (lrad * 1.45));

      // Silky volumetric underwater rays swaying gently with wave refraction
      float beamWave = 0.5 + 0.5 * sin(entryX * 0.048 + sin(t * 0.8 + entryX * 0.015) * 2.0);
      float shafts = pow(beamWave, 2.6) * (1.0 - depth01 * 0.52) * horizAtten * distAtten;

      // Subtle optical prism dispersion (R/G/B slightly offset along refracted caustic!)
      vec2 cUv = vec2(entryX / max(g.z, 60.0), depth01) * vec2(2.2, 1.6);
      float cR = silkyCaustic(cUv + vec2(0.018, 0.0), t);
      float cG = silkyCaustic(cUv, t);
      float cB = silkyCaustic(cUv - vec2(0.018, 0.0), t);
      vec3 dispCaustic = vec3(cR, cG, cB) * floorBand * horizAtten * pr.y * 0.52;

      // Clean luminous Fresnel glint kissing the top water surface right under the light
      float surfGlint = topBand * horizAtten * distAtten * (0.28 + 0.35 * pow(max(0.0, sin(rel.x * 14.0 + t * 2.2)), 4.0));

      zCol += lcol * lint * (shafts * 0.34 + surfGlint * 0.42) * pr.z + mix(lcol, vec3(0.7, 0.96, 1.0), 0.45) * lint * dispCaustic;
    }

    // Crisp delicate ripple rings + whisper-soft aqua glass edge glow
    zCol += vec3(0.86, 0.98, 1.0) * rippleRings;
    zCol += vec3(0.55, 0.92, 1.0) * smoothstep(-0.14, -0.01, sdf) * 0.14;

    col += zCol * zoneMask;
  }

  col = 1.0 - exp(-col * 1.05);
  outColor = vec4(col, maskAccum);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('WaterShader compile error:', gl.getShaderInfoLog(s));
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
    console.error('WaterShader link error:', gl.getProgramInfoLog(p));
    return null;
  }
  return p;
}

/**
 * WebGL2 Real-Time Interactive Water Caustics & Specular Light-Reflection Overlay!
 * Blend mode `screen` overlays animated Voronoi caustics, concentric droplet ripples,
 * and live lantern/sun/moon reflections directly onto fountains, puddles, or liquid tanks!
 */
export const WaterShaderLayer: React.FC<WaterShaderProps> = ({
  zones,
  lights,
  ripples = [],
  occludeRects = [],
  opacity = 0.92,
}) => {
  const frame = useCurrentFrame();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glRef = useRef<{ gl: WebGL2RenderingContext; prog: WebGLProgram } | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || zones.length === 0) return;

    if (!glRef.current) {
      const gl = canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
        antialias: false,
      });
      if (!gl) return;
      const prog = createProgram(gl, VERT_SRC, FRAG_WATER);
      if (!prog) return;
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      glRef.current = { gl, prog };
    }

    const { gl, prog } = glRef.current;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);

    gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), VIEW_W, VIEW_H);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_frame'), frame);

    const nz = Math.min(3, zones.length);
    const zGeom = new Float32Array(12);
    const zPar = new Float32Array(12);
    for (let i = 0; i < nz; i++) {
      zGeom[i * 4 + 0] = zones[i].x;
      zGeom[i * 4 + 1] = zones[i].y;
      zGeom[i * 4 + 2] = zones[i].rx;
      zGeom[i * 4 + 3] = zones[i].ry;
      zPar[i * 4 + 0] = zones[i].shape === 'rect' ? 1.0 : 0.0;
      zPar[i * 4 + 1] = zones[i].caustics ?? 1.0;
      zPar[i * 4 + 2] = zones[i].reflectivity ?? 1.0;
    }
    gl.uniform1i(gl.getUniformLocation(prog, 'u_numZones'), nz);
    gl.uniform4fv(gl.getUniformLocation(prog, 'u_zoneGeom'), zGeom);
    gl.uniform4fv(gl.getUniformLocation(prog, 'u_zoneParams'), zPar);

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
    gl.uniform1i(gl.getUniformLocation(prog, 'u_numLights'), nl);
    gl.uniform4fv(gl.getUniformLocation(prog, 'u_lightPosRad'), lPos);
    gl.uniform4fv(gl.getUniformLocation(prog, 'u_lightColInt'), lCol);

    const nr = Math.min(4, ripples.length);
    const rArr = new Float32Array(12);
    for (let i = 0; i < nr; i++) {
      rArr[i * 3 + 0] = ripples[i].x;
      rArr[i * 3 + 1] = ripples[i].y;
      rArr[i * 3 + 2] = ripples[i].phase;
    }
    gl.uniform1i(gl.getUniformLocation(prog, 'u_numRipples'), nr);
    gl.uniform3fv(gl.getUniformLocation(prog, 'u_ripples'), rArr);

    const no = Math.min(4, occludeRects.length);
    const oArr = new Float32Array(16);
    for (let i = 0; i < no; i++) {
      oArr[i * 4 + 0] = occludeRects[i].x;
      oArr[i * 4 + 1] = occludeRects[i].y;
      oArr[i * 4 + 2] = occludeRects[i].hw;
      oArr[i * 4 + 3] = occludeRects[i].hh;
    }
    gl.uniform1i(gl.getUniformLocation(prog, 'u_numOccRects'), no);
    gl.uniform4fv(gl.getUniformLocation(prog, 'u_occRects'), oArr);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.finish();
  }, [frame, zones, lights, ripples, occludeRects]);

  if (zones.length === 0) return null;

  return (
    <canvas
      ref={canvasRef}
      width={Math.round(VIEW_W / 3)}
      height={Math.round(VIEW_H / 3)}
      style={{
        position: 'absolute',
        inset: 0,
        width: VIEW_W,
        height: VIEW_H,
        mixBlendMode: 'screen',
        opacity,
        pointerEvents: 'none',
        zIndex: 29,
      }}
    />
  );
};
