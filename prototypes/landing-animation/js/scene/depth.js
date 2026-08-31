/**
 * Depth — the camera and every DOM layer that answers to it.
 *
 * One virtual camera pans a few pixels from pointer position plus a
 * slow ambient drift. Each registered element translates by
 * camera × its own depth, plus an optional scroll-linked rate, in a
 * single composited transform write per frame — and only when the
 * value actually changed (dirty-checked to a tenth of a pixel).
 *
 * Also owns the hero's two special layers:
 *   · the exit — the arrival composition eases up and fades as the
 *     visitor leaves it (parallax between content and world)
 *   · the FRAME FIRE — the drafting rectangle's interior of light,
 *     which idles softly and brightens as your pointer approaches
 *     (screen-blended over the shader: a window into the fire).
 */

import { clamp, damp, qsa } from '../utils.js';
import { pointer } from '../interaction/pointer.js';
import { scroll } from '../interaction/scroller.js';

const BASE_SHIFT = 24; // px of translation at depth 1, multipliers at 1

export function initDepth({ settings, allowPointer, bloom }) {
  const camera = { x: 0, y: 0 };

  const layers = qsa('[data-depth], [data-scroll-rate]').map((el) => ({
    el,
    depth: parseFloat(el.dataset.depth || '0'),
    rate: parseFloat(el.dataset.scrollRate || '0'),
    lastX: 1e9,
    lastY: 1e9,
  }));

  const heroExit = document.querySelector('[data-hero-exit]');
  let heroLast = 1e9;
  let heroOpacityLast = -1;

  /* ---- frame fire ---- */
  const frame = document.querySelector('.hero-frame');
  const fire = frame?.querySelector('.frame-fire') || null;
  const fireGlow = fire?.querySelector('.frame-fire-glow') || null;
  let frameCx = 0;
  let frameCyDoc = 0;
  let fireO = 0;
  let fireLastO = -1;
  let fireLastX = 1e9;

  function measureFrame() {
    if (!frame) return;
    const r = frame.getBoundingClientRect();
    frameCx = r.left + r.width / 2;
    frameCyDoc = r.top + window.scrollY + r.height / 2;
  }
  measureFrame();
  window.addEventListener('resize', () => setTimeout(measureFrame, 150), { passive: true });

  function update(dt, elapsed) {
    const usePointer =
      allowPointer() && settings.layers.pointerParallax ? settings.parallax : 0;

    // Ambient drift — same slow-cycle family as the shader's.
    const driftAmp = settings.camera * 0.16;
    const drift = {
      x: driftAmp * Math.sin(elapsed * 0.23),
      y: driftAmp * 0.7 * Math.sin(elapsed * 0.31 + 1.4),
    };

    camera.x = damp(camera.x, pointer.x * usePointer + drift.x, 2.6, dt);
    camera.y = damp(camera.y, -pointer.y * usePointer + drift.y, 2.6, dt);

    const shift = BASE_SHIFT * settings.depth;
    const scrollMult = settings.scroll;

    for (const layer of layers) {
      const x = camera.x * layer.depth * shift;
      const y =
        camera.y * layer.depth * shift +
        scroll.smoothY * layer.rate * scrollMult;

      if (Math.abs(x - layer.lastX) > 0.1 || Math.abs(y - layer.lastY) > 0.1) {
        layer.lastX = x;
        layer.lastY = y;
        layer.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }
    }

    if (heroExit) {
      const y = -scroll.smoothY * 0.12 * scrollMult;
      const fade = Math.max(0, 1 - scroll.smoothY / (scroll.vh * 0.72));
      if (Math.abs(y - heroLast) > 0.1) {
        heroLast = y;
        heroExit.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      }
      const o = Math.round(fade * 100) / 100;
      if (o !== heroOpacityLast) {
        heroOpacityLast = o;
        heroExit.style.opacity = o;
      }
    }

    /* ---- frame fire: idles warm, brightens on approach ---- */
    if (fire && settings.layers.frameFire) {
      let target = 0;
      const cy = frameCyDoc - scroll.smoothY;
      if (cy > -400 && cy < scroll.vh + 400) {
        let prox = 0;
        if (pointer.active && allowPointer()) {
          const d = Math.hypot(pointer.px - frameCx, pointer.py - cy);
          prox = clamp(1 - d / 480, 0, 1);
        }
        target = bloom() * (0.4 + 0.55 * prox * prox) * Math.min(settings.glow, 1.5);
      }

      fireO = damp(fireO, target, target > fireO ? 5 : 3, dt);
      const o = Math.round(fireO * 200) / 200;
      if (o !== fireLastO) {
        fireLastO = o;
        fire.style.opacity = o;
      }

      // The glow inside the window leans toward your light.
      if (fireGlow && pointer.active) {
        const gx = clamp((pointer.px - frameCx) * 0.06, -22, 22);
        if (Math.abs(gx - fireLastX) > 0.2) {
          fireLastX = gx;
          fireGlow.style.transform = `translate3d(${gx.toFixed(1)}px, ${(camera.y * 8).toFixed(1)}px, 0)`;
        }
      }
    } else if (fire && fireLastO !== 0) {
      fireLastO = 0;
      fireO = 0;
      fire.style.opacity = '0';
    }
  }

  return { update, camera, measureFrame };
}
