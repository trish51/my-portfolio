/* ============================================================
   UTILS.JS
   Small shared helpers used by the other scripts. This file
   must load FIRST — background.js, card-effects.js, and
   carousel.js all rely on `reduced`, `lerp`, or `piecewise`.
   ============================================================ */

// True if the visitor's OS/browser has "reduce motion" turned on.
// Checked by every animation-related script so nothing here
// fights that accessibility preference.
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Straight linear interpolation between a and b at position t (0–1).
function lerp(a, b, t) { return a + (b - a) * t; }

// Given a value x and a list of [x, y] control points, returns the
// y value at x by linearly interpolating between the nearest two
// points. Used by the carousel to smoothly map "distance from the
// active card" to scale/opacity/blur.
function piecewise(x, points) {
  for (let k = 0; k < points.length - 1; k++) {
    const [x0, y0] = points[k], [x1, y1] = points[k + 1];
    if (x >= x0 && x <= x1) return lerp(y0, y1, (x - x0) / (x1 - x0));
  }
  return points[points.length - 1][1];
}
