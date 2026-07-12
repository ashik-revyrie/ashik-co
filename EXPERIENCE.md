# ASHIK.CO — Experience Design
*Version 1.0 · The time dimension of the design package. CREATIVE-BRIEF.md decided what; DESIGN-LANGUAGE.md and DESIGN-SPEC.md decided how it looks; CONTENT.md decided what it says. This document decides what it feels like to move through — second by second, scroll by scroll. No code.*

**The experience in one sentence:** you walk into a dark room that is already lit for you, a warm light notices you and follows your attention down the page, and the one moment you'll tell someone about is when you turn the room from night to day.

---

## 0. Challenges to the approved direction (read first)

The strategy documents are strong, but designing the experience in time exposed four weaknesses. I'm resolving them here, not deferring them:

### 0.1 — Page transitions: the approved docs are silent, and the default instinct is wrong
Award-site muscle memory says "full-screen wipe between pages." That instinct dies here for three reasons: (1) *arrival is the brand* — DESIGN-LANGUAGE delta #3 killed the preloader, and a 600ms transition curtain is a preloader wearing a costume; (2) this is a five-page site where three pages are explicitly utility-fast; (3) any transition longer than the navigation itself is theater at the user's expense.
**Decision:** transitions are **handoffs, not performances** — the persistent frame (header, mark, theme) never re-renders, outgoing content settles down 8px as incoming content ignites up, total ≤300ms, and if the View Transitions API is unavailable the fallback is an instant plain navigation. Nobody will ever wait at a curtain. Full spec in §9.

### 0.2 — The cursor glow needs a demotion in brightness, not just in principle
The brief demoted the cursor to garnish; the spec still gives it a ~300px glow field everywhere. On text-heavy views (Story prose, Now ledger) even a low-opacity following light competes with reading — light "responding to presence" must never sit *between* the reader and a paragraph.
**Decision:** the cursor light has **two intensities by zone** — ambient (near-invisible, ≤4% opacity) over reading zones, and responsive (the specced behavior) over interactive zones — and it fades out entirely while the visitor is actively scrolling. The room dims its own lamp when you're reading. Detail in §10.

### 0.3 — Scroll progress: no progress bar, ever
A progress bar is a promise of tedium ("this much left to endure"). Home doesn't need one — **the ember's drift *is* the progress indicator**: warmth travels down the page with you and comes to rest on the invitation. Story, the only long page, gets a mono chapter marker (`ch. 03 / 05`) that updates as chapters cross the viewport midline — wayfinding in the logbook voice, true data, zero chrome.

### 0.4 — The theme toggle placement is a storytelling decision, not a UI decision
Dawn is the signature moment, but a header toggle is discovered by maybe 20% of visitors. Hiding the site's best moment behind an unlabeled icon wastes it.
**Decision:** the toggle lives in the header (persistent, labeled `Night / Daylight`), **and** the Home closing beat contains one quiet mono invitation — `try daylight` — inline near the footer, so the scroll narrative itself hands visitors the matchstick exactly once. Never a popup, never a pulsing badge. An invitation, not a demand.

---

## 1. The complete user journey

Four real visitors, four paths. Every design decision below serves at least one of them; anything serving none of them gets cut.

### Path A — The recruiter / hiring founder (60–90 seconds, probably mobile, probably distracted)
1. **0–5s:** Lands on Home. No preloader — the page is already lit. Reads two display lines: *"I build AI products. Next: AI companies."* Knows who this is.
2. **5–15s:** Reads the sub-line: title, FinTrack, trajectory. The 30-second path is already 80% complete without a single scroll.
3. **15–45s:** Either taps **What I'm doing now →** and lands on the ledger — dated, specific, plain — or thumbs down Home and hits the Now snapshot anyway (the trailer guarantees the proof beat).
4. **45–90s:** Skims dated entries. Dated specificity does the trust work. Taps through to Contact or leaves with the one-sentence summary lodged.
- **Design obligations:** LCP is the H1; Now is reachable in one tap from the first viewport; the ledger reads in under a minute; email is tappable everywhere.
- **Exit feeling:** *"Credible. In motion. I could describe this person to a colleague."*

### Path B — The curious peer / future collaborator (3–6 minutes, the full film)
1. Scrolls Home end to end — the six beats land in order: arrival → orientation → belief → proof → warmth → invitation. The ember follows them down.
2. Clicks *the full story →*. Reads five chapters as a narrative, hits Philosophy mid-page as the emotional peak, disagrees with at least one conviction (by design — convictions are arguable).
3. Detours to Fuel, recognizes a book or film, feels the "I'd enjoy talking to them" warmth.
4. Lands on Contact where the mono nudge — *"Disagree with a conviction? All good reasons to write."* — closes the loop the convictions opened.
- **Design obligations:** Story must read as chapters with turning points, never a résumé; the convictions must be typographically staged as the peak; the contact nudge must reference the disagreement it invited.
- **Exit feeling:** *"This person thinks. I want to talk to them."* One visitor a month writes the unsolicited email (brief success metric §8.7).

### Path C — The returning visitor (30 seconds, monthly)
1. Arrives directly at `/now` from a bookmark or memory. New month stamp at top, newest entries first, prior months folded under `earlier`.
2. Scans the delta — what changed since last visit — and leaves.
- **Design obligations:** Now must load instantly, read newest-first, and *visibly change monthly* (the month stamp is the freshness signal for humans and crawlers alike). Their theme choice persisted — the room remembered them.
- **Exit feeling:** *"Still moving."* Compounding trust, the slowest and most valuable currency this site earns.

### Path D — The drive-by (10 seconds, from a link on socials)
1. Lands, reads the hero, maybe flicks the theme toggle because a friend said "try the theme switch on this site."
2. Watches Dawn. Leaves. Tells someone.
- **Design obligations:** Dawn has to be worth the retelling. That's the entire path.
- **Exit feeling:** *"Okay, that was cool."* The dinner-party moment doing its job.

**The structural insight across all four paths:** the site is a *trailer* (Home) with three *utility exits* (Now, Fuel, Contact) and one *feature film* (Story). Only Path B watches the film. The experience must never make Paths A, C, or D pay for Path B's depth — which is why scroll storytelling is confined to Home and Story, and why every narrative is skippable at the visitor's own scroll speed.

---

## 2. Navigation philosophy

**Doctrine: the nav is a hallway, not a destination.** It should be findable in half a second, understood in one, and forgotten in two.

- **Structure:** mark (left) · five text links (Home implied by the mark, then Story, Now, Fuel, Contact) · theme toggle (right). No dropdowns, no mega-menu, no icons-for-words. Words are faster than icons for five items.
- **Behavior:** transparent over the hero; after ~80px of scroll it gains `bg-base` at 95% opacity and a bottom hairline — the hallway light turns on when you leave the front room. It never hides on scroll-down (hide-on-scroll saves 56px and costs orientation; bad trade).
- **Current-page indication:** the active link sits at full `text-primary` while others rest at `text-secondary`, plus a 3px ember spark-dot before the active label. Color-and-shape, never color alone.
- **Mobile:** mark + toggle + a text button reading `menu` (the word, not three lines — icons are letters that lost their sounds, but this one earns its sound back for clarity). Opens a full-screen overlay on `bg-base`: five links at `display` size, staggered Reveal (50ms apart, ≤300ms total), each with its mono index (`01 — story`). The overlay is the one place nav is allowed a moment of theater, because opening a menu *is* a request for attention.
- **Reserved future:** `/work` and `/writing` slots exist in the information architecture but **do not render** until they have content. An empty "coming soon" nav item is a broken promise pinned to every page.
- **Escape hatch rule:** the header is reachable from every scroll position on every page. No moment of the experience traps the visitor.

**Interaction hierarchy within the nav:** mark (home + brand, magnetic) > page links (Ignite on hover: text warms from secondary toward primary with a faint under-glow) > theme toggle (the biggest payoff, deliberately the quietest control — discovery is part of its charm).

---

## 3. Loading behavior — arrival as identity

**Purpose:** make the first impression *instantaneous confidence*. Half the inspiration landscape stages a wait; this site's counter-move is that there is nothing to wait for.

**Emotion:** walking into a room where the lights are already on and someone was expecting you.

**The sequence (total ≤1.2s, content readable from 0ms):**
1. **0ms:** HTML paints. H1, sub-line, CTAs, nav — all present, fully readable, in final position. The H1 *is* the LCP. Nothing blocks it: no font flash (fallback metrics tuned), no layout shift (illustration space reserved), no entrance animation delaying legibility.
2. **~200–600ms:** the hero illustration's light **blooms** — it fades in from darkness as if a fire is catching off-frame (opacity ramp on the already-reserved image region). If the network is slow, the page simply looks like a beautifully typeset dark page until the light arrives. Text never waits for the picture.
3. **~800ms:** the ADC mark's spark ignites once — a 200ms fill + 300ms glow bloom — then returns to dormant. The room acknowledges you. Once per session, not per page.
4. **Done.** No skeleton screens (nothing loads slow enough to need one), no spinners, no percentage counters, no curtain.

**Reduced-motion:** steps 2–3 render in final state immediately. **Slow connection:** the experience degrades to "fast readable page," which is the whole point — the brand behavior survives worst conditions because it *is* the worst-conditions behavior, polished.

**Expected visitor reaction:** none — and that's the win. Nobody notices arrival; they notice waiting. The absence is the craft.

---

## 4. The hero experience

**Purpose:** complete the recruiter path inside one viewport; set the visual temperature for everything after.

**Emotion:** *"Oh — this is different."* Then, five seconds later: *"I know exactly who this is."* Intrigue resolving into clarity, in that order, fast.

**Composition (desktop):** type block weighted left — mark above, two display-xl lines, sub-line, two CTAs, mono scroll cue. Illustration weighted right: the figure defined by rim-light, 70% dissolved into `bg-base`, no visible edge — the page background and the artwork are the same darkness. The negative space between type and figure is the widest, most disciplined silence on the site.

**Composition (mobile, authored first at 390px):** illustration sits behind the upper third, dimmed ~40% so the H1 keeps its 4.5:1 floor with room to spare; type block fills the viewport with the CTAs above the fold. The figure becomes atmosphere rather than subject — correct, because on mobile the *words* are the hero.

**Interaction:**
- Primary CTA (**What I'm doing now →**): ember fill, magnetic ≤6px on desktop, warms to `ember-bright` on approach, glow-pulses on touch.
- Ghost CTA (**Say hi**): hairline border that warms to ember.
- Scroll cue (mono, `scroll — there's a story`): fades out permanently on first scroll — a hint, not a nag.
- The illustration itself is **not interactive**. Making it react to the cursor would make it a toy; it's a portrait. Restraint here is what keeps it premium.

**Animation:** the load sequence (§3) is the hero's only choreography. After load, the only motion in the viewport is the Drift verb breathing imperceptibly in the background and Ignite on the CTAs. The hero at rest is *still* — stillness is what makes the ember readable as warmth.

**Visual hierarchy:** H1 line 1 (`text-primary`) → H1 line 2 (ember — the trajectory literally glows) → sub-line → primary CTA → ghost CTA → scroll cue → mark. The eye path is a single Z: identity, trajectory, proof-route, invitation.

**Expected visitor reaction:** a beat of aesthetic surprise (warm, not the blue-purple AI default), then comprehension before the first scroll. If a stranger can't say "AI product builder heading toward founding companies" after five seconds, this section failed regardless of how it looks.

---

## 5. Homepage storytelling — the six beats in time

The narrative spine (Inputs → Beliefs → Motion → Invitation) compressed into one scroll. The connective tissue is the **ember drift**: a soft warm background region that travels down the page tied to scroll position — the fire following your attention — until it settles under the final invitation. It is scrub-tied (you drive it), compositor-only, and invisible as a "feature": visitors should feel warmth accumulate, not watch an effect.

For each beat: purpose · emotion · interaction · animation · hierarchy · expected reaction.

**Beat 1 — Arrival (100svh).** Covered in §4.

**Beat 2 — Orientation (`01 — who`).**
- *Purpose:* expand the hero's claim into three concrete lines — who / how / where headed. The bridge between poster and person.
- *Emotion:* settling in. The voice becomes conversational.
- *Interaction:* one quiet link (*the full story →*), inline arrow inherits Ignite.
- *Animation:* the three lines Reveal staggered (50ms) as the beat enters; the ember region drifts to sit behind this text block, faint.
- *Hierarchy:* three equal-weight `h1` lines — deliberately flat, because these three facts are peers.
- *Expected reaction:* *"I work with AI as a collaborator, not a tool"* is the line that makes practitioners nod. One of the three should stick.

**Beat 3 — Resonance (`02 — what i believe`).**
- *Purpose:* prove there's a mind here, with exactly one conviction. The trailer teases; the film (Story) delivers all five.
- *Emotion:* respect — possibly disagreement, which is engagement wearing a disguise.
- *Interaction:* the conviction block links to `/story#philosophy`.
- *Animation:* the statement's key phrase (*reduce thinking*) takes the signature gradient in a single scrub-tied sweep as the block crosses the viewport's middle third — light passing across the words once, driven by your own scroll. This is the only gradient in this viewport and the most theatrical moment on Home. Scroll back up and it stays lit — the sweep is one-way per page view (re-triggering would turn conviction into a slot machine).
- *Hierarchy:* the statement is display-size and alone; the defense sits under it at body-lg secondary. Statement first, argument second — the typographic form of confidence.
- *Expected reaction:* a slow nod or an audible "hmm." Both are wins.

**Beat 4 — Proof (`03 — now`).**
- *Purpose:* the load-bearing credibility beat. Month stamp + three ledger rows.
- *Emotion:* trust. The register drops from voice to log.
- *Interaction:* rows are inert; the beat's one link (*the full ledger →*) does the routing. Making rows individually clickable would promise per-entry pages that don't exist.
- *Animation:* **almost none — by design.** Rows Reveal in a single quiet stagger and never move again. This beat is deliberately the plainest thing on the page; proof reads as proof because it isn't dressed up. The restraint *is* the design: after two animated beats, stillness reads as honesty.
- *Hierarchy:* mono month stamp → three uniform rows. A ledger looks like a ledger.
- *Expected reaction:* the recruiter slows down here. Dated specificity does what no animation can.

**Beat 5 — Warmth (`04 — fuel`).**
- *Purpose:* first flash of the off-screen person; taste as personality.
- *Emotion:* warmth, recognition ("I've read that / seen that").
- *Interaction:* three cards (book, place, film), each tilting ≤3° toward the cursor on desktop — the one permitted "3D object" — with plain warm tap-states on touch. Whole strip links to `/fuel`.
- *Animation:* cards Reveal staggered; tilt is Ignite-class feedback, 150ms.
- *Hierarchy:* three equal cards — taste has no ranking.
- *Expected reaction:* a small smile. The Psychology of Money → FinTrack resonance rewards anyone paying attention.

**Beat 6 — Invitation (`05 — say hi`).**
- *Purpose:* land the ask while the goodwill is fresh.
- *Emotion:* openness. The site has been talking; now it listens.
- *Interaction:* the email address itself is the display-size CTA (a mailto, not a form — a form is friction plus a backend for zero gain). Social ghost pills. The mono nudge line. The quiet `try daylight` invitation (§0.4) for anyone who missed the toggle.
- *Animation:* the ember drift **settles** here — the warm region that followed you down the page comes to rest beneath the email and gently breathes. The page's entire light narrative concludes on the invitation. This is the structural payoff of the drift and the reason it exists.
- *Hierarchy:* closing display line → email → socials → nudge → footer.
- *Expected reaction:* the email being the headline makes writing feel like the natural next act rather than a conversion event.

**Scroll progression mechanics (Home):** each beat occupies comfortable statement-space (96–192px clearance); reveals are intersection-triggered once and never re-run on scroll-up (re-animating on every pass turns a narrative into a carnival); the visitor's scroll speed is never modified, eased, or hijacked. Skimming the whole page in three seconds is a supported path — the beats are legible even at flick speed because each leads with one short line.

---

## 6. The inner pages

### Story — the feature film
- *Purpose:* the full arc — who → belief → trajectory — for the visitor who chose depth.
- *Emotion:* a fireside telling. Reflective, honest about detours, building to conviction.
- *Structure & hierarchy:* intro line, five chapters, then Philosophy as the mid-page summit, closing into a quiet link to Now ("the story continues in the ledger"). Each chapter: mono marker (`ch. 02 — seeing the whole system`) → prose at reading measure → the turning-point line pulled out at `h2` in `text-primary` against the prose's secondary — the sentence you're meant to remember.
- *Interaction:* reading, mostly — and that's correct. The mono chapter position marker (`ch. 03 / 05`, §0.3) quietly updates in the margin on desktop, top-of-viewport on mobile. Philosophy is deep-linkable (`#philosophy`) and the anchor lands with the first conviction fully in view, not clipped under the header.
- *Animation:* chapters Reveal on entry; each conviction's key phrase gets the one-time gradient sweep, scrub-tied, one per viewport (never two convictions sweeping at once — they're spaced so each gets its moment). The ember drift is subtler here than Home: reading pages keep their light low and steady.
- *Expected reaction:* Path B slows down. At Philosophy, they disagree with one conviction and respect the other four. The turning-point lines are what they quote later.

### Now — the heartbeat
- *Purpose:* live, dated proof. The interim portfolio until /work exists.
- *Emotion:* trust through plainness. This page is a document, and proud of it.
- *Interaction:* newest month expanded; prior months collapse under a mono `earlier` disclosure (native, keyboard-accessible). No filters, no tags-as-buttons, no search — a ledger this size needs none, and adding chrome would signal it expects to impress rather than inform.
- *Animation:* rows Reveal once in a fast quiet stagger. Nothing else moves. The fastest page on the site by design — Path C is in and out in 30 seconds.
- *Hierarchy:* month stamp → Building / Learning / Thinking-about groups → uniform hairline rows.
- *Expected reaction:* *"Updated this month. Specific. Real."* And for returning visitors: the delta is instantly visible.

### Fuel — the off-screen person
- *Purpose:* dimension. The inputs feeding the work.
- *Emotion:* enthusiasm — the tone loosens; these are opinions, happily defended.
- *Interaction:* card grid in three groups (Reading / Places / Film); cards tilt ≤3° desktop-only. Cards are not links in v1 (nowhere to go); if takes ever get long, a card can expand in place — reserved, not built.
- *Animation:* group-by-group staggered Reveals. Photography (Places) fades in with the warm grade; images lazy-load below the fold.
- *Hierarchy:* the *take* is the largest text on each card — the opinion is the content; title and author support it. This inverts the usual media-card hierarchy, deliberately: anyone can list books; the one-line opinion is the personality.
- *Expected reaction:* warmth. Ideally one visitor a month writes in arguing about a film. That email is Fuel working.

### Contact — the open door
- *Purpose:* zero-friction invitation, staged as a moment rather than a form.
- *Emotion:* the host walking you to the door and meaning "write to me."
- *Interaction:* display-size mailto (tap target generous on mobile — the email is the page), social ghost pills, the mono nudge. Nothing else.
- *Animation:* one Reveal sequence on arrival; the ember settles behind the email like Home's final beat — the two invitations rhyme.
- *Hierarchy:* closing line → email → socials → nudge.
- *Expected reaction:* the lowest-stakes contact page they've seen this year. Low stakes is what gets messages sent.

### 404 — the easter egg you find by accident
Dormant mark, mono copy (*"This page doesn't exist yet. Fitting — neither does the company. Both are coming."*), spark ignites on hover/tap, links home and to Now. The wittiest page on the site, found only by the lost — which is exactly where wit lands hardest.

---

## 7. Animation sequencing & hierarchy

**The five verbs are the entire vocabulary** (Ignite · Reveal · Settle · Drift · Dawn — DESIGN-LANGUAGE §4). Sequencing rules that this document adds:

1. **One performer at a time.** Within any viewport, at most one Reveal group animates at once; the Drift is exempt because it registers as atmosphere, not performance. If two things demand the eye simultaneously, one of them is mis-timed.
2. **Attack order on any view:** structure is simply *present* (no animation) → content Reveals top-down → interactivity Ignites on demand. The room exists, the furniture arrives, the fire responds. Never the reverse.
3. **Hierarchy of motion amplitude** (who may move how much):
   - **Dawn** — the whole page, ≤900ms, only on toggle. The monarch; appears rarely, outranks everything.
   - **Gradient sweep** — one phrase per viewport, scrub-tied, once per page view. The moment of emphasis.
   - **Reveal** — 8–12px rise + fade. The worker; most of what moves.
   - **Ignite/Settle** — glow and warmth in place, ≤200/300ms. The texture.
   - **Drift** — infinite duration, near-zero perceptibility. The atmosphere.
4. **Re-entry rule:** Reveals fire once per page view. Scroll back up: everything stays put. A story told twice in one sitting is a story doubted.
5. **Interrupt rule:** every animation is interruptible by input. Navigation mid-Reveal navigates instantly; toggling mid-Dawn snaps to the target theme (rapid double-toggles resolve to final state, never queue).

---

## 8. Micro-interactions & hover — the small physics

All feedback obeys one metaphor: **interactive things are closer to the fire.** Warmth = affordance.

| Element | Hover / focus (desktop) | Touch equivalent | Budget |
|---|---|---|---|
| Primary CTA | magnetic ≤6px + warms to `ember-bright` | glow pulse on tap | 150ms |
| Ghost button / pills | border warms to ember | same on tap | 150ms |
| Inline link | underline 60%→100% opacity + faint glow | active-state warmth | 120ms |
| Nav link | text warms secondary→primary, under-glow | tap-state | 120ms |
| ADC mark | spark ignites | ignites on tap | 200 + 300ms bloom |
| Fuel card | ≤3° tilt toward cursor + surface warms one step | plain warm press-state | 150ms |
| Theme toggle | spark glimmers faintly ("this one's alive") | — | 120ms |
| Focus (keyboard) | 2px ember ring, 2px offset — same warmth language, sharper edge | — | instant |
| Text selection | ember at 25% behind text | native | — |

**Magnetism budget: two elements per page** (primary CTA + mark), ≤6px. Magnetic-everything is how award-site clones announce themselves.
**Input parity law:** nothing meaningful lives only in hover. Every hover state is feedback about an action the element already affords by tap or key.

---

## 9. Page transitions — handoffs, not performances

Per §0.1: the persistent frame (header, mark, toggle, theme state, grain) never re-renders — the room stays; the contents change.

- **Choreography:** outgoing content Settles (fades, drops 8px) in ~150ms; incoming content Ignites (rises 8px, fades in) in ~200ms with a ≤80ms overlap. Total ≤300ms — faster than the visitor's own orientation time, so it reads as responsiveness, not spectacle.
- **Directionality:** none. Spatial metaphors (slide left/right) imply an ordering the five-page hallway doesn't have.
- **Implementation stance (design-binding):** View Transitions API where supported; where not, **instant plain navigation** — never a JS router shipped solely for transition theater. The fallback is fast, and fast is on-brand.
- **Scroll position:** new page always at top; back/forward restores position (native behavior, never overridden).
- **Reduced-motion:** instant swap.

---

## 10. Cursor behaviour — the visitor's lamp

The native cursor is **never replaced, restyled, or hidden.** Custom cursors break text selection, confuse affordances, and are the fastest way to signal trend-following. What the visitor carries instead is *light*:

- **The light field** (`pointer:fine` devices only): a ~300px radial glow at very low opacity following the cursor — the visitor's own small lamp in the dark room.
- **Two intensities by zone** (§0.2): over interactive zones (hero, cards, CTAs, nav, contact) it behaves as specced — visible, brightening near interactive elements. Over reading zones (Story prose, Now ledger, any long text) it drops to ≤4% opacity — present as atmosphere, never a highlight moving under sentences.
- **Scroll fade:** while scrolling, the field fades out (~200ms) and returns ~300ms after rest. Reading motion and light motion never compete.
- **In Daylight:** the field becomes a barely-there warm tint — a lamp matters less by day. (Dawn changing the *cursor's* meaning is exactly the systemic coherence that reads as craft.)
- **Touch parity:** warmth appears at the tap point as feedback (the Ignite tap states). No information is cursor-exclusive — the field carries zero content by law.
- **Reduced-motion:** disabled entirely.

---

## 11. Theme switching — Dawn, the signature moment

The one moment engineered to be *told about*. Not a palette swap — a **time-of-day change**.

**Choreography (≤900ms, toggle only):**
1. **0ms:** the toggle's spark flares — the match strikes. (Instant feedback; the visitor's action is acknowledged before the spectacle begins.)
2. **0–700ms:** a wave of light sweeps the page diagonally (30°, matching the signature gradient's angle — the light and the brand agree about geometry). Surfaces re-light in its wake: warm black warms through to paper, or paper dims to night. Not a crossfade — a *front* passing, like dawn moving across a room.
3. **200–800ms:** the hero illustration re-grades from night-lit to day-lit — the same figure under a different hour. On Home this is the moment people replay.
4. **~800ms:** the mark's spark adjusts (lit by night, outline by day), text and hairlines settle into the new contrast relationships. Done.

**Rules:** once per toggle, never on load (first visit honors `prefers-color-scheme` silently; return visits restore the saved choice with zero flash — the no-flash inline script is the site's one permitted render-blocking snippet). Rapid toggling snaps to final state. Reduced-motion: a clean 300ms crossfade — the *meaning* (same person, different hour) survives intact.

**Why it's the signature and not a gimmick:** it's cheap (CSS-driven, no library), it's user-initiated (never performs uninvited), it *is* the brand thesis — the same person under changing light — and it rewards the visitor's curiosity rather than interrupting their task. Every criterion the brief set for magic without confusion, in one interaction.

---

## 12. Responsive behaviour — one story, two rooms

Authored at 390px first, enriched upward — mobile is the primary text, desktop the annotated edition.

- **What mobile loses (and doesn't need):** cursor light, magnetism, card tilt, illustration-as-subject (it becomes atmosphere). None of these carry information — losing them costs decoration, never meaning. That's the proof the cursor demotion (§0.6 of the brief) was right.
- **What mobile keeps, fully:** all six Home beats, the ember drift, all Reveals, Dawn (arguably *better* on mobile — the wave crossing a hand-held screen is more intimate), all content, the recruiter path.
- **Touch targets:** 44px minimum; the contact email gets far more — it's the most important tap on the site.
- **Type:** the fluid clamp scale handles continuity; display lines stay ≤14ch so statements never wrap into paragraphs.
- **Layout shifts by width:** Fuel's grid: 1-col → 2 → 3. Story keeps a single reading column at every width (prose never multi-columns). Home's hero: stacked → side-by-side at `md`.
- **The tablet question:** no bespoke tablet design — 640–1024px interpolates the mobile composition with more air. Bespoke tablet layouts are maintenance debt for a device class that behaves like a large phone.
- **Landscape phones / short viewports:** hero uses `svh` so the CTAs stay in the first view even with browser chrome visible.

---

## 13. 3D usage

**Depth is light, not geometry** (DESIGN-LANGUAGE §10 — reaffirmed at the experience layer):

- The perceived depth stack is entirely lighting: Drift gradients (farthest) → grain → surface elevation (warmer = higher) → content → under-glows → cursor light (nearest). Parallax between layers ≤8px, scrub-tied.
- The Fuel card tilt (≤3°) is the maximum physical object in v1.
- **No WebGL in v1** — a conviction, not a cutback. The earned-moment criteria for v2+ stay locked (expresses ignition better than light can; lazy, desktop-only, post-LCP; full meaning-parity fallback; survives "would visitors remember ours?"). If in doubt, no — and it is in doubt.

**Expected effect on the visitor:** they describe the site as "atmospheric" or "deep" without being able to point at a 3D feature. That's depth done at 0KB.

---

## 14. Sound usage

**Silence, and proud of it.** The web is browsed muted; one uninvited sound erases an hour of accumulated premium. The site's "audio design" is metaphorical: the *rhythm* of the scroll beats, the *quiet* of the proof ledger, the *crescendo* of Philosophy, the *rest* of the final invitation. If v2 ever revisits sound, it is opt-in behind a visible toggle, off by default, ≤2 micro-sounds (Dawn, the spark), never ambient music. The bar to clear: would the sound survive being described in a tweet without sounding gimmicky? Nothing proposed so far has.

---

## 15. Accessibility — the floor is load-bearing

Not a compliance pass — these are design decisions already woven through every section above, collected:

- **Contrast:** functional text ≥4.5:1, large text/UI ≥3:1, focus indicators ≥3:1 — both themes, verified per token pair (the spec's `ember-text` exists precisely because Daylight's ember fails small-text contrast; the system already absorbs this).
- **Reduced motion is a parallel design, not a fallback:** Reveals → 200ms fades; sweeps → final state; Drift → static warm regions; Dawn → 300ms crossfade; cursor light → off; transitions → instant. Every narrative beat, every meaning, fully present. A reduced-motion visitor gets a *calmer* site, not a lesser one.
- **Keyboard:** skip-link first in DOM; visible 2px ember focus ring everywhere; nav, disclosure (`earlier`), toggle, and overlay menu fully operable; focus trapped in the mobile menu while open, returned to the trigger on Settle; anchor targets (`#philosophy`) receive focus so screen-reader and keyboard users land where sighted users look.
- **Screen readers:** semantic landmarks (header/nav/main/footer); one `h1` per page; the ledger as real lists; the theme toggle announces state ("Daylight theme, currently Night"); Dawn is visually spectacular and *semantically silent* (a class change — no live-region noise); decorative layers (grain, drift, glow, illustration) `aria-hidden` with the hero image given one careful alt text describing the figure and its light.
- **Color independence:** every state readable without color — active nav has the spark-dot, links are underlined, focus has geometry.
- **Touch:** 44px minimum targets; no hover-gated information anywhere (§8's parity law).
- **Cognitive load:** one idea per viewport on narrative pages; utility pages dense but uniform; no autoplaying anything; no time-limited anything; visitor's scroll speed sovereign at all times.

---

## 16. What was cut (the complexity ledger)

Every removal is a design decision with a reason, recorded so nobody "improves" these back in later:

| Cut | Why |
|---|---|
| Preloader / percentage counter | Arrival is the brand; waiting is the anti-brand. |
| Full-screen page-transition curtains | A preloader in a costume (§0.1). |
| Scroll progress bar | A promise of tedium; the ember drift and chapter markers carry orientation. |
| Custom cursor replacement | Breaks selection and affordances; trend cosplay. |
| Scroll-jacking / snap-scrolled narrative | Visitor's scroll speed is sovereign (brief §6.2.3). |
| Sound in v1 | §14. |
| WebGL / 3D runtime in v1 | §13; depth via light at 0KB. |
| Contact form | Friction + backend for zero gain; the email is the CTA. |
| Per-entry Now pages / clickable ledger rows | Promises depth that doesn't exist; the ledger is the unit. |
| Hide-on-scroll header | Saves 56px, costs orientation. |
| Re-triggering reveals on scroll-up | A story told twice is a story doubted (§7.4). |
| Tag filters / search on Now & Fuel | Chrome signaling self-importance at this content scale. |
| "Coming soon" nav items for /work, /writing | A broken promise pinned to every page. |
| Bespoke tablet layout | Maintenance debt for a large phone. |
| Konami-style hidden easter eggs | The 404 and the `try daylight` line are the wit budget; more is wackiness (brand guardrail §1.3). |

---

## 17. The experience coherence test

Before any screen ships, alongside DESIGN-LANGUAGE's five checks, the experience adds four:

1. **The flick test:** scroll any narrative page at maximum speed — is every beat still legible, nothing broken, nothing waiting for you? (Skimming is a supported path, not a failure mode.)
2. **The mute-and-still test:** with reduced motion on, does every page still deliver its full meaning and emotional arc?
3. **The one-performer test:** at any scroll position, is at most one thing performing?
4. **The retelling test:** could a visitor describe the theme switch to a friend in one sentence that makes the friend want to visit? (If Dawn ever needs explaining, it has failed.)

---

*The pre-build package is now complete: CREATIVE-BRIEF (strategy) → DESIGN-LANGUAGE (visual language) → DESIGN-SPEC (tokens, components, wireframe) → CONTENT (final copy) → EXPERIENCE (this document — the site in time). Remaining before build: socials list, hello@ashik.co confirmation, hero illustration production (spec §2.5). Everything else is decided.*
