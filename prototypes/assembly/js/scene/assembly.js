/**
 * Assembly — the headline visibly constructs itself.
 *
 * Each glyph of a [data-assemble] line starts at a small scatter
 * (translate + rotate + scale + blur) and converges to its resting
 * position via the Web Animations API, left-to-right with light
 * jitter — a cascade, not a metronome. The first glyph of each word
 * lands with a brief weld-flash; the very last glyph of the headline
 * lands with the brand's full ember-bloom (the same shape production
 * uses on its ember line) — the sentence catches fire as it completes.
 *
 * No persistent render loop: this is a one-shot arrival, entirely
 * native WAAPI timelines. It stops costing anything once they finish
 * (~1.9s in) — there is nothing left to tick.
 *
 * Deliberate departure from the production motion budget: scatter
 * distance (14–28px) and the use of `filter: blur()` both exceed the
 * ambient-motion limits documented in DESIGN-LANGUAGE.md (magnetism
 * ≤6px, compositor-only). That budget governs continuous, ambient
 * hover motion; this is a bounded, one-shot signature moment — closer
 * in kind to Dawn than to a hover state. See the prototype README.
 *
 * Accessibility: each line keeps its full text as an aria-label; the
 * split glyph spans sit inside an aria-hidden line, so assistive tech
 * never sees the fragments. Reduced motion skips this module entirely
 * — main.css's media query alone renders the plain, static line.
 */

import { qsa, rand, prefersReducedMotion } from '../utils.js';

const GLYPH_DURATION = 380; // ms, per-glyph converge
const GLYPH_STEP = 20; // ms, base cascade step
const GLYPH_JITTER = 8; // ms, ± randomness so it reads as warm, not mechanical
const LINE_GAP = 140; // ms, extra pause between line 1 and line 2
const EASE_IGNITE = 'cubic-bezier(0.2, 0, 0, 1)'; // == --ease-ignite

const WELD_GLOW = 16; // px, small per-word landing flash
const WELD_DURATION = 220;
const SIGNATURE_GLOW = 42; // px, matches production's ember-bloom exactly
const SIGNATURE_DURATION = 800;

// The ember line's gradient is re-carried as per-letter solid colours
// (background-clip:text does not survive the split into spans).
const EMBER = [255, 107, 43];
const GOLD = [255, 178, 94];
const lerpColor = (a, b, t) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;

export function initAssembly() {
  const lines = qsa('[data-assemble]');
  if (!lines.length) return;

  // Reduced motion: do nothing. main.css's media query removes the
  // line-hiding animation entirely, so the plain text is simply there.
  if (prefersReducedMotion()) return;

  // Label the heading with its full readable text before either line
  // is torn apart into glyphs.
  const heading = lines[0].closest('h1, h2, p') || lines[0].parentElement;
  if (heading && !heading.getAttribute('aria-label')) {
    heading.setAttribute(
      'aria-label',
      heading.textContent.replace(/\s+/g, ' ').trim(),
    );
  }

  // Split both lines first, building one flat glyph list so the two
  // lines can be timed as a single cascade with one pause between them.
  const glyphs = [];

  lines.forEach((line, lineIndex) => {
    const isEmber = line.classList.contains('hero-line-ember');
    const text = line.textContent;
    line.textContent = '';
    line.setAttribute('aria-hidden', 'true');

    const frag = document.createDocumentFragment();
    const lineGlyphs = [];

    // Words are wrapped in their own nowrap span so the line still
    // wraps at word boundaries only (production's own rule: "wraps by
    // word only") — individual glyph spans are atomic inline-blocks,
    // which browsers can otherwise wrap between even with no
    // whitespace in the markup.
    text.split(' ').forEach((word, wi) => {
      if (wi > 0) frag.append(' ');
      if (!word) return;
      const wordSpan = document.createElement('span');
      wordSpan.className = 'word';
      let first = true;
      for (const ch of word) {
        const span = document.createElement('span');
        span.className = 'glyph';
        span.textContent = ch;
        wordSpan.append(span);
        lineGlyphs.push({ el: span, weld: first });
        first = false;
      }
      frag.append(wordSpan);
    });

    if (isEmber) {
      lineGlyphs.forEach((g, i) => {
        g.el.style.color = lerpColor(
          EMBER,
          GOLD,
          i / Math.max(1, lineGlyphs.length - 1),
        );
      });
    }

    line.append(frag);
    // Mark the outgoing line's last glyph so the cascade pauses before
    // the next line begins (skipped for the very first line, and moot
    // after the last since nothing follows it).
    if (lineIndex > 0 && glyphs.length) {
      glyphs[glyphs.length - 1].lastOfLine = true;
    }
    glyphs.push(...lineGlyphs);
  });

  if (!glyphs.length) return;
  glyphs[glyphs.length - 1].signature = true;

  // Committed to the JS path: hand line visibility over to the glyphs
  // (cancels the CSS safety net — see main.css).
  document.documentElement.classList.add('assembly-live');

  let clock = 0;
  for (const g of glyphs) {
    const delay = Math.max(0, clock + rand(-GLYPH_JITTER, GLYPH_JITTER));
    clock += GLYPH_STEP + (g.lastOfLine ? LINE_GAP : 0);

    const angle = rand(0, Math.PI * 2);
    const dist = rand(14, 28);
    const dx = Math.cos(angle) * dist;
    // Mild upward-settle bias, echoing the brand's own "rise" language.
    const dy = Math.sin(angle) * dist * 0.7 + rand(4, 12);
    const rot = rand(-11, 11);

    g.el.animate(
      [
        {
          transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(0.93)`,
          opacity: 0,
          filter: 'blur(3px)',
        },
        { transform: 'none', opacity: 1, filter: 'blur(0)' },
      ],
      { duration: GLYPH_DURATION, delay, easing: EASE_IGNITE, fill: 'both' },
    );

    const flashDelay = delay + GLYPH_DURATION * 0.7;
    if (g.signature) {
      g.el.animate(
        [
          { textShadow: '0 0 0 transparent' },
          { textShadow: `0 0 ${SIGNATURE_GLOW}px var(--adc-glow)`, offset: 0.35 },
          { textShadow: '0 0 0 transparent' },
        ],
        { duration: SIGNATURE_DURATION, delay: flashDelay, easing: 'ease-out' },
      );
    } else if (g.weld) {
      g.el.animate(
        [
          { textShadow: '0 0 0 transparent' },
          { textShadow: `0 0 ${WELD_GLOW}px var(--adc-glow)`, offset: 0.35 },
          { textShadow: '0 0 0 transparent' },
        ],
        { duration: WELD_DURATION, delay: flashDelay, easing: 'ease-out' },
      );
    }
  }
}
