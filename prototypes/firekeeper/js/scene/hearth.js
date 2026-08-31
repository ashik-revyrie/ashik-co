/**
 * The hearth — everything the unseen fire touches.
 *
 * The fire itself is never rendered. It sits below the frame, at
 * your feet. What this single fullscreen pass draws is its EFFECT:
 *
 *   · the HEARTH GLOW breathing up from the bottom edge — flaring
 *     when you stir it by turning, settling when you rest
 *   · the FACING BEAM — a soft column of light on whatever you
 *     face; it leans opposite your turn and rights itself, like a
 *     flame carried while walking
 *   · EMBERS — stirred up only by rotation, drifting against your
 *     turn direction (you move the air), cooling as they climb
 *   · the COMPASS ROSE — hairline rings and degree ticks etched in
 *     the floor around you, world-fixed, so they wheel past as you
 *     turn; a fixed lubber line marks your heading. Precision,
 *     revealed by warmth.
 *
 * One opaque triangle, one draw call, warm ramp only.
 * Fallback: no WebGL → html.hearth-dead → static CSS gradients.
 */

import { env } from '../utils.js';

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
uniform float u_yaw;     // camera heading, radians
uniform float u_vel;     // |turn speed|, 0..1 (the stir)
uniform float u_lean;    // signed turn speed for light lag, -1..1
uniform float u_boot;    // entrance: 0 dark → 1 lit (also draws the rose)
uniform float u_flare;   // invitation hover / arrival strike
uniform float u_kindled; // 1 after a full circle: the room remembers
uniform float u_rose;    // rose visibility

const vec3 BASE  = vec3(0.047, 0.039, 0.035);
const vec3 DEEP  = vec3(0.400, 0.078, 0.063);
const vec3 HEAT  = vec3(0.608, 0.137, 0.094);
const vec3 EMBER = vec3(1.000, 0.420, 0.169);
const vec3 GOLD  = vec3(1.000, 0.698, 0.369);
const float TAU = 6.28318530718;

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

/* Embers rise only when stirred; they drift against the turn. */
float embers(vec2 p, float t, float lean) {
  float acc = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float density = 8.0 + 4.0 * fi;
    float rise = 0.07 + 0.05 * fi;
    vec2 q = vec2(p.x + lean * (p.y + 0.2) * 0.35, p.y - t * rise);
    q.x += sin((p.y + fi * 1.7) * 6.3 + t * 0.6) * 0.012;
    q *= density;
    vec2 cell = floor(q);
    float rnd = hash21(cell + fi * 19.7);
    vec2 sp = vec2(hash21(cell + 3.1), hash21(cell + 7.7)) * 0.7 + 0.15;
    vec2 f = fract(q) - sp;
    float spark = exp(-dot(f, f) * 460.0);
    float tw = fract(rnd + t * (0.24 + 0.12 * fi));
    spark *= smoothstep(0.0, 0.3, tw) * (1.0 - smoothstep(0.5, 1.0, tw));
    spark *= step(0.85, rnd);
    acc += spark * (0.6 + 0.4 * fi);
  }
  // Born low, cooling as they climb.
  return acc * smoothstep(0.95, 0.05, p.y);
}

/* Hairline at arc-distance d for a ~1.4 device-px stroke. */
float hairline(float d, float pxw) {
  return 1.0 - smoothstep(pxw * 0.5, pxw * 1.6, d);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float cx = 0.5 * aspect;

  float breathe = 1.0 + 0.045 * sin(u_time * 0.55) + 0.02 * sin(u_time * 0.23 + 1.7);
  float stir = u_vel;

  /* ---- hearth glow: the fire below the frame ---- */
  float hearth = pool(p, vec2(cx, -0.26), 0.48) * 0.78;
  hearth += pool(p, vec2(cx, -0.1), 0.2) * 0.34;              // hot lip at the edge
  hearth *= breathe * (1.0 + 0.3 * stir + 0.55 * u_flare);
  hearth *= mix(0.9, 1.0, u_kindled);

  /* ---- facing beam: light on what you face, lagging the turn ---- */
  float bx = uv.x - 0.5 + u_lean * 0.085;
  float by = uv.y - 0.52;
  float beam = exp(-(bx * bx) / (2.0 * 0.055)) * exp(-(by * by) / (2.0 * 0.16));
  beam *= 0.24 * (1.0 + 0.18 * stir) * mix(1.0, 1.12, u_kindled);

  /* ---- assemble intensity through the fire ramp ---- */
  float I = (hearth + beam) * u_boot;
  I += embers(p, u_time, u_lean) * stir * u_boot * 0.6;
  I = 1.0 - exp(-I * 1.5);

  vec3 col = BASE * mix(1.06, 0.94, uv.y);                    // floor slightly lifted
  col += ramp(I) * I;

  /* ---- compass rose: world-fixed precision at your feet ---- */
  vec2 rc = vec2(cx, -0.42);
  vec2 rp = p - rc;
  float r = length(rp);
  float theta = atan(rp.x, rp.y);                             // 0 = straight up
  float world = theta + u_yaw;                                // rotates as you turn
  float pxw = 1.5 / u_res.y;

  float rose = 0.0;
  rose += hairline(abs(r - 0.50), pxw) * 0.65;
  rose += hairline(abs(r - 0.72), pxw);
  rose += hairline(abs(r - 0.94), pxw) * u_kindled;           // etched on full circle

  // Degree ticks: minor every 10°, station marks every 60°.
  float band10 = step(0.685, r) * (1.0 - step(0.72, r));
  float band60 = step(0.645, r) * (1.0 - step(0.72, r));
  float a10 = abs(fract(world / TAU * 36.0) - 0.5) / 36.0 * TAU * r;
  float a60 = abs(fract(world / TAU * 6.0 + 0.5) - 0.5) / 6.0 * TAU * r;
  rose += hairline(a10, pxw) * band10 * 0.7;
  rose += hairline(a60, pxw * 1.4) * band60 * 1.4;

  // Lubber line: screen-fixed heading mark at the rose's top.
  float lub = hairline(abs(fract(theta / TAU) - 0.0) * TAU * r, pxw * 1.6)
            + hairline(abs(fract(theta / TAU) - 1.0) * TAU * r, pxw * 1.6);
  rose += lub * step(0.72, r) * (1.0 - step(0.78, r)) * 1.6;

  // The boot sweep draws the rose around you, once.
  float reveal = smoothstep(0.0, 1.0, u_boot * 1.15 - fract(world / TAU + 0.25) * 0.15);
  float roseLight = (pool(p, vec2(cx, -0.1), 0.75) * 0.8 + 0.2) * u_rose;
  col += vec3(0.92, 0.87, 0.80) * rose * reveal * roseLight * 0.085
       * smoothstep(1.05, 0.4, r);

  /* ---- vignette + dither ---- */
  vec2 vq = uv - vec2(0.5, 0.46);
  col *= 1.0 - 0.32 * smoothstep(0.22, 0.95, dot(vq, vq) * 2.1);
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
    console.warn('hearth shader:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createHearth(canvas) {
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
    console.warn('hearth link:', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = {};
  for (const name of [
    'u_res', 'u_time', 'u_yaw', 'u_vel', 'u_lean',
    'u_boot', 'u_flare', 'u_kindled', 'u_rose',
  ]) {
    U[name] = gl.getUniformLocation(program, name);
  }

  let dead = false;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    dead = true;
    document.documentElement.classList.add('hearth-dead');
  });

  const hearth = {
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

    render(s) {
      if (dead) return;
      gl.uniform2f(U.u_res, canvas.width, canvas.height);
      gl.uniform1f(U.u_time, s.time);
      gl.uniform1f(U.u_yaw, s.yaw);
      gl.uniform1f(U.u_vel, s.vel);
      gl.uniform1f(U.u_lean, s.lean);
      gl.uniform1f(U.u_boot, s.boot);
      gl.uniform1f(U.u_flare, s.flare);
      gl.uniform1f(U.u_kindled, s.kindled);
      gl.uniform1f(U.u_rose, s.rose);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };

  hearth.resize();
  return hearth;
}
