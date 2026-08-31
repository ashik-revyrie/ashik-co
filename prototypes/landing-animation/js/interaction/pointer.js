/**
 * Pointer state — one listener set, smoothed once, read by everyone
 * (camera, shader, cursor light). Raw events only record targets;
 * all smoothing happens in the ticker so motion stays damped and
 * frame-rate independent.
 *
 * `energy` rises while the pointer is over anything interactive —
 * the shader uses it to brighten the cursor light near links and
 * buttons: light responding to presence, never leading it.
 */

import { damp } from '../utils.js';

const INTERACTIVE = 'a, button, input, label, [data-ignite]';

export const pointer = {
  // Normalized -1…1 from viewport centre, +y up (shader space).
  x: 0,
  y: 0,
  targetX: 0,
  targetY: 0,
  // Viewport pixels for DOM consumers (tilt, magnetism, sheen).
  px: -1e4,
  py: -1e4,
  energy: 0,
  energyTarget: 0,
  active: false, // a pointer has been seen since load
};

export function initPointer(tickerAdd) {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.active = true;
      pointer.px = e.clientX;
      pointer.py = e.clientY;
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true },
  );

  window.addEventListener('pointerover', (e) => {
    if (e.target.closest?.(INTERACTIVE)) pointer.energyTarget = 1;
  });

  window.addEventListener('pointerout', (e) => {
    if (e.target.closest?.(INTERACTIVE)) pointer.energyTarget = 0;
  });

  // Pointer leaves the window: camera settles back to centre.
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
    pointer.energyTarget = 0;
  });

  tickerAdd((dt) => {
    // Position eases fast-ish; energy blooms quickly, decays softly.
    pointer.x = damp(pointer.x, pointer.targetX, 3.2, dt);
    pointer.y = damp(pointer.y, pointer.targetY, 3.2, dt);
    const lam = pointer.energyTarget > pointer.energy ? 7 : 3;
    pointer.energy = damp(pointer.energy, pointer.energyTarget, lam, dt);
  });
}
