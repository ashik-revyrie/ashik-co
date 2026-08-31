/**
 * The stage, v3 — a physically-based night set for a real car.
 *
 * three.js (vendored, r185) with ACES tone mapping and bloom. The
 * realism engine is image-based lighting: a CC0 night HDRI (Poly
 * Haven, "moonless golf") supplies the reflections that make car
 * paint read as paint, plus two overhead light strips whose long
 * highlights streak across the clearcoat exactly like a showroom
 * shoot. The car parks on a glossy black floor that mirrors the
 * environment — the wet-asphalt look — over a soft contact shadow.
 *
 * The hero model is `assets/models/revuelto.glb` (CC-BY, drop-in;
 * see README). Until it exists, a clay stand-in built from the v2
 * wedge profile holds the stage so lighting, camera, and story can
 * be judged — and the swap is zero-code.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const NIGHT = 0x0c0a09;

/* ---- tiny texture helpers (no image assets needed) ---- */

function radialShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, 'rgba(0,0,0,0.92)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.55)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function cityGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, 'rgba(255,140,60,0.55)');
  grad.addColorStop(0.35, 'rgba(214,80,30,0.22)');
  grad.addColorStop(1, 'rgba(120,30,12,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 128);
  return new THREE.CanvasTexture(c);
}

/* ---- the clay stand-in: the v2 wedge, in matte black ---- */

function buildClayCar() {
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

  // Body: the wedge silhouette, extruded and lightly beveled.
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

  // Glasshouse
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

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.34, 28);
  wheelGeo.rotateX(Math.PI / 2);
  for (const x of [1.35, -1.35]) {
    for (const z of [0.84, -0.84]) {
      const wheel = new THREE.Mesh(wheelGeo, rubber);
      wheel.position.set(x, 0.34, z);
      group.add(wheel);
    }
  }

  return group;
}

/* ---- material re-shade for the loaded GLB ---- */

function reshadeCarMaterials(root) {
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
            roughness: 0.34,
            metalness: 0.75,
            clearcoat: 1.0,
            clearcoatRoughness: 0.06,
            envMapIntensity: 1.25,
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
            envMapIntensity: 1.4,
          }),
        );
      } else if (/tire|tyre|rubber/.test(name)) {
        swap(new THREE.MeshStandardMaterial({ color: 0x0a0908, roughness: 0.94 }));
      } else if (/light|lamp|led/.test(name) && m.emissive) {
        m.emissiveIntensity = Math.max(m.emissiveIntensity ?? 1, 2.2);
        m.toneMapped = false;
      } else if ('envMapIntensity' in m) {
        m.envMapIntensity = 1.1;
      }
    });
  });
}

/** Scale/center any loaded car to a 4.6-unit length, grounded at y=0. */
function normalizeCar(root) {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const length = Math.max(size.x, size.z);
  const s = 4.6 / (length || 1);
  root.scale.setScalar(s);
  // If the long axis is z, yaw it onto x (stage convention).
  if (size.z > size.x) root.rotation.y = Math.PI / 2;
  const box2 = new THREE.Box3().setFromObject(root);
  const center = box2.getCenter(new THREE.Vector3());
  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= box2.min.y;
}

/* ============================ THE STAGE ============================ */

export function createStage(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NIGHT);
  scene.fog = new THREE.FogExp2(0x0e0b09, 0.022);

  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 300);
  camera.position.set(5, 1.4, 5);

  /* ---- composer: render → bloom → output ---- */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1280, 720), 0.22, 0.4, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---- environment: studio panels for the reflections ----
     Clearcoat reflections come from scene.environment ONLY (live
     meshes never appear in them), so the "showroom highlight" look
     is made here: three's RoomEnvironment — softboxes and panels —
     prefiltered to an env map, dialed down to night levels. The
     visible frame stays night via background, fog, and warm spots. */
  {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.62;
    pmrem.dispose();
  }

  /* ---- the set ---- */
  // Glossy black floor — the environment reflecting in it IS the wet look.
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(70, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0x060504,
      roughness: 0.32,
      metalness: 0.1,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.75,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  // Soft contact shadow under the car.
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 3.6),
    new THREE.MeshBasicMaterial({
      map: radialShadowTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.012;
  scene.add(shadow);

  // Brand warmth: an ember key from the front quarter, a deep rim
  // from behind, and a whisper of ambient so blacks never clip flat.
  const key = new THREE.SpotLight(0xffb25e, 95, 40, 0.7, 0.95, 1.7);
  key.position.set(7, 8, 5.5);
  key.target.position.set(0, 0.4, 0);
  scene.add(key, key.target);

  const rim = new THREE.SpotLight(0xff6b2b, 110, 40, 0.85, 1.0, 1.9);
  rim.position.set(-8, 4.2, -5);
  rim.target.position.set(0, 0.6, 0);
  scene.add(rim, rim.target);

  scene.add(new THREE.HemisphereLight(0x35241a, 0x050403, 0.5));

  // The city on the horizon — wakes at the summit.
  const cityGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 46),
    new THREE.MeshBasicMaterial({
      map: cityGlowTexture(),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  // Placed on the summit camera's sightline (it orbits to ~330° by
  // then, looking toward -x), so the city rises exactly behind the car.
  cityGlow.position.set(-48, 10, 18);
  cityGlow.lookAt(0, 4, 0);
  scene.add(cityGlow);

  /* ---- embers — the one impossibility the brand keeps ---- */
  const EMBERS = 260;
  const emberGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(EMBERS * 3);
    const seed = new Float32Array(EMBERS);
    for (let i = 0; i < EMBERS; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 4 + Math.random() * 18;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = Math.sin(a) * r;
      seed[i] = Math.random();
    }
    emberGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    emberGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  }
  const emberMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uHeat: { value: 0 }, uPx: { value: 1 } },
    vertexShader: `
      attribute float aSeed;
      uniform float uTime, uHeat, uPx;
      varying float vA;
      void main() {
        vec3 p = position;
        float f = fract(aSeed + uTime * (0.012 + uHeat * 0.045));
        p.y = f * 9.0;
        p.x += sin(uTime * 0.5 + aSeed * 40.0) * 0.6;
        vA = sin(3.14159 * f) * (0.12 + uHeat * 0.8);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.6 + aSeed * 2.2) * uPx * clamp(26.0 / -mv.z, 0.1, 3.0);
      }
    `,
    fragmentShader: `
      varying float vA;
      void main() {
        vec2 q = gl_PointCoord - 0.5;
        float d = length(q) * 2.0;
        gl_FragColor = vec4(vec3(1.0, 0.45, 0.18) * exp(-d * d * 3.5) * vA, 1.0);
      }
    `,
  });
  scene.add(new THREE.Points(emberGeo, emberMat));

  /* ---- the car ---- */
  const carGroup = new THREE.Group();
  scene.add(carGroup);

  let carSource = 'loading';
  const clay = buildClayCar();
  carGroup.add(clay);
  carSource = 'clay';

  const draco = new DRACOLoader().setDecoderPath('vendor/three/addons/libs/draco/gltf/');
  new GLTFLoader().setDRACOLoader(draco).load(
    'assets/models/revuelto.glb',
    (gltf) => {
      const model = gltf.scene;
      reshadeCarMaterials(model);
      normalizeCar(model);
      carGroup.remove(clay);
      carGroup.add(model);
      carSource = 'model';
      needsRender = true;
      onCarSwap?.('model');
    },
    undefined,
    () => {
      // Missing model is an expected state, not an error: the clay
      // stand-in holds the stage until revuelto.glb lands.
      onCarSwap?.('clay');
    },
  );

  let onCarSwap = null;
  let needsRender = true;

  return {
    get carSource() {
      return carSource;
    },
    set onCarSwap(fn) {
      onCarSwap = fn;
    },

    resize(width, height, dpr) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      composer.setSize(width * dpr, height * dpr);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      emberMat.uniforms.uPx.value = dpr;
      needsRender = true;
    },

    invalidate() {
      needsRender = true;
    },

    /**
     * state: { pos:[x,y,z], target:[x,y,z], fov, heat, time, spin,
     *          cityGlow, reduced }
     * Returns true if a frame was actually drawn.
     */
    render(state) {
      if (state.reduced && !needsRender) return false;
      needsRender = false;

      camera.position.set(...state.pos);
      camera.lookAt(...state.target);
      if (Math.abs(camera.fov - state.fov) > 0.01) {
        camera.fov = state.fov;
        camera.updateProjectionMatrix();
      }

      carGroup.rotation.y = state.spin;
      cityGlow.material.opacity = state.cityGlow * 0.85;
      emberMat.uniforms.uTime.value = state.time;
      emberMat.uniforms.uHeat.value = state.heat;
      bloom.strength = 0.45 + state.heat * 0.35;
      renderer.toneMappingExposure = 1.06 + state.heat * 0.1;

      composer.render();
      return true;
    },
  };
}
