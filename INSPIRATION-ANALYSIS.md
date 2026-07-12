# ASHIK.CO — Inspiration Analysis
*Version 1.0 · Reverse-engineering of the 10 reference sites · Companion to CREATIVE-BRIEF.md and DESIGN-SPEC.md*

**Method:** each site was visited live (desktop viewport); typography and color values were extracted from the rendered DOM where possible, composition read from captures, structure and copy from the page content. Two sites (Noomo Showcase, Bruno Simon) run entirely on GPU-heavy WebGL that would not paint in the analysis environment — their in-experience behavior is reconstructed from their loading/UI shell plus their extensively documented public behavior. Nothing here is a recommendation to copy; §11–§14 extract principles only.

---

## 1. o-scs.com — SCS (global security firm)

**The read:** a corporate service site art-directed like a film title sequence. Its whole trick is *withholding*: black screen, then one eclipse of warm light, then terse claims backed by numbers.

- **Typography:** Bw Gradual 800 for display (~96px, tracking −1%, line-height 0.90, all-caps), Aeonik for body — set remarkably small (~12px), JetBrains Mono for data (coordinates, stats). Extreme display-to-body ratio (8:1) creates the "poster + fine print" rhythm.
- **Layout / composition:** centered, symmetrical, cinematic. Full-bleed chapters; content arrives one statement at a time.
- **Color:** true near-black; white + 50% gray for the two-line headline (hierarchy inside the headline itself); one warm orange→teal gradient rim on the eclipse ring. Later chapters flip to light gray `#EEE` — a hard dark→light act break mid-scroll.
- **White space:** vast. One idea per viewport, always.
- **Motion / scroll:** pinned WebGL scenes scrubbed by scroll; long scroll-jacked chapters. (Notably: on a weak renderer the site is a black/blank screen — total dependence on the canvas.)
- **Cursor:** default cursor; restraint even here.
- **Loading:** dark hold before first paint — the "brand moment" costs seconds of LCP.
- **Hover:** minimal; links brighten.
- **Navigation:** hidden until needed; the page is the narrative.
- **Storytelling:** claims → numbers ("106 cities", "+3000 ground operations") → capabilities → global coordinates list. Proof-by-specificity.
- **Micro-interactions:** stat counters, logo marquee of clients.
- **Sound:** none.
- **Emotional impact:** quiet menace / total assurance. "QUIETLY AHEAD" is the whole voice in two words.
- **Signature takeaway:** *hierarchy inside the headline* (white line / gray line) and *data as texture* (mono coordinates). The eclipse-ring-of-light-on-black motif is **theirs** — and dangerously close to an "ember" cliché for Ashik.co to stay away from.

## 2. lobod.rocks — Dmytro Lobodiuk (AI coach/advisor)

**The read:** the closest reference to Ashik's territory — a personal brand for an AI advisor on a warm dark canvas. Its authority strategy: *editorial serif + proof ledger*.

- **Typography:** Playfair Display 800 display with the key verb in *italic gold* ("AI that *earns* its place."), Inter body. Serif = old-money authority; the italic accent word is the memorable device.
- **Layout:** left-aligned editorial column, quote-style left border rails, roman-numeral chapters (`I`, `II`) with `✶ 01` markers.
- **Color:** warm near-black, off-white `#F2EEE6` text, tan/gold accent, gold-filled CTA. Warm radial glow center-right — a candle in the room.
- **White space:** generous; long line-height; reading rhythm of a magazine profile.
- **Motion / scroll:** smooth-scroll library, section reveals; nothing structural.
- **Cursor:** default.
- **Loading:** none noticed — content-first.
- **Navigation:** letterspaced small-caps top nav + duplicated in-page anchors.
- **Storytelling:** the strongest of all ten. "Advice is easy to give. Mine comes from building these, with my own name and my own money on the line." → ventures with live links, stats (350+ brands, 12 countries, 10yrs), client roll. Every claim is dated, named, checkable.
- **Micro-interactions:** hover underlines, arrow-affixed external links (`↗`).
- **Sound:** none.
- **Emotional impact:** candlelit consigliere. Intimate, expensive, personal.
- **Signature takeaway:** *proof ledger as brand* — validates the Now-page strategy completely. But its palette (warm black + gold) and register (serif, hushed) sit one step from Ashik's ember palette: **Ashik must differentiate through type (grotesk, not serif), energy (ignition, not candlelight), and dual themes.**

## 3. navbardigital.com — Navbar Digital (NZ agency)

**The read:** the 2025 agency template executed competently: black + acid lime + huge rounded grotesk + pills.

- **Typography:** Bricolage Grotesque 800 at ~140px (tracking −3%, lh 0.92); Hanken Grotesk body; JetBrains Mono for the badge/labels.
- **Layout:** classic hero stack — badge, three-line headline with colored last phrase, sub, CTA.
- **Color:** `#0A0B0A` black, off-white, acid lime on the key phrase and CTA pill.
- **White space:** fine, but every element is loud; nothing recedes.
- **Motion / scroll:** standard reveal-on-scroll; preloader counter 0→100 with pixel-blob logo.
- **Cursor:** default + hover states.
- **Loading:** the counter ritual — pure delay, no information.
- **Navigation:** pill container nav + "Book a call ↗" pill.
- **Storytelling:** "Empowering your digital future" — category boilerplate; the design carries no argument.
- **Micro-interactions:** dot-pulse in badge, marquee logos, cookie banner, Awwwards ribbon.
- **Sound:** none.
- **Emotional impact:** energetic, then instantly familiar. You've seen this site before you've seen it.
- **Signature takeaway:** the **anti-reference**. It defines the trend-set to avoid: acid accent on black, pill everything, preloader counter, badge culture. Individually fine; together they read as template, not identity.

## 4. mauriciojuba.com — Mauricio Juba (staff design engineer)

**The read:** personality expressed entirely through a machine metaphor — the portfolio as HUD/terminal.

- **Typography:** effectively all-mono (canvas-rendered); name set light-grotesk + heavy rounded slab with a period ("JUBA**.**") in ice blue.
- **Layout:** full-viewport HUD: numbered nav (`01/WORK … 05/CONTACT`), status footer with `SCRL 0.00`, `CRSR 0.0`, live clock, theme hex readout (`#C3FFFC`), section indicator (`00 — INTRO`).
- **Color:** `#0E0E0E` black, ice-blue `#C3FFFC` single accent, grayscale dithered-pixel portrait as the hero image.
- **White space:** dense by design — instrument-panel, not gallery.
- **Motion / scroll:** scroll position literally displayed as data; section counters tick.
- **Cursor:** cursor coordinates displayed — the site watches itself.
- **Loading:** fast; the shell is the experience.
- **Navigation:** numbered, mono, always visible.
- **Storytelling:** identity-as-spec-sheet: "10+ YEARS SHIPPING SYSTEMS · BASED IN SÃO PAULO · OPEN TO GLOBAL RELOCATION" as status chips.
- **Micro-interactions:** everything ticks, reads out, quantifies.
- **Sound:** none observed.
- **Emotional impact:** precision. You trust this person ships. But it's *cold on purpose* — the exact temperature Ashik's brief rejects.
- **Signature takeaway:** *the status bar as honesty device* (live, quantified, self-aware) — brilliant, but the HUD/terminal aesthetic is Juba's identity and is also the rising "engineer portfolio" trope. If Ashik uses a system voice, it must be **warm telemetry** (a builder's logbook), not a cockpit.

## 5. showcase.noomoagency.com — Noomo (agency showcase)

**The read:** the maximalist pole: sound-led, GPU-led, chaptered 3D showreel.

- **Typography:** pixel-glyph wordmark paired with a handwritten script ("noomo *Showcase*") — machine + human in one lockup; mono nav.
- **Layout:** scenes, not pages.
- **Color:** black shell, electric blue accents, off-white pixel type.
- **Motion / scroll:** fully immersive WebGL scenes; scroll = camera.
- **Cursor:** custom in-scene interactions.
- **Loading:** percentage preloader with the giant pixel wordmark rising — the wait is staged as anticipation.
- **Navigation:** minimal (Agency / Labs / Storytelling) + persistent sound toggle and "Send email".
- **Storytelling:** show-don't-tell portfolio; chapters of spectacle.
- **Sound:** first-class — a dedicated header toggle; the experience assumes audio.
- **Emotional impact:** wow, then fatigue. Spectacular and expensive; nothing to *hold onto* afterward except "3D agency".
- **Signature takeaway:** *pairing a mechanical face with a human script* is a genuinely good identity idea (two voices, one brand). The delivery model — GPU scenes behind a preloader — is everything the performance budget forbids, and it demonstrably fails on weak GPUs: the site is a black screen. That failure mode is the strongest argument in this whole analysis for the brief's no-WebGL stance.

## 6. wodniack.dev — Antoine Wodniack (creative developer)

**The read:** a veteran's victory lap disguised as a toy — retro-game energy, flat bold red, dot-matrix type.

- **Typography:** binary 1/0 grids that *spell words* (CREATIVE DEVELOPER rendered as a matrix of digits) — type built from data; playful display elsewhere.
- **Layout:** game-screen framing; awards wall; history told as a run-on list ("started with Dreamweaver, played with Flash… founded Waaark… keep on learning").
- **Color:** saturated flat red take-over screens; high-contrast panels.
- **Motion / scroll:** 3D retro-motocross game sequence (Awwwards SOTD); heavy but thematically total.
- **Cursor:** playful custom states.
- **Loading:** red full-screen hold.
- **Navigation:** simple (About/Work/Contact) + **"Change contrast" control in the header** — an accessibility affordance treated as a first-class feature.
- **Storytelling:** career as game levels; awards as trophies (SOTD ×16, WOTD ×18…).
- **Sound:** game SFX, opt-in by interaction.
- **Emotional impact:** grin. Joy with receipts.
- **Signature takeaway:** *coherence through one metaphor pushed all the way* — and the a11y toggle proves playfulness and access aren't enemies. The pixel/retro skin itself is now a saturated trend (see also Juba, Noomo, Somya).

## 7. somyajain.com/let-pixels-breathe — Somya Jain (designer)

**The read:** the smallest site in the set and the most memorable per kilobyte: a single design opinion made playable.

- **Typography:** pixel display font for the headline, rounded geometric sans for instructions — the headline is the game board.
- **Layout:** one centered statement: "Can good design get a little space?"
- **Color:** pale ice-blue paper, near-black type, tiny pixel-art avatar in warm browns.
- **Motion:** the pixel designer walks across the headline, crowding it; you click her when the layout finally "breathes".
- **Cursor:** the click *is* the argument.
- **Loading:** instant.
- **Navigation:** none — it's a thesis, not a site.
- **Storytelling:** interaction-as-rhetoric: the visitor physically experiences crowding → relief → point made.
- **Sound:** none.
- **Emotional impact:** delight + respect. You remember the *idea*, not the effects.
- **Signature takeaway:** the purest validation of the brief's §0.7: **one perfect idea beats ten good animations**. A site can argue a conviction through its behavior — directly applicable to Ashik's Philosophy section.

## 8. logartis.info — Gergely Gizella (illustrator/developer)

**The read:** atmosphere-first personal site; the mood *is* the brand.

- **Typography:** quirky geometric humanist sans with high-contrast weights; centered lockup.
- **Layout:** full-bleed atmospheric backdrop (grayscale misty pines), centered identity, entry gate.
- **Color:** near-monochrome; fog gradients do the work of color.
- **Motion / scroll:** experience behind an explicit gate.
- **Cursor:** default at the gate.
- **Loading:** the gate replaces a preloader — you choose when to enter.
- **Navigation:** conventional top nav *coexists* with the experience — utility route always available.
- **Storytelling:** mood before words; illustration-led.
- **Sound:** **"Explore" vs "Explore without sound"** — consent designed in, honestly labeled.
- **Emotional impact:** hush, mystery. Lingers like weather.
- **Signature takeaway:** *the honest gate* — offering the experience and the quiet path as equals. Also proof that a two-lane architecture (experience lane + utility lane) is a designable pattern, which is exactly Ashik's "30-second recruiter path" requirement.

## 9. animejs.com — Anime.js (animation library)

**The read:** the product demonstrating itself: the homepage is a precision instrument built from the library's own primitives.

- **Typography:** DIN + mono; UI-sized, quiet — type defers to the instrument.
- **Layout:** one giant circular dial (layered arcs, tick rings, easing traces) center-stage; `npm i animejs` chip bottom-left — the CTA is a command.
- **Color:** warm charcoal `#252423` (notably *not* pure black), multi-hue arcs (green/red/amber/blue) — color = function (each hue tracks a demo channel), red only for the Sponsor CTA.
- **White space:** the dial floats in darkness; everything else whispers.
- **Motion / scroll:** scroll scrubs the instrument through demos — motion is content, 100% purposeful; nothing decorative anywhere.
- **Cursor:** hover reveals states on the dial.
- **Loading:** fast; canvas is progressive.
- **Navigation:** utilitarian docs nav.
- **Storytelling:** none in words — capability shown, not claimed.
- **Sound:** none.
- **Emotional impact:** watchmaker's pleasure. Precision as beauty.
- **Signature takeaway:** *the self-demonstrating artifact*: for a builder, the site's own craft is the portfolio. This is Ashik's objective 3 ("the site is exhibit A") stated as design: build one instrument-grade moment rather than scattered effects.

## 10. bruno-simon.com — Bruno Simon (creative developer)

**The read:** the canonical portfolio-as-place: you drive a toy car through a 3D world; nav, projects, and contact are locations.

- **Typography:** minimal UI type; the world carries everything.
- **Layout:** a map, not a page.
- **Color:** synthwave purples/neons in the loader; toy-bright world.
- **Motion / scroll:** physics-driven play replaces scroll entirely.
- **Cursor / input:** WASD/touch joystick — input *is* the delight.
- **Loading:** neon ring on a glowing grid — long, but it primes "game", so the wait reads as console boot.
- **Navigation:** spatial; discovery replaces menus.
- **Storytelling:** identity through play — "I am the person who can build this."
- **Sound:** engine/collision SFX, part of the joy.
- **Emotional impact:** the strongest single emotion in the set: pure fun. People remember it years later and tell others — the dinner-party test, embodied.
- **Signature takeaway:** memorability comes from **one total commitment**, and its cost model (multi-MB, GPU-bound, desktop-first) is unpayable under Ashik's performance budget. The lesson isn't "add 3D"; it's *commit to one metaphor completely* — Ashik's equivalent commitment is light/ignition, executed in CSS for ~0KB.

---

## 11. Recurring patterns across all ten

| Pattern | Where | Frequency |
|---|---|---|
| Dark-first canvas with a single accent | SCS, Lobod, Navbar, Juba, Noomo, Anime, Bruno | 7/10 |
| Mono/pixel "system voice" for metadata | SCS, Navbar, Juba, Noomo, Anime (+Somya's pixel type) | 6/10 |
| Heavy display type (750–800 wt), tracking −1…−4%, lh ≈ 0.9 | SCS, Navbar, Lobod (serif), Juba | 4/10 |
| Preloader-as-ritual (counter/wordmark build) | Navbar, Noomo, Bruno, Wodniack, SCS | 5/10 |
| Glow-on-dark as the light source | SCS (eclipse), Lobod (candle), Bruno (neon), Noomo | 4/10 |
| Numbered/chaptered structure (`01 —`, roman numerals) | Lobod, Juba, SCS, Noomo | 4/10 |
| Proof-by-specificity copy (dated numbers, named clients) | Lobod, SCS, Wodniack, Juba | 4/10 |
| Pixel/dither retro texture | Juba, Noomo, Somya, Wodniack | 4/10 |
| Sound present but always gated/toggled | Noomo, Logartis, Bruno, Wodniack | 4/10 |
| Scroll-scrubbed pinned scenes | SCS, Anime, Noomo, Juba | 4/10 |
| Personality via total commitment to one metaphor | Bruno (car), Wodniack (game), Juba (HUD), Somya (game), Anime (instrument) | 5/10 |
| Awards ribbon / badge culture | Navbar, Juba, Somya, Wodniack | 4/10 |

**The meta-pattern:** every memorable site in the set wins by *one committed idea + coherent execution*, and every forgettable moment comes from *assembled trends*. Emotion divides cleanly into two camps — restraint (SCS, Lobod, Logartis) and play (Bruno, Wodniack, Somya) — with almost nobody occupying **warm + precise**, which is exactly where the Ignition brand sits. That gap is the opportunity.

## 12. Worth borrowing (principles, not surfaces)

1. **Proof ledger as brand** (Lobod, SCS) — dated, named, checkable claims. Already the Now-page strategy; the analysis confirms it's the single highest-credibility device in the set.
2. **One self-demonstrating artifact** (Anime.js dial) — for a builder, one instrument-grade interaction proves more than any case study. Ashik's equivalent: the theme switch (dawn/dusk) built flawlessly.
3. **Thesis-driven interaction** (Somya) — let one Philosophy conviction be *experienced*, not just read.
4. **The honest gate / two-lane architecture** (Logartis) — experience lane and utility lane as equals; maps to the 30-second recruiter path.
5. **Hierarchy inside the headline** (SCS) — two-tone display lines (primary line bright, second line receded) for free drama at zero cost.
6. **Warm charcoal over pure black** (Anime.js `#252423`) — independent confirmation of the brief's `#0C0A09` warm-black instinct.
7. **Status honesty, warmed** (Juba) — a live "last updated" pulse from the Now ledger in the footer: telemetry as trust, without the cockpit cosplay.
8. **Accessibility as visible craft** (Wodniack's contrast toggle) — a11y controls presented proudly, not buried.
9. **Two-voice identity lockup** (Noomo's pixel + script) — the *principle* of pairing a structural voice with a human voice; Ashik's version is grotesk (structure) + mono-as-logbook (hand of the builder).

## 13. What to avoid / what is overused

**Avoid outright (conflicts with brief or performance):**
- Preloader counters and dark holds — five of ten sites make you wait to be impressed. Ashik.co's differentiator: **arrive already lit** (LCP < 2.0s *is* the brand moment).
- GPU-dependent storytelling — two of ten sites are a black screen without a strong GPU. Depth must come from light, not polygons (v1: zero WebGL).
- Scroll hijack / pinned uninterruptible chapters — validated as the top usability tax across the set.
- Sound — even the sound-led sites gate it; the brief's cut is confirmed.
- Serif + gold candlelight register — Lobod owns the adjacent personal-AI-advisor space with it; Ashik must not read as its sibling.
- Eclipse/ring-of-light hero motif — SCS's signature; too close to an obvious "ember ring" execution. Ashik's light is a **gradient warmth that moves**, never a ring, halo, or eclipse shape.

**Overused across the industry (present in this set):**
- Acid accent on black + pill UI + Bricolage-class display (Navbar) — the current template.
- Mono all-caps kickers everywhere — now a default, not a choice. Use the mono voice *lowercase, sparse, and semantic* (real dates, real data — never decorative labels).
- Pixel/dither retro skin (4/10 sites) — cresting trend, wrong temperature for a warm human brand.
- HUD/terminal readouts (cursor coords, scroll %) — Juba executes it best; copying it is cosplay.
- Awards ribbons and badge walls — external validation as decoration; Ashik's validation is the dated ledger.
- Magnetic-everything and custom cursor replacement — keep magnetism to ≤2 elements, never replace the cursor.

## 14. Opportunities to innovate (open space no reference occupies)

1. **Warm + precise.** The set splits into cold-precise and warm-soft. A site that is *warm in temperature and precise in craft* (ember palette, instrument-grade detail) has no competitor in the set.
2. **Theme switch as narrative.** Nobody treats light/dark as *meaning* (dawn/dusk, same person under changing light). It's cheap (CSS), unforgettable, and structurally original — the signature moment stands.
3. **The living site.** None of the ten changes month to month. A dated Now ledger + "last updated" telemetry makes the site an organism, not a brochure — credibility no static showcase can match.
4. **Light that notices you.** Glow exists everywhere as decoration; nowhere as *response*. Cursor-proximity warmth (interactive elements heat up as you approach) executes "the site notices you" with zero information cost.
5. **Conviction you can feel.** One Philosophy statement whose typography physically enacts its meaning on scroll (the Somya principle, in Ashik's register) — rhetoric through behavior.
6. **Performance as the flex.** In a genre where waiting is normalized, instant is exotic. "Award-site feeling at static-site speed" is itself the proof of product taste.

---

*Next: DESIGN-LANGUAGE.md formalizes the original design language these findings validate — typography, spacing, color, animation, iconography, illustration, motion, lighting, texture, and 3D philosophy.*
