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

// "Show all" buttons open and close a collapsed list of cards.
// A button hides itself when its list has nothing extra to show.
{
  for (const btn of document.querySelectorAll('.more-btn')) {
    const list = document.getElementById(btn.getAttribute('aria-controls'));
    if (!list || !list.querySelector('.more')) { btn.hidden = true; continue; }
    btn.addEventListener('click', () => {
      // Keep the button where it is on screen, so collapsing scrolls the page up with it.
      const before = btn.getBoundingClientRect().top;
      const open = list.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? btn.dataset.open : btn.dataset.closed;
      if (!open) {
        const shift = btn.getBoundingClientRect().top - before;
        window.scrollTo({ top: window.scrollY + shift, behavior: 'instant' });
      }
    });
  }
}
