# AUDIT 07 — Conversion & Business Value

**Subject:** Ashik.co (Astro 5 static site), branch `motion-redesign`, working tree as shipped
**Method:** rendered HTML from the live build at `http://localhost:4330`, full link/button/form enumeration on all 6 routes, headless-Chrome geometry and contrast measurement at 1440×900 and 390×844, plus the pre-captured screenshot set.
**Frame:** this is not an ecommerce funnel. Conversion here means a stranger becoming a conversation — a hire, a collaboration, an investment, a reader who comes back.

---

## Scores

| Dimension | Score | One-line verdict |
|---|---|---|
| Audience clarity | **4 / 10** | Identity is stated with real force; audience is named once, 88% of the way down one page. |
| CTA clarity | **3 / 10** | There is a dominant CTA. It points away from conversion, into a dead end. |
| Trust | **2 / 10** | The site asserts everything and evidences nothing. No artifact, no outcome, no third party, no face. |
| Conversion path | **4 / 10** | Access is fine (1 click desktop / 2 taps mobile). Every path terminates without an ask. |
| Contact friction | **6 / 10** | The endpoint itself is genuinely well made. Single channel, no response expectation. |
| Project communication | **1 / 10** | There are no projects on this website, in any sense the brief means. |
| Opportunity generation | **2 / 10** | It can convert someone already sold. It gives a stranger nothing to act on and nothing to forward. |

**Composite: 3.1 / 10.**

---

## The finding that governs every other finding

**There is no project evidence on this site. None.**

FinTrack is named 8 times across the source (`src/pages/index.astro:44`, `src/data/site.ts:18,30,55,161,188,267,320`). It is the hero's proof point, the Story's climactic chapter, and a third of the contact page's bio. It is never linked, never screenshotted, never dated, never described in terms of what was built, and never given a status. A visitor cannot determine whether FinTrack is a shipped product, a private beta, a side project, or a plan.

Measured against the brief's six-part test, the closest thing to a project write-up on the site is Story Chapter 04 (`src/data/site.ts:186-190`), 58 words long:

| Required | Present? | Evidence |
|---|---|---|
| Problem | Partial | "the personal finance product I always wanted and could never find" — a personal preference, not a problem statement |
| Role | **Absent** | Never stated. Solo? Team? Design? Engineering? Unknown. |
| Thinking | **Absent** | Convictions exist as standalone aphorisms on `/story`, never applied to a decision in a real product |
| Execution | **Absent** | No stack, no scope, no timeline, no screenshot, no artifact |
| Outcome | **Absent** | No users, no launch, no metric, no ship date, no link |
| Lessons | **Absent** | "my proving ground" — the proving is asserted, never reported |

The same absence applies to the day job. `src/data/site.ts:172-176` establishes a career as a Business Analyst, and `src/pages/index.astro:43` says "Lead Business Analyst by title." No employer is ever named. No date, tenure, industry, team size, product, or scale appears anywhere on the site. `grep` across `src/` returns zero external `href`s, zero `target="_blank"`, and zero `<img>` tags on all six pages.

`src/components/Header.astro:8-9` shows this is a known gap, not an oversight:

> `/work and /writing slots are reserved in the IA and deliberately not rendered — an empty nav item is a broken promise`

Not rendering an empty nav item is the correct call. But the decision that produced it — ship the frame before the evidence — is the reason this site cannot generate opportunities from strangers. Everything below is downstream of it. **The conversion problem here is not a CTA problem. It is an evidence problem wearing a CTA problem's clothes.**

---

## Audience → Desired Action Matrix

Segments are derived only from what the site itself says. Three come verbatim from the contact nudge (`src/data/site.ts:321-322`: "Building something? Hiring someone? Disagree with a conviction?"), one from the author's own code comment naming the target (`src/pages/index.astro:22-23`: "The 30-second recruiter path completes here"), and one from the contact page's opening line (`src/data/site.ts:319`: "The best time to know a founder is before the company exists").

| Segment | What they want | Evidence they need | Action they should take | Does the site make it obvious? |
|---|---|---|---|---|
| **Hiring manager / recruiter** (author's stated target, `index.astro:22`) | Can this person ship, at what level, in what stack, and are they available? | Employer names, tenure, scope of ownership, a product they can look at, a résumé or LinkedIn | Email with a role | **No.** Identity lands in <5s; every verification question is unanswerable. No employer, no dates, no LinkedIn, no CV. Availability is never stated — the hero says "Lead Business Analyst by title," which reads as *currently employed*, so a recruiter cannot tell if writing is welcome. |
| **Founder / potential collaborator** ("Building something?") | Is this someone I want building with me, and what do they actually do? | A product built end-to-end, decisions defended, a working style | Email describing the project | **Partially.** The convictions (`site.ts:117-155`) genuinely differentiate and are the strongest content on the site. But there is no worked example, so the convictions read as taste rather than demonstrated judgement. |
| **Investor / future co-founder** (`site.ts:319` explicitly courts this) | Is this a founder worth tracking before there's a company? | Traction, shipping cadence, a thesis, evidence of follow-through | Email, or bookmark and track | **No.** The site invites pre-company relationships, then supplies no traction signal. Worse, its one liveness mechanism is stale — see below. |
| **Peer / reader** ("Disagree with a conviction?") | Ideas worth arguing with; a reason to come back | Writing, a feed, a reason to return | Email, or subscribe / follow | **No.** There is no writing section, no RSS, no newsletter, no social profile — `grep -rniE "rss\|feed\|subscribe\|newsletter\|linkedin\|github\|twitter"` over `src/` returns nothing but unrelated matches. This segment is invited to argue and given no venue and no way to return except manually retyping the URL. |

**Aggregate:** four segments are addressed by the copy; zero are given the evidence their decision requires. The three named in the nudge are named *once*, in 13px muted mono, on the last screen of a 10-screen page and at the bottom of `/contact`.

---

## Current Conversion Funnel

Measured. Homepage is **9,019px = 10.02 screens** at desktop, **8,530px = 10.11 screens** at mobile.

### 1. Discovery — **weakest stage on the site**
`public/sitemap.xml` lists 5 URLs. The `Person` schema (`src/layouts/Base.astro:33-49`) has `name`, `jobTitle`, `email`, `url` — and **no `sameAs`**, no `image`, no `worksFor`. There is nothing off-site pointing in, and nothing telling a search engine which "Ashik Dinesh" this is. There is no shareable artifact on the site — no case study, no post, no repo — so there is no organic reason for anyone to link here. OG images exist and resolve (all 5 return 200), which means sharing *works*; there is simply nothing to share.
**Drop-off: near-total. Most of this funnel never starts.**

### 2. Understanding — **the site's strongest stage**
`desktop-home-0.png` / `mobile-home-0.png`: "I build AI products. / Next: AI companies." at 64px+ display weight, ember on the second line. Identity is legible in under three seconds at both viewports. `index.astro:65-73` follows with three flat peer facts.
**Drop-off: low.** One defect — at mobile the ApexScene wireframe renders *over* the subheading (`mobile-home-0.png`), degrading the only paragraph that says what he does and what he's building.

### 3. Trust — **the collapse point**
Every claim on the site is first-person and unverifiable. No employer, no date, no metric, no artifact, no photograph (0 `<img>` sitewide), no third-party signal, no code, no product link.
Compounding it: the site's single liveness mechanism has failed. `/now` promises "Updated monthly. No retroactive edits." (`site.ts:43-44`). Today is **2026-08-31**. The ledger reads **`JULY 2026`** (`site.ts:23`), and `last updated: 2026-07` is rendered into the footer of **every page on the site** (`src/components/Footer.astro:22-24`). The one page whose entire purpose is to prove the author is currently in motion is a full cycle stale, and it broadcasts that staleness sitewide.
**Drop-off: severe. This is where a hiring manager or investor leaves.**

### 4. Interest — **actively misrouted**
The single ember-filled primary button on the site points to `/now`:

```
index.astro:48-51
  <ButtonLink href="/now" variant="primary" arrow magnetic>What I'm doing now</ButtonLink>
  <ButtonLink href="/contact" variant="ghost">Say hi</ButtonLink>
```

Measured salience, desktop hero:

| Element | Destination | Area | Background | Contrast vs page |
|---|---|---|---|---|
| Primary CTA "What I'm doing now" | `/now` | **14,194 px²** | `rgb(255,107,43)` ember fill | 6.95:1 |
| Ghost CTA "Say hi" | `/contact` | **5,993 px²** | **transparent, border α=0.18** | no fill |

The visually dominant action is **2.37× the area** of the conversion action, and the conversion action has no fill and a near-invisible boundary. Confirmed visually at both viewports (`desktop-home-0.png`, `mobile-home-0.png`) — "Say hi" reads as a dark rectangle against a dark page.

And the destination it out-competes is a cul-de-sac. **`/now` contains zero in-content links at both viewports** (measured: 1.78 screens desktop / 2.22 mobile, no `<a>` outside header and footer). Verified visually in the captured bottom-of-page shot: the ledger ends, then the footer. The site's loudest CTA leads to a stale page with no onward action.
**Drop-off: high, and self-inflicted.**

### 5. Action
Contact is structurally reachable: persistent nav link on desktop (1 click from any page), footer `mailto` on every page (1 click), and 2 taps on mobile/tablet where the whole nav collapses behind a `menu` button. The homepage's own email CTA is the largest CTA on the site (**35,741 px², 64px ember**) — but sits at **7,945px, i.e. 8.83 screens / 88% scroll depth**.
The `/contact` page itself is the best-executed page on the site: 1.04 screens desktop, everything above the fold, a 64px ember email, and a nudge that names three legitimate reasons to write.
**Drop-off: moderate — mostly people who never got here, not people who bounced here.**

### 6. Relationship — **does not exist**
No newsletter, no RSS, no social profile, no follow, no calendar link, no writing. After one email there is no mechanism to stay in contact and no reason to return. The only return trigger is the monthly-ledger promise, which is currently broken.
**Drop-off: total.**

---

## Friction Map

### Dead ends (measured — zero in-content links)
| Page | Length | In-content links | Consequence |
|---|---|---|---|
| **`/now`** | 1.78 scr desktop / 2.22 mobile | **0** | Destination of the site's only primary CTA. Terminal. |
| **`/fuel`** | 2.27 scr desktop / 3.97 mobile | **0** | Terminal. Confirmed visually — film cards, then footer. |
| **`/story`** | 6.68 scr desktop / 6.29 mobile | **1**, to `/now` (at 6.33 scr) | The site's longest, most persuasive page ends by routing to the dead end — never to contact. |
| **`/404`** | — | 2, to `/` and `/now` | A lost visitor is routed away from conversion. |

Three of five content pages end in a wall. The one page that does end with an invitation is the homepage, at 88% depth.

### Priority inversion in the persistent header
| Element | Area (desktop) | Visible at mobile? |
|---|---|---|
| Theme toggle | **7,602 px²** | **Yes** (165×44) |
| Hero "Say hi" → `/contact` | 5,993 px² | Yes |
| Nav "Contact" link | 2,309 px² | **No — collapsed behind `menu`** |
| Footer email | 2,186 px², 14px muted | Yes |

The theme toggle occupies **27% more pixels than the site's conversion CTA** and **3.3× the Contact nav link**, and it is the one control that survives the mobile collapse while the entire navigation does not. A cosmetic preference outranks the conversion path in permanent real estate at every viewport. The homepage even spends a *fourth* CTA slot on it — "try daylight" (`index.astro:151-155`) sits directly beneath the email invitation, competing with the site's most important tap.

### Weak and ambiguous CTAs
- **"What I'm doing now"** — accurate, but it is a label for a document, not a reason to click, and it is wearing the site's only high-emphasis treatment.
- **"Say hi"** — low-commitment framing is right for this site's tone, but it states no outcome. It does not say what he wants, what he's open to, or what happens next.
- **"the full ledger" / "what feeds the work" / "all five convictions"** — all four in-content links are 13-14px `link-quiet` at ~2,500-3,500 px². Every lateral move on the homepage is whispered.
- **"the story continues in the ledger"** (`story.astro:65`) — the payoff for reading 6+ screens is a stale list.

### Contact-specific friction
- **Single channel.** `mailto:` is the only contact mechanism sitewide. No form, no LinkedIn, no GitHub, no calendar. A visitor on a device with no configured mail client gets nothing. *Mitigated* — the address is rendered as visible, selectable text, so it can be copied manually. There is no copy-to-clipboard affordance.
- **No response expectation.** `/contact` renders exactly four elements (`contact.astro:19-30`): line, bio, email, nudge. No reply time, no availability, no timezone, no "I read everything."
- **No qualification.** The nudge names three reasons to write but never says what he is *not* looking for, or what a useful first email contains. This raises the effort of writing a good one and lowers the quality of what arrives.
- **Availability is unstated.** "Lead Business Analyst by title" implies currently employed; nothing tells a recruiter whether he is open to roles.

### Audience mismatch
- **Attracts:** design-literate peers. The motion work, the ApexScene, the theme toggle and the typography are the loudest signals on the site, and the craft is real. The audience most likely to engage is other people who build websites.
- **Fails to attract:** every segment the copy actually courts. A hiring manager needs a track record; an investor needs traction; a collaborator needs a worked example. None exist. The site is optimised to be admired, not to be acted on.
- **Specific risk:** `/fuel` (books, places, films) gets a full nav slot, 2.27-3.97 screens, and a homepage beat — more surface than any evidence of work, because there is none. To a recruiter scanning five nav items, the ratio of taste to proof is 100:0. **Confidence: medium** — this is a judgement about how a visitor weights the IA, not a measurement.
- **The `/contact` headline courts the wrong reading.** "The best time to know a founder is before the company exists" is a strong line, but paired with zero traction it asks the visitor to invest on faith alone.

---

## Highest-Leverage Changes

Ranked by Expected Opportunity Impact ÷ Implementation Effort (both 1-10). Ratio is stated, but read Tier 0 first: the high-ratio items are cheap re-routing, and re-routing only helps once there is somewhere worth being routed to.

### Tier 0 — the prerequisite (do this first regardless of ratio)

**0. Ship one real case study.** *Impact 10 / Effort 5 → 2.0*
One page. FinTrack, or any project he can actually show. Problem, his role, the decisions and why, what he built, what happened, what he'd do differently. Screenshots. A status and a date. If it is unlaunched, say so — "in private beta since March" is evidence; silence is not. This is the only change on the list that converts a stranger. Every other item redistributes attention that currently has no destination.
Corollary: name at least one employer and a tenure in `/story`. An unnamed career is not a modest career, it is an unverifiable one.

### Tier 1 — cheap, immediate, high ratio

**1. Fix the hero CTA hierarchy.** *Impact 7 / Effort 1 → 7.0*
`index.astro:48-51`. Today the ember button sends people to a dead end and the conversion action is transparent. Once (0) exists, point the primary button at the evidence and give "Say hi" real weight — or make the primary the contact action outright. One-line change to `variant` and `href`.

**2. Give `/now`, `/fuel` and `/story` an ending.** *Impact 6 / Effort 1 → 6.0*
Three pages, 0 in-content links between them at the bottom. Each should close with an invitation in the site's own voice. `/story` in particular: a visitor who has read 6 screens is the most qualified person on the site, and is currently handed to a stale ledger.

**3. Update the Now ledger and the footer stamp.** *Impact 5 / Effort 1 → 5.0*
`src/data/site.ts:23,25`. It is 2026-08-31; the site says `JULY 2026` on `/now` and `last updated: 2026-07` in every footer, against a written promise of monthly updates. This is the cheapest credibility fix available and currently the most visible broken promise on the site. If monthly is not sustainable, change the promise rather than miss it.

**4. Add a face.** *Impact 4 / Effort 1 → 4.0*
Zero `<img>` tags sitewide. A personal brand asking strangers for a pre-company relationship should show a person. Also add `image` and `sameAs` to the `Person` schema (`Base.astro:33-49`) so the search entity resolves to him.

### Tier 2 — small effort, real trust return

**5. Set response expectations and add a second channel.** *Impact 6 / Effort 2 → 3.0*
On `/contact`: one line on reply time, one line on what he is open to right now, and at least one profile link (LinkedIn for the hiring segment, GitHub for the builder segment). This also fixes the `sameAs` gap and gives the site its first outbound verification path. `site.ts:5-7` documents socials as deliberately withheld pending confirmation — that was a defensible call at launch, but the cost is that the site has no verifiable identity anywhere on the internet.

**6. Promote Contact over the theme toggle in the header.** *Impact 3 / Effort 1 → 3.0*
The toggle is 7,602 px² and survives the mobile nav collapse; the Contact link is 2,309 px² and does not. Reverse that priority. Consider dropping the redundant fourth "try daylight" CTA at `index.astro:151-155`, which competes with the email invitation directly beneath the site's most important tap.

**7. Fix the mobile hero overlap.** *Impact 3 / Effort 2 → 1.5*
`mobile-home-0.png` — the ApexScene wireframe crosses the subheading. That paragraph is the only place the value proposition and FinTrack appear above the fold on mobile.

### Tier 3 — the relationship layer

**8. Give people a way to come back.** *Impact 6 / Effort 4 → 1.5*
There is currently no return path. A writing section with an RSS feed serves the "disagree with a conviction" audience the site already invites, and turns the convictions from static aphorisms into an ongoing reason to follow. This is also the only item that generates *inbound* discovery, which is the funnel's weakest stage.

---

## Notes on what not to do

No manipulative tactics are recommended and none should be added. Specifically: this site should not acquire an exit-intent modal, a countdown, a fake scarcity line, a "12 people viewed this" counter, or a gated PDF that trades a case study for an email address. The site's voice is its main asset and all of those would cost more credibility than they would generate contacts. The honest version of every recommendation above is also the effective one.

One thing worth protecting: `/contact` is the best-built page here. One screen, no form, a 64px email, and a nudge that names three real reasons to write. It should not be "optimised" into a form. The problem is not the door — it is that visitors arrive at it with no reason to walk through.

---

## Evidence index

- `src/pages/index.astro:48-51` — primary CTA → `/now`, ghost → `/contact`
- `src/pages/index.astro:22-23` — author names the recruiter path as the target
- `src/pages/index.astro:151-155` — fourth CTA slot spent on "try daylight"
- `src/pages/contact.astro:19-30` — the entire conversion endpoint, four elements
- `src/pages/now.astro`, `src/pages/fuel.astro` — zero in-content links
- `src/pages/story.astro:65` — sole outbound link, to `/now`
- `src/pages/404.astro:26-31` — two exits, neither to contact
- `src/components/Header.astro:8-9` — `/work` and `/writing` reserved, unrendered
- `src/components/Footer.astro:22-24` — sitewide `last updated: 2026-07`
- `src/layouts/Base.astro:33-49` — `Person` schema, no `sameAs`/`image`
- `src/data/site.ts:5-7` — socials deliberately withheld
- `src/data/site.ts:23,25` — `JULY 2026` / `2026-07` (today: 2026-08-31)
- `src/data/site.ts:43-44` — "Updated monthly. No retroactive edits."
- `src/data/site.ts:186-190` — Story Ch.04, the only FinTrack write-up, 58 words
- `src/data/site.ts:319-322` — the closing line and the three-audience nudge
- Screenshots: `desktop-home-0.png`, `mobile-home-0.png`, `desktop-contact-0.png`, `mobile-contact-0.png`, `desktop-fuel-2.png`
- Measurements: headless Chrome at 1440×900 and 390×844 against the production build on `:4330`
