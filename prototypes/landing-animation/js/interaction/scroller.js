/**
 * Scroll state. Scrolling itself stays native — the scrollbar, the
 * keyboard, and assistive tech are untouched (no hijacking, no
 * Lenis). What the *animations* read is a damped copy of scrollY,
 * which is where the cinematic lag comes from: the page arrives
 * instantly, the light takes a breath to follow.
 *
 * HEAT — the prototype's signature mechanic. Scroll velocity is
 * friction: moving heats the room (heat rises fast), resting cools
 * it (heat decays slowly, embers linger a moment). STRETCH is the
 * lantern streak — the light elongates along its path while it
 * travels, and relaxes when you stop.
 */

import { clamp, damp } from '../utils.js';

export const scroll = {
  y: 0, //        raw scrollY, updated per frame
  smoothY: 0, //  damped copy — what animations read
  progress: 0, // smoothed page progress 0…1
  heat: 0, //     scroll friction, 0…1
  stretch: 0, //  lantern streak, 0…0.55
  max: 1,
  vh: 1,
};

export function initScroller(tickerAdd, { instant = () => false, heatGain = () => 1 } = {}) {
  const measure = () => {
    scroll.vh = window.innerHeight;
    scroll.max = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
  };

  measure();
  scroll.y = window.scrollY;
  scroll.smoothY = scroll.y;
  scroll.progress = scroll.y / scroll.max;

  window.addEventListener('resize', measure, { passive: true });
  // Fonts swapping in can change document height.
  document.fonts?.ready.then(measure);

  let prevSmooth = scroll.smoothY;

  tickerAdd((dt) => {
    scroll.y = window.scrollY;

    if (instant()) {
      // Reduced motion: no trailing, no heat — positions track scroll
      // exactly and the room stays calm.
      scroll.smoothY = scroll.y;
      scroll.heat = 0;
      scroll.stretch = 0;
      prevSmooth = scroll.smoothY;
      scroll.progress = scroll.smoothY / scroll.max;
      return;
    }

    scroll.smoothY = damp(scroll.smoothY, scroll.y, 4.2, dt);
    // Snap the last fraction of a pixel so the page truly settles.
    if (Math.abs(scroll.smoothY - scroll.y) < 0.05) scroll.smoothY = scroll.y;
    scroll.progress = scroll.smoothY / scroll.max;

    // Friction → heat. Velocity is read from the smoothed value so a
    // single wheel tick warms gently and a long scroll builds.
    const vel = dt > 0 ? (scroll.smoothY - prevSmooth) / dt : 0;
    prevSmooth = scroll.smoothY;
    const speed = Math.abs(vel);

    const heatTarget = clamp((speed / 2200) * heatGain(), 0, 1);
    // Fast attack, slow cooling — embers linger about two seconds.
    scroll.heat = damp(scroll.heat, heatTarget, heatTarget > scroll.heat ? 6 : 0.9, dt);

    const stretchTarget = clamp(speed / 3200, 0, 0.55);
    scroll.stretch = damp(scroll.stretch, stretchTarget, stretchTarget > scroll.stretch ? 8 : 2.5, dt);
  });

  return { measure };
}

/**
 * Progress of an element through the viewport, 0 when its top edge
 * is at `from`×vh, 1 at `to`×vh. Rect is cached in document space —
 * call `remeasure()` on resize, not per frame.
 */
export function viewProgress(el, { from = 0.85, to = 0.35 } = {}) {
  let top = 0;

  const remeasure = () => {
    const r = el.getBoundingClientRect();
    top = r.top + window.scrollY;
  };
  remeasure();

  return {
    remeasure,
    /** Uses smoothed scroll — call from the ticker. */
    value() {
      const viewTop = top - scroll.smoothY;
      const start = scroll.vh * from;
      const end = scroll.vh * to;
      return Math.min(1, Math.max(0, (viewTop - start) / (end - start)));
    },
  };
}
