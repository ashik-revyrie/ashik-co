# Assembly — motion prototype 03

A standalone hero prototype for ashik.co, built around one thesis:

> **The sentence is built, not loaded.**

"I build AI products" doesn't fade or rise onto the screen — it gets
*built*, in front of you, the same way everything else in the sentence
gets built:

| moment | what happens |
|---|---|
| the page arrives | the mark's spark flares once, quietly — an echo, not a cue |
| the headline appears | every letter starts scattered nearby and converges into place, left to right, in a loose cascade — not a metronome |
| each word lands | its first letter lands with a small weld-flash |
| the sentence finishes | the very last letter lands with the brand's full ember-bloom — the same 42px flare production already uses on its ember line, just relocated to the exact instant the sentence completes |
| everything else | the sub-line, CTAs, and scroll cue rise in afterward, plainly, the way production's hero already does — this piece spends its budget on the headline, not on re-decorating what already works |

Zero frameworks, zero runtime dependencies, ~90 KB total including both
brand fonts. No shader, no persistent render loop — this is a one-shot
arrival, and it is idle again well before you've finished reading it.

```
prototypes/assembly/
├── index.html            markup — readable without JavaScript
├── css/
│   ├── tokens.css        brand tokens mirrored from production (Night theme)
│   └── main.css          base styles, hero layout, the assembly verb, reduced motion
├── js/
│   ├── main.js            boot: run the assembly, strike the mark, wire one reveal
│   ├── utils.js            qs/qsa/rand/prefersReducedMotion — that's the whole file
│   └── scene/
│       └── assembly.js    the construction engine
└── assets/fonts/          General Sans + JetBrains Mono (self-hosted, variable)
```

## Run it

```bash
cd prototypes/assembly
python3 -m http.server 4175
# → http://localhost:4175
```

There is also a `proto-assembly` entry in `.claude/launch.json`.

## The choreography

One continuous cascade across both headline lines (34 letters total),
each converging over 380ms, stepped 20ms apart ±8ms jitter, with an
extra 140ms pause between line 1 and line 2 so the two read as
sequential beats — "the statement lands first," same as production's
own hero comment says, just executed with a different mechanism:

```
0ms     line 1 begins converging, letter by letter (~460ms to clear)
480ms   line 2 begins (after the pause)
~1060ms last letter of line 2 lands — the signature ember-bloom starts
~1860ms the bloom settles
1250ms  sub-line rises (700ms)
1400ms  CTAs rise (700ms)
1700ms  scroll cue rises, then nods three times starting at 3400ms
```

Deep dive on one letter: it starts translated 14–28px from its resting
spot at a random angle, rotated up to ±11°, scaled to 93%, blurred
3px, and opacity 0 — then converges over 380ms on `--ease-ignite`.
Word-initial letters and the very last letter additionally run a
second, independent animation on `text-shadow` (so it never fights the
convergence's own `filter: blur()`), shaped exactly like production's
`ember-bloom` keyframe: transparent → peak at 35% → transparent.

## Why there's no persistent render loop

landing-animation and firekeeper both need one: they respond
continuously to scroll or pointer position, so something has to run
every frame. Assembly doesn't — it's a single choreographed event with
a fixed script, so it's entirely expressed as native `Element.animate()`
calls (Web Animations API) plus two production-style CSS animations
for the sub-line/CTAs/cue. Once those finish, this page runs zero
JavaScript until you scroll near the invitation beat, where one idle
`IntersectionObserver` wakes up. There is nothing to tick, so nothing
does.

## Accessibility

- **The split headline stays readable**: the `<h1>` carries an
  `aria-label` with its full text, set before either line is touched;
  both split lines are `aria-hidden`.
- **Reduced motion is a design, not a kill switch**: `initAssembly()`
  checks `prefers-reduced-motion` first and returns immediately —
  nothing is split, nothing animates. A CSS media query independently
  removes the line-hiding animation, so the plain, complete headline
  is simply present, instantly, with no fade at all — matching
  production's own reduced-motion hero exactly. The mark's spark shows
  lit and static rather than flaring.
- **No-JS parity**: without the module script, the lines are never
  split — plain, correct text sits in normal flow from first paint.
  If the *module runs* but throws before `initAssembly()` reaches the
  split, a CSS safety net (`assembly-safety`, 2.2s delay) reveals the
  plain, unsplit line regardless — the same belt-and-suspenders
  pattern production and landing-animation both use for their own
  arrivals.
- Semantic landmark, skip link, visible focus rings, decorative mark
  `aria-hidden`.

## Departures from the production motion budget

Flagged explicitly, per this codebase's own standard for documenting
deviations:

1. **Scatter distance (14–28px) exceeds the ambient-motion ceiling**
   (magnetism ≤6px in DESIGN-LANGUAGE.md). That ceiling is written for
   *continuous, ambient* motion — a hover state you sit inside. This is
   a bounded, one-shot signature moment that fires once and is gone;
   it's closer in kind to Dawn (which gets its own 900ms budget) than
   to a magnetic button. Worth a real conversation before this ships,
   not a silent pass.
2. **`filter: blur()` on ~34 elements, briefly.** The production
   mandate is compositor-only (`transform`/`opacity`) motion. This
   prototype spends a deliberate, scoped exception: blur is capped at
   3px, runs for at most 380ms per letter, on small inline elements,
   once. It is not free, but it is not the continuous cost the
   mandate is actually guarding against either.
3. **Total arrival is ~1.9s** before the sub-line even starts (vs.
   production's ~1.2s all-in hero). This is intentional — the ask was
   a bigger signature moment — but it is a real trade against how fast
   the page reads as "arrived," and should be judged against that,
   not assumed free.

## Integrating into production later

1. **Tokens are already yours** (`css/tokens.css` mirrors production
   Night 1:1, nothing new added).
2. **The engine is one dependency-free module** (`scene/assembly.js`)
   plus two ~10-line helpers (`utils.js`). It operates on any element
   matching `[data-assemble]` inside a heading — porting it means
   adding that attribute to the two real `.hero-line` spans in
   `src/pages/index.astro` and importing the module as a script
   island; nothing else in the page needs to change.
3. **The reveal/mark-strike idioms are already production's own** —
   `data-reveal`/`.is-in` and the mark's `spark-strike` class transfer
   unchanged.
4. **Daylight (the light theme) isn't implemented here.** This
   prototype is Night-only, like its siblings. `--adc-glow` and the
   ember/gold pair are theme-scoped in production; the flash keyframes
   would need to read the live token rather than a hardcoded ramp, but
   the mechanism doesn't change.

## Known limits

- The per-glyph split drops cross-letter kerning, same known trade
  landing-animation already documents for its own type-heat — not
  perceptible in General Sans at display sizes.
- Scatter vectors are randomized per page load (not seeded), so no two
  arrivals look identical. That's intentional — replay/comparison
  across loads means eyeballing the *shape* of the cascade, not a
  pixel-identical rerun.
- No tune panel. There are only a handful of constants
  (`scene/assembly.js`, top of file) and they're meant to be read and
  edited directly rather than exposed as sliders.
