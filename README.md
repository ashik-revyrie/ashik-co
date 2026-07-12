# ashik.co

The personal site of Ashik Dinesh Chembra. Built to the approved design
package: CREATIVE-BRIEF → DESIGN-LANGUAGE → DESIGN-SPEC → DESIGN-SYSTEM →
CONTENT → EXPERIENCE.

**All pages shipped:** Home (the trailer) · `/story` (About + Philosophy +
Journey as one arc, per the approved 5-item IA) · `/now` (the ledger) ·
`/fuel` (Reading + Places + Film) · `/contact` · 404. Page navigation uses
cross-document View Transitions as ≤300ms handoffs (instant plain
navigation where unsupported, by design).

## Stack

- [Astro 5](https://astro.build) — static output, all CSS inlined, zero
  framework runtime. The homepage ships ~6 KB of JavaScript (gzipped).
- No animation library, no WebGL, no tracker, no cookie. Depth is light.
- Fonts: General Sans (Fontshare license) + JetBrains Mono (OFL), variable,
  self-hosted, Latin-subset (~69 KB total), metrics-tuned fallbacks.

## Commands

| Command          | Action                                             |
| ---------------- | -------------------------------------------------- |
| `npm run dev`    | Dev server                                         |
| `npm run build`  | Production build to `dist/`                        |
| `npm run preview`| Serve the production build                         |
| `npm run assets` | Regenerate font subsets + OG images + touch icon (run after changing fonts, the mark, or `scripts/`) |
| `node scripts/verify-behavior.mjs` | Behavioral checks in headless Chrome (reveals, sweeps, chapter marker, theme persistence) — needs `npm run preview` running |

`vendor/fonts/` holds the unmodified font downloads (with licenses); they are
the source for `npm run assets` and are not deployed.

## Verified gates (Lighthouse, production build, mobile emulation)

Performance **100** · Accessibility **100** · SEO **100** · Best practices
**100** · LCP 1.5 s (throttled) · CLS 0 · TBT 0 ms — **on every page**
(Home, Story, Now, Fuel, Contact).

## Deviations from the design docs (all documented in-code)

1. **Hero illustration**: shipped the spec's own fallback — the abstract
   mark-based hero (DESIGN-SPEC §2.5 selection bar) — rather than an
   AI-generated figure. The giant monogram dissolves into the dark, lit by
   an off-frame key; Dawn re-lights it via tokens.
2. **`text-muted` corrected in both themes** (Daylight `#7D746B → #6E655D`,
   Night `#857A6E → #8D8276`): the spec values measured below the system's
   own 4.5:1 floor on paper / on raised card surfaces.
3. **Daylight primary-button fill** uses `ember-text` duty (`#B8430E`) with
   a deepened hover so the label passes 4.5:1 (spec's `#E05616` + paper
   label measured 3.7:1).
4. **Gradient-as-text** uses the contrast-safe segment of the signature
   gradient per theme (full ramp stays for decorative light).
5. **Socials omitted** everywhere: still flagged `[NEED]` in CONTENT.md.
   Add them in `src/data/site.ts` and the Contact/footer components when
   confirmed, plus `sameAs` in `src/layouts/Base.astro`.

## Still open before launch

- Confirm `hello@ashik.co` exists (CONTENT.md §9).
- Socials list (JSON-LD `sameAs`, contact pills, footer).
- The `earlier` disclosure on `/now` ships with the second ledger month
  (rendering it with one month of history would be fake chrome).
