**Audit 04 — Visual Design & Look/Feel**. 

This is the audit where I would be **most selective**. The report identifies 18 findings, but some are genuine defects, some are taste-level recommendations, and some would risk turning Ashik.co into a more generic "designed portfolio" while trying to make it less generic.

My overall conclusion:

> **Do not redesign the site. Repair the bespoke parts, strengthen the composition system, and remove the generic visual patterns selectively.**

The **ADC monogram, Daylight concept, and Apex drive are the assets worth protecting**. 

---

# 1. My disposition of all 18 findings

| Finding                               | Decision                              | Priority | Model  | Effort | New chat?                      |
| ------------------------------------- | ------------------------------------- | -------: | ------ | ------ | ------------------------------ |
| **VIS-01 Scene crosses type**         | **FIX**                               |       P0 | Opus   | High   | Yes                            |
| **VIS-02 Broken car geometry**        | **FIX**                               |       P0 | Opus   | High   | Yes                            |
| **VIS-03 Empty desktop canvas**       | **FIX, but redesign carefully**       |       P1 | Opus   | High   | Yes                            |
| **VIS-04 No shared grid/baseline**    | **FIX**                               |       P1 | Opus   | High   | Yes                            |
| **VIS-05 Monospace overuse**          | **FIX**                               |       P1 | Sonnet | Medium | Yes                            |
| **VIS-06 No imagery**                 | **FIX selectively**                   |       P1 | Opus   | High   | Yes                            |
| **VIS-07 Homepage pacing**            | **FIX**                               |       P0 | Sonnet | Medium | **Same chat as VIS-01/02? No** |
| **VIS-08 Theme toggle too prominent** | **FIX**                               |       P2 | Sonnet | Low    | Yes                            |
| **VIS-09 Generic CTA pair**           | **FIX**                               |       P2 | Sonnet | Medium | Yes                            |
| **VIS-10 FuelCard inconsistency**     | **FIX**                               |       P2 | Sonnet | Medium | Yes                            |
| **VIS-11 Monochrome palette**         | **DEFER**                             |       P3 | —      | —      | —                              |
| **VIS-12 Mobile typography rags**     | **FIX**                               |       P1 | Sonnet | Medium | Yes                            |
| **VIS-13 Conviction 18ch cap**        | **FIX**                               |       P1 | Sonnet | Low    | Yes                            |
| **VIS-14 Gradient sweep**             | **FIX**                               |       P2 | Sonnet | Medium | Yes                            |
| **VIS-15 Sparks**                     | **FIX**                               |       P1 | Opus   | Medium | Yes                            |
| **VIS-16 Promote Daylight**           | **MODIFY, don't fully implement yet** |       P2 | Opus   | Medium | Yes                            |
| **VIS-17 Dead tokens**                | **FIX**                               |       P3 | Sonnet | Low    | Yes                            |
| **VIS-18 Mobile menu void**           | **DEFER**                             |       P3 | —      | —      | —                              |

The key is that **VIS-01, VIS-02, VIS-07, VIS-12, VIS-13 and VIS-15 are actual visual defects**.

VIS-03, VIS-04, VIS-05 and VIS-06 are **system-level quality issues**.

VIS-08–10 and VIS-14 are **refinements**.

VIS-11, VIS-16 and VIS-18 are where I would resist the auditer's instinct to keep adding things.

---

# 2. VIS-01 — Fix the WebGL/text collision

**Verdict: Absolutely fix.**

This is the most obvious visual defect.

The scene is supposed to create atmosphere around the content. Instead, its lines literally cross the words.

The particularly important point is that **Daylight already demonstrates the correct direction**: its full-frame veil makes the text considerably more readable. 

### My preferred solution

The audit gives three options:

1. stronger scrim
2. wider scrim
3. clip the actual WebGL line passes

I would pursue **#3**, but implement #1 as a fallback.

Why?

A stronger scrim is hiding the problem.

Clipping the road/spark passes means:

> **The scene knows where the content is.**

That's much more sophisticated.

### Prompt

**Model:** Opus
**Effort:** High
**Chat:** **New**
**Parallel:** **No.** This touches the Apex rendering architecture and should be isolated.

# Fix VIS-01 — Protect the Reading Column from Apex

Fix the verified visual collision between the Apex WebGL scene and foreground typography identified in AUDIT-04.

## PROBLEM

The Apex scene currently renders road edge lines and spark strokes through readable text.

This occurs:

* on desktop
* on mobile
* in Night
* in some Daylight compositions

The problem is especially severe on mobile where the copy spans most of the viewport.

The visual hierarchy must be:

TEXT
above / protected from
AMBIENT SCENE

not:

TEXT
intersected by
BRIGHT WEBGL GEOMETRY

## FIRST: INSPECT

Inspect:

* src/components/ApexScene.astro
* src/scripts/apex/scene/scene.js
* related render passes
* scene compositing
* canvas positioning
* existing scrim implementation

Understand whether road lines, sparks, car geometry and atmospheric elements are rendered in separate passes.

## PREFERRED SOLUTION

Where technically feasible, prevent the road-edge line pass and spark pass from entering the foreground reading region.

The preferred implementation is a real spatial/compositing boundary rather than merely darkening the entire scene.

The reading region should correspond to the actual text column at desktop widths.

At mobile widths, where the text spans most of the viewport, establish a larger protected region or use the existing Daylight-style full-frame veil.

## FALLBACK

If true clipping against the text bounding box is impractical or brittle:

* strengthen the Night reading scrim below 1024px
* extend the desktop scrim farther right
* use a softer multi-stop falloff rather than a single linear transition

Do not simply reduce the entire scene opacity globally.

## IMPORTANT

Do not:

* remove Apex
* remove the road
* remove the car
* flatten the scene
* alter typography
* change page copy
* add a permanent opaque overlay

Preserve the visual identity.

## VERIFICATION

Test at:
320×844
390×844
414×896
834×1112
1440×900
1920×1080

Test:
Night
Daylight
normal motion
reduced motion

Inspect every homepage beat.

Confirm:

* no bright road/spark geometry crosses readable text
* scene remains visible
* text remains legible
* no visible hard clipping edge
* no new compositing artifacts
* performance remains acceptable

Report:

* approach chosen
* files changed
* visual tradeoffs
* before/after screenshots or measurements where available

---

# 3. VIS-02 — Fix the broken car

**Verdict: Critical.**

This one matters because the broken geometry is not some obscure technical artifact.

It's sitting beside:

> `hello@ashik.co`

That's the final impression.

The audit found this consistently across DPRs, so don't dismiss it as rendering noise. 

### My recommendation

**Repair first. Cull second.**

Don't immediately hide the geometry with camera tricks.

The car is supposed to be the site's signature visual.

### Prompt

**Model:** Opus
**Effort:** High
**Chat:** **New**
**Parallel:** No.

# Fix VIS-02 — Repair Apex Car Geometry

Fix the persistent Apex car geometry defects identified in AUDIT-04.

## VERIFIED PROBLEMS

At the final invite beat and other camera states:

* front-left suspension/wheel geometry disconnects
* bumper geometry detaches
* long vertical yellow lines extend unnaturally through the frame
* stray hairlines appear beneath the car
* rear tail-light geometry can visually resemble literal "Y" glyphs

The defects persist at 1× and 2× DPR.

## FIRST: INSPECT

Inspect:

* src/scripts/apex/scene/car.js
* camera configuration
* transforms
* wheel/suspension geometry
* bumper geometry
* light-beam generation
* ground/road line generation

Map each visual artifact back to its source geometry or transform.

Do not make random visual adjustments.

## REPAIR

Fix the underlying geometry/transform calculations where practical.

Specifically investigate:

1. front-left wheel/suspension disconnect
2. bumper detachment
3. runaway vertical light lines
4. stray hairline beneath vehicle
5. rear tail-light geometry

For light beams:

* establish sensible maximum length
* prevent geometry from extending beyond the intended visual field
* preserve the intended perspective

For tail lights:

* modify geometry if necessary so they read as vehicle lighting rather than letterforms

## FALLBACK

If a specific camera angle exposes geometry that cannot be made robust:

* constrain that camera state
* adjust the relevant camera path
* or hide the offending geometry in that state

Do NOT hide the entire car.

## IMPORTANT

The final invite beat is the highest-priority visual state.

The car must look deliberate there.

Do not change:

* page copy
* CTA
* overall Apex concept
* theme system

## VERIFICATION

Test all major camera states across:

* 1× DPR
* 2× DPR
* desktop
* tablet
* mobile
* Night
* Daylight

Pay special attention to the final invite beat.

Confirm:

* no detached wheel geometry
* no detached bumper
* no runaway vertical lines
* no stray hairlines
* tail lights read correctly

Report each artifact found, root cause, fix and verification result.

---

# 4. VIS-03 — Fix the empty desktop composition, but don't build a giant rail system

This finding is correct, but I **partially disagree with the proposed solution**.

The audit says:

> Put a persistent metadata rail across all pages.

That's one solution.

But forcing the same right rail onto:

* Story
* Now
* Contact
* 404

could make the site feel like a design system demo.

I'd rather establish a **shared asymmetric composition system**:

```text
CONTENT          SECONDARY FIELD
───────          ───────────────
main              metadata
                  image
                  chapter
                  date
                  artefact
```

The second field can vary by page.

For example:

### Story

Right side:

```text
CH. 03 / 05
AI AS COLLABORATOR
```

### Now

Right side:

```text
2026 / 08
CURRENT
```

### Contact

Right side:

```text
OPEN TO
PRODUCT
AI
BUILDING
```

### 404

Probably **don't** force a rail there.

This gives the site a real composition system without making every page identical.

**Confidence: 0.89**

### Prompt

**Model:** Opus
**Effort:** High
**Chat:** New
**Parallel:** No.

# Fix VIS-03 — Establish a Real Desktop Composition System

Address the desktop composition weakness identified in AUDIT-04.

## PROBLEM

Several interior pages use approximately half the viewport for the primary content and leave the remaining desktop canvas visually empty.

The site currently reads as a narrow mobile composition expanded onto a desktop canvas.

## OBJECTIVE

Create a deliberate asymmetric desktop composition system.

Do NOT simply center the existing content.

Do NOT force identical content into the right side of every page.

## DESIGN PRINCIPLE

Use a primary content column plus a secondary visual/informational field.

The secondary field should vary by page according to actual content.

Examples:

STORY:
chapter position / chapter metadata / contextual information

NOW:
date / current-state metadata / project status

CONTACT:
availability/context / identity information

FUEL:
supporting metadata or visual content

404:
do not force a secondary rail if it does not improve the composition

## GRID

Use the shared grid created by VIS-04 if VIS-04 has already been implemented.

Otherwise establish a provisional composition that can later migrate cleanly to the shared grid.

## IMPORTANT

Do not fill empty space merely for the sake of filling it.

Possible secondary content:

* metadata
* dates
* section markers
* contextual captions
* real imagery
* project artefacts

Do NOT use:

* decorative boxes
* fake statistics
* invented metadata
* arbitrary shapes

## RESPONSIVE BEHAVIOR

The secondary field should collapse naturally on tablet/mobile.

Do not create horizontal overflow.

## VERIFICATION

Compare:

* 1440×900
* 1920×1080
* 834×1112
* 390×844

Check all major pages.

The desktop composition should feel intentional without making the site denser than necessary.

Report the composition system and page-specific implementation.

---

# 5. VIS-04 — Build a shared grid

**Verdict: Fix.**

This is infrastructure, not decoration.

The audit found several independent grid definitions and two different rail widths: **180px and 160px**. 

That's exactly the sort of thing that slowly makes a site feel "almost right."

### But don't over-engineer the 12-column requirement

A 12-column grid is a useful **design abstraction**, not necessarily something every component needs to literally implement with `grid-template-columns: repeat(12, 1fr)`.

The key is:

* shared content edges
* shared gutters
* shared rail width
* shared measure
* predictable spacing

### Prompt

**Model:** Opus
**Effort:** High
**Chat:** New
**Parallel:** No.

# Fix VIS-04 — Establish a Shared Layout Grid

Refactor the visual layout system based on AUDIT-04.

## OBJECTIVE

Create a shared horizontal composition system so major pages align to common verticals.

The system should establish:

* content max width
* page gutters
* column/gutter relationships
* primary reading column
* secondary metadata/visual column
* card grid behavior

## TASK

Inspect:

* src/styles/tokens.css
* src/styles/base.css
* src/pages/story.astro
* src/pages/now.astro
* src/pages/fuel.astro
* src/pages/contact.astro
* src/components/NowGroup.astro
* relevant shared components

Design a shared grid abstraction.

A 12-column conceptual grid is acceptable, but do not force every component to literally use a 12-column CSS grid if a simpler abstraction provides the same alignment guarantees.

Eliminate duplicated ad-hoc rail widths such as:
160px and 180px.

Create shared tokens for:

* layout gutter
* reading measure
* rail width
* column gap

## BASELINE

Review the existing typography line-heights.

Where safe, normalize major type line-heights toward a consistent 4px rhythm.

Suggested candidates:
96
64
48
36
32
28
24
20

Do NOT blindly change every line-height.

Typography must remain optically correct.

## IMPORTANT

Preserve:

* current typography
* responsive behavior
* existing visual identity

Do not redesign components while doing the grid refactor.

## VERIFICATION

At 1440px and 1920px inspect:

* Story
* Now
* Fuel
* Contact

Confirm major content edges align.

At mobile/tablet confirm the grid collapses cleanly.

Run visual regression checks before/after.

Report:

* grid rules
* tokens added/removed
* components migrated
* any intentional exceptions

---

# 6. VIS-05 — Demote monospace

**Verdict: Strong yes.**

This is one of the most useful visual corrections in the audit.

The mono face should communicate:

> system / metadata / timestamp / index

not:

> everything I write.

The current `/now` page apparently reads like a terminal. That undermines the editorial/personal positioning.

### Fix

Keep mono for:

* labels
* dates
* chapter numbers
* metadata
* BUILDING
* timestamps

Use General Sans for:

* descriptions
* explanatory paragraphs
* supporting statements

Also give beat 03 a real display statement.

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes, but only after VIS-04 if you want the grid/typography system settled first.

# Fix VIS-05 — Restore Typographic Hierarchy

Reduce the overuse of monospace identified in AUDIT-04.

## PRINCIPLE

JetBrains Mono should function as:

* metadata
* labels
* indices
* timestamps
* technical state

It should not be the default reading face.

## TASK

Inspect all uses of:

* .mono
* .kicker
* mono typography tokens
* Now page descriptions
* Contact supporting copy
* homepage beat 03

Convert long-form explanatory text currently rendered in monospace to the site's General Sans body styles.

Priority:

1. /now intro
2. /now descriptions
3. /contact supporting copy
4. any other sentence-length mono content

Keep mono for:

* BUILDING
* dates
* chapter labels
* indices
* metadata
* status labels

## HOMEPAGE BEAT 03

Give the Now beat a display-level statement consistent with the other homepage beats.

Do not invent new content.

Use existing Now positioning/content where possible.

## IMPORTANT

Do not eliminate monospace.

The goal is seasoning, not removal.

## VERIFICATION

Compare before/after:

* visual hierarchy
* reading comfort
* page identity
* mobile rendering

Check that:

* mono remains clearly identifiable as metadata
* body copy consistently uses the reading face
* /now no longer feels like terminal output

---

# 7. VIS-06 — Add imagery, but do it strategically

**Verdict: Yes, but this is a content project, not merely a UI task.**

I strongly agree that **zero `<img>` elements** is a problem for this particular site.

The site's thesis is:

> know the founder before the company exists

Yet the site shows almost nothing human.

However, I would **not automatically add book covers, film stills and place photography everywhere**.

That risks turning `/fuel` into a Pinterest board.

### Priority

1. **Founder portrait**
2. **FinTrack visual evidence**
3. Optional Fuel imagery

The first two materially strengthen the brand.

### Prompt

**Model:** Opus
**Effort:** High
**Chat:** **New**
**Parallel:** No — content/assets must be supplied or approved first.

# Implement VIS-06 — Introduce Real Imagery

Address the absence-of-imagery problem identified in AUDIT-04.

## STRATEGIC OBJECTIVE

Introduce visual evidence without turning Ashik.co into a conventional portfolio or image-heavy editorial site.

## PRIORITY

1. Founder portrait
2. Real FinTrack visual evidence
3. Optional Fuel imagery

## PHASE 1 — PORTRAIT

Prepare a portrait treatment for /contact and/or /story.

The image must be a real user-supplied image.

Do not generate or fabricate a portrait.

Design the image as part of the existing visual system:

* appropriate crop
* restrained treatment
* existing border/radius language
* existing color treatment

Do not create a generic circular avatar.

## PHASE 2 — FINTRACK

If real screenshots/assets are available, create a restrained FinTrack evidence section.

Potential content:

* 1 primary screenshot
* 1–2 supporting views
* concise caption/context

Do not invent product UI.

Do not fabricate metrics.

Do not fabricate product states.

## PHASE 3 — FUEL

Do not automatically add imagery to every Fuel card.

First evaluate whether imagery improves the page.

If imagery is added:

* use a consistent visual treatment
* preserve the opinion/take-first hierarchy
* avoid visual clutter
* ensure licensing/usage rights are valid

## RESPONSIVE

Images must:

* preserve aspect ratio
* avoid CLS
* use appropriate dimensions
* remain sharp at 2× DPR
* not dominate the typography

## IMPORTANT

Do not add stock photography.

Do not use AI-generated imagery to represent real experiences.

Do not add imagery merely to occupy whitespace.

The imagery must carry meaning or evidence.

Report:

* assets required from user
* components changed
* responsive treatment
* performance implications

---

# 8. VIS-07 — Fix homepage pacing

This overlaps heavily with **Audit 03 UX-04**.

The visual audit independently confirms the same problem:

> 175vh beats + fade-out = ~10 screens with blank gaps. 

That's strong evidence.

### Important

Don't implement both Audit 03's:

> 110vh

and Audit 04's:

> 120vh

as two separate experiments.

Pick one test range.

I would start at **110–120vh**, then measure.

### Prompt

Use the **UX-04 prompt from Audit 03**, but modify the target to:

> Test 110–120vh and select the value that produces the strongest rhythm at ~6 screens.

**Model:** Sonnet
**Effort:** Medium
**Chat:** **New**
**Parallel:** No.

This should be handled together with **UX-05** and **UX-14** because they're all part of the same scroll composition.

---

# 9. VIS-08 — Demote the theme toggle

**Verdict: Fix.**

This is an obvious hierarchy issue.

The theme preference should not be visually louder than:

> Story · Now · Fuel · Contact

### Desired hierarchy

```text
ADC       Home Story Now Fuel Contact     Daylight
```

not:

```text
ADC       Home Story Now Fuel Contact   [DAYLIGHT]
```

### Prompt

**Model:** Sonnet
**Effort:** Low
**Chat:** New
**Parallel:** Yes.

# Fix VIS-08 — Rebalance Header Hierarchy

Fix the header visual hierarchy identified in AUDIT-04.

## OBJECTIVE

Navigation should visually outrank the theme preference.

## TASK

Inspect:

* Header.astro
* ThemeToggle.astro
* header styles
* active navigation indicator

Change the theme control from a visually heavy filled pill toward a restrained text/label treatment.

The theme control should:

* remain discoverable
* remain keyboard accessible
* preserve functionality
* visually sit below primary navigation

Increase navigation presence slightly through:

* typography
* contrast
* spacing
* active state

Improve the current-page indicator so it reads clearly as navigation state rather than a tiny play icon.

## MOBILE

The menu should remain the primary navigation affordance.

The theme control can move into the mobile menu if that creates a cleaner hierarchy.

Do not remove theme switching.

## IMPORTANT

Do not redesign the entire header.

Do not introduce a new component system.

## VERIFICATION

Test:

* desktop
* tablet
* mobile
* menu open
* Night
* Daylight
* keyboard focus

Confirm navigation is visually more important than the theme control.

---

# 10. VIS-09 — Redesign the CTA pair

**Verdict: Fix.**

I agree with the audit here.

The buttons are generic relative to the rest of the site.

The most interesting recommendation is:

> remove the arrow.

I agree.

"What's I'm doing now" already implies direction.

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes, but ideally after VIS-08 because both affect the interaction hierarchy.

# Fix VIS-09 — Make the CTA Pair Distinctive

Refine the homepage CTA pair identified in AUDIT-04.

## OBJECTIVE

Make the primary and secondary CTAs feel like part of Ashik.co rather than generic SaaS buttons.

## PRIMARY

Inspect the existing primary CTA.

Move toward:

* smaller radius, approximately 6px
* existing ember fill
* strong readable label
* no trailing arrow if the label already communicates destination

Preserve the existing hover/focus behavior unless it conflicts with the new treatment.

## SECONDARY

Make the secondary action intentionally related to the primary.

Options to evaluate:

1. matching-radius outlined button with stronger border
2. quiet text-link treatment

Choose the option that creates the strongest deliberate pair.

Do not leave it looking like "filled button + barely visible border."

## IMPORTANT

Do not:

* add gradients
* add excessive shadows
* add glass effects
* introduce another accent color
* use a generic SaaS button treatment

The design should remain hard-edged, technical and editorial.

## VERIFICATION

Test:

* desktop
* tablet
* mobile
* hover
* focus
* reduced motion
* Night
* Daylight

Confirm the CTA pair looks intentional and remains accessible.

---

# 11. VIS-10 — Unify FuelCard

**Verdict: Fix.**

This is another strong finding.

A component should not fundamentally change its information hierarchy depending on where it's rendered.

I agree with:

> **take-first everywhere.**

Because the take is the actual editorial value.

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes.

# Fix VIS-10 — Unify FuelCard Hierarchy

Refactor FuelCard so it has one consistent visual hierarchy everywhere.

## OBJECTIVE

Use the take-first hierarchy consistently:

1. editorial take/opinion
2. title
3. attribution
4. metadata

The take is the primary content signal.

## TASK

Inspect:

* src/components/FuelCard.astro
* /fuel implementation
* homepage Fuel beat

Remove the page-dependent hierarchy controlled by emphasizeTake or equivalent logic.

Use one consistent hierarchy across all contexts.

## RHYTHM

Replace content-dependent margin-top:auto behavior where it creates unpredictable vertical gaps.

Use a deliberate fixed spacing relationship.

Do not force equal-height cards if that produces unnecessary whitespace.

## ATTRIBUTION

Put attribution on its own line/block.

Prevent mono attribution text from wrapping awkwardly into the title.

## MOBILE

Check:

* title wrapping
* opinion wrapping
* attribution wrapping
* card height
* spacing

## IMPORTANT

Do not change the actual Fuel content.

Do not introduce images in this task.

Do not redesign the entire card.

## VERIFICATION

Compare Fuel cards:

* /fuel
* homepage beat 04

They should now clearly be the same component with the same hierarchy.

---

# 12. VIS-11 — Do NOT introduce a second accent yet

This is where I disagree with the audit.

The audit proposes introducing another accent color because the site is too monochrome.

I would **not do that yet**.

Why?

Your site already has a genuinely interesting **Night / Daylight duality**.

Adding blue/purple/green/etc. would make the visual language more conventional, not less.

The problem isn't:

> "There isn't enough color."

The problem is:

> **"The existing visual hierarchy isn't using its limited color language strongly enough."**

First fix:

* contrast
* surfaces
* rules
* typography
* imagery
* Daylight
* WebGL

Then reassess.

**Decision: defer.**

---

# 13. VIS-12 — Fix mobile typography

**Verdict: Fix.**

This is a real typographic defect.

The hero currently creates awkward line lengths:

```text
I build
AI products.
Next: AI
companies.
```

That's not intentional enough to justify the result.

### One important change

Don't blindly remove the `<span>` structure everywhere.

Those spans may exist specifically to control the visual animation.

Claude should make them responsive without breaking the animation architecture.

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes.

# Fix VIS-12 — Improve Mobile Typography

Fix the mobile headline wrapping identified in AUDIT-04.

## PROBLEM

At approximately 390px:

* hero headline creates awkward short lines
* section statements produce uneven line lengths
* FuelCard headlines create poor orphans

## OBJECTIVE

Make mobile typography feel intentionally composed.

## TASK

Inspect:

* display-xl
* t-h1
* t-h2
* text-wrap rules
* hard-coded headline spans in index.astro
* responsive typography tokens

Below 640px:

1. Test reducing display-xl toward approximately 2.25rem.
2. Prefer text-wrap: pretty over balance where it produces better natural line breaks.
3. Preserve deliberate line breaks only where they materially improve the composition.
4. Ensure animation spans remain compatible with the reveal system.

Do not blindly remove spans if they are required for animation.

## HERO

Target approximately three strong lines at 390px rather than four awkwardly balanced lines.

Do not rewrite the headline.

## SECTION HEADLINES

Improve line balance without forcing artificial equal line lengths.

## FUEL CARDS

Avoid one- or two-word orphan lines where practical.

Do not use arbitrary <br> elements for every card.

## VERIFICATION

Test:
320
360
375
390
414
480
640

Check:

* hero
* beat headlines
* FuelCard
* Story headings
* Contact heading

Confirm typography remains strong at all widths.

---

# 14. VIS-13 — Fix the conviction width

**Verdict: Fix.**

The current `18ch` cap is too restrictive for 64px display type.

The audit is right: the empty right half of the desktop viewport could absorb the additional width.

I would start at **24ch**, not remove the cap completely.

### Prompt

**Model:** Sonnet
**Effort:** Low
**Chat:** New
**Parallel:** Yes.

# Fix VIS-13 — Improve Conviction Statement Rags

Fix the overly narrow conviction statement measure identified in AUDIT-04.

## TASK

Inspect:

* Conviction.astro
* conviction styles
* desktop/mobile typography

Change the current approximately 18ch max-width to a wider measure, initially approximately 24ch.

Do not immediately remove the max-width entirely.

The objective is to reduce:

* two-word orphan lines
* excessive four-line wrapping
* visually uneven rags

## CONTENT

There are only five conviction statements.

Use deliberate manual line breaks only where they materially improve the composition and are stable across desktop sizes.

Do not hard-code desktop line breaks that produce bad mobile layouts.

## VERIFICATION

Test:
390
834
1440
1920

Confirm:

* conviction statements remain visually dominant
* rags improve
* mobile remains natural
* no overflow

---

# 15. VIS-14 — Fix the gradient sweep

**Verdict: Fix, but don't over-engineer it.**

The signature gradient should look deliberate.

A hard clip edge cutting:

> thin|king

in half is not acceptable for the site's signature effect. 

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** No — run after the scroll/pacing changes.

# Fix VIS-14 — Refine Signature Gradient Sweep

Fix the hard-edged gradient sweep identified in AUDIT-04.

## PROBLEM

The current clip-path sweep can rest with a hard vertical edge cutting through the middle of a word.

## OBJECTIVE

Make the effect feel intentional at every resting scroll position.

## PREFERRED APPROACH

Replace the hard clip edge with a soft leading edge using a CSS mask or equivalent.

The leading edge should be approximately 1–1.5em wide.

Do not create a large blurred region.

## WORD BOUNDARIES

Investigate whether the sweep can advance between words rather than through individual glyphs.

If the current architecture cannot support reliable word-boundary quantization without introducing brittle DOM logic, prioritize the soft edge instead.

Do not over-engineer this.

## VERIFICATION

Test at natural resting scroll positions across:

* all five homepage beats
* desktop
* mobile
* Night
* Daylight

Confirm:

* no visually awkward half-painted words
* effect remains noticeable
* effect does not become slow or muddy
* reduced-motion behavior remains correct

---

# 16. VIS-15 — Fix the sparks

**Verdict: Fix.**

This is another place where the bespoke animation currently looks like a debug visualization.

The sparks should originate from the car, not some arbitrary point behind it.

### Prompt

**Model:** Opus
**Effort:** Medium
**Chat:** New
**Parallel:** No — run as part of the Apex cleanup, not simultaneously with other Apex edits.

# Fix VIS-15 — Rework Apex Sparks

Fix the Apex spark treatment identified in AUDIT-04.

## CURRENT PROBLEM

The sparks currently:

* appear detached from the car
* use relatively uniform line segments
* lack convincing taper/falloff
* can read as debris/scratches
* look particularly poor in Daylight

## OBJECTIVE

Make the sparks read as energy generated by the moving vehicle.

## TASK

Inspect the particle/spark generation code.

Anchor emission to the vehicle's rear contact/drive region rather than a fixed unrelated world point.

Introduce controlled variation in:

* lifetime
* length
* alpha
* width
* direction

Use taper/falloff so segments do not all have identical visual weight.

Avoid noisy randomization.

The effect should remain restrained.

## DAYLIGHT

Evaluate two options:

1. warm ember-tinted sparks
2. suppress sparks in Daylight

Choose based on actual rendered contrast and visual quality.

Do not use dark grey hairlines if they read as scratches.

## IMPORTANT

Do not increase particle count to compensate.

The objective is better visual semantics, not more activity.

Coordinate with VIS-01 so sparks never interfere with readable text.

## VERIFICATION

Test:

* Night
* Daylight
* desktop
* mobile
* multiple camera states

Confirm sparks clearly originate from the vehicle and read as motion rather than debris.

Check performance impact.

---

# 17. VIS-16 — Promote Daylight, but not yet as a first-run takeover

This is the most interesting strategic recommendation in the audit.

I **agree that Daylight is under-exposed**.

But I disagree with:

> "Make Daylight the visible half of a first-run moment."

That risks making the site feel like it's selling a theme feature.

The theme is a **supporting brand idea**, not the site's core proposition.

I'd instead make Daylight **more discoverable**:

### Better:

```text
Night / Daylight
```

as a restrained header control.

Then perhaps the first time someone switches it:

> **Daylight changes the scene, not just the palette.**

That's enough.

Don't build an onboarding modal.

### Prompt

**Model:** Opus
**Effort:** Medium
**Chat:** New
**Parallel:** No — run after VIS-08 and Apex cleanup.

# Refine VIS-16 — Give Daylight More Presence

Improve the discoverability of the Daylight theme identified in AUDIT-04.

## OBJECTIVE

Daylight is a genuine sibling visual system, not merely a color inversion.

Make that more discoverable without turning the website into a theme-demo.

## TASK

Inspect:

* ThemeToggle.astro
* header
* Daylight token system
* Apex Daylight rendering

After VIS-08 has reduced the visual weight of the theme control, make the control clearer rather than heavier.

Consider a concise label such as:

Night / Daylight

or equivalent existing terminology.

If the site already has a first-use mechanism, consider a subtle one-time indication that Daylight changes the scene as well as the palette.

Do NOT introduce:

* onboarding modal
* tooltip tour
* large announcement
* forced theme switch
* intrusive first-run overlay

## DAYLIGHT QUALITY

Ensure Daylight remains visually coherent after:

* VIS-01
* VIS-15
* VIS-08

The goal is to make it discoverable, not dominant.

## VERIFICATION

Test:

* first visit
* theme switching
* navigation persistence
* mobile menu
* Night
* Daylight

Confirm the theme remains a preference rather than becoming the site's primary message.

---

# 18. VIS-17 — Clean token debt

**Verdict: Yes, but trivial.**

Delete unused:

* `--space-10`
* `--space-11`
* `--radius-lg`
* `--dur-dawn`
* `--adc-ember-bright`

And investigate the raw `rgba()` values in Apex.

However, I would **not use `color-mix()` automatically** if browser compatibility or WebGL integration makes that awkward.

The goal is token consistency, not "must use color-mix."

### Prompt

**Model:** Sonnet
**Effort:** Low
**Chat:** New
**Parallel:** Yes.

# Fix VIS-17 — Remove Token Debt

Clean the design-token inconsistencies identified in AUDIT-04.

## TASK

Inspect:

* src/styles/tokens.css
* src/styles/base.css
* ApexScene.astro
* all token consumers

Identify and remove tokens with genuinely zero consumers:

* --space-10
* --space-11
* --radius-lg
* --dur-dawn
* --adc-ember-bright

Before deleting, verify there are no dynamic/template references.

## APEX COLORS

Inspect raw rgba() values in ApexScene.astro that duplicate:

* --adc-heat
* --adc-ember

Refactor them toward the shared token system if this can be done without:

* browser compatibility problems
* visual changes
* performance regressions
* breaking canvas/WebGL behavior

Do not introduce complexity merely to eliminate a few literals.

## VERIFICATION

Run:

* build
* tests
* token-reference search
* visual comparison

Confirm no dead token references remain.

---

# 19. VIS-18 — Leave the mobile menu alone for now

The audit calls the lower half of the mobile menu empty.

That's technically true.

But I don't think:

> "empty space = problem"

is always valid.

The mobile menu is apparently **the strongest composition on the site**.

I'd rather preserve its restraint than stuff:

* email
* theme
* last updated
* footer

into it simply because there's room.

The menu may actually benefit from the breathing room.

**Decision: defer.**

---

# What I would NOT implement from Audit 04

There are four recommendations I'd explicitly resist:

### 1. Don't add a second accent color yet

Your restraint is part of the identity.

### 2. Don't fill every empty desktop pixel

Whitespace needs purpose, not occupation.

### 3. Don't turn Daylight into an onboarding feature

It's a clever interaction, not the product.

### 4. Don't fill the mobile menu just because there's empty space

The current menu apparently has the best typography and composition on the site. Preserve that.

---

# Execution order matters

This audit has **significant overlap with Audits 01 and 03**, particularly around Apex and scroll behavior.

I would **not** launch 15 Claude Code agents at once.

### Phase 1 — Apex repair

**One new Opus chat**

Run:

1. VIS-01 — text protection
2. VIS-02 — car geometry
3. VIS-15 — sparks

These are the same visual subsystem.

Then test Apex thoroughly.

---

### Phase 2 — Scroll architecture

**New Sonnet chat**

Run:

4. VIS-07 / UX-04 — reduce beat dwell
5. UX-05 — protect onward links
6. VIS-14 — gradient sweep
7. UX-14 — final CTA hierarchy

These interact heavily.

---

### Phase 3 — Layout system

**New Opus chat**

Run:

8. VIS-04 — shared grid
9. VIS-03 — desktop composition
10. VIS-13 — conviction width

This should establish the page-level visual grammar.

---

### Phase 4 — Typography/components

**New Sonnet chat**

Run:

11. VIS-05 — mono reduction
12. VIS-10 — FuelCard
13. VIS-12 — mobile typography
14. VIS-08 — header hierarchy
15. VIS-09 — CTA pair

These are mostly independent but collectively affect the visual language.

---

### Phase 5 — Content/evidence

**New Opus chat**

Run:

16. VIS-06 — imagery
17. UX-03 — evidence layer / Work
18. UX-07 — Now freshness
19. UX-11 — Contact

This is where **you need to supply/approve actual content**.

---

### Phase 6 — Cleanup

**New Sonnet chat**

20. VIS-17 — token cleanup

Then:

21. VIS-16 — Daylight discoverability

---

# The bigger conclusion from Audits 01–04

We're now seeing a very clear pattern.

### The site doesn't need more features.

It needs **stronger hierarchy and fewer contradictions**.

The current system has three excellent ideas:

**1. ADC**

A genuinely distinctive monogram.

**2. Daylight**

A real sibling visual world rather than a basic dark/light toggle.

**3. Apex**

An ambitious custom visual system.

Everything else should exist to make those ideas—and **you**—more legible.

Right now Apex is simultaneously:

> the site's biggest differentiator

and:

> its biggest visual liability.

That's why **VIS-01 + VIS-02 + VIS-15** should be treated as one Apex quality pass, not three isolated tickets.

Similarly, the typography, grid, whitespace and scroll issues all point to one broader problem:

> **The design has excellent local decisions but insufficient global composition rules.**

That's what VIS-03 + VIS-04 + VIS-05 + VIS-12 + VIS-13 should solve.

And the UX/SEO audits have already established the other half:

> **The visual identity is stronger than the evidence layer.**

So I would prioritize **proof and composition over adding more visual tricks**.

### Final priority stack

```text
P0  Fix Apex rendering defects
P0  Reduce homepage scroll cost
P0  Put Ashik's identity above the fold
P0  Make /now credible/current

P1  Build evidence layer / Work
P1  Establish shared grid
P1  Fix typography hierarchy
P1  Fix mobile readability
P1  Give pages meaningful onward paths

P2  Refine header + CTA
P2  Unify FuelCard
P2  Improve signature animation
P2  Improve Daylight discoverability

P3  Token cleanup
P3  Secondary color exploration
P3  Mobile-menu expansion
P3  Desktop micro-composition experiments
```

**Confidence: 0.96**

**Key caveat:** VIS-06, UX-03, and parts of VIS-16 cannot be completed responsibly by Claude Code alone. They depend on real assets and factual content from you. The audit is correct that the site currently has an evidence problem; the solution should be **real evidence**, not more decoration. 
