/**
 * Apex — the night drive behind the home page.
 *
 * Ported unchanged from prototypes/apex's v2 renderer: a satin-black
 * wedge car drives a road built FROM this page's own six beats (the
 * same fraction boundaries index.astro already uses for its own
 * arrival/reveal timing), so the scenery — starting grid, gantries, a
 * tunnel, a hard corner, a climb, a summit overlook — always lands
 * under its matching section. Scroll velocity is heat: headlights
 * flare, embers climb, the lens widens. Scrolling itself is never
 * touched. Hand-rolled WebGL, zero runtime dependencies.
 *
 * Deliberate departure from DESIGN-LANGUAGE §10 ("no WebGL by
 * conviction"): this spends that one earned-moment exception. What it
 * keeps: WebGL init is idle-deferred so it never competes with the
 * hero's own text for first paint ("arrival is the brand" — the
 * picture waits, same as HeroArt.astro's own bloom-in already did);
 * reduced motion renders real still frames that track scroll position
 * rather than being switched off; no WebGL, a lost context, or the
 * module failing to boot all fall back permanently to the same night
 * in plain CSS (ApexScene.astro's .apex-fallback) — never a flicker,
 * never a blank frame. Both themes have a real palette (scene/palette.js):
 * the same road and car, re-lit rather than hidden under Daylight.
 */

import { clamp, damp, lerp, smoothstep, qs, watchMedia, env } from './utils.js';
import { ticker } from './engine/ticker.js';
import {
  perspective,
  lookAt,
  basisMatrix,
  add,
  sub,
  scale,
  mix3,
  norm,
  cross,
} from './engine/mat.js';
import { buildDrivePath } from './scene/path.js';
import { buildCar, buildCarPanels, buildCarBeams } from './scene/car.js';
import { buildWorld, buildPoints } from './scene/world.js';
import { getPalette } from './scene/palette.js';
import {
  createScene,
  composeMatrices,
  lineWriter,
  pointWriter,
  surfaceWriter,
  beamWriter,
} from './scene/scene.js';

const html = document.documentElement;
const UP = [0, 1, 0];
const currentPalette = () => getPalette(html.getAttribute('data-theme'));

// ?reduced=1 previews the reduced-motion still-frame design without
// changing OS settings — the same QA convenience the prototype this
// was ported from already used.
const forceReduced = new URLSearchParams(location.search).has('reduced');

/* ---- environment (live) ---- */
let reducedMotion = forceReduced;
let finePointer = env.finePointer();
let dirty = true;
let lastRenderedY = -1;

/* ---- render gating: two rates, not an on/off switch ---------------
   A frame is worth drawing only when the picture would actually
   differ. Two separate kinds of change decide that:

   1. CONVERGING state — smoothed scroll, heat, pointer parallax, body
      bank, the doors, the arrival draw-on. Every one of these is
      exponentially damped toward a target, so it *approaches* but
      never reaches equality: left alone, `!==` stays true forever.
      Each therefore snaps to its target once it is inside an epsilon
      chosen to sit far below one pixel of on-screen difference, which
      is what turns "settled" into an honest boolean instead of a
      float comparison that can never land.

   2. AMBIENT state — the shader clock (scene/scene.js): stars and
      city lights twinkle, tunnel strips pulse, embers rise, the
      daylight cloud deck drifts. None of that is input-driven and
      none of it ever converges, so the scene is never *truly* still
      while the tab is visible. Freezing it would be a quiet loss of
      the thing that makes the night read as alive.

   Hence: full frame rate while anything is converging, and a slow
   ambient cadence once everything has. The fastest ambient motion in
   the shaders is the tunnel fixture pulse at 2.2 rad/s (~0.35 Hz), so
   12 fps still samples it ~34 times a cycle — no visible steppiness,
   while idle reading costs ~80% fewer frames at 60 Hz and ~90% at
   120 Hz. Reduced motion keeps its own still-frame rule below (the
   clock is pinned at 0 there, so nothing is left to animate at all).

   Any input jumps back to full rate on the very next animation frame
   — the cadence never adds latency to scroll or pointer. ---- */
const IDLE_INTERVAL = 1 / 12; // seconds between frames once converged
const WAKE_HOLD = 0.25; // stay at full rate this long after any input
const EPS_SCROLL = 0.01; // px of smoothed scroll offset (~0.02 screen px)
const EPS_HEAT = 1e-3; // heat 1e-3 shifts the lens by 0.006°
const EPS_POINTER = 1e-4; // normalized pointer → 7e-5 world units of dolly
const EPS_ANGLE = 1e-4; // radians of bank / door swing

let idle = false;
let forceFrame = true;
let pendingDt = 0;
let wakeHold = 0;
let renders = 0;

/**
 * Anything that visibly changes the scene calls this: the next
 * animation frame runs at full rate, no matter how settled we were.
 */
function wake() {
  dirty = true;
  idle = false;
  forceFrame = true;
  wakeHold = WAKE_HOLD;
}

reducedMotion =
  forceReduced ||
  watchMedia('(prefers-reduced-motion: reduce)', (m) => {
    reducedMotion = m || forceReduced;
    wake();
  }).matches;
watchMedia('(pointer: fine)', (m) => {
  finePointer = m;
  wake();
});

/* ---- story zones: the home page's own six beats, not synthetic
   ones — same headings the CSS arrival/reveal system already keys
   off, so the two can never drift apart. ---- */
const ZONE_HEADING_IDS = [
  'hero-heading',
  'who-heading',
  'believe-heading',
  'now-heading',
  'fuel-heading',
  'hi-heading',
];

function findZones() {
  return ZONE_HEADING_IDS.map(
    (id) => document.getElementById(id)?.closest('section') ?? null,
  ).filter((el) => el instanceof HTMLElement);
}

const canvas = qs('#apex-canvas');
const zones = findZones();

/* ---- the reading guard (VIS-01) --------------------------------------
   The drive is ambient; the copy is the page. So the two passes that
   draw thin, bright, high-contrast strokes — the road's own paint and
   the point clouds — are held back inside the column the text actually
   occupies, measured off the real DOM rather than guessed at with a
   media query. Each beat gets its own edge (the hero's copy stops
   around mid-frame; the fuel beat's three cards span the container), so
   the protected region is the one that beat needs and no wider, and it
   eases between beats with scroll. Everything opaque — asphalt, body
   panels, sky — is untouched: the road still runs behind the words. ---- */
const READING_SELECTOR = 'h1, h2, h3, p, li, figcaption, blockquote, a, button';
const guardEdges = []; // per zone, normalized x where the copy ends

/** The widest thing a reader actually reads in this beat, 0–1 of frame. */
function measureZoneEdge(section) {
  const w = Math.max(1, window.innerWidth);
  let right = 0;
  for (const el of section.querySelectorAll(READING_SELECTOR)) {
    // Screen-reader-only headings are laid out off in a 1px clip box and
    // would otherwise report a meaningless edge.
    if (el.classList.contains('sr-only')) continue;
    if (!el.textContent || !el.textContent.trim()) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (r.right > right) right = r.right;
  }
  // A beat with no measurable copy falls back to the classic left column.
  return right > 0 ? clamp(right / w, 0.3, 1) : 0.55;
}

function measureGuards() {
  guardEdges.length = 0;
  for (const section of zones) guardEdges.push(measureZoneEdge(section));
}

/**
 * The guard for the current scroll position: the active beat's own
 * column edge, eased into the next one so nothing snaps at a boundary.
 * Returned as the shader wants it — [edge, falloff, tilt].
 */
function guardFor(p) {
  if (!guardEdges.length) return { guard: [1.2, 0.2, 0], world: 1, car: 1, points: 1 };
  const narrow = window.innerWidth < 1024;
  // fractions[i] is zone i's start; find where we are between them.
  let i = 0;
  while (i < guardEdges.length - 1 && p >= fractions[i + 1]) i++;
  const span = Math.max(1e-4, (fractions[i + 1] ?? 1) - fractions[i]);
  const t = smoothstep(0.55, 1, clamp((p - fractions[i]) / span, 0, 1));
  const edgeRaw = lerp(guardEdges[i], guardEdges[Math.min(i + 1, guardEdges.length - 1)], t);

  // Narrow screens have no reading column — the copy spans the frame —
  // so the region can't keep growing to fit it. It stops at a sane
  // width and the protection deepens instead (paired with the
  // full-frame veil ApexScene.astro adds below 1024px), which is the
  // difference between "the scene is behind the words" and "the scene
  // is gone".
  const edge = clamp(edgeRaw + 0.03, 0.3, narrow ? 0.78 : 0.9);
  const falloff = narrow ? 0.26 : 0.2;
  return {
    guard: [edge, falloff, 0.1],
    world: narrow ? 0.3 : 0.12, // road paint: the worst offender
    car: narrow ? 0.62 : 0.5, // the subject — held back, never erased
    points: narrow ? 0.4 : 0.22, // stars, city, embers
  };
}

let scene = null;
let fractions = [0, 0.16, 0.34, 0.52, 0.7, 0.86, 1];
let maxScroll = 1;
let path = null;
let cityPos = [0, 0, -1];

function measureAndBuild() {
  // The page didn't shape up as expected (a heading renamed, a beat
  // removed) — hold whatever path already exists rather than build a
  // broken one silently.
  if (zones.length !== ZONE_HEADING_IDS.length) return;

  maxScroll = Math.max(1, html.scrollHeight - window.innerHeight);
  fractions = zones.map((z) => clamp(z.offsetTop / maxScroll, 0, 1));
  fractions.push(1);
  path = buildDrivePath(fractions);
  measureGuards();

  const end = path.spline.at(path.spline.length - 1);
  cityPos = add(end.pos, scale(end.tan, 150));

  if (scene) {
    const palette = currentPalette();
    const lines = lineWriter();
    const road = surfaceWriter();
    const walls = surfaceWriter();
    const hazeW = beamWriter();
    buildWorld(lines.push, road, walls, hazeW, path.spline, fractions, palette);
    const points = pointWriter();
    buildPoints(points.push, path.spline, fractions, palette);
    scene.setWorld(lines.data(), points.data(), road.data(), walls.data(), hazeW.data());
  }
}

function buildCarMesh() {
  if (!scene) return;
  const palette = currentPalette();
  const lines = lineWriter();
  const staged = [];
  buildCar((A, B, opts) => staged.push([A, B, opts]), palette);
  staged.forEach(([A, B, opts], i) => {
    // `order` is the draw-on sequence for structure — but sparks (kind
    // 6) carry their own seed in that slot, so an explicit order wins.
    lines.push(A, B, { ...opts, order: opts.order ?? i / Math.max(1, staged.length - 1) });
  });
  const panels = surfaceWriter();
  buildCarPanels(panels, palette);
  const beams = beamWriter();
  buildCarBeams(beams, palette);
  scene.setCar(lines.data(), panels.data(), beams.data());
}

/* ---- theme: rebuild the (baked-color) meshes when Night/Daylight
   toggles — the geometry doesn't change, only which palette it was
   written with, so a full rebuild is the correct, still-cheap fix. ---- */
new MutationObserver(() => {
  if (!scene) return;
  buildCarMesh();
  measureAndBuild();
  wake();
}).observe(html, { attributes: true, attributeFilter: ['data-theme'] });

/* ---- scroll → progress, velocity → heat. The position is still read
   straight off the window every frame rather than accumulated from
   events — one source of truth, and it self-corrects. The listener
   below adds nothing to that: it is passive, does no layout work and
   only flips the gate above back to full rate, so a scroll that
   arrives while the drive has settled is picked up on the next
   animation frame instead of up to a cadence-tick later. Scrolling
   itself is still never touched. ---- */
const scroll = { y: window.scrollY, smoothY: window.scrollY, heat: 0, progress: 0 };
const override = { p: null, heat: null }; // debug handle only, see bottom of file

window.addEventListener('scroll', wake, { passive: true });

const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
if (finePointer) {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      // The target is kept fresh either way, but under reduced motion
      // the parallax is never applied — so a moved mouse changes
      // nothing on screen and must not cost the still frame a redraw.
      if (!reducedMotion) wake();
    },
    { passive: true },
  );
}

// Back from a hidden tab: the ticker restarts itself (engine/ticker.js),
// and the first frame after that must be a real one — the scene may
// have been fully settled when the tab went away.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wake();
});

/* ---- arrival: the car draws itself out of the dark, once — starts
   whenever WebGL actually boots (idle-deferred below), same "the
   picture waits" principle HeroArt.astro's own bloom-in already
   follows. Reduced motion skips straight to the settled state. ---- */
let drawT = -0.25;
let draw = reducedMotion ? 1.02 : 0;
let door = 0;
let bank = 0;
let introT = -0.2;
let intro = reducedMotion ? 0 : 1;
let prevDCar = null;

/* ---- per-frame master update ---- */
ticker.add((rawDt) => {
  // The gate. Once converged, dt is banked and spent in one step at
  // the ambient cadence — damp() is frame-rate independent, so a
  // single 83ms step lands exactly where five 16ms steps would have,
  // and nothing jumps on the way back up to full rate.
  pendingDt += rawDt;
  if (idle && !forceFrame && pendingDt < IDLE_INTERVAL) return;
  forceFrame = false;
  const dt = pendingDt;
  pendingDt = 0;
  if (wakeHold > 0) wakeHold -= dt;

  scroll.y = window.scrollY;

  const prev = scroll.smoothY;
  scroll.smoothY = damp(scroll.smoothY, scroll.y, 4.6, dt);
  // Snap: the last hundredth of a pixel of catch-up is worth less than
  // the frames it would cost to keep chasing it asymptotically.
  if (Math.abs(scroll.smoothY - scroll.y) < EPS_SCROLL) scroll.smoothY = scroll.y;
  const scrollSettled = scroll.smoothY === scroll.y;

  const vel = Math.abs(scroll.smoothY - prev) / Math.max(dt, 1e-4);
  const heatTarget = clamp(vel / 2400, 0, 1);
  scroll.heat = damp(scroll.heat, heatTarget, heatTarget > scroll.heat ? 6 : 0.85, dt);
  if (scroll.heat < EPS_HEAT) scroll.heat = 0; // heat cools on a long tail (λ=0.85)
  if (override.heat != null) scroll.heat = override.heat;
  if (reducedMotion) scroll.heat = 0;
  // Cold is the only settled heat: any warmth at all is still moving
  // the lens, and above 0.02 it is also shaking the camera on the
  // clock — both need every frame.
  const heatSettled = scroll.heat === 0;

  scroll.progress = override.p != null ? override.p : clamp(scroll.smoothY / maxScroll, 0, 1);
  const p = scroll.progress;
  const heat = scroll.heat;

  pointer.sx = damp(pointer.sx, pointer.x, 3.4, dt);
  pointer.sy = damp(pointer.sy, pointer.y, 3.4, dt);
  if (Math.abs(pointer.sx - pointer.x) < EPS_POINTER) pointer.sx = pointer.x;
  if (Math.abs(pointer.sy - pointer.y) < EPS_POINTER) pointer.sy = pointer.y;
  // Parallax is applied only on a fine pointer with motion allowed —
  // where it isn't applied, it can't hold a frame open.
  const pointerSettled =
    reducedMotion || !finePointer || (pointer.sx === pointer.x && pointer.sy === pointer.y);

  if (!reducedMotion && draw < 1.02) {
    drawT += dt;
    const t = clamp(drawT / 1.7, 0, 1);
    draw = 1.02 * (1 - Math.pow(1 - t, 3));
  }
  if (!reducedMotion && introT < 1.9) {
    introT += dt;
    const t = clamp(introT / 1.9, 0, 1);
    intro = 1 - (1 - Math.pow(1 - t, 3));
  }
  // Both arrival curves are cubics over a clamped, finite t — they
  // land on their end value exactly and then stop, so this needs no
  // epsilon at all. (Reduced motion starts at the settled state and
  // never advances introT, hence the escape.)
  const arrivalSettled = draw >= 1.02 && (reducedMotion || introT >= 1.9);

  if (!scene || !path) return;

  if (reducedMotion) {
    const moved = Math.abs(scroll.y - lastRenderedY) > 0.5;
    // Reduced motion is a still frame that tracks scroll: with the
    // clock pinned at 0 there is no ambient animation either, so an
    // unmoved, unchanged page is genuinely finished — no render, and
    // the update itself drops to the cadence until something wakes it.
    if (!moved && !dirty) {
      idle = true;
      return;
    }
    lastRenderedY = scroll.y;
    dirty = false;
    scroll.smoothY = scroll.y;
  }

  /* ---- the car on the road ---- */
  const L = path.spline.length;
  const heroEnd = fractions[1] * 0.62;

  const wHero = 1 - smoothstep(0, heroEnd, p);
  const cruiseD = 6 * wHero + (p * L + 7.5) * (1 - wHero);
  const parkD = L - 9;
  const decelSpan = 24;
  // How far into the final approach-and-stop we are: 0 while still
  // cruising, ramping to 1 as the car settles into park. Drives the
  // deceleration itself plus everything that should read as a
  // consequence of parking (camera reveal, doors), so they can never
  // drift out of sync with each other.
  const parkT = smoothstep(parkD - decelSpan, parkD, cruiseD);
  const dCar = lerp(cruiseD, parkD, parkT);

  const at = path.spline.at(dCar);
  const right = norm(cross(at.tan, UP));

  const bankTarget = clamp(at.curv * 2.4, -0.3, 0.3) * (0.45 + heat * 0.9) * (1 - parkT);
  bank = damp(bank, bankTarget, 5, dt);
  if (Math.abs(bank - bankTarget) < EPS_ANGLE) bank = bankTarget;
  const bankSettled = bank === bankTarget;
  const upBanked = norm(add(scale(UP, Math.cos(bank)), scale(right, Math.sin(bank))));
  const rightBanked = norm(cross(at.tan, upBanked));
  const carModel = basisMatrix(rightBanked, upBanked, at.tan, at.pos);

  prevDCar = dCar;

  /* ---- three poses, blended: beauty shot → chase → front-of-car reveal ---- */
  const wSummit = parkT;

  let eye = mix3(
    add(path.spline.at(Math.max(dCar - 10.5, 0)).pos, [0, 2.15 + heat * 0.35, 0]),
    add(add(add(at.pos, scale(right, 5.6)), scale(at.tan, 9.6)), [0, 1.3, 0]),
    wHero,
  );
  eye = mix3(
    eye,
    add(add(add(at.pos, scale(at.tan, 7.8)), scale(right, 2.6)), [0, 1.35, 0]),
    wSummit,
  );

  let look = mix3(
    add(add(at.pos, scale(at.tan, 3.0)), [0, 0.85, 0]),
    add(add(at.pos, scale(right, 2.2)), [0, 0.45, 0]),
    wHero,
  );
  look = mix3(look, add(add(at.pos, scale(right, 0.5)), [0, 0.65, 0]), wSummit);

  // Composition: the reading column is the left half of the frame, so
  // the camera pans a step and the car rides right-of-center, clear of
  // the copy — one sign for the chase (camera behind, world-right =
  // screen-right), the other for the summit reveal (camera facing
  // back, flipped). Identical in both themes so Dawn never makes the
  // car jump sideways mid-switch.
  {
    const chase = (1 - wHero) * (1 - wSummit);
    look = add(look, scale(right, -3.1 * chase + 1.6 * wSummit));
  }

  // Narrow screens have no reading column to dodge sideways into — the
  // Say Hi copy spans the full frame width, so the parked reveal sits
  // the car directly behind the "building something?" line no matter
  // how it's panned. A vertical camera tilt was tried here to drop the
  // car down-frame instead, but its on-screen effect is FOV-and-aspect
  // dependent in a way that isn't safe to hand-tune: it clipped the car
  // against the footer on some real narrow windows and pushed it fully
  // out of frame on others. Reverted — see ApexScene.astro's mobile
  // scrim, which now carries this beat's legibility fix instead, since
  // dimming the (already-guarded) opaque panels can only ever make the
  // car fainter, never mis-framed or cut off.

  if (finePointer && !reducedMotion) {
    eye = add(eye, add(scale(right, pointer.sx * 0.7), [0, -pointer.sy * 0.35, 0]));
    look = add(look, scale(right, pointer.sx * 1.1));
  }
  if (!reducedMotion && heat > 0.02) {
    const t = ticker.elapsed;
    look = add(look, [
      Math.sin(t * 13.7) * 0.02 * heat,
      Math.sin(t * 17.3) * 0.016 * heat,
      Math.cos(t * 11.9) * 0.02 * heat,
    ]);
  }

  // Arrival dolly — the camera settles in toward the beauty shot as
  // the car draws on.
  if (intro > 0.001) {
    eye = add(at.pos, scale(sub(eye, at.pos), 1 + intro * 0.5));
  }

  const camUp = norm(add(UP, scale(right, bank * 0.4)));

  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const fov = ((aspect < 0.9 ? 62 : 50) + heat * 6 + intro * 2) * (Math.PI / 180);
  const proj = perspective(fov, aspect, 0.1, 900);
  const view = lookAt(eye, look, camUp);

  const camFwd = norm(sub(look, eye));
  const camRight = norm(cross(camFwd, camUp));
  const camUp2 = cross(camRight, camFwd);
  const tanH = Math.tan(fov / 2);
  const cityFlat = sub(cityPos, eye);
  const cityDir = norm([cityFlat[0], 0, cityFlat[2]]);

  // Scissor doors — open once the car has substantially finished
  // decelerating, so the reveal reads as a consequence of parking,
  // not a scroll-timed coincidence.
  const doorTarget = smoothstep(0.5, 1, parkT) * 1.12;
  door = reducedMotion ? doorTarget : damp(door, doorTarget, 3.2, dt);
  if (Math.abs(door - doorTarget) < EPS_ANGLE) door = doorTarget;
  const doorSettled = door === doorTarget;

  const { viewProj, carMVP } = composeMatrices(proj, view, carModel);
  const palette = currentPalette();
  const g = guardFor(p);

  scene.render({
    proj,
    viewProj,
    carMVP,
    camFwd,
    camRight,
    camUp: camUp2,
    tanHalf: [tanH * aspect, tanH],
    cityDir,
    carWorldPos: at.pos,
    carWorldFwd: at.tan,
    time: reducedMotion ? 0 : ticker.elapsed,
    heat,
    dist: dCar,
    draw,
    door,
    bright: 1.0 + heat * 0.18,
    fog: palette.fogDensity,
    palette,
    guard: g.guard,
    guardWorld: g.world,
    guardCar: g.car,
    guardPoints: g.points,
  });
  renders++;

  if (!canvas.classList.contains('is-live')) canvas.classList.add('is-live');

  // The verdict, taken after the frame it describes: every damped
  // value has reached its target and the arrival is over, so the only
  // thing left changing is the shader clock. Drop to the ambient
  // cadence until something wakes us. The brief hold after any input
  // keeps a momentary stillness — the instant a scroll reverses and
  // velocity passes through zero, the pause between two pointer
  // samples — from being mistaken for the end of the motion.
  idle =
    wakeHold <= 0 &&
    scrollSettled &&
    heatSettled &&
    pointerSettled &&
    arrivalSettled &&
    bankSettled &&
    doorSettled;
});

/* ---- resize ---- */
function fullRebuild() {
  if (scene) scene.resize(window.innerWidth, window.innerHeight, env.dpr(1.5));
  measureAndBuild();
  wake();
}

let resizeT = 0;
window.addEventListener(
  'resize',
  () => {
    if (scene) scene.resize(window.innerWidth, window.innerHeight, env.dpr(1.5));
    // Wake on the leading edge too: the drawing buffer just changed
    // size, so a settled scene must repaint now, not 140ms later.
    wake();
    clearTimeout(resizeT);
    resizeT = setTimeout(fullRebuild, 140);
  },
  { passive: true },
);

/* ---- boot: idle-deferred, so WebGL init never competes with the
   hero's own text for first paint. A hard timeout keeps it from
   staying hidden indefinitely on a page that never goes idle. ---- */
let booted = false;
function boot() {
  if (booted) return; // idempotency guard — the debug handle can re-enter this
  booted = true;
  if (canvas) {
    try {
      scene = createScene(canvas);
    } catch (err) {
      console.error('[apex] WebGL unavailable, falling back to the CSS night', err);
    }
  }
  if (!scene) {
    html.classList.add('apex-dead');
    return;
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    html.classList.add('apex-dead');
  });
  scene.resize(window.innerWidth, window.innerHeight, env.dpr(1.5));
  measureAndBuild();
  buildCarMesh();
  ticker.start();

  // Metrics-tuned fallbacks make this a belt-and-suspenders check, not
  // a load-bearing one (the site's own zero-CLS guarantee already
  // covers font swap) — cheap enough to keep regardless.
  document.fonts?.ready.then(() => {
    measureAndBuild();
    wake();
  });
}

if (!canvas || zones.length !== ZONE_HEADING_IDS.length) {
  html.classList.add('apex-dead');
} else if ('requestIdleCallback' in window) {
  requestIdleCallback(boot, { timeout: 1200 });
} else {
  setTimeout(boot, 200);
}

/* ---- debug handle (harmless in production; used for local
   verification the same way the prototype itself was verified). ---- */
window.__apex = Object.freeze({
  freeze(p) {
    override.p = clamp(p, 0, 1);
    wake();
  },
  unfreeze() {
    override.p = null;
    wake();
  },
  heat(v) {
    override.heat = v == null ? null : clamp(v, 0, 1);
    wake();
  },
  /** Drives the loop by hand for headless verification — every stepped
   *  frame is forced past the idle gate, so a step always renders. */
  step(dt = 1 / 60, n = 1) {
    for (let i = 0; i < n; i++) {
      forceFrame = true;
      ticker.step(dt);
    }
  },
  wake,
  boot,
  get state() {
    return {
      progress: scroll.progress,
      heat: scroll.heat,
      draw,
      intro,
      door,
      dist: prevDCar,
      fractions,
      scene: !!scene,
      idle,
      renders,
    };
  },
});
