/**
 * The car, v2 — a real dark body that light falls on, not a wire cage.
 *
 * Still an original wedge supercar, still an homage to the genre
 * Lamborghini defines (the unbroken nose-to-tail wedge, hexagonal
 * arches, hex tail blades, hex exhaust, scissor doors) — but now built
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

/* ---- Axles, arches, fenders (VIS-02) --------------------------------
   The wheels used to be pinned at y=0.3 with r=0.33 (so their crowns
   reached 0.63) while the side panel's arch line was a flat 0.7 — which
   is ABOVE the wedge at the front axle (0.52). Every front side-panel
   quad therefore had its "bottom" above its "top": self-intersecting
   bowties that rendered as detached shards around the nose and left the
   flank open, so the far side's lit arch and rim geometry showed
   straight through as a fan of unattached segments.

   The repair is proportional rather than cosmetic: the wheel is sized
   to fit an arch, the arch is an arc that can never rise above the
   fender, and the fender gains a crest over the front axle so there IS
   an arch there — the one place the original wedge left no room. Every
   panel quad is now well-formed at every station. ---- */
const AXLE = [1.35, -1.35];
const HUB_Y = 0.27; // wheel centre height
const TYRE_R = 0.28; // tyre radius — crown at 0.55
const ARCH_HALF = 0.52; // half-length of the arch opening, along x
const ARCH_RISE = 0.58; // arch crown — clears the tyre by 0.03
const CREST_HALF = 0.66;
const CREST_RISE = 0.68; // fender crown — clears the arch by 0.10

/** The side panel's TOP edge: the wedge, crested over an axle. */
const fenderY = (x) => {
  let y = wedgeY(x);
  for (const cx of AXLE) {
    const t = (x - cx) / CREST_HALF;
    if (Math.abs(t) < 1) y = Math.max(y, CREST_RISE * Math.sqrt(1 - t * t));
  }
  return y;
};

/** The side panel's BOTTOM edge: the belly, arched over an axle. Never
    above fenderY, never below bellyY — so the quad can never invert. */
const archY = (x) => {
  const belly = bellyY(x);
  for (const cx of AXLE) {
    const t = (x - cx) / ARCH_HALF;
    if (Math.abs(t) < 1) return Math.max(belly, ARCH_RISE * Math.sqrt(1 - t * t));
  }
  return belly;
};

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

  /* ---- 1. The wedge — the one line that makes it a supercar.
     Sampled off fenderY rather than the raw WEDGE control points, so
     the lit silhouette edge IS the panel's top edge, crest included,
     instead of running through the bodywork over the front arch. ---- */
  {
    const xs = [];
    for (let i = 0; i <= 22; i++) xs.push(2.3 - (i / 22) * 4.6);
    poly(xs.map((x) => [x, fenderY(x), B]), edge);
  }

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

  /* ---- 4. Arch trims — they now TRACE the opening (archY) instead of
     floating a fixed hexagon near it, so both ends land exactly where
     the arch meets the belly line and the trim is attached bodywork
     rather than two stubs hanging in the well. The standoff is 0.03,
     not 0.006: at the summit the camera looks almost straight down the
     flank, and six thousandths of a unit is inside the depth buffer's
     resolution there — which is what shredded the old trim into
     slivers. ---- */
  const arch = (cx) => {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const x = cx - ARCH_HALF + (i / 8) * ARCH_HALF * 2;
      pts.push([x, archY(x), B + 0.03]);
    }
    poly(pts, { color: EMBER, width: 1.5, glow: 0.12, kind: 0 });
  };
  for (const cx of AXLE) arch(cx);

  /* ---- 5. Wheel rims — thin gold rings on the dark discs ---- */
  const rim = (cx) => {
    const r = TYRE_R * 0.62;
    const z = 0.795; // just proud of the disc at 0.78 — no depth fight
    const hex = [];
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      hex.push([cx + Math.cos(a) * r, HUB_Y + Math.sin(a) * r, z]);
    }
    poly(hex, { ...gold, width: 1.2, glow: 0.1 });
  };
  for (const cx of AXLE) rim(cx);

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

  /* ---- 10. Diffuser + hex exhaust. The strakes used to run from
     y=0.14 to 0.32 on the tail face, but the body's belly is already at
     0.32 back there — so they hung below the car attached to nothing.
     They now ride the underbody's own kick-up from the floor to the
     tail, which is what a diffuser strake actually is. ---- */
  for (const z of [-0.6, -0.2, 0.2, 0.6]) {
    seg([-2.05, bellyY(-2.05) + 0.01, z], [-2.3, bellyY(-2.3) + 0.01, z], dark);
  }
  const ex = [];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ex.push([-2.31, 0.45 + Math.sin(a) * 0.07, Math.cos(a) * 0.08]);
  }
  poly(ex, { ...gold, width: 1.2, glow: 0.4 }, false);

  /* ---- 11. Lights last — the payoff of the draw-on ---- */
  // Headlight blade: both ends sit ON the hood surface (it used to
  // start 0.07 above it and read as a detached spar over the nose).
  pair([2.12, fenderY(2.12) + 0.01, 0.72], [2.3, 0.31, 0.45], {
    color: GOLD,
    width: 2.2,
    glow: 1.0,
    kind: 0,
  });
  cross([-2.31, 0.8, 0.85], { color: EMBER, width: 1.8, glow: 0.5, kind: 0 });
  /* The tail lamps were literally a stem with two arms — which read as
     a capital Y, an unfortunate thing to spell across the back of the
     car. They're now hexagonal blades: the same hex language as the
     arches and the exhaust, and unmistakably lighting. */
  const tailLamp = (zc) => {
    const lit = { color: EMBER_HOT, width: 2.4, glow: 1.0, kind: 0 };
    const y0 = 0.64;
    const hw = 0.2; // half width, along z
    const hh = 0.07; // half height
    const ch = 0.06; // chamfered ends
    const pts = [
      [-2.31, y0 - hh, zc - hw + ch],
      [-2.31, y0 + hh, zc - hw + ch],
      [-2.31, y0 + hh, zc + hw - ch],
      [-2.31, y0 - hh, zc + hw - ch],
      [-2.31, y0 - hh, zc - hw + ch],
    ];
    for (let i = 0; i < pts.length - 1; i++) seg(pts[i], pts[i + 1], lit);
    seg([-2.31, y0, zc - hw], [-2.31, y0 - hh, zc - hw + ch], lit);
    seg([-2.31, y0, zc - hw], [-2.31, y0 + hh, zc - hw + ch], lit);
    seg([-2.31, y0, zc + hw], [-2.31, y0 - hh, zc + hw - ch], lit);
    seg([-2.31, y0, zc + hw], [-2.31, y0 + hh, zc + hw - ch], lit);
  };
  tailLamp(0.55);
  tailLamp(-0.55);

  /* ---- 12. Light trails (kind 3 — stretch with scroll speed, the
     line's own length reads directly as throttle). Both themes get
     them now — the same real-alpha-vs-additive gap that made daylight
     sparks unreadable (see buildCarSparks) applies here too, so day
     gets a touch more width/glow than a straight port would carry. ---- */
  {
    const day = palette.mode === 'day';
    const trail = { color: EMBER_HOT, width: day ? 3.6 : 2.8, glow: day ? 1.1 : 0.9, kind: 3 };
    seg([-2.35, 0.64, 0.55], [-5.1, 0.64, 0.55], trail);
    seg([-2.35, 0.64, -0.55], [-5.1, 0.64, -0.55], trail);
    seg([-2.35, 0.8, 0.85], [-4.2, 0.8, 0.85], { ...trail, width: day ? 2.3 : 1.8, glow: day ? 0.75 : 0.6 });
    seg([-2.35, 0.8, -0.85], [-4.2, 0.8, -0.85], { ...trail, width: day ? 2.3 : 1.8, glow: day ? 0.75 : 0.6 });
  }

  /* ---- 13. Sparks (kind 6) — see buildCarSparks. ---- */
  buildCarSparks(seg, palette);
}

/* ============================ THE SPARKS ============================ */

/**
 * Sparks off the driven wheels (VIS-15).
 *
 * They used to be "speed streaks": 44 line segments scattered in a ring
 * around the CAMERA, all the same width, all the same length, with no
 * relationship to the car at all — so they read as scratches on the
 * lens rather than as anything the vehicle was doing, and by day they
 * were literally dark grey hairlines drawn across cream.
 *
 * Now they live in car space and are emitted at the rear contact
 * patches, so they are anchored to the thing that makes them by
 * construction. `aA` is the emitter, `aB` the launch velocity, and the
 * per-spark seed rides in `order`; scene.js's vertex shader flies each
 * one on its own ballistic arc, with its own rate, lifetime, length and
 * weight, and tapers it head-to-tail in both alpha and width. Count is
 * DOWN from 44 to 26 — the effect is meant to read better, not busier.
 *
 * Daylight keeps them, warm rather than grey: an ember-tinted spark on
 * cream reads as heat, which is the point, where the old grey stroke
 * read as damage. They stay shorter than at night — but not fewer: a
 * real alpha-blended stroke (day's blend mode) needs far more opacity
 * than an additive one (night's) to read against a bright background at
 * all, so day sparks also carry a same-count alpha boost in scene.js's
 * vertex shader (see the `uNight` mix in the kind==6.0 branch) rather
 * than relying on scarcity to read as "rare heat".
 */
function buildCarSparks(seg, palette) {
  const day = palette.mode === 'day';
  const { edge: EMBER, emberHot: EMBER_HOT, gold: GOLD } = palette.car;
  // Was fewer by day; real alpha-blending needs more independent
  // sparks than additive blending to reliably show one at any moment.
  const N = 26;
  // A fixed, cheap hash: the mesh must be identical on every rebuild
  // (theme toggles rebuild it) or sparks would jump on a re-light.
  const rnd = (i, k) => {
    const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };

  for (let i = 0; i < N; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    // Emitter: the rear tyre's contact patch, with a little scatter.
    const origin = [
      -1.4 - rnd(i, 1) * 0.3,
      0.02 + rnd(i, 2) * 0.05,
      side * (0.68 + rnd(i, 3) * 0.22),
    ];
    // Launch: backward off the tyre, thrown outward and up. Every
    // component is varied, so no two sparks share a direction. Enough
    // rearward speed to clear the tail — a spark that lives out its
    // whole life under the car is a spark nobody sees.
    const velocity = [
      -(2.1 + rnd(i, 4) * 2.4),
      0.55 + rnd(i, 5) * 0.8,
      side * (0.2 + rnd(i, 6) * 0.7),
    ];
    const hot = rnd(i, 7);
    const color = hot > 0.72 ? GOLD : hot > 0.3 ? EMBER_HOT : EMBER;
    seg(origin, velocity, {
      color,
      width: (day ? 1.5 : 1.8) * (0.7 + rnd(i, 8) * 0.6),
      glow: day ? 0.15 : 0.55,
      kind: 6,
      order: (i + 1) / (N + 1),
    });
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
     rides archY so the wheel sits in a real dark well, and its top
     edge rides fenderY so the arch always has bodywork above it.
     Extra stations through each arch keep the opening a curve rather
     than a chamfer. */
  const stations = [
    2.3, 1.81, 1.6, 1.35, 1.1, 0.89, 0.4,
    -0.4, -0.89, -1.1, -1.35, -1.6, -1.81, -2.05, -2.3,
  ];

  for (const side of [1, -1]) {
    const z = B * side;
    for (let i = 0; i < stations.length - 1; i++) {
      const x1 = stations[i];
      const x2 = stations[i + 1];
      surf.quad(
        [x1, archY(x1), z],
        [x2, archY(x2), z],
        [x2, fenderY(x2), z],
        [x1, fenderY(x1), z],
        BODY,
        [0.35, 0.35, 0.55, 0.55], // sides sit low in the light
      );
    }
  }

  /* ---- Hood: nose to cowl. Two bands per station so the fender crest
     is part of the same surface as the hood — a flat slab across the
     full width would leave the crest standing proud of it with a hole
     underneath. The centreline keeps the original wedge, so the hood
     now runs as a shallow channel between the fenders. ---- */
  {
    const hood = stations.filter((x) => x >= 0.75 && x <= 2.3).concat([0.75]);
    const xs = [...new Set(hood)].sort((a, b) => b - a);
    for (let i = 0; i < xs.length - 1; i++) {
      const x1 = xs[i];
      const x2 = xs[i + 1];
      const f1 = fenderY(x1);
      const f2 = fenderY(x2);
      const c1 = wedgeY(x1);
      const c2 = wedgeY(x2);
      surf.quad([x1, f1, -B], [x2, f2, -B], [x2, c2, 0], [x1, c1, 0], BODY, [0.8, 0.8, 1.0, 1.0]);
      surf.quad([x1, c1, 0], [x2, c2, 0], [x2, f2, B], [x1, f1, B], BODY, [1.0, 1.0, 0.8, 0.8]);
    }
  }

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

  /* ---- Wheels: dark discs (octagon fans), sized to the arch ---- */
  const disc = (cx, side) => {
    const z = 0.78 * side;
    const c = [cx, HUB_Y, z];
    for (let i = 0; i < 8; i++) {
      const a1 = (i / 8) * Math.PI * 2;
      const a2 = ((i + 1) / 8) * Math.PI * 2;
      surf.tri(
        c,
        [cx + Math.cos(a1) * TYRE_R, HUB_Y + Math.sin(a1) * TYRE_R, z],
        [cx + Math.cos(a2) * TYRE_R, HUB_Y + Math.sin(a2) * TYRE_R, z],
        DARKP,
        0.5,
        0.35,
        0.35,
      );
    }
  };
  for (const side of [1, -1]) {
    for (const cx of AXLE) disc(cx, side);
  }

  /* ---- Closers: arch liners + an underbody floor, in BOTH palettes.
     They used to be day-only, on the reasoning that at night an open
     arch just reads as shadow. It doesn't: with nothing behind them you
     see clean through the wells to the far side's lit arch and rim
     strokes (the "wheel disconnects into a fan of segments" artifact),
     and clean through the floor to the road's own paint, which passed
     under the car as a stray white hairline. Both closers are near
     black in either palette, so the night picture pays nothing for
     them — it only stops leaking. ---- */
  for (const side of [1, -1]) {
    for (const cx of AXLE) {
      const z = 0.7 * side;
      surf.quad(
        [cx - ARCH_HALF, 0.0, z],
        [cx + ARCH_HALF, 0.0, z],
        [cx + ARCH_HALF, ARCH_RISE + 0.02, z],
        [cx - ARCH_HALF, ARCH_RISE + 0.02, z],
        DARKP,
        [0.3, 0.3, 0.3, 0.3],
      );
    }
  }
  for (let i = 0; i < stations.length - 1; i++) {
    const x1 = stations[i];
    const x2 = stations[i + 1];
    surf.quad(
      [x1, bellyY(x1), -B],
      [x2, bellyY(x2), -B],
      [x2, bellyY(x2), B],
      [x1, bellyY(x1), B],
      DARKP,
      [0.22, 0.22, 0.22, 0.22],
    );
  }
}

/* ============================ THE BEAMS ============================ */

/** Two soft headlight cones — most of the "light" lives in the road
    shader's pool; these just make the source legible in the dark.

    Length matters (VIS-02): the old wedge ran 24 units ahead of the
    nose, and at the summit beat the camera stands about 8 units in
    FRONT of the car — inside the cone, with 16 units of it behind the
    lens. Near-plane clipping then drew its edges as hard straight
    yellow lines raking the whole frame. The throw is now 14 units,
    which still reaches past anything the chase camera can see, and
    scene.js fades the beam out as it approaches the lens so standing
    in front of the car is silent rather than catastrophic. */
export function buildCarBeams(beam, palette = NIGHT) {
  const C = palette.car.beam;
  const n = palette.night; // headlight cones barely register in daylight
  for (const side of [1, -1]) {
    const z = 0.62 * side;
    const near = [2.28, 0.38, z];
    // A long horizontal wedge dropping to just above the road.
    beam.tri(near, 0.045 * n, [14.0, 0.06, z - 0.9 * side], 0.0, [14.0, 0.06, z + 1.5 * side], 0.0, C);
    // A short vertical fan so the source blooms a little.
    beam.tri(near, 0.05 * n, [5.2, 0.95, z], 0.0, [5.2, 0.02, z + 0.65 * side], 0.0, C);
  }
}
