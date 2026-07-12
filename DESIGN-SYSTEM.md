# ASHIK.CO — Design System
*Version 1.0 · The complete visual specification · Creative direction locked.*
*Supersedes nothing; consolidates CREATIVE-BRIEF.md, INSPIRATION-ANALYSIS.md, DESIGN-LANGUAGE.md and DESIGN-SPEC.md into the single build reference. Where a value here differs from an earlier document, this document wins.*

**The brand in one sentence:** *Ignition* — a person in the process of catching fire, expressed as warm light moving through a dark, precisely built room; the same person visible at night (focus) and by day (clarity).

**The positioning claim:** the personal-site landscape splits into cold-precise and warm-soft. Ashik.co occupies the empty quadrant — **warm and precise**. Every token below serves that.

---

## 1. Design principles

The ten laws. Every screen, component, and animation must satisfy all of them; any conflict escalates to the Creative Director, and the tiebreaker is always principle 1.

1. **One metaphor, total commitment.** Everything — color, motion, copy, light — derives from Ignition (night → ember → heat). Nothing on the site may reference a second metaphor. Memorability comes from coherence, not quantity.
2. **Arrive already lit.** No preloaders, no counters, no dark holds, no entrance gates. Instant first paint *is* the brand moment. If a design idea delays LCP, the idea dies, not the budget.
3. **Light, not geometry.** All depth, atmosphere, and "3D" feeling comes from light behavior: glows, falloff, elevation-as-warmth. Zero WebGL, zero 3D runtime in v1.
4. **The site notices you — it never performs at you.** Interfaces respond to attention (cursor proximity, scroll, theme, tap) but never demand it. The visitor drives; the site reacts like a well-lit room, not a performer.
5. **Orange is earned.** Ember appears only where it means something: CTAs, links, the mark's spark, one emphasized phrase per viewport. The moment orange becomes decoration, it stops meaning "the work happening now."
6. **The mono voice tells only the truth.** Every monospace string is real, checkable data — dates, counts, places. If a mono string could be lorem ipsum without anyone noticing, delete it.
7. **Every animation declares its job or dies.** Five verbs exist — Ignite, Reveal, Settle, Drift, Dawn. A motion that isn't one of them doesn't ship. "It looks cool" is not a job.
8. **Utility pages are fast; narrative pages are deep.** Home and Story may tell stories on scroll. Now, Fuel, and Contact are arrive-read-done. Applying "experience" treatment to utility pages is forbidden.
9. **Input parity.** Anything meaningful available to a cursor is available to touch and keyboard. Cursor effects are garnish; reduced-motion is a first-class design with full meaning parity, not a fallback.
10. **Warm, never cool.** No blue, no purple, no gray-neutral surfaces anywhere in the brand layer. The total absence of the AI industry's cold palette *is* the identity.

---

## 2. Mood board summary

What the assembled mood board looks like, in words — the reference field a designer should hold in their head:

- **The dominant image:** a dark room a moment after someone struck a match just out of frame. Warm light pooling on near surfaces, falling off fast, the source never visible. Film still, not render.
- **Texture plate:** 35mm film grain in shadow; warm paper tooth by day. Drafting-table hairlines. Nothing glossy, nothing frosted, nothing metallic.
- **Type plate:** sharp modern grotesk set big and slightly tight, one line bright and one line receded — poster hierarchy inside a single sentence. Beside it, a narrow column of lowercase monospace: dates, entries, a builder's logbook.
- **Color plate:** near-black with a red-brown undertone → ember orange → deep heat red → one faint gold breath. Daylight: the same room at 8am — warm paper, ink, the ember deepened to terracotta.
- **Motion reel (imagined):** things warm up rather than change color; content rises gently into place; a wave of dawn light sweeps a page when the theme switches. Nothing bounces. Nothing loops for attention.
- **The emotional target:** *quietly catching fire.* Confidence without hype; warmth without softness; precision without coldness.
- **Explicit anti-moodboard:** eclipse/ring-of-light heroes (SCS's signature), candlelit serif-and-gold (Lobod's), HUD/terminal readouts (Juba's), acid-lime pills on black (the 2025 agency template), pixel/dither retro (cresting trend), glassmorphism dashboards, neural-net line art, anything blue.

---

## 3. Color system

Token-first: **no raw hex value ever appears in a component.** Every value ships as a CSS custom property under `--adc-*`. Both themes are designed independently — Daylight is a re-lit sibling, never an inversion.

### 3.1 Night (default theme)

**Backgrounds & surfaces** — elevation = warmth: each step up is warmer, never cooler.

| Token | Value | Semantic role |
|---|---|---|
| `bg-base` | `#0C0A09` | Page background. Warm black, red-brown undertone. Never `#000`, never blue-black. |
| `bg-surface-1` | `#151110` | Cards, raised panels, ledger row hover |
| `bg-surface-2` | `#1E1815` | Nested panels, hovered surfaces |
| `bg-surface-3` | `#282019` | Highest elevation: menus, the theme toggle, overlays |
| `scrim` | `rgba(12,10,9,0.95)` | Header after scroll, mobile menu backdrop. Near-opaque — never translucent glass. |

**Text**

| Token | Value | Semantic role |
|---|---|---|
| `text-primary` | `#F5F0EA` | Headings, body. Warm off-white, never pure white. |
| `text-secondary` | `#B8ADA2` | Supporting copy, captions, receded headline lines |
| `text-muted` | `#857A6E` | Metadata, mono timestamps, footer telemetry |
| `text-on-ember` | `#0C0A09` | Text on ember-filled buttons |

**Accents**

| Token | Value | Semantic role |
|---|---|---|
| `ember` | `#FF6B2B` | The accent: CTAs, links, spark, focus rings, emphasized phrase. ≈6.9:1 on `bg-base` — safe at all sizes. |
| `ember-bright` | `#FF8A4D` | Hover/active — "warming up" |
| `heat` | `#9B2318` | Deep red: gradients, large decorative shapes, active/pressed tints. **Never text, never small UI.** |
| `heat-deep` | `#661410` | Gradient tail, glow shadow tint |
| `gold-faint` | `#FFB25E` | Gradient head only — never standalone |

**States & lines**

| Token | Value | Semantic role |
|---|---|---|
| `border` | `rgba(245,240,234,0.10)` | Hairlines: dividers, ledger rows, ghost buttons |
| `border-strong` | `rgba(245,240,234,0.18)` | Hovered hairlines |
| `glow` | `rgba(255,107,43,0.18)` | Ember glow fields: cursor light, hover halos, under-glows |
| `focus-ring` | `ember` at 100% | 2px ring, 2px offset, on every focusable element |
| `selection` | `ember` at 25% | Text selection behind `text-primary` |
| `disabled-text` | `text-muted` | Disabled controls (also drop to 60% opacity on the container) |
| `error` | `#E0563A` | Reserved for future forms — warm signal red-orange, never the heat token |
| `success` | `#C97B2D` | Reserved — confirmation reads as warm amber, not green (no cool or foreign hues) |

**Signature gradient (Night):** `heat-deep → heat → ember → gold-faint`, 30° warm sweep. **Maximum one instance per viewport.** Always behaves as light (has a direction, pools, falls off) — never as paint or wallpaper.

### 3.2 Daylight

| Token | Value | Semantic role |
|---|---|---|
| `bg-base` | `#FAF6F0` | Warm paper |
| `bg-surface-1` | `#FFFFFF` | Cards |
| `bg-surface-2` | `#F1EAE0` | Nested/hover surfaces |
| `bg-surface-3` | `#E9DFD2` | Highest elevation |
| `scrim` | `rgba(250,246,240,0.95)` | Header/menu backdrop |
| `text-primary` | `#1C1815` | Warm near-black ink |
| `text-secondary` | `#57504A` | Supporting copy |
| `text-muted` | `#7D746B` | Metadata |
| `text-on-ember` | `#FAF6F0` | Text on ember-filled buttons |
| `ember` | `#E05616` | Accent for large text (≥18px bold / ≥24px), UI shapes, the mark |
| `ember-text` | `#B8430E` | **Accent at small/body size** — passes 4.5:1 on `bg-base`. All body-size links use this, never `ember`. |
| `ember-bright` | `#C24A10` | Hover — Daylight accents *deepen* (gain pigment), never brighten |
| `heat` | `#8C1D18` | Deep red — more room by day, still never small text |
| `border` | `rgba(28,24,21,0.12)` | Hairlines |
| `glow` | `rgba(224,86,22,0.12)` | Glow fields — softer by day |
| `error` / `success` | `#B8430E` / `#9A6420` | Reserved, re-derived for paper contrast |

**Signature gradient (Daylight):** `heat → ember → #F2A65A`, same 30° sweep, lower saturation — morning light instead of night fire.

### 3.3 Color laws

1. **Contrast floor (both themes, non-negotiable):** functional text ≥ 4.5:1 · large text and UI glyphs ≥ 3:1 · focus indicators ≥ 3:1 against adjacent colors. Decorative shapes are exempt.
2. `heat` and `heat-deep` never carry text at any size in either theme.
3. Elevation is warmth. A cooler surface above a warmer one is a bug.
4. In Daylight, any accent at body/small size must be `ember-text`.
5. The emotional shift is designed: Night = focus and ambition (low key, high contrast); Daylight = clarity and openness (high key, soft contrast). Same person, different hour.

---

## 4. Typography

Two families, self-hosted, variable, subset to Latin. **A third family is forbidden.**

- **Voice 1 — the Builder** (`font-display`, display + body): a sharp modern grotesk — geometric skeleton, slightly sharpened terminals, tall x-height. Shortlist locked to *PP Neue Montreal / Söhne / General Sans*; license + Lighthouse trial in Phase 1 decides. Fallback stack metrics-tuned (`size-adjust`) so swap causes zero layout shift.
- **Voice 2 — the Logbook** (`font-mono`): *JetBrains Mono / Berkeley Mono / Fragment Mono* class, weight 450. Lowercase-first; uppercase only for wayfinding kickers (`01 — NOW`), max one kicker per section beat.

**Display is deliberately NOT 800-weight.** At 800 the site collapses into the template look half the references share. Ashik's display sits at 620–680 and creates drama through light contrast (two-tone lines), not mass.

### 4.1 The scale — exact values at both anchors

Fluid clamp between the two anchors below; linear interpolation between 390px and 1440px viewports. Ratio ≈ 1.25.

| Token | Mobile (390px) | Desktop (1440px) | Weight | Tracking | Line-height | Use |
|---|---|---|---|---|---|---|
| `display-xl` | 44px | 96px | 650 | −3% | 0.95 | Hero line only, one per page |
| `display` | 36px | 64px | 650 | −2.5% | 1.0 | Page titles, conviction statements, contact mailto |
| `h1` | 28px | 44px | 600 | −2% | 1.1 | Section headings |
| `h2` | 22px | 30px | 600 | −1% | 1.2 | Subsections, card titles |
| `body-lg` | 18px | 21px | 400 | 0 | 1.6 | Story prose, conviction defenses, page intros |
| `body` | 16px | 17px | 400 | 0 | 1.65 | Default text |
| `small` | 14px | 14px | 400 | 0 | 1.5 | Secondary UI, card metadata |
| `mono` | 13px | 14px | 450 | +2% | 1.6 | The logbook: dates, ledger entries, kickers, captions, footer |

### 4.2 Composition rules

- Display lines: **max 14ch** — statements, not paragraphs. Body measure: **60–70ch**.
- **Two-tone headline device:** a multi-line display statement may set one line in `text-primary` and the receding line in `text-secondary` — hierarchy inside the sentence at zero cost. The emphasized phrase may instead take the signature gradient as a text fill — once per viewport, revealed once (scrub-tied), never looping.
- Hero device (locked in copy): line 1 `text-primary`, line 2 solid `ember`.
- No justified text, no centered body copy (centered display statements are permitted), no all-caps body, no letter-spaced grotesk (tracking adjustments live only in the scale above).

---

## 5. Spacing & layout grid

### 5.1 Spacing scale

Base-4. Tokens: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192` (px).

**The breathing principle** — white space is graded by emotional temperature:

| Zone | Rhythm | Where |
|---|---|---|
| Statement space | 96–192px vertical clearance; one idea per viewport | Display lines, Home/Story narrative beats |
| Reading space | 24–32px paragraph rhythm, 1.6 line-height | Story prose, defenses |
| Utility space | 12–24px rows | Now ledger, Fuel grids, footer — density is honest; a ledger looks like a ledger |

Section rhythm on narrative pages: 96px (mobile) → 192px (desktop) between beats, fluid.

### 5.2 Grid

- **≥1024px:** 12 columns, 24px gutters, max content width **1200px**, centered. Outer page margin ≥48px.
- **<1024px:** 4 columns, 16px gutters, outer margin 20px (390px baseline).
- Only the hero and designated full-bleed narrative moments escape to the viewport edge; everything else respects the container.
- Breakpoints: `sm 640` · `md 1024` · `lg 1440`. Authored at 390px first, then enriched upward.
- **Z-index scale (tokenized, no ad-hoc values):** base content `0` · under-glows `-1` · sticky header `100` · mobile menu / overlays `200` · skip-link when focused `300`. Background Drift layers and grain sit behind content via negative z-index within their own stacking context.

---

## 6. Radius, shadows, blur & glass

### 6.1 Border radius

| Token | Value | Use |
|---|---|---|
| `radius-sm` | 6px | Inputs, tags, mono chips |
| `radius-md` | 12px | Cards (Fuel, Now snapshot) |
| `radius-lg` | 20px | Feature panels, contact panel |
| `radius-full` | 9999px | Theme toggle, social ghost pills only |

Pills are restricted to the two cases named above. "Pill everything" is the template grammar this system explicitly rejects.

### 6.2 Shadows — light replaces shadow

- **Night: gray drop-shadows do not exist.** Elevation = surface step + a faint warm **under-glow**: `0 8px 32px` of `glow` beneath interactive/raised elements. Hover intensifies the glow, never adds a shadow.
- **Daylight:** soft, warm-tinted ink shadows only — `0 2px 8px rgba(28,24,21,0.06)` (resting cards) and `0 8px 24px rgba(28,24,21,0.08)` (raised/hover). Never neutral gray, never hard edges.

### 6.3 Blur & glass

- **Glassmorphism is forbidden.** No frosted panels, no translucent cards, no backdrop-blur surfaces. The header and mobile menu use the near-opaque `scrim` token (95%) with a hairline — a solid surface, not glass.
- Blur exists in exactly one form: the **soft radius of glow fields** (light falloff). Never on content, never as a material.

### 6.4 Texture

- **Grain, always:** 2.5%-opacity monochrome grain tiled over `bg-base` in both themes — fixed, non-interactive, one tiny asset. Night reads as film grain in shadow; Daylight as paper tooth.
- **Hairlines** (1px, `border` token) are the only structural texture: ledger rows, dividers, section shells. Never boxes-within-boxes.

---

## 7. Iconography

- **Construction:** stroke-only, 1.5px stroke on a 24px grid (stroke scales with optical size), rounded joins, corner radii matched to the grotesk's terminals — icons are letters that lost their sounds.
- **The one filled shape:** the spark triangle (the A's counter from the mark). It doubles as favicon-16, list bullet, and loading pulse. Nothing else fills.
- **Temperature behavior:** icons rest at `text-secondary` and Ignite to `ember` on interaction like every other interactive element. Never multicolor, never on filled/circled/squared backgrounds.
- **Inventory cap: ≤12 icons site-wide.** Nav glyphs, socials (per published list), external-link `↗`, theme spark, close `✕`, and one drawn arrow family. A site this size that needs more icons has a naming problem.
- **Arrows:** `→` and `↗`, drawn in-family, are the **only** link ornament — always typeset inline with the label (they inherit Ignite), never floating in their own buttons.

---

## 8. Illustration

### 8.1 The hero (the one commissioned moment)

- **Subject:** stylized male figure, three-quarter or profile view, contemplative-forward posture — looking toward something, not at the viewer. Semi-abstract: identity suggested, never photoreal.
- **Lighting is the style:** figure **defined by light rather than outline**. Single warm key (ember→gold-faint range) from an upper-side, off-frame source; `heat` red in the falloff; ~70% of the figure dissolved into `bg-base` black. Movie-poster still, not avatar.
- **Palette lock:** tokens only. One stray blue, purple, or green disqualifies the output.
- **Composition:** subject weighted right (type sits left on desktop); negative space merges seamlessly with `bg-base` — the illustration has no visible edge.
- **Two lighting states from one master:** the Daylight version is a re-grade (raised exposure, warm paper ambience) of the same master — never a second generation — so Dawn visibly re-lights *the same person*.
- **Production:** art-directed AI generation, curated hard: generate 20–40, shortlist ≤5, ship 1 after a cleanup pass on hands/edges. If nothing clears the bar, launch with the abstract mark-based hero instead — a mediocre figure never ships. Delivery: ≥2400px master → AVIF ≤80KB.

### 8.2 The system beyond the hero

- **Spot illustration (if ever):** same law — fragments emerging from darkness via one warm off-frame light; no outlines, no scenes, no characters doing things.
- **Photography (Fuel/Travel):** real photos under one warm grade preset — lifted warm blacks matched to `bg-base`, ember-biased highlights, muted greens/blues — so personal photos join the palette instead of shattering it. Duotone permitted for background/texture use only.
- **Forbidden:** corporate-Memphis figures, cartoon proportions, pixel/dither retro, neural-net line art, robots, cyberpunk, any cool hue.

---

## 9. 3D & lighting direction

### 9.1 3D philosophy: depth is light, not geometry

v1 ships **zero WebGL and zero 3D runtime** — a conviction, not a cutback. The depth stack, all CSS, back to front:

1. Drift gradient fields (farthest)
2. Grain overlay
3. Surface elevation steps
4. Content
5. Warm under-glows
6. Cursor light field (nearest, desktop only)

Parallax between layers: **≤8px relative shift**, scrub-tied, compositor-only. The maximum permitted "3D object" is the Fuel card's **≤3° tilt** toward the cursor (CSS 3D transform, no library).

**The earned WebGL moment (v2+, criteria locked now)** exists only if all four hold: it expresses ignition better than light-and-CSS can; it lazy-loads behind interaction, desktop-only, after LCP; it has a full non-WebGL fallback with meaning parity; and it survives *"would Bruno Simon's visitors remember ours, or just his?"* In doubt = no.

### 9.2 Cinematographer's rules for light

1. **One key light per view**, warm, always off-frame or beneath the surface. The source is never depicted — **no rings, suns, halos, eclipses, or lens flares, ever** (the eclipse belongs to SCS; the ban is absolute).
2. **Light behaves physically:** it pools, falls off, warms what's near. Every gradient has a direction consistent with the section's implied source; two adjacent sections never disagree about where the light comes from.
3. **Elevation is illumination:** higher surfaces are warmer; interactive elements sit closest to the fire — hence Ignite on approach.
4. **The ember follows attention:** the warm region Drifts down Home as you scroll and settles on the contact invitation; the desktop cursor carries a ~300px low-opacity glow that brightens near interactive elements. Light responds to presence, never leads it. Touch parity: warmth appears on tap.
5. **Dawn is a lighting change, not a palette swap:** one wave sweeps the page and every element re-lights under the new hour per rules 1–3.

---

## 10. Motion system

### 10.1 Tokens

| Token | Value | Use |
|---|---|---|
| `duration-instant` | 120ms | Hover feedback, focus rings |
| `duration-fast` | 200ms | Button/link state changes, spark fill |
| `duration-base` | 300ms | Card reveals, glow blooms, small transitions |
| `duration-slow` | 450ms | Section reveals, page transitions |
| `duration-dawn` | 800ms | Theme switch only (hard ceiling 900ms) |
| `ease-ignite` | `cubic-bezier(0.2, 0, 0, 1)` | Default everywhere. Fast attack, soft decay. |
| `ease-settle` | `cubic-bezier(0.33, 0, 0.15, 1)` | Exits, dismissals |
| Stagger | 40–60ms between siblings, **max 5 staggered items** | Reveals |

**Spring behavior: none.** Warm physics replaces spring physics — elements ignite quickly and settle gently, like heat, not like a spring factory. No bounce, no overshoot, no elastic curves, anywhere. Magnetism (the only pseudo-physical behavior) is a capped translation: **≤6px pull, ≤2 elements per page** (primary CTA + the mark), desktop `pointer:fine` only.

### 10.2 The five verbs (the only animations that exist)

| Verb | Job | Where | Spec |
|---|---|---|---|
| **Ignite** | Feedback on intent — element warms: glow ramps, color heats one step | Hover/focus/tap on anything interactive | 120–200ms, `ease-ignite` |
| **Reveal** | Content entering with hierarchy — rise 8–12px + fade, staggered | Scroll-entry of sections, cards, ledger rows | 250–450ms, one-time, intersection-triggered or scrub-tied |
| **Settle** | Exits — gentle decay, no drama | Menus, dismissed states | 200–300ms, `ease-settle` |
| **Drift** | Ambient life — glow fields breathe on slow cycles; the warm region migrates down Home with scroll | Backgrounds only, never content | Continuous, scrub-tied, imperceptible as a "feature" |
| **Dawn** | The theme switch — one wave of light sweeps the page; surfaces re-light, illustration re-grades, spark adjusts | Theme toggle only | ≤900ms, once per toggle. The signature moment. |

**Grammar:** verbs never stack on one element simultaneously. Scroll narrative is scrub-tied (progress maps to scroll position) — never triggered-and-uninterruptible. Scroll speed always belongs to the visitor.

### 10.3 Hard rules

- Tempo ceiling: nothing exceeds 600ms except Dawn (≤900ms) and the hero's first light (≤1.2s, with text readable *during*, never after).
- Compositor-only: `transform` and `opacity`. No animated layout properties. Scroll effects via CSS scroll-driven animations where supported, IntersectionObserver fallback.
- No animation library in the critical path; motion may never delay LCP.
- **Reduced motion is a first-class design:** Reveal → 200ms opacity fade · Ignite → instant state swap · Settle → instant · Drift → static warm regions · Dawn → 300ms crossfade · cursor light → disabled. Every narrative beat remains fully readable; parity of meaning, not a stripped site.

---

## 11. Component library

Seventeen components — everything the five pages need, nothing speculative. Every component: themed by tokens only, no raw values; defines default / hover / focus-visible / active / disabled (where applicable) / touch states; hover behavior is always the Ignite verb.

**Structure**

1. **Header.** Mark (left, dormant), 5-item nav (Home, Story, Now, Fuel, Contact) + 2 reserved slots (Work, Writing — hidden until content exists), theme toggle (right). Transparent over the hero; after 80px scroll gains `scrim` + bottom hairline (200ms). Nav links: `small` size, `text-secondary` → Ignite to `text-primary` + ember underline; current page carries a lit spark bullet. Mobile (<1024px): mark + toggle + menu button → full-screen `scrim` overlay, links at `h1` size, staggered Reveal, Settle on close.
2. **Footer.** Entirely mono voice: email, socials, `© Ashik Dinesh Chembra`, dormant mark (spark ignites on hover), and the telemetry line `last updated: [date from Now]` — real data, pulled at build.
3. **Section shell.** Vertical-rhythm wrapper with optional mono kicker (`01 — NOW`) in `text-muted`, one kicker max per beat, hairline optional above.

**Interactive**

4. **Theme toggle.** Worded, not icon-only: **Night / Daylight** flanking a spark glyph (lit in Night, outline in Daylight). Pill (`radius-full`) on `bg-surface-3`. Activating it triggers Dawn. First visit follows `prefers-color-scheme`; manual choice persists; a <300-byte inline head script prevents any flash of wrong theme (the one permitted render-blocking snippet).
5. **Button / primary.** `ember` fill, `text-on-ember` label, `radius-md`, padding 16×24. Hover: `ember-bright` (Night) / deepen (Daylight) + glow bloom + magnetic pull ≤6px. Active: compress glow, shift to a `heat`-tinted fill. Focus-visible: 2px `ember` ring, 2px offset. Touch: glow pulse on tap. Disabled: `bg-surface-2` + `disabled-text`, no glow.
6. **Button / ghost.** Transparent, 1px `border`, `text-primary`. Hover: border warms to `ember`, faint glow. Same focus/active/touch grammar as primary.
7. **Inline link.** `text-primary` with 1.5px `ember` underline at 60% opacity → 100% + slight glow on hover. In Daylight body text, link color duty falls to `ember-text`. Never color-only. External links append `↗` inline.
8. **Cursor light** (desktop, `pointer:fine` only). ~300px radial `glow` field following the cursor at low opacity, brightening near interactive elements. Native cursor never replaced or hidden; zero information lives here; disabled under reduced-motion.

**Content**

9. **Conviction block.** One `display`-size arguable statement + 2–3 sentence defense in `body-lg`, `text-secondary`. On scroll-enter, the statement's key phrase takes the gradient text sweep — once, scrub-tied. One per viewport.
10. **Chapter** (Story). Mono marker (`CH. 02 — SEEING THE WHOLE SYSTEM`), scene prose at `body-lg`, one pull-quote "turning point" line at `h1` weight with a hairline rail. Restrained alternation; no zigzag gimmicks.
11. **Now entry.** Mono ledger row: date tag (`2026-07`) + category chip (`BUILDING` / `LEARNING` / `THINKING ABOUT`, `radius-sm`, hairline) + one plain sentence. 12–16px row rhythm, hairline separators. Newest month expanded; prior months collapse under `earlier` (native disclosure, Settle on close).
12. **Fuel card.** One component, three variants — *Book* (title, author, one-line take), *Place* (place, year, what it changed), *Film* (title, one-line take). `bg-surface-1`, `radius-md`, padding 24, title `h2`, take in `text-secondary`, mono metadata. Desktop hover: ≤3° tilt toward cursor + under-glow. Touch: plain pressed state. Reveal-staggered in grids (max 5).
13. **Now snapshot / Fuel strip** (Home teasers). Condensed reuse of 11/12 + one `→ everything` link. No new visual grammar.
14. **Contact panel.** The email **is** the CTA: `hello@ashik.co` as a `display`-size mailto with Ignite underline-glow. Socials as ghost pills (`radius-full`). One playful mono nudge line. **No form in v1.**

**System**

15. **404.** Dormant mark, mono copy ("This page doesn't exist yet. Fitting — neither does the company. Both are coming."), spark ignites on hover; links `home` · `what I'm doing now`.
16. **OG image template.** 1200×630: `bg-base`, signature gradient at one edge, lit mark, page title in display type. One template, five renders, build-time.
17. **Craft details.** Skip-link (visible on focus, `bg-surface-3`); global focus-visible ring (2px `ember`, 2px offset); `selection` color; spark-triangle list bullets. These small details are where "premium = finish" is proven.

---

## 12. Responsive rules

1. **390px is the master.** Every layout authored mobile-first, then enriched — desktop is the enhancement layer.
2. Type and section rhythm scale fluidly between 390 and 1440 anchors (§4.1, §5.1); nothing snaps except the grid (4-col → 12-col at 1024) and the header (menu → inline nav at 1024).
3. **The hero recomposition:** desktop — type left, illustration weighted right. Mobile — illustration sits behind/above at 40% dim, type on top; the 30-second recruiter path (name, identity line, current focus, routes to Now and Contact) must fit within the first viewport at 390×844.
4. **Touch parity:** every cursor behavior has a touch equivalent — Ignite fires on tap, tilt becomes a pressed state, the cursor light simply doesn't exist (it carries no information). Nothing meaningful is desktop-only.
5. Touch targets ≥44×44px; interactive elements ≥8px apart.
6. Desktop-only enhancements (cursor light, magnetism, tilt) gate on `pointer:fine`, not viewport width.
7. Full-bleed moments respect safe areas (notches, home indicators); sticky header height 64px mobile / 72px desktop.
8. No horizontal scrolling anywhere, no layout that requires landscape, no hover-revealed content without a tap/focus route.

---

## 13. Accessibility

The stance: a11y never flattens the visual ambition, and it is never traded away — contrast, keyboard, focus, and reduced-motion are floor, not ceiling. Decorative elements get latitude; functional elements get none.

1. **Contrast:** §3.3 floors enforced in both themes at token level — a failing combination is a broken token, not a styling choice.
2. **Keyboard:** everything operable — nav, toggle, cards, disclosures, skip-link first in tab order. Focus order follows visual order; no focus traps (mobile menu contains focus while open, returns it on Settle).
3. **Focus visibility:** the 2px ember ring on every focusable element, never removed, never replaced by color-only cues.
4. **Reduced motion:** full parity per §10.3 — meaning survives with motion removed, including the Dawn crossfade.
5. **Theme choice is an accessibility feature:** Daylight is a full first-class design, honoring `prefers-color-scheme` and persisting manual choice — presented proudly in the header, not buried (the Wodniack lesson: access as visible craft).
6. **Semantics:** native HTML structure — one `h1` per page, landmarks (`header/nav/main/footer`), real buttons and links, native disclosure for `earlier`, `alt` on the hero illustration describing the image ("stylized figure lit by warm light against darkness"), decorative layers (grain, glows, cursor light) `aria-hidden` and inert.
7. **The mono voice stays readable:** never below 13px, never below `text-muted` contrast, uppercase reserved for short kickers (screen readers handle short all-caps strings acceptably; long all-caps is banned anyway).
8. **Illustration and gradients never carry information** — anything they express exists in text.
9. Touch targets per §12.5; no time-limited content; no autoplaying anything; no sound in v1.
10. Zoom to 200% breaks nothing; text spacing overrides (WCAG 1.4.12) break nothing — fluid layout absorbs both.

---

## 14. NEVER — the hard prohibition list

If any of these appears in a design or build, it is a defect, not a preference:

**Color & light**
- Pure `#000` or blue-black backgrounds; pure `#FFF` text.
- Any cool hue in the brand layer — blue, purple, teal, mint. (The entire AI industry's palette; its absence is the identity.)
- Red (`heat`/`heat-deep`) as text at any size.
- Orange as decoration — bullets-because-color, ambient tints, more than one emphasized phrase per viewport.
- More than one signature-gradient instance per viewport; gradients as wallpaper or mesh backgrounds.
- **Rings, halos, eclipses, suns, lens flares — any depicted light source.** The source is always off-frame.
- Elevation via gray drop-shadows in Night; cool-gray shadows in Daylight.

**Type & voice**
- A third typeface. 800-weight display. Serif display or italic-accent-word devices (Lobod's register).
- Decorative mono strings — fake data, lorem kickers, all-caps mono spam on every block.
- Hype vocabulary anywhere in UI copy: leverage, passionate, journey-as-buzzword, revolutionize, cutting-edge, "in the age of AI."

**Surface & texture**
- Glassmorphism: frosted panels, backdrop blur, translucent cards.
- Pixel/dither retro, scanlines, binary grids, embossing, metallic or gold foil.
- Pill-shaped everything; icons in circles/squares; badge and awards-ribbon culture.

**Motion & interaction**
- Preloaders, counters, dark holds, entrance gates — any staged wait.
- Scroll hijacking, pinned uninterruptible chapters, forced sequences.
- Bounce, overshoot, elastic springs, aimless floating, attention-seeking loops.
- Custom cursor replacement or hiding; magnetism on more than 2 elements or beyond 6px.
- Animation of layout properties; animation runtime in the critical path; motion that delays LCP.
- Meaning that exists only in the cursor layer or only on hover.

**Structure & scope**
- WebGL, 3D runtimes, particle fields, floating geometry, blobs, globes, camera-scrubbed scenes (v1 absolute; v2 only via the four locked criteria).
- Sound of any kind in v1; autoplay audio ever.
- Forms in v1; CAPTCHAs ever.
- "Experience" treatment on Now, Fuel, or Contact — utility pages stay fast.
- Anything that makes a viewer think of a specific reference site: the eclipse (SCS), candlelit gold serif (Lobod), HUD readouts (Juba), acid pill template (Navbar), pixel cosplay (Wodniack/Somya/Noomo).

---

## 15. The coherence gate

Before any screen ships, it passes all five — no exceptions:

1. **The one-sentence test:** does a stranger feel they've met a warm, sharp person who is obviously going somewhere?
2. **The verb test:** is every moving thing an Ignite, Reveal, Settle, Drift, or Dawn?
3. **The light test:** could a cinematographer point to where the light comes from — and is the source off-frame?
4. **The truth test:** is every mono string real data someone could check?
5. **The lineage test:** does nothing on screen evoke any single reference site?

*This document + CONTENT.md are sufficient to build the site. Performance gates (Lighthouse ≥95 mobile perf, LCP <2.0s, JS <100KB, CLS ≈0) remain merge gates per CREATIVE-BRIEF §8.5.*
