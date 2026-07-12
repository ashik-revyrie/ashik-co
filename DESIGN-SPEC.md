# ASHIK.CO — Design System Spec & Home Wireframe
*Version 1.0 · Follows CREATIVE-BRIEF.md v1.0 · All §0 challenges accepted: 5-item nav, no WebGL, no sound, Now as proof page, red as accent-only, cursor as garnish.*

ADC = **Ashik Dinesh Chembra**.

---

## 1. Design tokens

Token-first: no raw hex values ever appear in components. Every value below becomes a CSS custom property under `--adc-*`.

### 1.1 Color — Night (default theme)

| Token | Value | Role |
|---|---|---|
| `bg-base` | `#0C0A09` | Page background. Warm black, red-brown undertone. Never `#000`. |
| `bg-surface-1` | `#151110` | Cards, raised panels |
| `bg-surface-2` | `#1E1815` | Hover states of surfaces, nested panels |
| `bg-surface-3` | `#282019` | Highest elevation (menus, toggles) — warmest of the stack |
| `text-primary` | `#F5F0EA` | Headings, body. Warm off-white, never pure white. |
| `text-secondary` | `#B8ADA2` | Supporting copy, captions |
| `text-muted` | `#857A6E` | Metadata, mono timestamps |
| `ember` | `#FF6B2B` | Primary accent: CTAs, links, the mark's spark, focus rings |
| `ember-bright` | `#FF8A4D` | Ember hover/active — "warming up" |
| `heat` | `#9B2318` | Deep red. Gradients, large decorative shapes, active states. **Never text.** |
| `heat-deep` | `#661410` | Gradient tail, shadow tint |
| `gold-faint` | `#FFB25E` | Gradient head only — never standalone |
| `border` | `rgba(245, 240, 234, 0.10)` | Hairlines, dividers |
| `glow` | `rgba(255, 107, 43, 0.18)` | Ember glow fields (cursor light, hover halos) |

**Signature gradient (Night):** `heat-deep → heat → ember → gold-faint`, 30° warm sweep. Max one instance per viewport.

### 1.2 Color — Daylight

Designed sibling, not inversion. Warmth carries over; contrast relationships re-derived.

| Token | Value | Role |
|---|---|---|
| `bg-base` | `#FAF6F0` | Warm paper |
| `bg-surface-1` | `#FFFFFF` | Cards |
| `bg-surface-2` | `#F1EAE0` | Nested/hover surfaces |
| `bg-surface-3` | `#E9DFD2` | Highest elevation |
| `text-primary` | `#1C1815` | Warm near-black ink |
| `text-secondary` | `#57504A` | Supporting copy |
| `text-muted` | `#7D746B` | Metadata |
| `ember` | `#E05616` | Accent for large text (18px+/bold), UI shapes, the mark |
| `ember-text` | `#B8430E` | Accent when used as small/body-size text or links — passes 4.5:1 on `bg-base` |
| `ember-bright` | `#C24A10` | Hover (accents *deepen* in Daylight — warming = gaining pigment, not brightness) |
| `heat` | `#8C1D18` | Deep red accent — more room to work in Daylight, still never small text |
| `border` | `rgba(28, 24, 21, 0.12)` | Hairlines |
| `glow` | `rgba(224, 86, 22, 0.12)` | Glow fields — softer by day |

**Signature gradient (Daylight):** `heat → ember → #F2A65A`, same 30° sweep, lower saturation — morning light vs. night fire.

**Contrast floor (both themes):** functional text ≥ 4.5:1, large text/UI ≥ 3:1, focus indicators ≥ 3:1 against adjacent colors. Decorative shapes exempt. `ember` on `bg-base` (Night) ≈ 6.9:1 — safe everywhere; in Daylight, small-text accent duty always falls to `ember-text`.

### 1.3 Typography

Two families, self-hosted, variable, subset to Latin.

- **`font-display` / body — modern grotesk.** Shortlist to trial in Phase 1 (license + Lighthouse test): *PP Neue Montreal, Söhne, General Sans*. Fallback stack tuned with `size-adjust` to eliminate swap-shift.
- **`font-mono` — the system voice.** Shortlist: *JetBrains Mono, Berkeley Mono, Fragment Mono*. Used for: dates, Now ledger entries, metadata, captions, footer, 404.

**Fluid scale** (clamp between 390px and 1440px viewports, base ratio ~1.25):

| Token | Min → Max | Weight / tracking | Use |
|---|---|---|---|
| `display-xl` | 44px → 96px | 650, -3% | Hero line only |
| `display` | 36px → 64px | 650, -2.5% | Page titles, conviction lines |
| `h1` | 28px → 44px | 600, -2% | Section headings |
| `h2` | 22px → 30px | 600, -1% | Subsections, card titles |
| `body-lg` | 18px → 21px | 400, 0, line-height 1.6 | Story prose, philosophy defenses |
| `body` | 16px → 17px | 400, 0, line-height 1.65 | Default |
| `small` | 14px | 400 | Secondary UI |
| `mono` | 13px → 14px | 450, +2%, uppercase optional | System voice |

Body measure: 60–70ch max. Display lines: 14ch max (they're statements, not paragraphs).

### 1.4 Space, radius, elevation

- **Spacing:** 4px base. Steps: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192`. Section rhythm: 96–192px vertical between Home beats (fluid).
- **Radius:** `sm 6px` (inputs, tags) · `md 12px` (cards) · `lg 20px` (feature panels) · `full` (pills, toggle).
- **Elevation:** no gray drop-shadows on Night — elevation is expressed by surface step + a faint warm glow (`glow` token) beneath interactive elements. Daylight uses soft warm-tinted shadows (`rgba(28,24,21,0.08)` at low spread).
- **Texture:** 2.5% opacity monochrome grain overlay on `bg-base` in both themes (tiny tiled asset or CSS noise), fixed, non-interactive.

### 1.5 Motion tokens

| Token | Value | Use |
|---|---|---|
| `duration-instant` | 120ms | Hover feedback, focus rings |
| `duration-fast` | 200ms | Button/link state changes |
| `duration-base` | 300ms | Card reveals, small transitions |
| `duration-slow` | 450ms | Section reveals, page transitions |
| `duration-dawn` | 800ms | Theme switch only |
| `ease-ignite` | `cubic-bezier(0.2, 0, 0, 1)` | Default. Fast attack, soft decay. |
| `ease-settle` | `cubic-bezier(0.33, 0, 0.15, 1)` | Exits and dismissals |
| Stagger | 40–60ms between siblings, cap at 5 staggered items | Reveals |

No bounce/overshoot curves anywhere. All animation on `transform`/`opacity` only. `prefers-reduced-motion`: reveals become 200ms opacity fades, scroll-driven effects render in final state, theme switch becomes a 300ms crossfade.

### 1.6 Breakpoints & layout

- `sm 640` · `md 1024` · `lg 1440`. Design mobile-first; the scroll narrative is authored for 390px first, then enriched.
- Grid: 12-col / 24px gutter at `md+`; 4-col / 16px below. Max content width 1200px; hero and full-bleed moments may escape to viewport edge.

---

## 2. The ADC mark — construction spec

**Concept (from brief):** the monogram that ignites. A·D·C = Ashik Dinesh Chembra.

- **Form:** three letters custom-drawn as one continuous-weight unit, geometry derived from the display grotesk's skeleton so mark and type feel like siblings. The three letters share strokes where natural (the A's right leg can become the D's spine) — one mark, not three letters standing in a row.
- **The spark:** the triangular counter of the **A** is the aperture. At rest (dormant) it is a negative-space cutout. When lit, it fills with `ember` and emits a soft `glow` halo.
- **States:** `dormant` (default) → `lit` (hover/focus, during theme switch, once on first page load after LCP). Transition: 200ms `ease-ignite` fill + 300ms glow bloom.
- **Variants:** full ADC monogram (header, OG images, favicon at 32px+) · spark-only glyph (favicon 16px, list bullets, loading state).
- **Rules:** always `text-primary` or `ember` — never gradient-filled; min clear space = height of the A's counter; never animated during scroll (only on the defined triggers).
- **Format:** hand-drawn vector → single inline SVG, ≤2KB, spark as a separate path for animation.

---

## 2.5 Hero illustration — production decision & art direction

**Decision:** art-directed AI generation, curated and refined. (Consistency risk accepted; mitigated by locking this art direction as the reference for any future illustration.)

**Art direction (the generation brief):**
- **Subject:** stylized male figure, three-quarter or profile view, contemplative-forward posture (looking toward something, not at the viewer). Semi-abstract — identity suggested, not photoreal. No corporate-Memphis, no cartoon proportions, no cyberpunk clichés.
- **Lighting is the style:** figure defined by warm rim-light, not outlines. Single key light in `ember`/`gold-faint` range from upper-side; `heat` red in the falloff; the rest dissolves into `bg-base` near-black. Think movie-poster still: 70% of the figure lost to shadow.
- **Palette lock:** only tokens — warm black, ember orange, heat red, faint gold, warm off-white highlights. Any stray blues/purples/greens disqualify the output.
- **Composition:** subject weighted right (desktop hero places type left), generous negative black space that merges seamlessly with `bg-base` so the illustration has no visible edge.
- **Two lighting states:** the selected image gets a Daylight re-grade (raised exposure, warm paper ambience) so the dawn theme-switch re-lights the same figure — this is produced in post from one master, not generated twice.
- **Delivery:** master at ≥2400px, exported AVIF ≤80KB for hero use, cleanup pass on hands/edges (the usual AI tells) before it ships.
- **Selection bar:** generate wide (20–40 candidates), shortlist ≤5, pick 1. If nothing clears the bar, fall back to the abstract mark-based hero for launch rather than shipping a mediocre figure.

---

## 3. Component inventory (Phase 1 + 2)

Everything the five pages need — nothing speculative. Each component is themed by tokens only and defines: default / hover / focus-visible / active / touch states.

**Structure**
1. **Header** — mark (left), 5-item nav, theme toggle. Transparent over hero, gains `bg-base` at 95% + hairline after 80px scroll. Mobile: mark + toggle + menu button → full-screen overlay menu (staggered links, `duration-base`).
2. **Footer** — mono voice: email, socials, "© Ashik Dinesh Chembra", tiny dormant mark, last-updated date (pulled from Now).
3. **Section shell** — vertical rhythm wrapper with optional mono kicker label (e.g. `01 — NOW`).

**Interactive**
4. **Theme toggle** — labeled **Night / Daylight** (words, not just icons; icon = spark that's lit in Night, outline by day). Triggers the dawn sweep (§8.4 of brief). Persists choice; respects `prefers-color-scheme` on first visit; no-flash inline script in `<head>` (the one permitted render-blocking snippet, <300 bytes).
5. **Button / primary** — `ember` fill, `bg-base`-colored text, magnetic pull ≤6px within 24px proximity (desktop only), warms to `ember-bright` (Night) / deepens (Daylight). Touch: glow pulse on tap.
6. **Button / ghost** — hairline border, text-primary; border warms to ember on hover.
7. **Link (inline)** — text-primary with 1.5px `ember` underline at 60% opacity → 100% + slight glow on hover. Never color-only.
8. **Cursor light (desktop, `pointer:fine` only)** — a ~300px radial `glow` field that follows the cursor at low opacity, brightening slightly near interactive elements. Native cursor never replaced or hidden. Pure enhancement; zero information lives here. Disabled under reduced-motion.

**Content**
9. **Conviction block** — one `display`-size arguable statement + 2–3 sentence defense in `body-lg`. The Philosophy unit. On scroll-enter, the statement's key phrase gains a gradient text sweep (once, scrub-tied).
10. **Chapter** (Story) — mono chapter marker (`CH. 02 — THE DETOUR`), scene prose, one pull-quote-style "turning point" line. Alternating restrained layout; no zigzag gimmicks.
11. **Now entry** — mono log row: `2026-07 · BUILDING` tag + one plain sentence. Grouped under Building / Learning / Thinking about. Newest first, month-stamped, prior months collapse under "earlier".
12. **Fuel card** — one component, three variants: *Book* (title, author, one-line take), *Place* (place, year, what it changed), *Film* (title, one-line take). `md`-radius card on `surface-1`, ≤3° tilt toward cursor on desktop hover (CSS 3D, no library), plain tap-state on touch.
13. **Now snapshot / Fuel strip** — Home-page teaser rows reusing 11 & 12 in condensed form + "→ everything" link.
14. **Contact panel** — email as `display`-size mailto (the CTA *is* the email address), socials as ghost pills, one playful mono nudge line. No form in v1 (a form is friction + backend for zero gain at this scale).

**System**
15. **404** — mark dormant, mono copy ("This page doesn't exist yet. Fitting — neither does the company. Both are coming."), spark ignites on hover, links Home/Now.
16. **OG image template** — 1200×630: `bg-base`, signature gradient edge, mark lit, page title in display type. One template, five renders, generated at build time.
17. **Skip-link, focus-visible ring** (2px `ember`, 2px offset), **selection color** (`ember` at 25% behind text) — the details that read as craft.

---

## 4. Home — narrative wireframe

One scroll, six beats, the trailer for the whole site. Authored at 390px first. **The connective device: the ember follows you down the page** — a soft warm light region drifts downward through the beats as you scroll (scrub-tied background gradient position, compositor-only, invisible as a "feature," felt as warmth). Reduced-motion: static warm accents per section.

**Beat 1 — Arrival (100svh).**
Illustration right/upper (mobile: behind-top, dimmed 40%), mark top-left, then:

- `display-xl`: **"I build AI products."**
- `display-xl` in ember: **"Next: AI companies."**
- `body-lg` sub-line: one sentence of current focus, e.g. "AI Product Builder at [X], based in [Y] — building toward founding."
- Two CTAs: **What I'm doing now →** (primary) · **Say hi** (ghost)
- Mono scroll cue, fades on first scroll.

Load sequence ≤1.2s total: text is readable immediately (no entrance delay on the H1 — it *is* LCP), illustration light blooms in, spark ignites last. *The 30-second recruiter path is complete inside this beat: name (mark/title), identity, current focus, routes to Now and Contact.*

**Beat 2 — Orientation.** Mono kicker `01 — WHO`. Three short `h1`-weight lines that expand the hero claim (who / what I do / where I'm heading), staggered reveal. Quiet link: *the full story →* `/story`.

**Beat 3 — Resonance.** Kicker `02 — WHAT I BELIEVE`. **One** conviction block — the single most arguable belief, gradient sweep on its key phrase. Link: *all convictions →* `/story#philosophy`. (One, not three: the trailer teases, the film delivers.)

**Beat 4 — Proof.** Kicker `03 — NOW`. Current month stamp + three condensed Now entries in mono. This beat is deliberately the *plainest* on the page — proof reads as proof because it isn't dressed up. Link: *the full ledger →* `/now`.

**Beat 5 — Warmth.** Kicker `04 — FUEL`. Horizontal strip of three fuel cards: current book, last place that mattered, a recent film — one line each. Link: *what feeds the work →* `/fuel`.

**Beat 6 — Invitation.** Kicker `05 — SAY HI`. Full-width closing: `display` line — "The best time to know a founder is before the company exists." — then the contact panel (email as the hero-sized CTA). The ember light settles here: the page's warmth literally comes to rest on the invitation. Footer below.

**Page budget:** LCP = hero H1 text (<1.5s target), illustration `fetchpriority=high` AVIF/vector ≤80KB, zero animation JS in critical path (scroll effects via CSS scroll-driven animations, IntersectionObserver fallback), total JS well under the 100KB brief ceiling — Home should need almost none.

---

## 5. Content questionnaire (blocking Story/Now/Fuel writing — not blocking design build)

Answer in bullet points; rough is fine, I'll do the writing:

1. **Current role & focus** — what do you actually do today, and on what? (Hero sub-line + Now.)
2. **4–5 turning points** — real moments that changed your direction. For each: what happened, what shifted. (Story chapters.)
3. **3–5 convictions** — things you believe about AI/products/work that someone could disagree with. Half-formed is fine.
4. **This month** — 2–3 things you're building, 1–2 you're learning, 1 you're thinking about. (First Now ledger.)
5. **5–10 books** with a one-line opinion each. **3–5 places** and what each changed. **3–5 films** you'd defend.
6. **Contact** — the email to publish (aidev@revyrieglobal.com or a personal ashik.co address?) + which socials.

---

## 6. Build-phase gates (carried from brief)

Phase 1 ships Home + Now + Contact with the full token system, mark, both themes, and the dawn switch. Lighthouse mobile ≥95 perf / 100 SEO is a merge gate, not an aspiration. Reserved: `/work`, `/writing` URL space and nav slots.
