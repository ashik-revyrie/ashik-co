/**
 * Motion primitives: easing curves, a cubic-bezier solver (so JS
 * timelines hit exactly the same curves the CSS transitions use),
 * and a ticker-driven tween/timeline pair for choreography.
 */

import { ticker } from './ticker.js';
import { clamp } from '../utils.js';

/* ---- Analytic eases ---- */
export const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ---- Cubic-bezier solver (CSS-compatible) ---- */
export function cubicBezier(x1, y1, x2, y2) {
  const ax = 3 * x1 - 3 * x2 + 1;
  const bx = 3 * x2 - 6 * x1;
  const cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1;
  const by = 3 * y2 - 6 * y1;
  const cy = 3 * y1;

  const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t) => ((ay * t + by) * t + cy) * t;
  const sampleDX = (t) => (3 * ax * t + 2 * bx) * t + cx;

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    // Newton-Raphson, falls back to bisection when the slope dies.
    let t = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleDX(t);
      if (Math.abs(dx) < 1e-6) break;
      t -= (sampleX(t) - x) / dx;
    }
    if (t < 0 || t > 1 || Math.abs(sampleX(t) - x) > 1e-4) {
      let lo = 0;
      let hi = 1;
      t = x;
      for (let i = 0; i < 24; i++) {
        const cur = sampleX(t);
        if (Math.abs(cur - x) < 1e-5) break;
        if (cur < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
    }
    return sampleY(clamp(t, 0, 1));
  };
}

/* Brand curves — identical to the CSS custom properties. */
export const easeIgnite = cubicBezier(0.2, 0, 0, 1);
export const easeSettle = cubicBezier(0.33, 0, 0.15, 1);

/**
 * Critically damped spring — no overshoot by construction. Used
 * where a target moves continuously (tilt, magnetism) and a plain
 * tween would fight the input.
 */
export class Spring {
  constructor(value = 0, lambda = 10) {
    this.value = value;
    this.target = value;
    this.lambda = lambda;
  }

  update(dt) {
    this.value += (this.target - this.value) * (1 - Math.exp(-this.lambda * dt));
    return this.value;
  }

  jump(v) {
    this.value = v;
    this.target = v;
  }
}

/**
 * tween — single animated value 0→1 through `ease`, driven by the
 * shared ticker (so it pauses with the tab and obeys time scale).
 */
export function tween({ delay = 0, duration = 0.6, ease = easeIgnite, update, complete }) {
  let t = -delay;
  let done = false;

  const off = ticker.add((dt) => {
    if (done) return;
    t += dt;
    if (t < 0) return;
    const p = duration <= 0 ? 1 : clamp(t / duration, 0, 1);
    update?.(ease(p));
    if (p >= 1) {
      done = true;
      off();
      complete?.();
    }
  });

  return {
    cancel() {
      done = true;
      off();
    },
    finish() {
      if (done) return;
      done = true;
      off();
      update?.(1);
      complete?.();
    },
  };
}

/** A set of tweens managed as one unit (the arrival choreography). */
export function timeline(entries) {
  let live = [];
  let pending = 0;
  let onDone = null;

  return {
    play({ complete } = {}) {
      this.cancel();
      onDone = complete || null;
      pending = entries.length;
      live = entries.map((entry) =>
        tween({
          ...entry,
          complete: () => {
            entry.complete?.();
            pending -= 1;
            if (pending === 0) onDone?.();
          },
        }),
      );
    },
    /** Snap every entry to its final state (reduced motion / replay reset). */
    finish() {
      live.forEach((t) => t.finish());
      live = [];
    },
    cancel() {
      live.forEach((t) => t.cancel());
      live = [];
      pending = 0;
    },
  };
}
