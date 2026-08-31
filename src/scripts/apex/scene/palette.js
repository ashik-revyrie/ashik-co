/**
 * Palettes — the same road, the same car, two times of day.
 *
 * Every color the renderer or the geometry builders use lives here,
 * keyed by theme, so buildCar/buildWorld/etc. never hardcode a color —
 * they read palette.car.*, palette.world.*, palette.sky.* and stay
 * identical in shape between themes. NIGHT is the original v2 look,
 * unchanged; DAYLIGHT re-lights the same geometry for a sunlit drive,
 * built off the site's own daylight tokens (--adc-ember, --adc-bg-base)
 * so it reads as the same brand, not a different scene bolted on.
 *
 * `night` (0–1) scales the car's own light — headlight pool, tail
 * glow, underglow, retroreflective glint — effects that are the whole
 * point after dark and should barely register under the sun.
 *
 * `points` gates the point clouds: stars and the distant city glow
 * are a night sky's vocabulary and simply don't exist at noon.
 */

export const NIGHT = {
  mode: 'night',
  clearColor: [0.043, 0.036, 0.032],
  sky: {
    zenith: [0.043, 0.036, 0.032],
    horizon: [0.078, 0.058, 0.046],
    cityTint: [0.16, 0.075, 0.03],
    sun: [0, 0, 0], // no sun after dark
    cloud: 0, // and no cloud deck
  },
  fogColor: [0.075, 0.056, 0.045],
  fogDensity: 0.011,
  lineBoost: 1.0,
  night: 1.0,
  asphalt: [0.04, 0.036, 0.033],
  concrete: [0.052, 0.044, 0.039],
  ground: [0.03, 0.027, 0.024], // unused at night (terrain is the dark)
  shoulder: [0.034, 0.03, 0.027],
  tireTrack: [0, 0, 0], // unused at night (road detail is day-only)
  car: {
    body: [0.03, 0.024, 0.021],
    glassPanel: [0.065, 0.06, 0.056],
    darkPanel: [0.018, 0.015, 0.013],
    edge: [1.0, 0.42, 0.17],
    dark: [0.62, 0.15, 0.09],
    glass: [0.75, 0.71, 0.66],
    gold: [1.0, 0.7, 0.37],
    emberHot: [1.0, 0.56, 0.3],
    beam: [1.0, 0.82, 0.55],
  },
  world: {
    marker: [0.85, 0.82, 0.74],
    ember: [1.0, 0.42, 0.17],
    emberHot: [1.0, 0.56, 0.3],
    gold: [1.0, 0.7, 0.37],
    heat: [0.62, 0.15, 0.09],
    steel: [0.16, 0.14, 0.12],
    fixture: [1.0, 0.72, 0.42],
    haze: [0.55, 0.26, 0.11],
    ridge: [0.3, 0.075, 0.05],
    // Speed streaks: at night they're passing lights, so they glow.
    streak: [1.0, 0.7, 0.37],
    streakAlt: [1.0, 0.56, 0.3],
    streakGlow: 0.4,
  },
  points: { stars: true, city: true, embers: true },
};

// Daylight is a bright, quiet morning on the same road — not a night
// scene with the lights turned up. The sky is a soft powder blue that
// settles into the page's cream at the horizon; the land is pale sand
// that the road (real mid-gray asphalt with white paint) sits ON, not
// floats over; the car is the one dark ink object, traced with the
// Daylight ember. Night-only vocabulary (underglow, light trails,
// speed streaks, stars) simply doesn't exist here — see the
// `mode === 'day'` gates in car.js / world.js / scene.js.
export const DAYLIGHT = {
  mode: 'day',
  clearColor: [0.58, 0.7, 0.88],
  sky: {
    zenith: [0.5, 0.65, 0.88], // a real morning blue, not powder gray
    horizon: [0.99, 0.95, 0.85], // luminous warm white at the land line
    cityTint: [0.22, 0.12, 0.04], // sun-haze staining the far end
    sun: [1.0, 0.95, 0.82], // sits just above the far end of the drive
    cloud: 0.8, // a lighter deck — more open blue
  },
  // Thinner, cooler air than before: distance reads as atmosphere, not
  // soup — the old 0.02 beige fog melted road, land, and sky into one
  // value and was most of why daylight looked dated.
  fogColor: [0.93, 0.92, 0.88],
  fogDensity: 0.0115,
  lineBoost: 1.45,
  night: 0.1,
  asphalt: [0.46, 0.44, 0.42], // real asphalt gray — darker than the land
  concrete: [0.82, 0.78, 0.71],
  ground: [0.9, 0.86, 0.76], // pale sand the road ribbon rests on
  shoulder: [0.64, 0.6, 0.53], // gravel verge between tarmac and land
  tireTrack: [0.36, 0.345, 0.33], // polished wheel paths down the lane
  car: {
    body: [0.13, 0.115, 0.1], // dark ink, lifted a step so it has form
    glassPanel: [0.23, 0.22, 0.21], // near-body: one silhouette, not a slab
    darkPanel: [0.07, 0.063, 0.057],
    edge: [0.878, 0.337, 0.086], // --adc-ember (daylight), #e05616
    dark: [0.5, 0.27, 0.16],
    glass: [0.52, 0.51, 0.49],
    gold: [0.8, 0.56, 0.2],
    emberHot: [0.72, 0.26, 0.055], // --adc-ember-text, #b8430e
    beam: [1.0, 0.9, 0.7],
  },
  world: {
    marker: [0.96, 0.94, 0.89], // white road paint on gray asphalt
    ember: [0.878, 0.337, 0.086],
    emberHot: [0.72, 0.26, 0.055],
    gold: [0.8, 0.56, 0.2],
    heat: [0.5, 0.27, 0.16],
    steel: [0.4, 0.37, 0.34],
    fixture: [0.86, 0.62, 0.3],
    haze: [0.97, 0.9, 0.78],
    ridge: [0.58, 0.64, 0.75], // aerial-perspective blue-gray hills
    // By day the streaks are smeared air, not light: dark strokes that
    // darken the sky they cross (glow 0 — glow would only pale them).
    streak: [0.33, 0.3, 0.28],
    streakAlt: [0.46, 0.29, 0.2],
    streakGlow: 0,
  },
  points: { stars: false, city: false, embers: false },
};

export function getPalette(theme) {
  return theme === 'daylight' ? DAYLIGHT : NIGHT;
}
