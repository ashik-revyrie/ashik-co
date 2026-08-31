/**
 * The world, v2 — a night road you could stand on.
 *
 * Solid ground: an asphalt ribbon the length of the drive, tunnel
 * walls the headlights wash over, and road furniture that behaves
 * like the real thing — retroreflective markers (kind 5) that flare
 * as the car's lights reach them and fall back to almost nothing.
 * The decorative neon of v1 is gone; what glows now is either a
 * fixture, a reflection, or the car itself.
 *
 * For world lines, `order` carries path distance (the tunnel-fixture
 * pulse rides it). Speed streaks (kind 2) stay camera-space.
 */

import { add, scale, cross as cross3, norm } from '../engine/mat.js';
import { seededRand } from '../utils.js';
import { NIGHT } from './palette.js';

const UP = [0, 1, 0];

export function buildWorld(push, roadSurf, wallSurf, haze, path, fractions, palette = NIGHT) {
  const { marker: MARKER, ember: EMBER, emberHot: EMBER_HOT, gold: GOLD, heat: HEAT, steel: STEEL, fixture: FIXTURE, haze: HAZE, ridge: RIDGE } = palette.world;
  const ASPHALT = palette.asphalt;
  const CONCRETE = palette.concrete;
  const rand = seededRand(20260717);
  const L = path.length;
  const at = (d) => path.at(d);
  const frame = (d) => {
    const { pos, tan } = at(d);
    const right = norm(cross3(tan, UP));
    return { pos, tan, right };
  };
  const zoneD = (i) => fractions[i] * L;

  /* ================== THE ROAD — solid asphalt ==================
     The 4th quad argument carries lateral position (-1 left → +1 right)
     so the daylight surface shader can camber the crown, lay down wheel
     tracks, and darken the edges. Night ignores it entirely. */
  {
    const stepLen = 2.4;
    const HALF = 3.9;
    const LAT = [-1, 1, 1, -1];
    let prevL = null;
    let prevR = null;
    for (let d = 0; d <= L + stepLen; d += stepLen) {
      const { pos, right } = frame(Math.min(d, L));
      const edgeL = add(pos, scale(right, -HALF));
      const edgeR = add(pos, scale(right, HALF));
      if (prevL) {
        roadSurf.quad(prevL, prevR, edgeR, edgeL, ASPHALT, [1, 1, 1, 1], LAT);
      }
      prevL = edgeL;
      prevR = edgeR;
    }
  }

  /* ---- Day only: the land the road rests on, and the gravel verge
     where tarmac gives way to it. At night the void IS the night, but
     daylight demands ground — a wide sand apron that follows the road's
     own elevation and fogs out into the page's cream, so the ribbon
     never floats in empty air.

     Both go into wallSurf, not roadSurf: the road mesh is the one drawn
     with the asphalt treatment, and sand should not be tarmac. Each
     band tucks slightly under the one inside it so no sliver of sky can
     ever peek through a seam. ---- */
  if (palette.mode === 'day') {
    const GROUND = palette.ground;
    const SHOULDER = palette.shoulder;
    const stepLen = 4.8;
    const EDGE = 3.8; // just under the road's own 3.9 lip
    const VERGE = 5.9;
    const OUT = 130;
    let prev = null;
    for (let d = 0; d <= L + stepLen; d += stepLen) {
      const { pos, right } = frame(Math.min(d, L));
      const cur = {
        edgeL: add(add(pos, scale(right, -EDGE)), [0, -0.05, 0]),
        vergeL: add(add(pos, scale(right, -VERGE)), [0, -0.16, 0]),
        outL: add(add(pos, scale(right, -OUT)), [0, -1.4, 0]),
        edgeR: add(add(pos, scale(right, EDGE)), [0, -0.05, 0]),
        vergeR: add(add(pos, scale(right, VERGE)), [0, -0.16, 0]),
        outR: add(add(pos, scale(right, OUT)), [0, -1.4, 0]),
      };
      if (prev) {
        // Gravel shoulder: the band that makes the road edge a real edge.
        wallSurf.quad(prev.edgeL, prev.vergeL, cur.vergeL, cur.edgeL, SHOULDER, [1, 0.94, 0.94, 1]);
        wallSurf.quad(prev.edgeR, cur.edgeR, cur.vergeR, prev.vergeR, SHOULDER, [1, 1, 0.94, 0.94]);
        // Open land beyond it.
        wallSurf.quad(prev.vergeL, prev.outL, cur.outL, cur.vergeL, GROUND, [1, 0.92, 0.92, 1]);
        wallSurf.quad(prev.vergeR, cur.vergeR, cur.outR, prev.outR, GROUND, [1, 1, 0.92, 0.92]);
      }
      prev = cur;
    }
  }

  /* ---- Lane paint: retroreflective dashes + edge lines (kind 5) ---- */
  {
    // Center dashes — classic broken line.
    for (let d = 2; d < L; d += 6.4) {
      const a = at(d);
      const b = at(Math.min(d + 2.2, L));
      push(
        add(a.pos, [0, 0.02, 0]),
        add(b.pos, [0, 0.02, 0]),
        { color: MARKER, width: 1.5, glow: 0.05, kind: 5, order: d },
      );
    }
    // Edge lines — continuous, but they only live near your lights.
    const stepLen = 3.2;
    let pL = null;
    let pR = null;
    for (let d = 0; d <= L; d += stepLen) {
      const { pos, right } = frame(d);
      const eL = add(add(pos, scale(right, -3.45)), [0, 0.02, 0]);
      const eR = add(add(pos, scale(right, 3.45)), [0, 0.02, 0]);
      if (pL) {
        push(pL, eL, { color: MARKER, width: 1.2, glow: 0.02, kind: 5, order: d });
        push(pR, eR, { color: MARKER, width: 1.2, glow: 0.02, kind: 5, order: d });
      }
      pL = eL;
      pR = eR;
    }
  }

  /* ================== 00: the starting grid ================== */
  {
    const d0 = zoneD(0) + 2;
    for (let i = 0; i < 6; i++) {
      const d = d0 + i * 2.6;
      const { pos, right } = frame(d);
      push(
        add(add(pos, scale(right, -3.3)), [0, 0.02, 0]),
        add(add(pos, scale(right, 3.3)), [0, 0.02, 0]),
        {
          color: i === 0 ? GOLD : MARKER,
          width: i === 0 ? 1.8 : 1.1,
          glow: i === 0 ? 0.25 : 0.02,
          kind: 5,
          order: d,
        },
      );
    }
  }

  /* ================== 01: gantries — dark steel, one lit strip ===== */
  {
    const a = zoneD(1);
    const b = zoneD(2);
    for (let i = 0; i < 3; i++) {
      const d = a + ((i + 0.75) / 3.4) * (b - a);
      const { pos, right } = frame(d);
      const h = 6.4;
      const postL = add(pos, scale(right, -5.6));
      const postR = add(pos, scale(right, 5.6));
      const steel = { color: STEEL, width: 1.5, glow: 0, kind: 0, order: d };
      push(postL, add(postL, [0, h, 0]), steel);
      push(postR, add(postR, [0, h, 0]), steel);
      push(add(postL, [0, h, 0]), add(postR, [0, h, 0]), steel);
      // The one lit element: a warm under-strip, like sodium lamps.
      push(add(postL, [0, h - 0.9, 0]), add(postR, [0, h - 0.9, 0]), {
        color: EMBER,
        width: 1.6,
        glow: 0.35,
        kind: 1,
        order: d,
      });
      // Reflective post chips at driver height.
      for (const p of [postL, postR]) {
        push(add(p, [0, 1.0, 0]), add(p, [0, 1.35, 0]), {
          color: MARKER,
          width: 1.8,
          glow: 0.05,
          kind: 5,
          order: d,
        });
      }
    }
  }

  /* ============ 02: the tunnel — real walls, recessed light ======== */
  {
    const a = zoneD(2) + 4;
    const b = zoneD(3) - 4;
    const hoopStep = 5.5;
    const R = 7.2;
    let prevCorners = null;
    for (let d = a; d <= b; d += hoopStep) {
      const { pos, tan, right } = frame(d);
      const up2 = norm(cross3(right, tan));
      const center = add(pos, scale(up2, 3.0));
      const corners = [];
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
        corners.push(
          add(center, add(scale(right, Math.cos(ang) * R), scale(up2, Math.sin(ang) * R))),
        );
      }
      if (prevCorners) {
        // Wall faces between hoop rings — concrete, brighter up top
        // where the fixtures live. (Faces near the floor stay dark.)
        for (let i = 0; i < 6; i++) {
          const j = (i + 1) % 6;
          const y1 = (corners[i][1] - pos[1]) / (R + 3);
          const y2 = (corners[j][1] - pos[1]) / (R + 3);
          const l1 = 0.25 + Math.max(y1, 0) * 0.75;
          const l2 = 0.25 + Math.max(y2, 0) * 0.75;
          wallSurf.quad(prevCorners[i], prevCorners[j], corners[j], corners[i], CONCRETE, [
            l1, l2, l2, l1,
          ]);
        }
        prevCorners = corners;
      } else {
        prevCorners = corners;
      }
      // Recessed fixture: only the top arc glows, softly, pulsing.
      const fixture = { color: FIXTURE, width: 1.6, glow: 0.25, kind: 1, order: d };
      push(corners[0], corners[1], fixture); // 30°→90°
      push(corners[1], corners[2], fixture); // 90°→150°
    }
  }

  /* ============ 03: the corner — posts and chevrons ============ */
  {
    const a = zoneD(3) + 3;
    const b = zoneD(4) - 3;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const d = a + (i / (n - 1)) * (b - a);
      const { pos, right } = frame(d);
      // Inside: low reflective posts (they flare in your lights).
      const post = add(pos, scale(right, 4.3));
      push(post, add(post, [0, 0.9, 0]), {
        color: STEEL,
        width: 1.3,
        glow: 0,
        kind: 0,
        order: d,
      });
      push(add(post, [0, 0.9, 0]), add(post, [0, 1.15, 0]), {
        color: GOLD,
        width: 2.0,
        glow: 0.1,
        kind: 5,
        order: d,
      });
      // Outside: chevron boards pointing through the turn.
      const cpost = add(pos, scale(right, -5.2));
      const chev = { color: EMBER_HOT, width: 1.8, glow: 0.1, kind: 5, order: d };
      push(add(cpost, [0, 1.1, 0]), add(cpost, add([0, 1.7, 0], scale(right, -0.8))), chev);
      push(add(cpost, [0, 1.1, 0]), add(cpost, add([0, 0.5, 0], scale(right, -0.8))), chev);
    }
  }

  /* ============ 04: the climb — distance ticks ============ */
  {
    const a = zoneD(4);
    const b = zoneD(5);
    for (let i = 0; i < 5; i++) {
      const d = a + ((i + 0.5) / 5) * (b - a);
      const { pos, right } = frame(d);
      const post = add(pos, scale(right, -4.4));
      push(post, add(post, [0, 1.1, 0]), {
        color: STEEL,
        width: 1.3,
        glow: 0,
        kind: 0,
        order: d,
      });
      push(add(post, [0, 1.1, 0]), add(post, [0, 1.35, 0]), {
        color: MARKER,
        width: 1.7,
        glow: 0.05,
        kind: 5,
        order: d,
      });
    }
  }

  /* ============ 05: the summit gate + overlook rail ============ */
  {
    const d = zoneD(5) + (L - zoneD(5)) * 0.55;
    const { pos, right } = frame(d);
    const center = add(pos, [0, 3.4, 0]);
    const R = 8.0;
    let prev = null;
    for (let i = 0; i <= 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const p = add(center, add(scale(right, Math.cos(ang) * R), [0, Math.sin(ang) * R, 0]));
      if (prev) push(prev, p, { color: GOLD, width: 1.8, glow: 0.3, kind: 1, order: d });
      prev = p;
    }
    const end = frame(L - 2);
    const railL = add(add(end.pos, scale(end.tan, 8)), scale(end.right, -4.2));
    const railR = add(add(end.pos, scale(end.tan, 8)), scale(end.right, 4.2));
    push(add(railL, [0, 1.0, 0]), add(railR, [0, 1.0, 0]), {
      color: MARKER,
      width: 1.3,
      glow: 0.04,
      kind: 5,
      order: L,
    });
    push(railL, add(railL, [0, 1.0, 0]), { color: STEEL, width: 1.2, glow: 0, kind: 0, order: L });
    push(railR, add(railR, [0, 1.0, 0]), { color: STEEL, width: 1.2, glow: 0, kind: 0, order: L });
  }

  /* ============ The ridge — barely-there mountains ============ */
  {
    for (const side of [-1, 1]) {
      const lateral = side * (95 + rand() * 40);
      let prev = null;
      for (let d = -30; d <= L + 60; d += 13) {
        const { pos, right } = frame(Math.max(0, Math.min(L, d)));
        const y = 7 + Math.sin(d * 0.045 + side * 2.1) * 6 + rand() * 9;
        const p = add(add(pos, scale(right, lateral + Math.sin(d * 0.02) * 18)), [0, y, 0]);
        if (prev) {
          push(prev, p, { color: RIDGE, width: 2.0, glow: 0, kind: 0, order: d });
        }
        prev = p;
      }
    }
  }

  /* ============ Speed streaks (kind 2, camera space) ============
     The throttle made visible — they exist in both times of day, but
     they're a different phenomenon in each: at night, streaking lights
     past the lens; by day, the air itself smearing, so they're drawn
     dark against the bright sky rather than glowing over it. */
  {
    const streakA = palette.world.streak;
    const streakB = palette.world.streakAlt;
    const streakGlow = palette.world.streakGlow;
    for (let i = 0; i < 44; i++) {
      const ang = rand() * Math.PI * 2;
      const rad = 3.2 + rand() * 6.5;
      const x = Math.cos(ang) * rad;
      const y = Math.sin(ang) * rad * 0.7 + 1.2;
      const z = -rand() * 55;
      const lenZ = 2.5 + rand() * 5.0;
      const color = rand() > 0.5 ? streakA : streakB;
      push([x, y, z], [0, 0, -lenZ], { color, width: 1.4, glow: streakGlow, kind: 2, order: 0 });
    }
  }

  /* ============ The city haze — air above the lights ============ */
  {
    const end = at(L - 1);
    const ahead = add(end.pos, scale(end.tan, 150));
    const c = add(ahead, [0, -2, 0]);
    const W = 150;
    const H = 26;
    haze.tri(c, 0.05, add(c, [-W, H, 0]), 0.0, add(c, [W, H, 0]), 0.0, HAZE);
    haze.tri(c, 0.05, add(c, [-W, -6, 0]), 0.0, add(c, [-W, H, 0]), 0.0, HAZE);
    haze.tri(c, 0.05, add(c, [W, H, 0]), 0.0, add(c, [W, -6, 0]), 0.0, HAZE);
  }
}

/**
 * Point clouds: stars (kind 0), city lights (kind 1), embers (kind 2).
 */
export function buildPoints(pushPoint, path, fractions, palette = NIGHT) {
  const rand = seededRand(4176);
  const L = path.length;

  // Stars — fewer, smaller, honest. Night skies are quiet. (A daytime
  // sky doesn't have these — buildPoints just skips the loop.)
  if (palette.points.stars) {
    const mid = path.at(L * 0.5).pos;
    for (let i = 0; i < 420; i++) {
      const ang = rand() * Math.PI * 2;
      const r = 240 + rand() * 240;
      const y = 40 + rand() * 200;
      const warm = rand();
      const c =
        warm > 0.85
          ? [0.9, 0.68, 0.42]
          : [0.5 + warm * 0.18, 0.47 + warm * 0.16, 0.44 + warm * 0.12];
      pushPoint(
        [mid[0] + Math.cos(ang) * r, y, mid[2] + Math.sin(ang) * r],
        c,
        1.0 + rand() * 1.6,
        rand(),
        0,
      );
    }
  }

  // The city below the summit — the glow you drove toward all night.
  if (palette.points.city) {
    const end = path.at(L - 1);
    const ahead = add(end.pos, scale(end.tan, 150));
    for (let i = 0; i < 520; i++) {
      const spreadX = (rand() - 0.5) * 260;
      const spreadZ = (rand() - 0.5) * 170;
      const c = rand() > 0.72 ? [1.0, 0.56, 0.3] : [1.0, 0.7, 0.37];
      pushPoint(
        [ahead[0] + spreadX, -16 + rand() * 7, ahead[2] + spreadZ],
        c,
        1.5 + rand() * 2.4,
        rand(),
        1,
      );
    }
  }

  // Embers — sparse, rising, brighter with heat. The one deliberate
  // impossibility kept from v1: this night has fireflies of ash.
  if (palette.points.embers) {
    for (let i = 0; i < 300; i++) {
      const d = rand() * L;
      const { pos, tan } = path.at(d);
      const right = norm(cross3(tan, UP));
      const p = add(add(pos, scale(right, (rand() - 0.5) * 44)), [0, rand() * 10, 0]);
      pushPoint(p, [1.0, 0.42 + rand() * 0.2, 0.17], 1.6 + rand() * 2.0, rand(), 2);
    }
  }
}
