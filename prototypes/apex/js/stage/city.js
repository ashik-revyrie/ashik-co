/**
 * The city, v2 — the realism pass.
 *
 * Night realism is specific cues, not more polygons:
 *   · buildings with TIERED tops, rooftop clutter, red air beacons
 *   · window light in floor BANDS (offices lit in runs, dark floors)
 *     across four texture variants + per-instance facade tint
 *   · street level: sidewalks + curbs, PARKED CARS along them,
 *     glowing ground-floor shopfronts
 *   · a pool of lamp light on the asphalt under every streetlight
 *   · crosswalks at implied cross-streets, oil stains in the lanes
 *   · a light-pollution sky dome — city night is never black — and
 *     a few honest stars above it
 *
 * Everything repeated is instanced; nothing here updates per frame.
 * Deterministic via mulberry32 — the same city every load.
 */

import * as THREE from 'three';
import { seededRand } from '../utils.js';

const UP = new THREE.Vector3(0, 1, 0);

/* ================= procedural textures ================= */

function windowTexture(rand, profile) {
  // profile: 'office' | 'residential' | 'mixed' | 'dark'
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#080706';
  g.fillRect(0, 0, 128, 256);

  const cols = 12;
  const rows = 26;
  const cw = 128 / cols;
  const rh = 256 / rows;

  const floorChance = () => {
    switch (profile) {
      case 'office': return rand() < 0.28 ? 0.75 : 0.08;      // lit floors in runs
      case 'residential': return 0.06 + rand() * 0.2;
      case 'dark': return rand() < 0.1 ? 0.3 : 0.03;
      default: return rand() < 0.2 ? 0.55 : 0.1;
    }
  };

  for (let y = 0; y < rows; y++) {
    const chance = floorChance();
    // faint slab line between floors
    g.fillStyle = 'rgba(0,0,0,0.5)';
    g.fillRect(0, y * rh, 128, 1);
    for (let x = 0; x < cols; x++) {
      if (rand() > chance) continue;
      const warm = rand() < 0.82;
      const a = 0.3 + rand() * 0.7;
      g.fillStyle = warm
        ? `rgba(255,${165 + Math.floor(rand() * 55)},${80 + Math.floor(rand() * 40)},${a})`
        : `rgba(190,205,225,${a * 0.65})`;
      g.fillRect(x * cw + 1.5, y * rh + 2, cw - 3, rh - 4);
    }
  }
  // vertical mullions
  g.fillStyle = 'rgba(0,0,0,0.35)';
  for (let x = 0; x <= cols; x++) g.fillRect(x * cw, 0, 1, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roadTexture() {
  // One tile = 8m: worn edge lines + a 3m center dash + tire tracks.
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#0a0908';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const v = 10 + Math.random() * 22;
    g.fillStyle = `rgb(${v},${v * 0.96},${v * 0.9})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 1.4, 1.4);
  }
  // darker tire-track bands in each lane
  const band = (x) => {
    const grad = g.createLinearGradient(x - 14, 0, x + 14, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.5, 'rgba(0,0,0,0.32)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(x - 14, 0, 28, 256);
  };
  band(52);
  band(100);
  band(156);
  band(204);
  // worn paint: lower alpha, ragged edges
  g.fillStyle = 'rgba(205,196,180,0.5)';
  g.fillRect(10, 0, 4, 256);
  g.fillRect(242, 0, 4, 256);
  g.fillStyle = 'rgba(205,196,180,0.42)';
  g.fillRect(126, 0, 4, 96);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function skylineTexture(rand) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0, 'rgba(255,120,45,0.5)');
  grad.addColorStop(0.4, 'rgba(150,55,22,0.18)');
  grad.addColorStop(1, 'rgba(30,12,6,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 256);
  let x = 0;
  while (x < 1024) {
    const w = 18 + rand() * 46;
    const h = 40 + rand() * 150;
    g.fillStyle = 'rgba(6,5,4,0.92)';
    g.fillRect(x, 256 - h, w, h);
    g.fillStyle = `rgba(255,${160 + Math.floor(rand() * 60)},80,0.8)`;
    for (let i = 0; i < (w * h) / 260; i++) {
      g.fillRect(x + 2 + rand() * (w - 5), 256 - h + 3 + rand() * (h - 8), 1.6, 2.4);
    }
    x += w + 2 + rand() * 8;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function glowSpriteTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,214,150,1)');
  grad.addColorStop(0.3, 'rgba(255,170,80,0.5)');
  grad.addColorStop(1, 'rgba(255,140,50,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function shopfrontTexture(rand) {
  // Lit glazing bays under a dark fascia — not a flat glowing slab.
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#0b0908';
  g.fillRect(0, 0, 256, 64);
  let x = 4;
  while (x < 248) {
    const w = 24 + rand() * 34;
    const lit = rand() < 0.72;
    if (lit) {
      const warm = 150 + Math.floor(rand() * 70);
      const a = 0.35 + rand() * 0.5;
      g.fillStyle = `rgba(255,${warm},${70 + Math.floor(rand() * 50)},${a})`;
      g.fillRect(x, 12, w, 46);
      // interior shelf shadows
      g.fillStyle = 'rgba(0,0,0,0.35)';
      for (let i = 0; i < 3; i++) {
        g.fillRect(x + 2 + rand() * (w - 8), 16 + rand() * 36, 3 + rand() * 6, 8 + rand() * 20);
      }
    }
    // mullions + fascia
    g.fillStyle = 'rgba(0,0,0,0.85)';
    g.fillRect(x + w, 0, 4, 64);
    x += w + 4;
  }
  g.fillStyle = '#080706';
  g.fillRect(0, 0, 256, 12);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function poolTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,190,110,0.5)');
  grad.addColorStop(0.5, 'rgba(255,160,80,0.18)');
  grad.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function skyTexture() {
  // Light pollution: warm at the horizon, dying upward. Never black.
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 512, 0, 0);
  grad.addColorStop(0.0, '#241209');
  grad.addColorStop(0.1, '#170d08');
  grad.addColorStop(0.3, '#0e0a08');
  grad.addColorStop(1.0, '#0a0808');
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ================= the build ================= */

export function buildCity(spline, fractions) {
  // One independent stream per subsystem: editing any feature can
  // never reshuffle another. (Learned twice; enforced permanently.)
  const starRand = seededRand(10);
  const bRand = seededRand(11); // buildings + everything on them
  const lRand = seededRand(12); // streetlights
  const sRand = seededRand(13); // stains
  const dRand = seededRand(14); // detail layer: tanks/neon/billboards
  const gRand = seededRand(15); // cross-street glows
  const rand = seededRand(20260717); // textures & skyline only
  const group = new THREE.Group();
  const L = spline.length;
  const zoneD = (i) => fractions[i] * L;

  // The road as a global polyline: nothing may stand on ANY part of
  // it — a building 8m from its own segment can still sit on the far
  // leg of the hard corner as the road wraps around the block.
  const roadPts = [];
  for (let d = 0; d <= L; d += 4) {
    const { pos } = spline.at(d);
    roadPts.push(pos[0], pos[2]);
  }
  const clearOfRoad = (x, z, needed) => {
    const n2 = needed * needed;
    for (let i = 0; i < roadPts.length; i += 2) {
      const dx = roadPts[i] - x;
      const dz = roadPts[i + 1] - z;
      if (dx * dx + dz * dz < n2) return false;
    }
    return true;
  };

  const frame = (d) => {
    const { pos, tan } = spline.at(d);
    const p = new THREE.Vector3(...pos);
    const t = new THREE.Vector3(...tan);
    const r = new THREE.Vector3().crossVectors(t, UP).normalize();
    return { p, t, r };
  };
  const yawAt = (t) => Math.atan2(t.x, -t.z);

  const inUnderpass = (d) => d > zoneD(2) + 6 && d < zoneD(3) - 6;
  const inClimb = (d) => d > zoneD(4) - 2 && d < zoneD(5) + 4;
  const inSummit = (d) => d >= zoneD(5);
  const streetLevel = (d) => !inClimb(d) && !inSummit(d);

  const unit = new THREE.BoxGeometry(1, 1, 1);
  const mkInstanced = (geo, mat, mats4, colors = null) => {
    if (!mats4.length) return null;
    const inst = new THREE.InstancedMesh(geo, mat, mats4.length);
    mats4.forEach((m, j) => {
      inst.setMatrixAt(j, m);
      if (colors) inst.setColorAt(j, colors[j]);
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    group.add(inst);
    return inst;
  };

  /* ---- sky dome + stars: city night is never black ---- */
  {
    const mid = frame(L * 0.5).p;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(520, 24, 12),
      new THREE.MeshBasicMaterial({
        map: skyTexture(),
        side: THREE.BackSide,
        fog: false,
        toneMapped: false,
        depthWrite: false,
      }),
    );
    dome.position.set(mid.x, -30, mid.z);
    group.add(dome);

    const starPos = [];
    for (let i = 0; i < 260; i++) {
      const az = starRand() * Math.PI * 2;
      const el = 0.18 + starRand() * 1.2;
      const R = 470;
      starPos.push(
        mid.x + Math.cos(az) * Math.cos(el) * R,
        Math.sin(el) * R - 30,
        mid.z + Math.sin(az) * Math.cos(el) * R,
      );
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    group.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({
          color: 0x8a8078,
          size: 1.5,
          sizeAttenuation: false,
          transparent: true,
          opacity: 0.55,
          fog: false,
          depthWrite: false,
        }),
      ),
    );
  }

  /* ---- ground ---- */
  {
    const mid = frame(L * 0.5).p;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1100, 1100),
      new THREE.MeshStandardMaterial({ color: 0x060505, roughness: 0.95 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(mid.x, -0.05, mid.z);
    group.add(ground);
  }

  /* ---- ribbons: road, sidewalks, curbs ---- */
  const buildRibbon = (innerOff, outerOff, lift, material, keep, uvScale = null) => {
    const step = 2.2;
    const positions = [];
    const uvs = [];
    const indices = [];
    let row = -1;
    let prevKept = false;
    for (let d = 0; d <= L + step; d += step) {
      const dd = Math.min(d, L);
      if (!keep(dd)) {
        prevKept = false;
        continue;
      }
      const { p, r } = frame(dd);
      const a = p.clone().addScaledVector(r, innerOff);
      const b = p.clone().addScaledVector(r, outerOff);
      positions.push(a.x, a.y + lift, a.z, b.x, b.y + lift, b.z);
      if (uvScale) uvs.push(0, dd / uvScale, 1, dd / uvScale);
      row++;
      if (prevKept && row > 0) {
        const base = (row - 1) * 2;
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
      prevKept = true;
    }
    if (!indices.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    if (uvScale) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    group.add(new THREE.Mesh(geo, material));
  };

  buildRibbon(
    -3.9,
    3.9,
    0.02,
    new THREE.MeshStandardMaterial({ map: roadTexture(), roughness: 0.62, metalness: 0.05 }),
    () => true,
    8,
  );

  // A step brighter than v1 — a sidewalk you can't see isn't detail.
  const walkMat = new THREE.MeshStandardMaterial({ color: 0x181613, roughness: 0.92 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x272219, roughness: 0.75 });
  for (const side of [-1, 1]) {
    buildRibbon(side * 4.05, side * 6.8, 0.14, walkMat, streetLevel);
    buildRibbon(side * 3.9, side * 4.05, 0.16, curbMat, streetLevel);
  }

  /* ---- buildings: three rows, tiers, clutter, beacons ---- */
  {
    const profiles = ['office', 'residential', 'mixed', 'dark'];
    const facadeMats = profiles.map((p) => {
      const tex = windowTexture(rand, p);
      return new THREE.MeshStandardMaterial({
        color: 0x17130f,
        roughness: 0.85,
        map: tex,
        emissive: 0xffffff,
        emissiveMap: tex,
        emissiveIntensity: 0.8,
      });
    });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x0d0b0a, roughness: 0.92 });
    // Own seed: texture edits must never reshuffle the city itself.
    const shopTex = shopfrontTexture(seededRand(777));
    const shopMat = new THREE.MeshStandardMaterial({
      color: 0x0a0908,
      roughness: 0.4,
      map: shopTex,
      emissive: 0xffffff,
      emissiveMap: shopTex,
      emissiveIntensity: 0.75,
    });

    const placements = profiles.map(() => ({ mats: [], colors: [] }));
    const clutter = [];
    const shops = [];
    const antennas = [];
    const beaconPos = [];

    const districtH = (d) => {
      const t = d / L;
      const downtown = Math.exp(-Math.pow((t - fractions[3] - 0.06) * 4.2, 2));
      return 10 + bRand() * 12 + downtown * (26 + bRand() * 36);
    };

    // Anchors the detail layer hangs off — only ACCEPTED buildings.
    const roofAnchors = [];
    const neonAnchors = [];
    const boardAnchors = [];

    const addBox = (list, pos, yaw, sx, sy, sz, tint = null) => {
      list.mats.push(
        new THREE.Matrix4().compose(
          pos,
          new THREE.Quaternion().setFromAxisAngle(UP, yaw),
          new THREE.Vector3(sx, sy, sz),
        ),
      );
      list.colors.push(tint ?? new THREE.Color(1, 1, 1));
    };

    for (let d = 4; d < L - 8; d += 12) {
      if (inSummit(d)) continue;
      const under = inUnderpass(d);
      for (const side of [-1, 1]) {
        // Row 0: street podiums with shopfronts (skip in underpass).
        // No yaw jitter here: the shopfront glass must sit flush on
        // the facade, so podium faces stay parallel to the street.
        if (!under && streetLevel(d) && bRand() > 0.3) {
          const { p, t, r } = frame(d + bRand() * 4);
          const yaw = yawAt(t);
          const w = 8 + bRand() * 8;
          const depth = 7 + bRand() * 6;
          const h = 4 + bRand() * 6;
          const lateral = side * (7.4 + depth / 2);
          const pos = p.clone().addScaledVector(r, lateral);
          pos.y = h / 2 - 0.05;
          // GLOBAL road clearance — the far leg of the corner counts.
          // (An `if`, not a `continue`: failing a podium must never
          // swallow this side's tower rows below.)
          const halfDiag = Math.hypot(w, depth) * 0.5;
          if (clearOfRoad(pos.x, pos.z, 4.3 + halfDiag)) {
            const variant = Math.floor(bRand() * 4);
            const tint = new THREE.Color().setScalar(0.8 + bRand() * 0.35);
            addBox(placements[variant], pos, yaw, w, h, depth, tint);
            // Shopfront: recessed a hair INTO the face — attached,
            // never floating in front of it.
            if (bRand() < 0.62) {
              const front = pos
                .clone()
                .addScaledVector(r, -side * (depth / 2 - 0.02));
              front.y = 1.15;
              shops.push(
                new THREE.Matrix4().compose(
                  front,
                  new THREE.Quaternion().setFromAxisAngle(UP, yaw),
                  new THREE.Vector3(w * (0.55 + bRand() * 0.3), 1.1, 0.16),
                ),
              );
            }
            neonAnchors.push({ pos: pos.clone(), yaw, w, depth, h, side, r: r.clone() });
          }
        }
        // Rows 1–2: the towers.
        for (let row = 0; row < 2; row++) {
          if (bRand() < 0.24) continue;
          const { p, t, r } = frame(d + bRand() * 5);
          const yaw = yawAt(t) + (bRand() - 0.5) * 0.15;
          const lateral = side * (17 + row * 17 + bRand() * 10);
          const hBase = (under ? 9 + bRand() * 8 : districtH(d)) * (row === 1 ? 1.3 : 1);
          const w = 9 + bRand() * 11;
          const depth = 9 + bRand() * 11;
          const variant = Math.floor(bRand() * 4);
          const tint = new THREE.Color().setScalar(0.75 + bRand() * 0.4);
          const base = p.clone().addScaledVector(r, lateral);
          // GLOBAL road clearance — skipped towers leave corner plazas.
          const halfDiag = Math.hypot(w, depth) * 0.5;
          if (!clearOfRoad(base.x, base.z, 5.2 + halfDiag)) continue;

          const tiered = hBase > 24 && bRand() < 0.6;
          const h1 = tiered ? hBase * 0.62 : hBase;
          const pos1 = base.clone();
          pos1.y = h1 / 2 - 0.05;
          addBox(placements[variant], pos1, yaw, w, h1, depth, tint);
          let topY = h1;
          let topW = w;
          let topD = depth;
          if (tiered) {
            const h2 = hBase * 0.38;
            topW = w * (0.6 + bRand() * 0.2);
            topD = depth * (0.6 + bRand() * 0.2);
            const pos2 = base.clone();
            pos2.y = h1 + h2 / 2 - 0.05;
            addBox(placements[variant], pos2, yaw, topW, h2, topD, tint);
            topY = h1 + h2;
          }
          // Rooftop clutter: boxes nobody notices until they're missing.
          const n = 1 + Math.floor(bRand() * 3);
          for (let i = 0; i < n; i++) {
            const cw = 1.2 + bRand() * 2.4;
            const ch = 0.8 + bRand() * 1.6;
            const cpos = base.clone();
            cpos.x += (bRand() - 0.5) * (topW * 0.5);
            cpos.z += (bRand() - 0.5) * (topD * 0.5);
            cpos.y = topY + ch / 2 - 0.05;
            clutter.push(
              new THREE.Matrix4().compose(
                cpos,
                new THREE.Quaternion().setFromAxisAngle(UP, yaw + bRand()),
                new THREE.Vector3(cw, ch, cw * (0.6 + bRand() * 0.8)),
              ),
            );
          }
          // Antenna + red air beacon on the tall ones.
          if (topY > 30 && bRand() < 0.3) {
            const ah = 3 + bRand() * 5;
            const apos = base.clone();
            apos.y = topY + ah / 2;
            antennas.push(
              new THREE.Matrix4().compose(
                apos,
                new THREE.Quaternion(),
                new THREE.Vector3(0.09, ah, 0.09),
              ),
            );
            beaconPos.push(apos.x, topY + ah + 0.2, apos.z);
          } else if (topY > 42) {
            beaconPos.push(base.x, topY + 0.4, base.z);
          }
          roofAnchors.push({ base: base.clone(), topY, topW, topD, yaw });
          if (row === 0 && topY > 16) {
            boardAnchors.push({ base: base.clone(), yaw, w, depth, side, topY, r: r.clone() });
          }
        }
      }
    }

    placements.forEach((pl, i) => {
      const inst = mkInstanced(unit, facadeMats[i], pl.mats, pl.colors);
      if (inst) inst.frustumCulled = false; // one bbox for all — cheaper to just draw
    });
    mkInstanced(unit, roofMat, clutter);
    mkInstanced(unit, roofMat, antennas);
    mkInstanced(unit, shopMat, shops);

    if (beaconPos.length) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(beaconPos, 3));
      group.add(
        new THREE.Points(
          geo,
          new THREE.PointsMaterial({
            color: 0xff2216,
            size: 2.4,
            sizeAttenuation: false,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      );
    }

    /* ---- the detail layer: hangs ONLY off accepted buildings, so
       it can never invent geometry near the road on its own ---- */

    // Water tanks — the classic rooftop silhouette.
    {
      const tankMat = new THREE.MeshStandardMaterial({ color: 0x120f0d, roughness: 0.85 });
      const cyls = [];
      const cones = [];
      for (const a of roofAnchors) {
        if (a.topY < 14 || dRand() > 0.28) continue;
        const tr = 0.9 + dRand() * 0.5;
        const th = 1.5 + dRand() * 0.9;
        const tx = a.base.x + (dRand() - 0.5) * a.topW * 0.4;
        const tz = a.base.z + (dRand() - 0.5) * a.topD * 0.4;
        cyls.push(
          new THREE.Matrix4().compose(
            new THREE.Vector3(tx, a.topY + th / 2 + 0.4, tz),
            new THREE.Quaternion(),
            new THREE.Vector3(tr, th, tr),
          ),
        );
        cones.push(
          new THREE.Matrix4().compose(
            new THREE.Vector3(tx, a.topY + th + 0.4 + 0.3, tz),
            new THREE.Quaternion(),
            new THREE.Vector3(tr * 1.05, 0.6, tr * 1.05),
          ),
        );
      }
      mkInstanced(new THREE.CylinderGeometry(1, 1, 1, 10), tankMat, cyls);
      mkInstanced(new THREE.ConeGeometry(1, 1, 10), tankMat, cones);
    }

    // Parapet crown lights — a thin lit edge on a few roofs.
    {
      const crownMat = new THREE.MeshBasicMaterial({ color: 0x6b5138, toneMapped: false });
      const crowns = [];
      for (const a of roofAnchors) {
        if (a.topY < 20 || dRand() > 0.2) continue;
        crowns.push(
          new THREE.Matrix4().compose(
            new THREE.Vector3(a.base.x, a.topY + 0.06, a.base.z),
            new THREE.Quaternion().setFromAxisAngle(UP, a.yaw),
            new THREE.Vector3(a.topW, 0.1, a.topD),
          ),
        );
      }
      // A whisper-thin lit slab reads as edge lighting from below.
      mkInstanced(unit, crownMat, crowns);
    }

    // Neon sign boxes — wall-mounted verticals on podium facades.
    {
      const neonMats = [
        new THREE.MeshBasicMaterial({ color: 0xff5a24, toneMapped: false }),
        new THREE.MeshBasicMaterial({ color: 0xffb25e, toneMapped: false }),
        new THREE.MeshBasicMaterial({ color: 0x8fa8bd, toneMapped: false }),
      ];
      const buckets = [[], [], []];
      for (const a of neonAnchors) {
        if (dRand() > 0.34) continue;
        const nh = Math.min(2.2 + dRand() * 1.8, a.h - 1.2);
        const front = a.pos
          .clone()
          .addScaledVector(a.r, -a.side * (a.depth / 2 - 0.02));
        front.addScaledVector(
          new THREE.Vector3(Math.cos(a.yaw), 0, -Math.sin(a.yaw)),
          (dRand() - 0.5) * a.w * 0.6,
        );
        front.y = 1.9 + nh / 2;
        const bucket = dRand() < 0.75 ? (dRand() < 0.6 ? 0 : 1) : 2;
        buckets[bucket].push(
          new THREE.Matrix4().compose(
            front,
            new THREE.Quaternion().setFromAxisAngle(UP, a.yaw),
            new THREE.Vector3(0.34, nh, 0.14),
          ),
        );
      }
      buckets.forEach((b, i) => mkInstanced(unit, neonMats[i], b));
    }

    // Billboards — big lit panels high on tower walls facing the road.
    {
      const boardTexCanvas = document.createElement('canvas');
      boardTexCanvas.width = 256;
      boardTexCanvas.height = 128;
      const bg = boardTexCanvas.getContext('2d');
      const bgrad = bg.createLinearGradient(0, 128, 256, 0);
      bgrad.addColorStop(0, '#3a1408');
      bgrad.addColorStop(0.55, '#c1551d');
      bgrad.addColorStop(1, '#ffb25e');
      bg.fillStyle = bgrad;
      bg.fillRect(0, 0, 256, 128);
      bg.fillStyle = 'rgba(12,10,9,0.35)';
      bg.beginPath();
      bg.arc(190, 40, 46, 0, Math.PI * 2);
      bg.fill();
      const boardTex = new THREE.CanvasTexture(boardTexCanvas);
      boardTex.colorSpace = THREE.SRGBColorSpace;
      const panelMat = new THREE.MeshBasicMaterial({ map: boardTex, toneMapped: false });
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x0d0b0a, roughness: 0.9 });
      const panels = [];
      const frames = [];
      let taken = 0;
      for (const a of boardAnchors) {
        if (taken >= 6 || dRand() > 0.22) continue;
        taken++;
        const face = a.base
          .clone()
          .addScaledVector(a.r, -a.side * (a.depth / 2 - 0.02));
        face.y = Math.min(a.topY - 4, 12 + dRand() * 6);
        const q = new THREE.Quaternion().setFromAxisAngle(UP, a.yaw);
        frames.push(
          new THREE.Matrix4().compose(face, q, new THREE.Vector3(5.2, 3.1, 0.18)),
        );
        const panelPos = face.clone().addScaledVector(a.r, -a.side * 0.06);
        panels.push(
          new THREE.Matrix4().compose(panelPos, q, new THREE.Vector3(4.8, 2.7, 0.1)),
        );
      }
      mkInstanced(unit, frameMat, frames);
      mkInstanced(unit, panelMat, panels);
    }
  }

  /* ---- (parked cars: tried, cut. Two stacked boxes at night read
     as roadside debris, not cars — they sat in the driving lane's
     eyeline and created exactly the artifacts they were meant to
     prevent. A believable parked car needs a real low-poly model;
     until one earns its bytes, an empty curb is more honest.) ---- */

  /* ---- streetlights: poles, heads, and POOLS on the asphalt ---- */
  {
    const poleGeo = new THREE.CylinderGeometry(0.06, 0.09, 5.6, 6);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x14110e, roughness: 0.8 });
    const poles = [];
    const heads = [];
    const pools = [];
    for (let d = 6, i = 0; d < L - 6; d += 17, i++) {
      if (inUnderpass(d)) continue;
      const side = i % 2 ? 1 : -1;
      const { p, t, r } = frame(d);
      const base = p.clone().addScaledVector(r, side * 5.0);
      // A pole 5m from ITS road segment can still stand on the far
      // leg of the corner — pole, head, and pool live or die together.
      if (!clearOfRoad(base.x, base.z, 4.55)) continue;
      poles.push(
        new THREE.Matrix4().compose(
          base.clone().add(new THREE.Vector3(0, 2.8, 0)),
          new THREE.Quaternion(),
          new THREE.Vector3(1, 1, 1),
        ),
      );
      heads.push(base.x, base.y + 5.7, base.z);
      // The pool leans onto the road from the pole.
      const poolC = p.clone().addScaledVector(r, side * 2.6);
      pools.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(poolC.x, poolC.y + 0.045, poolC.z),
          new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2),
          new THREE.Vector3(7.2, 4.6, 1),
        ),
      );
    }
    mkInstanced(poleGeo, poleMat, poles);

    const headGeo = new THREE.BufferGeometry();
    headGeo.setAttribute('position', new THREE.Float32BufferAttribute(heads, 3));
    group.add(
      new THREE.Points(
        headGeo,
        new THREE.PointsMaterial({
          map: glowSpriteTexture(),
          size: 2.4,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          color: 0xffc07a,
        }),
      ),
    );

    mkInstanced(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: poolTexture(),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.6,
      }),
      pools,
    );
  }

  /* ---- road furniture: oil stains only. (Crosswalks: tried, cut —
     zebra stripes at an intersection that doesn't exist read as
     paint glitches, not city. If cross-streets ever cut through the
     building rows, they come back with the geometry to earn them.) ---- */
  {
    const stainMat = new THREE.MeshBasicMaterial({
      color: 0x030302,
      transparent: true,
      opacity: 0.22, // a suggestion of wear, never a hole in the road
      depthWrite: false,
    });
    const stains = [];
    for (let i = 0; i < 26; i++) {
      const d = 8 + sRand() * (L - 20);
      const { p, r } = frame(d);
      const pos = p.clone().addScaledVector(r, (sRand() - 0.5) * 4.4);
      stains.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(pos.x, pos.y + 0.028, pos.z),
          new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2),
          new THREE.Vector3(0.9 + sRand() * 1.2, 0.7 + sRand() * 1.0, 1),
        ),
      );
    }
    mkInstanced(new THREE.CircleGeometry(0.5, 12), stainMat, stains);
  }

  /* ---- cross-street glows: warm haze deep in the gaps, reading
     as lit side streets the drive never takes ---- */
  {
    const glowMat = new THREE.MeshBasicMaterial({
      map: poolTexture(),
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const glows = [];
    for (let i = 0; i < 7; i++) {
      const d = 14 + gRand() * (L * 0.8);
      if (!streetLevel(d) || inUnderpass(d)) continue;
      const side = gRand() < 0.5 ? -1 : 1;
      const { p, t, r } = frame(d);
      const pos = p.clone().addScaledVector(r, side * (16 + gRand() * 8));
      pos.y = 2.6;
      if (!clearOfRoad(pos.x, pos.z, 9)) continue;
      const yaw = yawAt(t) + Math.PI / 2; // facing along the side street
      glows.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(pos.x, pos.y, pos.z),
          new THREE.Quaternion().setFromAxisAngle(UP, yaw),
          new THREE.Vector3(11, 6.5, 1),
        ),
      );
    }
    mkInstanced(new THREE.PlaneGeometry(1, 1), glowMat, glows);
  }

  /* ---- the underpass (believe): walls, ceiling, strip lights ---- */
  {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x151110, roughness: 0.9 });
    const stripMat = new THREE.MeshBasicMaterial({ color: 0xffc890, toneMapped: false });
    const a = zoneD(2) + 6;
    const b = zoneD(3) - 6;
    const walls = [];
    const slabs = [];
    const strips = [];
    for (let d = a; d < b; d += 6) {
      const { p, t, r } = frame(d + 3);
      const yaw = yawAt(t);
      const q = new THREE.Quaternion().setFromAxisAngle(UP, yaw);
      for (const side of [-1, 1]) {
        walls.push(
          new THREE.Matrix4().compose(
            p.clone().addScaledVector(r, side * 7.4).add(new THREE.Vector3(0, 3, 0)),
            q,
            new THREE.Vector3(1.2, 6, 6.4),
          ),
        );
      }
      slabs.push(
        new THREE.Matrix4().compose(
          p.clone().add(new THREE.Vector3(0, 6.2, 0)),
          q,
          new THREE.Vector3(16, 0.8, 6.4),
        ),
      );
      strips.push(
        new THREE.Matrix4().compose(
          p.clone().add(new THREE.Vector3(0, 5.75, 0)),
          q,
          new THREE.Vector3(0.5, 0.06, 3.6),
        ),
      );
    }
    mkInstanced(unit, wallMat, walls);
    mkInstanced(unit, wallMat, slabs);
    mkInstanced(unit, stripMat, strips);
  }

  /* ---- the elevated highway (fuel): rails + piers ---- */
  {
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x1a1512,
      roughness: 0.6,
      metalness: 0.5,
    });
    const rails = [];
    const piers = [];
    const a = zoneD(4) - 2;
    const b = Math.min(zoneD(5) + 6, L - 2);
    for (let d = a; d < b; d += 7) {
      const { p, t, r } = frame(d + 3.5);
      const yaw = yawAt(t);
      const pitch = Math.asin(THREE.MathUtils.clamp(t.y, -1, 1));
      const q = new THREE.Quaternion()
        .setFromAxisAngle(UP, yaw)
        .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -pitch));
      for (const side of [-1, 1]) {
        rails.push(
          new THREE.Matrix4().compose(
            p.clone().addScaledVector(r, side * 4.15).add(new THREE.Vector3(0, 0.55, 0)),
            q,
            new THREE.Vector3(0.18, 1.0, 7.4),
          ),
        );
      }
      if (p.y > 2.5 && d % 14 < 7) {
        piers.push(
          new THREE.Matrix4().compose(
            new THREE.Vector3(p.x, p.y / 2 - 0.4, p.z),
            new THREE.Quaternion().setFromAxisAngle(UP, yaw),
            new THREE.Vector3(1.6, p.y - 0.6, 1.6),
          ),
        );
      }
    }
    mkInstanced(unit, railMat, rails);
    mkInstanced(unit, new THREE.MeshStandardMaterial({ color: 0x100d0b, roughness: 0.9 }), piers);
  }

  /* ---- the skyline (summit backdrop) — fog can't touch it ---- */
  {
    const end = frame(L - 1);
    const ahead = end.p.clone().addScaledVector(end.t, 150);
    ahead.y = 2;
    const skyline = new THREE.Mesh(
      new THREE.PlaneGeometry(340, 85),
      new THREE.MeshBasicMaterial({
        map: skylineTexture(rand),
        transparent: true,
        fog: false,
        toneMapped: false,
        depthWrite: false,
      }),
    );
    skyline.position.copy(ahead).add(new THREE.Vector3(0, 26, 0));
    skyline.lookAt(end.p.x, 10, end.p.z);
    group.add(skyline);
  }

  return group;
}
