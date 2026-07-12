/**
 * Behavioral verification in real headless Chrome (the embedded preview
 * pane's renderer is unreliable for scroll/IO). Checks, per page:
 * reveals firing, the sweep scrub, the Story chapter marker, theme
 * toggle + persistence, and console errors.
 *
 * Run with the preview server up: node scripts/verify-behavior.mjs
 */
import { launch } from 'chrome-launcher';
import CDP from 'chrome-remote-interface';

const BASE = process.env.BASE || 'http://localhost:4321';
const results = {};
const consoleErrors = [];

setTimeout(() => {
  console.error('GLOBAL TIMEOUT');
  process.exit(2);
}, 90000);

const chrome = await launch({
  chromeFlags: ['--headless=new', '--window-size=1280,900'],
});
const client = await CDP({ port: chrome.port });
const { Page, Runtime } = client;
await Page.enable();
await Runtime.enable();
Runtime.on('exceptionThrown', (e) =>
  consoleErrors.push(e.exceptionDetails.text)
);

async function evaluate(expr) {
  const { result, exceptionDetails } = await Runtime.evaluate({
    expression: expr,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails)
    throw new Error(exceptionDetails.exception?.description || 'eval failed');
  return result.value;
}

async function goto(path) {
  await Page.navigate({ url: BASE + path });
  // Static pages on localhost: a fixed settle beats loadEventFired(),
  // which hangs if the load event won the race before it's awaited.
  await new Promise((r) => setTimeout(r, 700));
}

const sleep = (ms) => `new Promise(r => setTimeout(r, ${ms}))`;

/* ---- Story: marker, reveals, sweeps ---- */
await goto('/story');
results.story = await evaluate(`(async () => {
  const out = { vh: innerHeight };
  const ch3 = document.querySelector('[data-chapter="3"]');
  scrollTo({ top: scrollY + ch3.getBoundingClientRect().top - innerHeight / 2 + 100, behavior: 'instant' });
  await ${sleep(500)};
  const pos = document.querySelector('[data-chapter-pos]');
  out.marker = pos.textContent.trim();
  out.markerVisible = pos.classList.contains('is-visible');
  out.revealedNearCh3 = ch3.querySelectorAll('.is-in').length;
  // Drive to philosophy: marker should retire, sweep should scrub.
  const ph = document.getElementById('philosophy');
  scrollTo({ top: scrollY + ph.getBoundingClientRect().top - innerHeight / 3, behavior: 'instant' });
  await ${sleep(500)};
  out.markerRetired = !pos.classList.contains('is-visible');
  const sweep = ph.querySelector('[data-sweep]');
  out.sweepP = sweep ? sweep.style.getPropertyValue('--sweep-p') : null;
  return out;
})()`);

/* ---- Story deep link: anchor lands with the conviction in view ---- */
await goto('/story#philosophy');
results.deepLink = await evaluate(`(() => {
  const r = document.getElementById('philosophy').getBoundingClientRect();
  return { top: Math.round(r.top), inView: r.top >= 0 && r.top < innerHeight };
})()`);

/* ---- Home: reveals + sweep still working after refactor ---- */
await goto('/');
results.home = await evaluate(`(async () => {
  scrollTo({ top: document.body.scrollHeight / 2, behavior: 'instant' });
  await ${sleep(400)};
  scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
  await ${sleep(400)};
  return {
    revealed: document.querySelectorAll('[data-reveal].is-in').length,
    totalReveals: document.querySelectorAll('[data-reveal]').length,
    sweepP: document.querySelector('[data-sweep]').style.getPropertyValue('--sweep-p'),
    cueHidden: document.querySelector('[data-scroll-cue]').classList.contains('is-hidden'),
  };
})()`);

/* ---- Theme: toggle applies + persists across a navigation ---- */
results.theme = await evaluate(`(async () => {
  document.querySelector('[data-theme-toggle]').click();
  await ${sleep(900)};
  return {
    attr: document.documentElement.getAttribute('data-theme'),
    stored: localStorage.getItem('adc-theme'),
  };
})()`);
await goto('/now');
results.themePersisted = await evaluate(
  `document.documentElement.getAttribute('data-theme')`
);

/* ---- Now + Fuel + Contact + 404 sanity ---- */
results.now = await evaluate(`(async () => {
  await ${sleep(300)};
  return {
    h1: document.querySelector('h1').textContent.trim(),
    rows: document.querySelectorAll('.now-item').length,
    revealed: document.querySelectorAll('[data-reveal].is-in').length,
  };
})()`);
await goto('/fuel');
results.fuel = await evaluate(`(async () => {
  scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
  await ${sleep(500)};
  return {
    cards: document.querySelectorAll('[data-tilt]').length,
    revealed: document.querySelectorAll('[data-reveal].is-in').length,
    totalReveals: document.querySelectorAll('[data-reveal]').length,
  };
})()`);
await goto('/contact');
results.contact = await evaluate(`(async () => {
  await ${sleep(400)};
  return {
    email: document.querySelector('.invite-email').textContent.trim(),
    revealed: document.querySelectorAll('[data-reveal].is-in').length,
    driftSettled: !!document.querySelector('.drift--settled'),
  };
})()`);
await goto('/missing-page');
results.notFound = await evaluate(
  `document.querySelector('h1').textContent.includes("doesn't exist")`
);

results.consoleErrors = consoleErrors;
console.log(JSON.stringify(results, null, 2));

await client.close();
chrome.kill();
process.exit(0);
