/**
 * The car, v2 — a real dark body that light falls on, not a wire cage.
 *
 * Still an original wedge supercar, still an homage to the genre
 * Lamborghini defines (the unbroken nose-to-tail wedge, hexagonal
 * arches, Y-taillights, hex exhaust, scissor doors) — but now built
 * like a night shoot: satin-black panels that OCCLUDE (depth pass),
 * a handful of deliberate lit edges instead of full wireframe, glass
 * that reads a shade lighter than body, wheels as dark discs inside
 * open arches, and headlight cones that actually throw light.
 *
 * Car space: +x = nose, +y = up, +z = right. Ground at y=0.
 *
 * Exports:
 *   buildCar(push)        — the light: edges, signatures, trails
 *   buildCarPanels(surf)  — the body: opaque triangles (surfaceWriter)
 *   buildCarBeams(beam)   — the headlight cones (beamWriter)
 */

import { NIGHT } from './palette.js';

export const DOOR_HINGE = [0.82, 0.62]; // x, y in car space

const B = 0.95; // body half width
const G = 0.55; // glasshouse half width

/* The two silhouette curves everything hangs off. */
const WEDGE = [
  [2.3, 0.3],
  [1.35, 0.52],
  [0.75, 0.62],
  [-1.35, 0.74],
  [-2.3, 0.9],
];
const wedgeY = (x) => {
  for (let i = 0; i < WEDGE.length - 1; i++) {
    const [x1, y1] = WEDGE[i];
    const [x2, y2] = WEDGE[i + 1];
    if (x <= x1 && x >= x2) return y1 + ((x - x1) / (x2 - x1)) * (y2 - y1);
  }
  return x > 2.3 ? 0.3 : 0.9;
};
const bellyY = (x) => (x >= -2.05 ? 0.14 + ((2.3 - x) / 4.35) * -0.04 : 0.32);

/* ============================ THE LIGHT ============================ */

export function buildCar(push, palette = NIGHT) {
  const { edge: EMBER, emberHot: EMBER_HOT, gold: GOLD, dark: HEAT, glass: GLASS } = palette.car;

  const seg = (a, b, opts) => push(a, b, opts);
  const pair = (a, b, opts) => {
    seg(a, b, opts);
    seg([a[0], a[1], -a[2]], [b[0], b[1], -b[2]], opts);
  };
  const cross = (p, opts) => seg([p[0], p[1], p[2]], [p[0], p[1], -p[2]], opts);
  const poly = (pts, opts, mirrored = true) => {
    for (let i = 0; i < pts.length - 1; i++) {
      (mirrored ? pair : seg)(pts[i], pts[i + 1], opts);
    }
  };

  // v2 palette: the cage recedes; only edges the light would catch.
  const edge = { color: EMBER, width: 1.7, glow: 0.16, kind: 0 };
  const dark = { color: HEAT, width: 1.3, glow: 0.05, kind: 0 };
  const glass = { color: GLASS, width: 1.1, glow: 0.04, kind: 0 };
  const gold = { color: GOLD, width: 1.4, glow: 0.2, kind: 0 };

  /* ---- 1. The wedge — the one line that makes it a supercar ---- */
  poly(WEDGE.map(([x, y]) => [x, y, B]), edge);

  /* ---- 2. Nose + tail edges (the panel gaps that catch light) ---- */
  pair([2.3, 0.14, B], [2.3, 0.3, B], edge);
  pair([-2.3, 0.32, B], [-2.3, 0.9, B], dark);
  cross([2.3, 0.3, B], { ...edge, width: 1.5 });
  cross([-2.3, 0.9, B], { ...edge, width: 1.5 });
  cross([2.3, 0.14, B], dark);
  cross([-2.3, 0.32, B], dark);

  /* ---- 3. Glasshouse edges ---- */
  poly(
    [
      [0.75, 0.64, G],
      [0.1, 1.1, G],
      [-0.75, 1.06, G],
      [-1.55, 0.82, G],
    ],
    glass,
  );
  cross([0.1, 1.1, G], glass);
  cross([-0.75, 1.06, G], glass);

  /* ---- 4. Hexagonal arch trims ---- */
  const arch = (cx) => {
    const r = 0.46;
    const pts = [180, 120, 60, 0].map((deg) => {
      const a = (deg * Math.PI) / 180;
      return [cx + Math.cos(a) * r, 0.3 + Math.sin(a) * r * 0.9, B + 0.006];
    });
    poly(pts, { color: EMBER, width: 1.5, glow: 0.12, kind: 0 });
  };
  arch(1.35);
  arch(-1.35);

  /* ---- 5. Wheel rims — thin gold rings on the dark discs ---- */
  const rim = (cx) => {
    const r = 0.3;
    const z = 0.8;
    const hex = [];
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      hex.push([cx + Math.cos(a) * r, 0.3 + Math.sin(a) * r, z]);
    }
    poly(hex, { ...gold, width: 1.2, glow: 0.1 });
  };
  rim(1.35);
  rim(-1.35);

  /* ---- 6. Side intake slash (a shadow line on the panel) ---- */
  pair([-0.15, 0.62, B + 0.006], [-0.85, 0.38, B + 0.006], dark);

  /* ---- 7. Rocker underglow + ground pool — cast light, so they only
     exist after dark (in daylight they read as broken wireframe). ---- */
  if (palette.mode !== 'day') {
    pair([1.0, 0.13, B + 0.01], [-1.0, 0.12, B + 0.01], {
      color: EMBER,
      width: 2.2,
      glow: 0.4,
      kind: 0,
    });
    const pool = [];
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      pool.push([Math.cos(a) * 2.5, 0.02, Math.sin(a) * 1.25]);
    }
    poly(pool, { color: HEAT, width: 3.6, glow: 0.3, kind: 0 }, false);
  }

  /* ---- 8. The scissor doors (kind 4 — they open at the summit) ---- */
  const door = { color: EMBER_HOT, width: 1.5, glow: 0.25, kind: 4 };
  poly(
    [
      [0.85, 0.16, B + 0.01],
      [0.72, 0.6, B + 0.01],
      [-0.1, 0.68, B + 0.01],
      [-0.02, 0.16, B + 0.01],
    ],
    door,
  );

  /* ---- 9. The wing ---- */
  pair([-1.95, 0.92, 0.45], [-2.1, 1.1, 0.45], dark);
  cross([-2.05, 1.1, B], { ...edge, width: 1.4 });
  cross([-2.18, 1.08, B], dark);
  pair([-2.05, 1.1, B], [-2.18, 1.08, B], dark);

  /* ---- 10. Diffuser + hex exhaust ---- */
  for (const z of [-0.6, -0.2, 0.2, 0.6]) {
    seg([-2.3, 0.14, z], [-2.3, 0.32, z], dark);
  }
  const ex = [];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ex.push([-2.31, 0.45 + Math.sin(a) * 0.07, Math.cos(a) * 0.08]);
  }
  poly(ex, { ...gold, width: 1.2, glow: 0.4 }, false);

  /* ---- 11. Lights last — the payoff of the draw-on ---- */
  pair([2.15, 0.4, 0.72], [2.3, 0.32, 0.45], { color: GOLD, width: 2.2, glow: 1.0, kind: 0 });
  cross([-2.31, 0.8, 0.85], { color: EMBER, width: 1.8, glow: 0.5, kind: 0 });
  const tailY = (zc) => {
    const y = { color: EMBER_HOT, width: 2.6, glow: 1.0, kind: 0 };
    seg([-2.31, 0.5, zc], [-2.31, 0.64, zc], y);
    seg([-2.31, 0.64, zc], [-2.31, 0.76, zc - 0.11], y);
    seg([-2.31, 0.64, zc], [-2.31, 0.76, zc + 0.11], y);
  };
  tailY(0.55);
  tailY(-0.55);

  /* ---- 12. Light trails (kind 3 — stretch with speed). Long-exposure
     tail light is night vocabulary; daylight has no trails. ---- */
  if (palette.mode !== 'day') {
    const trail = { color: EMBER_HOT, width: 2.8, glow: 0.9, kind: 3 };
    seg([-2.35, 0.64, 0.55], [-5.1, 0.64, 0.55], trail);
    seg([-2.35, 0.64, -0.55], [-5.1, 0.64, -0.55], trail);
    seg([-2.35, 0.8, 0.85], [-4.2, 0.8, 0.85], { ...trail, width: 1.8, glow: 0.6 });
    seg([-2.35, 0.8, -0.85], [-4.2, 0.8, -0.85], { ...trail, width: 1.8, glow: 0.6 });
  }
}

/* ============================ THE BODY ============================ */

/** Opaque panels — satin black, sky-lit from above, they occlude. */
export function buildCarPanels(surf, palette = NIGHT) {
  const BODY = palette.car.body;
  const GLASSP = palette.car.glassPanel;
  const DARKP = palette.car.darkPanel;

  /* ---- Side panels, arch openings left open ----
     Quads between x-stations; over the arches the panel's lower edge
     rides the arch top so the wheel sits in a real dark well. */
  const stations = [2.3, 1.81, 1.35, 0.89, 0.4, -0.4, -0.89, -1.35, -1.81, -2.05, -2.3];
  const archTop = (x) =>
    Math.abs(x - 1.35) < 0.47 || Math.abs(x + 1.35) < 0.47 ? 0.7 : null;

  for (const side of [1, -1]) {
    const z = B * side;
    for (let i = 0; i < stations.length - 1; i++) {
      const x1 = stations[i];
      const x2 = stations[i + 1];
      const b1 = archTop(x1) ?? bellyY(x1);
      const b2 = archTop(x2) ?? bellyY(x2);
      const t1 = wedgeY(x1);
      const t2 = wedgeY(x2);
      surf.quad(
        [x1, b1, z],
        [x2, b2, z],
        [x2, t2, z],
        [x1, t1, z],
        BODY,
        [0.35, 0.35, 0.55, 0.55], // sides sit low in the light
      );
    }
  }

  /* ---- Hood: nose to cowl, full width ---- */
  surf.quad(
    [2.3, 0.3, -B],
    [2.3, 0.3, B],
    [0.75, 0.62, B],
    [0.75, 0.62, -B],
    BODY,
    [0.8, 0.8, 1.0, 1.0],
  );

  /* ---- Glasshouse ---- */
  surf.quad([0.75, 0.64, -G], [0.75, 0.64, G], [0.1, 1.1, G], [0.1, 1.1, -G], GLASSP, [1, 1, 1, 1]);
  surf.quad([0.1, 1.1, -G], [0.1, 1.1, G], [-0.75, 1.06, G], [-0.75, 1.06, -G], GLASSP, [1, 1, 0.9, 0.9]);
  surf.quad(
    [-0.75, 1.06, -G],
    [-0.75, 1.06, G],
    [-1.55, 0.82, G],
    [-1.55, 0.82, -G],
    GLASSP,
    [0.9, 0.9, 0.7, 0.7],
  );

  /* ---- Shoulders: cowl to deck, between glasshouse and body edge ---- */
  for (const side of [1, -1]) {
    surf.quad(
      [0.75, 0.63, G * side],
      [0.75, 0.62, B * side],
      [-1.55, 0.75, B * side],
      [-1.55, 0.82, G * side],
      BODY,
      [0.75, 0.7, 0.7, 0.75],
    );
  }

  /* ---- Tail deck ---- */
  surf.quad(
    [-1.55, 0.75, -B],
    [-1.55, 0.75, B],
    [-2.3, 0.9, B],
    [-2.3, 0.9, -B],
    BODY,
    [0.7, 0.7, 0.6, 0.6],
  );

  /* ---- Nose + tail faces ---- */
  surf.quad([2.3, 0.14, -B], [2.3, 0.14, B], [2.3, 0.3, B], [2.3, 0.3, -B], BODY, [0.45, 0.45, 0.55, 0.55]);
  surf.quad([-2.3, 0.32, -B], [-2.3, 0.32, B], [-2.3, 0.9, B], [-2.3, 0.9, -B], DARKP, [0.4, 0.4, 0.5, 0.5]);

  /* ---- Wheels: dark discs (octagon fans), planted at y=0 ---- */
  const disc = (cx, side) => {
    const z = 0.78 * side;
    const r = 0.33;
    const c = [cx, 0.3, z];
    for (let i = 0; i < 8; i++) {
      const a1 = (i / 8) * Math.PI * 2;
      const a2 = ((i + 1) / 8) * Math.PI * 2;
      surf.tri(
        c,
        [cx + Math.cos(a1) * r, 0.3 + Math.sin(a1) * r, z],
        [cx + Math.cos(a2) * r, 0.3 + Math.sin(a2) * r, z],
        DARKP,
        0.5,
        0.35,
        0.35,
      );
    }
  };
  for (const side of [1, -1]) {
    disc(1.35, side);
    disc(-1.35, side);
  }

  /* ---- Day only: arch liners + a flat underbody. At night the open
     arches read as shadow (dark on dark); in daylight the bright road
     shines straight through them and the car looks holed. These dark
     closers only exist in the day mesh — the night mesh is untouched. */
  if (palette.mode === 'day') {
    for (const side of [1, -1]) {
      for (const cx of [1.35, -1.35]) {
        const z = 0.72 * side;
        surf.quad(
          [cx - 0.52, 0.02, z],
          [cx + 0.52, 0.02, z],
          [cx + 0.52, 0.72, z],
          [cx - 0.52, 0.72, z],
          DARKP,
          [0.3, 0.3, 0.3, 0.3],
        );
      }
    }
    surf.quad(
      [2.25, 0.09, -0.9],
      [2.25, 0.09, 0.9],
      [-2.25, 0.09, 0.9],
      [-2.25, 0.09, -0.9],
      DARKP,
      [0.25, 0.25, 0.25, 0.25],
    );
  }
}

/* ============================ THE BEAMS ============================ */

/** Two soft headlight cones — most of the "light" lives in the road
    shader's pool; these just make the source legible in the dark. */
export function buildCarBeams(beam, palette = NIGHT) {
  const C = palette.car.beam;
  const n = palette.night; // headlight cones barely register in daylight
  for (const side of [1, -1]) {
    const z = 0.62 * side;
    const near = [2.28, 0.4, z];
    // A long horizontal wedge dropping to just above the road.
    beam.tri(near, 0.045 * n, [24.0, 0.06, z - 1.3 * side], 0.0, [24.0, 0.06, z + 2.1 * side], 0.0, C);
    // A short vertical fan so the source blooms a little.
    beam.tri(near, 0.05 * n, [7.5, 1.3, z], 0.0, [7.5, 0.02, z + 0.9 * side], 0.0, C);
  }
}
