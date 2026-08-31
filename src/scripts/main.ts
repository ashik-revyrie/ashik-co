/**
 * Progressive enhancement layer. Everything here is garnish by law
 * (DESIGN-SYSTEM principle 9): the page is fully readable and operable
 * with none of it. Compositor-only mutations (transform/opacity/vars),
 * all pointer effects gated on pointer:fine, everything silenced under
 * prefers-reduced-motion.
 */

import { inject } from '@vercel/analytics';

// Initialize Vercel Web Analytics
inject();

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(pointer: fine)');
const root = document.documentElement;

/* ------------------------------------------------------------------
 * Dawn — the theme switch (EXPERIENCE §11). View Transitions API wave
 * at the gradient's angle; crossfade fallback; rapid toggles snap.
 * ------------------------------------------------------------------ */
const THEME_KEY = 'adc-theme';
let activeTransition: ViewTransition | null = null;

// A status region announces the switch — aria-live on the button itself
// can't (its visible words are aria-hidden). Created once at startup so
// the first announcement is reliable.
const themeStatus = document.createElement('span');
themeStatus.className = 'sr-only';
themeStatus.setAttribute('role', 'status');
document.body.appendChild(themeStatus);

function currentTheme(): 'night' | 'daylight' {
  return root.getAttribute('data-theme') === 'daylight' ? 'daylight' : 'night';
}

function applyTheme(theme: 'night' | 'daylight') {
  if (theme === 'daylight') root.setAttribute('data-theme', 'daylight');
  else root.removeAttribute('data-theme');
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* private mode — the choice just won't persist */
  }
  document
    .querySelector('meta[data-theme-color]')
    ?.setAttribute('content', theme === 'daylight' ? '#faf6f0' : '#0c0a09');
  themeStatus.textContent =
    theme === 'daylight' ? 'Daylight theme on' : 'Night theme on';
  syncThemeLabels(theme);
}

function syncThemeLabels(theme: 'night' | 'daylight') {
  const next = theme === 'night' ? 'Daylight' : 'Night';
  document
    .querySelectorAll<HTMLElement>('[data-theme-toggle]')
    .forEach((btn) => {
      const inviteLabel = btn.querySelector('.daylight-invite-label');
      if (inviteLabel) {
        // The invitation names itself — its visible text is its label.
        inviteLabel.textContent =
          theme === 'night' ? 'try daylight' : 'try night';
      } else {
        // Accessible name leads with the visible words (WCAG 2.5.3).
        btn.setAttribute(
          'aria-label',
          `Night Daylight — switch to ${next} theme`
        );
      }
    });
}

function toggleTheme() {
  const next = currentTheme() === 'night' ? 'daylight' : 'night';
  // Rapid double-toggles resolve to final state, never queue.
  if (activeTransition) {
    activeTransition.skipTransition();
    applyTheme(next);
    return;
  }
  if (document.startViewTransition && !reduced.matches) {
    // .dawn-active scopes the wave to Dawn, so cross-document page
    // handoffs never inherit it (and vice versa).
    root.classList.add('dawn-active');
    activeTransition = document.startViewTransition(() => applyTheme(next));
    activeTransition.finished.finally(() => {
      activeTransition = null;
      root.classList.remove('dawn-active');
    });
  } else {
    // Crossfade fallback — one 300ms re-light, then the class lifts.
    root.classList.add('dawning');
    applyTheme(next);
    setTimeout(() => root.classList.remove('dawning'), 350);
  }
}

document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
  btn.addEventListener('click', toggleTheme);
});
syncThemeLabels(currentTheme());

/* ------------------------------------------------------------------
 * Reveal — intersection-triggered, once per page view (EXPERIENCE §7.4).
 * Content already inside the initial viewport is real content from
 * first paint, not an entrance to perform: gating it behind opacity:0
 * until an async IO callback + transition finish needlessly delays LCP
 * (F-02). So at setup time each element is classified once — already
 * on screen (revealed immediately, no transition) vs genuinely below
 * the fold (`.is-pending`, animates in via IO exactly as before).
 * ------------------------------------------------------------------ */
const revealables = document.querySelectorAll<HTMLElement>('[data-reveal]');
if (revealables.length) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          el.classList.remove('is-pending');
          el.classList.add('is-in');
          io.unobserve(el);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
  );
  revealables.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const alreadyVisible = rect.top < innerHeight && rect.bottom > 0;
    if (alreadyVisible) {
      el.classList.add('is-in');
    } else {
      el.classList.add('is-pending');
      io.observe(el);
    }
  });
}

/* ------------------------------------------------------------------
 * Scroll-linked work, one rAF loop: drift progress fallback, the
 * conviction sweep (scrub-tied, monotonic — one-way per page view),
 * scroll cue fade, cursor-light scroll dimming.
 * ------------------------------------------------------------------ */
const supportsScrollTimeline = CSS.supports('animation-timeline: scroll()');

// Word-boundary quantization (VIS-14): a hard clip-path edge can rest
// mid-glyph ("thin" orange / "king," white). Each sweep's overlay marks
// its words with .sweep-word, so their rendered pixel offsets can be
// read directly — snapping --sweep-p to the nearest one means the wipe
// only ever rests between words, never inside one. Measured lazily
// (fonts/layout are settled by the time a beat is actually scrolled
// into view) and left `null` — meaning "fall back to the smooth
// continuous sweep" — for anything that can't be measured reliably
// (no words found, or the phrase wrapped onto more than one line).
function measureSweepBreakpoints(wrap: HTMLElement): number[] | null {
  const words = [
    ...wrap.querySelectorAll<HTMLElement>('.sweep .sweep-word'),
  ];
  if (!words.length) return null;
  const wrapRect = wrap.getBoundingClientRect();
  if (wrapRect.width === 0) return null;
  const points: number[] = [];
  let rowTop: number | null = null;
  for (const w of words) {
    const r = w.getBoundingClientRect();
    if (rowTop !== null && Math.abs(r.top - rowTop) > 1) return null; // wrapped
    rowTop = r.top;
    points.push((r.right - wrapRect.left) / wrapRect.width);
  }
  return points;
}

function quantizeSweep(points: number[], raw: number): number {
  let nearest = 0;
  let best = raw;
  for (const pt of points) {
    const d = Math.abs(raw - pt);
    if (d < best) {
      best = d;
      nearest = pt;
    }
  }
  return nearest;
}

// Every sweep scrubs independently and monotonically — one-way per page
// view. Completed sweeps drop out of the work list.
let sweepEls = [...document.querySelectorAll<HTMLElement>('[data-sweep]')].map(
  (el) => ({ el, p: 0, breakpoints: undefined as number[] | null | undefined })
);
// A resize can change word wrapping/widths — drop cached breakpoints so
// they're re-measured on the next scroll frame that needs them.
addEventListener(
  'resize',
  () => {
    for (const s of sweepEls) s.breakpoints = undefined;
  },
  { passive: true }
);
const cue = document.querySelector<HTMLElement>('[data-scroll-cue]');
let cueHidden = false;
let ticking = false;

function onScrollFrame() {
  ticking = false;

  // Drift fallback: scrub-tied scroll progress for browsers without
  // native scroll-driven animations.
  if (!supportsScrollTimeline && !reduced.matches) {
    const max = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty(
      '--scroll-p',
      String(max > 0 ? Math.min(1, scrollY / max) : 0)
    );
  }

  // The sweeps: light passes across each phrase as its block crosses the
  // viewport's middle third. Monotonic — scroll back up and it stays lit.
  if (sweepEls.length && !reduced.matches) {
    for (const s of sweepEls) {
      const rect = s.el.getBoundingClientRect();
      const raw = (innerHeight * (2 / 3) - rect.top) / (innerHeight / 3);
      const p = Math.min(1, Math.max(0, raw));
      if (p > s.p) {
        if (s.breakpoints === undefined) {
          s.breakpoints = measureSweepBreakpoints(s.el);
        }
        const display = s.breakpoints ? quantizeSweep(s.breakpoints, p) : p;
        s.p = p;
        s.el.style.setProperty('--sweep-p', display.toFixed(3));
      }
    }
    sweepEls = sweepEls.filter((s) => s.p < 1);
  }

  // The scroll cue is a hint, not a nag: first scroll retires it.
  if (cue && !cueHidden && scrollY > 32) {
    cueHidden = true;
    cue.classList.add('is-hidden');
  }
}

addEventListener(
  'scroll',
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScrollFrame);
    }
    dimCursorLight();
  },
  { passive: true }
);
onScrollFrame();
if (reduced.matches)
  sweepEls.forEach((s) => s.el.style.setProperty('--sweep-p', '1'));

/* ------------------------------------------------------------------
 * The spark's first light — once per session, ~800ms after arrival
 * (EXPERIENCE §3 step 3). The room acknowledges you.
 * ------------------------------------------------------------------ */
try {
  if (!sessionStorage.getItem('adc-spark') && !reduced.matches) {
    sessionStorage.setItem('adc-spark', '1');
    const mark = document.querySelector('.site-header .adc-mark');
    if (mark) {
      setTimeout(() => {
        mark.classList.add('spark-lit');
        setTimeout(() => mark.classList.remove('spark-lit'), 500);
      }, 800);
    }
  }
} catch {
  /* storage unavailable — skip the ceremony */
}

/* ==================================================================
 * Desktop garnish below: cursor light, magnetism, card tilt.
 * pointer:fine only; nothing meaningful lives here.
 * ================================================================== */
let dimCursorLight: () => void = () => {};

if (finePointer.matches && !reduced.matches) {
  /* ---- Cursor light: the visitor's lamp (EXPERIENCE §10).
     The lamp trails the hand slightly (carried, not bolted on) and
     focuses — draws in, brightens — near anything interactive. ---- */
  const light = document.createElement('div');
  light.setAttribute('aria-hidden', 'true');
  light.style.cssText = [
    'position:fixed',
    'left:0',
    'top:0',
    'width:300px',
    'height:300px',
    'margin:-150px 0 0 -150px',
    'border-radius:50%',
    'pointer-events:none',
    'z-index:1',
    'background:radial-gradient(closest-side, var(--adc-glow), transparent 70%)',
    'opacity:0',
    'transition:opacity 300ms ease',
    'will-change:transform,opacity',
  ].join(';');
  document.body.appendChild(light);

  let lightX = -500;
  let lightY = -500;
  let drawnX = -500;
  let drawnY = -500;
  let focusScale = 1;
  let targetScale = 1;
  let firstMove = true;
  let targetOpacity = 0;
  let scrollDim = false;
  let scrollTimer: ReturnType<typeof setTimeout> | undefined;
  let lightRaf = 0;

  // Two intensities by zone: ambient over reading, responsive over
  // interactive; brighter within reach of something interactive.
  const AMBIENT = 0.22;
  const NEAR_INTERACTIVE = 1;

  function getLightMax() {
    return parseFloat(
      getComputedStyle(root).getPropertyValue('--adc-cursor-light') || '0.1'
    );
  }

  function paintLight() {
    drawnX += (lightX - drawnX) * 0.18;
    drawnY += (lightY - drawnY) * 0.18;
    focusScale += (targetScale - focusScale) * 0.12;
    light.style.transform = `translate3d(${drawnX}px, ${drawnY}px, 0) scale(${focusScale.toFixed(3)})`;
    light.style.opacity = String(scrollDim ? 0 : targetOpacity * getLightMax());
    const settled =
      Math.abs(lightX - drawnX) < 0.3 &&
      Math.abs(lightY - drawnY) < 0.3 &&
      Math.abs(targetScale - focusScale) < 0.004;
    lightRaf = settled ? 0 : requestAnimationFrame(paintLight);
  }

  function wakeLight() {
    if (!lightRaf) lightRaf = requestAnimationFrame(paintLight);
  }

  addEventListener(
    'pointermove',
    (e) => {
      lightX = e.clientX;
      lightY = e.clientY;
      if (firstMove) {
        // No swoop in from off-screen: the lamp is simply already there.
        firstMove = false;
        drawnX = lightX;
        drawnY = lightY;
      }
      const el = e.target as Element | null;
      const interactive = el?.closest(
        'a, button, [data-tilt], .hero, .invite'
      );
      const reading = el?.closest('p, li, blockquote, h1, h2, h3');
      targetOpacity = interactive
        ? NEAR_INTERACTIVE
        : reading
          ? AMBIENT
          : 0.55;
      targetScale = interactive ? 1.25 : 1;
      wakeLight();
    },
    { passive: true }
  );

  // The room dims its own lamp while you scroll (EXPERIENCE §0.2).
  dimCursorLight = () => {
    scrollDim = true;
    wakeLight();
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      scrollDim = false;
      wakeLight();
    }, 300);
  };

  /* ---- Magnetism: ≤6px, ≤2 elements/page (primary CTA + mark).
     A velocity spring: live follow under the cursor, one soft overshoot
     on release. Written to the `translate` property so CSS press states
     (scale) compose instead of fighting inline transforms. The inner
     label rides ~40% deeper — two planes, not a sticker. ---- */
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const inner = el.querySelector<HTMLElement>('.btn-label, .adc-mark');
    const PULL = 6;
    const STIFFNESS = 0.16;
    const DAMPING = 0.78;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let raf = 0;
    let engaged = false;
    el.style.willChange = 'translate';

    function step() {
      vx = (vx + (tx - x) * STIFFNESS) * DAMPING;
      vy = (vy + (ty - y) * STIFFNESS) * DAMPING;
      x += vx;
      y += vy;
      if (
        !engaged &&
        Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) < 0.1
      ) {
        x = y = vx = vy = 0;
        el.style.translate = '';
        if (inner) inner.style.translate = '';
        raf = 0;
        return;
      }
      el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      if (inner)
        inner.style.translate = `${(x * 0.4).toFixed(2)}px ${(y * 0.4).toFixed(2)}px`;
      raf = requestAnimationFrame(step);
    }

    el.addEventListener('pointermove', (e) => {
      engaged = true;
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * PULL;
      ty = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * PULL;
      if (!raf) raf = requestAnimationFrame(step);
    });
    el.addEventListener('pointerleave', () => {
      engaged = false;
      tx = ty = 0;
      if (!raf) raf = requestAnimationFrame(step);
    });
  });

  /* ---- Fuel card tilt: ≤3° toward the cursor, smoothed per-frame, with
     a warm sheen that follows the pointer — the card is lit by your lamp,
     which is the only reason it's allowed to tilt at all. ---- */
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    let tRX = 0;
    let tRY = 0;
    let rx = 0;
    let ry = 0;
    let tSX = 50;
    let tSY = 50;
    let sx = 50;
    let sy = 50;
    let tGlow = 0;
    let glow = 0;
    let raf = 0;

    function step() {
      rx += (tRX - rx) * 0.14;
      ry += (tRY - ry) * 0.14;
      sx += (tSX - sx) * 0.2;
      sy += (tSY - sy) * 0.2;
      glow += (tGlow - glow) * 0.12;
      card.style.setProperty('--tilt-x', `${rx.toFixed(3)}deg`);
      card.style.setProperty('--tilt-y', `${ry.toFixed(3)}deg`);
      card.style.setProperty('--sheen-x', `${sx.toFixed(2)}%`);
      card.style.setProperty('--sheen-y', `${sy.toFixed(2)}%`);
      card.style.setProperty('--sheen-o', glow.toFixed(3));
      const settled =
        Math.abs(tRX - rx) < 0.01 &&
        Math.abs(tRY - ry) < 0.01 &&
        Math.abs(tSX - sx) < 0.15 &&
        Math.abs(tSY - sy) < 0.15 &&
        Math.abs(tGlow - glow) < 0.005;
      raf = settled ? 0 : requestAnimationFrame(step);
    }

    function wake() {
      if (!raf) raf = requestAnimationFrame(step);
    }

    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      tRX = -py * 6;
      tRY = px * 6;
      tSX = (px + 0.5) * 100;
      tSY = (py + 0.5) * 100;
      tGlow = 0.75;
      wake();
    });
    card.addEventListener('pointerleave', () => {
      tRX = 0;
      tRY = 0;
      tGlow = 0;
      wake();
    });
  });
}
