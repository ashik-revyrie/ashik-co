/**
 * Progressive enhancement layer. Everything here is garnish by law
 * (DESIGN-SYSTEM principle 9): the page is fully readable and operable
 * with none of it. Compositor-only mutations (transform/opacity/vars),
 * all pointer effects gated on pointer:fine, everything silenced under
 * prefers-reduced-motion.
 */

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(pointer: fine)');
const root = document.documentElement;

/* ------------------------------------------------------------------
 * Dawn — the theme switch (EXPERIENCE §11). View Transitions API wave
 * at the gradient's angle; crossfade fallback; rapid toggles snap.
 * ------------------------------------------------------------------ */
const THEME_KEY = 'adc-theme';
let activeTransition: ViewTransition | null = null;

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
 * ------------------------------------------------------------------ */
const revealables = document.querySelectorAll('[data-reveal]');
if (revealables.length) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
  );
  revealables.forEach((el) => io.observe(el));
}

/* ------------------------------------------------------------------
 * Scroll-linked work, one rAF loop: drift progress fallback, the
 * conviction sweep (scrub-tied, monotonic — one-way per page view),
 * scroll cue fade, cursor-light scroll dimming.
 * ------------------------------------------------------------------ */
const supportsScrollTimeline = CSS.supports('animation-timeline: scroll()');
// Every sweep scrubs independently and monotonically — one-way per page
// view. Completed sweeps drop out of the work list.
let sweepEls = [...document.querySelectorAll<HTMLElement>('[data-sweep]')].map(
  (el) => ({ el, p: 0 })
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
        s.p = p;
        s.el.style.setProperty('--sweep-p', p.toFixed(3));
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
  /* ---- Cursor light: the visitor's lamp (EXPERIENCE §10) ---- */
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
  let targetOpacity = 0;
  let scrollDim = false;
  let scrollTimer: ReturnType<typeof setTimeout> | undefined;
  let lightRaf = 0;

  // Two intensities by zone: ambient over reading, responsive over
  // interactive; brighter within reach of something interactive.
  const AMBIENT = 0.22;
  const NEAR_INTERACTIVE = 1;

  function paintLight() {
    lightRaf = 0;
    light.style.transform = `translate3d(${lightX}px, ${lightY}px, 0)`;
    light.style.opacity = String(
      scrollDim ? 0 : targetOpacity * getLightMax()
    );
  }

  function getLightMax() {
    return parseFloat(
      getComputedStyle(root).getPropertyValue('--adc-cursor-light') || '0.1'
    );
  }

  addEventListener(
    'pointermove',
    (e) => {
      lightX = e.clientX;
      lightY = e.clientY;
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
      if (!lightRaf) lightRaf = requestAnimationFrame(paintLight);
    },
    { passive: true }
  );

  // The room dims its own lamp while you scroll (EXPERIENCE §0.2).
  dimCursorLight = () => {
    scrollDim = true;
    if (!lightRaf) lightRaf = requestAnimationFrame(paintLight);
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      scrollDim = false;
      if (!lightRaf) lightRaf = requestAnimationFrame(paintLight);
    }, 300);
  };

  /* ---- Magnetism: ≤6px, ≤2 elements/page (primary CTA + mark) ---- */
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    el.style.willChange = 'transform';
    el.style.transition = `transform var(--dur-fast) var(--ease-ignite)`;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const pull = 6;
      el.style.transform = `translate(${(dx / (r.width / 2)) * pull}px, ${
        (dy / (r.height / 2)) * pull
      }px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });

  /* ---- Fuel card tilt: ≤3° toward the cursor ---- */
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--tilt-x', `${(-py * 6).toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${(px * 6).toFixed(2)}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
}
