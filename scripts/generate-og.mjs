/**
 * OG image template (DESIGN-SYSTEM §11.16): 1200×630 — bg-base, the
 * signature gradient pooling at one edge (source off-frame, per the
 * lighting rules), the lit mark, and the page title in the display face.
 * Title text is converted to vector paths with opentype.js so the raster
 * step has zero font dependencies. Also renders apple-touch-icon.png.
 *
 * Run: npm run assets
 */
import { mkdir } from 'node:fs/promises';
import opentype from 'opentype.js';
import sharp from 'sharp';

const NIGHT = {
  bg: '#0C0A09',
  text: '#F5F0EA',
  secondary: '#B8ADA2',
  ember: '#FF6B2B',
  heat: '#9B2318',
  heatDeep: '#661410',
  gold: '#FFB25E',
};

const font = await opentype.load(
  'vendor/fonts/general-sans/GeneralSans_Complete/Fonts/OTF/GeneralSans-Semibold.otf'
);

/** Typeset a line as an SVG path element. */
function line(text, x, y, size, fill, spacing = -0.02) {
  const path = font.getPath(text, x, y, size, {
    kerning: true,
    letterSpacing: spacing,
  });
  path.fill = fill;
  return path.toSVG(2);
}

/* The ADC mark, lit — same geometry as Mark.astro. */
function mark(x, y, scale, color, ember) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <g stroke="${color}" stroke-width="16" fill="none">
      <path d="M26 106 L82 14"/>
      <path d="M82 10 V110"/>
      <path d="M45 78 H84"/>
      <path d="M84 18 L108 18 C138 18 154 34 154 60 C154 86 138 102 108 102 L84 102"/>
      <path d="M262 26 C252 19 242 18 234 18 C204 18 186 34 186 60 C186 86 204 102 234 102 C242 102 252 101 262 94"/>
    </g>
    <path d="M74 43 L74 70 L57.5 70 Z" fill="${ember}"/>
  </g>`;
}

/** One template, five renders (DESIGN-SYSTEM §11.16). */
function template(titleLines) {
  const lineSvg = titleLines
    .map((l, i) => line(l.text, 96, 330 + i * 94, 76, l.color))
    .join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <!-- Signature gradient behaving as light: pooling from an off-frame
         source beyond the lower-right corner, 30° sweep. -->
    <radialGradient id="pool" cx="108%" cy="118%" r="95%">
      <stop offset="0%" stop-color="${NIGHT.gold}" stop-opacity="0.9"/>
      <stop offset="22%" stop-color="${NIGHT.ember}" stop-opacity="0.75"/>
      <stop offset="52%" stop-color="${NIGHT.heat}" stop-opacity="0.5"/>
      <stop offset="78%" stop-color="${NIGHT.heatDeep}" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="${NIGHT.heatDeep}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="${NIGHT.bg}"/>
  <rect width="1200" height="630" fill="url(#pool)"/>
  ${mark(96, 96, 0.55, NIGHT.text, NIGHT.ember)}
  <!-- Name kicker (AUDIT-05): the raster card has to spell out the name
       on its own — a reader who has never seen the ADC mark can't decode
       it. Same treatment as the on-site .kicker eyebrow (mono, tracked,
       muted), sat between the mark and the tagline so it reads as a
       caption, not a logo lockup. -->
  ${line('ASHIK DINESH', 96, 250, 30, NIGHT.secondary, 0.06)}
  ${lineSvg}
  ${line('ashik.co', 96, 540, 30, NIGHT.secondary, 0)}
</svg>`;
}

const pages = [
  {
    file: 'home.png',
    lines: [
      { text: 'I find what’s worth building.', color: NIGHT.text },
      { text: 'Now I build it.', color: NIGHT.ember },
    ],
  },
  { file: 'story.png', lines: [{ text: 'The story', color: NIGHT.text }] },
  { file: 'now.png', lines: [{ text: 'Now', color: NIGHT.text }] },
  { file: 'work.png', lines: [{ text: 'Work', color: NIGHT.text }] },
  { file: 'fuel.png', lines: [{ text: 'Fuel', color: NIGHT.text }] },
  { file: 'contact.png', lines: [{ text: 'Say hi', color: NIGHT.text }] },
];

await mkdir('public/og', { recursive: true });
for (const page of pages) {
  await sharp(Buffer.from(template(page.lines)))
    .png()
    .toFile(`public/og/${page.file}`);
  console.log(`public/og/${page.file} written`);
}

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180">
  <rect width="180" height="180" fill="${NIGHT.bg}"/>
  <path d="M126 38 v104 L59 142 Z" fill="${NIGHT.ember}"/>
</svg>`;
await sharp(Buffer.from(icon)).png().toFile('public/apple-touch-icon.png');
console.log('public/apple-touch-icon.png written');
