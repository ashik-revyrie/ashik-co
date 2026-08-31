/**
 * Type heat — headline glyphs catch warmth from the cursor.
 *
 * Each letter of a [data-heat-text] line is split into a .ch span
 * carrying a .ch-hot twin: the same glyph in the next temperature
 * up (off-white heats to ember, the ember line heats to gold),
 * positioned exactly on top. Per frame, letters near the pointer
 * raise their twin's opacity with a fast attack and a soft decay,
 * so warmth trails your hand and cools behind it.
 *
 * Cost model: opacity-only writes on ~35 small composited spans,
 * dirty-checked, and only while the pointer is inside the hero.
 * Rects are re-measured at most every 400ms (reads batched before
 * any write). Accessibility: the headline keeps its full text as an
 * aria-label; split lines are aria-hidden.
 */

import { clamp, damp, qsa } from '../utils.js';
import { pointer } from './pointer.js';

const RADIUS = 150; // px of warmth around the cursor
const REMEASURE_MS = 400;

export function initTypeHeat({ settings, enabled }) {
  const lines = qsa('[data-heat-text]');
  if (!lines.length) return { update() {} };

  // Label the heading with its readable text, then split to glyphs.
  const heading = lines[0].closest('h1, h2, p') || lines[0].parentElement;
  if (heading && !heading.getAttribute('aria-label')) {
    heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());
  }

  // The ember line's gradient is re-carried as per-letter solid
  // colours (background-clip:text does not survive the split).
  const EMBER = [255, 107, 43];
  const GOLD = [255, 178, 94];
  const lerpColor = (a, b, t) =>
    `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;

  const chars = [];
  for (const line of lines) {
    const isEmber = line.classList.contains('line-ember');
    const text = line.textContent;
    line.textContent = '';
    line.setAttribute('aria-hidden', 'true');
    if (isEmber) line.classList.add('is-split');

    const frag = document.createDocumentFragment();
    const lineSpans = [];
    for (const ch of text) {
      if (ch === ' ') {
        frag.append(' ');
        continue;
      }
      const span = document.createElement('span');
      span.className = 'ch';
      const hot = document.createElement('span');
      hot.className = 'ch-hot';
      hot.textContent = ch;
      span.append(hot, ch);
      frag.append(span);
      lineSpans.push(span);
      chars.push({ el: span, hot, x: 0, y: 0, o: 0, target: 0 });
    }
    if (isEmber) {
      lineSpans.forEach((s, i) => {
        s.style.color = lerpColor(EMBER, GOLD, i / Math.max(1, lineSpans.length - 1));
      });
    }
    line.append(frag);
  }

  const hero = document.querySelector('.hero');
  let inside = false;
  let lastMeasure = -1e9;
  let anyWarm = false;

  hero?.addEventListener('pointerenter', () => (inside = true));
  hero?.addEventListener('pointerleave', () => (inside = false));

  function measure() {
    for (const c of chars) {
      const r = c.el.getBoundingClientRect();
      c.x = r.left + r.width / 2;
      c.y = r.top + r.height / 2;
    }
  }

  function update(dt, elapsed) {
    const on = enabled() && settings.layers.typeHeat;
    const active = on && inside && pointer.active;

    if (!active && !anyWarm) return;

    // Batched reads first (at most every 400ms), then writes only.
    if (active && elapsed - lastMeasure > REMEASURE_MS / 1000) {
      lastMeasure = elapsed;
      measure();
    }

    anyWarm = false;
    for (const c of chars) {
      if (active) {
        const dx = pointer.px - c.x;
        const dy = pointer.py - c.y;
        const d = Math.hypot(dx, dy);
        const t = clamp(1 - d / RADIUS, 0, 1);
        c.target = t * t * 0.95;
      } else {
        c.target = 0;
      }

      // Warms quickly under the hand, cools slowly behind it.
      c.o = damp(c.o, c.target, c.target > c.o ? 14 : 3.5, dt);
      if (c.o < 0.005 && c.target === 0) {
        if (c.hot.style.opacity !== '') {
          c.hot.style.opacity = '';
        }
        continue;
      }
      anyWarm = true;
      c.hot.style.opacity = c.o.toFixed(3);
    }
  }

  return { update };
}
