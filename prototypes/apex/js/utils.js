/**
 * Shared math + environment helpers. No DOM writes here.
 * (Same helpers as the sibling prototypes, plus a seeded rand so the
 * world is identical on every load — a drive, not a dice roll.)
 */

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export const lerp = (a, b, t) => a + (b - a) * t;

/** Frame-rate-independent exponential approach (fast attack, soft decay). */
export const damp = (current, target, lambda, dt) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt));

export const mapRange = (v, inMin, inMax, outMin, outMax) =>
  outMin + clamp((v - inMin) / (inMax - inMin), 0, 1) * (outMax - outMin);

export const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Deterministic PRNG (mulberry32) — the night is built, not rolled. */
export function seededRand(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Live media-query wrapper: `.matches` now + change callbacks. */
export function watchMedia(query, onChange) {
  const mq = window.matchMedia(query);
  if (onChange) {
    mq.addEventListener('change', (e) => onChange(e.matches));
  }
  return mq;
}

export const env = {
  reducedMotion: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  finePointer: () => window.matchMedia('(pointer: fine)').matches,
  dpr: (cap = 1.5) => Math.min(window.devicePixelRatio || 1, cap),
};
