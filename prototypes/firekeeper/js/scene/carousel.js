/**
 * The round — a heavy, well-made instrument you stand inside.
 *
 * One value rules everything: YAW, your heading in radians. Six
 * stations sit at fixed azimuths on a cylinder around you; each
 * frame their transform derives from the angular distance to your
 * heading. Facing a station lights it; everything behind you falls
 * into the dark.
 *
 * The physics is a flywheel with soft detents: input applies
 * angular velocity, the wheel coasts against drag, and when it
 * slows below walking pace it settles into the nearest station
 * like a lens clicking into focus. Fast attack, soft decay —
 * nothing bounces, everything has mass.
 *
 * Reduced motion replaces all of it with a quiet crossfade between
 * stations. Same yaw value, no theatre.
 */

import { clamp, damp, qsa } from '../utils.js';

const TAU = Math.PI * 2;
const VISIBLE = 1.5; //   rad — beyond this a station skips paint entirely
const DETENT_BELOW = 0.32; // rad/s — settle into a station under this speed
const DRAG_DECAY = 2.1; //   coasting friction, per second

const wrap = (a) => ((a % TAU) + TAU) % TAU;
/** Shortest signed angular distance a→b. */
const arc = (a, b) => {
  let d = wrap(b) - wrap(a);
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};

export function createRound({ reduced }) {
  const stations = qsa('.station').map((el) => ({
    el,
    az: (parseFloat(el.dataset.azimuth) * Math.PI) / 180,
    lastT: '',
    lastO: -1,
    faced: false,
    shown: null, // visibility cache
  }));

  const state = {
    yaw: 0,
    vel: 0, //        rad/s
    lean: 0, //       smoothed signed velocity, for the light lag
    stir: 0, //       smoothed |velocity| 0..1, for embers/flare
    dragging: false,
    target: null, //  explicit detent (keys / notches / focus)
    settled: false,
    travelled: 0, //  cumulative |Δyaw| — a full circle kindles the room
    index: 0, //      nearest station index
  };

  let radius = 900;
  let rmActive = false;
  let rmIndex = 0;

  function measure() {
    radius = Math.max(560, Math.min(window.innerWidth * 0.62, 1050));
  }
  measure();
  window.addEventListener('resize', measure, { passive: true });

  function nearestIndex(yaw = state.yaw) {
    let best = 0;
    let bestD = Infinity;
    stations.forEach((s, i) => {
      const d = Math.abs(arc(yaw, s.az));
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  }

  /** Aim for a station (shortest way round). */
  function turnTo(i) {
    const s = stations[(i + stations.length) % stations.length];
    if (rmActive) {
      rmIndex = stations.indexOf(s);
      state.yaw = s.az;
      state.settled = false;
      return;
    }
    state.target = state.yaw + arc(state.yaw, s.az);
    state.vel = 0;
    state.settled = false;
  }

  function step(dir) {
    turnTo(nearestIndex() + dir);
  }

  /* ---- per-frame ---- */
  function update(dt) {
    rmActive = reduced();

    if (rmActive) {
      // The round becomes a slideshow: only the active station shows.
      stations.forEach((s, i) => {
        const on = i === rmIndex;
        if (s.shown !== on) {
          s.shown = on;
          s.el.style.visibility = 'visible';
          s.el.style.transform = 'translate(-50%, -50%)';
          s.el.style.opacity = on ? '1' : '0';
          s.el.classList.toggle('is-faced', on);
        }
      });
      state.index = rmIndex;
      state.stir = 0;
      state.lean = 0;
      state.settled = true;
      return;
    }

    const prevYaw = state.yaw;

    if (!state.dragging) {
      if (state.target !== null) {
        // Commanded turn: firm, calm approach.
        state.yaw = damp(state.yaw, state.target, 4.2, dt);
        if (Math.abs(state.target - state.yaw) < 0.0012) {
          state.yaw = state.target;
          state.target = null;
        }
      } else {
        // Coast, then settle into the nearest detent.
        state.yaw += state.vel * dt;
        state.vel *= Math.exp(-DRAG_DECAY * dt);
        if (Math.abs(state.vel) < DETENT_BELOW) {
          state.vel = 0;
          const az = stations[nearestIndex()].az;
          const to = state.yaw + arc(state.yaw, az);
          state.yaw = damp(state.yaw, to, 3.4, dt);
          if (Math.abs(to - state.yaw) < 0.0008) state.yaw = to;
        }
      }
    }

    const dy = state.yaw - prevYaw;
    state.travelled += Math.abs(dy);
    const instVel = dt > 0 ? dy / dt : 0;
    state.lean = damp(state.lean, clamp(instVel / 2.4, -1, 1), 6, dt);
    state.stir = damp(state.stir, clamp(Math.abs(instVel) / 1.6, 0, 1), Math.abs(instVel) > state.stir ? 7 : 1.1, dt);

    state.index = nearestIndex();

    // Are we still? Skip every DOM write once nothing can change.
    const moving =
      state.dragging ||
      state.target !== null ||
      Math.abs(instVel) > 0.0001 ||
      Math.abs(state.stir) > 0.004;
    if (state.settled && !moving) return;
    state.settled = !moving;

    for (const s of stations) {
      const d = arc(state.yaw, s.az);
      const ad = Math.abs(d);

      const show = ad < VISIBLE;
      if (s.shown !== show) {
        s.shown = show;
        s.el.style.visibility = show ? 'visible' : 'hidden';
      }
      if (!show) continue;

      const x = Math.sin(d) * radius;
      const z = (Math.cos(d) - 1) * radius;
      const ry = (-d * 0.82 * 180) / Math.PI;
      const t =
        `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) ` +
        `rotateY(${ry.toFixed(2)}deg)`;
      if (t !== s.lastT) {
        s.lastT = t;
        s.el.style.transform = t;
      }

      // Darkness is opacity: cheap, composited, absolute.
      const lit = 1 - Math.min(1, ad / 1.15);
      const o = Math.round((0.16 + 0.84 * lit * lit) * 200) / 200;
      if (o !== s.lastO) {
        s.lastO = o;
        s.el.style.opacity = o;
      }

      const faced = ad < 0.45;
      if (faced !== s.faced) {
        s.faced = faced;
        s.el.classList.toggle('is-faced', faced);
      }
    }
  }

  return {
    state,
    stations,
    update,
    turnTo,
    step,
    nearestIndex,
    /** Direct yaw manipulation for dragging. */
    dragBy(dyaw) {
      state.yaw += dyaw;
      state.target = null;
      state.settled = false;
    },
    setDragging(v) {
      state.dragging = v;
      if (v) {
        state.target = null;
        state.settled = false;
      }
    },
    fling(vel) {
      state.vel = clamp(vel, -5.5, 5.5);
      state.settled = false;
    },
  };
}
