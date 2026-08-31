/**
 * HUD — the instrument panel. A live bearing readout (mono voice,
 * true data only) and the ring: six notch buttons around a needle
 * that always points at your heading. The ring doubles as the
 * fully accessible navigation.
 */

const TAU = Math.PI * 2;

const NAMES = ['arrival', 'what i believe', 'now', 'the story', 'fuel', 'say hi'];

export function initHud({ round, reduced, note = () => null }) {
  const bearing = document.getElementById('bearing');
  const ring = document.getElementById('ring');

  /* ---- build the ring ---- */
  const face = document.createElement('div');
  face.className = 'ring-face';
  const needle = document.createElement('div');
  needle.className = 'ring-needle';
  ring.append(face, needle);

  const notches = round.stations.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ring-notch';
    b.setAttribute('aria-label', `turn to ${String(Math.round((s.az * 180) / Math.PI)).padStart(3, '0')}° — ${NAMES[i]}`);
    const r = 26;
    const x = Math.sin(s.az) * r;
    const y = -Math.cos(s.az) * r;
    b.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    b.addEventListener('click', () => round.turnTo(i));
    ring.append(b);
    return b;
  });

  let lastNeedle = '';
  let lastText = '';
  let lastCurrent = -1;
  let textClock = 0;

  function update(dt) {
    // Needle: cheap single transform, every frame while moving.
    const deg = (round.state.yaw * 180) / Math.PI;
    const nt = `rotate(${deg.toFixed(1)}deg)`;
    if (nt !== lastNeedle) {
      lastNeedle = nt;
      needle.style.transform = nt;
    }

    if (lastCurrent !== round.state.index) {
      if (lastCurrent >= 0) notches[lastCurrent].removeAttribute('aria-current');
      lastCurrent = round.state.index;
      notches[lastCurrent].setAttribute('aria-current', 'true');
    }

    // Bearing text at 10 Hz.
    textClock += dt;
    if (textClock < 0.1) return;
    textClock = 0;

    const override = note();
    const shown = Math.round((((round.state.yaw % TAU) + TAU) % TAU * 180) / Math.PI) % 360;
    const moving = !round.state.settled && !reduced();
    const label = moving ? 'turning' : NAMES[round.state.index];
    const text = override || `${String(shown).padStart(3, '0')}° — ${label}`;
    if (text !== lastText) {
      lastText = text;
      bearing.textContent = text;
    }
  }

  return { update };
}
