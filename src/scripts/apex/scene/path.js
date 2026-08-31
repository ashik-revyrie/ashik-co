/**
 * The drive — one road, six chapters.
 *
 * The path is generated FROM the measured story boundaries, so the
 * road's shape and the copy are always in sync no matter the viewport:
 *
 *   00 ignition   the grid — straight, parked
 *   01 who        the straight — flat out
 *   02 believe    the tunnel — a long left-hand sweep under the hexes
 *   03 now        THE CORNER — hard right, cones on the inside
 *   04 fuel       the climb — the road gains ~30 units of sky
 *   05 summit     the plateau — it flattens, and stops
 *
 * `fractions` are each zone's start position in scroll space (0..1),
 * plus a trailing 1. Control points are emitted zone by zone by
 * walking a heading vector; Catmull-Rom + arc-length smooths it into
 * one continuous road.
 */

import { buildSpline } from '../engine/mat.js';

export const PATH_LEN = 460; // world units, whole drive

export function buildDrivePath(fractions) {
  const points = [];
  let x = 0;
  let z = 0;
  let y = 0;
  let heading = 0; // radians in the ground plane; 0 = -z (into the night)

  const emit = () => points.push([x, y, z]);

  const step = (dist) => {
    x += Math.sin(heading) * dist;
    z += -Math.cos(heading) * dist;
  };

  // Per-zone shaping: [turn (rad), climb (units), wobble (rad)]
  // Zone 05 is a true plateau (climb 0): the drive ends with the car
  // parked on level ground. It used to carry a residual climb of 4,
  // which left the road still rising through the final beat — the
  // summit camera sits ~8 units ahead of the car, so it ended up
  // uphill looking back down and the crest between them shaved off the
  // car's lower body (measured sight-line clearance: 0.13 units, i.e.
  // grazing, and actually occluding once the camera pan and pointer
  // parallax move the eye).
  const SHAPE = [
    { turn: 0, climb: 0, wobble: 0 },      // 00 grid
    { turn: 0, climb: 0, wobble: 0.05 },   // 01 straight (a breath of life)
    { turn: -0.55, climb: 0, wobble: 0 },  // 02 tunnel — gentle left sweep
    { turn: 1.85, climb: 0, wobble: 0 },   // 03 THE CORNER — hard right
    { turn: 0.35, climb: 30, wobble: 0.12 }, // 04 climb
    { turn: 0, climb: 0, wobble: 0 },      // 05 plateau — dead level
  ];

  /* Grade profile across a climbing zone: a half-sine, so the road
     eases into the grade and back out of it, reaching zero slope at
     both ends. The previous profile (0.4 + 0.6·sin) never fell below
     40% of grade, so the climb was still rising as it handed off to the
     plateau and crested right where the car parks. Normalized per zone
     (see `gradeTotal`) so the zone still gains exactly `climb` units. */
  const grade = (t) => Math.sin(t * Math.PI);

  emit();
  for (let zone = 0; zone < 6; zone++) {
    const zoneLen = (fractions[zone + 1] - fractions[zone]) * PATH_LEN;
    const shape = SHAPE[zone];
    const steps = Math.max(2, Math.round(zoneLen / 14));
    // Sum of the grade weights, so the normalized profile below still
    // delivers exactly `climb` units of rise over the zone.
    let gradeTotal = 0;
    for (let i = 1; i <= steps; i++) gradeTotal += grade(i / steps);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      // Ease the turn through the zone so entry/exit are smooth.
      const eased = t * t * (3 - 2 * t);
      const prevEased = ((i - 1) / steps) ** 2 * (3 - 2 * (i - 1) / steps);
      heading += shape.turn * (eased - prevEased);
      heading += Math.sin(t * Math.PI * 2) * shape.wobble * (1 / steps) * 6;
      step(zoneLen / steps);
      if (gradeTotal > 0) y += shape.climb * (grade(t) / gradeTotal);
      emit();
    }
  }

  const spline = buildSpline(points, 18);

  return {
    spline,
    /** Scroll progress (0..1) → distance along the road. */
    dist: (progress) => progress * spline.length,
    length: spline.length,
  };
}
