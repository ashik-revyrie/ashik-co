/**
 * Assembly — boot.
 *
 * No persistent render loop. The arrival is a one-shot choreography
 * driven entirely by native WAAPI timelines (scene/assembly.js) and
 * CSS animations (main.css); the only thing left running afterward is
 * an idle IntersectionObserver for the single beat below the fold.
 */

import { qs, qsa } from './utils.js';
import { initAssembly } from './scene/assembly.js';

try {
  initAssembly();
} catch (err) {
  // The CSS safety net (assembly-safety, 2.2s delay) still reveals the
  // plain headline even if this throws — see main.css.
  console.error('[assembly] arrival failed, falling back to plain reveal', err);
}

// The mark's spark flares once on arrival — a quiet echo, not a cue
// anything else waits on. Reduced motion shows it lit and still
// (main.css), so this always fires.
const mark = qs('.adc-mark');
if (mark) {
  setTimeout(() => {
    mark.classList.add('spark-strike');
    mark.addEventListener(
      'animationend',
      () => mark.classList.remove('spark-strike'),
      { once: true },
    );
  }, 100);
}

// Reveal — rise + fade, staggered, once. Same idiom as production
// (data-reveal / .is-in), for the one beat below the fold.
const revealEls = qsa('[data-reveal]');
if (revealEls.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.2, rootMargin: '0px 0px -10% 0px' },
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-in'));
}
