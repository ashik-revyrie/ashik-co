/**
 * Single source of truth for site data and the Home copy (CONTENT.md v1.0).
 * The mono voice tells only the truth: every value here is real, checkable
 * data — the footer telemetry and the Now beat both read from `now.stamp`.
 *
 * Socials are deliberately absent: CONTENT.md flags them as unconfirmed
 * ([NEED]), and unpublished truth beats published placeholders.
 */

export const site = {
  url: 'https://ashik.co',
  name: 'Ashik Dinesh',
  fullName: 'Ashik Dinesh Chembra',
  /** The employed title — real, checkable, used wherever the site states
      the role it can prove (Contact signature, structured data). */
  jobTitle: 'Lead Business Analyst',
  /** Both halves of the position, for structured data: the title on the
      contract and the practice the site actually demonstrates. Neither is
      aspirational — "founder" stays a trajectory, never a claim. */
  jobTitles: ['Lead Business Analyst', 'Product builder'],
  /** One-line identity for the Person node: the same wedge the hero
      states, compressed. */
  persona:
    'Business analyst by training, product builder by practice. Currently building Horas, a native macOS app for coordinating across timezones.',
  email: 'hello@ashik.co',
  title: 'Ashik Dinesh - I figure out what’s worth building. Then I build it.',
  description:
    'Lead Business Analyst by title, product builder by practice. I spent my career figuring out what’s worth building - now I build it. Currently: Horas.',
} as const;

export const now = {
  /** Human month stamp — shown in the Now beat. */
  stamp: 'SEPTEMBER 2026',
  /** Machine month stamp — footer telemetry, `<time>` attributes. */
  code: '2026-09',
  /** Home snapshot — condensed rows (CONTENT.md §1 beat 4). */
  entries: [
    {
      category: 'BUILDING',
      text: 'Horas, a native macOS menu bar app for coordinating across timezones.',
    },
    {
      category: 'BUILDING',
      text: 'FinTrack, a personal financial operating system.',
    },
    {
      category: 'BUILDING',
      text: 'An AI-assisted product development workflow I use daily.',
    },
    {
      category: 'LEARNING',
      text: 'AI engineering, one shipped experiment at a time.',
    },
  ],
} as const;

export const nowIntro =
  'A dated ledger of what I’m actually doing. No retroactive edits.';

/** The full ledger (CONTENT.md §3). One month so far — prior months will
    collapse under an `earlier` disclosure once they exist; rendering an
    empty disclosure now would be fake chrome (the mono voice tells only
    the truth). */
export const nowLedger = [
  {
    title: 'Building',
    items: [
      {
        label: 'Horas',
        text: 'A native macOS menu bar app for coordinating across timezones. SwiftUI, Swift 6, fully offline.',
        link: { href: '/work/horas/', label: 'more on Horas' },
      },
      {
        label: 'FinTrack',
        text: 'A personal financial operating system: understand your money, automate the busywork, decide with less friction.',
      },
      {
        label: 'ashik.co',
        text: 'This site. Designed and written before a line of code, on purpose.',
      },
      {
        label: 'AI product workflow',
        text: 'An AI-assisted development pipeline I use end-to-end: research → spec → build → ship.',
      },
    ],
  },
  {
    title: 'Learning',
    items: [
      {
        label: 'AI engineering',
        text: 'Beyond prompting, into evals and systems.',
      },
      {
        label: 'Frontend animation',
        text: 'Motion with a job, not motion for applause.',
      },
      {
        label: 'Product storytelling',
        text: 'How a product earns the right to be remembered.',
      },
    ],
  },
  {
    title: 'Thinking about',
    items: [
      {
        label: 'Team size',
        text: 'What AI does to software team size - and what a two-person company can now ship.',
      },
      {
        label: 'Enjoyable software',
        text: 'Why so little software is actually enjoyable, and what it costs to fix that.',
      },
      {
        label: 'Ten-year things',
        text: 'Sustainable businesses versus trend-chasing - building things that still matter in ten years.',
      },
    ],
  },
] as const;

/** Work — the evidence layer (AUDIT-03 §UX-03). Deliberately thin: only
    facts that already exist elsewhere in this repo appear here. A field
    with no verified content is omitted rather than filled — an invented
    artefact costs more credibility than an absent one, and the mono voice
    tells only the truth. When FinTrack has something showable (a link, a
    screenshot, a dated release), it gets an `artefact` field and this page
    earns its place in `nav`. */
export const workIntro =
  'The things I’m actually building, and how far along they are. Not case studies - nothing here is finished enough to write one about yet.';

export interface WorkEntry {
  marker: string;
  title: string;
  fields: ReadonlyArray<{ label: string; text: string }>;
  /** Onward link, only where one genuinely exists. */
  link?: { href: string; label: string };
}

export const work: readonly WorkEntry[] = [
  {
    marker: '01 - FINTRACK',
    title: 'FinTrack',
    fields: [
      {
        label: 'what it is',
        text: 'A personal financial operating system: understand your money, automate the busywork, decide with less friction.',
      },
      {
        label: 'why it exists',
        text: 'The personal finance product I always wanted and could never find - simple on the surface, deep underneath, honest about how people actually behave with money. It’s also my proving ground for everything I believe about building with AI.',
      },
      {
        label: 'current state',
        text: 'In build. There is nothing public to link to, show, or date yet - so nothing is claimed here.',
      },
    ],
  },
  {
    marker: '02 - ASHIK.CO',
    title: 'ashik.co',
    fields: [
      {
        label: 'what it is',
        text: 'This site. Designed and written before a line of code, on purpose.',
      },
      {
        label: 'current state',
        text: 'Shipped, and the one thing on this page you can check yourself - you’re inside it.',
      },
    ],
    link: { href: '/work/ashik-co/', label: 'how it was built' },
  },
  {
    marker: '03 - HORAS',
    title: 'Horas',
    fields: [
      {
        label: 'what it is',
        text: 'A native macOS menu bar app for tracking and coordinating across timezones. Glance shows your saved locations at a glance; Planner scrubs through a shared timeline to find overlapping working hours; a built-in meeting finder suggests times that work for everyone.',
      },
      {
        label: 'how it’s built',
        text: 'SwiftUI and Swift 6 strict concurrency, with a deterministic scheduling engine. Fully offline, local-first data - no backend, no account required.',
      },
      {
        label: 'current state',
        text: 'Built. Landing page live at gethoras.com.',
      },
    ],
    link: { href: '/work/horas/', label: 'more on Horas' },
  },
] as const;

export interface Conviction {
  statementBefore: string;
  emphasis: string;
  /** Text after the emphasis. A comma/period glued to the emphasis is
      passed via `glue` so a line break can never strand it (the sweep
      span is inline-block, which creates a break opportunity). */
  glue?: string;
  statementAfter?: string;
  defense: string;
}

/** The five convictions (CONTENT.md §2 #philosophy). #1 is the trailer
    pick shown on Home. */
export const convictions: readonly Conviction[] = [
  {
    statementBefore: 'Software should ',
    emphasis: 'reduce thinking',
    glue: ',',
    statementAfter: ' not increase it.',
    defense:
      'Every screen that asks a question the system could answer is a tax on the user. Great software collects fewer taxes every release.',
  },
  {
    statementBefore: "Good design isn't decoration. It's ",
    emphasis: 'clarity',
    glue: '.',
    defense:
      'If a product needs a tooltip to explain itself, the design failed before the copywriter arrived. Beauty that doesn’t clarify is just noise with taste.',
  },
  {
    statementBefore: "AI doesn't replace builders. It ",
    emphasis: 'amplifies',
    statementAfter: ' the ones who know what they’re building.',
    defense:
      'The cost of making software is collapsing. The cost of knowing what’s worth making is not. That gap is where the next generation of builders wins.',
  },
  {
    statementBefore: 'The best products ',
    emphasis: 'disappear',
    statementAfter: ' into daily life.',
    defense:
      'Nobody celebrates their calendar app. That’s the highest compliment software can earn - being trusted enough to become invisible.',
  },
  {
    statementBefore: 'Complexity is conserved. ',
    emphasis: 'Someone always pays',
    statementAfter: ' for it.',
    defense:
      'It should be the builder, not the user. Every hour I spend absorbing complexity into the system is an hour thousands of users don’t spend confused.',
  },
] as const;

/** Home shows exactly one conviction — the trailer pick, with its Home
    defense variant (CONTENT.md §1 beat 3). */
export const homeConviction: Conviction = {
  ...convictions[0],
  defense:
    'Every screen that asks a question the system could answer is a small tax on the person using it. I build to remove those taxes - in FinTrack, in my day job, in this site.',
};

/** Story chapters (CONTENT.md §2) — scenes with turning points, never a CV. */
export const chapters = [
  {
    marker: 'CH. 01 - THE PROBLEM HABIT',
    prose:
      'I started my career as a Business Analyst - the person who writes down what everyone else will build. It didn’t take long to notice I cared less about documenting requirements and more about the puzzle underneath them: why the process broke, what the person on the other end was actually trying to do.',
    turningPoint:
      'The job title said “analyst.” The habit that formed was “solver.”',
  },
  {
    marker: 'CH. 02 - SEEING THE WHOLE SYSTEM',
    prose:
      'Features are easy to ship and easy to forget. At some point I stopped thinking in features and started thinking in products - whole systems where user needs, business goals, and technical constraints have to hold together at once. That shift changed the questions I ask before anything gets built.',
    turningPoint: 'A feature answers a ticket. A product answers a need.',
  },
  {
    marker: 'CH. 03 - AI CHANGED HOW I BUILD',
    prose:
      'I didn’t adopt AI as a faster autocomplete. I adopted it as a collaborator - in design, engineering, documentation, decision-making. The bottleneck in building software quietly moved from how do we make this to do we know what’s worth making. That’s a shift that rewards exactly the muscles I’d been training.',
    turningPoint: 'AI didn’t shrink my job. It removed the ceiling on it.',
  },
  {
    marker: 'CH. 04 - FINTRACK',
    prose:
      'FinTrack is the personal finance product I always wanted and could never find: simple on the surface, deep underneath, honest about how people actually behave with money. It’s a personal financial operating system - and it’s also my proving ground for everything I believe about building with AI.',
    turningPoint: 'The best way to test your convictions is to build with them.',
  },
  {
    marker: 'CH. 05 - THE NEXT IDENTITY',
    prose:
      'Delivering products for others taught me the craft. Now I’m working toward the other side of the table: building businesses, making products people keep, and sharing what I learn in the open. This site exists because the becoming is worth documenting - not just the arrival.',
    turningPoint:
      'Builder is what I am now. Founder is the direction of travel.',
  },
] as const;

export const storyIntro =
  'The short version: I started by finding the problems worth solving, learned to build the answers myself, met AI halfway, and pointed the whole thing at a company of my own. Here’s the longer one.';

export type FuelVariant = 'book' | 'place' | 'film';

export const fuel: ReadonlyArray<{
  variant: FuelVariant;
  title: string;
  meta?: string;
  take: string;
}> = [
  {
    variant: 'book',
    title: 'The Psychology of Money',
    meta: 'morgan housel',
    take: 'Financial decisions are behavior, not math.',
  },
  {
    variant: 'place',
    title: 'Kerala',
    meta: 'home',
    take: 'Home. Still where I go to reset.',
  },
  {
    variant: 'film',
    title: 'Apocalypto',
    meta: 'mel gibson, 2006',
    take: 'Relentless, breathtaking - pure survival cinema.',
  },
] as const;

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Story', href: '/story/' },
  { label: 'Now', href: '/now/' },
  { label: 'Fuel', href: '/fuel/' },
  { label: 'Contact', href: '/contact/' },
] as const;

export const fuelIntro =
  'The work is downstream of the inputs. Books that rewired something, places that reset me, films I’ll defend at dinner.';

/** The full Fuel page (CONTENT.md §4). The take is the content; title and
    metadata support it. All metadata is checkable truth. */
export const fuelPage: ReadonlyArray<{
  title: string;
  kicker: string;
  variant: FuelVariant;
  items: ReadonlyArray<{ title: string; meta?: string; take: string }>;
}> = [
  {
    title: 'Reading',
    kicker: '01 - READING',
    variant: 'book',
    items: [
      {
        title: 'Atomic Habits',
        meta: 'james clear',
        take: 'Small systems outperform bursts of motivation. Every time.',
      },
      {
        title: 'The Almanack of Naval Ravikant',
        meta: 'eric jorgenson',
        take: 'Long-term thinking compounds in every part of life, not just money.',
      },
      {
        title: 'The Psychology of Money',
        meta: 'morgan housel',
        take: 'Financial decisions are behavior, not math. (FinTrack exists partly because of this one.)',
      },
      {
        title: 'Deep Work',
        meta: 'cal newport',
        take: 'Attention is the scarcest resource I manage. This book made that undeniable.',
      },
      {
        title: 'Zero to One',
        meta: 'peter thiel',
        // VIS-12: `text-wrap: pretty` alone still split the closing
        // clause with "Uncomfortable" orphaned alone on its own line
        // (pretty only guards a block's very last line, not an interior
        // one). fuel-take-nowrap holds it together below 640px, where
        // it's confirmed to fit down to 320px — see FuelCard.astro.
        take:
          'Original thinking beats incremental improvement. <span class="fuel-take-nowrap">Uncomfortable and correct.</span>',
      },
    ],
  },
  {
    title: 'Places',
    kicker: '02 - PLACES',
    variant: 'place',
    items: [
      { title: 'Kerala', take: 'Home. Still the place I go to reset.' },
      {
        title: 'Thailand',
        take: 'Proof that great experiences don’t need to be expensive.',
      },
      { title: 'Malaysia', take: 'Vibrant streets, serious food.' },
    ],
  },
  {
    title: 'Film',
    kicker: '03 - FILM',
    variant: 'film',
    items: [
      {
        title: 'Apocalypto',
        meta: 'mel gibson, 2006',
        take: 'Relentless, breathtaking, pure survival cinema.',
      },
      {
        title: 'John Wick',
        meta: 'chad stahelski, 2014',
        take: 'A breath of fresh air in Hollywood action: clarity, craft, commitment.',
      },
      {
        title: 'The Dark Knight',
        meta: 'christopher nolan, 2008',
        take: 'Proof that breaking conventions can create something unforgettable.',
      },
    ],
  },
] as const;

export const contact = {
  closingLine: 'The best time to know a founder is before the company exists.',
  bio: 'I spent my career finding the problem and handing the build to someone else. Now I do both. Happy to talk about problems worth turning into software, building from zero, and what AI actually changes. Horas is what I’m building right now.',
  nudge:
    'Building something? Hiring someone? Disagree with a conviction? All good reasons to write.',
} as const;

/** Per-page metadata (CONTENT.md §7), written in the brand voice. */
export const pageMeta = {
  story: {
    title: 'The story - Ashik Dinesh',
    description:
      'From business analyst to product builder to founder-in-progress. Five chapters and five convictions.',
    ogImage: '/og/story.png',
    ogImageAlt: 'ADC mark with the headline “The story” on ashik.co',
  },
  now: {
    title: 'Now - Ashik Dinesh',
    description:
      'A dated ledger of what I’m building, learning, and thinking about. No retroactive edits.',
    ogImage: '/og/now.png',
    ogImageAlt: 'ADC mark with the headline “Now” on ashik.co',
  },
  work: {
    title: 'Work - Ashik Dinesh',
    description:
      'What I’m actually building, and how far along it is: Horas, FinTrack, and this site.',
    ogImage: '/og/work.png',
    ogImageAlt: 'ADC mark with the headline “Work” on ashik.co',
  },
  fuel: {
    title: 'Fuel - Ashik Dinesh',
    description:
      'The inputs behind the work: books, places, and films that shaped how I build.',
    ogImage: '/og/fuel.png',
    ogImageAlt: 'ADC mark with the headline “Fuel” on ashik.co',
  },
  contact: {
    title: 'Say hi - Ashik Dinesh',
    description:
      'The best time to know a founder is before the company exists. hello@ashik.co',
    ogImage: '/og/contact.png',
    ogImageAlt: 'ADC mark with the headline “Say hi” on ashik.co',
  },
} as const;
