/* ============================================================
   MAIN.JS
   Page-specific setup — this is the file you'll touch most
   often when adding/removing sections or cards. It:
     1. wires the "Back to top" button
     2. fades sections in/out as they scroll through view
     3. creates the two carousels (Disciplines, More)
     4. tells each icon how much to speed up on hover

   Load this LAST — it depends on utils.js, background.js,
   card-effects.js, and carousel.js all being loaded already.
   ============================================================ */

/* ---------- back to top ---------- */
document.getElementById('back-to-top').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});

/* ---------- section fade in/out as you scroll past them ---------- */
const sectionObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => en.target.classList.toggle('in-view', en.isIntersecting));
}, { threshold: 0.15 });
document.querySelectorAll('[data-fade]').forEach((el) => sectionObs.observe(el));

/* ---------- carousels ----------
   spacing = px between adjacent cards; dotsWrap = the draggable
   dot scrubber under each one. To add a new carousel section,
   copy the HTML block in index.html and add a matching line here. */
new Carousel(document.getElementById('s1-carousel'), { spacing: 230, dotsWrap: document.getElementById('s1-dots') });
new Carousel(document.getElementById('s3-carousel'), { spacing: 215, dotsWrap: document.getElementById('s3-dots') });

/* ---------- per-icon hover speed-up ----------
   Multiplier = idle duration ÷ desired hover duration.
   These must be run AFTER the carousels above, so the multiplier
   also gets applied to the cloned copies of the AR/Game Dev cards
   used for the infinite-loop effect. */
setupHoverSpeed('.cube-scene', '.cube3d', 10 / 2.6);          // 3D Modelling
setupHoverSpeed('.face-mesh-scene', '.face-line', 3.6 / 1.3);  // AR Dev — mesh
setupHoverSpeed('.face-mesh-scene', '.face-scanline', 2.8 / 1.1); // AR Dev — scan line
setupHoverSpeed('.web-icon', '.bar', 2.8 / 1);                 // Web Dev
setupHoverSpeed('.controller-scene', '.ctrl-line', 3.4 / 1.9); // Game Dev

/* ---------- de-obfuscate email links at runtime ----------
   The literal address is never written in the page's HTML source (kept in
   two separate data attributes instead) — this defeats simple bots that
   just regex-scan static page text for "@" / "mailto:" patterns. Not
   bulletproof against bots that fully execute JS, but stops the bulk of
   low-effort scraping for very little cost. */
document.querySelectorAll('.js-email').forEach((el) => {
  const user = el.dataset.user, domain = el.dataset.domain, subject = el.dataset.subject;
  if (user && domain) {
    el.href = `mailto:${user}@${domain}` + (subject ? `?subject=${encodeURIComponent(subject)}` : '');
  }
});
