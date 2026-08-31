/**
 * The vehicle — loads the hero GLB (assets/models/revuelto.glb,
 * CC-BY 4.0 by ALIEEEN on Sketchfab), re-shades it for the night
 * drive, rigs working headlights, and finds spinnable wheels. A clay
 * wedge stand-in holds the same contract if the model is missing, so
 * the drive never breaks.
 *
 * Returned group's car space: +x = nose, +y = up, ground at y=0.
 * (?flip=1 spins the model 180° if a particular GLB faces -x.)
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

function reshade(root) {
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m, i) => {
      const name = `${m.name} ${obj.name}`.toLowerCase();
      const swap = (nm) => {
        if (Array.isArray(obj.material)) obj.material[i] = nm;
        else obj.material = nm;
      };
      if (/paint|body|carros|shell|exterior/.test(name)) {
        swap(
          new THREE.MeshPhysicalMaterial({
            color: m.color ? m.color.clone() : new THREE.Color(0x151110),
            roughness: 0.38,
            metalness: 0.7,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            envMapIntensity: 0.65, // night paint: highlights, not headlines
          }),
        );
      } else if (/glass|wind(shield|ow)|screen/.test(name)) {
        swap(
          new THREE.MeshPhysicalMaterial({
            color: 0x0a0b0d,
            roughness: 0.04,
            metalness: 0.55,
            transparent: true,
            opacity: 0.85,
            envMapIntensity: 0.9,
          }),
        );
      } else if (/tire|tyre|rubber/.test(name)) {
        swap(new THREE.MeshStandardMaterial({ color: 0x0a0908, roughness: 0.94 }));
      } else if (/light|lamp|led/.test(name) && m.emissive) {
        m.emissiveIntensity = Math.max(m.emissiveIntensity ?? 1, 1.5);
        m.toneMapped = false;
      } else if ('envMapIntensity' in m) {
        m.envMapIntensity = 0.8;
      }
    });
  });
}

function normalize(root, flip) {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const length = Math.max(size.x, size.z);
  root.scale.setScalar(4.6 / (length || 1));
  if (size.z > size.x) root.rotation.y = Math.PI / 2;
  if (flip) root.rotation.y += Math.PI;
  const box2 = new THREE.Box3().setFromObject(root);
  const center = box2.getCenter(new THREE.Vector3());
  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= box2.min.y;
}

// Wheel spin is CLAY-ONLY. A loaded model's wheel nodes have unknown
// local axes, pivots, and mirroring — a generic heuristic makes them
// wobble or orbit, which reads far worse than wheels that simply hold
// still under night motion blur. (Tried, reverted: the Revuelto's
// nodes don't spin cleanly around any axis-aligned local axis.)

function buildClay() {
  const group = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({
    color: 0x17120f,
    roughness: 0.38,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x090a0c,
    roughness: 0.06,
    metalness: 0.4,
    transparent: true,
    opacity: 0.92,
  });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0a0908, roughness: 0.92 });

  const body = new THREE.Shape();
  body.moveTo(2.3, 0.14);
  body.lineTo(2.3, 0.3);
  body.lineTo(1.35, 0.52);
  body.lineTo(0.75, 0.62);
  body.lineTo(-1.35, 0.74);
  body.lineTo(-2.3, 0.9);
  body.lineTo(-2.3, 0.32);
  body.lineTo(-2.05, 0.1);
  body.lineTo(2.3, 0.14);
  const bodyGeo = new THREE.ExtrudeGeometry(body, {
    depth: 1.86,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 4,
    steps: 1,
  });
  bodyGeo.translate(0, 0, -0.93);
  group.add(new THREE.Mesh(bodyGeo, paint));

  const canopy = new THREE.Shape();
  canopy.moveTo(0.75, 0.64);
  canopy.lineTo(0.1, 1.1);
  canopy.lineTo(-0.75, 1.06);
  canopy.lineTo(-1.55, 0.82);
  canopy.lineTo(0.75, 0.64);
  const canopyGeo = new THREE.ExtrudeGeometry(canopy, {
    depth: 1.04,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 3,
    steps: 1,
  });
  canopyGeo.translate(0, 0, -0.52);
  group.add(new THREE.Mesh(canopyGeo, glass));

  const wheels = [];
  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.34, 28);
  wheelGeo.rotateX(Math.PI / 2);
  for (const x of [1.35, -1.35]) {
    for (const z of [0.84, -0.84]) {
      const wheel = new THREE.Mesh(wheelGeo, rubber);
      wheel.position.set(x, 0.34, z);
      group.add(wheel);
      wheels.push(wheel);
    }
  }

  // Clay lamps so the night still answers the car: tail strip + Ys.
  const tail = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 0.06),
    new THREE.MeshBasicMaterial({ color: 0xff2a10, toneMapped: false }),
  );
  tail.position.set(-2.31, 0.8, 0);
  tail.rotation.y = -Math.PI / 2;
  group.add(tail);

  return { group, wheels };
}

/**
 * Build the vehicle rig. onSwap('model' | 'clay') fires when the GLB
 * resolves (or definitively fails).
 */
export function createVehicle({ flip = false, onSwap } = {}) {
  const rig = new THREE.Group(); // placed on the road by main.js

  let source = 'clay';
  const clay = buildClay();
  rig.add(clay.group);
  let wheels = clay.wheels;
  let wheelRadius = 0.34;

  const draco = new DRACOLoader().setDecoderPath('vendor/three/addons/libs/draco/gltf/');
  new GLTFLoader().setDRACOLoader(draco).load(
    'assets/models/revuelto.glb',
    (gltf) => {
      const model = gltf.scene;
      reshade(model);
      normalize(model, flip);
      rig.remove(clay.group);
      rig.add(model);
      wheels = []; // clay-only — see note above
      source = 'model';
      onSwap?.(source);
    },
    undefined,
    () => onSwap?.(source),
  );

  /* ---- working lights, model-independent ---- */
  // Headlights: two warm-white spots that actually light the road.
  const headlights = [];
  for (const z of [0.62, -0.62]) {
    const lamp = new THREE.SpotLight(0xffe2b8, 55, 55, 0.42, 0.65, 1.4);
    lamp.position.set(2.1, 0.55, z);
    lamp.target.position.set(14, -0.4, z * 2.2);
    rig.add(lamp, lamp.target);
    headlights.push(lamp);
  }
  // Brake glow: two small red sources AT the tail-lamp clusters —
  // tight throw, so the red lives on the lamps and the bumper, not
  // smeared down the road behind the car.
  const tailGlows = [];
  for (const z of [0.62, -0.62]) {
    const glow = new THREE.PointLight(0xff2a10, 3.2, 4.2, 2.2);
    glow.position.set(-2.5, 0.85, z);
    rig.add(glow);
    tailGlows.push(glow);
  }

  return {
    rig,
    get source() {
      return source;
    },
    /** Spin wheels for a distance step (meters). */
    roll(deltaMeters) {
      if (!wheels.length || !deltaMeters) return;
      const angle = deltaMeters / wheelRadius;
      for (const w of wheels) w.rotation.z -= angle * 0.5; // conservative: half-rate reads right at speed
    },
    setHeat(heat) {
      for (const lamp of headlights) lamp.intensity = 45 + heat * 35;
      for (const glow of tailGlows) glow.intensity = 2.6 + heat * 4;
    },
  };
}
