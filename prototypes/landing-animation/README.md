# First Light — motion prototype 01

A standalone landing-animation prototype for ashik.co, built around one
original thesis in the brand's own language:

> **You carry the fire.**

The visitor is the ignition source. Nothing performs at them; everything
answers them:

| you… | the room… |
|---|---|
| arrive | the ADC mark's spark **strikes**, and the key light travels *out of the monogram* into the page (the match-strike) |
| scroll | velocity is **friction**: the light brightens and stretches like a carried lantern, and sparse **embers rise**; resting cools everything back to calm |
| move the pointer | your **torch** warms headline glyphs (white→ember, ember→gold), reveals faint **drafting hairlines** — the precisely built room — and wakes card sheens before you arrive |
| read deeper | the key light walks its scripted path down the page: hero → conviction → work → a wide pool under the invitation |
| hover the mail link | a handful of **sparks** rise off it — the page's one open flame |
| glance at the corner | a live **logbook chip**: `heat 34% · depth 62% · 60 fps` — real engine values, mono voice, only the truth |

Zero frameworks, zero runtime dependencies, ~140 KB total including both
brand fonts. Everything is hand-rolled: the render loop, the springs, the
timeline, the WebGL light field, the panel.

```
prototypes/landing-animation/
├── index.html            markup — readable without JavaScript
├── css/
│   ├── tokens.css        brand tokens mirrored from production (Night theme)
│   ├── main.css          base styles, beats, verbs, type heat, frame fire, reduced motion
│   └── panel.css         tune panel (dev chrome)
├── js/
│   ├── main.js           boot, arrival choreography, telemetry, frame orchestration
│   ├── settings.js       reactive settings store (the panel writes, scenes read)
│   ├── utils.js          math + environment helpers
│   ├── engine/
│   │   ├── ticker.js     THE requestAnimationFrame loop (one per page)
│   │   └── motion.js     easings, cubic-bezier solver, Spring, tween, timeline
│   ├── scene/
│   │   ├── lightfield.js WebGL light field: key/fill/cursor light, heat, embers, hairlines
│   │   ├── depth.js      camera, parallax layers, hero exit, frame fire
│   │   └── reveals.js    IntersectionObserver reveals + gradient sweep
│   ├── interaction/
│   │   ├── pointer.js    smoothed pointer + interactive-proximity energy
│   │   ├── scroller.js   damped scroll + the HEAT model (friction → warmth)
│   │   ├── typeheat.js   per-glyph warmth around the cursor
│   │   ├── tilt.js       card tilt + proximity sheen
│   │   ├── magnetic.js   ≤6px magnetism on exactly two elements
│   │   └── sparks.js     one-shot embers off the mail link (WAAPI)
│   └── panel/
│       └── panel.js      floating tune panel
└── assets/fonts/         General Sans + JetBrains Mono (self-hosted, variable)
```

## Run it

Any static server works (ES modules need http, not file://):

```bash
cd prototypes/landing-animation
python3 -m http.server 4173
# → http://localhost:4173
```

There is also a `proto-landing` entry in `.claude/launch.json`.

Useful URLs and hooks:

- `/?fresh=1` — ignore saved panel settings, boot on defaults
- `/?reduced=1` — preview the reduced-motion design without OS settings
- `window.__firstlight` — read-only console handle `{ scroll, settings, ticker }`
  (e.g. `__firstlight.scroll.heat = 1` to preview embers without scrolling)

## The animation pipeline

One `requestAnimationFrame` loop drives everything (`engine/ticker.js`).
Raw input is only *recorded* by event listeners; all smoothing happens inside
the frame, so motion is damped exactly once and stays frame-rate independent:

```
input events        per frame (ticker.js order)
────────────        ─────────────────────────────────────────────
pointermove   ──▶   1. pointer.x/y  ← damp(3.2/s)     pointer.js
scroll (native) ─▶  2. smoothY      ← damp(4.2/s)     scroller.js
                       heat    ← |velocity|, fast attack / slow cool
                       stretch ← |velocity|, the lantern streak
                    3. camera → [data-depth] layers    depth.js
                       hero exit · frame-fire proximity
                    4. tilt + proximity sheens         tilt.js
                       magnetism                       magnetic.js
                    5. type heat (glyph twins)         typeheat.js
                    6. sweep scrub (one-way latch)     reveals.js
                    7. telemetry (4 Hz) · light-field draw
```

The damping function is `v += (target − v) · (1 − e^(−λ·dt))` — a critically
damped approach: fast attack, soft decay, no overshoot, identical feel at any
frame rate. Warm physics; nothing bounces.

### The heat model (`scroller.js`)

```
heatTarget    = clamp(|d(smoothY)/dt| / 2200 × heatResponse)
heat  rises   with λ6   (the room notices immediately)
heat  cools   with λ0.9 (embers linger ~2s after you stop)
stretch       = clamp(|v| / 3200, 0, 0.55), λ8 up / λ2.5 down
```

`heat` feeds the shader (key-light gain, ember alpha) — motion literally
warms the page; stillness restores the calm. Reduced motion pins it to 0.

## The light field (one draw call)

One opaque fullscreen triangle, one fragment shader, no libraries:

- **Key light** — scripted waypoints down the page, centre always off-frame
  (warmth visible, source never). During arrival it is interpolated from the
  ADC mark's position (`MARK`) with a tight sigma: the light literally leaves
  the monogram and expands into place as `u_bloom` eases 0→1. While you
  scroll, `u_stretch` elongates it along its path — a carried lantern.
- **Embers** — two layers of sparse cell-hashed sparks (~14 % of cells) that
  rise, waft, and twinkle, alpha ∝ `u_heat`. Zero at rest by construction.
- **Drafting hairlines** — a ~1-device-px grid at ⅑-viewport cells, visible
  only inside the cursor's proximity pool at 5 % alpha: precision revealed
  by warmth. Gated to fine pointers.
- **Cursor light** — a ~300 px pool that follows the pointer and brightens
  near interactive elements (`pointer.energy`).
- **Fill + vignette + dither** — shadows never dead-black, a quiet frame,
  and a hash dither that kills gradient banding (sub-visible).
- Intensity maps to colour through the brand ramp heat-deep→heat→ember→gold
  with a filmic shoulder: hotter is brighter is more golden.

Fallback: no WebGL (or a lost context) → `html.lf-dead`, and a static CSS
gradient with the same light story shows through.

## The DOM layers

| layer | file | what it does |
|---|---|---|
| Frame fire | `depth.js` + CSS | the hero's drafting rectangle holds an interior of layered light (screen-blended over the shader) that idles softly and brightens as your pointer approaches; its glow leans toward you |
| Type heat | `typeheat.js` | headline lines split to glyphs, each with a hotter twin exactly on top (opacity-only, composited); warmth trails the cursor with fast attack / slow cool. The ember line's gradient is re-carried as per-letter colours at split time |
| Card sheens | `tilt.js` | a warm patch inside each card wakes from 340 px away, hugs the edge nearest your light, and tracks under the cursor on hover; cards lean ≤3.2° and lift 1.2 % |
| Sparks | `sparks.js` | five tiny rotated embers rise off the mail link on hover/focus, WAAPI transform+opacity, throttled, removed on finish |
| Telemetry | `main.js` | fixed mono chip, 4 Hz, real values only; yields (fades) while the footer is on screen; hidden on small screens, no-JS, and reduced motion |
| Floating planes / grain | CSS | unchanged mid-ground parallax discs + the brand's 2.5 % film grain |

## The arrival, beat by beat

```
0.05s  header fades in (the mark must exist before it can strike)
0.10s  the spark flares inside the A's counter   (CSS keyframe, 900ms)
0.12s  u_bloom 0→1 over 1.15s (ease-ignite): the light travels
       mark → hero waypoint, tight spark → wide key light
0.68s  kicker rises
0.85s  headline line 1 rises through its mask (1.05s, easeOutExpo)
1.00s  headline line 2 (per-letter ember→gold)
1.28s  sub · 1.44s CTAs · 1.68s scroll cue ("scroll — carry the light")
```

Deep links (loading mid-page) skip the theatre: instant composition.
The panel's **replay arrival** re-strikes from the top. Reduced motion:
the page arrives already lit, spark flare becomes a state swap.

## Performance

- **Compositor-only mutation.** Per-frame writes are `transform`/`opacity`
  (plus `--sweep-p` on one element and 4 Hz telemetry text). Layout reads are
  cached and re-measured on resize/fonts-ready; type-heat re-measures glyph
  rects at most every 400 ms, reads batched before writes.
- **Dirty-checked writes everywhere.** Settled cards, magnets, glyphs, and
  the frame fire stop writing entirely; idle cost is the shader draw plus a
  handful of comparisons.
- **One draw call** at `min(dpr, 1.5) × 0.85` resolution,
  `powerPreference: 'low-power'`. The ember/hairline additions are ~30
  ALU ops/px — noise for any GPU this decade.
- **Everything stops when hidden** (rAF cancelled on `visibilitychange`;
  clock re-bases on return). dt is clamped to 50 ms so springs and timelines
  survive jank.
- **Instant first paint.** No preloader; fonts swap with metrics-tuned
  fallbacks (zero CLS); the strike happens over readable content.

## Accessibility

- **Scrolling is never hijacked** — the scrollbar, keyboard, and assistive
  tech behave stock. Animations read a damped copy of `scrollY`.
- **Reduced motion is a design, not a kill switch**: instant composed
  arrival, 200 ms fade reveals, sweep rests lit, static light field that
  still tracks scroll position, frame fire at a fixed calm level; heat,
  embers, grid, type heat, sparks, tilt, magnetism, telemetry all off.
  Honoured live via `matchMedia`; the footer reports it truthfully.
- **The split headline stays readable**: the `<h1>` carries an `aria-label`
  with its full text; glyph spans are `aria-hidden`. Sparks also fire on
  keyboard focus, so the ignite moment isn't pointer-only.
- **No-JS parity**: the page renders complete and lit; a CSS safety
  animation re-lights everything at 2.6 s if the module script dies late.
- Semantic landmarks, skip link, visible focus rings, decorative layers
  `aria-hidden` + `pointer-events: none`.

## The tune panel

The spark button (bottom right). Sliders: animation speed, depth amount,
parallax intensity, glow strength, light softness, camera movement, scroll
sensitivity, **heat response**, background darkness. Layer toggles: light
field, cursor light, **drafting grid**, **ember sparks**, **type heat**,
**frame fire**, floating planes, film grain, mouse parallax, card tilt,
magnetism, scroll reveals, **telemetry**. Actions: replay arrival, copy
settings (JSON), reset. Settings persist (`?fresh=1` ignores); an fps meter
runs while open. All native inputs; Escape closes.

## Integrating into production later

1. **Tokens are already yours** (`css/tokens.css` mirrors production Night;
   only the `--fl-*` block is new).
2. **Reveal/sweep/grain use production idioms** (`data-reveal`/`.is-in`,
   `.sweep`/`--sweep-p`, `.grain`) — those transfer unchanged.
3. **The engine ports as a script island** — `engine/`, `interaction/`,
   `scene/depth.js` are dependency-free ES modules. Delete the panel, freeze
   tuned settings as constants (use **copy settings**).
4. **The light field is the one deliberate law-breaker** — production v1 is
   zero-WebGL by conviction. This shader is the candidate "earned moment":
   it lazy-inits after first paint, has a full CSS fallback with meaning
   parity, and costs one draw call. If v1 stays strict, ship the fallback +
   planes + frame fire + type heat + sparks (all CSS/DOM) and keep the
   shader for later — `createLightfield()` returning `null` already IS that
   path.
5. **The heat model is portable** — it only needs `scrollY` and a clock; on
   the production site it could drive the existing CSS drift layer's opacity
   instead of a shader.

### Tuning map (where the feel lives)

| feeling | knob |
|---|---|
| how hard scrolling ignites the room | `heat response` slider; divisors 2200/3200 in `scroller.js` |
| how long embers linger | cooling λ 0.9 in `scroller.js` |
| ember density / size | cell threshold 0.86 and `× 420` falloff in `lightfield.js` |
| how visible the drafting is | `0.05` grid gain in `lightfield.js` |
| glyph warmth radius / trail | `RADIUS` 150 and λ 14/3.5 in `typeheat.js` |
| strike tempo | bloom delay/duration in `main.js`; spark-flare keyframes in `main.css` |
| how far cards feel your light | `REACH` 340 in `tilt.js` |

## Known limits

- Light-path waypoints are tuned for this ~4.5-viewport page; longer pages
  should drive them from per-beat `viewProgress` instead of page progress.
- `?reduced=1` forces the JS reduced paths; the CSS `prefers-reduced-motion`
  block still needs the real OS setting.
- Splitting the headline into glyph spans drops cross-letter kerning —
  imperceptible in General Sans at display sizes, but a known tradeoff.
- WebGL context loss falls back to static gradients permanently (a calm
  fallback beats a flickering restore).
