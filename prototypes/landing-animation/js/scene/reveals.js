/**
 * Reveal — scroll-entry choreography, and the conviction's gradient
 * sweep.
 *
 * Reveals are IntersectionObserver-driven and one-way: an element
 * that has entered stays entered (re-animating on every pass reads
 * as needy). The actual motion lives in CSS (`.is-in`), so reveals
 * cost nothing per frame.
 *
 * The sweep is scrub-tied: your own scroll drives the ember
 * gradient across the emphasized phrase, once, one-way — then it
 * stays lit.
 */

import { qsa } from '../utils.js';
import { viewProgress } from '../interaction/scroller.js';

export function initReveals({ settings, reduced }) {
  const els = qsa('[data-reveal]');

  const revealAll = () => els.forEach((el) => el.classList.add('is-in'));

  let io = null;
  if (!settings.layers.reveals || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    // A masked line sits fully outside its overflow:hidden wrapper until
    // it reveals, so its own intersection area is zero forever. Observe
    // the mask (whose geometry is stable) and reveal the line through it.
    const targetOf = new Map();
    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            targetOf.get(entry.target)?.classList.add('is-in');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -8% 0px' },
    );
    els.forEach((el) => {
      const sentinel = el.classList.contains('line-inner')
        ? el.closest('.line-mask') || el
        : el;
      targetOf.set(sentinel, el);
      io.observe(sentinel);
    });
  }

  /* ---- Gradient sweep ---- */
  const statement = document.querySelector('[data-sweep-progress]');
  let sweep = null;
  let sweepValue = 0;
  let sweepDone = false;

  if (statement) {
    sweep = viewProgress(statement, { from: 0.72, to: 0.18 });
  }

  function update() {
    if (!statement || sweepDone) return;
    if (reduced()) {
      // Reduced motion: the phrase arrives already lit.
      statement.style.setProperty('--sweep-p', '1');
      sweepDone = true;
      return;
    }
    const target = sweep.value();
    // One-way latch — the light never un-sweeps.
    if (target > sweepValue + 0.004) {
      sweepValue = target;
      statement.style.setProperty('--sweep-p', sweepValue.toFixed(3));
      if (sweepValue >= 0.999) sweepDone = true;
    }
  }

  return {
    update,
    revealAll,
    remeasure() {
      sweep?.remeasure();
    },
    stop() {
      io?.disconnect();
    },
  };
}
