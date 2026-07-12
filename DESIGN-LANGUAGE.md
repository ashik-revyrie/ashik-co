# ASHIK.CO — Design Language
*Version 1.0 · The original visual language, validated against INSPIRATION-ANALYSIS.md · Sits between CREATIVE-BRIEF.md (strategy) and DESIGN-SPEC.md (exact tokens). No implementation — design only.*

**One sentence:** *Ignition* — a person in the process of catching fire, expressed as warm light moving through a dark, precisely built room; the same person visible at night (focus) and by day (clarity).

**Position in the landscape (from the analysis):** the ten references split into cold-precise (Juba, Anime.js, SCS) and warm-soft (Lobod, Logartis) or pure-play (Bruno, Wodniack, Somya). Ashik.co claims the empty quadrant: **warm and precise**. Everything below serves that.

**Adjustments the analysis forced (deltas against earlier documents):**
1. **No ring, halo, or eclipse light shapes — ever.** SCS owns the eclipse-on-black; an "ember ring" would read as a copy. Ashik's light is an *off-screen source*: gradients and glows always behave as if the fire sits just outside the frame or beneath the surface — you see the warmth, never the source.
2. **The mono voice is a logbook, not a HUD.** Mono metadata is lowercase-first, sparse, and always *true data* (real dates, real counts, real places). No decorative all-caps kickers spammed on every block (industry default), no cursor-coordinate cosplay (Juba's identity). Section kickers stay (they're wayfinding), but they earn their place: max one per beat.
3. **No preloader of any kind.** Five of ten references stage a wait. Ashik.co's counter-move is arrival: the page is already lit when you get there. Instant first paint is a *brand behavior*, not just a perf metric.
4. **Distance from Lobod:** no serif display, no gold-on-black candlelight, no italic accent words. Ashik's warmth is ember (energetic, orange-red, forward), not candle (nostalgic, golden, still).

---

## 1. Typography system

Two voices. A third is forbidden.

**Voice 1 — the Builder (display + body): a sharp modern grotesk.**
- Role: everything spoken in Ashik's own voice — headlines, convictions, prose, UI.
- Character: geometric skeleton, slightly sharpened terminals, tall x-height; premium and forward without coldness. Direction class: PP Neue Montreal / Söhne / General Sans (license + performance trial decides; self-hosted variable, Latin subset).
- Display setting: weight 620–680, tracking −2…−3%, line-height 0.95–1.05, max 14ch per line. *Never* the 800-weight slab that half the references use — at 800 the set collapses into the Navbar/SCS template look; Ashik's display is a half-step lighter and lives on light contrast instead of mass.
- Two-tone headline device (borrowed principle, made ours): multi-line display statements may set one line in `text-primary` and the receding line in `text-secondary` — hierarchy inside the sentence, zero cost. The *emphasized* phrase may instead take the ember gradient (one per viewport, scrub-revealed once).
- Body: same family, 400, line-height 1.6–1.65, measure 60–70ch.

**Voice 2 — the Logbook (mono): the hand of the builder.**
- Role: only *true data* — dates (`2026-07`), Now-ledger entries, chapter markers, footer telemetry ("last updated…"), captions, the 404.
- Character: JetBrains Mono / Berkeley Mono / Fragment Mono class, 450 weight, 13–14px, tracking +2%.
- Register: lowercase-first; uppercase reserved for short wayfinding kickers (`01 — now`), max one per beat.
- Rule of truth: if a mono string could be replaced by lorem ipsum without anyone noticing, it shouldn't exist. The logbook never decorates.

**Scale:** fluid clamp between 390px and 1440px, ratio ≈1.25 (full ramp tokenized in DESIGN-SPEC §1.3: `display-xl` 44→96 … `mono` 13→14). Display sizes are statements, not paragraphs.

## 2. Spacing system

**Base-4 scale:** `4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192` (px → tokens).

**The breathing principle** (the Somya lesson, systematized): white space is graded by *emotional temperature* —
- **Statement space:** display lines get 96–192px of vertical clearance; one idea per viewport on narrative pages. Silence is what makes the ember visible.
- **Reading space:** prose at 1.6 line-height, 24–32px paragraph rhythm.
- **Utility space:** Now/Fuel/Contact compress to 12–24px rows — utility pages are *fast*, and their density is honest (a ledger looks like a ledger).

**Structure:** 12-col/24px gutter grid at ≥1024px, 4-col/16px below; content max 1200px; only hero and full-bleed narrative moments escape to the viewport edge. Authored at 390px first, then enriched.

## 3. Color system

Full token tables live in DESIGN-SPEC §1.1–1.2. The language rules:

**Meaning:** near-black = the night before · ember orange = the work happening now · heat red = conviction, what's coming. Color is narrative temperature, not decoration.

**Two designed themes, one person:**
- **Night (default):** warm black `#0C0A09` (red-brown undertone — confirmed right by Anime.js's warm charcoal; never pure `#000`, never blue-black), warm off-white text, ember `#FF6B2B` accent, heat `#9B2318` in gradients/large shapes only.
- **Daylight:** warm paper `#FAF6F0` + ink — a *re-lit sibling*, not an inversion: accents deepen (gain pigment) rather than brighten, glows soften. Night = focus and ambition; Daylight = clarity and openness.

**Laws:**
1. Orange is earned: CTAs, links, the mark's spark, one emphasized phrase per viewport. Never bullet decoration.
2. Red never carries small text, in either theme.
3. Elevation = warmth: each surface step up is slightly warmer, never cooler (Night: `#0C0A09 → #151110 → #1E1815 → #282019`).
4. The signature gradient (`heat-deep → heat → ember → gold-faint`, 30° sweep) appears at most once per viewport and always behaves like light, not paint (see §8).
5. No cool hues anywhere in the brand layer. Cold blue is what the entire AI industry looks like; its total absence is the identity.
6. Contrast floor: functional text ≥ 4.5:1, large text/UI ≥ 3:1, non-negotiable in both themes.

## 4. Animation language

A named vocabulary — five verbs, and every animation on the site must be one of them. If a proposed animation has no verb, it doesn't ship.

| Verb | What it is | Where | Signature |
|---|---|---|---|
| **Ignite** | feedback on intent: element warms — glow ramps, color heats one step | hover/focus/tap on anything interactive | 120–200ms, fast attack |
| **Reveal** | content entering with hierarchy: rise 8–12px + fade, staggered 40–60ms, ≤5 siblings | scroll-entry of sections, cards, ledger rows | 250–450ms, one-time |
| **Settle** | exits and dismissals: gentle decay, no drama | menus, dialogs, dismissed states | 200–300ms, ease-settle |
| **Drift** | the ember's slow ambient life: glow fields breathe on slow cycles, the warm region migrates down Home as you scroll (scrub-tied) | backgrounds only; never on content | continuous, imperceptible as "a feature", felt as warmth |
| **Dawn** | the theme switch: one wave of light sweeps the page — surfaces re-light, the illustration re-grades, the spark adjusts | theme toggle only | ≤900ms, once per toggle; the signature moment |

**Grammar:** verbs never stack on one element (a card may Reveal then later Ignite, never both at once). Reveals are scrub-tied or intersection-triggered, never uninterruptible sequences. Scroll speed always belongs to the visitor.

## 5. Iconography style

- **Construction:** stroke-only, 1.5px at 24px grid (scales with optical size), rounded joins, corner radius matched to the grotesk's terminals — icons are letters that lost their sounds.
- **Geometry:** built from the same skeleton as the ADC mark; the A-counter spark triangle is the only permitted filled shape and doubles as bullet, favicon-16, and loading pulse.
- **Temperature:** default `text-secondary`; Ignite to ember on interaction like every other interactive element. Never multicolor, never filled backgrounds, never contained in circles/squares (icon-in-pill is template grammar — see Navbar).
- **Inventory discipline:** ≤12 icons site-wide (nav, socials, external-link `↗`, theme spark, close, arrow set). A site this size that needs more icons has a naming problem, not an icon problem.
- **Arrows:** one drawn arrow family (`→`, `↗`) used as the *only* link ornament, always type-set inline (they inherit the Ignite behavior), never floating buttons.

## 6. Illustration direction

**Hero (the one commissioned moment):** stylized semi-abstract figure *defined by light rather than outline* — 70% dissolved into the dark, warm rim-light in ember/gold from an upper-side key, heat red in the falloff, contemplative-forward posture, weighted right. Movie-poster still, not avatar. Produced once as a master, re-graded (not re-generated) for Daylight so Dawn re-lights the same person. Full art direction + production decision: DESIGN-SPEC §2.5.

**Beyond the hero (system, so future illustration can't drift):**
- Spot illustrations (if ever needed for Story chapters): same law — shapes emerge from darkness via one warm light source; no outlines, no scenes, no characters doing things. Fragments, not tableaux.
- **Photography (Fuel/Travel):** real photos, one warm grade preset (lifted warm blacks matching `bg-base`, ember-biased highlights, muted greens/blues) so personal photos join the palette instead of shattering it. Duotone is permitted for background/texture use only.
- **Forbidden:** corporate-Memphis figures, cartoon proportions, pixel/dither retro (4 of 10 references — cresting trend, wrong temperature), neural-net line art, robots, cyberpunk, any stray cool hue.

## 7. Motion language

The physics beneath the animation verbs — how *everything* moves:

- **Warm physics: fast attack, soft decay.** Elements ignite quickly and settle gently — heat behavior, not spring behavior. Default curve `ease-ignite: cubic-bezier(0.2, 0, 0, 1)`; exits `ease-settle: cubic-bezier(0.33, 0, 0.15, 1)`.
- **Nothing bounces. Nothing floats aimlessly. Nothing loops for attention.** Bounce is cartoon-cheerful; aimless float is screensaver; both are off-register.
- **Tempo map:** feedback 120–200ms · transitions 250–450ms · nothing above 600ms except Dawn (≤900ms) and the hero's first light (≤1.2s, content readable *during*).
- **Magnetism budget:** ≤6px pull, ≤2 elements per page (primary CTA + the mark). The set's magnetic-everything is noise.
- **Reduced motion is a first-class design:** every narrative beat fully readable; verbs degrade to 200ms fades (Reveal), state-swaps (Ignite), 300ms crossfade (Dawn); Drift renders as static warm regions. Parity of meaning, not a stripped site.
- **Engineering guardrail (design-binding):** compositor-only properties (`transform`, `opacity`); scroll effects via CSS scroll-driven animations where supported; no animation runtime in the critical path. Motion may never delay LCP — arrival is the brand.

## 8. Lighting direction

Light is the protagonist of this identity; treat it with cinematographer's rules:

1. **One key light per view,** warm (ember→gold range), from off-frame or beneath — the source is never depicted (no rings, no suns, no lens flares, no halos; see delta #1).
2. **Light behaves physically:** it pools, falls off, and warms what's near it. Gradients always have a direction consistent with the section's implied source; two adjacent sections never disagree about where the light comes from.
3. **Elevation is illumination:** higher surfaces are warmer (§3 law 3); interactive elements sit closest to the fire — hence Ignite on approach. In Night, drop-shadows don't exist; a faint warm under-glow replaces them. In Daylight, shadows are soft, warm-tinted ink, never gray.
4. **The ember follows attention:** the Drift verb moves the warm region down Home as you scroll, and the desktop cursor carries a ~300px low-opacity glow field that brightens near interactive elements — light *responding to presence*, never leading it. Touch parity: warmth appears on tap.
5. **Dawn logic:** the theme switch is a lighting change, not a palette swap — one wave sweeps the page; every element re-lights according to rules 1–3 in the new hour. Night is dusk-lit (low key, high contrast); Daylight is morning-lit (high key, soft contrast).

## 9. Texture direction

- **Grain, always:** 2.5%-opacity monochrome grain over `bg-base` in both themes (tiled asset, fixed, non-interactive) — film emulsion, not noise-as-style. It keeps large dark fields alive and large paper fields human.
- **Paper vs. night:** Daylight's texture reads as warm paper tooth; Night's as film grain in shadow. Same asset, different context — same person, different hour.
- **Hairlines:** 1px borders at 10–12% text-color opacity are the only structural texture — the drafting-table lines of a builder. Used for ledger rows, dividers, and the section shell; never boxes-within-boxes.
- **Forbidden surfaces:** glassmorphism blur panels, gradient meshes as wallpaper, dot-matrix/binary grids (Wodniack's and the trend's), dithering, scanlines, embossing, metallic/gold foil. If a texture doesn't exist in a dark room with a fire or on a warm sheet of paper, it doesn't exist here.

## 10. 3D philosophy

**Depth is light, not geometry.** v1 ships zero WebGL, zero 3D runtime — a conviction, not a cutback: two of the ten references are literally black screens without a strong GPU, and the emotional effect people call "3D" (depth, presence, atmosphere) is achievable with layered light for ~0KB.

- **The depth stack (all CSS):** background Drift gradients (farthest) → grain → surface elevation steps → content → under-glows → cursor light field (nearest). Parallax between these layers is subtle (≤8px relative shift), scrub-tied, compositor-only.
- **Card physics:** Fuel cards may tilt ≤3° toward the cursor (CSS 3D transform) — the maximum permitted "3D object" in v1.
- **The earned moment (v2+, criteria locked now):** a single WebGL moment may exist only if all four hold: (1) it expresses ignition better than light-and-CSS can, (2) lazy-loads behind interaction, desktop-only, after LCP, (3) has a full non-WebGL fallback with meaning-parity, (4) survives the question *"would Bruno Simon's visitors remember ours, or just his?"* If in doubt — and it is in doubt — the answer stays no.
- **Never:** decorative particle fields, floating geometric shapes, 3D blobs, globe visualizations, camera-scrubbed scenes.

---

## The coherence test

Before any screen ships, it must pass all five:
1. **The one-sentence test** (brief §1.5): does a stranger feel they've met a warm, sharp person who is obviously going somewhere?
2. **The verb test:** is every moving thing an Ignite, Reveal, Settle, Drift, or Dawn?
3. **The light test:** could a cinematographer point to where the light comes from — and is the source off-frame?
4. **The truth test:** is every mono string real data someone could check?
5. **The lineage test:** does nothing on the screen make you think of any single reference site — no eclipse, no candlelit serif, no HUD, no acid pill, no pixel cosplay?

*This document, CREATIVE-BRIEF.md, and DESIGN-SPEC.md together are the complete pre-build design package. Still deliberately unbuilt: content (questionnaire in DESIGN-SPEC §5) blocks Story/Now/Fuel writing — not design.*
