/* ============================================================
   CARD-EFFECTS.JS
   Reusable per-card interactions:
     - bindCardFX: cursor-follow spotlight + magnetic 3D tilt
       (tilt is skipped for .mesh-card, since animating a 3D
       transform over dense SVG line art is what caused blur —
       those cards keep the spotlight + lift only)
     - smoothHoverSpeed / setupHoverSpeed: ramps an icon's CSS
       animation playback speed up/down smoothly on hover,
       instead of snapping animation-duration (which restarts
       the animation and looks like a jump-cut)

   carousel.js calls bindCardFX on cloned cards, so this file
   must load BEFORE carousel.js.
   ============================================================ */

function bindCardFX(card) {
  const skipTilt = card.classList.contains('mesh-card');
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * 100;
    const my = ((e.clientY - r.top) / r.height) * 100;
    card.style.setProperty('--mx', mx + '%');
    card.style.setProperty('--my', my + '%');

    if (skipTilt) return;
    const slide = card.closest('.slide');
    const isCentered = !slide || slide.classList.contains('is-active');
    if (isCentered && !reduced) {
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (px * 6) + 'deg');
      card.style.setProperty('--rx', (-py * 6) + 'deg');
    }
  });
  card.addEventListener('mouseleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
  card.addEventListener('dragstart', (e) => e.preventDefault());
}

// Apply to every card present at load. Cloned carousel cards (for the
// infinite-loop effect) get this applied separately inside carousel.js.
document.querySelectorAll('.card').forEach(bindCardFX);

/* ---------- smooth hover speed-up (no snapping) ----------
   Instead of swapping animation-duration on :hover (which restarts/
   jumps the animation), we keep one duration always and smoothly ramp
   playbackRate up and back down using the Web Animations API.
   Gracefully no-ops in browsers that don't support getAnimations(). */
function smoothHoverSpeed(card, selector, fastMultiplier) {
  if (!card || typeof Element.prototype.getAnimations !== 'function') return;
  let target = 1, current = 1, raf = null;
  function tick() {
    current += (target - current) * 0.14;
    card.querySelectorAll(selector).forEach((el) => {
      el.getAnimations().forEach((a) => { a.playbackRate = current; });
    });
    if (Math.abs(target - current) > 0.01) {
      raf = requestAnimationFrame(tick);
    } else {
      current = target;
      card.querySelectorAll(selector).forEach((el) => {
        el.getAnimations().forEach((a) => { a.playbackRate = target; });
      });
      raf = null;
    }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  card.addEventListener('mouseenter', () => { target = fastMultiplier; kick(); });
  card.addEventListener('mouseleave', () => { target = 1; kick(); });
}

// Convenience: find every icon matching iconSelector, walk up to its
// card, and wire up smoothHoverSpeed for animSelector within it.
// Called from main.js, after the carousels (and their clones) exist.
function setupHoverSpeed(iconSelector, animSelector, multiplier) {
  document.querySelectorAll(iconSelector).forEach((icon) => {
    smoothHoverSpeed(icon.closest('.card'), animSelector, multiplier);
  });
}
