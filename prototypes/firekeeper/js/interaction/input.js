/**
 * Input — every way a visitor can turn.
 *
 *   drag / swipe   grab the dark and pull the world past you
 *   wheel          scroll turns you (both axes; trackpads feel native)
 *   ← → keys       step one station, animated
 *   Home / End     arrival / invitation
 *   Tab            focusing anything inside a station turns to it
 *   ring notches   click a bearing (wired in hud.js via turnTo)
 *
 * Dragging suppresses the click that would otherwise fire on
 * release, so links inside stations stay clickable but never
 * trigger accidentally after a pull.
 */

import { clamp } from '../utils.js';

export function initInput({ stage, round, reduced, onFirstTurn }) {
  let turned = false;
  const firstTurn = () => {
    if (turned) return;
    turned = true;
    onFirstTurn?.();
  };

  /* ---- drag ---- */
  let dragId = null;
  let lastX = 0;
  let lastT = 0;
  let dragVel = 0;
  let moved = 0;

  const perPx = () => (Math.PI / 3) / Math.max(320, window.innerWidth * 0.55);

  stage.addEventListener('pointerdown', (e) => {
    if (reduced() || e.button !== 0) return;
    dragId = e.pointerId;
    lastX = e.clientX;
    lastT = performance.now();
    dragVel = 0;
    moved = 0;
    round.setDragging(true);
    stage.classList.add('is-grabbing');
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dragId) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dt = Math.max(1, now - lastT) / 1000;
    lastX = e.clientX;
    lastT = now;
    moved += Math.abs(dx);
    // Pull the world: drag left brings the next station in from the right.
    const dyaw = dx * perPx();
    round.dragBy(dyaw);
    dragVel = dyaw / dt;
    if (moved > 6) firstTurn();
  });

  const endDrag = (e) => {
    if (e.pointerId !== dragId) return;
    dragId = null;
    round.setDragging(false);
    stage.classList.remove('is-grabbing');
    round.fling(clamp(dragVel, -4.5, 4.5) * 0.55);
    dragVel = 0;
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  // A drag must never fire the link it ended on.
  stage.addEventListener(
    'click',
    (e) => {
      if (moved > 8) {
        e.preventDefault();
        e.stopPropagation();
        moved = 0;
      }
    },
    { capture: true },
  );

  /* ---- wheel: scrolling turns you ---- */
  let wheelAccum = 0;
  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const scale = e.deltaMode === 1 ? 16 : 1;
      const d = (e.deltaY + e.deltaX) * scale;
      if (reduced()) {
        // Discrete: a decisive tick steps one station.
        wheelAccum += d;
        if (Math.abs(wheelAccum) > 140) {
          round.step(Math.sign(wheelAccum));
          wheelAccum = 0;
          firstTurn();
        }
        return;
      }
      round.fling(round.state.vel + d * 0.0021);
      if (Math.abs(d) > 2) firstTurn();
    },
    { passive: false },
  );

  /* ---- keys ---- */
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case 'PageDown':
        e.preventDefault();
        round.step(1);
        firstTurn();
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault();
        round.step(-1);
        firstTurn();
        break;
      case 'Home':
        e.preventDefault();
        round.turnTo(0);
        firstTurn();
        break;
      case 'End':
        e.preventDefault();
        round.turnTo(round.stations.length - 1);
        firstTurn();
        break;
    }
  });

  /* ---- focus turns the room ---- */
  round.stations.forEach((s, i) => {
    s.el.addEventListener('focusin', () => {
      if (round.nearestIndex() !== i || round.state.target !== null) round.turnTo(i);
      firstTurn();
    });
  });
}
