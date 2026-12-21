// Loads each preview video when it comes near the screen and plays it only
// while it's visible. People who ask for reduced motion see the still poster.
{
  const vids = document.querySelectorAll('video[data-src]');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      }
    }, { rootMargin: '200px 0px' });
    vids.forEach(v => io.observe(v));
  }
}
