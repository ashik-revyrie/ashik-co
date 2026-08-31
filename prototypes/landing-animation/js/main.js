/**
 * First Light — boot + per-frame orchestration.
 *
 * The thesis of the piece: YOU CARRY THE FIRE.
 *   · arrival — the ADC mark's spark strikes, and the key light
 *     travels out of the monogram into the room (the match-strike)
 *   · scroll — velocity is friction: the light brightens, stretches
 *     like a carried lantern, and embers rise; rest cools it
 *   · pointer — a torch: it warms headline glyphs, reveals the
 *     drafting hairlines, wakes card sheens before arrival
 *   · telemetry — a live logbook chip of real engine values
 *
 * Frame order (one rAF, see engine/ticker.js):
 *   1. pointer smoothing          (interaction/pointer.js)
 *   2. scroll damping + heat      (interaction/scroller.js)
 *   3. camera + depth + frame     (scene/depth.js)
 *   4. tilt/sheens, magnetism     (interaction/*.js)
 *   5. type heat                  (interaction/typeheat.js)
 *   6. sweep scrub                (scene/reveals.js)
 *   7. light-field draw           (scene/lightfield.js)
 *
 * Reduced motion is a first-class path: the page arrives composed,
 * heat/embers/grid/type-heat stay off, the light field renders
 * static frames that track scroll, and telemetry hides.
 */

import { qs, watchMedia } from './utils.js';
import { settings, subscribe, applyCssBindings } from './settings.js';
import { ticker } from './engine/ticker.js';
import { timeline, easeOutExpo, easeIgnite } from './engine/motion.js';
import { pointer, initPointer } from './interaction/pointer.js';
import { scroll, initScroller } from './interaction/scroller.js';
import { initTilt } from './interaction/tilt.js';
import { initMagnetic } from './interaction/magnetic.js';
import { initTypeHeat } from './interaction/typeheat.js';
import { initSparks } from './interaction/sparks.js';
import { createLightfield } from './scene/lightfield.js';
import { initDepth } from './scene/depth.js';
import { initReveals } from './scene/reveals.js';
import { initPanel } from './panel/panel.js';

const html = document.documentElement;
html.classList.add('arrival-live'); // JS owns arrival; cancel the CSS safety net.

/* ---- environment (live) ---- */
let reducedMotion = false;
let finePointer = false;

// ?reduced=1 previews the reduced-motion design without OS settings.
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
  if (reducedMotion) arrivalInstant();
}).matches);

const fineMq = watchMedia('(pointer: fine)', (m) => (finePointer = m));
finePointer = fineMq.matches;

const reduced = () => reducedMotion;
const presence = () => finePointer && !reducedMotion;

/* ---- core systems ---- */
applyCssBindings();
ticker.setTimeScale(settings.speed);

initPointer(ticker.add.bind(ticker));
const scroller = initScroller(ticker.add.bind(ticker), {
  instant: reduced,
  heatGain: () => settings.heatGain,
});

const canvas = qs('#lightfield');
const field = createLightfield(canvas);
if (!field) html.classList.add('lf-dead');

const bloom = { value: 0 };
const depth = initDepth({
  settings,
  allowPointer: presence,
  bloom: () => bloom.value,
});
const reveals = initReveals({ settings, reduced });
const tilt = initTilt({ settings, enabled: presence });
const magnetic = initMagnetic({ settings, enabled: presence });
const typeHeat = initTypeHeat({ settings, enabled: presence });
initSparks({ enabled: () => !reducedMotion });

/* ---- arrival: the match-strike ----
   The mark appears and its spark flares; the light leaves the
   monogram and glides to its resting place while the type rises. */
const mark = qs('.adc-mark');
const arrivalEls = [
  { el: qs('.site-head'), delay: 0.05, duration: 0.5, rise: 0, ease: easeIgnite },
  { el: qs('.hero-kicker'), delay: 0.68, duration: 0.7, rise: 14, ease: easeIgnite },
  { el: qs('.hero-heading .line-mask:nth-child(1) .line-inner'), delay: 0.85, duration: 1.05, line: true, ease: easeOutExpo },
  { el: qs('.hero-heading .line-mask:nth-child(2) .line-inner'), delay: 1.0, duration: 1.05, line: true, ease: easeOutExpo },
  { el: qs('.hero-sub'), delay: 1.28, duration: 0.75, rise: 14, ease: easeIgnite },
  { el: qs('.hero-ctas'), delay: 1.44, duration: 0.7, rise: 12, ease: easeIgnite },
  { el: qs('.hero-cue'), delay: 1.68, duration: 0.9, rise: 0, ease: easeIgnite },
].filter((e) => e.el);

function strike() {
  if (!mark) return;
  mark.classList.remove('spark-strike');
  // Restart the flare cleanly on replay.
  void mark.getBoundingClientRect().width;
  mark.classList.add('spark-strike');
  mark.addEventListener(
    'animationend',
    () => mark.classList.remove('spark-strike'),
    { once: true },
  );
}

const arrival = timeline([
  { delay: 0.1, duration: 0.01, update: () => {}, complete: strike },
  {
    // The light leaves the mark: bloom drives both the travel and
    // the expansion inside the shader (first light ≤ 1.2s).
    delay: 0.12,
    duration: 1.15,
    ease: easeIgnite,
    update: (v) => (bloom.value = v),
  },
  ...arrivalEls.map((cfg) => ({
    delay: cfg.delay,
    duration: cfg.duration,
    ease: cfg.ease,
    update: (v) => {
      cfg.el.style.opacity = v.toFixed(3);
      cfg.el.style.translate = cfg.line
        ? `0 ${((1 - v) * 108).toFixed(2)}%`
        : `0 ${((1 - v) * cfg.rise).toFixed(2)}px`;
    },
    complete: () => {
      cfg.el.removeAttribute('data-arrival');
      cfg.el.style.opacity = '';
      cfg.el.style.translate = '';
    },
  })),
]);

function arrivalPlay() {
  if (reducedMotion) {
    arrivalInstant();
    return;
  }
  // Deep links land mid-page: no theatre, just light.
  if (window.scrollY > scroll.vh * 0.5) {
    arrivalInstant();
    return;
  }
  arrival.play();
}

function arrivalInstant() {
  arrival.cancel();
  bloom.value = 1;
  for (const cfg of arrivalEls) {
    cfg.el.removeAttribute('data-arrival');
    cfg.el.style.opacity = '';
    cfg.el.style.translate = '';
  }
}

function arrivalReplay() {
  if (reducedMotion) return;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  bloom.value = 0;
  for (const cfg of arrivalEls) {
    cfg.el.style.opacity = '0';
    cfg.el.style.translate = cfg.line ? '0 108%' : '0 14px';
  }
  // Let the scroll settle a beat before the light strikes again.
  setTimeout(() => arrival.play(), 350);
}

/* ---- telemetry: the logbook, live ---- */
const telemetry = qs('#telemetry');
let telemetryClock = 0;

// The chip yields while the footer (the other logbook) is on screen.
const foot = qs('.site-foot');
if (foot && 'IntersectionObserver' in window) {
  new IntersectionObserver(
    ([entry]) => html.classList.toggle('footer-in-view', entry.isIntersecting),
  ).observe(foot);
}

function updateTelemetry(dt) {
  if (!telemetry || reducedMotion || !settings.layers.telemetry) return;
  telemetryClock += dt;
  if (telemetryClock < 0.25) return;
  telemetryClock = 0;
  const heat = Math.round(scroll.heat * 100);
  const depthPct = Math.round(Math.min(1, Math.max(0, scroll.progress)) * 100);
  telemetry.textContent =
    `heat ${String(heat).padStart(2, '0')}% · depth ${String(depthPct).padStart(2, '0')}% · ${Math.round(ticker.fps)} fps`;
}

/* ---- per-frame master update ---- */
let lfDirty = true; // reduced-motion renders only when something changed
let lastRenderedScroll = -1;

ticker.add((dt, elapsed) => {
  depth.update(dt, elapsed);
  tilt.update(dt);
  magnetic.update(dt);
  typeHeat.update(dt, elapsed);
  reveals.update();
  updateTelemetry(dt);

  if (!field || field.dead || !settings.layers.lightfield) return;

  if (reducedMotion) {
    const moved = Math.abs(scroll.smoothY - lastRenderedScroll) > 0.5;
    if (!moved && !lfDirty) return;
    lastRenderedScroll = scroll.smoothY;
    lfDirty = false;
  }

  field.render({
    time: reducedMotion ? 0 : elapsed,
    scroll: scroll.progress,
    pointerX: pointer.x,
    pointerY: pointer.y,
    energy: pointer.energy,
    bloom: bloom.value,
    glow: settings.glow,
    soft: settings.soft,
    dark: settings.darkness,
    drift: reducedMotion ? 0 : settings.camera,
    par: presence() && settings.layers.pointerParallax ? settings.parallax : 0,
    cursor: presence() && settings.layers.cursorLight ? 1 : 0,
    heat: scroll.heat,
    stretch: scroll.stretch,
    grid: presence() && settings.layers.grid ? 1 : 0,
    embers: !reducedMotion && settings.layers.embers ? 1 : 0,
  });

  if (!canvas.classList.contains('is-live')) canvas.classList.add('is-live');
});

/* ---- settings side effects ---- */
subscribe((s, key) => {
  lfDirty = true;
  if (key === 'speed' || key === '*') ticker.setTimeScale(s.speed);
  if (key === 'tilt' && !s.layers.tilt) tilt.release();
  if (key === 'reveals' && !s.layers.reveals) reveals.revealAll();
  if (key === 'lightfield' || key === '*') {
    canvas.classList.toggle('is-live', s.layers.lightfield && !!field && !field.dead);
  }
});

/* ---- resize ---- */
let resizeT = 0;
window.addEventListener(
  'resize',
  () => {
    field?.resize();
    lfDirty = true;
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      scroller.measure();
      reveals.remeasure();
      depth.measureFrame();
    }, 120);
  },
  { passive: true },
);
document.fonts?.ready.then(() => {
  reveals.remeasure();
  depth.measureFrame();
});

/* ---- panel + dev handle ---- */
initPanel({ actions: { replay: arrivalReplay } });

// Read-only handle for poking the engine from the console.
window.__firstlight = Object.freeze({ scroll, settings, ticker });

/* ---- go ---- */
ticker.start();
arrivalPlay();
