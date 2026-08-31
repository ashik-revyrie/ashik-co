/**
 * Minimal 3D math: vec3 helpers, column-major mat4, and a
 * Catmull-Rom spline with arc-length parameterization (so camera
 * speed along the drive is constant per unit of scroll).
 * No dependencies; only what the piece actually uses.
 */

/* ---- vec3 (plain arrays) ---- */
export const v3 = (x = 0, y = 0, z = 0) => [x, y, z];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const mix3 = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/* ---- mat4 (column-major Float32Array, WebGL convention) ---- */
export function perspective(fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2);
  const nf = 1 / (near - far);
  // prettier-ignore
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

export function lookAt(eye, target, up) {
  const zAxis = norm(sub(eye, target)); // camera looks down -z
  const xAxis = norm(cross(up, zAxis));
  const yAxis = cross(zAxis, xAxis);
  // prettier-ignore
  return new Float32Array([
    xAxis[0], yAxis[0], zAxis[0], 0,
    xAxis[1], yAxis[1], zAxis[1], 0,
    xAxis[2], yAxis[2], zAxis[2], 0,
    -dot(xAxis, eye), -dot(yAxis, eye), -dot(zAxis, eye), 1,
  ]);
}

export function multiply(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[r] * b[c * 4] +
        a[4 + r] * b[c * 4 + 1] +
        a[8 + r] * b[c * 4 + 2] +
        a[12 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

/** Model matrix from an orthonormal basis + position (car placement). */
export function basisMatrix(right, up, forward, pos) {
  // Columns are the basis vectors: local x=right, y=up, z=-forward
  // (so the model's +x nose points along the travel direction when
  // the geometry is authored nose-forward on +x... we author the car
  // nose on +x and map +x → forward here).
  // prettier-ignore
  return new Float32Array([
    forward[0], forward[1], forward[2], 0, // local +x → world forward
    up[0], up[1], up[2], 0,                // local +y → world up
    right[0], right[1], right[2], 0,       // local +z → world right
    pos[0], pos[1], pos[2], 1,
  ]);
}

/* ---- Catmull-Rom path with arc-length lookup ---- */

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  const out = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    out[i] =
      0.5 *
      (2 * p1[i] +
        (-p0[i] + p2[i]) * t +
        (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 +
        (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3);
  }
  return out;
}

/**
 * Build a path through `points`, densely sampled and re-indexed by
 * distance. Returns { length, at(d) } where at(d) gives position,
 * unit tangent, and signed curvature (for banking) at distance d.
 */
export function buildSpline(points, samplesPerSeg = 24) {
  const pts = [points[0], ...points, points[points.length - 1]];
  const samples = [];
  for (let seg = 0; seg < pts.length - 3; seg++) {
    for (let i = 0; i < samplesPerSeg; i++) {
      samples.push(catmull(pts[seg], pts[seg + 1], pts[seg + 2], pts[seg + 3], i / samplesPerSeg));
    }
  }
  samples.push(pts[pts.length - 2].slice());

  // Cumulative arc length
  const dist = [0];
  for (let i = 1; i < samples.length; i++) {
    dist.push(dist[i - 1] + len(sub(samples[i], samples[i - 1])));
  }
  const total = dist[dist.length - 1];

  function indexAt(d) {
    const target = Math.max(0, Math.min(total, d));
    // Binary search the cumulative table
    let lo = 0;
    let hi = dist.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (dist[mid] <= target) lo = mid;
      else hi = mid;
    }
    const span = dist[hi] - dist[lo] || 1;
    return lo + (target - dist[lo]) / span;
  }

  function posAtIndex(fi) {
    const i = Math.floor(fi);
    const f = fi - i;
    const a = samples[Math.min(i, samples.length - 1)];
    const b = samples[Math.min(i + 1, samples.length - 1)];
    return mix3(a, b, f);
  }

  function at(d) {
    const fi = indexAt(d);
    const pos = posAtIndex(fi);
    const ahead = posAtIndex(indexAt(d + 1.5));
    const behind = posAtIndex(indexAt(d - 1.5));
    const tan = norm(sub(ahead, behind));
    // Signed curvature in the ground plane: how hard the road turns,
    // and which way — drives the car's banking and the camera lean.
    const t1 = norm(sub(pos, behind));
    const t2 = norm(sub(ahead, pos));
    const curv = (t1[0] * t2[2] - t1[2] * t2[0]) * 0.5;
    return { pos, tan, curv };
  }

  return { length: total, at };
}
