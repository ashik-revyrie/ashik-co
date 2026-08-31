/**
 * The light field — the page's cinematic base layer, and the heart
 * of the prototype's thesis: YOU CARRY THE FIRE.
 *
 * One opaque fullscreen triangle, one fragment shader, zero
 * libraries. The shader composes:
 *
 *   · the KEY light — on arrival it is a spark sitting inside the
 *     ADC monogram; as the bloom eases in it TRAVELS out of the mark
 *     and expands into its resting place (the match-strike). From
 *     then on it walks a scripted path down the page as you scroll,
 *     its centre always off-frame: warmth visible, source never.
 *   · HEAT — scroll velocity feeds u_heat/u_stretch: the light
 *     brightens and elongates along its direction of travel like a
 *     carried lantern, and sparse EMBERS rise while you move.
 *     At rest everything cools and settles. Presence-driven only.
 *   · the CURSOR light — a ~300px pool that follows the pointer,
 *     brightens near interactive elements, and reveals faint
 *     DRAFTING HAIRLINES around itself — the precisely built room,
 *     visible only where your light touches it.
 *   · a faint warm FILL so shadows never go dead black.
 *
 * Intensity maps to colour through the brand ramp (heat-deep → heat
 * → ember → gold): hotter is brighter is more golden, so light
 * behaves like fire, not paint. A hash dither kills banding.
 *
 * Fallback: if WebGL is unavailable or the context dies, html gets
 * `.lf-dead` and the static CSS gradient underneath shows through.
 */

import { env } from '../utils.js';

// Soft gradients don't need retina density: render at a capped DPR
// and a modest scale, let the browser upscale invisibly.
const DPR_CAP = 1.5;
const RESOLUTION_SCALE = 0.85;

const VERT = `
attribute vec2 a;
void main() {
  gl_Position = vec4(a, 0.0, 1.0);
}
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  u_res;
uniform float u_time;
uniform float u_scroll;
uniform vec2  u_pointer;
uniform float u_energy;
uniform float u_bloom;    // 0 = spark in the mark, 1 = light at rest
uniform float u_glow;
uniform float u_soft;
uniform float u_dark;
uniform float u_drift;
uniform float u_par;
uniform float u_cursor;
uniform float u_heat;     // scroll friction, 0..1
uniform float u_stretch;  // lantern streak along the path, 0..~0.55
uniform float u_grid;     // drafting hairlines layer
uniform float u_embers;   // rising embers layer

const vec3 BASE  = vec3(0.047, 0.039, 0.035);
const vec3 DEEP  = vec3(0.400, 0.078, 0.063);
const vec3 HEAT  = vec3(0.608, 0.137, 0.094);
const vec3 EMBER = vec3(1.000, 0.420, 0.169);
const vec3 GOLD  = vec3(1.000, 0.698, 0.369);

// Where the ADC mark sits (uv, y up) — the strike point of arrival.
const vec2 MARK = vec2(0.055, 0.952);

float pool(vec2 p, vec2 c, float s) {
  vec2 d = p - c;
  return exp(-dot(d, d) / (2.0 * s * s));
}

float hash21(vec2 c) {
  return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453);
}

vec3 ramp(float t) {
  vec3 c = mix(DEEP, HEAT, smoothstep(0.0, 0.4, t));
  c = mix(c, EMBER, smoothstep(0.3, 0.75, t));
  c = mix(c, GOLD, smoothstep(0.7, 1.1, t));
  return c;
}

vec2 keyPos(float s) {
  vec2 p0 = vec2(0.86, 1.24);
  vec2 p1 = vec2(-0.20, 0.60);
  vec2 p2 = vec2(0.82, -0.02);
  vec2 p3 = vec2(0.50, -0.44);
  vec2 p = mix(p0, p1, smoothstep(0.02, 0.38, s));
  p = mix(p, p2, smoothstep(0.34, 0.70, s));
  p = mix(p, p3, smoothstep(0.66, 0.99, s));
  return p;
}

float keySigma(float s) {
  float g = mix(0.52, 0.46, smoothstep(0.02, 0.38, s));
  g = mix(g, 0.55, smoothstep(0.34, 0.70, s));
  g = mix(g, 0.85, smoothstep(0.66, 0.99, s));
  return g;
}

float keyGain(float s) {
  float g = mix(1.00, 0.85, smoothstep(0.02, 0.38, s));
  g = mix(g, 0.92, smoothstep(0.34, 0.70, s));
  g = mix(g, 1.22, smoothstep(0.66, 0.99, s));
  return g;
}

// Sparse embers rising from the lower half — density and brightness
// gated by u_heat, so they exist only while the visitor moves.
float embers(vec2 p, float t) {
  float acc = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float density = 7.0 + 4.0 * fi;
    float rise = 0.055 + 0.05 * fi;
    vec2 q = vec2(p.x, p.y - t * rise);
    q.x += sin((p.y + fi * 1.7) * 6.3 + t * 0.6) * 0.014; // gentle waft
    q *= density;
    vec2 cell = floor(q);
    float rnd = hash21(cell + fi * 19.7);
    vec2 sp = vec2(hash21(cell + 3.1), hash21(cell + 7.7)) * 0.7 + 0.15;
    vec2 f = fract(q) - sp;
    float spark = exp(-dot(f, f) * 420.0);
    float tw = fract(rnd + t * (0.22 + 0.12 * fi));       // lifetime
    spark *= smoothstep(0.0, 0.3, tw) * (1.0 - smoothstep(0.5, 1.0, tw));
    spark *= step(0.86, rnd);                              // ~14% of cells
    acc += spark * (0.6 + 0.4 * fi);
  }
  return acc * smoothstep(1.15, 0.2, p.y);                 // cool near the top
}

// Drafting hairlines — the builder's grid, ~1 device px wide.
float hairlines(vec2 p) {
  vec2 g = fract(p * 9.0);
  vec2 dg = min(g, 1.0 - g);
  float px = 9.0 / u_res.y;                                // 1px in cell units
  return 1.0 - smoothstep(px * 0.5, px * 1.6, min(dg.x, dg.y));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Ambient drift: two slow incommensurate cycles. Felt, not seen.
  vec2 drift = u_drift * 0.018 * vec2(
    sin(u_time * 0.271) + 0.6 * sin(u_time * 0.113 + 2.1),
    cos(u_time * 0.161) + 0.6 * sin(u_time * 0.093 + 0.7)
  );
  float breathe = 1.0 + 0.05 * u_drift * sin(u_time * 0.7);

  // Key light, leaning gently with the pointer.
  vec2 kc = keyPos(u_scroll);
  kc = vec2(kc.x * aspect, kc.y) + drift + u_pointer * 0.05 * u_par;
  float sigma = keySigma(u_scroll) * u_soft;

  // The match-strike: at bloom 0 the light is a tight spark inside
  // the mark; it travels out and expands as the bloom eases to 1.
  vec2 kcb = mix(vec2(MARK.x * aspect, MARK.y), kc, u_bloom);
  float sigmaB = mix(0.045, sigma, u_bloom);

  // Lantern physics: scrolling elongates the light along its path.
  vec2 dk = p - kcb;
  dk.y /= (1.0 + u_stretch);
  float d2 = dot(dk, dk);
  float key = exp(-d2 / (2.0 * sigmaB * sigmaB)) * 0.5;
  key += exp(-d2 / (2.0 * sigmaB * sigmaB * 0.2)) * 0.24;  // hot core
  key *= keyGain(u_scroll) * breathe;
  key *= (1.0 + 0.22 * u_heat) * mix(0.85, 1.0, u_bloom);

  // Warm fill — shadows are never dead black.
  float fill = pool(p, vec2(0.10 * aspect, 0.06) + drift * 0.5, 1.15 * u_soft) * 0.14;

  // Cursor light (~16% of viewport height ≈ a 300px pool),
  // brightening near interactive elements.
  vec2 pc = vec2((u_pointer.x * 0.5 + 0.5) * aspect, u_pointer.y * 0.5 + 0.5);
  float csig = 0.16 * u_soft * (1.0 + 0.5 * u_energy);
  float cursor = u_cursor * pool(p, pc, csig) * (0.05 + 0.10 * u_energy);
  float curProx = pool(p, pc, 0.24);

  float I = key + (fill + cursor) * u_bloom;
  I += embers(p, u_time) * u_embers * u_heat * 0.55;
  I *= u_glow;
  I = 1.0 - exp(-I * 1.6); // filmic shoulder — light saturates, never clips

  vec3 col = BASE * mix(1.30, 0.62, u_dark);
  col += ramp(I) * I;

  // The precisely built room, revealed only where your light touches.
  col += vec3(0.90, 0.86, 0.80) * hairlines(p) * curProx * 0.05 * u_grid * u_bloom;

  // Vignette — a quiet frame, not a spotlight.
  vec2 vq = uv - 0.5;
  col *= 1.0 - 0.30 * smoothstep(0.25, 0.95, dot(vq, vq) * 2.0);

  // Hash dither: kills banding on the long falloffs. Imperceptible.
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + u_time * 3.7) * 43758.5453);
  col += (n - 0.5) * 0.008;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('lightfield shader:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createLightfield(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    depth: false,
    stencil: false,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('lightfield link:', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  // One triangle that covers clip space — cheaper than a quad.
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = {};
  for (const name of [
    'u_res', 'u_time', 'u_scroll', 'u_pointer', 'u_energy', 'u_bloom',
    'u_glow', 'u_soft', 'u_dark', 'u_drift', 'u_par', 'u_cursor',
    'u_heat', 'u_stretch', 'u_grid', 'u_embers',
  ]) {
    U[name] = gl.getUniformLocation(program, name);
  }

  let dead = false;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    dead = true;
    document.documentElement.classList.add('lf-dead');
  });

  const field = {
    get dead() {
      return dead;
    },

    resize() {
      const dpr = env.dpr(DPR_CAP) * RESOLUTION_SCALE;
      const w = Math.max(2, Math.round(window.innerWidth * dpr));
      const h = Math.max(2, Math.round(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    },

    /** One draw. All values pre-smoothed by the caller. */
    render(s) {
      if (dead) return;
      gl.uniform2f(U.u_res, canvas.width, canvas.height);
      gl.uniform1f(U.u_time, s.time);
      gl.uniform1f(U.u_scroll, s.scroll);
      gl.uniform2f(U.u_pointer, s.pointerX, s.pointerY);
      gl.uniform1f(U.u_energy, s.energy);
      gl.uniform1f(U.u_bloom, s.bloom);
      gl.uniform1f(U.u_glow, s.glow);
      gl.uniform1f(U.u_soft, s.soft);
      gl.uniform1f(U.u_dark, s.dark);
      gl.uniform1f(U.u_drift, s.drift);
      gl.uniform1f(U.u_par, s.par);
      gl.uniform1f(U.u_cursor, s.cursor);
      gl.uniform1f(U.u_heat, s.heat);
      gl.uniform1f(U.u_stretch, s.stretch);
      gl.uniform1f(U.u_grid, s.grid);
      gl.uniform1f(U.u_embers, s.embers);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };

  field.resize();
  return field;
}
