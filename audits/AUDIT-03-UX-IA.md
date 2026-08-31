# AUDIT 03 — UX & Information Architecture

**Subject:** Ashik.co (Astro 5 static site), branch `motion-redesign`, working tree as built
**Method:** Pre-captured screenshots at 1440×900 / 834×1112 / 390×844 for all 6 pages; independent headless Chrome (CDP) for interaction, scroll, theme, focus, tap-target, no-JS, reduced-motion and a 14-width viewport sweep (320 → 1920).
**Discipline:** The adversarial test below was written from the rendered site **before** `CREATIVE-BRIEF.md`, `EXPERIENCE.md` or `CONTENT.md` were opened. The intent docs were read afterwards, only to measure the gap.
**Date:** 2026-08-31

---

## 1. Executive Summary

Ashik.co is a well-made site with a hole in the middle of it.

The craft is real and measurable. Zero horizontal overflow at every width from 320px to 1920px. The hero CTAs sit inside the first viewport at all 14 tested widths. Every focusable element carries a visible `2px solid #FF6B2B` focus ring. The theme toggle works, persists to `localStorage`, and survives navigation to all four interior pages with no flash of the wrong theme (measured at 90ms post-navigate). With JavaScript disabled the homepage still renders 314 words and both CTAs. Native scroll is never hijacked. Cards that are not links do not pretend to be. This is a builder who finishes things.

The hole is that **the site is 100% claim and 0% evidence, and it never says the man's name.**

At no viewport, on no page, above any fold, does the rendered page display "Ashik" to a human eye. The name lives in `<title>`, in JSON-LD, in three `aria-label`s, and in the footer copyright — 9.9 screen-heights down the homepage. The logo reads `ADC`. A first-time visitor arriving from a shared link learns a positioning statement before they learn a person.

The second failure is structural. `/fuel` and `/now` contain **zero outbound links in `<main>`** (measured). `/now` is the destination of the site's single most emphasised control — the primary hero CTA "What I'm doing now →". The site's loudest invitation therefore routes visitors into a terminal page with no path to Contact, no path back into the narrative, and 144 words of content dated **JULY 2026** on a page that promises "Updated monthly. No retroactive edits." As of today that promise is a month in arrears, and the footer telemetry (`last updated: 2026-07`) publishes the shortfall on every page.

The third failure is economic. The homepage spends **10.02 viewport-heights of scroll to deliver 246 words** — roughly 24 words per screen. Five pinned "beats" each occupy `175vh` (`src/components/Section.astro:79`), a figure `EXPERIENCE.md:170` specified as "96–192px clearance". The shipped implementation is 8–16× the spec. Under `prefers-reduced-motion: reduce` the document height is unchanged at 9,019px, so the calmer experience the docs promise is not delivered.

What the site does exceptionally well is *voice*. `/story` is 552 words of genuinely good first-person writing. `/fuel` inverts the usual media-card hierarchy so the opinion is the headline and the book title is the footnote — a real idea, well executed. The convictions are arguable rather than platitudinous. Any reader who gives this site five minutes will conclude that a thoughtful person wrote it.

They will not be able to conclude that he ships. FinTrack is named six times across the site and is never linked, screenshotted, dated, or described beyond a single clause. There are no socials, no GitHub, no LinkedIn, no CV, no location. `src/data/site.ts:6-8` documents this as a deliberate choice ("unpublished truth beats published placeholders") — an honourable instinct that, in combination with a deferred `/work` section, leaves the site with no verification layer of any kind.

`CREATIVE-BRIEF.md:12` opened by naming this exact risk: *"at launch, the site is 100% claims and 0% evidence."* It prescribed `/now` as the load-bearing credibility page. `/now` shipped as a 144-word dead end with a stale date. The site's own strategy document predicted its own principal failure and the build did not close it.

**Overall: 5.3 / 10.** Excellent execution of a brief that has an unclosed hole in it, plus one large self-inflicted scroll-economics wound.

---

## 2. UX Scorecard

| Dimension | Score | One-line justification |
|---|---|---|
| **Clarity** | 5 / 10 | The *claim* lands in under 2 seconds. The *person* never does — no name on screen, no proof anywhere. |
| **Navigation** | 6 / 10 | Five items, persistent, correct `aria-current`, working anchors, escape-routed 404. Two of five labels are opaque; nav hides below 1024px. |
| **Information Architecture** | 5 / 10 | Right number of pages, sensible grouping — but two of five are terminal, and the proof layer has no home. |
| **Interaction Design** | 6 / 10 | Focus rings, theme persistence, honest affordances, graceful no-JS. Undermined by 17px tap targets and onward links that dim to 27% while on screen. |
| **Cognitive Load** | 4 / 10 | 246 words / 10 screens. ~70% of a typical transition viewport carries no content. Competing terminal CTAs. |
| **Mobile UX** | 5 / 10 | Menu works, nothing overflows, cards read well — but the 3D canvas draws through the hero paragraph and every inline link is 17px tall. |
| **Responsive UX** | 8 / 10 | Zero overflow 320→1920; CTAs above the fold at every width; grid steps 1→2→3 cleanly. Only the 1024px nav breakpoint is questionable. |
| **User Journey Completion** | 3 / 10 | Only the "curious reader" journey completes. The primary CTA terminates in a dead end. Recruiter, client and investor journeys cannot complete at all. |

**Weighted overall: 5.3 / 10**

---

## 3. Adversarial Test

*Written from the rendered site alone, before opening any intent document.*

### After 5 seconds
> Someone builds AI products and intends to build AI companies. He is a "Lead Business Analyst by title, product builder by practice" and is building something called FinTrack.
>
> **I do not know his name.** The logo says `ADC`. I would have to look at the URL bar to guess "Ashik".
>
> There is a wireframe race car on a dark track. I do not know why. The single most visually prominent control on the page after the headline is a pill labelled `Night / Daylight`, which is a display preference, not information about him. The nav offers Home, Story, Now, Fuel, Contact — I do not know what "Fuel" or "Now" contain.
>
> *Verdict: I have received a claim, not met a person.*

**Evidence:** `desktop-home-0.png`, `mobile-home-0.png`. Measured: the string "Ashik" appears in the rendered homepage only inside `<title>`, JSON-LD, three `aria-label`s and the footer copyright.

### After 30 seconds
> I scroll. `01 — WHO`: he turns business problems into software people use, works with AI as a collaborator, and wants a company. `02 — WHAT I BELIEVE`: software should reduce thinking.
>
> This is a manifesto site. Three screens in I have read roughly 90 words, all of them abstractions. The car is still driving. Large parts of each screen carry nothing but the animation. I still do not know his name, employer, output, or whether he is available.
>
> *Verdict: articulate; unverifiable.*

**Evidence:** `desktop-home-1/2/3.png`. Measured: beat 0 begins at 1.3 screen-heights, beat 1 at 3.0.

### After 2 minutes
> The homepage ends after ten screen-heights and about 250 words, on an email address.
>
> `/story` is the best thing here — 552 words, five chapters, well written, with an actual arc: analyst → product thinker → AI collaborator → FinTrack → founder. But there is not one company name, date, team size, metric, screenshot, or link in it.
>
> `/now` says **JULY 2026** and claims to be updated monthly. It is August. `/fuel` is books, places and films — charming, and about his taste rather than his work.
>
> *Verdict: I believe he thinks well. I have no reason yet to believe he builds.*

**Evidence:** `desktop-story-0..5.png`, `desktop-now-0.png` (`JULY 2026`), `src/data/site.ts:23`. Measured page weights: home 246 words, story 552, fuel 193, now 144, contact 60.

### After 5 minutes
> `/contact` is one headline, one paragraph, one email address and a witty nudge. No LinkedIn, no GitHub, no X, no CV, no location, no timezone, no response expectation.
>
> `/fuel` and `/now` have no links out at all. The hero's primary button sent me to `/now`, which is a cul-de-sac. FinTrack — named on four of five pages — is never linked or shown.
>
> *Verdict: this is the site of a writer positioning himself as a pre-founder. The evidence layer is entirely absent. Hiring: I could not evaluate him. Investing: there is nothing to look at. Collaborating: I would email and hope.*

**Evidence:** measured link inventory — `/fuel` `<main>` outbound links: 0. `/now`: 0. `/story`: 1. `/contact`: 1 (mailto).

### The gap

| The rendered site says | The intent docs say | Gap |
|---|---|---|
| Name never appears on screen | `CREATIVE-BRIEF.md:130` — *"within one viewport of arrival they must get **name**, identity line, current focus, and a route to Now and Contact"* | 4 of 5 delivered. The name is absent — and `CONTENT.md:11-20`, the hero spec itself, contains no name line. This is a **source defect, not an implementation slip**. |
| No socials anywhere | `CONTENT.md:184` — *"Socials: `[NEED: list to publish — LinkedIn? X? GitHub?]`"*; `CONTENT.md:195` — footer should carry socials; `CREATIVE-BRIEF.md:253` — JSON-LD `sameAs: socials` | An unresolved content TODO shipped as a permanent omission. Shipped JSON-LD has no `sameAs`. |
| `/now` = 144 words, dated JULY 2026, zero links out | `CREATIVE-BRIEF.md:12-14` — *"the Now page becomes the load-bearing credibility page… recruiters and founders trust dated specificity"* | The brief correctly identified the proof problem as *"the biggest risk in this project"* and named the fix. The fix shipped stale and terminal. |
| Full WebGL/canvas 3D scene on every viewport including mobile | `CREATIVE-BRIEF.md:0.3` — *"Zero WebGL in v1"*; `:247` — *"no WebGL/heavy animation runtime in v1"* under a heading marked **non-negotiable** | Direct reversal of an explicit, twice-stated decision. |
| Beats occupy `175vh` each; homepage = 10.02 screens | `EXPERIENCE.md:170` — *"each beat occupies comfortable statement-space (96–192px clearance)"* | Shipped spacing is 8–16× spec. Root cause of the scroll economics. |
| `prefers-reduced-motion` → document still 9,019px | `EXPERIENCE.md:329` — *"Reduced motion is a parallel design, not a fallback… A reduced-motion visitor gets a calmer site, not a lesser one"* | Reveals correctly become instant, but the 10-screen scroll cost is unchanged. |
| `/work`, `/writing` absent, no placeholder nav | `EXPERIENCE.md:73` — reserved slots must not render until they have content | **Correctly honoured.** Credit. |

**The core finding of this audit:** the intent docs are unusually self-aware — `CREATIVE-BRIEF.md` opens by naming the proof problem as the project's biggest risk. The shipped site is a faithful, high-craft execution of the *aesthetic* half of that brief and a non-execution of the *evidentiary* half. The site does not fail because nobody thought about this. It fails at exactly the point its own author predicted it would.

---

## 4. Journey Analysis

| # | Journey | Entry | Goal | Friction / confusion | Successful path? | Missing | Ideal next action |
|---|---|---|---|---|---|---|---|
| J1 | **New visitor** | `/` from a shared link | "Who is this?" | No name on screen; `ADC` mark is not decoded anywhere; 10 screens for 246 words | **Partial** — gets the claim, not the person | Name, face, one line of context | Add name to hero; cut beat dwell |
| J2 | **Professional contact** (met at an event, checking him out) | `/` or `/story` | Confirm role, employer, credibility | "Lead Business Analyst by title" names a role but no organisation; `/story` names no company | **Partial** | Employer, tenure, LinkedIn | Add a factual identity line + LinkedIn |
| J3 | **Potential collaborator** | `/story` → `/now` | See what he's building, judge fit | FinTrack never linked or shown; `/now` is a dead end (0 outbound links); date is stale | **Fails at the last step** | FinTrack link/screenshot; a route from `/now` → `/contact` | Add CTA to `/now`; ship a FinTrack detail |
| J4 | **Potential client** | `/` → `/contact` | "Can he do this for me? What does engaging look like?" | Site explicitly disclaims being a hire-me page; contact offers one mailto; no services, no availability, no rate signal | **Fails** | Any statement of what he takes on | Add one line on `/contact` about what he'll respond to |
| J5 | **Recruiter / employer** | `/` (30s budget) | Name → role → proof → contact | Name absent above fold; no CV; no socials; no dated shipped work; `/now` entries have no outcomes | **Fails** | Name, CV or LinkedIn, dated shipped items | Restore the brief's own §0.1 fix: `/now` as dated proof-of-work |
| J6 | **Founder / operator** (peer) | `/story#philosophy` | "Does this person think well?" | Anchor works correctly (lands at `rectTop: 88`); convictions are genuinely arguable | **Succeeds** | — | Give `/story` an onward link to `/contact` |
| J7 | **Reader interested in ideas** | `/story` or `/fuel` | Good writing, taste signals | `/fuel` is a dead end; nothing to subscribe to; no writing archive | **Mostly succeeds, then stops** | Any continuation — a `/writing`, a feed, a follow | Add "more like this" from `/fuel` |
| J8 | **Discovering a project** (heard "FinTrack") | Search → `/` | Learn what FinTrack is | Named 6× site-wide; one-clause description; no link, image, status, or waitlist | **Fails** | A FinTrack page or external link | Ship a FinTrack section on `/now` at minimum |

**Six of eight journeys fail or stall.** The two that succeed (J6, J7) are the two that only require reading.

---

## 5. Critical UX Problems

---

### **UX-01 — The visitor never learns his name**

- **Evidence:** `desktop-home-0.png`, `tablet-home-0.png`, `mobile-home-0.png` — hero shows `ADC` mark, headline, sub-line, two CTAs, scroll cue; no name. Measured across the rendered homepage, "Ashik" occurs only in `<title>`, JSON-LD `Person`, three `aria-label`s, and the footer copyright at document offset 8,910px (**9.9 screen-heights** from the top). `src/pages/index.astro:32-54` — hero markup contains no name. `CONTENT.md:11-20` — the hero spec itself omits it.
- **Affected journey:** J1, J2, J5 (all first-impression journeys)
- **Severity:** **Critical**
- **Impact:** Every social/DM/QR arrival — the dominant referral pattern for a personal site — begins without the subject's identity. Recall, word-of-mouth and search-name association all break. `CREATIVE-BRIEF.md:130` states the name is a first-viewport requirement; it is the one requirement of five that is missing.
- **Recommendation:** Add a mono eyebrow above the H1: `ASHIK DINESH CHEMBRA · AI PRODUCT BUILDER`. Costs one line, breaks nothing, and satisfies the brief's own recruiter-path rule.
- **Effort:** Trivial (<1h) · **Confidence:** High

---

### **UX-02 — The primary CTA lands on a dead end**

- **Evidence:** Measured `<main>` outbound link counts — `/now`: **0**; `/fuel`: **0**; `/story`: 1; `/contact`: 1. The hero's primary button (`src/pages/index.astro`, `.btn-primary`) targets `/now`. `desktop-now-1.png` shows the page terminating in the footer with no CTA. `EXPERIENCE.md:36` confirms `/now` is the intended primary destination.
- **Affected journey:** J3, J5, J8
- **Severity:** **Critical**
- **Impact:** The site's loudest control routes visitors into a terminal page. A recruiter or collaborator who follows the intended path arrives at 144 words, finds no next step, and leaves. This is a conversion break on the primary funnel, not a polish issue.
- **Recommendation:** Add a closing block to `/now` and `/fuel`: one quiet link to `/contact` and one lateral link (`/now` → `/story`, `/fuel` → `/story`). Two lines of markup each.
- **Effort:** Trivial (<1h) · **Confidence:** High

---

### **UX-03 — The proof layer does not exist**

- **Evidence:** No `/work`, no `/writing`, no case study, no screenshot, no external link anywhere on the site except `mailto:`. FinTrack is named on `/`, `/story`, `/now` and `/contact` and is never linked or shown. `/now` entries carry no outcomes, dates or artefacts. `src/data/site.ts:6-8` documents socials as deliberately withheld. `CREATIVE-BRIEF.md:12` — *"You have a proof problem, and it's the biggest risk in this project."*
- **Affected journey:** J3, J4, J5, J8
- **Severity:** **Critical**
- **Impact:** Four of eight journeys cannot complete. The site can persuade a reader that its author writes well and cannot offer a single verifiable fact about what he has built. For a stated audience of recruiters and future collaborators this is the difference between a portfolio and an essay.
- **Recommendation:** Two options, in preference order. (a) Convert `/now` into the dated proof ledger the brief specified — each entry gets a date, an outcome and, where possible, a link. (b) If FinTrack cannot be shown, publish one honest artefact: a screenshot, a spec excerpt, or a "what I learned building it" note. Restore socials — an unverified LinkedIn is worth more than a principled absence.
- **Effort:** Medium (1–3 days content) · **Confidence:** High

---

### **UX-04 — Scroll economics: 246 words over 10 screen-heights**

- **Evidence:** Measured at 1440×900 — `docHeight: 9019px`, `innerHeight: 900px` = **10.02 screens**; `<main>` word count **246**. Five beats at 1,575px each (`--beat-dwell: 175vh`, `src/components/Section.astro:79`), word counts 36 / 56 / 34 / 42 / 32. Beat positions: 1.3, 3.0, 4.8, 6.5, 8.3 screen-heights; footer at 9.9. Mobile 390×844: 8,530px = **10.1 screens**. `EXPERIENCE.md:170` specifies "96–192px clearance" per beat.
- **Affected journey:** All. Most acutely J5 (30-second budget) and mobile visitors.
- **Severity:** **High**
- **Impact:** Reaching the final invitation requires 8.3 screen-heights of scrolling for ~215 words of prior content. On a phone that is roughly 25–30 thumb-flicks to reach an email address. The brief describes Home as *"the trailer that samples all four in one scroll"* (`CREATIVE-BRIEF.md:137`) — one scroll became ten.
- **Recommendation:** Reduce `--beat-dwell` from `175vh` to `100–110vh`. This alone takes the homepage from ~10 screens to ~6 and preserves the pinned-beat rhythm entirely.
- **Effort:** Trivial (one token) · **Confidence:** High

---

### **UX-05 — Onward links dim to ~27% while still on screen**

- **Evidence:** Effective-opacity sweep at 120px intervals across the full homepage (61 samples). The most-visible `[data-reveal]` element drops to **0.27** at `scrollY 3780` and **0.30** at `scrollY 5340`. `dip-y3780.png` and `dip-y5340.png` show the result: the beat headline clipped under the fixed 72px header, the body copy and the beat's only onward link (`all five convictions →`, `the full ledger →`) rendered at roughly a quarter strength, and the lower ~70% of the viewport carrying only the ambient 3D scene.
- **Affected journey:** J1, J3, J6, J7
- **Severity:** **High**
- **Impact:** Each beat carries exactly one onward link, and that link is at its faintest precisely when a scrolling user has finished reading and is deciding whether to click. The crossfade is a genuine crossfade — the screen is never blank — but it systematically de-emphasises navigation at the decision moment. `EXPERIENCE.md:366` defines a "flick test" the current build does not pass.
- **Recommendation:** Exempt `.link-quiet` / `.beat-more` from the scroll-linked opacity ramp, or floor the outgoing beat at ~0.6 opacity. Alternatively, reducing `--beat-dwell` (UX-04) shortens the dim window substantially.
- **Effort:** Small (2–4h) · **Confidence:** High

---

### **UX-06 — The 3D scene draws through the body copy on mobile**

- **Evidence:** `mobile-home-0.png` — the wireframe car and its track lines cross the entire hero paragraph ("Lead Business Analyst by title…"), with lines passing through the words. `mobile-home-3.png` — same on the `02 — WHAT I BELIEVE` paragraph. `home-reduced-motion-y3000.png` at 1440×900 shows the car body sitting behind "Every screen that asks a question…". Quantified proxy: PNG-compressed size of the hero paragraph's exact bounding box is **1.58×** larger with the canvas visible than with it hidden on mobile (58,232 vs 36,962 bytes), **1.24×** on desktop — i.e. substantially more visual complexity behind the text on the smaller screen, where there is least room to escape it.
- **Affected journey:** All mobile journeys
- **Severity:** **High**
- **Impact:** The sub-line is where the visitor's only concrete information lives — job, FinTrack, trajectory. On a phone it competes with an animated wireframe. This inverts the site's own conviction ("Software should reduce thinking, not increase it").
- **Recommendation:** Below 768px, constrain the canvas to the region beneath the copy block, or apply a scrim / opacity reduction to the canvas behind text bounds. Do not remove the scene — it is the site's signature.
- **Effort:** Small (2–4h) · **Confidence:** High

---

### **UX-07 — `/now` is stale, and the site publishes the fact**

- **Evidence:** `src/data/site.ts:23` `stamp: 'JULY 2026'`; `:25` `code: '2026-07'`. Rendered on `/now` (`desktop-now-0.png`), in homepage beat 03 (`desktop-home-5.png`), and in the footer of every page as `last updated: 2026-07`. The page's own subtitle reads *"A dated ledger of what I'm actually doing. Updated monthly. No retroactive edits."* Today is 2026-08-31.
- **Affected journey:** J3, J5, J8
- **Severity:** **High**
- **Impact:** A page whose entire value proposition is freshness, one month behind its own promise, with the shortfall stamped into the footer of all six pages. This converts the site's single credibility mechanism into a credibility liability. Any visitor who reads the promise and then the date learns something unintended.
- **Recommendation:** Update the stamp, or soften the claim to "updated when there's something to report". A precise promise kept is worth more than an ambitious one missed.
- **Effort:** Trivial · **Confidence:** High

---

### **UX-08 — Inline links are 17px tall on mobile**

- **Evidence:** Measured at 390×844. Every `.link-quiet` renders at **17px height**: `the full story` (131×17), `all five convictions` (180×17), `the full ledger` (139×17), `what feeds the work` (172×17), `hello@ashik.co` (113×17), `the story continues in the ledger` (285×17). On `/404`, `home` (51×21) and `what I'm doing now` (164×21). The WCAG 2.1 AA target-size guidance and every mobile HIG call for ≥44px. By contrast the header menu button measures 56×44 — correct.
- **Affected journey:** All mobile journeys; most acutely J1 and J7, whose only forward motion runs through these links.
- **Severity:** **High**
- **Impact:** On the homepage these five links are the *entire* onward-navigation vocabulary below the hero. Each is 39% of the recommended tap height. Mis-taps land on inert background.
- **Recommendation:** Add `padding-block: 14px` + `display: inline-block` to `.link-quiet` (`src/styles/base.css:206`) under a mobile media query. Visual appearance unchanged; hit area triples.
- **Effort:** Trivial (<1h) · **Confidence:** High

---

### **UX-09 — Nav collapses to a hidden menu below 1024px**

- **Evidence:** Viewport sweep — `navVisible: false` and `menuBtnVisible: true` at 320, 360, 375, 414, 480, 640, 768, 834, 900; `navVisible: true` from 1024 up. `src/components/Header.astro:319` — `@media (min-width: 1024px)`. `tablet-home-5.png` (834px) shows only the `Night / Daylight` pill and the word `menu`.
- **Affected journey:** J1, J2, J5, J7 on tablets, landscape phones, split-screen and small laptop windows
- **Severity:** **Medium**
- **Impact:** Five short labels ("Home Story Now Fuel Contact" ≈ 310px of text) are hidden across a 704px-wide band of viewports where they would fit comfortably. At 834px the header devotes more pixels to a theme preference than to the entire site structure — a priority inversion visible in `tablet-home-5.png`.
- **Recommendation:** Lower the breakpoint to 768px. Below that, consider swapping the header priority so navigation outranks the theme pill.
- **Effort:** Trivial · **Confidence:** High

---

### **UX-10 — Two of five nav labels are undecodable before clicking**

- **Evidence:** Nav renders `Home · Story · Now · Fuel · Contact`. "Fuel" is explained only *after* arrival, by the `/fuel` sub-line ("The work is downstream of the inputs…", `desktop-fuel-0.png`). "Now" is a known personal-site convention (nownownow.com) but is not general vocabulary. No `title` attributes, no hover descriptions, no menu descriptions — the mobile overlay (`mobile-menu-open.png`) shows bare lowercase words with `01–05` numerals.
- **Affected journey:** J1, J5, J7
- **Severity:** **Medium**
- **Impact:** Discoverability tax on 40% of the nav. `CREATIVE-BRIEF.md:33` anticipated this — *"If 'Fuel' feels too clever, 'Off-screen' or plain 'Interests' work; but Fuel connects to the brand metaphor, and I'd fight for it."* The metaphor is coherent and the label is opaque; both are true. A 30-second recruiter will not spend a click to find out.
- **Recommendation:** Keep the labels (they are part of the voice) but add a mono descriptor in the mobile menu overlay, where there is 50% unused vertical space: `fuel — books, places, films`. Costs nothing on desktop.
- **Effort:** Small · **Confidence:** Medium

---

### **UX-11 — `/contact` cannot support a professional decision**

- **Evidence:** `desktop-contact-0.png` — 60 words total, one `mailto:hello@ashik.co`, no socials, no CV, no location, no timezone, no response-time expectation, no statement of what he takes on. `CONTENT.md:184` shows socials as an unresolved `[NEED]`. Shipped JSON-LD omits `sameAs`. Page height 937px — the shortest on the site.
- **Affected journey:** J2, J4, J5
- **Severity:** **Medium-High**
- **Impact:** A recruiter cannot verify employment history. A client cannot judge scope or availability. A collaborator has no second channel. The headline — *"The best time to know a founder is before the company exists"* — reframes the page rather than helping anyone act on it.
- **Recommendation:** Add LinkedIn and GitHub (or state plainly that they are intentionally absent). Add one line on what he responds to. The witty nudge already gestures at this — make it concrete.
- **Effort:** Trivial (content decision, not code) · **Confidence:** High

---

### **UX-12 — Reduced-motion is not the promised parallel design**

- **Evidence:** With `prefers-reduced-motion: reduce` emulated, `docHeight` remains **9,019px / 10 screens** — identical to the default. Reveals do resolve correctly. `home-reduced-motion-y3000.png` shows content revealed and the canvas still rendering behind the paragraph. `EXPERIENCE.md:329` — *"Reduced motion is a parallel design, not a fallback… a calmer site, not a lesser one."*
- **Affected journey:** All, for motion-sensitive visitors
- **Severity:** **Medium**
- **Impact:** The visitor who asks for less motion receives the same ten screens of scrolling and the same animated 3D scene, with the transitions removed. That is a *lesser* version of the experience, which is precisely what the doc forbids.
- **Recommendation:** Under `reduce`, collapse `--beat-dwell` to `100vh` and freeze the canvas to a static frame.
- **Effort:** Small (2–4h) · **Confidence:** High

---

### **UX-13 — Every `<h2>` on the site is screen-reader-only**

- **Evidence:** Measured per page — `/`: 5 `h2`, 5 `sr-only`. `/story`: 2 / 2. `/fuel`: 3 / 3. Visible structure is carried entirely by `.kicker` elements in small monospace caps (`01 — WHO`, `02 — WHAT I BELIEVE`, `CH. 01 — THE PROBLEM HABIT`).
- **Affected journey:** J5, J7 (scanners)
- **Severity:** **Medium** (UX framing; the accessibility dimension belongs to another audit)
- **Impact:** The document outline is correct and the *visual* outline is a set of ~11px monospace labels. A visitor scanning at speed has no typographic waypoints — the large display text is body copy, not headings, so scanning gives no hierarchy to grab.
- **Recommendation:** Promote the kickers visually — larger, higher contrast — or let one display line per beat serve as a visible heading.
- **Effort:** Small · **Confidence:** Medium

---

### **UX-14 — The homepage's closing moment has a competing CTA**

- **Evidence:** Beat 05 (`home-y8119-bottom.png`) presents, in order: the display headline, `hello@ashik.co` as a large link, a mono nudge, and then `try daylight` — a *theme toggle styled as a link* — in the terminal CTA position. Measured: at maximum scroll (`scrollY 8119`) the email link's effective opacity is **0.78**; it never reaches full strength at rest.
- **Affected journey:** J2, J3, J4
- **Severity:** **Medium**
- **Impact:** After 8.3 screens of scrolling, the site's one conversion moment shares its slot with a display preference — and the conversion element is the dimmer of the two states. `EXPERIENCE.md:25` argues for `try daylight` as a once-only invitation, which is defensible; placing it *below* the email in the final beat is not.
- **Recommendation:** Move `try daylight` above the email, or into the footer. Ensure the email reaches opacity 1 at the page's resting scroll position.
- **Effort:** Trivial · **Confidence:** Medium-High

---

### **UX-15 — Desktop uses roughly half its width on three of five pages**

- **Evidence:** `/story`, `/now` and `/fuel` place the H1 with an **8%** right gutter but set body copy at **49% of viewport width** (measured at 1440px: paragraph width 708px at 21px type). `desktop-story-0.png` through `desktop-story-5.png` show the right half of every screen empty. `desktop-now-0.png` shows a full-width rule under content that occupies the left 60%.
- **Affected journey:** J5, J6, J7 on desktop
- **Severity:** **Low-Medium**
- **Impact:** Generous measure is a legitimate reading-page choice and 708px/21px lands around 75–85 characters — at the upper edge of comfortable. The cost is that `/story`'s 552 words stretch to 6.7 screens when they would fit in ~4. Combined with UX-04 this compounds into a site that feels much longer than it is.
- **Recommendation:** Cap the reading measure at ~65ch and use the recovered vertical space to shorten the page. Speculative, low confidence: the empty right column would host a chapter progress rail well — `/story` currently has no progress affordance on desktop (mobile shows `ch. 01 / 05`, `mobile-story-0.png`; desktop does not).
- **Effort:** Small · **Confidence:** Medium

---

## 6. Quick Wins

Ordered by impact ÷ effort. The first four are under a day combined and close two Critical findings.

| # | Change | Fixes | Effort |
|---|---|---|---|
| QW-1 | Add a mono eyebrow above the H1: `ASHIK DINESH CHEMBRA · AI PRODUCT BUILDER` | **UX-01** | 15 min |
| QW-2 | Add a closing link block to `/now` and `/fuel` (→ `/contact`, → `/story`) | **UX-02** | 30 min |
| QW-3 | `--beat-dwell: 175vh` → `110vh` (`src/components/Section.astro:79`) — homepage drops from ~10 to ~6 screens | **UX-04**, eases UX-05 | 5 min + QA |
| QW-4 | `padding-block: 14px; display: inline-block` on `.link-quiet` below 768px | **UX-08** | 20 min |
| QW-5 | Update `now.stamp` / `now.code` (`src/data/site.ts:23-25`), or soften the "updated monthly" claim | **UX-07** | 10 min |
| QW-6 | Nav breakpoint `1024px` → `768px` (`src/components/Header.astro:319`) | **UX-09** | 10 min |
| QW-7 | Publish LinkedIn + GitHub on `/contact`, footer and JSON-LD `sameAs` | **UX-11** | 20 min |
| QW-8 | Exempt `.link-quiet` from the scroll-opacity ramp | **UX-05** | 1–2 h |
| QW-9 | Canvas scrim or bounded canvas region behind hero copy below 768px | **UX-06** | 2–4 h |
| QW-10 | Move `try daylight` above the email in beat 05 | **UX-14** | 10 min |

---

## 7. Structural Problems

These are not fixable by tuning tokens.

**S-1 — The site has no evidence tier, and the IA has nowhere to put one.**
`CREATIVE-BRIEF.md:14` instructed: *"design the information architecture so Projects and Writing slot in later without a redesign (reserved nav space, URL structure, card components…)"*. The card components exist and are good (`/fuel` proves it — 11 cards, clean 1→2→3 column response across 320–1920). The URL space is unused. The nav has five items and no held slot. Every visitor question that requires proof — J3, J4, J5, J8 — terminates at a page that was designed to answer a different question. This is the site's defining structural gap and no amount of copy tuning closes it.

**S-2 — Home duplicates the interior pages rather than routing to them.**
Beats 03 and 04 reproduce condensed versions of `/now` and `/fuel` (the three ledger rows in `desktop-home-5.png` are the same three entries that open `/now`; beat 04's three cards are drawn from `/fuel`'s eleven). The trailer metaphor justifies sampling, but the interior pages then add only 3 more ledger rows and 8 more cards. A visitor who scrolls Home has seen most of `/now` and a third of `/fuel`. Two of the five pages are therefore thin by construction, which is why they became dead ends — there was nothing left to link onward *to*.

**S-3 — The scroll narrative and the recruiter path are in direct conflict, and the narrative won.**
`CREATIVE-BRIEF.md:130` names both and asserts the story is *"the depth layer, never a gate."* In the shipped build the depth layer is 10 screens with one onward link per beat, each of which dims to ~27% during transitions. The 30-second visitor sees hero + beat 01 and leaves. The narrative has not gated the content — but it has priced it at a scroll cost the stated primary audience will not pay.

**S-4 — The name omission originates in the content spec, not the build.**
`CONTENT.md:11-20` specifies the hero as H1 + sub-line + CTAs + scroll cue, with no name. The implementation (`src/pages/index.astro:32-54`) is a faithful rendering of that spec. Fixing this is a content-authority decision, and it should trigger a review of whether other requirements in `CREATIVE-BRIEF.md:130` survived the translation into `CONTENT.md`. At least one other did not: the socials `[NEED]` at `CONTENT.md:184` was never resolved and shipped as an omission that `src/data/site.ts:6-8` then rationalised.

---

## 8. Recommended IA

The existing five-page structure is **sound and should be kept.** `CREATIVE-BRIEF.md:0.2` consolidated eight pages into five and that was the right call — the evidence is that no page here is redundant and no visitor question is split across two pages. The problem is not the shape of the IA; it is that one tier is missing and two leaves are terminal.

**Recommended: keep the five pages, add one, and make every leaf route onward.**

```
ashik.co
├── /              Home — the trailer (reduce to ~6 screens)
│                    + name in hero
├── /story         Narrative + convictions          → /now, → /contact
├── /now           Dated ledger — the proof page    → /work, → /contact
├── /work          NEW. FinTrack + shipped things.  → /now, → /contact
│                    Even one honest entry beats zero.
├── /fuel          Books · places · films           → /story, → /contact
└── /contact       Email + socials + what to write
```

**Changes, in order of necessity:**

1. **Every leaf gets two onward links** — one lateral, one to `/contact`. This alone converts four failing journeys into completable ones and costs an afternoon.
2. **Add `/work`** — the reserved slot the brief specified. It does not need to be impressive; it needs to exist. One page with FinTrack (what it does, why, current state, one screenshot) moves J3, J4, J5 and J8 from *fails* to *partial* immediately. If FinTrack genuinely cannot be shown, `/work` becomes "things I've shipped" with dated entries and no screenshots — still infinitely better than nothing.
3. **Make `/now` the proof page it was designed to be** — dates and outcomes on entries, not just categories. `CREATIVE-BRIEF.md:12` was right that dated specificity beats polished case studies.
4. **Put the name in the hero.** One line.
5. **Halve the homepage scroll cost.** One token.

**Do not** restructure the narrative, rename Story/Fuel/Now, remove the 3D scene, or abandon the beat structure. The voice, the card hierarchy inversion on `/fuel`, the convictions, the theme system and the responsive discipline are the strongest things about this site and none of the findings above require touching them.

---

## Appendix — Measured baseline

| Page | Words in `<main>` | Doc height @1440×900 | Screens | Outbound links in `<main>` |
|---|---|---|---|---|
| `/` | 246 | 9,019px | 10.0 | 8 (6 internal, 1 mailto, 1 theme button) |
| `/story` | 552 | 6,008px | 6.7 | 1 |
| `/fuel` | 193 | 2,047px | 2.3 | **0** |
| `/now` | 144 | 1,605px | 1.8 | **0** |
| `/contact` | 60 | 937px | 1.0 | 1 (mailto) |
| `/404` | 20 | 937px | 1.0 | 3 |

**Verified working (credit where due):** zero horizontal overflow at 320/360/375/414/480/640/768/834/900/1024/1180/1280/1440/1920 · hero CTA inside first viewport at all 14 widths · `2px solid #FF6B2B` focus ring on all 9 tested tab stops including a working skip link · theme toggle persists to `localStorage` and survives navigation to all 4 interior pages with no FOUC (measured at 90ms) · `Escape` closes the mobile menu and returns `aria-expanded="false"` · body scroll locked while menu open · native wheel scrolling unmodified (500px delta → 500px scroll, no easing) · `/story#philosophy` anchor lands correctly clear of the fixed header · JS disabled still renders 314 words and both hero CTAs · `/fuel` cards correctly are not links and do not signal `cursor: pointer` · no `/work` or `/writing` placeholder nav items (per `EXPERIENCE.md:73`).

