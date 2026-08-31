/**
 * The drive, v4 — the night city run.
 *
 * v3's physically-based night (ACES, bloom, studio reflections for
 * the clearcoat) pointed at v2's thesis: the car MOVES. The city is
 * generated along the measured story path (js/stage/city.js), the
 * hero GLB drives it (js/stage/vehicle.js) with working headlights,
 * and main.js steers both camera and car from scroll.
 */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createVehicle } from './vehicle.js';
import { buildCity } from './city.js';

const NIGHT = 0x0c0a09;

export function createDrive(canvas, { flip = false } = {}) {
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
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NIGHT);
  scene.fog = new THREE.FogExp2(0x0e0b09, 0.014);

  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 1200); // far enough for the sky dome
  camera.position.set(6, 2, 8);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1280, 720), 0.22, 0.4, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // Studio panels for the paint; the visible frame stays night.
  {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.35; // night: the panels suggest, never shout
    pmrem.dispose();
  }

  // A whisper of ambient so the city's dark faces never clip flat.
  scene.add(new THREE.HemisphereLight(0x2c1e15, 0x050403, 0.55));

  /* ---- embers ride with the car (a group main.js repositions) ---- */
  const emberAnchor = new THREE.Group();
  scene.add(emberAnchor);
  const EMBERS = 240;
  const emberGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(EMBERS * 3);
    const seed = new Float32Array(EMBERS);
    for (let i = 0; i < EMBERS; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 3 + Math.random() * 16;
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
        p.y = f * 8.0;
        p.x += sin(uTime * 0.5 + aSeed * 40.0) * 0.6;
        vA = sin(3.14159 * f) * (0.10 + uHeat * 0.8);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.5 + aSeed * 2.0) * uPx * clamp(24.0 / -mv.z, 0.1, 3.0);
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
  emberAnchor.add(new THREE.Points(emberGeo, emberMat));

  /* ---- the car ---- */
  let onCarSwap = null;
  const vehicle = createVehicle({
    flip,
    onSwap: (src) => {
      needsRender = true;
      onCarSwap?.(src);
    },
  });
  scene.add(vehicle.rig);

  /* ---- the city (built once the path exists) ---- */
  let cityGroup = null;
  let needsRender = true;

  return {
    vehicle,
    get carSource() {
      return vehicle.source;
    },
    set onCarSwap(fn) {
      onCarSwap = fn;
    },

    /** (Re)build the city for a measured path. */
    setPath(spline, fractions) {
      if (cityGroup) {
        scene.remove(cityGroup);
        cityGroup.traverse((o) => {
          o.geometry?.dispose?.();
          if (o.material) {
            (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose?.());
          }
        });
      }
      cityGroup = buildCity(spline, fractions);
      scene.add(cityGroup);
      needsRender = true;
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
     * state: { camPos:Vector3, camTarget:Vector3, camUp:Vector3, fov,
     *          carPos:Vector3, carQuat:Quaternion, rollDelta,
     *          heat, time, reduced }
     */
    render(state) {
      if (state.reduced && !needsRender) return false;
      needsRender = false;

      camera.position.copy(state.camPos);
      camera.up.copy(state.camUp);
      camera.lookAt(state.camTarget);
      if (Math.abs(camera.fov - state.fov) > 0.01) {
        camera.fov = state.fov;
        camera.updateProjectionMatrix();
      }

      vehicle.rig.position.copy(state.carPos);
      vehicle.rig.quaternion.copy(state.carQuat);
      vehicle.roll(state.rollDelta);
      vehicle.setHeat(state.heat);

      emberAnchor.position.set(state.carPos.x, 0, state.carPos.z);
      emberMat.uniforms.uTime.value = state.time;
      emberMat.uniforms.uHeat.value = state.heat;

      bloom.strength = 0.2 + state.heat * 0.3;
      renderer.toneMappingExposure = 1.1 + state.heat * 0.08;

      composer.render();
      return true;
    },
  };
}
