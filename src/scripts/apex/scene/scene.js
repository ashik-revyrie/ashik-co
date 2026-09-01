/**
 * The renderer, v2 — night cinematography, not neon arcade.
 *
 * Four passes, in order:
 *   1. SKY      fullscreen gradient — the night is never a void
 *   2. OPAQUE   real surfaces with a depth buffer: the asphalt ribbon,
 *               tunnel walls, the car's dark body panels. They occlude.
 *               Lit by vertex-baked ambient + the car's own headlights
 *               (a pool on the road that travels with it) + fog to sky.
 *   3. ADDITIVE light: beams (headlight cones, city haze), fat lines
 *               (edges, fixtures, signatures), points (stars, city,
 *               embers). Depth-tested against the surfaces, no write.
 *
 * Line segment kinds:
 *   0 static   1 fixture pulse   3 tail-light trail (stretches)
 *   4 scissor door   5 retroreflective
 *   6 spark (car-space, emitted from the rear contact patch)
 *   (2 was the camera-space speed streak, retired with VIS-15 — the
 *    throttle is carried by the sparks now.)
 *   (5 = lane markers/posts that flare as the headlights reach them —
 *    the single most "real night road" cue there is.)
 *
 * The reading guard (VIS-01): text is the foreground, the drive is
 * ambient — so the two additive passes that produce thin, bright,
 * high-contrast strokes (fat lines, points) are attenuated inside the
 * measured reading column. It is a per-fragment screen-space mask with
 * a wide, smootherstep falloff along the same axis as ApexScene's CSS
 * scrim, so there is no edge to see: road paint entering the column
 * simply falls off the way light does. The opaque passes (asphalt,
 * body panels, sky) are untouched — the road still visibly runs
 * through the copy, it just stops drawing lines across it.
 */

import { getContext, createProgram, createMesh, uniforms } from '../engine/gl.js';
import { multiply } from '../engine/mat.js';
import { DOOR_HINGE } from './car.js';

/* ============================== SKY ============================== */

const SKY_VS = `
precision highp float;
attribute vec2 aClip;
varying vec2 vClip;
void main() {
  vClip = aClip;
  gl_Position = vec4(aClip, 0.9999, 1.0);
}
`;

const SKY_FS = `
precision mediump float;
varying vec2 vClip;
uniform vec3 uCamFwd;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec2 uTanHalf; // tan(fov/2) * (aspect, 1)
uniform vec3 uCityDir;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uCityTint;
uniform vec3 uHaze;      // = fog color; the band where land meets air
uniform vec3 uSunColor;
uniform float uCloud;    // 0 = clear (night), 1 = full day cloud deck
uniform float uDay;      // 1 only in daylight — night path is untouched
uniform float uTime;

float sHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float sNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = sHash(i);
  float b = sHash(i + vec2(1.0, 0.0));
  float c = sHash(i + vec2(0.0, 1.0));
  float d = sHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float sFbm(vec2 p) {
  float v = 0.0;
  v += 0.5 * sNoise(p);
  v += 0.25 * sNoise(p * 2.03);
  v += 0.125 * sNoise(p * 4.01);
  return v / 0.875;
}

void main() {
  vec3 dir = normalize(uCamFwd + uCamRight * vClip.x * uTanHalf.x + uCamUp * vClip.y * uTanHalf.y);
  float h = clamp(dir.y, -1.0, 1.0);

  float band = exp(-abs(h) * 5.5);
  vec3 sky = mix(uZenith, uHorizon, band);

  // Low toward the drive's far end, the sky stains toward that light —
  // an ember city at night, a sun-haze horizon by day.
  float city = pow(max(dot(normalize(vec3(dir.x, 0.0, dir.z)), uCityDir), 0.0), 6.0);
  sky += uCityTint * city * exp(-max(h, 0.0) * 7.0);

  if (uDay > 0.5) {
    // The sun sits just above the far end of the drive: the road leads
    // toward the light, which is the whole point of the composition.
    vec3 sunDir = normalize(uCityDir + vec3(0.0, 0.17, 0.0));
    float sd = max(dot(dir, sunDir), 0.0);
    sky += uSunColor * pow(sd, 9.0) * 0.30;   // broad bloom
    sky += uSunColor * pow(sd, 250.0) * 0.9;  // the disc itself

    // A cloud deck, projected onto the dome. Clamping the divisor keeps
    // the projection (and mediump) sane as it stretches to the horizon.
    float hc = max(h, 0.06);
    vec2 cp = (dir.xz / hc) * 0.26 + vec2(uTime * 0.0045, uTime * 0.0018);
    float n = sFbm(cp);
    // Fade in just off the horizon (the chase camera sits low, so most
    // visible sky lives there) and thin out at the zenith so the sky
    // keeps some open blue.
    float cover = smoothstep(0.40, 0.72, n)
                * smoothstep(0.012, 0.17, h)
                * (1.0 - smoothstep(0.70, 1.0, h) * 0.4);
    // A touch of shading on the underside so the deck has form.
    vec3 cloudCol = mix(vec3(1.0), uHaze, 0.28) * (0.90 + 0.12 * n);
    sky = mix(sky, cloudCol, cover * 0.9 * uCloud);

    // The haze band: the last few degrees above the horizon settle into
    // the exact fog color the ground fades to, so land and air meet
    // with no seam at any camera angle.
    sky = mix(sky, uHaze, (1.0 - smoothstep(0.0, 0.10, abs(h))) * 0.7);
  }

  gl_FragColor = vec4(sky, 1.0);
}
`;

/* ============================ SURFACES ============================ */

const SURF_VS = `
precision highp float;
attribute vec3 aPos;
attribute vec3 aColor;
attribute float aLight;
attribute float aSurf; // road: lateral position, -1 (left) → +1 (right)

uniform mat4 uMVP;

varying vec3 vWorld;
varying vec3 vColor;
varying float vLight;
varying float vDist;
varying float vSurf;

void main() {
  vec4 clip = uMVP * vec4(aPos, 1.0);
  gl_Position = clip;
  vWorld = aPos;
  vColor = aColor;
  vLight = aLight;
  vSurf = aSurf;
  vDist = clip.w;
}
`;

const SURF_FS = `
precision highp float;
varying vec3 vWorld;
varying vec3 vColor;
varying float vLight;
varying float vDist;
varying float vSurf;

uniform vec3 uCarPos;
uniform vec3 uCarFwd;
uniform float uSelf;    // 1 = the car's own panels (skip its light)
uniform float uSpeckle; // 1 = asphalt (retroreflective aggregate glint)
uniform float uFade;    // arrival fade for the car body
uniform float uFog;
uniform float uHeat;
uniform float uNight;   // 1 = the car's own light matters; ~0 = broad daylight
uniform float uDay;     // 1 only in daylight — night path is untouched
uniform vec3 uHorizonColor;
uniform vec3 uTireTrack;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  // Baked ambient: the sky gives every surface a whisper of shape.
  vec3 col = vColor * (0.55 + vLight * 0.45);

  // ---- Daylight asphalt: a road with a surface, not a flat plank.
  // Everything here is gated to daylight AND to the asphalt ribbon, so
  // the night render is bit-identical to what it always was.
  if (uDay > 0.5 && uSpeckle > 0.5) {
    float t = clamp(vSurf, -1.0, 1.0);
    float at = abs(t);

    // Coarse aggregate + fine grain, so tarmac reads as material.
    float grain = vnoise(vWorld.xz * 1.9) * 0.6 + vnoise(vWorld.xz * 7.5) * 0.4;
    col *= 0.93 + grain * 0.14;

    // Crown: the road is cambered, so its middle catches more sky.
    col *= 1.0 + (1.0 - at * at) * 0.05;

    // Two polished wheel tracks — the single cue that says "driven".
    float tr = exp(-pow((at - 0.44) / 0.15, 2.0));
    col = mix(col, uTireTrack, tr * 0.30);

    // Grime and wear gathering along the edges.
    col *= 1.0 - smoothstep(0.68, 1.0, at) * 0.14;

    // A wide sheen down the road as it recedes into the sun — the sky
    // glancing off tarmac, which is what sells a lit road surface.
    col += vec3(0.06, 0.055, 0.05) * smoothstep(35.0, 150.0, vDist) * (1.0 - at * 0.5);
  }

  if (uSelf < 0.5) {
    vec3 rel = vWorld - uCarPos;
    float along = dot(rel, uCarFwd);
    vec3 lateralV = rel - uCarFwd * along;
    float lateral = length(lateralV);

    // Headlight pool — a long warm wash ahead of the car, wider with
    // distance, hotter with speed. This is what ties car to road.
    float reach = 46.0 + uHeat * 18.0;
    float ahead = smoothstep(1.5, 7.0, along) * smoothstep(reach, reach * 0.35, along);
    float spread = 2.6 + along * 0.30;
    float pool = ahead * smoothstep(spread, spread * 0.25, lateral);
    col += vec3(1.0, 0.86, 0.62) * pool * (0.085 + uHeat * 0.045) * uNight;

    // Tail glow — a short red breath behind.
    float behind = smoothstep(-13.0, -4.5, along) * smoothstep(-0.4, -2.2, along);
    float tail = behind * smoothstep(3.4, 0.9, lateral);
    col += vec3(1.0, 0.16, 0.06) * tail * 0.028 * uNight;

    // Underglow — the ember pool the car actually casts.
    float under = smoothstep(4.2, 1.2, length(rel));
    col += vec3(1.0, 0.32, 0.12) * under * 0.030 * uNight;

    // Retroreflective aggregate: tiny glints in the asphalt, only
    // where the headlights reach, sparkling faintly with travel.
    if (uSpeckle > 0.5) {
      float g = hash(floor(vWorld.xz * 6.0));
      col += vec3(1.0, 0.9, 0.7) * step(0.9962, g) * pool * 2.2 * uNight;
    }
  }

  col *= uFade;

  // Surfaces fog toward the horizon, not to black — air, not void.
  float f = 1.0 - exp(-vDist * uFog);
  col = mix(col, uHorizonColor, f * 0.85);

  gl_FragColor = vec4(col, 1.0);
}
`;

/* ============================= BEAMS ============================= */

const BEAM_VS = `
precision highp float;
attribute vec3 aPos;
attribute vec3 aColor;
attribute float aAlpha;

uniform mat4 uMVP;

varying vec3 vColor;
varying float vAlpha;
varying float vDist;

void main() {
  vec4 clip = uMVP * vec4(aPos, 1.0);
  gl_Position = clip;
  vColor = aColor;
  vAlpha = aAlpha;
  vDist = clip.w;
}
`;

const BEAM_FS = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
varying float vDist;
uniform float uFog;
uniform float uBright;

void main() {
  // Premultiplied: night blends this additive (alpha ignored), day
  // blends it as a real soft-edged wash — same output, either mode.
  // The near fade (VIS-02): a headlight cone is long, and at the summit
  // the camera stands in front of the car and inside the beam. Without
  // this, the cone's clipped edges rake across the whole frame as hard
  // straight lines. Fading it out as it reaches the lens keeps the
  // throw legible from behind and silent from in front.
  float near = smoothstep(1.0, 7.0, vDist);
  float a = clamp(vAlpha * exp(-vDist * uFog) * uBright * near, 0.0, 1.0);
  gl_FragColor = vec4(vColor * a, a);
}
`;

/* ============================= LINES ============================= */

const LINE_VS = `
precision highp float;
attribute vec3 aA;
attribute vec3 aB;
attribute float aSide;
attribute float aEnd;
attribute vec3 aColor;
attribute float aWidth;
attribute float aGlow;
attribute float aKind;
attribute float aOrder;

uniform mat4 uMVP;
uniform vec2 uViewport;
uniform float uPxRatio;
uniform float uTime;
uniform float uSpeed;
uniform float uDraw;
uniform float uDoor;
uniform float uFog;
uniform vec2 uHinge;
uniform vec3 uCarPos; // world space, for retroreflectives
uniform float uNight; // 1 = paint flares only in headlights; 0 = daylight,
                      // where road paint is simply visible

varying float vSide;
varying float vMul;
varying vec3 vColor;
varying float vTaper;

float sparkHash(float n) {
  return fract(sin(n * 127.1) * 43758.5453);
}

void main() {
  vec3 A = aA;
  vec3 B = aB;
  float mul = 1.0;
  float taper = 0.0;      // 1 = ramp brightness and width head → tail
  float widthScale = 1.0;

  // -- kind 4: scissor door (car space; hinge at the door's front top).
  if (aKind == 4.0) {
    float ang = -uDoor;
    float c = cos(ang);
    float s = sin(ang);
    vec2 qa = A.xy - uHinge;
    vec2 qb = B.xy - uHinge;
    A.xy = vec2(qa.x * c - qa.y * s, qa.x * s + qa.y * c) + uHinge;
    B.xy = vec2(qb.x * c - qb.y * s, qb.x * s + qb.y * c) + uHinge;
  }

  // -- kind 3: tail-light trails stretch behind the car with speed.
  if (aKind == 3.0) {
    float tail = -2.35;
    float f = 0.12 + uSpeed * 2.4;
    A.x = tail + (A.x - tail) * f;
    B.x = tail + (B.x - tail) * f;
    mul *= clamp(0.22 + uSpeed * 1.5, 0.0, 1.0);
  }

  // -- kind 1: fixture pulse — light runs through the tunnel strips.
  if (aKind == 1.0) {
    mul *= max(0.66 + 0.4 * sin(uTime * 2.2 - aOrder * 0.24), 0.14);
  }

  // -- kind 5: retroreflective — flares as the headlights reach it.
  //    (Under daylight the flare physics stop mattering: paint is just
  //    paint, so the multiplier pins toward a steady 0.8.)
  if (aKind == 5.0) {
    float d = distance(mix(A, B, 0.5), uCarPos);
    mul *= mix(0.8, 0.10 + smoothstep(58.0, 10.0, d) * 1.15, uNight);
  }

  // -- kind 6: sparks. Car space, so they ride with the car by
  //    construction; aA is the emitter (the rear contact patch), aB the
  //    launch velocity, aOrder the per-spark seed. Every spark gets its
  //    own rate, lifetime, length, width and brightness off that seed,
  //    and each one is a ballistic arc that fades in, stretches, and
  //    burns out — never a uniform stroke.
  if (aKind == 6.0) {
    float seed = aOrder;
    float h1 = sparkHash(seed + 1.7);
    float h2 = sparkHash(seed + 5.3);
    float h3 = sparkHash(seed + 9.1);

    // Lifetime varies per spark; speed shortens it (they're spent faster).
    float rate = (0.55 + h1 * 0.75) * (0.45 + uSpeed * 2.6);
    float f = fract(seed * 7.31 + uTime * rate);

    vec3 grav = vec3(0.0, -0.85, 0.0);
    vec3 vel = B; // launch velocity, car space
    vec3 head = A + vel * f + grav * f * f;
    vec3 dir = normalize(vel + 2.0 * grav * f);

    // Length: a function of the spark's own energy and the car's speed,
    // never a constant. Slower sparks are stubbier.
    float len = (0.16 + h2 * 0.3) * (0.4 + uSpeed * 1.9);
    A = head;
    B = head - dir * len;

    // Fade in fast, burn out long — plus per-spark brightness variance.
    float life = smoothstep(0.0, 0.07, f) * (1.0 - smoothstep(0.4, 1.0, f));
    mul *= life * (0.5 + h3 * 0.6) * clamp(uSpeed * 2.4 - 0.02, 0.0, 1.0);
    // Sparks stack extra attenuation (life curve, per-spark variance) on
    // top of what a static line already loses — night hides that under
    // true additive blending (any nonzero alpha still adds visible
    // light), but day's real alpha-blended stroke needs far more of it
    // to read against a bright road/sky at all. uLineBoost (tuned for
    // steady lines like fixtures and road paint) isn't enough on its
    // own for something this transient.
    mul *= mix(2.6, 1.0, step(0.5, uNight));

    taper = 1.0;                      // a spark is bright and fat at the
    widthScale = 0.62 + h2 * 0.75;    // head, thin and dim at the tail
  }

  // -- draw-on: the car assembles from light (world passes uDraw=2).
  //    Sparks aren't structure, so they don't draw on — they just wait
  //    for the car to finish arriving.
  if (uDraw < 1.5) {
    mul *= aKind == 6.0 ? smoothstep(0.88, 1.0, uDraw) : smoothstep(aOrder - 0.06, aOrder, uDraw);
  }

  vec4 ca = uMVP * vec4(A, 1.0);
  vec4 cb = uMVP * vec4(B, 1.0);

  if (ca.w < 0.05 || cb.w < 0.05) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    vMul = 0.0;
    vSide = 0.0;
    vTaper = 0.0;
    vColor = vec3(0.0);
    return;
  }

  vec2 sa = ca.xy / ca.w * uViewport * 0.5;
  vec2 sb = cb.xy / cb.w * uViewport * 0.5;
  vec2 dir = sb - sa;
  float l = max(length(dir), 0.0001);
  dir /= l;
  vec2 nrm = vec2(-dir.y, dir.x);

  // Sparks narrow toward the tail; everything else keeps a constant width.
  float w = aWidth * uPxRatio * widthScale * mix(1.0, mix(1.0, 0.22, aEnd), taper);
  vec4 base = mix(ca, cb, aEnd);
  vec2 px = mix(sa, sb, aEnd) + nrm * w * aSide + dir * w * (aEnd * 2.0 - 1.0) * 0.5;

  gl_Position = vec4(px / (uViewport * 0.5) * base.w, base.z, base.w);

  vSide = aSide;
  vTaper = mix(1.0, 1.0 - aEnd * 0.88, taper);
  vColor = aColor * (1.0 + aGlow * 1.6);
  // Distance fog + a near-camera fade (a line passing under the eye
  // would otherwise burn across the frame).
  vMul = mul * exp(-base.w * uFog) * smoothstep(2.0, 5.5, base.w);
}
`;

const GUARD_GLSL = `
// Its own viewport uniform, not the vertex shader's highp uViewport:
// sharing that name across stages at different precisions is a link
// error, and highp in a fragment shader isn't guaranteed in WebGL1.
uniform vec2 uGuardVp;
uniform vec3 uGuard;     // x = column edge (0-1), y = falloff width, z = tilt
uniform float uGuardMin; // how much of this pass survives inside the column

/* The reading guard: 1 outside the reading column, uGuardMin inside it,
   with a smootherstep ramp between — a soft, multi-stop falloff along
   the same slightly-tilted axis as ApexScene's CSS scrim, so the two
   read as one idiom and there is never a visible boundary. */
float readingGuard() {
  vec2 g = gl_FragCoord.xy / uGuardVp;
  float x = g.x + (0.5 - g.y) * uGuard.z;
  float s = smoothstep(uGuard.x, uGuard.x + uGuard.y, x);
  return mix(uGuardMin, 1.0, s * s * (3.0 - 2.0 * s));
}
`;

const LINE_FS = `
precision mediump float;
varying float vSide;
varying float vMul;
varying float vTaper;
varying vec3 vColor;
uniform float uBright;
uniform float uLineBoost; // day: a thin additive glow reads as nothing
                           // once alpha-blended — boost the stroke itself
${GUARD_GLSL}

void main() {
  float t = abs(vSide);
  float body = exp(-t * t * 3.0) * 0.72;
  float core = pow(max(1.0 - t, 0.0), 7.0) * 0.75;
  // Premultiplied: night blends this additive (alpha ignored), day
  // blends it as a real stroke — same output, either mode.
  float a = clamp((body + core) * vMul * vTaper * uBright * uLineBoost * readingGuard(), 0.0, 1.0);
  gl_FragColor = vec4(vColor * a, a);
}
`;

/* ============================= POINTS ============================= */

const POINT_VS = `
precision highp float;
attribute vec3 aPos;
attribute vec3 aColor;
attribute float aSize;
attribute float aSeed;
attribute float aKind;

uniform mat4 uMVP;
uniform float uPxRatio;
uniform float uTime;
uniform float uHeat;

varying vec3 vColor;
varying float vMul;

void main() {
  vec3 p = aPos;
  float mul = 1.0;

  if (aKind == 2.0) {
    float f = fract(aSeed + uTime * (0.015 + uHeat * 0.05));
    p.y += f * 12.0;
    mul = sin(3.14159 * f) * (0.18 + uHeat * 1.1);
  } else if (aKind == 1.0) {
    mul = 0.85 + 0.15 * sin(uTime * (0.8 + aSeed) + aSeed * 30.0);
  } else {
    mul = 0.55 + 0.45 * sin(uTime * (0.4 + aSeed * 1.6) + aSeed * 40.0);
  }

  vec4 clip = uMVP * vec4(p, 1.0);
  if (clip.w < 0.05) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    vMul = 0.0;
    vColor = vec3(0.0);
    gl_PointSize = 0.0;
    return;
  }
  gl_Position = clip;
  gl_PointSize = aSize * uPxRatio * clamp(80.0 / clip.w, 0.12, 2.6);
  vColor = aColor;
  vMul = mul * exp(-clip.w * 0.004);
}
`;

const POINT_FS = `
precision mediump float;
varying vec3 vColor;
varying float vMul;
uniform float uBright;
${GUARD_GLSL}

void main() {
  vec2 q = gl_PointCoord - 0.5;
  float d = length(q) * 2.0;
  // Premultiplied: night blends this additive (alpha ignored), day
  // blends it as a real soft dot — same output, either mode.
  float a = clamp(exp(-d * d * 3.5) * vMul * uBright * readingGuard(), 0.0, 1.0);
  gl_FragColor = vec4(vColor * a, a);
}
`;

/* ============================ LAYOUTS ============================ */

const LINE_LAYOUT = [
  { name: 'aA', size: 3 },
  { name: 'aB', size: 3 },
  { name: 'aSide', size: 1 },
  { name: 'aEnd', size: 1 },
  { name: 'aColor', size: 3 },
  { name: 'aWidth', size: 1 },
  { name: 'aGlow', size: 1 },
  { name: 'aKind', size: 1 },
  { name: 'aOrder', size: 1 },
];

const POINT_LAYOUT = [
  { name: 'aPos', size: 3 },
  { name: 'aColor', size: 3 },
  { name: 'aSize', size: 1 },
  { name: 'aSeed', size: 1 },
  { name: 'aKind', size: 1 },
];

const SURF_LAYOUT = [
  { name: 'aPos', size: 3 },
  { name: 'aColor', size: 3 },
  { name: 'aLight', size: 1 },
  { name: 'aSurf', size: 1 },
];

const BEAM_LAYOUT = [
  { name: 'aPos', size: 3 },
  { name: 'aColor', size: 3 },
  { name: 'aAlpha', size: 1 },
];

/* ============================ WRITERS ============================ */

/** Fat-line writer: 6 vertices per segment. */
export function lineWriter() {
  const data = [];
  let count = 0;
  const push = (A, B, { color, width = 2, glow = 0, kind = 0, order = 0 }) => {
    const corners = [
      [0, -1],
      [0, 1],
      [1, 1],
      [0, -1],
      [1, 1],
      [1, -1],
    ];
    for (const [end, side] of corners) {
      data.push(
        A[0], A[1], A[2],
        B[0], B[1], B[2],
        side, end,
        color[0], color[1], color[2],
        width, glow, kind, order,
      );
    }
    count++;
  };
  return { push, data: () => new Float32Array(data), segments: () => count };
}

export function pointWriter() {
  const data = [];
  const push = (pos, color, size, seed, kind) => {
    data.push(pos[0], pos[1], pos[2], color[0], color[1], color[2], size, seed, kind);
  };
  return { push, data: () => new Float32Array(data) };
}

/**
 * Solid-surface writer: triangles with albedo + baked light, plus an
 * optional per-vertex `surf` channel. The road uses it to carry lateral
 * position (-1 left edge → +1 right edge) so the daylight shader can
 * lay down camber, wheel tracks, and edge wear; every other surface
 * leaves it at 0 and ignores it.
 */
export function surfaceWriter() {
  const data = [];
  const tri = (a, b, c, color, la = 1, lb = la, lc = la, sa = 0, sb = 0, sc = 0) => {
    data.push(a[0], a[1], a[2], color[0], color[1], color[2], la, sa);
    data.push(b[0], b[1], b[2], color[0], color[1], color[2], lb, sb);
    data.push(c[0], c[1], c[2], color[0], color[1], color[2], lc, sc);
  };
  const quad = (a, b, c, d, color, l = [1, 1, 1, 1], s = [0, 0, 0, 0]) => {
    tri(a, b, c, color, l[0], l[1], l[2], s[0], s[1], s[2]);
    tri(a, c, d, color, l[0], l[2], l[3], s[0], s[2], s[3]);
  };
  return { tri, quad, data: () => new Float32Array(data) };
}

/** Additive translucent triangles (light cones, haze). */
export function beamWriter() {
  const data = [];
  const tri = (a, aa, b, ab, c, ac, color) => {
    data.push(a[0], a[1], a[2], color[0], color[1], color[2], aa);
    data.push(b[0], b[1], b[2], color[0], color[1], color[2], ab);
    data.push(c[0], c[1], c[2], color[0], color[1], color[2], ac);
  };
  return { tri, data: () => new Float32Array(data) };
}

/* ============================= SCENE ============================= */

export function createScene(canvas) {
  const gl = getContext(canvas);
  if (!gl) return null;

  const lineProg = createProgram(gl, LINE_VS, LINE_FS);
  const pointProg = createProgram(gl, POINT_VS, POINT_FS);
  const surfProg = createProgram(gl, SURF_VS, SURF_FS);
  const beamProg = createProgram(gl, BEAM_VS, BEAM_FS);
  const skyProg = createProgram(gl, SKY_VS, SKY_FS);

  const lineU = uniforms(gl, lineProg, [
    'uMVP', 'uViewport', 'uPxRatio', 'uTime', 'uSpeed',
    'uDraw', 'uDoor', 'uFog', 'uHinge', 'uBright', 'uCarPos',
    'uLineBoost', 'uNight', 'uGuard', 'uGuardMin', 'uGuardVp',
  ]);
  const pointU = uniforms(gl, pointProg, [
    'uMVP', 'uPxRatio', 'uTime', 'uHeat', 'uBright', 'uGuard', 'uGuardMin', 'uGuardVp',
  ]);
  const surfU = uniforms(gl, surfProg, [
    'uMVP', 'uCarPos', 'uCarFwd', 'uSelf', 'uSpeckle', 'uFade', 'uFog', 'uHeat',
    'uNight', 'uDay', 'uHorizonColor', 'uTireTrack',
  ]);
  const beamU = uniforms(gl, beamProg, ['uMVP', 'uFog', 'uBright']);
  const skyU = uniforms(gl, skyProg, [
    'uCamFwd', 'uCamRight', 'uCamUp', 'uTanHalf', 'uCityDir', 'uZenith', 'uHorizon', 'uCityTint',
    'uHaze', 'uSunColor', 'uCloud', 'uDay', 'uTime',
  ]);

  // Fullscreen triangle for the sky.
  const skyMesh = createMesh(gl, skyProg, new Float32Array([-1, -1, 3, -1, -1, 3]), [
    { name: 'aClip', size: 2 },
  ]);

  gl.clearColor(0.043, 0.036, 0.032, 1.0);
  gl.clearDepth(1.0);
  gl.depthFunc(gl.LEQUAL);

  let worldMesh = null;
  let carMesh = null;
  let pointMesh = null;
  let roadMesh = null;
  let wallMesh = null;
  let panelMesh = null;
  let carBeamMesh = null;
  let worldBeamMesh = null;
  let pxRatio = 1;

  return {
    gl,

    resize(width, height, ratio) {
      pxRatio = ratio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },

    setWorld(lineData, pointData, roadData, wallData, hazeData) {
      worldMesh?.dispose();
      pointMesh?.dispose();
      roadMesh?.dispose();
      wallMesh?.dispose();
      worldBeamMesh?.dispose();
      worldMesh = createMesh(gl, lineProg, lineData, LINE_LAYOUT);
      pointMesh = createMesh(gl, pointProg, pointData, POINT_LAYOUT);
      roadMesh = createMesh(gl, surfProg, roadData, SURF_LAYOUT);
      wallMesh = createMesh(gl, surfProg, wallData, SURF_LAYOUT);
      worldBeamMesh = createMesh(gl, beamProg, hazeData, BEAM_LAYOUT);
    },

    setCar(lineData, panelData, beamData) {
      carMesh?.dispose();
      panelMesh?.dispose();
      carBeamMesh?.dispose();
      carMesh = createMesh(gl, lineProg, lineData, LINE_LAYOUT);
      panelMesh = createMesh(gl, surfProg, panelData, SURF_LAYOUT);
      carBeamMesh = createMesh(gl, beamProg, beamData, BEAM_LAYOUT);
    },

    /**
     * state: { viewProj, carMVP, camFwd, camRight, camUp,
     *          tanHalf: [x,y], cityDir, carWorldPos, carWorldFwd,
     *          time, heat, draw, door, bright, fog, palette,
     *          guard: [edge, falloff, tilt], guardWorld, guardCar,
     *          guardPoints }
     * palette (see scene/palette.js) carries every color plus `mode`
     * ('night' | 'day'), which switches the additive passes between
     * true additive glow and a real alpha-blended stroke.
     */
    render(state) {
      const pal = state.palette;
      const isDay = pal.mode === 'day' ? 1 : 0;
      gl.clearColor(pal.clearColor[0], pal.clearColor[1], pal.clearColor[2], 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const vw = canvas.width;
      const vh = canvas.height;

      /* ---- 1. sky ---- */
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.disable(gl.BLEND);
      gl.useProgram(skyProg);
      gl.uniform3fv(skyU.uCamFwd, state.camFwd);
      gl.uniform3fv(skyU.uCamRight, state.camRight);
      gl.uniform3fv(skyU.uCamUp, state.camUp);
      gl.uniform2fv(skyU.uTanHalf, state.tanHalf);
      gl.uniform3fv(skyU.uCityDir, state.cityDir);
      gl.uniform3fv(skyU.uZenith, pal.sky.zenith);
      gl.uniform3fv(skyU.uHorizon, pal.sky.horizon);
      gl.uniform3fv(skyU.uCityTint, pal.sky.cityTint);
      gl.uniform3fv(skyU.uHaze, pal.fogColor);
      gl.uniform3fv(skyU.uSunColor, pal.sky.sun);
      gl.uniform1f(skyU.uCloud, pal.sky.cloud);
      gl.uniform1f(skyU.uDay, isDay);
      gl.uniform1f(skyU.uTime, state.time);
      skyMesh.bind();
      gl.drawArrays(gl.TRIANGLES, 0, skyMesh.count);

      /* ---- 2. opaque surfaces ---- */
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.useProgram(surfProg);
      gl.uniform3fv(surfU.uCarPos, state.carWorldPos);
      gl.uniform3fv(surfU.uCarFwd, state.carWorldFwd);
      gl.uniform1f(surfU.uFog, state.fog);
      gl.uniform1f(surfU.uHeat, state.heat);
      gl.uniform1f(surfU.uNight, pal.night);
      gl.uniform1f(surfU.uDay, isDay);
      gl.uniform3fv(surfU.uHorizonColor, pal.fogColor);
      gl.uniform3fv(surfU.uTireTrack, pal.tireTrack);

      if (roadMesh) {
        gl.uniformMatrix4fv(surfU.uMVP, false, state.viewProj);
        gl.uniform1f(surfU.uSelf, 0);
        gl.uniform1f(surfU.uSpeckle, 1);
        gl.uniform1f(surfU.uFade, 1);
        roadMesh.bind();
        gl.drawArrays(gl.TRIANGLES, 0, roadMesh.count);
      }
      if (wallMesh) {
        gl.uniformMatrix4fv(surfU.uMVP, false, state.viewProj);
        gl.uniform1f(surfU.uSelf, 0);
        gl.uniform1f(surfU.uSpeckle, 0);
        gl.uniform1f(surfU.uFade, 1);
        wallMesh.bind();
        gl.drawArrays(gl.TRIANGLES, 0, wallMesh.count);
      }
      if (panelMesh) {
        gl.uniformMatrix4fv(surfU.uMVP, false, state.carMVP);
        gl.uniform1f(surfU.uSelf, 1);
        gl.uniform1f(surfU.uSpeckle, 0);
        gl.uniform1f(surfU.uFade, Math.min(state.draw, 1));
        panelMesh.bind();
        gl.drawArrays(gl.TRIANGLES, 0, panelMesh.count);
      }

      /* ---- 3. light, tested against the surfaces ----
         Night: true additive glow (alpha ignored — the frag shaders
         write premultiplied color, harmless under ONE,ONE). Day: a
         real translucent stroke, since "add light" over a bright sky
         just blows out to white instead of reading as a line. */
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      if (pal.mode === 'day') {
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      } else {
        gl.blendFunc(gl.ONE, gl.ONE);
      }

      gl.useProgram(beamProg);
      gl.uniform1f(beamU.uFog, state.fog);
      gl.uniform1f(beamU.uBright, state.bright);
      if (worldBeamMesh) {
        gl.uniformMatrix4fv(beamU.uMVP, false, state.viewProj);
        worldBeamMesh.bind();
        gl.drawArrays(gl.TRIANGLES, 0, worldBeamMesh.count);
      }
      if (carBeamMesh && state.draw > 0.85) {
        gl.uniformMatrix4fv(beamU.uMVP, false, state.carMVP);
        carBeamMesh.bind();
        gl.drawArrays(gl.TRIANGLES, 0, carBeamMesh.count);
      }

      const guard = state.guard || [1.2, 0.2, 0];

      gl.useProgram(pointProg);
      gl.uniformMatrix4fv(pointU.uMVP, false, state.viewProj);
      gl.uniform1f(pointU.uPxRatio, pxRatio);
      gl.uniform1f(pointU.uTime, state.time);
      gl.uniform1f(pointU.uHeat, state.heat);
      gl.uniform1f(pointU.uBright, state.bright);
      gl.uniform2f(pointU.uGuardVp, vw, vh);
      gl.uniform3f(pointU.uGuard, guard[0], guard[1], guard[2]);
      gl.uniform1f(pointU.uGuardMin, state.guardPoints ?? 1);
      if (pointMesh) {
        pointMesh.bind();
        gl.drawArrays(gl.POINTS, 0, pointMesh.count);
      }

      gl.useProgram(lineProg);
      gl.uniform2f(lineU.uViewport, vw, vh);
      gl.uniform1f(lineU.uPxRatio, pxRatio);
      gl.uniform1f(lineU.uTime, state.time);
      gl.uniform1f(lineU.uSpeed, state.heat);
      gl.uniform1f(lineU.uDoor, state.door);
      gl.uniform1f(lineU.uFog, state.fog);
      gl.uniform2f(lineU.uHinge, DOOR_HINGE[0], DOOR_HINGE[1]);
      gl.uniform1f(lineU.uBright, state.bright);
      gl.uniform1f(lineU.uLineBoost, pal.lineBoost);
      gl.uniform1f(lineU.uNight, pal.night);
      gl.uniform3fv(lineU.uCarPos, state.carWorldPos);
      gl.uniform3f(lineU.uGuard, guard[0], guard[1], guard[2]);
      gl.uniform2f(lineU.uGuardVp, vw, vh);

      if (worldMesh) {
        gl.uniformMatrix4fv(lineU.uMVP, false, state.viewProj);
        gl.uniform1f(lineU.uDraw, 2.0);
        // The road's own paint is the worst offender over text — it is
        // long, thin, near-white and it sweeps clean across the column.
        gl.uniform1f(lineU.uGuardMin, state.guardWorld ?? 1);
        worldMesh.bind();
        gl.drawArrays(gl.TRIANGLES, 0, worldMesh.count);
      }
      if (carMesh) {
        gl.uniformMatrix4fv(lineU.uMVP, false, state.carMVP);
        gl.uniform1f(lineU.uDraw, state.draw);
        // The car is the subject: it is held back in the column, never
        // erased — it rides right-of-centre by composition anyway.
        gl.uniform1f(lineU.uGuardMin, state.guardCar ?? 1);
        carMesh.bind();
        gl.drawArrays(gl.TRIANGLES, 0, carMesh.count);
      }

      gl.depthMask(true);
    },
  };
}

/** Convenience: world→clip and car→clip matrices for a frame. */
export function composeMatrices(proj, view, carModel) {
  const viewProj = multiply(proj, view);
  const carMVP = multiply(viewProj, carModel);
  return { viewProj, carMVP };
}
