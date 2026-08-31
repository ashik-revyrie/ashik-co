**Audit 03 — UX & Information Architecture**. 

This is a more consequential audit than Audit 02. The site has excellent implementation discipline, but the audit exposes a **structural mismatch between the brand experience and the site's job**.

The central problem is not that the UX is "bad." It is that the site currently optimizes for **atmosphere + philosophy** more than **identity + evidence + conversion**.

I would **fix 10 findings**, **defer 3**, and **reject/modify 2**.

---

# My verdict

| Finding                               | Decision             | Priority | Model / Effort  |
| ------------------------------------- | -------------------- | -------: | --------------- |
| **UX-01 Name absent above fold**      | **FIX**              |       P0 | Sonnet / Low    |
| **UX-02 Now/Fuel dead ends**          | **FIX**              |       P0 | Sonnet / Medium |
| **UX-03 No proof layer**              | **FIX — structural** |       P0 | Opus / High     |
| **UX-04 Homepage 10 screens**         | **FIX**              |       P0 | Sonnet / Low    |
| **UX-05 Links dim during transition** | **FIX**              |       P1 | Sonnet / Medium |
| **UX-06 WebGL behind mobile copy**    | **FIX**              |       P1 | Sonnet / Medium |
| **UX-07 Now stale**                   | **FIX**              |       P0 | Sonnet / Low    |
| **UX-08 17px mobile links**           | **FIX**              |       P1 | Sonnet / Low    |
| **UX-09 Nav breakpoint**              | **FIX**              |       P2 | Sonnet / Low    |
| **UX-10 Fuel/Now labels opaque**      | **DEFER / minor**    |       P3 | —               |
| **UX-11 Contact too thin**            | **FIX**              |       P1 | Sonnet / Low    |
| **UX-12 Reduced motion**              | **FIX**              |       P1 | Opus / Medium   |
| **UX-13 Invisible visual hierarchy**  | **MODIFY**           |       P2 | Sonnet / Medium |
| **UX-14 Competing final CTA**         | **FIX**              |       P2 | Sonnet / Low    |
| **UX-15 Desktop wasted width**        | **DEFER**            |       P3 | —               |

And there are **four structural issues** that deserve special treatment:

* **S-1:** missing evidence tier
* **S-2:** Home duplicates interior pages
* **S-3:** narrative costs too much scrolling
* **S-4:** content spec itself omitted the name

The first three should influence implementation. S-4 means this isn't simply a coding bug.

---

# 1. UX-01 — Put your name in the hero

This is a **must-fix**.

The audit's strongest observation is:

> **The site never visually introduces Ashik.**

That's an unusually serious problem for a personal website.

The visitor sees:

```text
ADC
```

then:

```text
Lead Business Analyst by title.
Product builder by practice.
```

But not:

```text
Ashik Dinesh Chembra
```

The URL isn't a substitute for introducing yourself.

The audit also points out something important: the creative brief explicitly required the name within the first viewport, but the content specification omitted it. 

So this needs to be treated as a **content-authority correction**, not just CSS.

### Recommendation

Add:

> **ASHIK DINESH CHEMBRA · AI PRODUCT BUILDER**

above the H1.

I would actually consider using:

> **ASHIK DINESH CHEMBRA**
> *Lead Business Analyst · Product Builder*

because calling yourself "AI Product Builder" in the eyebrow risks recreating the structured-data ambiguity from Audit 02.

### Prompt

**Model:** Sonnet
**Effort:** Low
**Chat:** **New**
**Parallel:** Yes.

# Fix UX-01 — Establish Identity in the Hero

Fix the first-impression identity problem identified in AUDIT-03.

## PROBLEM

The homepage does not visually display Ashik's name anywhere near the top of the page.

The current hero communicates positioning but not identity.

The logo is "ADC", but that does not adequately introduce the person to a first-time visitor.

## TASK

Inspect:

* src/pages/index.astro
* src/data/site.ts
* existing hero styles
* CREATIVE-BRIEF.md
* CONTENT.md

Add a concise identity eyebrow above the homepage H1.

Preferred content:

ASHIK DINESH CHEMBRA

Optionally include a short factual descriptor if it fits the existing composition:

Lead Business Analyst · Product Builder

Do NOT use "AI Product Builder" as a formal job-title claim.

## DESIGN REQUIREMENTS

The new identity line must:

* fit within the existing first viewport
* preserve the current hero hierarchy
* use the existing mono/kicker visual language
* not push the primary CTAs below the fold
* work at 390px, 834px and 1440px
* remain visually restrained

Do not add a portrait or headshot.

Do not redesign the hero.

## VERIFICATION

Test:

* 390×844
* 834×1112
* 1440×900
* 1920px width

Confirm the name is visible immediately on arrival.

Confirm both CTAs remain inside the first viewport.

Confirm no horizontal overflow.

Do not make unrelated copy changes.

---

# 2. UX-02 — Fix the dead-end pages

This is another **must-fix**.

Your homepage says:

> What I'm doing now →

Visitor clicks it.

They arrive at `/now`.

Then:

**nothing.**

No:

* contact
* story
* work
* FinTrack
* next page

Same issue on `/fuel`.

This is especially bad because `/now` is deliberately supposed to be the **load-bearing credibility page**. 

### The fix

Every interior page should answer:

> "What should I do next?"

For `/now`:

```text
NOW
↓
See the story
See what I'm building
Get in touch
```

For `/fuel`:

```text
FUEL
↓
The story behind the inputs
Get in touch
```

I would **not** create generic "Back to Home" links. That's navigation chrome, not progression.

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes.

# Fix UX-02 — Give Interior Pages an Onward Path

Fix the terminal-page problem identified in AUDIT-03.

## OBJECTIVE

Every major content page should provide a meaningful next action after the visitor finishes reading.

Implement closing navigation for:

/now
/fuel
/story

## /NOW

Add a closing block with:

Primary:
→ Contact

Secondary:
→ The story

If a real /work page exists in the repository, include an appropriate route to it.

Do not create a fake /work destination.

## /FUEL

Add:

Primary:
→ Contact

Secondary:
→ The story

Only add other contextual links if they are genuinely supported by the existing content.

## /STORY

Ensure the reader has a clear route toward:

* Now
* Contact

Do not clutter the page with multiple CTAs.

## DESIGN

The closing block should feel like part of the editorial system, not a generic website footer.

Reuse existing:

* typography
* link treatment
* spacing
* reveal behavior

Do not introduce cards or buttons unless the existing design language requires them.

## IMPORTANT

Do not invent content.

Do not add links to nonexistent projects.

Do not add placeholder /work or /writing pages.

## VERIFICATION

Build and inspect all three pages at:

* mobile
* tablet
* desktop

Confirm:

* no dead ends
* links are keyboard accessible
* mobile hit areas remain usable
* focus styling remains correct
* no layout regressions

Report all changed files.

---

# 3. UX-03 / S-1 — Build the evidence layer

This is the **biggest strategic issue in the audit**.

The site says:

> I build products.

But gives almost no evidence.

The strongest evidence is:

> FinTrack

Yet there is:

* no screenshot
* no link
* no demo
* no case study
* no measurable result
* no implementation detail
* no product page

The audit correctly calls this **100% claim / 0% evidence**. 

This isn't something Claude should blindly "fix."

You need an **actual evidence asset**.

Given your existing project structure, I agree with the proposed `/work` page.

But I would **not make `/work` a traditional portfolio**.

That would conflict with the site's positioning.

Instead:

### `/work`

> Things I'm actually building.

Then potentially:

```text
FINTRACK
Personal financial operating system

What it is
Why I built it
What I've learned
Current state
```

One honest project is enough.

### Important

**Don't ask Claude to invent the content.**

If FinTrack isn't publicly presentable yet, the right move is to create a **proof-oriented work page with only verified material**.

This requires content from you.

### Prompt — build the structural foundation

**Model:** Opus
**Effort:** High
**Chat:** **New**
**Parallel:** **No.** This should happen after you decide what evidence you're willing to publish.

# Build S-1 / UX-03 — Evidence Layer

Design and implement the missing evidence layer identified in AUDIT-03.

## STRATEGIC OBJECTIVE

Ashik.co currently communicates strong positioning but provides almost no verifiable evidence of shipped/building work.

The site already identifies FinTrack as the primary concrete project.

The goal is NOT to turn Ashik.co into a conventional portfolio.

The goal is to create a minimal proof layer that answers:

"What has Ashik actually built?"

## INFORMATION ARCHITECTURE

Create:

/work

Position it as a concise evidence page rather than a traditional portfolio.

Recommended structure:

H1:
Work

Intro:
A short statement explaining that this page contains things actually being built/shipped.

Project:
FinTrack

Include only information that already exists in the repository or that is explicitly supplied by the user.

Potential sections:

* What it is
* Why it exists
* Current state
* What is being learned
* Evidence / artefact
* Relevant links

## STRICT CONTENT RULE

DO NOT invent:

* product features
* metrics
* users
* launch dates
* customer numbers
* technology
* screenshots
* testimonials
* URLs
* outcomes

If information is missing, leave the appropriate field/content slot unresolved rather than fabricating it.

## DESIGN

The /work page should inherit Ashik.co's existing visual system.

Do not create a generic SaaS portfolio.

Do not introduce:

* giant dashboards
* excessive cards
* gradient-heavy case-study styling
* stock imagery
* conventional agency portfolio patterns

It should feel like the same person who wrote /story and /now.

## NAVIGATION

Add /work to the primary navigation only if the page contains enough real content to justify the route.

Otherwise implement the page but do not expose it in navigation until content is ready.

## INTERNAL LINKING

Once the page has real content:

* /now → /work
* Home → /work where contextually appropriate
* /story → /work where appropriate
* /work → /now
* /work → /contact

Do not add links merely to increase link count.

## VERIFICATION

Test:

* mobile
* tablet
* desktop
* keyboard navigation
* reduced motion
* no-JS
* responsive layout

Verify that the page contains only factual, user-supplied/project-supported claims.

Report:

* information architecture
* components created/modified
* unresolved content requirements
* whether /work should be exposed in navigation yet

---

# 4. UX-04 — Reduce homepage from ~10 screens to ~6

This is probably the **highest ROI design change**.

Current:

> ~10 viewport-heights
> 246 words

That's too much ceremony for a personal homepage.

The audit found:

```text id="d3p8f6"
175vh × 5 beats
≈ 10 screens
```

while the intended experience called for substantially less spacing. 

I agree with the recommendation:

> **175vh → ~110vh**

But I wouldn't blindly set 110vh and call it done.

The correct target is:

> **~5.5–6.5 desktop viewport-heights**

while preserving the pinned-beat rhythm.

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** **No** — because UX-05 and UX-14 are affected by the same scroll system.

# Fix UX-04 — Reduce Homepage Scroll Economics

Fix the homepage scroll-length problem identified in AUDIT-03.

## CURRENT PROBLEM

The homepage is approximately 10 viewport-heights tall while containing only ~246 words.

The current beat system uses approximately:

--beat-dwell: 175vh

across five beats.

This creates excessive empty travel and makes the site's primary recruiter/professional journey too expensive.

## OBJECTIVE

Reduce the homepage to approximately 5.5–6.5 viewport-heights on desktop while preserving:

* pinned beat behavior
* crossfade transitions
* visual rhythm
* 3D scene
* existing typography
* narrative order

## TASK

Inspect:

* src/components/Section.astro
* related scroll/pin logic
* CSS custom properties
* reveal/crossfade implementation

Do not simply change the token without understanding its relationship to:

* sticky positioning
* transition duration
* beat spacing
* section height
* scroll progress

Start with approximately 110vh as the candidate value, then measure.

Adjust only if required to hit the target range without breaking the experience.

## TARGET

At 1440×900:

Target document height:
approximately 5.5–6.5 viewport-heights.

At 390×844:
avoid recreating a ~10-screen experience.

## IMPORTANT

Do not:

* remove beats
* remove the 3D scene
* rewrite copy
* remove the narrative
* introduce scroll hijacking
* change the site's core interaction model

## VERIFICATION

Measure:

* document height
* beat start positions
* footer position
* CTA visibility
* crossfade behavior

Test:
320px
390px
834px
1440px
1920px

Also test reduced-motion after implementation.

Report before/after measurements.

---

# 5. UX-05 — Stop navigation links from fading into invisibility

This is a real interaction design bug.

The site's transition system is fading content based on scroll position.

Fine.

But your **only onward links** are also fading.

That's backwards.

At the precise moment where:

> "I've finished reading this; should I click?"

the link becomes ~27% opacity.

That's bad interaction design.

### Fix

I'd exempt:

```text
.link-quiet
.beat-more
```

from the opacity ramp.

Don't simply floor everything at 0.6. That would weaken the transition system globally.

**Confidence: 0.96**

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** No — run after UX-04.

# Fix UX-05 — Preserve Onward-Link Visibility

Fix the scroll-linked opacity problem identified in AUDIT-03.

## PROBLEM

The homepage's onward links are controlled by the same reveal/transition system as surrounding content.

During beat transitions, these links can fall to approximately 27% effective opacity.

This occurs at precisely the moment a visitor has finished reading and is deciding whether to continue.

## OBJECTIVE

Navigation/action links must remain clearly legible throughout the beat transition.

## PREFERRED APPROACH

Inspect the existing scroll-linked opacity implementation.

Identify the smallest safe way to exempt:

* .link-quiet
* .beat-more
* other genuine onward navigation controls

from the opacity ramp.

The surrounding beat content may continue to crossfade normally.

Do not globally disable the transition system.

## BEHAVIOR

At all times while an onward link is relevant:

* it must remain readable
* it must remain visually recognizable as interactive
* it must retain existing hover/focus states

Do not simply make every element permanently opaque.

## VERIFICATION

Perform a scroll sweep across the homepage.

Specifically test:

* beat transition midpoint
* end of each beat
* beginning of next beat
* keyboard focus
* mobile

Confirm onward links never become functionally invisible.

Do not modify unrelated animation behavior.

---

# 6. UX-06 — Fix the mobile WebGL/text collision

I agree with this finding.

This is **not** a reason to remove the 3D scene.

The scene is part of the site's identity.

But on mobile:

> visual signature > readable copy

has become the hierarchy.

That is backwards.

### Best fix

I prefer **spatial separation** over a dark scrim.

Something like:

```text id="z2v7kw"
┌───────────────────┐
│                   │
│   TEXT            │
│                   │
│                   │
├───────────────────┤
│                   │
│      WEBGL        │
│                   │
└───────────────────┘
```

rather than putting a semi-transparent black overlay behind text.

That preserves the visual quality.

### Prompt

**Model:** Sonnet
**Effort:** High
**Chat:** New
**Parallel:** No — it interacts with the Apex rendering/layout.

# Fix UX-06 — Protect Mobile Copy from WebGL

Fix the mobile text/WebGL collision identified in AUDIT-03.

## PROBLEM

At mobile widths, the Apex canvas visually intersects the primary text.

The site's most important explanatory copy becomes harder to read because the animated scene passes directly behind it.

Do not remove the Apex scene.

## OBJECTIVE

Preserve the 3D scene while establishing a clear visual reading zone for text.

## PREFERRED SOLUTION

First investigate whether the canvas can be spatially constrained below or around the copy region on screens below 768px.

Prefer spatial separation over a heavy scrim.

Possible structure:

TEXT / INFORMATION ZONE
↓
VISUAL / CANVAS ZONE

The exact implementation must fit the existing design rather than introducing an arbitrary two-column mobile layout.

## ALTERNATIVE

If spatial separation is incompatible with the existing Apex composition, implement a subtle localized scrim or opacity reduction behind the text bounds.

Do not place a full-screen opaque overlay over the scene.

## IMPORTANT

Preserve:

* Apex visual identity
* animation
* page narrative
* typography
* responsive behavior

Do not redesign desktop.

## VERIFICATION

Test:
320×844
390×844
414×896
768×1024
1440×900

Inspect:

* hero copy
* beat 01
* beat 02
* links
* CTA visibility

Confirm text remains clearly readable while the 3D scene remains visually present.

Report which approach was chosen and why.

---

# 7. UX-07 — Fix the stale Now page

Same conclusion as Audit 02.

This is now appearing in **two independent audits**, which increases confidence that it is worth fixing immediately.

Don't let Claude invent August content.

If you have August content, update it.

If you don't, change the promise.

**Confidence: 1.0**

Use the **SEO-08 prompt from my previous answer**, rather than creating another conflicting implementation prompt.

---

# 8. UX-08 — Fix mobile tap targets

This is a textbook cheap fix.

17px-high interactive elements on mobile are too small.

The visual typography can stay exactly the same.

Just increase the hit area.

I'd use:

```css
display: inline-block;
padding-block: 12–14px;
margin-block: -? 
```

But Claude should inspect the layout rather than blindly adding padding because padding can affect flow.

**Confidence: 0.99**

### Prompt

**Model:** Sonnet
**Effort:** Low
**Chat:** New
**Parallel:** Yes.

# Fix UX-08 — Increase Mobile Link Hit Areas

Fix the mobile tap-target issue identified in AUDIT-03.

## CURRENT PROBLEM

Inline navigation links such as:

* the full story
* all five convictions
* the full ledger
* what feeds the work
* [hello@ashik.co](mailto:hello@ashik.co)

have approximately 17px total rendered height at 390px viewport width.

## OBJECTIVE

Increase the interactive hit area without materially changing the visual typography.

## TASK

Inspect the existing .link-quiet implementation.

At mobile widths, approximately below 768px:

* use an appropriate display mode
* increase vertical hit area to approximately 44px
* preserve text baseline and visual appearance
* avoid causing excessive vertical layout expansion
* preserve existing spacing between adjacent links

Prefer padding-block rather than changing font size.

If padding causes unacceptable document-height changes, find a layout-safe equivalent.

## IMPORTANT

Do not change:

* font size
* font weight
* link wording
* desktop appearance

## VERIFICATION

At 390×844:

* measure link bounding boxes
* confirm approximately 44px usable tap height
* confirm links do not overlap
* confirm focus ring remains correct
* confirm no horizontal overflow

Test 320px and 414px as well.

Report measured hit areas before and after.

---

# 9. UX-09 — Lower the navigation breakpoint

I agree.

Five nav items are short.

Hiding them at 834px doesn't make much sense.

At 834px, you're essentially saying:

> "You have enough space to read the site, but not enough space to know where the pages are."

Meanwhile the theme toggle remains visible.

That's a priority inversion.

### Prompt

**Model:** Sonnet
**Effort:** Low
**Chat:** New
**Parallel:** Yes.

# Fix UX-09 — Rebalance Tablet Navigation

Fix the navigation breakpoint identified in AUDIT-03.

## CURRENT

Primary navigation becomes hidden below 1024px.

This causes tablets and smaller laptop windows to receive:

* hidden page navigation
* visible theme control
* menu button

## OBJECTIVE

Keep the full primary navigation visible wherever it comfortably fits.

Use 768px as the initial candidate breakpoint.

## TASK

Inspect Header.astro and existing responsive rules.

Change the navigation breakpoint from 1024px to approximately 768px if the complete nav fits comfortably.

Test actual layout width rather than assuming.

If the full nav cannot fit at a particular intermediate width because of actual content collision, choose the smallest breakpoint that avoids collision.

## PRIORITY

Navigation should have higher priority than the theme preference control.

Do not remove the theme control.

## VERIFICATION

Test:
640
768
834
900
1024
1180

Confirm:

* navigation is visible when it fits
* no collisions
* no overflow
* menu still works below the breakpoint
* keyboard navigation remains correct
* mobile menu behavior remains unchanged

---

# 10. UX-10 — Don't rename Fuel or Now yet

I would **not implement this finding as written**.

The audit says "Fuel" and "Now" are somewhat opaque.

True.

But that's not necessarily bad.

The whole site is deliberately trying to create a distinctive vocabulary:

* Story
* Now
* Fuel

Changing them to:

* About
* Current Projects
* Interests

would make the site more generic.

I would instead use **contextual descriptors where space exists**, particularly in the mobile menu.

But this is lower priority than the actual structural problems.

### Decision

**Defer.**

If you do address it later, use something like:

```text
NOW
what I'm building

FUEL
what feeds the work
```

rather than renaming the pages.

---

# 11. UX-11 — Improve Contact

I agree that the Contact page is too thin.

But I would **not turn it into a résumé page**.

The page needs to answer one question:

> **"Why should I email you?"**

Currently:

> email me

That's insufficient for professional visitors.

The minimum addition should be something like:

```text
I'm interested in conversations about
AI products, building from zero, and
problems worth turning into software.
```

Then:

```text
LinkedIn
GitHub
```

**only if those profiles are real and confirmed.**

This also overlaps directly with SEO-05 from Audit 02.

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** No — this needs your confirmed profile/content information.

# Fix UX-11 — Make Contact Professionally Actionable

Improve the Contact page based on AUDIT-03.

## OBJECTIVE

The page should help a potential:

* collaborator
* recruiter
* founder/operator
* client

understand what kind of conversation belongs in the inbox.

## TASK

Inspect:

* src/pages/contact.astro
* src/data/site.ts
* existing contact copy
* confirmed external profile URLs in the repository

Add a concise statement explaining what Ashik is interested in hearing about.

Do not turn this into:

* a services page
* a résumé
* a pricing page
* a generic "hire me" page

Preserve the existing anti-portfolio positioning.

## EXTERNAL PROFILES

Only add LinkedIn/GitHub/X links if real, confirmed URLs already exist.

Never invent or infer URLs.

If no confirmed profiles exist, leave them out rather than creating placeholders.

## CONTACT CTA

Keep email as the primary action.

Consider a small secondary line that sets expectations around what kinds of messages are welcome.

Do not invent response times.

## DESIGN

Keep the page visually minimal.

The objective is clarity, not adding content for its own sake.

## VERIFICATION

Test:

* mobile
* tablet
* desktop
* keyboard focus
* reduced motion
* no-JS

Ensure the email remains the dominant CTA.

---

# 12. UX-12 — Reduced motion needs to be a genuinely different experience

This one I strongly agree with.

Currently:

```text id="f9q3k8"
Normal:
10 screens + moving WebGL

Reduced motion:
10 screens + moving WebGL
```

with only transitions becoming instant.

That's not really a reduced-motion design.

The audit quotes your own experience spec:

> "Reduced motion is a parallel design, not a fallback."

The implementation isn't meeting that standard. 

### Correct behavior

For `prefers-reduced-motion: reduce`:

```text id="s3m5k9"
Beat height → ~100vh
WebGL → static frame
Transitions → instant
No continuous movement
```

This also overlaps with Audit 01's WebGL optimization.

**Do not have two Claude sessions modifying the same Apex code simultaneously.**

### Prompt

**Model:** Opus
**Effort:** High
**Chat:** New
**Parallel:** **No. Run after the WebGL performance work from Audit 01.**

# Fix UX-12 — Make Reduced Motion a Parallel Experience

Implement the reduced-motion behavior specified by the site's experience principles.

## PROBLEM

Currently prefers-reduced-motion:

* removes/reduces transition animation
* but leaves the homepage approximately the same height
* and continues rendering the animated WebGL scene

This does not constitute a genuinely calmer experience.

## OBJECTIVE

For:

@media (prefers-reduced-motion: reduce)

create a genuinely calmer version of the homepage.

## REQUIRED BEHAVIOR

1. Reduce beat dwell/section height to approximately 100vh or another measured value that produces a substantially shorter page.

2. Freeze the Apex canvas to a static visual state.

3. Do not continuously render the WebGL scene while reduced motion is active.

4. Remove or disable nonessential animated transitions.

5. Preserve all content.

6. Preserve all navigation and CTA functionality.

## IMPORTANT

Do not simply set every animation-duration to 0s and declare success.

Treat reduced motion as a separate interaction mode.

Coordinate this implementation with the existing Apex ticker/render architecture and the performance optimization from AUDIT-01.

Avoid duplicate animation loops.

## VERIFICATION

Emulate prefers-reduced-motion: reduce.

Measure:

* document height
* number of animation frames over a 10-second idle period
* CPU activity where measurable

Compare against normal mode.

Test:

* 390×844
* 834×1112
* 1440×900

Confirm:

* content remains complete
* navigation works
* CTA works
* Apex is visually present but static
* no continuous WebGL rendering
* page is materially shorter
* no layout regressions

Do not alter normal-motion behavior except where necessary to share clean architecture.

---

# 13. UX-13 — Don't blindly make all kickers bigger

This one needs judgment.

The audit says the visible hierarchy is weak because the H2s are visually hidden and the `.kicker` labels are tiny.

That's fair.

But making:

```text
01 — WHO
```

huge could destroy the minimalist aesthetic.

I would instead make the **beat's main statement function visually as the heading** while keeping the kicker as a label.

For example:

```text
01 — WHO

I turn business problems
into software people use.
```

The second line should visually carry the hierarchy.

This is a **design refinement**, not a semantic SEO fix.

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** No — run after UX-04 because shortening the beats changes the composition.

# Refine UX-13 — Strengthen Visual Scanning Hierarchy

Improve the homepage and interior-page scanning hierarchy identified in AUDIT-03.

## CURRENT ISSUE

The semantic heading structure is correct, but most visible section labels are small mono kickers while the primary statements are visually treated as body/display text without always functioning as obvious scan anchors.

## OBJECTIVE

Make the site easier to scan without abandoning its minimalist editorial visual language.

## APPROACH

Do NOT simply enlarge every kicker.

Instead:

* retain the mono kicker as metadata/context
* strengthen the primary statement associated with each section
* use typography, spacing and weight to create obvious visual waypoints

The visitor scanning the page should be able to identify the major ideas without reading every paragraph.

## IMPORTANT

Do not:

* turn the site into a conventional marketing landing page
* introduce oversized section banners
* change copy
* add decorative UI solely for hierarchy

Preserve the current restrained visual identity.

## VERIFICATION

Test:

* desktop
* tablet
* mobile

Perform a quick-scan test:

* Can a visitor identify the major beats in 3–5 seconds?
* Can they distinguish section labels from the actual statement?
* Does the hierarchy remain coherent at 390px?

Report what visual changes were made and why.

---

# 14. UX-14 — Fix the final CTA hierarchy

I agree with this.

At the end of a 10-screen journey, the visitor should encounter:

> **[hello@ashik.co](mailto:hello@ashik.co)**

as the unmistakable action.

Not:

> [hello@ashik.co](mailto:hello@ashik.co)
> try daylight

where "try daylight" is visually competing with it.

The theme switch is a **preference**, not a conversion action.

### Fix

Move:

> try daylight

above the email or into the footer.

I'd actually prefer:

```text id="g2m8qp"
try daylight

hello@ashik.co
```

because the visual preference becomes the secondary experiment before the primary action.

### Prompt

**Model:** Sonnet
**Effort:** Low
**Chat:** New
**Parallel:** Yes.

# Fix UX-14 — Clarify the Final CTA

Fix the homepage closing CTA hierarchy identified in AUDIT-03.

## OBJECTIVE

The final conversion moment should make the email address the unmistakable primary action.

The theme preference invitation:

"try daylight"

should not compete with the contact CTA.

## TASK

Inspect the final homepage beat.

Reorder the elements so the theme invitation appears:

* above the email, OR
* in the footer

Prefer the option that best preserves the existing composition.

Ensure:

[hello@ashik.co](mailto:hello@ashik.co)

reaches full visual opacity when the final beat is at rest.

## IMPORTANT

Do not redesign the CTA.

Do not change the email address.

Do not turn the theme control into a conventional button.

Preserve the existing quiet interaction language.

## VERIFICATION

At maximum homepage scroll:

* email is clearly the strongest action
* email opacity is 1 at rest
* theme preference remains discoverable but secondary
* keyboard focus remains correct
* mobile layout remains clean

---

# 15. UX-15 — Leave the desktop whitespace alone for now

I would **not fix this yet**.

The audit proposes:

> 65ch + possibly a chapter progress rail.

That's interesting, but it's speculative.

Your current ~708px / ~75–85 character reading width isn't objectively bad.

And adding a progress rail could actually make the site feel more like a documentation/product site.

You don't need to solve every empty pixel.

### Decision

**Defer.**

Revisit after the scroll reduction and visual hierarchy changes.

---

# The most important structural decision

There's one thing I would **not** do exactly as the audit recommends.

It suggests:

> Add `/work`.

I agree with the **need for an evidence layer**.

But I don't yet agree that `/work` should automatically become a permanent navigation item.

I'd use this rule:

```text
Is there real evidence?
        │
        ├── NO → don't expose /work
        │
        └── YES
             ↓
          /work
             ↓
       add to navigation
```

One genuine FinTrack case is enough.

A fake "Work" page containing vague claims is worse than having no Work page.

---

# Recommended execution order

Because several of these changes touch the same animation/scroll architecture, **don't throw all 15 prompts into parallel Claude sessions.**

I'd do:

### Phase 1 — Identity + content architecture

**New chats, mostly sequential**

1. **UX-01** — Name
2. **UX-03 / S-1** — Evidence layer decision + `/work`
3. **UX-07** — Now freshness
4. **UX-11** — Contact

These require content judgment.

---

### Phase 2 — Homepage mechanics

**One Claude session**

5. **UX-04** — Reduce 175vh → ~110vh
6. **UX-05** — Protect onward links
7. **UX-14** — Final CTA hierarchy

These are related and should ideally be implemented and tested together.

---

### Phase 3 — WebGL + accessibility

**One new Claude session**

8. **Audit 01 F-08** — Idle WebGL
9. **UX-06** — Mobile text/WebGL separation
10. **UX-12** — Reduced-motion architecture

**Do not run these in parallel.**

They all touch the same rendering system.

---

### Phase 4 — Responsive polish

These can run independently:

11. **UX-08** — Mobile hit areas
12. **UX-09** — Nav breakpoint
13. **UX-10** — Mobile nav descriptors
14. **UX-13** — Visual hierarchy

---

### Phase 5 — Later

15. **UX-15** — Desktop reading width
16. **SEO-05/06** — external identity + FinTrack links
17. **SEO-12** — sitemap generator

---

# One important cross-audit conclusion

Audit 01, 02 and 03 are now telling a remarkably consistent story:

```text
AUDIT 01
Performance is good.
But WebGL/reveal behavior is wasteful.

AUDIT 02
SEO foundation is good.
But machine-readable identity/evidence is thin.

AUDIT 03
UX implementation is good.
But identity/evidence/journey completion is weak.
```

So I would **not spend the next development cycle polishing micro-interactions**.

The highest-value changes are:

### 1. Introduce yourself immediately

**Ashik Dinesh Chembra**

### 2. Make `/now` actually credible

Current + dated + specific.

### 3. Give the site evidence

**FinTrack / Work**

### 4. Cut the homepage in half

10 screens → ~6.

### 5. Make the site's navigation actually lead somewhere

No terminal pages.

### 6. Make the 3D scene serve the content

Not compete with it.

That's the difference between a site that says **"I have interesting thoughts"** and one that communicates **"this is who I am, this is what I build, this is how I think, and here's enough evidence for you to decide whether you care."**

**Confidence: 0.97**

**Key caveat:** UX-03/S-1 is the only item where engineering cannot solve the underlying problem. The site needs real evidence from you; Claude can build the container and information architecture, but it cannot legitimately manufacture the evidence. 
