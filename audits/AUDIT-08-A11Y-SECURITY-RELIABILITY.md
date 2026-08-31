# AUDIT 08 — Accessibility, Security & Reliability

**Subject:** Ashik.co (Astro 5 static site, `output: 'static'`), branch `motion-redesign`, working tree as shipped.
**Method:** rendered pages served from the running build at `http://localhost:4330` (verified against `dist/` on disk), driven with a dedicated headless Chrome instance via `chrome-remote-interface` (CDP domains: `Page`, `Runtime`, `Network`, `Accessibility`, `DOM`, `Emulation`, `Input`), plus the pre-captured screenshot set, `npm audit`, and full source read of `src/`, `vercel.json`, `package.json`. Every claim below is either a direct measurement (rendered HTML, computed styles, real Tab-key traversal, pixel-sampled contrast, network/console capture) or a source citation; anything I could not directly measure is labelled and given a confidence value rather than presented as fact.

All test scripts referenced below live in this session's scratch directory and are reproducible; results are cited inline.

---

## Scores

| Dimension | Score | Verdict |
|---|---|---|
| **Accessibility** | **85 / 100** | Genuinely well-engineered: real keyboard support, a correct focus trap, honest reduced-motion handling for a WebGL scene (rare to see done right), clean heading/landmark structure, passing contrast almost everywhere. Confirmed defects: touch targets on several standalone inline links, and borderline/failing contrast on the Daylight-theme hero headline against its dynamic background. |
| **Security** | **76 / 100** | Low attack surface by design (no forms, no external links, no client secrets, no iframes, fully static output), and the headers that exist are good (HSTS, nosniff, referrer-policy, permissions-policy). The gap is what's *missing*: no CSP, no clickjacking header, no COOP/CORP. `npm audit` reports real advisories, but they sit in the build toolchain, not the shipped output. |
| **Reliability** | **91 / 100** | Zero real console errors or failed requests across 6 pages × 2 themes. 404 works both locally and via the Vercel static-hosting convention. The no-WebGL and no-JS fallback paths — the two failure modes that matter most for a WebGL-hero site — both degrade cleanly and were verified, not assumed. Dings: a continuous 60fps render-loop that ignores `prefers-reduced-motion` and idle state, and a home page that is ~10 viewport-heights long regardless of motion preference. |

---

## Confirmed Defects

### A11Y-01 — Daylight-theme hero headline drops below the 3:1 large-text contrast minimum against its live background
- **Category:** Accessibility — WCAG 2.2 AA, SC 1.4.3 Contrast (Minimum)
- **Evidence:** `.hero-line-ember` (`src/pages/index.astro:36-40`, styled at `src/pages/index.astro:297-299` as `color: var(--adc-ember)`) is display-xl weight (48–96px, unambiguously "large text," 3:1 floor applies). Its actual backdrop is not a flat token — it's the live `ApexScene` WebGL canvas plus `.apex-scrim` gradient (`src/components/ApexScene.astro`). I captured a real screenshot in each theme at 1440×900 after the arrival animation settled, read the computed `color` (`rgb(224,86,22)` in Daylight vs. `rgb(255,107,43)` in Night), and pixel-sampled the actual rendered background behind the text with `sharp` (four corner samples of the text's bounding box + a background-only strip). Results:
  - **Night:** background samples `rgb(15–19, 11–14, 9–11)` → contrast **6.58–6.90:1**. Comfortable pass.
  - **Daylight:** background samples `rgb(224–248, 225–244, 220–237)` → contrast **2.90–3.47:1**, average **3.24:1**. One of four sampled points falls *below* the 3:1 floor; the average is only 8% above it.
  Screenshots: `hero-night.png` / `hero-daylight.png` in this session's scratchpad, script `scriptH_pixelcontrast.mjs`. Visual inspection of `hero-daylight.png` confirms the measurement — the orange reads noticeably softer against the warm-white sky than the code comment at `src/components/HeroArt.astro` implies ("ember passes 3:1 in both themes" is true only against the flat `--adc-bg-base` token, not the actual rendered composite).
- **Severity:** Medium-High. This is the single largest, first-viewed text element on the site, in the theme roughly half of visitors will land in on a light-mode system.
- **User/business impact:** Low-vision users and anyone in bright ambient light get a materially harder read on the one line the whole hero is built around ("Next: AI companies.").
- **Recommendation:** Either strengthen `.apex-scrim`'s Daylight gradient specifically in the headline's row (it's already doing this for body copy — extend the same treatment upward), or drop `--adc-ember` to a darker/more saturated value for large-text-on-scene duty in Daylight (the existing `--adc-heat` token at `src/styles/tokens.css:169` measures darker and is already used for gradient-text duty at line 188 for exactly this reason — reuse it here).
- **Effort:** Low (one token/gradient adjustment).
- **Confidence:** Medium-High. The measurement is real and reproducible for the captured frame, but the background is a continuously animating 3D scene (car position, lighting shift with scroll/heat/pointer) — I sampled one representative frame per theme, not an exhaustive sweep of every scroll position and moment. The true range is "at least sometimes below 3:1 in Daylight," not "always below."

### REL-01 — The render loop runs continuously at ~60fps regardless of `prefers-reduced-motion` or actual idle state
- **Category:** Reliability / Performance (adjacent to Accessibility — motion preference is honored visually but not computationally)
- **Evidence:** `src/scripts/apex/engine/ticker.js:19-33` schedules `requestAnimationFrame(frame)` unconditionally every frame and only stops on `visibilitychange` (line 79-85) — there is no reduced-motion or scroll-idle gate on the scheduling itself. `src/scripts/apex/main.js:217-223` does skip the *expensive* per-frame work (`scene.render()`) when reduced motion is on and the scroll position hasn't moved, but the ticker still fires the callback every ~16ms regardless. I measured this directly: a `requestAnimationFrame` counter over a 1200ms idle window (page loaded, untouched, on the home page) returned **73 frames both with `prefers-reduced-motion: reduce` emulated and without it** (`scriptE_reducedmotion.mjs`) — i.e., reduced motion changes what gets drawn, not how often the engine wakes up.
- **Severity:** Low-Medium.
- **User/business impact:** A continuous 60Hz JS wake-up is real, if modest, CPU/battery cost on every device that has the tab open and visible — including devices whose owners explicitly asked for reduced motion, who are disproportionately likely to be on assistive tech or older/lower-power hardware.
- **Recommendation:** The idle-detection logic already exists inside the callback (`const moved = ...; if (!moved && !dirty) return;` at `main.js:218-219`) — hoist an equivalent check up to the ticker/scheduling level (or drop to a lower-frequency `setTimeout`-based poll) so the engine can actually go quiet when nothing has changed, rather than doing a cheap no-op 60 times a second forever.
- **Effort:** Low.
- **Confidence:** High (directly measured, reproducible).

### REL-02 — Home page is ~10 viewport-heights of scroll, unaffected by reduced-motion preference
- **Category:** Reliability/UX, adjacent to motor-accessibility
- **Evidence:** Measured `document.documentElement.scrollHeight` at 1440×900: **9,019px** for `/` (≈10.0 screens) against roughly 1.6KB of actual visible body text. Root cause: `Section.astro`'s `pin` mode holds each "beat" on screen via `position: sticky` for a fixed `dwell` (default `175vh`, `src/components/Section.astro:34`), and `index.astro` uses six such beats (`.hero` at `min-height: 130vh`, line 166; the final "Say hi" beat at `dwell="160vh"`, line 137) plus four at the 175vh default. This dwell distance is a fixed CSS `min-height` — it does not shrink under `prefers-reduced-motion` (only the pin-release fade/translate animation is gated by that media query, at `Section.astro:98-106`; the scroll distance itself is untouched).
- **Severity:** Low-Medium.
- **User/business impact:** Keyboard-only users paging through with Space/Page-Down, screen-magnifier users, and anyone using switch-access scanning all have to traverse ~10x the content's actual length to reach the footer or Contact link from the top. This is not a specific WCAG success-criterion failure (no SC caps page/scroll length), but it's a real, measured burden on exactly the users motion-preference settings exist to protect, and it persists even after they've opted out of motion.
- **Recommendation:** Consider shortening `dwell` on beats with light content, or providing a way to skip past pinned beats for keyboard users (the existing in-page nav links, e.g. "the full story," "the full ledger," already function as such a bypass for readers who notice them — but there's no signal that they exist beyond regular tab order).
- **Effort:** Medium (a design decision, not just a fix).
- **Confidence:** High for the measurement; Medium for how much this actually harms real users, since the site does provide fully keyboard-reachable bypass links.

### SEC-01 — No Content-Security-Policy, no clickjacking header, no COOP/CORP
- **Category:** Security — HTTP security headers
- **Evidence:** `vercel.json:2-16` sets exactly four headers on every route: `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`. Confirmed absent: `Content-Security-Policy`, `X-Frame-Options`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`. (I could not observe live production headers — Vercel applies `vercel.json` at the edge, and the `astro preview` server on :4330 does not replay it — so this finding is a direct read of the config file that will ship, not a guess.)
- **Severity:** High as a hardening gap, though the site's actual exploitable surface is small (see mitigating factors below).
- **User/business impact:** No CSP means zero defense-in-depth if any future change introduces an XSS vector (third-party script compromise, a future contact form, a CMS-driven content field). No `X-Frame-Options`/`frame-ancestors` means the site could be framed by another origin for a clickjacking overlay — low likelihood given there's nothing to click that does anything (mailto links only), but it's a standard, cheap-to-close gap.
- **Recommendation:** Add a baseline CSP. Because `astro.config.mjs` sets `inlineStylesheets: 'always'` (all CSS is inlined into `<style>` tags in the document), a strict CSP needs either `style-src 'unsafe-inline'` (simplest, matches current architecture) or a build step that hashes/nonces the inline `<style>` and `<script>` blocks (theme-FOUC script, JSON-LD, analytics `inject()` call — four inline `<script>`/`<style>` sources total per page). A starting point: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://vitals.vercel-insights.com; frame-ancestors 'none'; base-uri 'self'` — then tighten `script-src`/`style-src` to hashes once the exact inline blocks are enumerated at build time. Add `X-Frame-Options: DENY` (or rely on `frame-ancestors` alone) and `Cross-Origin-Opener-Policy: same-origin` as one-line additions to the existing header block.
- **Effort:** Low for the header additions; Medium if hash/nonce-based CSP (rather than `unsafe-inline`) is the goal.
- **Confidence:** High.

### SEC-02 — `npm audit`: 6 advisories rooted in the Astro build toolchain (5 high, 1 low)
- **Category:** Security — dependency vulnerabilities
- **Evidence:** `npm audit --json` (read-only, not run with `fix`) on the current lockfile reports:

  | Package | Severity | Fix | In production output? |
  |---|---|---|---|
  | `astro@5.18.2` (current) | High | Needs major bump to `astro@7.2.9` | No — see below |
  | `esbuild` (0.27.3–0.28.0, via Vite) | Low | Same major bump | No |
  | `js-yaml` (4.0.0–4.3.0, via `@astrojs/markdown-remark`) | High | `npm audit fix` available | No |
  | `nanoid` (<3.3.18, via Vite→postcss) | High | `npm audit fix` available | No |
  | `postcss` (≤8.5.22, via Vite) | High | `npm audit fix` available | No |
  | `sharp` (<0.35.0, via Astro's image tooling) | High | Needs major bump to `sharp@0.35.4` | No |

  I traced each with `npm ls <pkg> --all`: all six are transitive dependencies of Astro's *build* pipeline (Vite, its CSS/YAML processing, id generation) or of Astro's own image pipeline — none of them execute in the browser or appear in `dist/`. The Astro advisories themselves (`GHSA-j687-52p2-xcff`, `GHSA-jrpj-wcv7-9fh9`, `GHSA-4g3v-8h47-v7g6`, etc.) describe XSS in `define:vars`/spread-prop/`transition:*` attribute escaping in Astro's **SSR renderer and dev server** — this site uses `output: 'static'` with no server islands and no dynamic/user-supplied content, so the vulnerable code paths are not reachable in the shipped artifact. They *are* reachable if the local `astro dev` server is ever exposed (e.g., port-forwarded, run on a shared machine) — that surface is real but is a local-development concern, not a production one.
- **Severity:** Medium (real and worth fixing on a normal cadence; explicitly not a production exploit path as currently built).
- **User/business impact:** None to site visitors today. Risk is to the developer's machine/CI if `astro dev` is run against untrusted input, and general dependency-hygiene debt that compounds over time.
- **Recommendation:** Schedule the `astro` major-version bump (5→7) as normal maintenance, run the sub-vulnerabilities' `npm audit fix` where available now (js-yaml/nanoid/postcss are non-major bumps per the audit's own `fixAvailable` data), and re-run `npm audit` after `astro` is upgraded since it should pull in fixed transitives automatically.
- **Effort:** Medium (major version bump warrants a regression pass across all 6 pages, especially given the amount of Astro-specific `define:vars`/`class:list` usage in this codebase).
- **Confidence:** High on the advisory data; High on the "not exploitable in the static output as shipped" scoping (based on `output: 'static'` in `astro.config.mjs` and zero server-island/SSR usage found in `src/`).

### SEC-03 — `three` is a declared production dependency with zero references anywhere in the codebase
- **Category:** Security / supply-chain hygiene
- **Evidence:** `package.json:12` lists `"three": "^0.185.1"` under `dependencies`. `grep -rn "from 'three'|from \"three\"|require('three')" src/ scripts/` returns nothing, and `dist/_astro/*.js` contains no three.js code. The actual WebGL engine (`src/scripts/apex/`) is hand-rolled — its own file header at `src/scripts/apex/main.js:11` states "Hand-rolled WebGL, zero runtime dependencies." `node_modules/three` is 25MB on disk. This is very likely a leftover from the `prototypes/apex` reference implementation mentioned in the same file's comments, never removed after the production engine was rewritten without it.
- **Severity:** Low.
- **User/business impact:** None functionally (it's never bundled or shipped — confirmed absent from `dist/`). It's dead weight in `npm install` time, `node_modules` size, and the dependency tree an SCA/supply-chain scan has to reason about for zero benefit.
- **Recommendation:** Remove `three` from `package.json` dependencies.
- **Effort:** Trivial.
- **Confidence:** High.

---

## Probable Defects

### A11Y-02 — Several standalone inline "→" links measure below the 24×24px WCAG 2.2 target-size minimum
- **Category:** Accessibility — WCAG 2.2 AA, SC 2.5.8 Target Size (Minimum)
- **Evidence:** Measured real `getBoundingClientRect()` at 390×844 (mobile) for every link/button on all 6 pages (`scriptB_keyboard.mjs`). The site consistently gives primary chrome (nav links, buttons, the theme toggle, the mobile menu's `.menu-link` rows) a `min-height: 44px` — a deliberate, well-applied pattern (`src/components/Header.astro:156`, `:218`; `src/components/ButtonLink.astro:41`). It does **not** apply this to the `.link-quiet` class (`src/styles/base.css:206-237`, no `min-height` declared), which is used for the standalone "next step" links that close every home-page beat:
  - `src/pages/index.astro:73-77` "the full story" — measured **131×17px**
  - `src/pages/index.astro:86-90` "all five convictions" — **180×17px**
  - `src/pages/index.astro:106-110` "the full ledger" — **139×17px**
  - `src/pages/index.astro:129-133` "what feeds the work" — **172×17px**
  - `src/pages/story.astro:64-71` "the story continues in the ledger" — **285×17px**
  - `src/pages/404.astro:25-31` "home" (**51×21px**) and "what I'm doing now" (**164×21px**)

  All fail the 24×24px floor on the height axis (17-21px measured against the 24px minimum).
- **Severity:** Medium.
- **User/business impact:** These are the site's own designed "next step" affordances between sections — exactly the links a motor-impaired or low-precision-input user is most likely to want to tap, on the exact pages where they're offered as the primary way to continue reading.
- **Recommendation:** Give `.link-quiet` a `min-height: 24px` (to clear the AA floor) or `44px` (to match the rest of the site's own established pattern) via `display: inline-flex; align-items: center` the same way `.nav-link` and `.menu-button` already do — no visual change to the text itself required, just a larger hit area.
- **Effort:** Low.
- **Confidence:** Medium. WCAG 2.5.8 exempts "a target in a sentence or block of text," and a shallower audit might wave these off as exempt inline links. I don't think the exemption clearly applies here: each of these links is the *entire* content of its own paragraph (`<p class="beat-more"><a>...</a></p>`), not a link embedded within surrounding non-link prose — the exemption's intent (per the WCAG understanding doc) is for a link like "click **here**" inside a longer sentence, where enlarging the target would require reflowing unrelated text, not a paragraph whose only content is the link itself. Reasonable auditors could disagree on this boundary, which is why this sits in "Probable" rather than "Confirmed." For contrast, the footer's "hello@ashik.co" link (`src/components/Footer.astro:19`, measured 113×17px) sits inside a real sentence ("© Ashik Dinesh Chembra · hello@ashik.co") and I am **not** flagging it — that one is a clean, legitimate use of the exemption.

---

## Theoretical Risks

### SEC-04 — `set:html` renders unescaped JSON-LD from static, developer-controlled data
- **Category:** Security — XSS / unsafe HTML rendering
- **Evidence:** `src/layouts/Base.astro:119-122`: `<script type="application/ld+json" set:html={JSON.stringify(structuredData)} />`. `structuredData` is built entirely from `src/data/site.ts` constants (`site.fullName`, `site.email`, etc.) — there is no user input, form submission, query parameter, or external fetch anywhere that feeds this object. `JSON.stringify` also does not escape `</script>` sequences, so if any of those string fields ever contained one, it could theoretically break out of the script tag; today none of them do (verified by reading every value in `site.ts`).
- **Severity:** Low today; would become real if this data ever becomes CMS-editable or otherwise externally sourced without sanitization.
- **Recommendation:** No action needed now. If `site.ts` values are ever made editable by a non-developer (a future CMS integration, an admin form), escape `<`/`>`/`&` in the JSON string or switch to a library that does this before adopting `set:html` for that data.
- **Effort:** N/A now.
- **Confidence:** High that this is safe today; this is a forward-looking note, not a live defect.

---

## Verified Clean (no action needed)

Listed because the brief asks these areas to be inspected, and a false "not checked" reading would be worse than stating the confirmed pass:

- **External links / `rel` attributes:** Zero external links exist anywhere on the site (`grep -rn 'href=' src/pages src/components src/layouts` matches only internal paths and `mailto:`). The `target="_blank"`/`rel="noopener noreferrer"` check the brief asks for has nothing to check against.
- **Forms:** Zero `<form>` elements exist site-wide (confirmed via live DOM query on all 6 pages). Contact is a `mailto:` link by design (`src/pages/contact.astro:22-24`) — no CSRF surface, no client-side validation to fail, no error states to design for.
- **Secrets:** No `.env*` files in the repo, no API keys/tokens/passwords in `src/` or `scripts/` (grep clean), `.gitignore` correctly excludes `node_modules/`, `dist/`, `.astro/`.
- **iframes:** None exist anywhere in `src/` or the built `dist/`.
- **Keyboard navigation & focus:** Real `Input.dispatchKeyEvent` Tab-traversal on the home page (20 stops) confirms tab order exactly matches visual/DOM order, every stop shows a visible `2px solid rgb(255,107,43)` `:focus-visible` outline (`src/styles/base.css:60-64`), and the skip link (`Base.astro:130`) is first in the sequence.
- **Mobile menu focus trap:** Opening the overlay moves focus to the close button, Tab wraps correctly at both ends of the 6-item cycle, the page behind is marked `inert` (verified `document.querySelector('main').inert === true` while open), Escape closes it and returns focus to the trigger button. This is a textbook-correct modal implementation (`src/components/Header.astro:363-447`).
- **Heading structure & landmarks:** Clean `h1 → h2 → h3` nesting on every page, no skipped levels, verified via CDP `Accessibility.queryAXTree` that `<nav aria-label="Site">` correctly computes to `role: navigation, name: "Site"` and the theme toggle's accessible name correctly computes to its full `aria-label` ("Night Daylight — switch to Daylight theme"), not a duplicate of its `aria-hidden` visible spans.
- **Color contrast (flat token pairs, both themes):** Sampled 15 real text/background combinations via rendered `getComputedStyle` in both Night and Daylight (`scriptG_contrast.mjs`) — body text, muted text, kickers, nav links, button labels, the scrolled-header state. All 15 pass their applicable AA threshold (4.5:1 body / 3:1 large), in both themes, including two pairs the codebase's own comments (`src/styles/tokens.css:18-21`, `:156-158`) note were previously failing and had already been corrected — those corrections are confirmed still in effect (5.26:1 and 5.30:1 respectively today).
- **Reflow at 320px (WCAG 1.4.10):** Measured `document.body.scrollWidth === document.documentElement.clientWidth` (no horizontal overflow) on all 6 pages at a 320px viewport.
- **Reduced motion (what actually happens, not what the CSS implies):** With `Emulation.setEmulatedMedia({'prefers-reduced-motion':'reduce'})` set *before* navigation: the hero entrance choreography animations don't run at all (`getAnimations().length === 0`), the WebGL scene still boots and renders a real frame (not blank), scroll updates the car's position as a still-frame follow rather than continuous motion, speed/heat effects are forced to zero, and the theme-switch (Dawn) correctly takes the crossfade fallback path instead of the View Transitions sweep. This matches the intent documented in `src/scripts/apex/main.js:13-24` and I verified it is what actually executes, not just what the code claims.
- **No-WebGL fallback:** Forced `HTMLCanvasElement.prototype.getContext` to return `null` for all WebGL context types before any page script ran. Result: `html.apex-dead` class applied, canvas hidden, the static CSS gradient fallback shown, zero uncaught JS exceptions, hero heading and full body text (1,579 characters) present and readable.
- **No-JS fallback:** With `Emulation.setScriptExecutionDisabled(true)`: hero heading and all `[data-reveal]` content render at full opacity (not stuck invisible — confirmed this is not a "content only appears after JS" trap), the hamburger button is correctly hidden in favor of a plain visible nav, the theme toggle is correctly hidden (no dead control offered), the skip link still works, and all 7 CTA links to `/now`/`/contact` are present and functional.
- **404 handling:** Unknown routes return real HTTP 404 with the custom page on the preview server (`curl -sI http://localhost:4330/nonexistent-route-xyz` → `404 Not Found`), and `dist/404.html` exists in the static build output for Vercel's static-hosting 404 convention.
- **Links resolve:** Every internal href across all 6 pages (nav, footer, inline CTAs, 404 exits) returns 200; both trailing-slash and non-trailing-slash forms of every route resolve (no redirect loop or 404 from the slash mismatch between `sitemap.xml`'s trailing-slash URLs and the app's non-trailing-slash canonical/nav hrefs — a cosmetic SEO-only inconsistency, not a broken link).
- **Console/network errors:** Across 6 pages × 2 themes (12 full page loads), the *only* console message and *only* failed network request observed at any point is `[Vercel Web Analytics] Failed to load script from /_vercel/insights/script.js` — expected on `astro preview` (that endpoint only exists on real Vercel deployments) and handled gracefully by the library (a `console.log`, not an error; no uncaught exception).
- **Slow network:** Emulated ~400kbps/400ms-latency load of the home page still reached `readyState: complete` with the hero fully visible within the test window, no broken assets beyond the expected analytics 404.
- **Double `inject()` call, verified harmless:** `@vercel/analytics`'s `inject()` is called twice per page load — once in `Base.astro:124-127` and again inside `src/scripts/main.ts:9-12` (imported at `Base.astro:148-150`). This is redundant code, but I verified via `Network.requestWillBeSent` capture that it produces exactly **one** `<script>` tag and **one** network request, not two — `inject()` is idempotent. No functional or security impact; noted for code hygiene only, not listed as a scored defect.

---

## Critical Fixes

None. Nothing found blocks a visitor or assistive-technology user from reading or acting on the site, and nothing found is an active, exploitable vulnerability in the shipped static output.

## High Priority Fixes

1. **SEC-01** — Add `Content-Security-Policy`, `X-Frame-Options` (or `frame-ancestors`), and `Cross-Origin-Opener-Policy` to `vercel.json`'s header block.
2. **A11Y-01** — Strengthen Daylight-theme contrast behind `.hero-line-ember` (darker ember token or a stronger scrim at that specific row) so the headline clears 3:1 consistently, not just on average.

## Medium Priority Fixes

3. **A11Y-02** — Give `.link-quiet` (`src/styles/base.css:206`) a `min-height: 44px` flex treatment matching the rest of the site's own interactive-element pattern.
4. **SEC-02** — Schedule the `astro` 5→7 major-version upgrade (with a full regression pass) and run `npm audit fix` for the non-major sub-advisories (js-yaml, nanoid, postcss) now.
5. **REL-01** — Gate the `ticker.js` rAF scheduling itself (not just the render work) on reduced-motion/idle state, reusing the `moved`/`dirty` logic already computed in `main.js`.

## Low Priority Fixes

6. **SEC-03** — Remove the unused `three` dependency from `package.json`.
7. **REL-02** — Consider trimming pinned-beat `dwell` distances on the home page, or surfacing the existing bypass links more prominently for keyboard/AT users.
8. **A11Y-03** *(informational, not separately scored above)* — 404's `<h1>` is the joke paragraph itself rather than a concise label; the `<title>` tag is correct, so this is a minor heading-list-navigation nicety rather than a real barrier.
9. Clean up the redundant `@vercel/analytics` `inject()` call in `src/scripts/main.ts:9-12` (harmless today, but dead code).
