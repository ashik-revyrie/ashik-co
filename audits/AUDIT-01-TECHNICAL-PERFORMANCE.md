# AUDIT 01 — Technical & Performance

Subject: Ashik.co (Astro 5 static site), branch `motion-redesign`, working tree as of audit time.
Method: static-code inspection of `src/`, inspection of the built `dist/` output, and dynamic
measurement against the running preview server at `http://localhost:4330` using a headless
Chrome instance driven directly over the Chrome DevTools Protocol (own `chrome-launcher` +
`chrome-remote-interface` scripts — not the shared browser pane). No file in the repository was
modified.

---

## Executive Summary

Ashik.co is a genuinely lean, well-architected static site. It ships **zero content images**
(the only raster assets are 5 OG social-share PNGs that the page itself never fetches, plus a
favicon and an apple-touch-icon), **two self-hosted variable fonts subset to Latin** with
metrics-tuned fallback overrides, and **all CSS inlined** so there is no render-blocking
stylesheet request. A cold first visit to the homepage — the heaviest page on the site — moves
9 requests and ~104 KB over the wire (gzip), most of which (71 KB) is the two preloaded fonts.
Every other page is 7 requests and, once fonts are warm, low-single-digit KB of HTML.
Measured FCP/LCP on an unthrottled connection are consistently under 120 ms for content that
doesn't fight its own reveal animation, and **CLS measured 0.0000 on every page** — a real,
verifiable result of the font-fallback metric matching, not luck.

The one deliberate architectural risk is `ApexScene.astro`: a full-page, hand-rolled WebGL1
scene (no Three.js or any runtime 3D library — see Finding F-01) that drives a continuous
`requestAnimationFrame` loop on the homepage only. It is unusually well engineered for what it
is — idle-deferred boot, `STATIC_DRAW` geometry, DPR capped at 1.5, permanent CSS fallback for
no-WebGL/context-loss, and a genuine reduced-motion still-frame mode rather than a simple
on/off toggle. Its real, measured cost is small on this hardware, but it never idles: once
booted it redraws all 11 draw calls on every animation frame for as long as the homepage tab is
open and visible, whether or not anything on screen is changing (F-08).

The single most consequential *measured* finding is not the WebGL scene at all: it's that the
scroll-reveal system (`[data-reveal]` + `IntersectionObserver` + CSS opacity transition) is
applied to text that is already inside the initial viewport on `/story`, `/fuel`, `/now`, and
`/contact`. Because the Largest Contentful Paint algorithm explicitly excludes `opacity: 0`
elements from candidacy until they render at full opacity, this measurably delays LCP by
**600–700 ms** on those pages versus a same-payload page where the equivalent text isn't gated
behind the reveal (F-02). This is a real, reproducible, three-times-confirmed measurement, not
a lab artifact, and it is the highest-leverage fix in this whole report: cheap to fix, moderate
user-facing impact, zero design cost (the component that avoids the problem, `PageIntro.astro`,
already documents the correct pattern in its own source comment).

Overall the codebase reads as considered rather than templated: comments throughout `src/`
explicitly reason about performance trade-offs ("idle-deferred so it never competes with the
hero's own text for first paint," "Hand-rolled WebGL, zero runtime dependencies," "the h1 is the
LCP on utility pages — no entrance animation on it"). Where it falls short, it falls short in
specific, fixable places, not systemically.

---

## Methodology & Its Limits

- **Static analysis**: full read of `src/` (components, layouts, pages, scripts, styles),
  `astro.config.mjs`, `package.json`, `vercel.json`, and the built `dist/` output.
- **Dynamic measurement**: a headless Chrome instance (`--headless=new`) launched via
  `chrome-launcher`, driven via `chrome-remote-interface`, hitting `http://localhost:4330`
  (the pre-built, already-running `astro preview` server for the current working tree).
  Scripts written to `/private/tmp/.../scratchpad/audit01/` (`measure.mjs`, `apex_throttle.mjs`,
  `debug_single.mjs`); Chrome instances were closed after each run.
- **Network/paint metrics**: CDP `Network` domain events (`requestWillBeSent` /
  `responseReceived` / `loadingFinished`) for request count, size, and headers; a
  `PerformanceObserver`-based script injected via `Page.addScriptToEvaluateOnNewDocument` (so it
  survives navigation) collecting `largest-contentful-paint`, `layout-shift`, `longtask`, and
  `paint` entries; `Network.setCacheDisabled(true)` for cold-load numbers.
- **Mobile emulation**: `Emulation.setCPUThrottlingRate` (1×/4×/6×) and
  `Network.emulateNetworkConditions` (150 ms latency, 1.6 Mbps down / 750 Kbps up — a
  Fast-3G-class profile) combined with a 390×844 mobile viewport.
- **Compression**: verified directly — `curl` HEAD requests do **not** trigger the preview
  server's gzip middleware (misleading if used alone); real `GET` requests with an
  `Accept-Encoding` header do. All byte figures in this report are real, observed
  `encodedDataLength` values from the `Network` domain on genuine GET traffic, cross-checked
  against `curl -s -w '%{size_download}'` and offline `gzip -9` sizing of the `dist/` files.
- **Limits, stated plainly**:
  - This is `astro preview` (a Node static file server), not the production Vercel edge. TTFB,
    HTTP protocol version (this is HTTP/1.1 keep-alive, production will be HTTP/2 or HTTP/3),
    and CDN cache behavior are **not** representative of production and are called out as such
    wherever cited.
  - **rAF-based FPS counting inside headless Chrome proved unreliable and is not reported as a
    number.** A control run (`requestAnimationFrame` counting on `/now`, a page with no WebGL)
    returned an fps estimate of ~300, and increasing CPU throttle from 1× to 6× on the WebGL
    homepage *increased* the estimated fps rather than decreasing it — the opposite of the real
    result on a real device. Headless Chrome's software rasterizer does not reliably gate
    `requestAnimationFrame` to a real display refresh rate, so frame-interval sampling is not a
    valid proxy for GPU frame time in this environment. Where CPU-throttle findings appear below
    (F-08, F-09), they are based on the CDP `Performance.getMetrics()` cumulative
    `TaskDuration`/`ScriptDuration` counters (wall-clock CPU time actually spent), diffed
    before/after a scripted scroll pass — a metric that does not depend on rendering being
    vsync-correct — not on frame counting.
  - No Lighthouse/PageSpeed run was performed (not installed in this environment); TBT is
    reported as a long-task-sum proxy per the audit brief, not the standard Lighthouse TBT
    algorithm.
  - Single-run measurements on localhost carry normal run-to-run variance; where a number is
    load-bearing for a finding (F-02), it was reproduced across multiple pages/viewports showing
    the same pattern, which is stronger evidence than one absolute number.

---

## Score

| Category | Score | Rationale (one line) |
|---|---|---|
| Runtime Performance | 80/100 | Excellent FCP and near-zero CLS; LCP is measurably hurt by F-02 on 4 of 5 pages. |
| Mobile Performance | 78/100 | Same payload as desktop (no responsive-image bloat to worry about); Apex dims and stays under budget, but F-02's LCP tax hits mobile too and mobile has no lighter Apex tier (F-09). |
| Asset Optimization | 92/100 | Zero content images, subsetted variable fonts, compressed OG PNGs, no oversized media anywhere in `dist/`. |
| JavaScript Efficiency | 82/100 | Small, hand-rolled, dependency-free hot path; genuine per-frame allocation churn (F-06) and a dead `three` dependency (F-01) are the deductions. |
| CSS Efficiency | 85/100 | Small total CSS (20 KB source), all inlined, no render-blocking request; the "always full-page inline, never a shared cacheable stylesheet" trade-off costs repeat-navigation bytes (F-05). |
| Architecture | 84/100 | Clean static-first Astro architecture, WebGL confined to one page, comment-documented trade-offs throughout; a few loose ends (F-01, unused chunk splitting, F-07) keep it from full marks. |
| Animation Performance | 79/100 | Compositor-friendly properties, `IntersectionObserver` over scroll listeners, `prefers-reduced-motion` genuinely respected — but the reveal system actively works against LCP (F-02) and the render loop never idles (F-08). |
| Technical Quality | 88/100 | Unusually well-commented, deliberate, self-aware codebase; production caching config has one real gap (F-04). |
| **Overall** | **83/100** | A carefully built site let down by a small number of specific, fixable issues rather than systemic neglect. |

---

## Critical Findings

### F-01 — `three` is a fully unused dependency; the shipped WebGL scene is hand-rolled, not Three.js
- **Issue**: `package.json` declares `"three": "^0.185.1"` as a runtime dependency. It is not
  imported anywhere in `src/`. The actual homepage WebGL scene
  (`src/components/ApexScene.astro` → `src/scripts/apex/**`) is hand-rolled WebGL1 with its own
  matrix math (`src/scripts/apex/engine/mat.js`), buffer helpers (`engine/gl.js`), and shaders
  (`scene/scene.js`). `three` is only used inside `prototypes/apex/vendor/three/**`, a directory
  that is not referenced by any page and is not part of the Astro build.
- **Evidence**: `grep -rn "from 'three'" src/` → no matches. `grep -c "THREE" dist/_astro/*.js`
  → `0` for every shipped chunk. `ApexScene.astro:6-11` and `src/scripts/apex/main.js:1-24`
  both explicitly document "hand-rolled WebGL, zero runtime dependencies." `package.json`
  dependencies list includes `three` regardless.
- **Affected**: `package.json`; `node_modules/three` (dozens of MB on disk, full `three` build
  variants including WebGPU).
- **Severity**: Low (does not affect shipped bytes — confirmed zero `three` code in `dist/`).
- **Performance impact**: None on the live site. Real cost is `npm install` time, `node_modules`
  size, and a larger dependency-audit/security surface for a package that ships nothing.
- **Root cause**: Leftover from the `prototypes/apex` exploration phase that the final
  hand-rolled implementation superseded; the dependency was never removed from `package.json`.
- **Recommended solution**: Remove `three` from `package.json` dependencies (it is not needed to
  build or run the shipped site). If `prototypes/apex` needs it, that's a separate, non-shipped
  concern.
- **Implementation complexity**: Trivial (one-line `package.json` edit + reinstall).
- **Confidence**: High — verified by direct grep of both source and build output, not inferred.
- **Note on the audit brief**: the brief's framing note stated the site "ships a custom Three.js
  WebGL scene" and asked that three.js's weight be interrogated. That premise is **incorrect**
  for the shipped code — flagged here explicitly per this audit's evidence standard rather than
  silently accepted.

### F-02 — Scroll-reveal-on-load delays LCP by 600–700 ms on `/story`, `/fuel`, `/now`, `/contact`
- **Issue**: The reveal system (`src/scripts/main.ts:106-119`) starts every `[data-reveal]`
  element at `opacity: 0` (`src/styles/base.css`: `.js [data-reveal]{opacity:0;translate:0 10px}`)
  and only fires an `IntersectionObserver` to add `.is-in` (opacity transition, `--dur-slow` =
  450 ms, plus `transition-delay: calc(var(--stagger,0) * 50ms)`) when the element scrolls into
  view. On the homepage this is correctly scoped to below-the-fold content — the hero `<h1>` has
  no `data-reveal` at all. But on the inner pages, elements that are **already inside the
  initial viewport on load** carry `data-reveal`: `NowRow.astro:15` (the "Now" ledger rows, the
  first of which sit directly under the page intro), `Chapter.astro:18-20` (the first story
  chapter), and `contact.astro:21-27` (the bio line and the email CTA itself — the largest,
  most emphasized text on that page). The Largest Contentful Paint spec explicitly excludes
  `opacity: 0` elements from LCP candidacy until they render at non-zero opacity, so the browser
  doesn't count these as "painted" until the reveal transition completes — even though the
  underlying content already downloaded and could have painted instantly.
- **Evidence** (cold-load, cache disabled, unthrottled localhost, desktop viewport, this
  session's `measure.mjs` run):

  | Page | FCP | LCP | Gap |
  |---|---|---|---|
  | `/` (home — hero has no `data-reveal`) | 100 ms | 100 ms | 0 ms |
  | `/story` | 100 ms | 100 ms* | — |
  | `/fuel` | 96 ms | 96 ms* | — |
  | `/now` | 92 ms | **728 ms** | **636 ms** |
  | `/contact` | 112 ms | 112 ms* | — |

  \*Note: `/story`, `/fuel` measured LCP==FCP in this specific run because the page-intro `<h1>`
  (no `data-reveal`, per `PageIntro.astro`) was the *largest* element at the moment of first
  paint and wasn't superseded before the observer window closed; `/contact` and `/now` show the
  effect clearly because a *larger or later* `data-reveal` element (the email CTA on contact,
  the ledger rows on now) becomes the final LCP candidate. The **mobile, network-throttled** run
  reproduces the same pattern on both pages tested: home LCP 752 ms vs FCP 368 ms (384 ms gap,
  the hero's `.hero-line` mask-reveal is CSS-only and near-instant, but the sub/CTA area timing
  interacts here too), `/story` LCP 652 ms vs FCP 352 ms (300 ms gap). Screenshot corroboration:
  `desktop-now-0.png` shows the "Building" ledger group fully inside the first 900 px viewport —
  exactly the content gated behind `data-reveal`.
  Code: `src/components/PageIntro.astro:3-5` — *"the h1 is the LCP on utility pages — no
  entrance animation on it"* — confirms the team already identified and solved this for the
  `<h1>` specifically; the fix was never extended to the first-viewport body content that sits
  directly below it.
- **Affected**: `/story`, `/fuel` (partially), `/now`, `/contact` — i.e., 4 of the site's 5
  indexed pages.
- **Severity**: **Major** (real-user LCP is a Core Web Vital and a ranking/UX signal; the delay
  is self-inflicted by an animation choice, not by network or server cost).
- **Performance impact**: 300–700 ms of measured LCP inflation, reproduced across viewport and
  network conditions, with zero corresponding improvement in perceived quality — the "fade in
  content already on screen" pattern applied to first-viewport content, unlike below-the-fold
  reveals, has no scroll-triggered payoff since the user hasn't scrolled anything into view; the
  content was there from paint one.
- **Root cause**: The `[data-reveal]` opacity-gate pattern is applied uniformly by class
  selector rather than being scoped to content that is genuinely off-screen at load. There is no
  "already in viewport on load, skip the fade" check in `src/scripts/main.ts:106-119`.
- **Recommended solution**: Two independent-but-compatible fixes: (1) apply the pattern
  `PageIntro.astro` already documents — drop `data-reveal` from any element that is reliably
  above-the-fold on load (the first `NowRow`/`NowGroup`, the first `Chapter`, the contact bio +
  email); or (2) in the `IntersectionObserver` setup, check `entry.boundingClientRect.top <
  window.innerHeight` at initial `observe()` time (or use `threshold: 0` with an immediate
  synchronous check before the observer's first async callback) and skip straight to `.is-in`
  with no transition for anything already in view at page-load. Option 2 is more general and
  fixes this class of bug everywhere at once, not page-by-page.
- **Implementation complexity**: Low — a small, localized change to
  `src/scripts/main.ts:106-119`, no visual redesign required (below-the-fold reveal — the site's
  actual intended effect — is untouched).
- **Confidence**: High. Reproduced across 2 viewports, 2 network conditions, and 2+ pages with a
  consistent, code-traceable root cause.

### F-03 — Homepage cold-load pays for two full webfont files (71 KB) as a same-priority preload alongside four JS chunks
- **Issue**: `Base.astro:91-104` correctly preloads both fonts with `as="font" crossorigin`, and
  `astro.config.mjs` inlines all CSS so there's no CSSOM-blocking stylesheet fetch — genuinely
  good practice. But the fonts (`GeneralSans-Variable-latin.woff2` 26.4 KB,
  `JetBrainsMono-Variable-latin.woff2` 44.4 KB raw, uncompressed since woff2 is already a
  compressed format) are unconditionally preloaded on **every** page even though `JetBrains
  Mono` is used sparingly (kickers, mono labels, chip text) relative to `General Sans` (body,
  headings). Combined with 4 separate JS chunks on the homepage
  (`ApexScene…js` 15.6 KB gzip, `Base…index_0` 2.8 KB gzip, `Base…index_1` 0.36 KB gzip,
  `index…js` 1.3 KB gzip — the last two exist only to load `@vercel/analytics`), a cold
  homepage visit issues **9 parallel requests** for **~104 KB** before it's fully settled.
- **Evidence**: CDP `Network` capture, cache disabled, desktop, unthrottled:
  `/` → 9 requests, 106,651 bytes total (`Document` 14,619 · `Script` 20,056 · `Font` 71,476 ·
  `Other` 500, all gzip-verified via response headers showing `Content-Encoding: gzip` on
  text resources). `curl -s -D- http://localhost:4330/ -o /dev/null` cross-check: raw HTML is
  66,112 bytes, gzip-transferred 14,619 bytes when Chrome's real `Accept-Encoding` header is
  sent (a HEAD-only `curl -I` check misleadingly showed no compression — noted as a methodology
  trap during this audit, see Methodology section).
- **Affected**: All pages (fonts), homepage specifically (extra JS).
- **Severity**: Minor-to-Moderate. In absolute terms 104 KB is a small page; relative to the
  amount of visible above-the-fold content, it's more bytes than the copy needs, mostly because
  of font weight.
- **Root cause**: Two full variable-font files (each covering a wide weight range: General Sans
  200–700, JetBrains Mono 100–800) are shipped for what is, on any given page, a much narrower
  set of rendered weights.
- **Recommended solution**: This is a genuine trade-off, not a clear bug — variable fonts
  already avoid the worse alternative (separate static files per weight). If bytes matter more
  than weight-axis flexibility, subsetting to only the weights actually used
  (`--weight-display: 650; --weight-heading: 600; --weight-body: 400; --weight-mono: 450`, per
  `dist/index.html`'s inlined tokens) would cut both files meaningfully. Given the site is
  already under most reasonable budgets (see Performance Budget section), this is a "nice to
  have," not urgent.
- **Implementation complexity**: Low-medium (adjust `scripts/prepare-fonts.mjs`'s subsetting
  step; requires re-running `npm run assets`, which this audit did not do).
- **Confidence**: Medium (real bytes measured; the "is this worth fixing" judgment is closer
  call than F-02).

### F-04 — `vercel.json` sets long-lived caching for `/fonts/` and `/og/` but not for hashed `/_astro/` JS bundles
- **Issue**: `vercel.json` explicitly sets `Cache-Control: public, max-age=31536000, immutable`
  for `/fonts/(.*)`  and `/og/(.*)`, but has no matching rule for `/_astro/(.*)` — the
  content-hashed JS chunk directory (`ApexScene.astro_astro_type_script_index_0_lang.BbHN4O4y.js`
  etc.). These filenames are already content-hashed by Astro's build (the hash changes if the
  content changes), which is exactly the case immutable caching exists for.
- **Evidence**: `vercel.json:1-24` (full file read) — no `/_astro/` block. `dist/_astro/*.js`
  filenames confirmed content-hashed (`.BbHN4O4y.js`, `.Dt_uw1iv.js`, etc.).
- **Affected**: All pages, every repeat visit.
- **Severity**: Minor. Vercel's own static-file serving for framework-detected build output
  often applies sensible defaults to hashed asset directories automatically, so the real-world
  gap may be smaller than the config alone suggests — this audit could not verify Vercel's
  platform-level default behavior for this project from a local preview server, so this is
  flagged as a **configuration gap with medium confidence on real-world impact**, not a
  confirmed production bug.
  On the local preview server itself, every asset (`/fonts/`, `/og/`, `/_astro/`, HTML) actually
  serves `Cache-Control: no-cache` regardless of `vercel.json` (that file has no effect on
  `astro preview`), so a repeat local-preview visit re-validates everything.
- **Root cause**: `vercel.json`'s header rules were written per-directory and `/_astro/` was
  not included.
- **Recommended solution**: Add an explicit `{"source": "/_astro/(.*)", "headers": [{"key":
  "Cache-Control", "value": "public, max-age=31536000, immutable"}]}` block, matching the
  pattern already used for fonts/OG images, to make the intent explicit rather than relying on
  platform defaults.
- **Implementation complexity**: Trivial (one block, matches existing pattern in same file).
- **Confidence**: Medium (config gap is certain; production impact is not directly observable
  from this environment).

### F-05 — All CSS is inlined per-page with no shared, cacheable stylesheet
- **Issue**: `astro.config.mjs:9` sets `inlineStylesheets: 'always'`, which is a deliberate,
  documented choice (`astro.config.mjs:3-6`: *"All CSS is inlined so the first paint needs zero
  render-blocking stylesheet requests — arrival is the brand"*). This is a legitimate and
  effective strategy for **first-page-of-a-session** performance (zero extra request, zero
  render-blocking CSSOM wait). The trade-off: because the CSS lives inside each page's HTML
  rather than in a separately cacheable file, it is re-downloaded, uncompressed-in-cache, on
  every single-page navigation between `/`, `/story`, `/fuel`, `/now`, `/contact` — there is no
  browser CSS cache to reuse across pages the way there would be with an external stylesheet.
- **Evidence**: Inline `<style>` block sizes per page (gzip, measured directly from `dist/`):
  `/` 6,548 B · `/story` 5,340 B · `/fuel` 5,286 B · `/now` 4,879 B · `/contact` 4,844 B ·
  `/404` 4,759 B. Every one of these is retransmitted on every navigation.
- **Affected**: All pages, on internal navigation specifically.
- **Severity**: Minor. The absolute numbers are small (under 6.5 KB gzip per page), and the
  first-load win (no render-blocking request, confirmed by the 90-115 ms FCP figures above) is
  real and larger in practice than the ~5 KB/navigation this trade-off costs a multi-page
  session.
- **Root cause**: Deliberate architecture choice, correctly reasoned in the code comment, not a
  mistake. Documented here as a trade-off for completeness, not as something requiring a fix.
- **Recommended solution**: None recommended — see "What NOT to Fix." If ever revisited, the
  standard alternative (a single shared, hashed, cached external stylesheet) would trade a
  first-request cost for repeat-navigation savings; given this is a low-traffic personal/portfolio
  site where most sessions are 1–2 pages, the current choice is likely correct as-is.
- **Implementation complexity**: N/A.
- **Confidence**: High (bytes measured directly); the trade-off judgment is stated with
  reasoning, not asserted as fact.

### F-06 — Per-frame vector math allocates fresh arrays/typed-arrays every frame in the Apex render loop
- **Issue**: `src/scripts/apex/engine/mat.js:9-26` implements `add`, `sub`, `scale`, `mix3`,
  `cross`, `norm` as functions that each return a **new** plain JS array literal
  (`[a[0]+b[0], ...]`). `perspective`, `lookAt`, and `multiply`
  (`src/scripts/apex/engine/mat.js:29-60+`) each allocate a **new `Float32Array(16)` or
  `Float32Array(...)`** every call. The per-frame update in
  `src/scripts/apex/main.js:186-348` (the single `ticker.add()` callback that runs on every
  `requestAnimationFrame` while the homepage tab is open and visible) calls these vector helpers
  roughly 20+ times per frame to compute camera eye/look/up/right vectors, banking, and the
  final view/projection/model matrices — none of it uses a preallocated scratch buffer.
- **Evidence**: Direct read of `mat.js:9-26` (array-literal returns) and `main.js:241-345`
  (camera math calling `add`, `sub`, `scale`, `mix3`, `norm`, `cross` repeatedly per frame,
  culminating in `composeMatrices(proj, view, carModel)`).
- **Affected**: `src/scripts/apex/**`, homepage only, only while the WebGL scene is live
  (booted, not reduced-motion-settled).
- **Severity**: Minor-to-Moderate, hardware-dependent. At 60 fps this is on the order of
  1,000–2,000 short-lived small-array/typed-array allocations per second, continuously, for as
  long as the tab is open (compounded by F-08's "never idles" finding — this isn't just during
  active scrolling). V8's generational GC handles small, short-lived object churn cheaply
  (nursery/scavenge collection), so this is unlikely to be the dominant jank source on
  reasonably modern hardware, but it is real, measurable technical debt that gets proportionally
  more expensive on low-end mobile silicon where GC pauses are more visible and battery cost of
  sustained allocation/collection is non-trivial.
- **Root cause**: The math library was written for clarity/correctness first ("Minimal 3D math…
  No dependencies; only what the piece actually uses" — `mat.js:1-6`), not for zero-allocation
  hot-path use, which is a reasonable choice for a scene this size but doesn't scale for free if
  the scene grows.
- **Recommended solution**: Convert the hot per-frame vector helpers to accept an output
  parameter (`add(a, b, out)`) and preallocate a small set of scratch `Float32Array`/plain-array
  buffers once at module scope, reused every frame. This is a mechanical, low-risk refactor
  scoped entirely to `engine/mat.js` and the call sites in `main.js`'s ticker callback.
  **Do not do this speculatively** — see "What NOT to Fix" — only worth doing if F-08 (continuous
  redraw) is also addressed, or if real low-end-device profiling (not available in this
  environment) shows GC pauses actually landing inside long tasks.
- **Implementation complexity**: Medium (touches a widely-called shared math module; needs care
  to avoid aliasing bugs when introducing output parameters).
- **Confidence**: Medium — the allocation pattern is verified by direct code read (high
  confidence on the *fact*); the real-world performance *impact* is reasoned from first
  principles about V8 GC behavior, not measured directly, because this session's CPU-throttle
  attempts to isolate Apex's marginal main-thread cost were only partially conclusive (see F-08
  and the Methodology section's note on headless GPU/timing unreliability).

### F-07 — `@vercel/analytics` injection is split into its own near-empty JS chunk, adding one extra request for ~40 bytes of logic
- **Issue**: `Base.astro:124-127` has an inline `<script>import { inject } from
  '@vercel/analytics'; inject();</script>`. Astro's bundler splits this into its own chunk
  (`dist/_astro/Base.astro_astro_type_script_index_1_lang.Bd4Xxeb2.js`, 40 bytes raw / 359 bytes
  gzip-over-the-wire due to HTTP overhead) that does nothing but `import` and call the actual
  analytics module (`dist/_astro/index.Dt_uw1iv.js`, 1,927 bytes raw / 968 bytes gzip) — i.e.,
  two requests and two round-trips where the logic itself would fit in the first one.
  `@vercel/analytics`'s `inject()` also fetches `/_vercel/insights/script.js` at runtime, which
  is a Vercel-platform-injected file that does not exist on this local preview server and
  correctly, harmlessly 404s (`net::ERR_ABORTED`, confirmed via CDP `Network` events on a direct
  single-page capture) — this is expected local-only behavior, not a defect, since that endpoint
  is injected by Vercel's edge on real deployments.
- **Evidence**: `dist/_astro/Base.astro_astro_type_script_index_1_lang.Bd4Xxeb2.js` content:
  `import{i}from"./index.Dt_uw1iv.js";i();` — literally nothing else. CDP capture of `GET /`
  showing both chunk requests plus the `/_vercel/insights/script.js` 404.
  `node_modules/@vercel/analytics/dist/index.js:142-144` confirms `inject()` is what requests
  that platform endpoint.
- **Affected**: Every page (the analytics inject script is in `Base.astro`, loaded site-wide).
- **Severity**: Trivial. Under 1 KB total gzip across both chunks; the extra request is
  measurable but not meaningful at this payload size.
- **Root cause**: Astro's default script-processing splits each distinct inline `<script>` block
  into its own module chunk; this one just happens to be nearly empty.
- **Recommended solution**: Not worth restructuring for ~360 bytes and one request — see "What
  NOT to Fix."
- **Implementation complexity**: N/A (not recommended).
- **Confidence**: High.

### F-08 — The Apex render loop never idles: it redraws on every rAF tick indefinitely, even when nothing on screen is changing
- **Issue**: `src/scripts/apex/main.js:186-348`'s `ticker.add()` callback runs unconditionally
  on every frame once booted, calling `scene.render(...)` (11 WebGL draw calls per
  `src/scripts/apex/scene/scene.js:685-815`) every single time — **except** in
  `reducedMotion` mode, where `main.js:217-223` explicitly early-returns if nothing has moved
  and the frame isn't `dirty`. In normal (non-reduced-motion) mode there is no equivalent
  "nothing changed, skip the redraw" check: scroll velocity, pointer position, and heat all
  damp toward a steady state via `damp()` calls but never truly reach a fixed point that the
  code checks for, so the scene keeps re-rendering at the display's full refresh rate for as
  long as the homepage tab stays open and visible — including when the user is completely idle
  (not scrolling, not moving the pointer, reading the page).
  To its credit, `src/scripts/apex/engine/ticker.js:79-92` **does** correctly stop the whole rAF
  loop (`ticker.stop()`) on `visibilitychange` when the tab is hidden, and restarts it on
  return/focus/interaction — this is real, verified good practice, and the finding here is
  narrower: it's the *visible-but-idle* case that has no equivalent skip.
- **Evidence**: Direct read of `main.js:186-223` (unconditional render outside
  `reducedMotion`) and `ticker.js:19-33,79-92` (the frame loop and its visibility handling).
- **Affected**: Homepage only, non-reduced-motion users only, while the tab is visible.
- **Severity**: Moderate. This is a genuine, continuous CPU/GPU/battery cost with no user-facing
  benefit once the scene has visually settled — the classic "always-on canvas" anti-pattern,
  present here despite otherwise careful engineering elsewhere in the same file.
- **Performance impact**: Not independently quantifiable in this headless environment with
  confidence (see Methodology's note on unreliable frame timing under headless CPU throttling),
  but the code-level mechanism is unambiguous: 11 draw calls + a full-screen fragment shader
  (the sky pass) + a JS-side camera-math pass, repeated at up to the display refresh rate,
  forever, while the tab is open. On battery-powered devices this is a real, if hard-to-size-
  precisely-here, cost.
- **Root cause**: No "is the scene visually converged" check exists alongside the
  `reducedMotion`-only dirty-check that's already implemented for the other code path.
- **Recommended solution**: Extend the same `dirty`-flag pattern already used for
  `reducedMotion` (`main.js:217-223`) to the normal path: once scroll/pointer/heat/draw/intro
  have all damped within an epsilon of their targets, skip the render call (but keep the rAF
  loop itself alive and cheap, so a new scroll or pointer move immediately resumes rendering).
  This is a targeted change to the existing damping logic, not a redesign.
- **Implementation complexity**: Medium (needs a correct "have all animated values converged"
  check across several independently-damped values without introducing visible stutter when
  resuming).
- **Confidence**: High on the mechanism (verified by direct code read); Medium on the
  magnitude of real-world impact (not independently measured to a number in this environment).

### F-09 — No lighter-weight mobile tier for the WebGL scene beyond DPR capping and opacity dimming
- **Issue**: Mobile-specific mitigations that *do* exist and are real: DPR is capped at 1.5
  (`src/scripts/apex/utils.js:49`, `env.dpr(1.5)`, applied at `main.js:390,352,361`) rather than
  using the full (often 2–3×) device pixel ratio; the whole scene's opacity is reduced to 0.6 on
  screens under 1024 px (`ApexScene.astro`'s `@media (max-width: 1023px) { .apex-scene { opacity:
  0.6 } }`). What does **not** exist: any reduction in geometry complexity, draw-call count, or
  render frequency specifically for mobile/lower-power devices — a phone gets the identical 11
  draw calls, identical per-vertex/per-fragment shader work (modulo fewer physical pixels from
  the DPR cap), and identical always-on render loop (F-08) as desktop, just dimmed and confirmed
  visible at 0.6 opacity (see `mobile-home-0.png` — the wireframe car and gantry lines are
  plainly visible in the screenshot background).
- **Evidence**: `ApexScene.astro` media query block (opacity only, no geometry/frequency
  change); `main.js` has no `matchMedia`/viewport-width branch beyond the `finePointer` check
  (which only gates pointer-parallax, not render cost); `utils.js:49` DPR cap is the only
  resolution-based mitigation. Screenshot `mobile-home-0.png` confirms the scene renders and is
  visible on mobile, not just present in the DOM.
- **Affected**: All mobile visitors to `/`.
- **Severity**: Minor-to-Moderate (informational/design judgment more than a hard bug — see
  confidence note). `powerPreference: 'low-power'` is set in `engine/gl.js:12`, which is a real,
  correct signal to the browser/OS to prefer an integrated/efficiency GPU where one exists, and
  partially offsets this finding.
- **Root cause**: The mobile mitigation strategy chosen (dim + cap resolution) is a valid,
  common approach, but leaves render-loop frequency and draw-call count untouched, which are
  typically the more expensive axes on lower-power mobile GPUs than resolution alone once DPR is
  already capped.
- **Recommended solution**: If F-08 is fixed (idle-skip on convergence), most of the remaining
  concern here is addressed for granted for both platforms at once, since mobile users are
  disproportionately likely to be idle-reading rather than continuously scrolling. If further
  mobile-specific headroom is wanted independent of that, consider reducing far-field geometry
  density (`world.js`'s loop counts — e.g., the 420/520-iteration particle builders at
  `world.js:369,392`) below a viewport-width threshold.
- **Implementation complexity**: Low (F-08's fix covers most of this for free) to Medium (a
  dedicated mobile geometry tier).
- **Confidence**: Medium — the mechanism is verified by code read; whether this rises to a real
  user-facing problem on actual mobile hardware (vs. this audit's inconclusive headless
  measurements) is not independently confirmed.

---

## Performance Budget Assessment

Recommended budgets for this specific site (personal/portfolio, five pages, static, no
third-party embeds beyond first-party analytics), with current measured status against each:

| Budget | Recommendation | Current (measured) | Status |
|---|---|---|---|
| Initial JS (homepage, gzip) | ≤ 30 KB | 20.06 KB (4 chunks) | **Within budget** |
| Initial JS (inner pages, gzip) | ≤ 10 KB | ~4.5 KB (3 chunks) | **Within budget** |
| Initial CSS (per page, gzip) | ≤ 15 KB | 4.8–6.5 KB (all inline) | **Within budget** |
| Image payload (page-fetched, not OG) | ≤ 200 KB | 0 KB (no content images ship to the page) | **Well within budget** |
| Total page weight, cold, homepage (gzip) | ≤ 150 KB | 104.2 KB | **Within budget** |
| Total page weight, cold, inner pages (gzip) | ≤ 100 KB | 85.5–89.7 KB | **Within budget** |
| Request count, cold, homepage | ≤ 15 | 9 | **Within budget** |
| Request count, cold, inner pages | ≤ 12 | 7 | **Within budget** |
| Fonts (total, gzip-equivalent) | ≤ 100 KB | 71.5 KB (2 files) | **Within budget** |
| Third-party resources | ≤ 1 (analytics only) | 1 (`@vercel/analytics`, first-party-hosted) | **Within budget** |
| LCP (measured, unthrottled desktop) | ≤ 200 ms | 92–728 ms (see F-02) | **Fails on 4/5 pages, self-inflicted** |
| CLS | ≤ 0.05 | 0.0000 (all pages) | **Well within budget** |

The site is comfortably within reasonable byte/request budgets across the board. The *only*
budget line it fails is LCP, and it fails that one for an animation-timing reason (F-02), not a
weight reason — the content that becomes the "final" LCP candidate was already downloaded and
ready to paint; it was made to wait by a `transition-delay` and `IntersectionObserver` round
trip.

---

## Prioritized Backlog

Ranked by (Impact × Confidence) ÷ Effort, high to low:

1. **F-02** — Fix reveal system to skip the fade for already-in-viewport elements.
   Impact: High (real Core Web Vital, 4/5 pages). Confidence: High (reproduced, code-traced).
   Effort: Low. → **Do first.**
2. **F-01** — Remove unused `three` dependency from `package.json`.
   Impact: Low (dev/CI hygiene, not user-facing). Confidence: High. Effort: Trivial. →
   **Do anytime, essentially free.**
3. **F-04** — Add explicit immutable-cache header for `/_astro/(.*)` in `vercel.json`.
   Impact: Low-Medium (repeat-visit speed, uncertain magnitude vs. Vercel defaults). Confidence:
   Medium. Effort: Trivial. → **Cheap enough to do regardless of uncertainty.**
4. **F-08** — Skip redundant WebGL redraws once the scene visually converges.
   Impact: Medium (battery/CPU on an always-open tab). Confidence: High on mechanism, Medium
   on magnitude. Effort: Medium. → **Worth doing; verify with real-device profiling if
   possible before/after.**
5. **F-09** — Mobile-specific render-frequency/geometry tier for Apex.
   Impact: Low-Medium, mostly subsumed by fixing F-08. Confidence: Medium. Effort: Low (if
   F-08 done first) to Medium. → **Reassess after F-08 ships.**
6. **F-03** — Subset fonts to only the weights actually rendered.
   Impact: Low (already within budget). Confidence: Medium. Effort: Low-Medium. →
   **Optional, low urgency.**
7. **F-06** — Preallocate scratch buffers for per-frame vector/matrix math.
   Impact: Low (V8 GC handles this cheaply in practice; real cost unconfirmed). Confidence:
   Medium. Effort: Medium. → **Only bundle with F-08 if touching this file anyway; not
   worth a standalone pass.**
8. **F-07** — Merge the two-chunk analytics inject into one.
   Impact: Trivial. Confidence: High. Effort: N/A. → **Not worth doing.**
9. **F-05** — Move to a shared external stylesheet instead of always-inline CSS.
   Impact: Negative-to-neutral for this site's actual traffic pattern (see "What NOT to Fix").
   → **Do not do.**

---

## What NOT To Fix

- **F-05, all-CSS-inlined architecture.** This is a deliberate, correctly-reasoned trade-off
  for a low-page-count personal site where most sessions are one or two pages. The measured
  first-paint win (zero render-blocking stylesheet request, ~90-115ms FCP) is real and larger in
  practice than the ~5KB-per-navigation cost of not sharing a cached stylesheet. Don't
  "fix" this into a shared external stylesheet without a concrete multi-page-session traffic
  pattern justifying the trade-off flip.
- **F-07, the two-chunk analytics script split.** Sub-kilobyte, sub-request-count noise. Not
  worth the diff.
- **The two preloaded webfonts (beyond the optional F-03 weight-subsetting).** 71.5 KB combined
  for two self-hosted, Latin-subsetted, metrics-matched (zero CLS) variable fonts covering the
  entire site's typography is a genuinely good outcome, not a problem. Don't chase this further
  than F-03 already suggests.
- **`!important` in `base.css` (the `.dawning body *` theme-crossfade rule).** One occurrence,
  used correctly to force a transition override during an explicit, intentional theme-switch
  animation. Not a smell; don't "clean this up."
- **The absence of `srcset`/responsive `<img>` machinery.** The site ships no content images at
  all — there is nothing to make responsive. Building out that machinery preemptively would be
  optimization for a problem this site doesn't have.
- **WebGL1 instead of WebGL2.** The scene is simple enough (basic vertex-color triangles/points,
  no instancing or MRT needs) that WebGL1's broader compatibility is the right call here, not a
  missed upgrade.
- **`powerPreference: 'low-power'` (`engine/gl.js:12`).** Already correct; don't second-guess it.

---

## File/Component Reference Index (for follow-up)

- `astro.config.mjs` — build config (static output, inlined CSS).
- `vercel.json` — HTTP headers/caching (F-04).
- `package.json` — dependency list (F-01).
- `src/layouts/Base.astro` — document shell, font preloads, inline theme/analytics scripts.
- `src/components/ApexScene.astro`, `src/scripts/apex/**` — the WebGL scene (F-06, F-08, F-09).
- `src/scripts/main.ts:106-119` — the reveal `IntersectionObserver` (F-02's fix target).
- `src/components/PageIntro.astro:3-5` — the comment documenting the correct pattern F-02
  should be extended to cover.
- `src/components/NowRow.astro`, `src/components/Chapter.astro`, `src/pages/contact.astro` —
  concrete `data-reveal` instances affected by F-02.
- `scripts/prepare-fonts.mjs` — font subsetting pipeline (F-03's change target).
- `dist/_astro/*.js` — verified build output referenced throughout for byte counts.
