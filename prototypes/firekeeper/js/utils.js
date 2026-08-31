/**
 * Shared math + environment helpers. No DOM writes here.
 */

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Frame-rate-independent exponential approach — the prototype's
 * default smoothing. Equivalent to a critically damped response:
 * fast attack, soft decay, no overshoot. `lambda` ≈ responsiveness
 * per second (higher = snappier).
 */
export const damp = (current, target, lambda, dt) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt));

export const mapRange = (v, inMin, inMax, outMin, outMax) =>
  outMin + (clamp((v - inMin) / (inMax - inMin), 0, 1)) * (outMax - outMin);

export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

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
