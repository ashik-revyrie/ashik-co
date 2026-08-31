/**
 * Magnetism — a ≤6px pull toward the pointer on at most two
 * elements per page (here: the primary CTA and the mail link).
 * Enough to feel the interface lean in; never enough to chase.
 */

import { damp } from '../utils.js';
import { pointer } from './pointer.js';

const RADIUS = 110; // px of influence around the element centre
const MAX_PULL = 6;

export function initMagnetic({ settings, enabled }) {
  const els = [...document.querySelectorAll('[data-magnetic]')].map((el) => ({
    el,
    x: 0,
    y: 0,
    idle: true,
  }));

  function update(dt) {
    const on = enabled() && settings.layers.magnetic;

    for (const m of els) {
      let wantX = 0;
      let wantY = 0;

      if (on && pointer.active) {
        // One rect read per frame per magnet; both magnets sit in
        // sections without layout churn, so this stays cheap and
        // correct under scroll (cached rects would drift).
        const r = m.el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = pointer.px - cx;
        const dy = pointer.py - cy;
        const dist = Math.hypot(dx, dy);

        if (dist < RADIUS + Math.max(r.width, r.height) / 2) {
          const strength = Math.max(0, 1 - dist / (RADIUS * 2.2));
          wantX = Math.max(-MAX_PULL, Math.min(MAX_PULL, dx * strength * 0.28));
          wantY = Math.max(-MAX_PULL, Math.min(MAX_PULL, dy * strength * 0.28));
          m.idle = false;
        }
      }

      if (m.idle) continue;

      // Leans in quickly, settles home softly.
      const lam = wantX || wantY ? 11 : 5.5;
      m.x = damp(m.x, wantX, lam, dt);
      m.y = damp(m.y, wantY, lam, dt);
      m.el.style.transform = `translate3d(${m.x.toFixed(2)}px, ${m.y.toFixed(2)}px, 0)`;

      if (!wantX && !wantY && Math.abs(m.x) < 0.05 && Math.abs(m.y) < 0.05) {
        m.idle = true;
        m.el.style.transform = '';
      }
    }
  }

  return { update };
}
