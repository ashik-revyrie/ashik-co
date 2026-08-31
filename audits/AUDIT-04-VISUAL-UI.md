# AUDIT 04 — Visual Design & Look/Feel

**Subject:** Ashik.co — Astro 5 static site, branch `motion-redesign` (working tree as-is)
**Method:** Rendered-pixel review first (pre-captured shots at 1440×900 / 834×1112 / 390×844 across all six pages), then my own headless-Chrome captures at chosen scroll offsets, both themes, mobile menu open, `prefers-reduced-motion`, and 2× DPR. Implementation corroborated against `src/styles/*` and `src/components/*`. All measurements are computed values from the running production build on `:4330`.
**Stance:** Technical sophistication earns nothing here. The only question is whether the thing looks good and looks like *someone*.

---

## SCORES

| Dimension | Score | One-line verdict |
|---|---|---|
| Typography | **6.0** / 10 | Good faces, real fluid scale, careful optical tracking — undone by monospace overreach and the absence of any baseline grid. |
| Composition | **4.0** / 10 | Five of six pages are a single left-hugging column with half the desktop canvas empty; the 3D scene collides with type instead of composing with it. |
| Color | **6.0** / 10 | Exemplary contrast discipline and a genuinely good second theme, spent on a one-hue palette that leaves four pages monochrome. |
| Components | **5.0** / 10 | One outstanding component (the mark), one genuinely generic one (the primary button), and a card that reads as two different objects on two pages. |
| Imagery | **2.0** / 10 | Zero `<img>` elements site-wide. No photograph, no product shot, no illustration, on a site whose thesis is "know the founder." |
| Motion | **5.0** / 10 | Superb engineering, largely stock vocabulary, and the one original element renders broken at the site's CTA. |
| Responsive Design | **4.0** / 10 | Tablet works. Mobile Night is the worst state on the site — the wireframe car is drawn through every line of the hero paragraph. |
| Consistency | **6.0** / 10 | Real token discipline (≈2 hardcoded colors site-wide), undercut by five dead tokens, two card hierarchies, and two rail widths for one idea. |
| Originality | **5.0** / 10 | The monogram, the Daylight concept and the drive are original. Everything framing them is the 2025 developer-portfolio default. |
| **Overall Aesthetic** | **4.8** / 10 | Deliberate, yes. Recognizable, not yet. A very well-built execution of a familiar template with one expensive, half-finished bespoke element behind it. |

**Does this look like a deliberately designed personal website with a recognizable visual identity?**
It looks *deliberately built*. That is not the same thing. Every screen shows evidence of decisions having been made — but the decisions land on the current consensus (warm-near-black, one orange, huge tight geometric sans, mono kickers numbered `01 —`, lowercase mono links with a trailing arrow, fade-up reveals, magnetic CTA, tilt cards, film grain). Remove the WebGL drive and there is nothing left that a stranger could pick out of a lineup of two hundred other developer portfolios. The drive is the identity, and the drive is not finished.

---

## FINDINGS

### VIS-01 — The 3D scene draws through the type instead of behind it
**Severity: Critical · Effort: M · Confidence: High**

**Evidence.** The road's white edge polyline and the orange spark strokes are composited over the reading column at essentially every scroll position, in both themes and at all three viewports.

- `shots/desktop-home-3.png`: a 1px white diagonal crosses all three lines of the beat-02 body copy ("Every screen that asks a question… / person using it. I build to remove those taxes… / site."). The line's luminance is higher than the copy itself (`--adc-text-secondary` `#b8ada2`).
- `a04/sc-3200.png`, `a04/dead-2450.png`: same collision, plus 8–10 orange spark strokes crossing the headline and the `all five convictions →` link.
- `shots/desktop-home-1.png`: the road edge cuts diagonally through `01 — WHO` and through "I work with **AI** as a".
- `shots/mobile-home-0.png`: **worst case.** The car's cabin wireframe and two road lines are drawn through *every one of the five lines* of the hero paragraph.

**Root cause.** `src/components/ApexScene.astro:79-88` — the reading scrim is a `100deg` linear gradient that reaches full transparency at **52%** of the frame. On desktop the copy column ends near 50%, so it *just* works. On mobile the comment at `ApexScene.astro:116-117` concedes "narrow screens have no reading column — the copy spans the full width," but the night path still uses the 52% gradient and only dims the whole scene to `opacity: 0.6` (`ApexScene.astro:111-114`). 0.6 of a bright emissive line on near-black is still brighter than body text. The Daylight path *does* get a full-frame veil (`ApexScene.astro:118-120`) and is markedly more legible — see `a04/m-day-hero.png` vs `shots/mobile-home-0.png`.

**Why it matters.** This is the first screen a visitor sees. Type crossed by a brighter line does not read as "atmosphere," it reads as a rendering bug. It also means the same paragraph is legible in one theme and not in the other, which is a defect regardless of aesthetics.

**Recommendation.** Give the copy an explicit protected zone rather than a decorative gradient: (a) apply the Daylight-style full-frame veil to Night on `< 1024px`; (b) on desktop, extend the scrim to ~68% and add a second, softer stop so the falloff is not linear; (c) better — clip the scene's own line-draw pass against the text column's bounding box in `src/scripts/apex/scene/scene.js` so the road and sparks *never* enter it. Option (c) is the one that turns a collision into a composition.

---

### VIS-02 — The car geometry is visibly broken at the site's CTA
**Severity: Critical · Effort: M · Confidence: High**

**Evidence.** At the final beat (`05 — SAY HI`), the wireframe comes apart. Verified at 1× (`a04/sc-8100.png`) and re-verified at 2× DPR across four scroll positions (`a04/inv-7700.png`, `inv-7900.png`, `inv-8300.png`, `inv-8600.png`) — it is persistent, not a single-frame artifact.

In `a04/inv-7900.png`: the front-left suspension/wheel geometry is a cluster of ~12 disconnected orange and yellow line segments radiating at random angles; the red bumper outline has detached from the body and floats below-left with a visible gap; three long yellow lines run vertically from the ground plane past the top of the frame with no falloff or taper.

Additional artifacts elsewhere: a lone unattached white vertical hairline hangs beneath the car in `shots/desktop-home-1.png`, `a04/sc-0900.png` and `shots/tablet-home-2.png`; the two rear tail-light shapes render as literal capital **Y** glyphs (`shots/desktop-home-2.png`), which is an unfortunate legibility accident on a page full of typography.

**Why it matters.** This sits directly beside `hello@ashik.co` — the single conversion moment on the site — and it is the last thing a visitor sees above the footer. A bespoke 3D asset that renders as a corrupted mesh is worse than no asset: it converts "he built this himself" into "he shipped it broken."

**Recommendation.** Fix or cull. Either repair the wheel/suspension and bumper geometry in `src/scripts/apex/scene/car.js` and clamp the light-beam line length, or restrict the camera at the invite beat to an angle where the car reads cleanly. If the geometry cannot be made reliable at every camera angle the drive uses, reduce the set of angles.

---

### VIS-03 — Half the desktop canvas is empty on five of six pages
**Severity: High · Effort: M · Confidence: High**

**Evidence.** At 1440px, measured content-box widths and x-offsets:

| Page | Element | Box | Starts at x |
|---|---|---|---|
| /story | `.page-intro-line` | 708px | 120 |
| /story | `.chapter-turn` | 553px | 120 |
| /contact | `.invite-line` (h1) | 717px | 120 |
| /contact | `.invite-nudge` | 436px | 120 |
| / | `.conviction-statement` | 717px | 120 |

Everything is flush-left at x=120 and stops around x=840. The right 600px (42% of the viewport) is empty. `shots/desktop-story-0.png`, `desktop-story-2.png`, `desktop-contact-0.png`, `desktop-404-0.png`, `desktop-now-0.png` and my `a04/day-story.png` all show it in both themes.

The only counterweight anywhere is `.chapter-pos` on /story — one 95px-wide line of 14px muted mono at the top of a 160px rail (`src/pages/story.astro:108-128`), measured at x=1225, y=96. Below it, ~5,000px of that column is empty.

`/404` is the extreme: `main` spans 828px tall, the mark starts at y≈300 and content ends at y≈567, leaving 300px of void above and 260px below (`shots/desktop-404-0.png`).

**Why it matters.** Asymmetry needs a counterweight — marginalia, a rule, a caption, a number, an image, *something* holding the right edge. Without one, this is not an asymmetric composition; it is a mobile layout that was never adapted for a wide viewport. It reads as unfinished, and it is the single loudest signal that this site was designed in one column.

**Recommendation.** Commit to a real desktop composition. Options, in order of leverage: put the chapter/beat metadata in a persistent right rail across all pages (dates, indices, reading position, section jumps); or set headlines and pull-quotes to break the column and run wider than body; or introduce a second column for asides. Pick one and apply it to /story, /now, /contact and /404 as a system.

---

### VIS-04 — There is no shared grid and no baseline grid
**Severity: High · Effort: M · Confidence: High**

**Evidence — columns.** Every page invents its own (`grep grid-template-columns src/`):

```
src/pages/index.astro:371   repeat(3, 1fr)          (home fuel strip)
src/pages/fuel.astro:59/66  repeat(2,1fr) / repeat(3,1fr)
src/components/NowGroup.astro:66   180px 1fr        (left rail)
src/pages/story.astro:111          minmax(0,1fr) 160px  (right rail)
```

Two rails for essentially the same "metadata beside content" idea, at **180px and 160px**. Nothing derives from a common column count; the only shared constraint is `--content-max: 1200px` (`src/styles/tokens.css:106`). Elements on different pages cannot align to the same verticals because there are no shared verticals.

**Evidence — baseline.** Measured computed line-heights at 1440px: `94.08 / 64 / 48.4 / 36 / 33.6 / 28.05 / 23.09 / 22.39 / 19.2`. These share no common divisor. The spacing scale (`--space-1..11`) is strict base-4, so type and space are on two incompatible systems and nothing vertically registers between adjacent columns. Visible in `shots/desktop-fuel-0.png`, where the three attributions in one card row land at y=692 / 663 / 663.

**Why it matters.** A grid is what makes a page feel *set* rather than *stacked*. This site has vertical rhythm (`--space-beat` is well-judged) but no horizontal or baseline structure, which is why the pages feel loose even where the individual type is good.

**Recommendation.** Adopt one 12-column grid at `--content-max` with a single gutter token, and rebuild all four ad-hoc layouts on it (rails become 2 columns, cards 4 columns each). Separately, round line-heights so every step lands on a 4px multiple (e.g. 96/64/48/36/32/28/24/20) — that alone will visibly tighten every page.

---

### VIS-05 — Monospace has taken over as the primary voice
**Severity: High · Effort: S · Confidence: High**

**Evidence.** Class usage across `src/pages` and `src/components`: `mono` **23**, `kicker` 6, `display` 6, `body-lg` 4, `t-h1` 3, `t-h2` 3, `display-xl` 1. Monospace is applied more than every display and heading class combined.

The consequences are visible, not theoretical:

- **`/now` is entirely monospace.** Its page intro is 14px JetBrains Mono in `--adc-text-muted` at a 487px measure (`shots/desktop-now-0.png`), while /story, /fuel and /contact set their intros in 21px General Sans at `--adc-text-secondary`. Same slot, two different faces, two hierarchy levels apart. The `now-desc` column measures 588px of 14px mono ≈ 70 monospace characters per line — a punishing measure for a caption face doing body duty.
- **Home beat `03 — NOW`** is the only beat on the homepage with no display headline; it drops straight from a mono kicker to mono rows (`shots/desktop-home-5.png`), so the beat reads as terminal output wedged between two typographic set-pieces.
- `/contact`'s supporting line ("Building something? Hiring someone?…") is 14px mono at `--adc-text-muted` directly beneath a 64px display email — a 4.6× size jump with a face change (`shots/desktop-contact-0.png`).

**Why it matters.** JetBrains Mono was chosen as the "logbook voice" — a seasoning. At 23 usages it is the base. Monospace is a low-density, high-effort reading face; using it for running content flattens hierarchy and makes the site read as a developer artifact rather than a designed object.

**Recommendation.** Cap monospace to labels, indices, timestamps and metadata — never to a sentence longer than ~10 words. Convert `/now`'s intro and `now-desc` to `body-lg` / `body` in General Sans; keep mono for the `fintrack` / `BUILDING` labels only. Give home beat 03 a display headline so all five beats share one architecture.

---

### VIS-06 — Zero imagery anywhere on the site
**Severity: High · Effort: L · Confidence: High**

**Evidence.** `grep -o '<img' dist/**/*.html` → **0 matches**. `public/` contains only fonts, favicons, a sitemap and five OG cards. The complete pictorial inventory of the shipped site is: the ADC monogram (`src/components/Mark.astro`), three icon glyphs (`src/components/Icon.astro` — two arrows and a triangle), and the WebGL scene.

**Why it matters.** The site's own closing headline is "The best time to know a founder is before the company exists." There is no photograph of the founder, no screenshot of FinTrack, no artifact of any kind from the work being described. `/fuel` lists five books, three places and three films entirely as text — a page explicitly about *taste* with no visual evidence of any of it. This is the single largest missed opportunity on the site and the main reason the pages feel thin at desktop width (see VIS-03: the empty right half is where imagery belongs).

**Recommendation.** Add, in priority order: one portrait (the /contact and /story pages both have the room for it); 2–3 real FinTrack screenshots on /story ch. 04; and a visual treatment for /fuel cards — book covers, place photos, film stills, or, if licensing is a problem, a consistent generative treatment per variant. Anything is better than nothing here.

---

### VIS-07 — Homepage pacing: 9,019px of scroll for ~350 words, with four content-free gaps
**Severity: High · Effort: S · Confidence: High**

**Evidence.** Measured geometry: the homepage is 9,019px tall at a 900px viewport — **10 full screens**. All five `Section`s use `pin` (`src/pages/index.astro:59, 80, 92, 111, 133`) at the default `dwell="175vh"` = 1,575px each (`src/components/Section.astro:34, 77-81`).

Measured `.beat-pin-inner` opacity vs scrollY:

```
scrollY   beat1 beat2 beat3 beat4 beat5
 2000     0.69  1.00  ...
 2400     0.00  1.00        ← beat 1 fully faded; beat 2 starts at 2745
 3600     0.00  0.64  1.00
 4000     0.00  0.00  1.00  ← 4000–4320 is empty
 5200     0.00  0.00  0.59  1.00
 6800     0.00  0.00  0.00  0.54  1.00
```

`beat-release` (`src/components/Section.astro:98-113`) drives each beat to `opacity: 0` over `exit 0% → exit 55%`. The result: roughly **345px of scroll between every pair of beats shows nothing but the background scene** — four times per homepage, ~1,400px total.

**Why it matters.** 175vh of dwell per beat means ~75vh of every beat is scroll with no state change. Combined with the fade-out, the homepage costs a visitor ten screen-heights of scrolling to receive six screens of content, and roughly one in seven of those screens is blank. That is not pacing; that is friction dressed as cinema. It also means content sits at 50–70% opacity at many natural resting positions — `shots/desktop-home-4.png` shows the beat-02 headline and body at roughly half strength, and `a04/sc-8100.png` shows the invite headline dimmed.

**Recommendation.** Reduce `dwell` to ~120vh and shift `animation-range` to `exit 25% exit 70%` so a beat holds full strength until it is genuinely leaving. That removes ~2,700px of scroll and eliminates the blank gaps without touching the concept.

---

### VIS-08 — The theme toggle outranks the navigation
**Severity: Medium · Effort: S · Confidence: High**

**Evidence.** Desktop: nav links are 14px General Sans, weight 400, `--adc-text-secondary`, unornamented. The theme toggle is 14px mono inside a filled `--adc-bg-surface-3` pill with `--radius-full`, a colored `--adc-ember` glyph, and a 173px footprint at x=1147 (`src/components/ThemeToggle.astro:27-39`). In every desktop screenshot the pill is the brightest, heaviest object in the header and the nav is a whisper in the middle.

Mobile is worse: `a04/m-day-hero.png` and `shots/mobile-home-0.png` show the pill occupying the **centre** of a 390px header at ~165px wide, with the actual navigation reduced to the word "menu" in plain grey at the right edge. A preference control is roughly 2× the visual weight of the site's only wayfinding affordance.

The current-page indicator is also weak: a ~6px orange right-triangle beside the active label (`a04/zz-header.png`, `Icon.astro:32` — `M16.5 4.5v15h-9.2Z`). At rendered size it reads as a play button or a cursor, not a spark.

**Why it matters.** Visual weight is a statement about importance. As shipped, the site says the most important thing in the header is the light switch.

**Recommendation.** Strip the toggle to an unfilled label pair (or a single word) at `--adc-text-muted`, matching the nav's weight; on mobile move it after "menu" or into the menu overlay. Raise nav links to `--text-body` and give the current state something with more presence than a 6px triangle — a full-width underline in ember, or ember on the label itself.

---

### VIS-09 — The primary/ghost button pair is the most generic object on the site
**Severity: Medium · Effort: S · Confidence: High**

**Evidence.** `a04/zz-cta.png` at 3×: a 52px-tall, 12px-radius slab filled solid `#ff6b2b` with a bold label and a trailing right arrow. This is the default CTA of essentially every SaaS landing page and component library shipped since 2021.

Its pair-mate is worse in a different way: `.btn-ghost` uses a `1px solid var(--adc-border-strong)` = `rgba(245,240,234,0.18)` border (`src/components/ButtonLink.astro:96-100`) — barely visible against `--adc-bg-base` in the crop. The two buttons read as a saturated slab beside floating text, at content widths of 229px and 97px. They do not look like a designed pair; they look like a filled button and its absence.

**Why it matters.** These are the two most-clicked objects on the homepage and they carry zero identity. Everything else in the system is trying to be specific; the CTAs are stock.

**Recommendation.** Design them as a pair. Cut the primary's radius toward `--radius-sm` (6px) to match the site's hard-edged, technical register; drop the arrow (the label already says "now"); and either raise the ghost to `--adc-border-strong` at full opacity with the same radius, or replace it with a `link-quiet`-style text link so the hierarchy is deliberate rather than accidental.

---

### VIS-10 — One card component, two hierarchies, and broken internal rhythm
**Severity: Medium · Effort: S · Confidence: High**

**Evidence.** `FuelCard` renders two entirely different layouts via `emphasizeTake` (`src/components/FuelCard.astro:40-56`):

- `/fuel` — take-first: 30px `t-h2` opinion on top, 17px title beneath (`shots/desktop-fuel-0.png`). This is the better design; the opinion is the content.
- Home beat 04 — title-first: 30px book title on top, opinion demoted to 17px `--adc-text-secondary` body (`a04/sc-6200.png`). The interesting line is buried.

The same object reads as two objects across two pages of one site.

Internal rhythm also breaks. `margin-top: auto` on `.fuel-take` / `.fuel-title-support` (`FuelCard.astro:122, 131`) pins the bottom block to the card floor, so the gap above it varies with the title's line count. In `a04/sc-6200.png` card 2 ("Kerala / home / Home. Still where I go to reset.") has a ~50px void between meta and take while cards 1 and 3 have ~10px. In `shots/desktop-fuel-0.png` the three attributions in one row land at y=692 / 663 / 663.

Attribution typography wraps badly: the mono author trails a sans title on the same line, producing "The Almanack of Naval Ravikant — *eric / jorgenson*" and "The Psychology of Money — *morgan / housel*" in 2 of 5 cards at desktop, and again on mobile (`shots/mobile-fuel-1.png`).

**Why it matters.** A component that changes its own hierarchy per page is not a component; it is two designs sharing a filename. And the ragged internal gaps make a card row that should read as a rhythmic set read as three unrelated boxes.

**Recommendation.** Pick one hierarchy — take-first, it's clearly better — and use it everywhere. Set the attribution as its own block on a new line rather than inline, so the sans/mono seam never breaks across lines. Replace `margin-top: auto` with a fixed `--space-6` gap and let cards size to content, or clamp titles to two lines.

---

### VIS-11 — Four of six pages are effectively monochrome
**Severity: Medium · Effort: M · Confidence: High**

**Evidence.** The palette is one hue: `--adc-ember: #ff6b2b` (`tokens.css:25`), plus `--adc-heat` and `--adc-gold-faint` which exist almost exclusively inside the gradient definitions. Deployment across the site:

- `/fuel` — **zero** accent on the entire page, both themes (`shots/desktop-fuel-0.png`, `desktop-fuel-1.png`, `a04/day-fuel.png`).
- `/now` — **zero** accent (`shots/desktop-now-0.png`).
- `/404` — one 12px orange arrow (`shots/desktop-404-0.png`).
- `/story` — accent only on some convictions, and only after the scroll-scrubbed sweep has run past them. `shots/desktop-story-5.png` shows conviction 04 lit and conviction 05 with no accent at all in the same viewport.

The "signature gradient" (`tokens.css:43-58`) is only ever used as a clip-path wipe on a handful of emphasized phrases, so at most rest positions it is invisible or partially applied.

**Why it matters.** `#ff6b2b` is the default accent of the current AI-startup / dev-tools aesthetic — it is not a distinguishing choice. Having only that one hue, and then spending it on one page, means two-thirds of the site has no color identity at all. There is no secondary hue, no cool counterpoint, and no tonal range *within* the accent to express hierarchy.

**Recommendation.** Either commit to the monochrome and make it feel intentional (a strong paper/ink contrast, heavier rules, more surface separation — the Daylight `/fuel` page at `a04/day-fuel.png` is close to this and is the cleanest page on the site), or introduce a genuine second accent and give `/fuel` and `/now` a color identity of their own. Half-committed color is the current state and it is the weakest option.

---

### VIS-12 — Mobile hero typography rags badly
**Severity: Medium · Effort: S · Confidence: High**

**Evidence.** At 390px the `display-xl` h1 renders at 44px in a 331px column and breaks as:

```
I build
AI products.
Next: AI
companies.
```

Line 1 is 7 characters, line 3 is 8 (`shots/mobile-home-0.png`, `a04/m-day-hero.png`). `text-wrap: balance` (`base.css:104`) is fighting a hard `<span>`-per-line structure (`index.astro:31-39`) in a column too narrow for the size.

Section headings suffer the same way: `.t-h1` at 28px in 301px gives ~21 characters per line, producing "I turn business / problems into software / people actually use." where line 2 is 40% longer than line 1 (`shots/mobile-home-2.png`).

Card headlines orphan: "Original thinking beats / incremental improvement. / Uncomfortable / and correct." — two words alone on line 3, two on line 4 (`shots/mobile-fuel-1.png`). Same cause, `text-wrap: balance` on `.t-h2`.

**Why it matters.** The headline is the loudest thing on the smallest screen. A four-line hero with two 7-character lines looks like a wrapping accident, not a typographic choice.

**Recommendation.** Drop `--text-display-xl`'s mobile floor from 2.75rem to ~2.25rem so the line count falls to three; switch `.display-xl` and `.t-h2` from `text-wrap: balance` to `pretty` below 640px (balance optimizes for equal lines, which is the wrong objective in a narrow column); and remove the hard per-line spans on mobile so the browser can break where it should.

---

### VIS-13 — The convictions' 18ch cap produces poor rags at display size
**Severity: Medium · Effort: S · Confidence: High**

**Evidence.** `.conviction-statement { max-width: 18ch }` (`src/components/Conviction.astro:44`) applied to `.display` at 64px. `shots/desktop-story-5.png`, conviction 05:

```
Complexity
is conserved.
Someone always pays
for it.
```

Four lines of wildly unequal measure with a two-word orphan closer, in the largest type on the page, with 600px of empty canvas immediately to the right that could have absorbed a wider setting.

**Why it matters.** These blocks are the "mid-page summit" of `/story` — the most typographically exposed moment on the site. A bad rag at 64px is the most visible kind of bad rag there is.

**Recommendation.** Raise the cap to ~24ch, or drop it entirely and let `--content-max` govern; then set line breaks by hand for the five conviction statements, since there are only five and they are the site's most important sentences.

---

### VIS-14 — The scroll-scrubbed gradient sweep is a hard-edged wipe that rests mid-word
**Severity: Medium · Effort: S · Confidence: Medium**

**Evidence.** The sweep is `clip-path: inset(-0.2em calc((1 - var(--sweep-p,0)) * 100%) -0.2em 0)` (`base.css:276`) driven monotonically by scroll position (`main.ts:150-163`). That is a rectangular, hard vertical edge sliding across letterforms with no soft leading edge and no snapping to word boundaries.

`shots/desktop-home-3.png` captures the natural consequence at a plausible resting scroll position: **"reduce thin"** is orange and **"king,"** is white — the accent cuts the word "thinking" in half. I confirmed the mechanism by measuring `--sweep-p` = `1.000` at scrollY 3560 and `a04/sc-3200.png` shows the completed state, so this is a genuine transient rather than a bug — but a transient that persists for as long as the visitor stops there.

**Why it matters.** It is billed as the signature moment. A signature that most often reads as a half-painted word undersells it.

**Recommendation.** Give the clip a soft leading edge (a `mask-image` gradient of ~1.5em instead of a hard `inset`), and quantize `--sweep-p` to word boundaries so the wipe advances word by word rather than pixel by pixel. Both are small changes and both make the effect look intentional at every rest position.

---

### VIS-15 — The sparks read as debris, not as motion
**Severity: Medium · Effort: M · Confidence: High**

**Evidence.** `a04/dead-5750.png` is the clearest frame: ~40 straight line segments of uniform alpha, no taper, no length falloff, no curvature, radiating from a point at roughly (620, 400) — while the car is at (900, 470) and travelling away from it. The emission point has no relationship to the vehicle.

In Daylight the same particles render as **dark grey hairlines on cream** (`a04/day-home-1.png`, `day-home-3.png`), where they read as scratches or dust on a scanned photograph rather than as sparks. They also cross the copy (VIS-01).

**Why it matters.** Sparks are the scene's only "energy" element and they carry the brand's whole fire/ember metaphor. As drawn — hard-edged, uniform, detached from their source — they look like a debug visualization of a particle buffer.

**Recommendation.** Anchor emission to the car's rear contact patch; taper alpha and width along each segment's length; vary lifetime so segments fade rather than pop; and in Daylight either recolor to warm ember (they will still read on cream) or suppress them entirely — grey scratches are worse than nothing.

---

### VIS-16 — Daylight is a real second design and is under-exposed
**Severity: Low (opportunity) · Effort: S · Confidence: High**

**Evidence.** `[data-theme='daylight']` (`tokens.css:147-203`) is not an inversion — it re-derives the accent toward pigment (`#e05616` / `#b8430e`), rebuilds the gradient without the gold head, re-grades the scene's light intensities (`--adc-art-key` 0.5 → 0.34), and swaps the elevation model from warm under-glow to soft ink shadows. The scene re-lights rather than hiding: `a04/day-home-0.png` and `day-home-1.png` show the same road as a hazy desert morning. `a04/day-fuel.png` — white cards on cream — is the cleanest single screen on the entire site.

Every foreground/background pair I computed passes: Night `text-muted` on `bg-base` = 5.26:1, Daylight `ember-text` on `bg-base` = 5.07:1, Daylight `ember` on `bg-base` = 3.54:1 (large-text duty only, which is how it is used). The two documented deviations from the spec (`tokens.css:18-22`, `156-159`) are corrections *toward* accessibility, with the measured reason written down.

**Why it matters.** This is the most genuinely original idea in the visual system after the monogram, and the site treats it as a preference toggle. The only invitation to it is a 14px muted mono link ("try daylight") at the very bottom of the homepage (`shots/desktop-contact-0.png` region, `a04/inv-7900.png`).

**Recommendation.** Promote it. Make Daylight the visible half of a first-run moment rather than a footer afterthought — and fix VIS-15's grey scratches so the day theme is not carrying a defect the night theme hides.

**Caveat on the pre-captured pair:** `shots/theme-light-home-0.png` and `theme-dark-home-0.png` are byte-for-byte equivalent visually because the harness set `data-theme="light"` while the implementation keys on `data-theme="daylight"`. That is a capture artifact, not a site bug. All Daylight evidence above is from my own captures.

---

### VIS-17 — Token discipline is real but the system over-declares
**Severity: Low · Effort: S · Confidence: High**

**Evidence.** Genuinely strong: only two files outside the 3D scene contain raw color, and `grep '#[0-9a-fA-F]\{6\}' src/components src/pages src/layouts` returns just the two `theme-color` meta values in `Base.astro:69, 85`. Breakpoints are `640px` and `1024px` everywhere. The motion vocabulary is a closed set — three easing curves (`ignite` / `settle` / `spring`) and four durations, confirmed by enumerating every non-zero `transitionDuration` on the live homepage: `0.12s`, `0.2s`, `0.3s`, `0.9s`, one stray `0.3s ease` from the inline cursor-light style.

But five declared tokens have **zero consumers**: `--space-10`, `--space-11`, `--radius-lg`, `--dur-dawn`, `--adc-ember-bright`. And `ApexScene.astro:50-51, 60-61` re-expresses `--adc-heat` and `--adc-ember` as raw `rgba()` literals, so a palette change will not propagate to the scene's sky.

**Why it matters.** Minor on its own, but it is the tell that the token file was written top-down from `DESIGN-SYSTEM.md` rather than derived from what the design actually needed. A 12-step space scale where steps 10 and 11 are never used is a scale with 10 steps and two aspirations.

**Recommendation.** Delete the dead tokens. Convert the scene's atmospheric gradients to `color-mix()` over the real tokens so the sky follows the palette.

---

### VIS-18 — The mobile menu is the best screen on the site and stops halfway down it
**Severity: Low · Effort: S · Confidence: High**

**Evidence.** `a04/m-menu.png`: five lowercase display-size links with mono indices (`01 —` … `05 —`), the current page in ember, generous 120px rhythm, `close` in mono at the top right. Confident, distinctive, well-set — and it occupies only the top 47% of an 844px screen, leaving 450px of pure void beneath.

**Why it matters.** This screen proves the design language *can* fill a frame. It is the one place the type is allowed to be large, the rhythm is right, and the accent is used decisively. It then abandons the bottom half — the same instinct that produces VIS-03 on desktop.

**Recommendation.** Fill it: mirror the email, the "last updated" stamp, and the theme control into the lower half. It costs almost nothing and completes the site's strongest composition.

---

## ANTI-TEMPLATE TEST

Patterns present on Ashik.co that are now default signatures of AI-generated sites, SaaS landing pages, and generic developer portfolios:

| # | Pattern | Where | Verdict |
|---|---|---|---|
| 1 | Warm near-black + **single orange accent** | `tokens.css:10, 25` | The 2024–25 AI-startup default palette. `#ff6b2b` is not a distinguishing choice. |
| 2 | **Huge tight-tracked geometric sans** headline, second line in the accent | `index.astro:29-40` | The single most-copied hero construction on the web right now. |
| 3 | **Monospace kickers numbered `01 —`, `02 —`** | `Section.astro:49`, every page | Ubiquitous. Signals "technical" without doing any work. |
| 4 | **Lowercase mono links with a trailing `→`** ("the full story →", "all five convictions →") | `base.css:206-237` | Awwwards-portfolio boilerplate since ~2020. |
| 5 | **Fade-up reveal**, ~10px rise, 50ms stagger | `base.css:243-259`, `main.ts:106-120` | The most generic scroll effect in existence (AOS / Framer Motion default). |
| 6 | **Magnetic button** | `main.ts:318-366` | The single most-copied "premium" micro-interaction of the last six years. |
| 7 | **Cursor-following radial light** | `main.ts:216-311` | Stock. Present on hundreds of agency and dev-tool sites. |
| 8 | **Card tilt toward cursor + sheen** | `main.ts:371-425`, `FuelCard.astro:82-94` | `vanilla-tilt.js` in bespoke clothing. Thousands of implementations. |
| 9 | **Film grain overlay at 2.5%** | `base.css:285-293` | Now a cliché of the "crafted" dark portfolio. |
| 10 | **Gradient-text sweep on an emphasized phrase** | `base.css:264-282` | Common; the mid-word rest state (VIS-14) makes it read worse than the average implementation. |
| 11 | **Pinned full-viewport scroll beats** | `Section.astro:77-113` | Standard GSAP-ScrollTrigger storytelling pattern, here at 175vh dwell (VIS-07). |
| 12 | **Theme toggle as a pill in the header corner** | `ThemeToggle.astro` | Universal; here it outweighs the nav (VIS-08). |

**What is *not* interchangeable:**

1. **The ADC monogram** (`Mark.astro`) — a genuinely original ligature where the A's right stem doubles as the D's spine and the D's bowl flows into the C on a shared cusp, with the A's open counter reserved as an ember-fillable negative-space "spark." Confident, memorable, correctly built as a single evenodd path. This is the best design asset on the site by a wide margin. (`a04/zz-header.png`)
2. **Daylight as a re-lit sibling rather than an inverted theme** — the desert-morning re-grade of the same 3D scene is an idea I have not seen elsewhere. (VIS-16)
3. **The hand-rolled WebGL drive** whose road geometry is generated from the page's own beat positions — original in ambition, and currently the only thing preventing the site from being interchangeable. It is also the element carrying the two Critical findings.

**Net:** eleven of the twelve template markers are present and the three original elements are one logo, one theme concept, and one unfinished 3D scene. The originality is real but load-bearing on a single asset — if the drive is removed or fails to load, the fallback (`ApexScene.astro:46-53`, a static radial-gradient) leaves a site that is visually indistinguishable from the field.

---

## 10 HIGHEST-LEVERAGE VISUAL CHANGES

Ordered by visual return per unit of effort.

1. **Stop the scene from drawing through the type.** Extend the Night scrim to ~68% on desktop and give mobile the full-frame veil Daylight already has; better, clip the road and spark passes against the copy column. Fixes the worst legibility defect on the site, at every viewport, in both themes. *(VIS-01 — Critical, M)*

2. **Fix or cull the broken car geometry at the invite beat.** Repair the front suspension and bumper in `scene/car.js`, clamp the runaway light-beam lines, remove the stray hairline under the car — or restrict the camera to angles where the mesh reads cleanly. A corrupted mesh beside the only CTA is not survivable. *(VIS-02 — Critical, M)*

3. **Give desktop a right half.** Commit to a persistent metadata rail (chapter position, dates, indices, section jumps) across /story, /now, /contact and /404 at one consistent width. Turns five unfinished-looking pages into five composed ones. *(VIS-03 — High, M)*

4. **Demote monospace to labels only.** Convert `/now`'s intro and row descriptions and `/contact`'s nudge line to General Sans; give home beat 03 a display headline like the other four beats. Recovers a hierarchy that currently reads as terminal output. *(VIS-05 — High, S)*

5. **Re-time the beats.** `dwell: 120vh` and `animation-range: exit 25% exit 70%`. Removes ~2,700px of scroll and all four blank inter-beat gaps, and stops content resting at half opacity. One-line change, large perceived-quality gain. *(VIS-07 — High, S)*

6. **Put one photograph on the site.** A portrait on /contact or /story ch. 05. It is the highest-impact single addition available and it fills the exact space VIS-03 identifies as empty. FinTrack screenshots second. *(VIS-06 — High, L for the full program, S for the first image)*

7. **Adopt one grid and round the line-heights to a 4px baseline.** Rebuild the four ad-hoc column layouts on a single 12-column system; snap the type ladder to 96/64/48/36/32/28/24/20. Nothing on the site currently registers vertically across columns; this is what makes pages feel set rather than stacked. *(VIS-04 — High, M)*

8. **Redesign the CTA pair and the header hierarchy together.** Tighten the primary's radius, drop the arrow, raise the ghost's border to full-opacity `border-strong`; simultaneously strip the theme toggle to an unfilled label and raise nav links to `--text-body` with a real current-state marker. Removes the two most generic objects and one hierarchy inversion in one pass. *(VIS-09 + VIS-08 — Medium, S)*

9. **Unify FuelCard on the take-first hierarchy**, move the attribution to its own line so the sans/mono seam never wraps, and replace `margin-top: auto` with a fixed gap. One component, one hierarchy, one rhythm. *(VIS-10 — Medium, S)*

10. **Fix the two motion details that make bespoke work look accidental:** give the gradient sweep a soft masked edge and snap it to word boundaries; anchor the sparks to the car's rear contact patch with tapered alpha and length, and recolor or suppress them in Daylight. Both are small; both convert "glitch" into "craft." *(VIS-14 + VIS-15 — Medium, S/M)*

---

*Audit 04 — Visual Design & Look/Feel. Evidence: 68 pre-captured screenshots plus 34 of my own headless-Chrome captures at chosen scroll offsets, both themes, three viewports, 2× DPR and `prefers-reduced-motion`; computed typography and opacity measurements from the live build on `:4330`; contrast ratios computed from `src/styles/tokens.css`. No repository files were modified other than this report.*
