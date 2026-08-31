/**
 * APEX v4 — boot + per-frame orchestration.
 *
 * The synthesis: v2's thesis (YOUR SCROLL IS THE THROTTLE — a real
 * drive with a chase camera through story-measured geography) rendered
 * with v3's physically-based night (ACES, bloom, clearcoat) and the
 * real hero model. The city is generated from the measured sections
 * (js/stage/city.js); the car drives it as you scroll:
 *
 *   00 ignition   parked on a quiet block — the beauty shot
 *   01 who        the boulevard, streetlights keeping time
 *   02 believe    the underpass — strip lights overhead
 *   03 now        the hard right between the towers
 *   04 fuel       the ramp onto the elevated highway, over the rooftops
 *   05 summit     the overlook — the car stops against the skyline
 *
 * Scroll velocity is heat: headlights flare, bloom breathes, embers
 * climb, the lens widens. Scrolling is never hijacked.
 */

import * as THREE from 'three';
import { clamp, damp, smoothstep, qs, qsa, watchMedia, env } from './utils.js';
import { ticker } from './engine/ticker.js';
import { buildDrivePath } from './scene/path.js';
import { createDrive } from './stage/drive.js';

const html = document.documentElement;
html.classList.add('arrival-live'); // JS owns arrival; cancel the CSS safety net

const params = new URLSearchParams(location.search);
const UP = new THREE.Vector3(0, 1, 0);

// Render-on-demand flags — declared before anything below can touch
// them (setReduced runs during module evaluation).
let dirty = true;
let lastRenderedY = -1;

/* ---- environment (live) ---- */
const forceReduced = params.has('reduced');
let reducedMotion = false;
let finePointer = env.finePointer();

const motionStatus = qs('#motion-status');
function setReduced(v) {
  reducedMotion = v || forceReduced;
  if (motionStatus) {
    motionStatus.textContent = reducedMotion
      ? `motion: reduced (${forceReduced ? 'forced' : 'system'})`
      : 'motion: full';
  }
  const hudEl = qs('#hud');
  if (hudEl) hudEl.style.display = reducedMotion ? 'none' : '';
  dirty = true;
}
setReduced(
  watchMedia('(prefers-reduced-motion: reduce)', (m) => {
    setReduced(m);
    if (reducedMotion) arrivalInstant();
  }).matches,
);
watchMedia('(pointer: fine)', (m) => (finePointer = m));

/* ---- the drive ---- */
const canvas = qs('#stage');
let drive = null;
try {
  drive = createDrive(canvas, { flip: params.has('flip') });
} catch (err) {
  console.error('[apex] WebGL unavailable, falling back to the CSS night', err);
}
if (!drive) html.classList.add('gl-dead');
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  html.classList.add('gl-dead');
});

const modelNote = qs('#model-note');
if (drive && modelNote) {
  drive.onCarSwap = (source) => {
    modelNote.hidden = source !== 'clay';
    dirty = true;
  };
}

/* ---- story zones → fractions → the road through the city ---- */
const zones = qsa('.zone');
let fractions = [0, 0.17, 0.34, 0.51, 0.68, 0.85, 1];
let maxScroll = 1;
let path = null;

function measureAndBuild() {
  maxScroll = Math.max(1, html.scrollHeight - window.innerHeight);
  fractions = zones.map((z) => clamp(z.offsetTop / maxScroll, 0, 1));
  fractions.push(1);
  path = buildDrivePath(fractions);
  drive?.setPath(path.spline, fractions);
}

/* ---- scroll → progress, velocity → heat (polled per frame) ---- */
const scroll = { y: window.scrollY, smoothY: window.scrollY, heat: 0, progress: 0 };
const override = { p: null, heat: null };

const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
window.addEventListener(
  'pointermove',
  (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  },
  { passive: true },
);

/* ---- arrival: dolly in as the copy rises ---- */
let drawT = -0.2;
let intro = 1;
const arrivalEls = qsa('[data-arrival]');

function arrivalPlay() {
  if (reducedMotion || window.scrollY > window.innerHeight * 0.3) {
    arrivalInstant();
    return;
  }
  arrivalEls.forEach((el, i) => {
    const anim = el.animate(
      [
        { opacity: 0, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 700, delay: 350 + i * 110, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'both' },
    );
    anim.addEventListener('finish', () => {
      el.removeAttribute('data-arrival');
      anim.cancel();
    });
  });
}

function arrivalInstant() {
  drawT = 10;
  intro = 0;
  arrivalEls.forEach((el) => el.removeAttribute('data-arrival'));
  dirty = true;
}

/* ---- the mark strikes, once ---- */
const mark = qs('.adc-mark');
if (mark) {
  setTimeout(() => {
    mark.classList.add('spark-strike');
    mark.addEventListener('animationend', () => mark.classList.remove('spark-strike'), {
      once: true,
    });
  }, 120);
}

/* ---- reveals (production idiom) ---- */
const revealEls = qsa('[data-reveal]');
if (revealEls.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.25, rootMargin: '0px 0px -8% 0px' },
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-in'));
}

const cue = qs('.hero-cue');

/* ---- HUD — the cluster; real values only ---- */
const hud = qs('#hud');
let hudClock = 0;
function updateHUD(dt, p) {
  if (!hud || reducedMotion) return;
  hudClock += dt;
  if (hudClock < 0.125) return;
  hudClock = 0;
  const kmh = Math.round(scroll.heat * 331);
  let gear = 'P';
  if (p > 0.015 && p < 0.985) {
    gear = String(1 + fractions.slice(1, 6).filter((f) => p >= f).length);
  }
  hud.textContent = `GEAR ${gear} · ${String(kmh).padStart(3, '0')} KM/H · APEX ${String(Math.round(p * 100)).padStart(2, '0')}%`;
}

/* ---- scratch vectors (no per-frame allocation) ---- */
const vCar = new THREE.Vector3();
const vTan = new THREE.Vector3();
const vRight = new THREE.Vector3();
const vUpB = new THREE.Vector3();
const vRightB = new THREE.Vector3();
const vEye = new THREE.Vector3();
const vLook = new THREE.Vector3();
const vTmp = new THREE.Vector3();
const vTmp2 = new THREE.Vector3();
const vCamUp = new THREE.Vector3();
const mBasis = new THREE.Matrix4();
const qCar = new THREE.Quaternion();

let bank = 0;
let prevDCar = null;

/* ---- per-frame master update ---- */
ticker.add((dt) => {
  scroll.y = window.scrollY;
  if (scroll.y > 40 && cue && !cue.classList.contains('is-hidden')) {
    cue.classList.add('is-hidden');
  }

  const prev = scroll.smoothY;
  scroll.smoothY = damp(scroll.smoothY, scroll.y, 4.6, dt);
  const vel = Math.abs(scroll.smoothY - prev) / Math.max(dt, 1e-4);
  const heatTarget = clamp(vel / 2400, 0, 1);
  scroll.heat = damp(scroll.heat, heatTarget, heatTarget > scroll.heat ? 6 : 0.85, dt);
  if (override.heat != null) scroll.heat = override.heat;
  if (reducedMotion) scroll.heat = 0;

  scroll.progress = override.p != null ? override.p : clamp(scroll.smoothY / maxScroll, 0, 1);
  const p = scroll.progress;
  const heat = scroll.heat;

  pointer.sx = damp(pointer.sx, pointer.x, 3.4, dt);
  pointer.sy = damp(pointer.sy, pointer.y, 3.4, dt);

  if (intro > 0) {
    drawT += dt;
    const t = clamp(drawT / 1.9, 0, 1);
    intro = 1 - (1 - Math.pow(1 - t, 3));
  }

  updateHUD(dt, p);
  if (!drive || !path) return;

  if (reducedMotion) {
    const moved = Math.abs(scroll.y - lastRenderedY) > 0.5;
    if (!moved && !dirty) return;
    lastRenderedY = scroll.y;
    dirty = false;
    scroll.smoothY = scroll.y;
  }

  /* ---- the car on the road ---- */
  const L = path.spline.length;
  const heroEnd = fractions[1] * 0.62;
  const summitStart = fractions[5] + (1 - fractions[5]) * 0.4;

  const wHero = 1 - smoothstep(0, heroEnd, p);
  const dCar = Math.min(6 * wHero + (p * L + 7.5) * (1 - wHero), L - 9);

  const at = path.spline.at(dCar);
  vCar.set(...at.pos);
  vTan.set(...at.tan).normalize();
  vRight.crossVectors(vTan, UP).normalize();

  const bankTarget = clamp(at.curv * 2.4, -0.3, 0.3) * (0.45 + heat * 0.9);
  bank = damp(bank, bankTarget, 5, dt);
  vUpB.copy(UP).multiplyScalar(Math.cos(bank)).addScaledVector(vRight, Math.sin(bank)).normalize();
  vRightB.crossVectors(vTan, vUpB).normalize();
  mBasis.makeBasis(vTan, vUpB, vRightB);
  qCar.setFromRotationMatrix(mBasis);

  const rollDelta = prevDCar == null ? 0 : clamp(dCar - prevDCar, -2, 2);
  prevDCar = dCar;

  /* ---- three poses, blended (v2's grammar) ---- */
  const wSummit = smoothstep(summitStart, summitStart + (1 - summitStart) * 0.5, p);

  // hero: front three-quarter, looking back up the street
  vTmp.copy(vCar).addScaledVector(vRight, 5.6).addScaledVector(vTan, 9.6);
  vTmp.y += 1.3;
  // chase: 10.5 back along the road
  const anchor = path.spline.at(Math.max(dCar - 10.5, 0));
  vTmp2.set(...anchor.pos);
  vTmp2.y += 2.15 + heat * 0.35;
  vEye.lerpVectors(vTmp2, vTmp, wHero);
  // summit: swings to the driver's side against the skyline
  vTmp.copy(vCar).addScaledVector(vTan, 8.6).addScaledVector(vRight, -6.4);
  vTmp.y += 1.6;
  vEye.lerp(vTmp, wSummit);

  // looks, same blend
  vTmp.copy(vCar).addScaledVector(vRight, 2.2);
  vTmp.y += 0.45; // hero look
  vTmp2.copy(vCar).addScaledVector(vTan, 3.0);
  vTmp2.y += 0.85; // chase look
  vLook.lerpVectors(vTmp2, vTmp, wHero);
  vTmp.copy(vCar).addScaledVector(vRight, 0.4);
  vTmp.y += 0.6; // summit look
  vLook.lerp(vTmp, wSummit);

  if (finePointer && !reducedMotion) {
    vEye.addScaledVector(vRight, pointer.sx * 0.7);
    vEye.y -= pointer.sy * 0.35;
    vLook.addScaledVector(vRight, pointer.sx * 1.1);
  }
  if (!reducedMotion && heat > 0.02) {
    const t = ticker.elapsed;
    vLook.x += Math.sin(t * 13.7) * 0.02 * heat;
    vLook.y += Math.sin(t * 17.3) * 0.016 * heat;
    vLook.z += Math.cos(t * 11.9) * 0.02 * heat;
  }

  // Arrival dolly — settle in toward the beauty shot.
  if (intro > 0.001) {
    vTmp.copy(vEye).sub(vCar).multiplyScalar(1 + intro * 0.5);
    vEye.copy(vCar).add(vTmp);
  }

  vCamUp.copy(UP).addScaledVector(vRight, bank * 0.4).normalize();

  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const fov = (aspect < 0.9 ? 62 : 50) + heat * 6 + intro * 2;

  drive.render({
    camPos: vEye,
    camTarget: vLook,
    camUp: vCamUp,
    fov,
    carPos: vCar,
    carQuat: qCar,
    rollDelta: reducedMotion ? 0 : rollDelta,
    heat,
    time: reducedMotion ? 0 : ticker.elapsed,
    reduced: reducedMotion,
  });

  if (!canvas.classList.contains('is-live')) canvas.classList.add('is-live');
});

/* ---- resize ---- */
function fullRebuild() {
  if (drive) {
    drive.resize(window.innerWidth, window.innerHeight, env.dpr(1.75));
  }
  measureAndBuild();
  dirty = true;
}

let resizeT = 0;
window.addEventListener(
  'resize',
  () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(fullRebuild, 140);
  },
  { passive: true },
);
document.fonts?.ready.then(() => {
  measureAndBuild();
  dirty = true;
});

/* ---- debug handle (verification + tuning) ---- */
window.__apex = Object.freeze({
  freeze(p) {
    override.p = clamp(p, 0, 1);
    dirty = true;
  },
  unfreeze() {
    override.p = null;
    dirty = true;
  },
  heat(v) {
    override.heat = v == null ? null : clamp(v, 0, 1);
  },
  step(dt = 1 / 60, n = 1) {
    for (let i = 0; i < n; i++) ticker.step(dt);
  },
  probe(p) {
    const L = path?.spline.length ?? 0;
    return { L, fractions: [...fractions], car: drive?.carSource };
  },
  get state() {
    return {
      progress: scroll.progress,
      heat: scroll.heat,
      intro,
      car: drive?.carSource ?? 'none',
    };
  },
});

/* ---- go ---- */
fullRebuild();
ticker.start();
arrivalPlay();

if (params.has('p')) {
  const p = clamp(parseFloat(params.get('p')) || 0, 0, 1);
  window.scrollTo({ top: p * maxScroll, behavior: 'instant' });
  arrivalInstant();
}
