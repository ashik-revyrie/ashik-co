/**
 * The one requestAnimationFrame loop. Every animated system —
 * shader, camera, tilt, magnetism, timelines — subscribes here,
 * so there is exactly one place that runs per frame, one place
 * that pauses when the tab hides, and one time scale.
 */

const subscribers = new Set();

let rafId = 0;
let last = 0;
let running = false;
let timeScale = 1;
let elapsed = 0;

/** Rolling FPS estimate for the tune panel (measured on raw dt). */
let fps = 60;

function frame(now) {
  rafId = requestAnimationFrame(frame);

  // Clamp: a long-blocked frame steps at most 50ms so springs and
  // timelines never explode after jank or a debugger pause.
  const rawDt = Math.min((now - last) / 1000, 0.05);
  last = now;

  if (rawDt > 0) fps += (1 / rawDt - fps) * 0.05;

  const dt = rawDt * timeScale;
  elapsed += dt;

  for (const fn of subscribers) fn(dt, elapsed);
}

export const ticker = {
  /** fn(dt, elapsed) — dt in seconds, already time-scaled. */
  add(fn) {
    subscribers.add(fn);
    return () => subscribers.delete(fn);
  },

  start() {
    if (running) return;
    running = true;
    last = performance.now();
    rafId = requestAnimationFrame(frame);
  },

  stop() {
    running = false;
    cancelAnimationFrame(rafId);
  },

  setTimeScale(v) {
    timeScale = v;
  },

  /**
   * Manually advance one frame — rAF never fires in hidden/virtualized
   * tabs, so headless verification drives the loop through this
   * instead. Never called on the normal path.
   */
  step(dt = 1 / 60) {
    elapsed += dt;
    for (const fn of subscribers) fn(dt, elapsed);
  },

  get fps() {
    return fps;
  },

  get elapsed() {
    return elapsed;
  },
};

// Expensive work stops the moment the tab hides; the clock re-bases
// on return so nothing jumps.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    ticker.stop();
  } else {
    ticker.start();
  }
});

// Self-healing: some embedded browsers drop the visible event after a
// hide. Any sign of life restarts a stopped loop (start() is guarded,
// so a running loop is untouched and dt never re-bases mid-flight).
for (const ev of ['focus', 'pageshow', 'pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) {
  window.addEventListener(ev, () => ticker.start(), { passive: true });
}
