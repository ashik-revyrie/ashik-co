/**
 * Sparks — a one-shot handful of tiny embers rising off the mail
 * link when the pointer (or keyboard focus) ignites it. The page's
 * single moment of open flame, reserved for the invitation.
 *
 * Web Animations API, transform + opacity only, elements removed on
 * finish. Throttled so repeated hovering stays a wink, not a show.
 */

const COLORS = ['#ff6b2b', '#ff8a4d', '#ffb25e'];
const THROTTLE_MS = 550;

export function initSparks({ enabled }) {
  let last = 0;

  function spawn(host, originX) {
    const now = performance.now();
    if (now - last < THROTTLE_MS) return;
    last = now;

    const rect = host.getBoundingClientRect();
    const count = 5;

    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'spark-fly';
      const size = 3 + Math.random() * 2.5;
      const x = originX + (Math.random() - 0.5) * 36;
      s.style.cssText =
        `width:${size}px;height:${size}px;` +
        `left:${Math.max(4, Math.min(rect.width - 4, x))}px;top:55%;` +
        `background:${COLORS[i % COLORS.length]};`;
      host.append(s);

      const drift = (Math.random() - 0.5) * 26;
      const lift = 34 + Math.random() * 42;
      s.animate(
        [
          { transform: 'translate3d(0,0,0) rotate(45deg)', opacity: 0.9 },
          { transform: `translate3d(${drift}px, ${-lift}px, 0) rotate(120deg)`, opacity: 0 },
        ],
        { duration: 620 + Math.random() * 320, easing: 'cubic-bezier(0.2, 0, 0.4, 1)' },
      ).onfinish = () => s.remove();
    }
  }

  for (const host of document.querySelectorAll('[data-sparks]')) {
    host.addEventListener('pointerenter', (e) => {
      if (!enabled()) return;
      spawn(host, e.clientX - host.getBoundingClientRect().left);
    });
    host.addEventListener('focusin', () => {
      if (!enabled()) return;
      spawn(host, host.getBoundingClientRect().width / 2);
    });
  }
}
