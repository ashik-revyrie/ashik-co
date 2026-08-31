/**
 * The tune panel — dev chrome for experimenting with the motion
 * system before anything is integrated. Native inputs only, so
 * keyboard and screen-reader behaviour stay stock. Everything
 * writes through the settings store; nothing here talks to the
 * scene directly except the provided actions.
 */

import { settings, set, reset, DEFAULTS } from '../settings.js';
import { ticker } from '../engine/ticker.js';

const SLIDERS = [
  { key: 'speed', label: 'animation speed', min: 0.25, max: 2, step: 0.05 },
  { key: 'depth', label: 'depth amount', min: 0, max: 2, step: 0.05 },
  { key: 'parallax', label: 'parallax intensity', min: 0, max: 2, step: 0.05 },
  { key: 'glow', label: 'glow strength', min: 0, max: 2, step: 0.05 },
  { key: 'soft', label: 'light softness', min: 0.5, max: 2, step: 0.05 },
  { key: 'camera', label: 'camera movement', min: 0, max: 2, step: 0.05 },
  { key: 'scroll', label: 'scroll sensitivity', min: 0, max: 2, step: 0.05 },
  { key: 'heatGain', label: 'heat response', min: 0, max: 2, step: 0.05 },
  { key: 'darkness', label: 'background darkness', min: 0, max: 1, step: 0.02 },
];

const LAYERS = [
  { key: 'lightfield', label: 'light field' },
  { key: 'cursorLight', label: 'cursor light' },
  { key: 'grid', label: 'drafting grid' },
  { key: 'embers', label: 'ember sparks' },
  { key: 'typeHeat', label: 'type heat' },
  { key: 'frameFire', label: 'frame fire' },
  { key: 'planes', label: 'floating planes' },
  { key: 'grain', label: 'film grain' },
  { key: 'pointerParallax', label: 'mouse parallax' },
  { key: 'tilt', label: 'card tilt' },
  { key: 'magnetic', label: 'magnetism' },
  { key: 'reveals', label: 'scroll reveals' },
  { key: 'telemetry', label: 'telemetry' },
];

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  el.append(...children);
  return el;
}

export function initPanel({ actions }) {
  const valueEls = {};
  const inputEls = {};

  /* ---- toggle button ---- */
  const toggle = h(
    'button',
    {
      class: 'tune-toggle',
      type: 'button',
      'aria-expanded': 'false',
      'aria-controls': 'tune-panel',
      'aria-label': 'open motion controls',
      title: 'tune the motion',
    },
  );
  // The spark — the A-counter triangle, the brand's one filled shape.
  toggle.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7.4 9h9.2l2.5 6H4.9Z" fill="currentColor"/></svg>';

  /* ---- panel ---- */
  const fpsEl = h('span', { class: 'tune-fps' }, '— fps');
  const head = h(
    'div',
    { class: 'tune-head' },
    h('span', { class: 'tune-title' }, 'first light — tune'),
    fpsEl,
  );

  const panel = h('aside', {
    class: 'tune',
    id: 'tune-panel',
    'aria-label': 'motion controls',
    hidden: '',
  });
  panel.append(head);

  for (const s of SLIDERS) {
    const val = h('output', { class: 'tune-val' }, format(settings[s.key]));
    const input = h('input', {
      type: 'range',
      id: `tune-${s.key}`,
      min: s.min,
      max: s.max,
      step: s.step,
      value: settings[s.key],
      oninput: (e) => {
        const v = parseFloat(e.target.value);
        set(s.key, v);
        val.textContent = format(v);
      },
    });
    valueEls[s.key] = val;
    inputEls[s.key] = input;
    panel.append(
      h(
        'div',
        { class: 'tune-row' },
        h('label', { for: `tune-${s.key}` }, s.label),
        val,
        input,
      ),
    );
  }

  const group = h('fieldset', { class: 'tune-group' }, h('legend', {}, 'layers'));
  for (const l of LAYERS) {
    const input = h('input', {
      type: 'checkbox',
      oninput: (e) => set(l.key, e.target.checked),
    });
    input.checked = settings.layers[l.key];
    inputEls[l.key] = input;
    group.append(h('label', { class: 'tune-check' }, input, l.label));
  }
  panel.append(group);

  panel.append(
    h(
      'div',
      { class: 'tune-actions' },
      h('button', { class: 'tune-btn', type: 'button', onclick: () => actions.replay() }, 'replay arrival'),
      h(
        'button',
        {
          class: 'tune-btn',
          type: 'button',
          onclick: (e) => {
            const json = JSON.stringify(settings, null, 2);
            navigator.clipboard?.writeText(json).then(
              () => flash(e.target, 'copied'),
              () => flash(e.target, 'copy failed'),
            );
          },
        },
        'copy settings',
      ),
      h(
        'button',
        {
          class: 'tune-btn',
          type: 'button',
          onclick: () => {
            reset();
            syncInputs();
          },
        },
        'reset',
      ),
    ),
    h(
      'p',
      { class: 'tune-note' },
      'settings persist locally · add ?fresh=1 to boot on defaults',
    ),
  );

  function format(v) {
    return Number(v).toFixed(2).replace(/0$/, '');
  }

  function flash(btn, text) {
    const prev = btn.textContent;
    btn.textContent = text;
    setTimeout(() => (btn.textContent = prev), 1200);
  }

  function syncInputs() {
    for (const s of SLIDERS) {
      inputEls[s.key].value = settings[s.key];
      valueEls[s.key].textContent = format(settings[s.key]);
    }
    for (const l of LAYERS) {
      inputEls[l.key].checked = settings.layers[l.key];
    }
  }

  /* ---- open/close ---- */
  let open = false;
  let fpsTimer = 0;

  function setOpen(v) {
    open = v;
    toggle.setAttribute('aria-expanded', String(v));
    toggle.setAttribute('aria-label', v ? 'close motion controls' : 'open motion controls');
    if (v) {
      panel.removeAttribute('hidden');
      // Wait a frame so the transition runs from the hidden state.
      requestAnimationFrame(() => panel.classList.add('is-open'));
      fpsTimer = setInterval(() => {
        fpsEl.textContent = `${Math.round(ticker.fps)} fps`;
      }, 500);
    } else {
      panel.classList.remove('is-open');
      clearInterval(fpsTimer);
      // Keep it focusable-none once the close transition ends.
      setTimeout(() => {
        if (!open) panel.setAttribute('hidden', '');
      }, 250);
    }
  }

  toggle.addEventListener('click', () => setOpen(!open));

  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      toggle.focus();
    }
  });

  document.body.append(toggle, panel);
}
