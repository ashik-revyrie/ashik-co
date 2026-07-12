# ASHIK.CO — Creative Brief
*Version 1.0 · Pre-build strategy document · No code until this is agreed.*

---

## 0. Challenges to your assumptions (read this first)

You asked me to challenge weak ideas. Here's where I think the brief you gave me works against your own goals:

### 0.1 — You have a proof problem, and it's the biggest risk in this project
You want to impress recruiters and build credibility for future startups, but Projects and Writing are deferred. That means at launch, the site is 100% *claims* and 0% *evidence*. A beautiful site with no work on it reads as "designer with nothing shipped" — the exact "style without substance" you said you fear.

**Fix:** The **Now** page becomes the load-bearing credibility page. Not a status update — a live, dated ledger of what you're building, learning, and shipping this quarter, even if the entries are small ("shipped an internal eval tool", "prototyping X"). Recruiters and founders trust *dated specificity* more than polished case studies. Also: design the information architecture so Projects and Writing slot in later without a redesign (reserved nav space, URL structure, card components in the design system from day one).

### 0.2 — Eight top-level sections is too many
Home, About, Philosophy, Journey, Now, Reading, Travel, Contact — that's an 8-item nav for a personal site. About, Philosophy, and Journey are three pages answering the same visitor question ("who is this person and why should I care?"). Splitting them forces visitors to assemble your story themselves. Most won't.

**Fix — consolidate to 5:**

| Nav item | Absorbs | Job |
|---|---|---|
| **Home** | — | The trailer. Samples everything. |
| **Story** | About + Philosophy + Journey | One continuous narrative: who → what I believe → how I got here. |
| **Now** | — | Live proof. Dated. Updated monthly. |
| **Fuel** | Reading + Travel + Movies | The inputs that feed the work. |
| **Contact** | — | The invitation. |

You listed movies as an interest but gave it no section — it folds into Fuel naturally. If "Fuel" feels too clever, "Off-screen" or plain "Interests" work; but Fuel connects to the brand metaphor below, and I'd fight for it. Philosophy still gets its full moment — as the emotional centerpiece *inside* Story, not a page competing for nav attention.

### 0.3 — "Subtle 3D" should not mean WebGL
A Three.js scene costs 150–600KB of JS, burns mobile batteries, and fights your stated priorities (Performance 9, Mobile 10). Most "3D" people remember from great sites is actually *light and depth*, not polygons.

**Fix:** Depth through light — layered parallax, dynamic shadows, gradient light sources that respond to cursor and scroll, CSS 3D transforms on cards. Zero WebGL in v1. If we later earn one hero WebGL moment, it lazy-loads, desktop-only, behind an interaction.

### 0.4 — Sound: cut it from v1
Optional sound is high effort, low reach (most visitors browse muted), and one autoplay mistake destroys the "premium" feeling permanently. **Fix:** Ship v1 silent. If sound comes later, it's opt-in via a visible toggle, off by default, and limited to 2–3 micro-sounds (theme switch, one signature interaction). Never ambient music.

### 0.5 — Deep red is an accent, not a color you can lean on
Deep red on near-black fails contrast at almost any size. **Fix:** Red is the "heat core" — used for emphasis moments, gradients blended with orange, and hover/active states. Never body text, never small UI text.

### 0.6 — Cursor interactions are a desktop garnish
With Mobile at 10/10, nothing meaningful can live only in the cursor layer. **Fix:** Cursor effects are a pure enhancement — every piece of information and delight they carry must have a touch/scroll equivalent.

### 0.7 — Reframe "coolest website ever"
Sites people remember aren't the ones with the most effects — they're the ones with **one signature moment** and total coherence. Ten good animations are forgettable; one perfect one is repeatable at dinner parties. This brief bets everything on coherence plus one signature moment (§8.4: the theme switch).

---

## 1. Brand definition

### 1.1 The core idea: **Ignition**
Your trajectory is the brand: AI Product Builder → AI Business Owner. You are not presenting a finished person; you are presenting **a person in the process of catching fire**. That's rare and honest — most personal sites are trophy cases. Yours is a launchpad, photographed mid-countdown.

This resolves your palette into meaning instead of decoration:

- **Near-black** — the night before. Space to think. Focus.
- **Orange** — the ember. Energy, warmth, the work happening now.
- **Deep red** — the heat core. Conviction. What's coming.

Everything — motion, copy, light, the logo — draws from this one metaphor. That's what makes the site feel *designed* rather than *decorated*.

### 1.2 Positioning statement
> Ashik Dinesh builds AI products with taste — and is building toward founding companies with it. Ashik.co is where you meet the person before the world meets the companies.

### 1.3 Brand personality (with guardrails)
- **Premium** = restraint and finish. Generous whitespace, obsessive detail, nothing arbitrary. *Not* luxury clichés (gold, serif-everything, slow fades).
- **Futuristic** = **warm futurism**. Optimistic, human, light-driven. *Not* the AI-industry aesthetic: no blue-purple gradients, no neural-net line art, no glassmorphism dashboards, no Matrix rain, no robot imagery.
- **Playful** = wit in the details. Microcopy that smirks, interactions that reward curiosity, an easter egg or two. *Not* wacky layouts or joke-first design.

### 1.4 Anti-goals (what this brand is not)
- Not a portfolio. Not a resume. Not a "hire me" billboard.
- Not cold. AI branding defaults to sterile; we default to warm.
- Not hype. No "revolutionizing", no "passionate about leveraging". The confidence is in the specificity.
- Not trend cosplay. No bento grids because bento grids, no brutalism because Twitter.

### 1.5 The one-sentence test
Every design and copy decision must survive: *"Does this make a stranger feel they've met a warm, sharp person who is obviously going somewhere?"*

---

## 2. Visual identity

### 2.1 Color system (token-first, both themes designed independently)

**Dark theme — "Night" (default):**
- Background: near-black with warmth (`~#0C0A09` family — a black with red-brown undertone, never pure `#000` or blue-black)
- Surface layers: 2–3 elevation steps, warmer as they rise
- Text: warm off-white (`~#F5F0EA` family), never pure white
- Primary accent: ember orange (`~#FF6B2B` family) — tuned to pass AA on the background
- Deep accent: heat red (`~#9B2318` family) — gradients, large shapes, states only
- Signature gradient: red → orange → faint gold, used sparingly (one per viewport, max)

**Light theme — "Daylight":**
Not an inversion — its own design. Warm paper (`~#FAF6F0`), near-black ink, the same orange slightly deepened for contrast, red gains more room to work. Emotional shift: Night = focus and ambition; Daylight = clarity and openness. Same person, different hour.

**Rules:** every color is a token; orange is earned (CTAs, key moments, the mark — not decoration); red never carries small text; grain/noise texture at 2–3% opacity keeps large dark fields from feeling flat.

### 2.2 Typography
Two families, self-hosted, variable, subset:
- **Display/headings:** a characterful modern grotesk with slightly sharpened terminals — premium and futuristic without being cold. Tight tracking, big optical sizes. (Direction: the Neue Montreal / Söhne / PP Right class. Final pick during design.)
- **Mono (small doses):** the "system voice" — dates, metadata, Now-page entries, captions, footer. This is where futurism lives typographically.
- Body text is the grotesk at text sizes; no third family. Type scale ~1.25 ratio, fluid via clamp().

### 2.3 The ADC mark
Concept: **the monogram that ignites.** A custom-drawn ADC where one counter-form (the triangle of the A, or the bowl of the D) is a spark/aperture shape. At rest it's a solid, confident mark; on interaction (hover, theme switch, page load) the spark glows ember-orange from within. One mark, two states: *dormant* and *lit* — the whole brand story in a logo. Built as inline SVG, animatable, tiny.

### 2.4 Illustration direction (hero)
Stylized self-representation: **figure defined by light rather than outline** — bold simplified shapes, dramatic warm rim-light (orange/red) against near-black, limited to palette tokens. Semi-abstract is fine; it should feel like a movie poster still, not an avatar. In Daylight theme, the same illustration re-lit (this can be a genuinely magical theme-switch detail).

**Open dependency (needs your answer):** who produces this? Commissioned illustrator (best, budget it), or carefully art-directed AI generation with heavy cleanup (viable, but consistency across any future illustrations is the risk). This blocks the hero design.

### 2.5 Texture, light, iconography
Light is the recurring motif: glows, rim-lights, gradients that behave like light sources. Iconography minimal, stroke-based, drawn to match the grotesk's geometry. Photography (Travel/Fuel) treated with a consistent warm grade so personal photos don't shatter the palette.

---

## 3. Emotional journey

The site is a narrative arc. Each beat has a target feeling and a section that delivers it:

| Beat | Feeling | Where | How |
|---|---|---|---|
| 1. Arrival | *"Oh — this is different."* | Hero | Illustration + mark + one sharp line. No sliders, no "welcome". |
| 2. Orientation | *"I know who this is now."* | Hero → first scroll | Identity line: builder today, founder trajectory. 5 seconds to comprehension. |
| 3. Resonance | *"This person thinks."* | Story (Philosophy beat) | Beliefs stated as convictions, not platitudes. |
| 4. Trust | *"This is real."* | Journey beat + Now | Dated, specific, in-motion proof. |
| 5. Warmth | *"I'd enjoy talking to them."* | Fuel | Books, places, films — taste as personality. |
| 6. Invitation | *"I want to reach out."* | Contact | Low-friction, human, slightly playful. |

**The 30-second recruiter path** (most visitors won't scroll a story): within one viewport of arrival they must get name, identity line, current focus, and a route to Now and Contact. The storytelling is the depth layer, never a gate. This is the usability-over-spectacle principle applied structurally.

---

## 4. Storytelling

### 4.1 Narrative spine
**Inputs → Beliefs → Motion → Invitation.** The world feeds me (Fuel), I've formed convictions (Philosophy), I'm acting on them right now (Now, Journey), and you're invited into what's next (Contact). Home is the trailer that samples all four in one scroll.

### 4.2 One question per page
- **Home:** "Who is this and why should I keep scrolling?"
- **Story:** "How did this person get here, and what do they believe?" — told as 3–5 *chapters with turning points* ("the moment I realized X"), never a CV timeline. Each chapter: a scene, a shift, a takeaway. Philosophy lands mid-story as the emotional peak: 3–5 convictions, each stated in one bold line with a short defense. Convictions must be *arguable* — "AI products fail on taste, not technology" is a belief; "I love building things" is a platitude.
- **Now:** "What are they doing at this exact moment in life?" Month-stamped. Building / Learning / Reading / Thinking about. The visible heartbeat — and the interim proof-of-work (§0.1).
- **Fuel:** "What kind of mind is this?" Reading with one-line *takes* (opinions, not lists — "this changed how I think about X" beats five-star ratings). Travel as places-that-changed-something, not pins on a map. Films as taste signals.
- **Contact:** "How do I start a conversation?" Direct email, socials, a playful nudge on what to write.

### 4.3 Scroll storytelling — where it's allowed
Scroll-driven narrative belongs on **Home and Story only**. Now, Fuel, and Contact are utility-fast: arrive, read, done. Applying "experience" treatment to utility pages is how award-site clones become unusable.

---

## 5. Voice & tone

### 5.1 Principles
1. **First person, present tense.** This is a person, not a brand pretending to be one.
2. **Specific over impressive.** "I'm building an eval pipeline for X" beats "passionate about cutting-edge AI."
3. **Short sentences carry conviction.** Philosophy lines especially.
4. **Wit is seasoning.** Roughly one smirk per screen, max. Playfulness lives in microcopy; the substance stays straight.
5. **No hype vocabulary.** Banned: leverage, passionate, journey (as buzzword), revolutionize, cutting-edge, synergy, "in the age of AI."

### 5.2 Tone by zone
- Hero/Philosophy: confident, declarative.
- Journey chapters: warm, reflective, honest about detours.
- Now: plain and precise, almost log-like (the mono voice).
- Fuel: enthusiastic, opinionated.
- Microcopy (404, toggle, forms): where the playful third of the personality lives.

### 5.3 Sample register (directional)
- Hero: **"I build AI products. Next: AI companies."**
- Theme toggle labels: **Night / Daylight**
- 404: **"This page doesn't exist yet. Fitting — neither does the company. Both are coming."**
- Contact: **"The best time to know a founder is before the company exists. Say hi."**

---

## 6. Interaction philosophy

### 6.1 Doctrine: **The site notices you.**
It responds to attention — cursor, scroll, theme, time of day — but never demands attention. The visitor always drives; the site reacts like a well-lit room, not a performer.

### 6.2 Rules
1. **Every interaction returns value** — information, orientation, or genuine delight. If removing an effect loses nothing, remove it.
2. **Input parity.** Touch and keyboard get an equivalent for everything meaningful. Cursor layer = garnish only (§0.6).
3. **Never hijack.** No scroll-jacking, no forced sequences, no cursor replacement that breaks text selection or native affordances. Scroll speed belongs to the visitor.
4. **Latency is the enemy of premium.** Feedback within 100ms; nothing blocks input, ever.
5. **Escape hatches everywhere.** Nav always reachable; any narrative skippable by simply scrolling faster.

### 6.3 Signature interaction set (small, coherent, ember-flavored)
- **Theme switch = the signature moment** (§8.4).
- **Ember cursor glow (desktop):** a soft warm light that subtly illuminates interactive elements as the cursor nears — light responding to presence. Not a trailing particle gimmick.
- **Magnetic pull** on primary CTAs and the mark — slight, physical, warm.
- **Ignition hovers:** interactive elements warm up (glow ramps in) rather than color-swap. On touch: the same warmth on tap, as feedback.
- **The mark's spark** lights on hover/tap.

Five patterns, one metaphor. Nothing outside this set without a reason.

---

## 7. Motion philosophy

### 7.1 Every animation declares its job or dies
- **Orient** — where am I, what changed (transitions, nav, theme).
- **Reveal** — content entering with hierarchy (staggered, scroll-tied).
- **Reward** — a moment of warmth after a meaningful action (sparingly).

If a proposed animation fits none of these, it's cut. "It looks cool" is not a job.

### 7.2 Warm physics
Motion behaves like heat and light, not like a spring factory: **fast attack, soft decay** — elements ignite quickly and settle gently. Glows breathe on slow cycles. Nothing bounces (bounce is cheerful-cartoon, wrong register); nothing floats aimlessly.

### 7.3 Hard rules
- UI feedback: 120–200ms. Reveals/transitions: 250–450ms. Nothing over 600ms except the theme switch (≤900ms) and initial hero sequence (≤1.2s, content readable *during*, never after, a delay).
- Scroll storytelling is **scrub-tied** (progress maps to scroll position), never triggered-and-uninterruptible.
- Compositor-only animation: `transform` and `opacity`. No animated layout properties, no scroll-linked JS layout thrash. Prefer CSS scroll-driven animations where supported.
- **`prefers-reduced-motion` gets full narrative parity:** every story beat readable with motion reduced to simple fades or nothing. Reduced-motion is a first-class design, not a fallback.
- Motion never delays LCP, and no animation library ships in the critical path.

---

## 8. The consolidated brief

### 8.1 Objectives (in priority order)
1. A stranger leaves able to describe Ashik in one sentence — and remembers the site a week later.
2. Recruiters/founders find dated, specific proof of momentum within 30 seconds.
3. The site's craft itself demonstrates product taste (the site *is* exhibit A until Projects ship).
4. Architecture absorbs Projects and Writing later without redesign.

### 8.2 Information architecture
```
ashik.co
├── /            Home — the trailer (scroll narrative)
├── /story       About + Philosophy + Journey, one arc
├── /now         Dated ledger, updated monthly
├── /fuel        Reading · Travel · Film
├── /contact     The invitation
├── (reserved)   /work  /writing   — nav slots & URL space held
```

### 8.3 Theme strategy
Night is default (brand-primary). Daylight is a designed sibling, not an inversion. Respect `prefers-color-scheme` on first visit; persist manual choice; no flash-of-wrong-theme.

### 8.4 The signature moment: the theme switch
One moment engineered to be *told about*: switching themes is **dawn and dusk**. A wave of light sweeps the page — surfaces warm from black to paper, the illustration re-lights, the mark's spark adjusts, colors shift like the sun moving. ~800ms, once per toggle, reduced-motion → clean crossfade. Cheap to run (CSS-driven), impossible to forget, and it *is* the brand: the same person under changing light. This is the dinner-party moment, and it costs almost no performance budget.

### 8.5 Performance budget (non-negotiable)
- Lighthouse: 95+ performance, 100 accessibility-adjacent*, 100 SEO, mobile-first.
- LCP < 2.0s on mid-tier mobile / 4G; CLS ≈ 0; INP < 200ms.
- JS < 100KB compressed on any page; no WebGL/heavy animation runtime in v1; fonts ≤ 2 families, subset, `font-display: swap` with tuned fallback metrics.
- Illustration as optimized vector or AVIF with priority hints.

*Accessibility stance per your note: we won't let a11y flatten the visual ambition, but contrast on functional text, keyboard access, focus visibility, and reduced-motion parity are floor, not ceiling — they never get traded away. Decorative elements get more latitude.

### 8.6 SEO strategy
Person + WebSite structured data (name, identity, sameAs socials); per-page titles/descriptions written in the brand voice; Now page's monthly updates double as freshness signals; OG images per page in the visual identity (the mark + gradient system); semantic HTML throughout; static-first rendering.

### 8.7 Success metrics
- Lighthouse targets above, verified on real mobile.
- ≥1 unsolicited "this site is incredible" message per month (you'll know).
- Recruiters/founders referencing site content ("saw you're building X") in outreach.
- You updating Now monthly without dreading it (if updating is painful, the design failed).

### 8.8 Phased roadmap
- **Phase 1 — Foundation:** design tokens, type, mark, both themes, Home + Now + Contact. Ship early; Now starts proving momentum immediately.
- **Phase 2 — Depth:** Story (full scroll narrative), Fuel, signature theme-switch moment polish.
- **Phase 3 — Proof:** /work and /writing when content exists; consider one earned WebGL moment; revisit sound (probably still no).

### 8.9 Open questions blocking design start
1. **What does ADC stand for?** (Affects mark construction.)
2. **Illustration sourcing** — commission vs. art-directed generation? (Blocks hero.)
3. **Raw material for Story/Now:** I'll need your actual history — 4–5 real turning points, current projects, 5–10 books with opinions, places that mattered. The design can't outrun missing content; *content first* was your rule.

---

*Next step once you've reacted to the challenges in §0 and answered §8.9: I'll produce the design-system spec (exact tokens, type scale, component inventory) and the Home page content/wireframe narrative — still before any code.*
