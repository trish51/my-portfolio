/* ============================================================
   BACKGROUND.JS
   The three soft purple blobs behind the page. Their idle drift
   is pure CSS (see .blob1/.blob2/.blob3 in base.css) — this file
   only adds a subtle parallax offset that follows the cursor,
   and only runs when the mouse actually moves (no perpetual
   animation loop, which matters for battery/CPU on low-end
   devices).
   ============================================================ */

const blobParallax = [
  document.getElementById('blob1-p'),
  document.getElementById('blob2-p'),
  document.getElementById('blob3-p')
];
const parallaxMults = [0.02, -0.03, 0.015];
let parallaxScheduled = false;
let lastMouseX = window.innerWidth / 2, lastMouseY = window.innerHeight / 2;

function applyParallax() {
  parallaxScheduled = false;
  const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  blobParallax.forEach((el, i) => {
    if (!el) return;
    const px = (lastMouseX - cx) * parallaxMults[i];
    const py = (lastMouseY - cy) * parallaxMults[i];
    el.style.transform = `translate(${px}px, ${py}px)`;
  });
}

if (!reduced) {
  window.addEventListener('mousemove', (e) => {
    lastMouseX = e.clientX; lastMouseY = e.clientY;
    if (!parallaxScheduled) { parallaxScheduled = true; requestAnimationFrame(applyParallax); }
  }, { passive: true });
}
