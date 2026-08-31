/**
 * FIREKEEPER — boot + per-frame orchestration.
 *
 * The premise: there is no page. You stand in the dark at a fire
 * you never see, and the six chapters of this site stand around
 * you. One value — your heading — decides what exists. Whatever
 * you face, you light.
 *
 * Frame order (one rAF, engine/ticker.js):
 *   1. round physics (flywheel yaw, detents, station transforms)
 *   2. HUD (needle, bearing)
 *   3. flare / kindle damping
 *   4. hearth draw (glow · beam · embers · compass rose)
 *
 * Reduced motion: the round becomes a quiet crossfade slideshow —
 * same content, same order, buttons and keys, no theatre.
 * No JavaScript: the document reads top to bottom, fully lit.
 */

import { clamp, damp, qs, watchMedia } from './utils.js';
import { ticker } from './engine/ticker.js';
import { tween, easeSettle, easeIgnite } from './engine/motion.js';
import { createHearth } from './scene/hearth.js';
import { createRound } from './scene/carousel.js';
import { initInput } from './interaction/input.js';
import { initSparks } from './interaction/sparks.js';
import { initHud } from './hud.js';

const TAU = Math.PI * 2;
const html = document.documentElement;
html.classList.add('round-live'); // JS owns the room; cancel the CSS safety net.

/* ---- environment ---- */
let reducedMotion = false;
const forceReduced = new URLSearchParams(location.search).has('reduced');
const motionStatus = qs('#motion-status');

function setReduced(v) {
  reducedMotion = v || forceReduced;
  if (motionStatus) {
    motionStatus.textContent = reducedMotion
      ? `motion: reduced (${forceReduced ? 'forced' : 'system'})`
      : 'motion: full';
  }
}
setReduced(watchMedia('(prefers-reduced-motion: reduce)', (m) => {
  setReduced(m);
  if (reducedMotion) arriveInstant();
}).matches);

const reduced = () => reducedMotion;

/* ---- systems ---- */
const stage = qs('#round');
const canvas = qs('#hearth');
const hearth = createHearth(canvas);
if (!hearth) html.classList.add('hearth-dead');

const round = createRound({ reduced });

const hint = qs('#hint');
initInput({
  stage,
  round,
  reduced,
  onFirstTurn: () => hint?.classList.add('is-spent'),
});

/* ---- the fire's moods ---- */
const boot = { v: 0 };
let flare = 0;
let flareTarget = 0;
let kindled = 0;
let kindledOn = false;
let noteUntil = 0;

const mail = qs('.invite-mail');
mail?.addEventListener('pointerenter', () => (flareTarget = 1));
mail?.addEventListener('pointerleave', () => (flareTarget = 0));
mail?.addEventListener('focusin', () => (flareTarget = 1));
mail?.addEventListener('focusout', () => (flareTarget = 0));
initSparks({ enabled: () => !reducedMotion });

const hud = initHud({
  round,
  reduced,
  note: () => (ticker.elapsed < noteUntil ? 'full circle — the room is yours' : null),
});

/* ---- arrival: the fire wakes, the rose is drawn, you face 000° ---- */
const mark = qs('.adc-mark');

function strike() {
  if (!mark) return;
  mark.classList.add('spark-lit');
  setTimeout(() => mark.classList.remove('spark-lit'), 1400);
}

function arrive() {
  if (reducedMotion) {
    arriveInstant();
    return;
  }
  stage.style.opacity = '0';
  tween({ delay: 0.15, duration: 2.1, ease: easeSettle, update: (v) => (boot.v = v) });
  tween({ delay: 0.3, duration: 0.01, update: () => {}, complete: strike });
  tween({
    delay: 0.55,
    duration: 1.3,
    ease: easeIgnite,
    update: (v) => (stage.style.opacity = v.toFixed(3)),
    complete: () => (stage.style.opacity = ''),
  });
  tween({ delay: 1.7, duration: 0.01, update: () => {}, complete: () => html.classList.add('arrived') });
}

function arriveInstant() {
  boot.v = 1;
  stage.style.opacity = '';
  html.classList.add('arrived');
}

/* ---- per-frame ---- */
let rmDirty = true;
let lastRmYaw = 1e9;

ticker.add((dt) => {
  round.update(dt);
  hud.update(dt);

  flare = damp(flare, flareTarget, flareTarget > flare ? 6 : 2.2, dt);
  kindled = damp(kindled, kindledOn ? 1 : 0, 1.4, dt);

  // A full circle kindles the room, once.
  if (!kindledOn && round.state.travelled >= TAU) {
    kindledOn = true;
    noteUntil = ticker.elapsed + 2.8;
  }

  if (!hearth || hearth.dead) return;

  if (reducedMotion) {
    if (!rmDirty && Math.abs(round.state.yaw - lastRmYaw) < 0.001) return;
    lastRmYaw = round.state.yaw;
    rmDirty = false;
  }

  hearth.render({
    time: reducedMotion ? 0 : ticker.elapsed,
    yaw: round.state.yaw,
    vel: round.state.stir,
    lean: reducedMotion ? 0 : round.state.lean,
    boot: boot.v,
    flare,
    kindled,
    rose: 1,
  });

  if (!canvas.classList.contains('is-live')) canvas.classList.add('is-live');
});

/* ---- resize ---- */
window.addEventListener('resize', () => {
  hearth?.resize();
  rmDirty = true;
}, { passive: true });

/* ---- dev handle ---- */
window.__firekeeper = Object.freeze({ round: round.state, ticker });

/* ---- go ---- */
ticker.start();
arrive();
