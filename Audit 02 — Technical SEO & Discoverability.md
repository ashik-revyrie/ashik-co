**Audit 02 — Technical SEO & Discoverability**. 

My assessment is slightly different from simply following the audit's priority list: **the site is already technically strong, but there are a few cheap fixes that materially improve entity clarity and search hygiene.** I would fix **7 items**, defer **2**, and deliberately leave **2 alone until the underlying content exists**.

## My recommendation at a glance

| Finding                                 | Decision               | Priority | Model / Effort  |
| --------------------------------------- | ---------------------- | -------: | --------------- |
| **SEO-01 `/404` indexable**             | **FIX**                |       P0 | Sonnet / Medium |
| **SEO-02 `/404` canonical**             | **Bundle with SEO-01** |       P0 | —               |
| **SEO-03 trailing-slash policy**        | **FIX**                |       P1 | Sonnet / Medium |
| **SEO-04 wrong `jobTitle`**             | **FIX**                |       P0 | Sonnet / Low    |
| **SEO-05 no external corroboration**    | **DEFER**              |        — | —               |
| **SEO-06 FinTrack has no link**         | **DEFER**              |        — | —               |
| **SEO-07 missing `WebPage` schema**     | **FIX**                |       P1 | Sonnet / Medium |
| **SEO-08 stale Now page**               | **FIX NOW**            |       P0 | Sonnet / Low    |
| **SEO-09 Story chapters lack headings** | **FIX**                |       P1 | Sonnet / Medium |
| **SEO-10 OG metadata gaps**             | **FIX**                |       P2 | Sonnet / Low    |
| **SEO-11 contextual internal links**    | **DEFER / optional**   |       P3 | —               |
| **SEO-12 sitemap generator**            | **DEFER**              |       P3 | —               |

The important distinction is between **technical defects** and **missing content/assets**.

---

# 1. SEO-01 + SEO-02 — Fix the 404 handling

### What is wrong?

Your `/404` page currently behaves like a normal indexable page:

```text id="1b2q7h"
HTTP 200
canonical = https://ashik.co/404/
indexable
```

The audit found that `/404`, `/404/`, and `/404.html` can all resolve to the same document. 

That's not catastrophic, but there's no reason for Google to potentially index:

> "Page not found — Ashik Dinesh"

as part of your actual site.

### Fix

Add a page-specific:

```text id="p6h7f9"
<meta name="robots" content="noindex">
```

I agree with the audit that the canonical issue effectively disappears once the page is `noindex`.

**Confidence: 0.99**

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes, with SEO-04, SEO-07, SEO-09, SEO-10.
**Do not combine with SEO-03** unless you want a broader SEO configuration pass.

# Fix SEO-01 / SEO-02 — 404 Indexability

Fix the verified 404 SEO issue from AUDIT-02-SEO-DISCOVERABILITY.md.

Do not make unrelated SEO changes.

## PROBLEM

The site's custom 404 page currently:

* returns HTTP 200 when directly requested
* emits a canonical URL
* has no robots noindex directive
* can be reached through multiple URL forms

The page should not be indexed as normal site content.

## TASK

Inspect:

* src/pages/404.astro
* src/layouts/Base.astro
* any page metadata/configuration helpers

Implement a clean page-specific mechanism allowing the 404 page to emit:

<meta name="robots" content="noindex">

while preserving normal indexability for all legitimate pages.

Do NOT globally add noindex.

Do NOT change the canonical strategy for normal pages.

Determine whether the existing Base layout should receive a small optional `robots` prop or whether another cleaner mechanism already exists.

## CANONICAL

Once noindex is implemented, do not create a separate canonical strategy for the 404 page unless inspection reveals a genuine reason to do so.

The priority is preventing the error page from being treated as indexable content.

## VERIFICATION

Build the production site and inspect:

* /
* /story
* /fuel
* /now
* /contact
* /404

Confirm:

* legitimate pages remain indexable
* 404 contains noindex
* normal canonical tags remain unchanged
* build succeeds
* no unrelated metadata changes occurred

Report files changed and exact behavior.

---

# 2. SEO-04 — Fix `jobTitle`

This is the **most important SEO finding after the 404 issue**, in my view.

The website says:

> **"Lead Business Analyst by title. Product builder by practice."**

But the structured data says:

> `jobTitle: "AI Product Builder"`

That's a semantic contradiction. 

Structured data should be the boring, factual representation.

So I would make:

```text id="c8qj4w"
jobTitle: "Lead Business Analyst"
```

and let your normal copy communicate the more interesting:

> Product builder by practice.

That's cleaner because `jobTitle` is supposed to describe the person's actual occupational title.

**Confidence: 0.99**

### Prompt

**Model:** Sonnet
**Effort:** Low
**Chat:** New
**Parallel:** Yes.

# Fix SEO-04 — Correct Person Schema Job Title

Fix the structured-data contradiction identified in AUDIT-02.

## VERIFIED CONTEXT

The website's visible positioning says:

"Lead Business Analyst by title. Product builder by practice."

However, the Person JSON-LD currently uses:

jobTitle: "AI Product Builder"

This incorrectly collapses the distinction between formal occupation and personal practice.

## TASK

Inspect:

* src/data/site.ts
* src/layouts/Base.astro
* all references to jobTitle

Change the structured-data `jobTitle` to the literal formal title:

"Lead Business Analyst"

Do NOT change the visible brand positioning copy.

Do NOT replace "Product builder by practice" with "Lead Business Analyst" throughout the site.

The goal is:

Structured data:
Lead Business Analyst

Visible positioning:
Lead Business Analyst by title. Product builder by practice.

If there is an existing description field, ensure it can carry the broader builder positioning without misrepresenting it as the formal job title.

## VERIFICATION

Build the site.

Inspect the JSON-LD on:

* /
* /story
* /fuel
* /now
* /contact

Confirm:

* jobTitle is correct
* visible hero copy is unchanged
* JSON-LD remains valid
* no unrelated schema changes occurred

Report the exact files changed.

---

# 3. SEO-07 — Add `WebPage` structured data

I agree with this one.

Currently every page essentially tells search engines:

```text id="jpl8q3"
There is a Person.
There is a Website.
```

But it doesn't explicitly model:

```text id="p9k1zs"
This specific URL is a WebPage
This is its name
This is its description
This is part of Ashik's website
This page is about/by Ashik
```

The data already exists in `Base.astro`, so this is relatively cheap. 

### One thing I would change from the audit

Don't over-engineer the graph.

You don't need:

* Article
* BreadcrumbList
* random CreativeWork nodes
* elaborate SEO schema

For this site, **Person + WebSite + WebPage** is enough.

**Confidence: 0.96**

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes.

# Fix SEO-07 — Add Per-Page WebPage Schema

Improve the site's JSON-LD entity graph as identified in AUDIT-02.

## CURRENT STATE

The site currently emits Person + WebSite structured data.

Every page receives effectively the same graph.

The page-specific values already exist in Base.astro:

* canonical
* title
* description

## TASK

Modify the structured-data implementation so every legitimate page emits a WebPage node in the existing JSON-LD @graph.

The WebPage node should include, where appropriate:

@type: WebPage
@id: canonical + "#webpage"
url: canonical
name: page title
description: page description
isPartOf: {"@id": site.url + "/#website"}
about: {"@id": site.url + "/#person"}
author: {"@id": site.url + "/#person"}

Use stable IDs for the existing Person and WebSite nodes rather than duplicating anonymous entities.

Inspect the current JSON-LD implementation before changing it.

## IMPORTANT

Do not add unnecessary schema types.

Do not invent properties.

Do not add Article, BreadcrumbList, CreativeWork or other schema merely for SEO.

Do not change visible content.

Do not change canonical URLs.

The 404 page should not receive unnecessary structured-data enhancements if it is being noindexed.

## VERIFICATION

Build the site.

Parse and validate the generated JSON-LD.

Check:

* /
* /story
* /fuel
* /now
* /contact

Confirm each has:
Person
WebSite
WebPage

Confirm WebPage values correctly correspond to that page.

Confirm the JSON-LD remains valid.

Do not modify unrelated code.

---

# 4. SEO-08 — Fix the Now page immediately

This isn't really an SEO problem.

It's a **trust problem that happens to show up in the SEO audit**.

The page says:

> Updated monthly.

Then says:

> JULY 2026

while it's now August 31, 2026. 

Given that the entire concept of a **Now page** is "this is what I'm doing currently," stale information undermines the page's premise.

### Don't automate the update yet

The correct fix depends on whether you've actually changed what you're doing.

Claude should **not invent August content**.

You have two legitimate choices:

1. Actually update the Now page with August's real information.
2. Change the promise from "Updated monthly" to something truthful.

I'd prefer #1 if the page is intended to be a living part of your personal brand.

### Prompt

**Model:** Sonnet
**Effort:** Low
**Chat:** New
**Parallel:** Technically yes, but **I would not run it in parallel with other content edits**.
**Reason:** It changes actual editorial content and should be handled deliberately.

# Fix SEO-08 — Make the Now Page Truthful

Fix the stale freshness claim identified in AUDIT-02.

## VERIFIED PROBLEM

The Now page currently claims:

"Updated monthly. No retroactive edits."

But its current stamp is:

"JULY 2026"

The current date is August 31, 2026.

## IMPORTANT

Do NOT invent what Ashik has been doing during August.

First inspect the existing Now page data and determine whether there is already legitimate August content in the repository or another source available in the project.

If genuine August content exists, update the stamp/code accordingly.

If no genuine August content exists:

DO NOT fabricate entries.

Instead, determine the smallest truthful copy change that removes the false monthly-update promise while preserving the purpose of the Now page.

Possible direction:

* replace "Updated monthly" with a cadence-neutral statement
* retain "No retroactive edits" if that remains true

Choose the wording based on the existing site's voice rather than generic copywriting.

## SITEMAP

Inspect the sitemap lastmod handling.

Do not simply change the sitemap date to August unless the site's actual content has genuinely changed.

## VERIFICATION

Build the site.

Confirm:

* Now page makes only truthful freshness claims
* date/stamp is truthful
* sitemap does not falsely claim a modification date
* no unrelated copy changes occur

Report exactly what was changed and why.

---

# 5. SEO-09 — Give the Story chapters real headings

This is a good semantic improvement.

Currently:

```text id="5k2v9w"
<p>CH. 04 — FINTRACK</p>
```

is visually acting like a section heading, but semantically it isn't one.

For accessibility, document structure and machine interpretation, it should be something like:

```text id="5s6h2c"
<h3>CH. 04 — FINTRACK</h3>
```

The visual styling can remain exactly the same.

This is particularly relevant because your Story page is probably one of the most important pages for establishing your intellectual identity.

**Confidence: 0.98**

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes.

# Fix SEO-09 — Semantic Story Chapter Headings

Fix the heading-structure issue identified in AUDIT-02.

## CURRENT PROBLEM

Story chapters are visually presented as distinct sections, but their chapter markers are rendered as paragraphs rather than heading elements.

The page currently has:

* h1 for the page
* h2 for the chapters section
* chapter markers as p elements

## TASK

Inspect:

* src/components/Chapter.astro
* src/pages/story.astro
* relevant CSS

Promote each chapter's visible chapter title/marker to an appropriate h3 nested beneath the existing chapters h2.

Preserve the existing visual appearance exactly.

The semantic change should not cause:

* font changes
* spacing changes
* animation changes
* layout changes

If the chapter marker contains both chapter number and title, retain the existing wording unless there is a semantic reason to separate them.

## ACCESSIBILITY

Ensure the resulting heading hierarchy is logical:

h1
h2
h3
h3
h3
h3
h3
h2

Check that no heading level is skipped unnecessarily.

## VERIFICATION

Build the site.

Inspect rendered HTML.

Confirm:

* five chapter headings are h3
* visual appearance is unchanged
* existing animations still work
* no duplicate headings are introduced
* heading hierarchy is valid

Do not make unrelated SEO changes.

---

# 6. SEO-10 — Add OG image metadata

This is cheap enough that I'd do it.

You already have good OG images. The missing fields are minor:

```text id="9i3m4v"
og:image:alt
og:image:type
```

`og:image:type` can consistently be:

```text
image/png
```

The `alt` needs to be **page-specific**, not generic:

> Ashik Dinesh — The story behind how I build

rather than:

> Ashik Dinesh website

### Prompt

**Model:** Sonnet
**Effort:** Low
**Chat:** New
**Parallel:** Yes.

# Fix SEO-10 — Complete Open Graph Image Metadata

Fix the minor social-sharing metadata gaps identified in AUDIT-02.

## TASK

Inspect:

* src/data/site.ts
* src/layouts/Base.astro
* existing OG image assets

Add:

og:image:type = image/png

for the existing PNG OG images.

Add a page-specific:

og:image:alt

for every legitimate page.

The alt text should accurately describe the page's social preview in concise natural language.

Do not invent visual elements that aren't actually represented by the OG image.

## IMPORTANT

Do not add:

* twitter:site
* twitter:creator
* fake social handles
* placeholder URLs

There is currently no confirmed Twitter/X profile and the site deliberately avoids publishing unconfirmed profiles.

Do not change existing:

* og:title
* og:description
* og:url
* og:image
* twitter:card

unless required for correctness.

## VERIFICATION

Build the site.

Inspect generated metadata for:

* /
* /story
* /fuel
* /now
* /contact

Confirm every page has:
og:image
og:image:width
og:image:height
og:image:type
og:image:alt

Validate that all image URLs resolve.

Do not modify unrelated metadata.

---

# 7. SEO-03 — Fix the trailing slash policy

I would fix this, but **after the more important semantic issues**.

Right now:

```text id="z8j3x2"
/story
/story/
```

both resolve to 200.

Your canonical and sitemap consistently choose `/story/`, so the site's preferred URL is clear. The problem is that the server isn't enforcing it.

The ideal architecture is:

```text id="5zjv2h"
/story
   ↓ 308
/story/
```

### Caveat

The audit couldn't verify Vercel's actual production behavior. It only tested Astro preview. 

So this should include a **post-deployment verification**, not merely a local build check.

### Prompt

**Model:** Sonnet
**Effort:** Medium
**Chat:** New
**Parallel:** Yes, but don't run it simultaneously with other configuration changes to `astro.config.mjs` or `vercel.json`.

# Fix SEO-03 — Enforce Canonical Trailing-Slash URLs

Fix the URL normalization issue identified in AUDIT-02.

## CURRENT STATE

The site consistently uses trailing-slash URLs in:

* canonical tags
* sitemap.xml
* internal navigation

However, both slash and non-slash forms currently resolve successfully.

## OBJECTIVE

Establish one canonical URL form:

/story/
/fuel/
/now/
/contact/

The non-slash forms should redirect to their trailing-slash equivalents.

## TASK

Inspect:

* astro.config.mjs
* vercel.json
* public/sitemap.xml
* internal links
* canonical generation

Use Astro's supported trailing-slash configuration where appropriate.

Then determine the safest Vercel configuration to ensure non-slash URLs redirect to slash URLs in production.

Prefer a 308 permanent redirect if appropriate.

## IMPORTANT

Do not:

* create redirect loops
* redirect the homepage incorrectly
* alter canonical URLs
* alter sitemap URLs
* redirect assets
* affect 404 behavior
* introduce duplicate redirect rules

Before implementing, understand how Astro static output and Vercel deployment handle trailing slashes.

## VERIFICATION

Local:

* test /story
* test /story/
* test /fuel
* test /fuel/
* test /now
* test /now/
* test /contact
* test /contact/

Verify canonical tags.

After deployment, explicitly verify the production site because local `astro preview` does not reproduce Vercel edge behavior.

Report:

* configuration changes
* expected redirect behavior
* local verification
* production verification requirements

---

# 8. SEO-05 — Do NOT "fix" this yet

This is important.

The audit says:

> There are no external profile links or `sameAs`.

That's true. 

But your site's existing philosophy is:

> **"unpublished truth beats published placeholders."**

I agree with that.

Do **not** put fake/placeholder LinkedIn, GitHub, X, etc. into the site merely to improve SEO.

Once you have a real public:

* LinkedIn
* GitHub
* FinTrack
* portfolio/project page
* other authoritative profile

then add it to the visible site **and** `sameAs`.

Until then:

**No action.**

This is a content/identity dependency, not an engineering bug.

---

# 9. SEO-06 — Don't create a fake FinTrack URL

Same principle.

The audit correctly says that FinTrack is repeatedly mentioned but has no public destination. 

That's currently a weakness, but the solution isn't:

```text
/fintrack
```

with a thin placeholder page just to satisfy SEO.

That would actually make the site worse.

Once FinTrack has a legitimate public surface, then I'd make this link structure:

```text id="4jz5r1"
Story
  └── CH.04 FinTrack → FinTrack

Now
  └── FinTrack → FinTrack

Home
  └── Currently building FinTrack → FinTrack
```

And potentially:

```text
Person
  └── sameAs → FinTrack
```

depending on what FinTrack becomes.

**Decision: blocked.**

---

# 10. SEO-11 — Contextual links

This is a **nice-to-have**, not something I'd force.

The site is only five pages.

You already have:

* global navigation
* Home → Story
* Home → Now
* Home → Fuel
* Story → Now

The fact that Fuel doesn't contain three links to other pages isn't an SEO failure.

I would let **the copy dictate the links**.

If the Fuel page naturally says:

> *The Psychology of Money* is partly why I started thinking about FinTrack.

then make **FinTrack** a link.

But don't add:

> "Read my Story →"

everywhere simply to increase internal-link count.

**Decision: defer.**

---

# 11. SEO-12 — Sitemap generator

This one is worth doing **later**, not now.

Five routes and a manually maintained sitemap are not a problem.

But once Ashik.co becomes:

* 10+
* 20+
* 50+

pages, manual sitemap maintenance becomes increasingly stupid.

At that point, use Astro's sitemap integration or a build-time generator.

**Decision: defer until the site's content architecture expands.**

---

# Recommended execution sequence

I would actually execute Audit 02 in **three batches**.

### Batch A — Safe semantic fixes

These can run in parallel:

```text
SEO-01/02  404 noindex
SEO-04     Correct jobTitle
SEO-07     WebPage schema
SEO-09     Story h3 headings
SEO-10     OG metadata
```

These are low-risk and largely independent.

---

### Batch B — URL infrastructure

Then separately:

```text
SEO-03     Trailing slash enforcement
```

Because this touches deployment/configuration and should be verified carefully.

---

### Batch C — Editorial

Then:

```text
SEO-08     Now page
```

This shouldn't be treated like a coding optimization. It is an editorial truthfulness issue.

And leave:

```text
SEO-05     External identity
SEO-06     FinTrack
SEO-11     Contextual links
SEO-12     Sitemap generator
```

until their prerequisites exist.

---

# What I would NOT do from Audit 02

This is as important as what you should do.

**Don't:**

* add fake social profiles
* create a placeholder FinTrack page
* stuff keywords into the site
* add dozens of schema types
* create blog posts just for SEO
* add generic "AI product" keywords
* add breadcrumb schema to a flat five-page site
* turn Fuel into an SEO content farm
* manufacture external authority
* create a sitemap system prematurely

The audit explicitly concludes that the site's current search opportunity is **narrow, personal and entity-driven**, not generic keyword-driven. 

That is the right strategy for this website.

### Bottom line

After Audit 01, the performance priority was essentially:

> **Fix the reveal/LCP behavior, then fix WebGL idling.**

For Audit 02, the equivalent is:

> **Fix the machine-readable identity contradiction, clean up indexability/schema, make the Now page truthful, and enforce URL consistency. Don't manufacture authority you don't yet have.**

**Confidence: 0.97**

And importantly, I would **not start implementing the SEO changes until Audit 03–09 have at least been completed at the audit stage** if you're following the audit program we designed. Otherwise, later UX/brand/copy audits may be evaluating a moving target.
