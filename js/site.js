// Plays the intro gameplay videos only while they're on screen,
// and not at all for people who ask for reduced motion.
{
  const vids = document.querySelectorAll('.phones video');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) {
    vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause());
    });
    vids.forEach(v => io.observe(v));
  }
}
