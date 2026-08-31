I reviewed **Audit 01**. 

The important thing is that this is **not a site with a broad performance problem**. The score of **83/100** is actually quite strong. Most of the reported issues are either low-impact technical debt or deliberate architectural trade-offs.

The audit identifies **9 findings**, but I would only actively fix **4 now**, conditionally address **1**, and leave **4 alone**.

---

# 1. What I would actually fix

| Finding                                | Decision                | Priority | Why                                                            |
| -------------------------------------- | ----------------------- | -------: | -------------------------------------------------------------- |
| **F-02 Reveal system delaying LCP**    | **FIX**                 |       P0 | Genuine Core Web Vital problem; 300–700ms self-inflicted delay |
| **F-01 Unused `three` dependency**     | **FIX**                 |       P3 | Completely unused; essentially free cleanup                    |
| **F-04 Missing `/_astro/` cache rule** | **FIX**                 |       P2 | Cheap, sensible production hardening                           |
| **F-08 WebGL never idles**             | **FIX**                 |       P1 | Continuous CPU/GPU/battery consumption                         |
| **F-09 Mobile WebGL tier**             | **REASSESS AFTER F-08** |    P2/P3 | F-08 may eliminate most of the concern                         |
| F-03 Font subsetting                   | **OPTIONAL**            |       P3 | Already comfortably within budget                              |
| F-06 Per-frame allocations             | **DEFER**               |       P4 | Real technical debt, insufficient evidence of user impact      |
| F-07 Analytics chunk                   | **IGNORE**              |        — | ~360 bytes; meaningless                                        |
| F-05 Inline CSS                        | **DO NOT FIX**          |        — | Deliberate architecture with a legitimate first-load benefit   |

The biggest mistake would be treating every audit finding as something that needs fixing.

---

# 2. F-02 — Fix this first

### What is happening?

Your reveal animation starts certain elements like this:

```text
opacity: 0
```

Then JavaScript waits for `IntersectionObserver` to detect that the element is visible and adds the class that makes it visible.

That is perfectly reasonable for **below-the-fold content**.

The problem is that some content is **already visible when the page loads**.

The audit specifically identified:

* `/now`
* `/story`
* `/fuel`
* `/contact`

The browser knows the content exists and has downloaded it, but because it is initially `opacity: 0`, it isn't eligible to become the final LCP candidate until the reveal completes.

So you're effectively telling the browser:

> "I have the content ready. Don't count it yet. I'm animating it."

That produces the measured **600–700ms LCP penalty** in the affected cases. 

### Why I agree this needs fixing

**Confidence: 0.98**

This is the strongest finding in the entire audit because:

1. It was actually measured.
2. It was reproduced.
3. The source code explains the behavior.
4. It affects a Core Web Vital.
5. The fix doesn't require changing the design.
6. There is already precedent in `PageIntro.astro` for avoiding reveal animation on important initial content.

### How I would fix it

I prefer the audit's **general solution** over manually removing `data-reveal` from individual elements.

The reveal system should behave like this:

```text
Element already visible at initial load
        ↓
Show immediately
        ↓
No opacity animation
```

while:

```text
Element below viewport
        ↓
IntersectionObserver
        ↓
Reveal animation
```

That makes the component robust as the website evolves.

### Claude Code prompt

**Model:** Sonnet
**Effort:** High
**Chat:** **New chat**
**Parallel:** No — do this first before the other performance changes.

# Fix F-02 — Above-the-Fold Reveal / LCP

You are fixing a verified performance issue identified in:

AUDIT-01-TECHNICAL-PERFORMANCE.md

Do not make any unrelated changes.

## PROBLEM

The site's `[data-reveal]` system initializes elements with `opacity: 0` and waits for IntersectionObserver to add `.is-in`.

This is correct for genuinely below-the-fold content.

However, content already visible in the initial viewport is also being hidden behind this reveal mechanism.

This artificially delays Largest Contentful Paint.

Affected pages identified by the audit include:

* /story
* /fuel
* /now
* /contact

The audit measured approximately 300–700ms of LCP inflation under relevant conditions.

## OBJECTIVE

Make the reveal system automatically distinguish between:

1. Content already visible when the page initially loads
2. Content genuinely below the initial viewport

Above-the-fold content must render immediately without waiting for the reveal animation.

Below-the-fold content should retain the existing reveal behavior exactly as intended.

## PREFERRED APPROACH

Inspect:

* src/scripts/main.ts
* src/styles/base.css
* src/components/PageIntro.astro
* src/components/NowRow.astro
* src/components/Chapter.astro
* src/pages/contact.astro

Implement the fix centrally in the reveal system rather than manually maintaining a page-specific allowlist wherever possible.

At initial observation time:

* determine whether the element is already inside the initial viewport
* if it is, immediately mark it as revealed without an entrance transition
* if it is below the viewport, retain the existing IntersectionObserver reveal behavior

Be careful about:

* elements exactly on the viewport boundary
* stagger delays
* dynamically inserted elements
* resize behavior
* reduced-motion behavior
* avoiding flashes of hidden content
* preserving the existing below-the-fold animation

Do not redesign the animation.

Do not change animation timing for below-the-fold elements.

## IMPORTANT

Do not blindly implement the recommendation.

First inspect the existing reveal architecture and determine the smallest robust implementation.

Check whether CSS and JavaScript initialization order can produce a flash or layout issue.

## VERIFICATION

After implementation:

1. Run the project's existing checks.
2. Build the production site.
3. Run the site locally.
4. Measure FCP/LCP on:

   * /
   * /story
   * /fuel
   * /now
   * /contact
5. Test desktop.
6. Test 390×844 mobile.
7. Test reduced-motion.
8. Confirm below-the-fold reveals still animate.
9. Confirm above-the-fold content no longer waits for IntersectionObserver/reveal completion.
10. Confirm CLS remains 0 or effectively unchanged.

Compare before/after measurements where possible.

## STOP CONDITION

Do not make any additional performance optimizations.

Do not touch WebGL.

Do not touch fonts.

Do not change CSS architecture.

Do not change visual design except where strictly necessary to eliminate the LCP issue.

Report:

* files changed
* exact implementation
* before/after performance measurements
* tests performed
* any remaining caveats

Only consider the task complete when the original F-02 behavior is verified as fixed.

---

# 3. F-01 — Remove `three`

This is basically housekeeping.

The audit found that `three` is in `package.json`, but **nothing in the shipped application uses it**. The actual WebGL implementation is hand-written. 

### Why fix it?

Because there's no downside.

It reduces:

* dependency footprint
* install time
* local `node_modules`
* dependency audit surface
* future confusion

It does **not** improve the site's shipped performance in any meaningful way, so don't expect Lighthouse to suddenly improve.

**Confidence: 0.99**

### Claude Code prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes — can run alongside F-04 and F-08, but I would personally do it after F-02.

# Fix F-01 — Remove Unused Three.js Dependency

Fix only the unused dependency identified in AUDIT-01.

## VERIFIED FINDING

`package.json` declares:

three

The shipped application does not import or use Three.js.

The homepage WebGL implementation is hand-rolled and lives under:

src/scripts/apex/**

The prototype/vendor directory may contain Three.js, but it is not part of the shipped application.

## TASK

1. Inspect the repository to independently verify that no production source imports or requires `three`.
2. Determine whether any build, test, script or tooling outside the shipped application genuinely requires it.
3. If it is unused, remove it from the project's dependency configuration.
4. Update the appropriate lockfile consistently.
5. Do NOT delete prototype/vendor files unless they are demonstrably part of the dependency problem and doing so is clearly safe.

## VERIFICATION

Run:

* dependency installation/check
* type checking
* linting if available
* production build
* existing tests

Confirm:

* the site still builds
* ApexScene still works
* no production code references Three.js
* lockfile remains consistent

Do not make unrelated changes.

Report exactly what changed and why.

---

# 4. F-04 — Add the `/_astro/` cache rule

This is another easy win.

Your Astro-generated JavaScript filenames are content-hashed, e.g.:

```text
ApexScene....BbHN4O4y.js
```

That means they are ideal candidates for:

```text
Cache-Control: public, max-age=31536000, immutable
```

The audit couldn't prove that Vercel's platform defaults aren't already doing this, so this isn't a confirmed production performance defect. 

But because the explicit rule costs almost nothing, I'd still do it.

**Confidence: 0.91 that adding it is worthwhile; lower confidence that the current omission causes measurable production harm.**

### Claude Code prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes.

# Fix F-04 — Cache Hashed Astro Assets

Fix the cache-configuration gap identified in AUDIT-01.

## CONTEXT

The project uses Astro-generated content-hashed assets under:

/_astro/

Examples include hashed JavaScript bundles.

The current `vercel.json` explicitly configures long-lived immutable caching for `/fonts/` and `/og/`, but does not explicitly configure the same policy for `/_astro/`.

## TASK

Inspect the current Vercel configuration and Astro build output.

Add an explicit cache policy for content-hashed `/_astro/` assets:

Cache-Control:
public, max-age=31536000, immutable

Use the project's existing `vercel.json` structure and conventions.

## IMPORTANT

Before changing anything:

1. Verify that `/_astro/` assets are content-hashed.
2. Verify that changing this header cannot cause stale application code to persist incorrectly.
3. Confirm that HTML documents themselves remain appropriately cacheable and are NOT accidentally given immutable caching.
4. Do not change font or OG caching rules.
5. Do not modify unrelated Vercel configuration.

## VERIFICATION

Build the production site.

Inspect the generated `/_astro/` filenames.

Validate the resulting Vercel header configuration.

Run the existing project checks.

Report:

* exact change
* why immutable caching is safe
* whether any production-platform caveat remains

---

# 5. F-08 — This is the second genuinely important fix

This one is different from F-02.

F-02 wastes **time during page load**.

F-08 wastes **CPU/GPU continuously after the page has loaded**.

The Apex scene keeps doing:

```text
requestAnimationFrame
       ↓
camera math
       ↓
11 WebGL draw calls
       ↓
repeat
       ↓
repeat
       ↓
repeat...
```

even when the visitor is simply sitting there reading.

The audit explicitly notes that the visibility handling is already good: the animation stops when the tab is hidden. The missing optimization is **visible-but-idle** behavior. 

### Why I would fix it

**Confidence: 0.92**

The mechanism is unquestionably present.

The exact battery/CPU cost is less certain because the audit couldn't obtain trustworthy GPU frame timing in headless Chrome.

But you don't need a benchmark to recognize:

> Rendering a full WebGL scene indefinitely when its visual state has converged is unnecessary work.

And because this is a Mac-focused/personal site with a prominent animated homepage, battery-conscious behavior is particularly appropriate.

### One important correction

I would **not literally stop the rAF loop** when idle.

The audit recommends keeping the loop alive but skipping renders. That's reasonable.

But I would challenge that slightly: if the ticker itself is cheap, that's fine; however, an even better architecture may be:

```text
ACTIVE
  ↓
animate/render
  ↓
CONVERGED
  ↓
stop ticker
  ↓
pointer / scroll / resize / other event
  ↓
restart ticker
```

That potentially reduces both JS and GPU work.

But because this is a more invasive behavioral change, I would have Claude **inspect the ticker architecture before choosing between "cheap idle loop" and "fully stopped loop."**

### Claude Code prompt

**Model:** Opus
**Effort:** High
**Chat:** New
**Parallel:** Yes, but **run after F-02 if possible** because F-08 touches the same animation subsystem and you want clean verification.

# Fix F-08 — Make Apex Render Only When Needed

Fix the continuous WebGL rendering issue identified in AUDIT-01.

## VERIFIED PROBLEM

The homepage Apex WebGL scene continues rendering indefinitely while the page is visible, even after:

* scroll velocity has settled
* pointer input has stopped
* heat has settled
* intro animation has completed
* camera movement has visually converged

The current implementation already stops rendering appropriately when the document becomes hidden.

The missing behavior is visible-but-idle convergence.

## FIRST: INSPECT BEFORE MODIFYING

Inspect:

* src/scripts/apex/main.js
* src/scripts/apex/engine/ticker.js
* src/scripts/apex/scene/scene.js
* related Apex utilities and state

Understand exactly how:

* animation state is updated
* input events mark the scene dirty
* damping works
* ticker start/stop works
* visibility handling works
* intro animation works
* reduced-motion works

Do not assume the audit's proposed implementation is the only correct solution.

## OBJECTIVE

When the visual state has genuinely converged, stop performing expensive WebGL rendering.

Rendering should resume immediately when something changes, including as appropriate:

* scroll
* pointer movement
* pointer entering/leaving the relevant region
* resize
* intro state changes
* theme changes
* any other state that visually affects the scene

Preserve the existing behavior during active animation.

## PREFERRED BEHAVIOR

Aim for:

ACTIVE:
update → render → continue

CONVERGED:
do not render redundant frames

NEW INPUT:
mark dirty → resume rendering immediately

The implementation must not introduce:

* visible stutter
* delayed response to pointer movement
* delayed scroll response
* stuck animations
* missed resize updates
* incorrect theme state
* broken visibility handling

Consider whether fully stopping the ticker when converged is safe and materially better than keeping an inexpensive ticker alive.

Choose the simplest architecture that is correct and robust.

## CONVERGENCE

Do not use exact floating-point equality.

Define sensible epsilon thresholds for the relevant damped state.

Inspect all animated state that can affect the rendered scene before declaring convergence.

Be particularly careful that a value which asymptotically approaches a target does not prevent convergence forever.

## REDUCED MOTION

Preserve the existing reduced-motion behavior.

Do not regress its still-frame/dirty-state optimization.

## VERIFICATION

Build and test the site.

Test:

1. Initial homepage load.
2. Intro animation.
3. Scroll.
4. Stop scrolling.
5. Pointer movement.
6. Stop pointer movement.
7. Resize.
8. Tab visibility changes.
9. Returning to the tab.
10. Reduced-motion.
11. Mobile viewport.
12. Theme/state changes if applicable.

Where tooling permits, compare CPU/task activity before and after the fix during:

A. 10 seconds of active interaction.
B. 30 seconds of completely idle reading.

Do not rely on headless rAF FPS as a performance metric.

Use reliable task/script/CPU measurements available in the environment.

## IMPORTANT

Do not redesign the Apex scene.

Do not reduce visual quality.

Do not change geometry yet.

Do not introduce a new animation library.

Do not perform F-06 allocation optimization in this task unless it becomes strictly necessary for correctness.

Report:

* architecture chosen
* convergence conditions
* event paths that restart rendering
* before/after measurements
* tests performed
* any remaining uncertainty

---

# 6. F-09 — Don't blindly implement this yet

This is where I disagree slightly with the audit's backlog ordering.

The audit says:

> fix F-08 → reassess F-09

I agree.

The current mobile scene already has:

* DPR capped at **1.5**
* opacity reduced to **0.6**
* `powerPreference: 'low-power'`

And F-08 means mobile will no longer continuously burn rendering resources while someone is simply reading. 

So I'd **fix F-08 first, then measure**.

### Decision tree

```text
F-08 fixed
      ↓
Real-device mobile profiling
      ↓
Is Apex expensive?
   ↙          ↘
 YES           NO
 ↓             ↓
F-09          Leave it
```

I would **not add a mobile-specific low-geometry tier merely because it sounds performance-friendly**.

It could make the scene look noticeably worse for little benefit.

### Prompt for the later reassessment

**Model:** Sonnet
**Effort:** High
**Chat:** New
**Parallel:** No — run after F-08.

# Reassess F-09 — Mobile Apex Performance

Reassess the mobile WebGL performance concern from AUDIT-01 after F-08 has been implemented.

Do NOT immediately add a mobile-specific rendering tier.

## OBJECTIVE

Determine whether mobile visitors actually need:

* lower geometry density
* fewer draw calls
* lower render frequency
* lower DPR
* reduced scene complexity
* another mobile-specific optimization

## CURRENT MITIGATIONS

The existing implementation already has:

* DPR capped at 1.5
* Apex opacity reduced on screens below 1024px
* WebGL powerPreference set to low-power

F-08 should also eliminate redundant idle rendering.

## TASK

Inspect the updated Apex implementation.

Measure what can be measured reliably.

Prefer real-device testing if available.

At minimum compare:

* desktop
* 390×844 mobile emulation

If real mobile hardware is available, prioritize that evidence.

Test:

* initial load
* active scrolling
* pointer interaction where applicable
* idle reading
* repeated interaction

## DECISION

Only introduce a mobile-specific rendering tier if there is evidence that the current implementation creates meaningful performance, battery, thermal or UX problems.

If the current implementation is sufficiently performant, explicitly recommend NOT adding a mobile tier.

If a tier is justified, recommend the smallest change that solves the measured problem.

Do not implement the change in this audit.

Produce:

* measurements
* interpretation
* recommendation
* confidence
* whether F-09 should be implemented

---

# 7. F-03 — Optional font optimization

This one is tempting because **71.5 KB of fonts** sounds large.

It isn't particularly large for a modern site, and your audit says you're already within the **100 KB font budget**. 

More importantly, these are:

* self-hosted
* WOFF2
* Latin-subsetted
* variable fonts
* metrics-tuned
* producing **0 CLS**

That's actually a strong implementation.

### My recommendation

**Don't touch it now.**

If you're trying to get the site from "good" to "excellent," F-03 is much less valuable than F-02 and F-08.

**Confidence: 0.94**

If you later want to squeeze the last few KB, run this as an isolated optimization experiment.

### Optional prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes, but I would postpone it until after the main audits.

# Optional F-03 — Font Payload Optimization Experiment

Investigate whether Ashik.co's self-hosted variable fonts can be reduced without compromising typography.

Do NOT make changes initially.

Inspect:

* scripts/prepare-fonts.mjs
* font files
* actual font-weight usage across all pages
* CSS font declarations
* generated output

Determine the actual set of weights used by the site.

Model the potential byte savings from narrowing the variable font ranges.

## IMPORTANT

Do not optimize solely because the files can be made smaller.

The current combined font payload is approximately 71.5 KB and is already within the project's 100 KB font budget.

Preserving:

* typography
* fallback metrics
* CLS = 0
* visual fidelity
* future flexibility

is more important than saving a few KB.

Only implement subsetting if the expected benefit is meaningful.

If you do implement it:

1. regenerate fonts through the existing pipeline
2. rebuild
3. verify all pages
4. verify font rendering
5. verify CLS
6. compare payload before/after

If savings are trivial, make no changes and report that the optimization should be rejected.

Do not modify unrelated assets.

---

# 8. F-06 — I would defer this

This is legitimate engineering debt:

> The WebGL math functions allocate arrays on every frame.

But the audit itself admits the important part:

**the allocation pattern is proven; the user-facing performance impact is not.** 

And you've already got a bigger issue:

> Why render the scene at all when nothing is changing?

Fixing F-08 first may dramatically reduce how often those allocations occur.

So don't spend engineering complexity on F-06 until after F-08.

**Decision: Defer.**

---

# 9. F-07 — Don't touch it

This one is noise.

You're talking about approximately:

> **359 bytes gzip + one tiny request**

The audit is right to classify this as trivial. 

Do not spend Claude Code tokens or your engineering time trying to merge this.

---

# 10. F-05 — Definitely don't "fix" this

This is an important one.

Your instinct might be:

> "Shared cached CSS is always better."

No.

The site deliberately inlines CSS so the first page doesn't need another stylesheet request. The measured FCP is excellent, and the CSS payload is only roughly **4.8–6.5 KB gzip per page**. 

For a five-page personal website, I agree with the audit's conclusion:

**Keep it.**

This is a classic example of optimizing a theoretical architectural purity metric instead of the actual user experience.

---

# Recommended execution order

I would therefore do this:

### Batch 1 — Immediate

**New Claude Code chats**

```text
F-02  Reveal / LCP
F-01  Remove three
F-04  Astro caching
```

F-02 should be completed first because it is the only confirmed material user-facing performance problem.

---

### Batch 2 — WebGL

Then:

```text
F-08  Idle rendering
```

After that:

```text
F-09  Mobile reassessment
```

Only implement F-09 if measurements justify it.

---

### Batch 3 — Optional

Only if you care about squeezing the last few percentage points:

```text
F-03  Font experiment
```

And only later:

```text
F-06  Allocation optimization
```

if profiling gives you evidence.

---

# Final state I'd aim for

After the fixes, I would **not chase a theoretical 100/100**.

The target should be approximately:

| Area              | Current |     Target |
| ----------------- | ------: | ---------: |
| Runtime           |      80 |    **90+** |
| Mobile            |      78 | **85–90+** |
| Assets            |      92 |     **92** |
| JavaScript        |      82 |  **85–90** |
| CSS               |      85 |     **85** |
| Architecture      |      84 |    **88+** |
| Animation         |      79 |  **88–92** |
| Technical Quality |      88 |    **92+** |

More importantly, the two meaningful problems should become:

**F-02:** eliminated
**F-08:** eliminated or substantially reduced

while you preserve the things that are already excellent:

**0 CLS, ~100ms desktop FCP, 104KB cold homepage payload, static-first Astro architecture, no content-image bloat, self-hosted fonts, reduced-motion support, and visibility-aware WebGL.** 

### Confidence

**0.96**

### Key caveat

The audit was conducted against `astro preview`, not production Vercel. So after F-04, you should eventually perform a **production deployment performance verification**. The local measurements are excellent evidence for client-side behavior, but they do not establish production TTFB, CDN caching, HTTP/2/3 behavior, or Vercel edge behavior. 
