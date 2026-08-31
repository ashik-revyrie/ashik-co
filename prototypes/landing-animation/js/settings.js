/**
 * Reactive settings store — the single source of truth the tune
 * panel writes and every scene/interaction module reads.
 *
 * Numeric settings are multipliers around 1 (except darkness,
 * which is absolute 0–1). Layer toggles gate whole systems.
 * Values persist to localStorage; `?fresh=1` boots on defaults.
 */

const STORAGE_KEY = 'adc-proto-first-light-v2';

export const DEFAULTS = Object.freeze({
  speed: 1, //     global time scale (engine)
  depth: 1, //     layer depth + tilt amplitude
  parallax: 1, //  pointer influence on the camera
  glow: 1, //      light intensity (shader, planes, under-glows)
  soft: 1, //      light softness — gaussian sigma multiplier
  camera: 1, //    ambient drift amplitude
  scroll: 1, //    scroll-linked motion multiplier
  heatGain: 1, //  how strongly scroll friction heats the room
  darkness: 0.5, // base exposure of the room, 0 lifted → 1 pitch
  layers: Object.freeze({
    lightfield: true,
    cursorLight: true,
    grid: true, //      drafting hairlines under the cursor light
    embers: true, //    rising sparks while you scroll
    typeHeat: true, //  headline glyphs warming near the pointer
    frameFire: true, // the drafting frame's interior of light
    planes: true,
    grain: true,
    pointerParallax: true,
    tilt: true,
    magnetic: true,
    reveals: true,
    telemetry: true, // live logbook chip (heat · depth · fps)
  }),
});

const listeners = new Set();

function load() {
  const fresh = new URLSearchParams(location.search).has('fresh');
  if (fresh) return structuredClone(DEFAULTS);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULTS);
    const saved = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULTS),
      ...saved,
      layers: { ...DEFAULTS.layers, ...(saved.layers || {}) },
    };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

export const settings = load();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* storage may be unavailable (private mode) — live values still work */
  }
}

/** Update one numeric setting or one layer flag; notifies subscribers. */
export function set(key, value) {
  if (key in DEFAULTS.layers) {
    settings.layers[key] = value;
  } else {
    settings[key] = value;
  }
  persist();
  applyCssBindings();
  for (const fn of listeners) fn(settings, key);
}

export function reset() {
  Object.assign(settings, structuredClone(DEFAULTS));
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  applyCssBindings();
  for (const fn of listeners) fn(settings, '*');
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Settings that CSS consumes directly (compositor-friendly ones only:
 * opacities and class gates — never anything that causes layout).
 */
export function applyCssBindings() {
  const root = document.documentElement;
  root.style.setProperty('--fl-glow', settings.glow.toFixed(2));
  root.classList.toggle('layer-planes-off', !settings.layers.planes);
  root.classList.toggle('layer-grain-off', !settings.layers.grain);
  root.classList.toggle('layer-framefire-off', !settings.layers.frameFire);
  root.classList.toggle('layer-telemetry-off', !settings.layers.telemetry);
}
