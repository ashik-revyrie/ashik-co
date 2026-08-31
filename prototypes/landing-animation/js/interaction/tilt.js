/**
 * Card light + tilt.
 *
 * Proximity: each card's sheen — a warm patch inside it — wakes
 * before the pointer arrives, glowing at the edge nearest your
 * light and brightening as you approach (light responding to
 * presence, never leading it). On hover the card leans toward the
 * cursor (≤ a few degrees), lifts a hair's breadth, and the sheen
 * tracks under your hand.
 *
 * Warm physics, asymmetric on purpose: attack is quick (the card
 * notices you), release is soft (it settles, never springs back).
 * Everything is transform/opacity on composited layers.
 */

import { clamp, damp, mapRange } from '../utils.js';
import { pointer } from './pointer.js';
import { scroll } from './scroller.js';

const MAX_TILT = 3.2; // degrees at depth 1 (settings.depth scales, capped ×2)
const LIFT = 1.012;
const REACH = 340; // px at which a card first feels the light

export function initTilt({ settings, enabled }) {
  const cards = [...document.querySelectorAll('[data-tilt]')].map((el) => ({
    el,
    sheen: el.querySelector('.card-sheen'),
    docTop: 0,
    docLeft: 0,
    w: 1,
    h: 1,
    hover: false,
    nx: 0,
    ny: 0,
    rx: 0,
    ry: 0,
    s: 1,
    o: 0, // sheen opacity (JS-owned)
    sx: 0,
    sy: 0,
    idle: true,
  }));

  function measure() {
    for (const card of cards) {
      const r = card.el.getBoundingClientRect();
      card.docTop = r.top + window.scrollY;
      card.docLeft = r.left;
      card.w = r.width;
      card.h = r.height;
    }
  }
  measure();
  window.addEventListener('resize', () => setTimeout(measure, 150), { passive: true });
  document.fonts?.ready.then(measure);

  for (const card of cards) {
    card.el.addEventListener('pointerenter', (e) => {
      if (!enabled() || !settings.layers.tilt) return;
      card.hover = true;
      card.idle = false;
      card.el.classList.add('is-lit');
      move(card, e);
    });

    card.el.addEventListener('pointermove', (e) => move(card, e), {
      passive: true,
    });

    card.el.addEventListener('pointerleave', () => {
      card.hover = false;
      card.el.classList.remove('is-lit');
    });
  }

  function move(card, e) {
    if (!card.hover) return;
    const top = card.docTop - scroll.smoothY;
    card.nx = ((e.clientX - card.docLeft) / card.w) * 2 - 1;
    card.ny = ((e.clientY - top) / card.h) * 2 - 1;
  }

  function update(dt) {
    const on = enabled() && settings.layers.tilt;
    const amp = Math.min(settings.depth, 2) * MAX_TILT;
    const glow = settings.glow;

    for (const card of cards) {
      // --- proximity (runs even without hover: the light reaches out) ---
      let prox = 0;
      let px = 0;
      let py = 0;
      if (on && pointer.active) {
        const top = card.docTop - scroll.smoothY;
        // Skip cards far off-screen.
        if (top < scroll.vh + REACH && top + card.h > -REACH) {
          px = pointer.px - card.docLeft;
          py = pointer.py - top;
          const dx = Math.max(0, Math.max(-px, px - card.w));
          const dy = Math.max(0, Math.max(-py, py - card.h));
          const dist = Math.hypot(dx, dy);
          prox = card.hover ? 1 : mapRange(dist, REACH, 40, 0, 1);
        }
      }

      const wantO = (card.hover ? 0.9 : prox * 0.5) * glow;
      if (!card.idle || wantO > 0.005) card.idle = false;

      if (card.idle) continue;

      const wantRx = card.hover ? -card.ny * amp : 0;
      const wantRy = card.hover ? card.nx * amp : 0;
      const wantS = card.hover ? LIFT : 1;
      // Fast attack (λ12), soft decay (λ5).
      const lam = card.hover ? 12 : 5;

      card.rx = damp(card.rx, wantRx, lam, dt);
      card.ry = damp(card.ry, wantRy, lam, dt);
      card.s = damp(card.s, wantS, lam, dt);
      card.o = damp(card.o, wantO, card.hover ? 12 : 6, dt);

      // The sheen hugs the pointer — clamped just past the card's
      // bounds so an approaching light glows through the near edge.
      const tx = clamp(px, -60, card.w + 60);
      const ty = clamp(py, -60, card.h + 60);
      card.sx = damp(card.sx, tx, lam, dt);
      card.sy = damp(card.sy, ty, lam, dt);

      card.el.style.transform =
        `perspective(900px) rotateX(${card.rx.toFixed(3)}deg) ` +
        `rotateY(${card.ry.toFixed(3)}deg) scale(${card.s.toFixed(4)})`;

      if (card.sheen) {
        card.sheen.style.opacity = card.o.toFixed(3);
        // The sheen div is 240px, anchored at -120px, so translating
        // by the local position centres it under the light.
        card.sheen.style.transform = `translate3d(${card.sx.toFixed(1)}px, ${card.sy.toFixed(1)}px, 0)`;
      }

      // Settled and cold → stop writing this card entirely.
      if (
        !card.hover &&
        card.o < 0.005 &&
        Math.abs(card.rx) < 0.01 &&
        Math.abs(card.ry) < 0.01 &&
        Math.abs(card.s - 1) < 0.0005
      ) {
        card.idle = true;
        card.el.style.transform = '';
        if (card.sheen) card.sheen.style.opacity = '';
      }
    }
  }

  /** Panel toggle off: cards settle to rest. */
  function release() {
    for (const card of cards) {
      card.hover = false;
      card.el.classList.remove('is-lit');
    }
  }

  return { update, release, measure };
}
