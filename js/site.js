// The moving row under the intro. It's built from the project cards, so a new
// card shows up here too. It drifts by itself, stops under the mouse, and can
// be dragged, swiped or stepped with the arrows. Tapping a preview opens it.
{
  const reel = document.getElementById('reel');
  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // Random order on every visit, but the projects hidden behind "Show all" take
  // the middle, so the first view isn't the same four that sit in Projects.
  const hidden = shuffle([...document.querySelectorAll('#proj-cards .card.more')]);
  const shown = shuffle([...document.querySelectorAll('#proj-cards .card:not(.more)')]);
  const half = Math.ceil(hidden.length / 2);
  const cards = [...hidden.slice(0, half), ...shown, ...hidden.slice(half)];

  const items = cards.map(card => {
    const from = card.querySelector('a.phone');
    const item = document.createElement('a');
    item.className = 'reel-item';
    item.href = from.href;
    item.target = '_blank';
    item.rel = 'noopener';
    item.draggable = false;
    item.setAttribute('aria-label', from.getAttribute('aria-label'));
    const phone = document.createElement('span');
    phone.className = 'phone';
    phone.append(...[...from.children].map(c => c.cloneNode(true)));
    item.append(phone, card.querySelector('h3').textContent);
    reel.append(item);
    return item;
  });

  const DRIFT = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : -28; // px per second
  const GAP = 18;
  let step, total, width;
  let pos = 0, speed = DRIFT, goal = null;
  let hovering = false, focused = false, drag = null, moved = false;

  const wrap = x => ((x + total / 2) % total + total) % total - total / 2;
  const draw = () => {
    items.forEach((item, i) => {
      const x = wrap(i * step + pos);
      const scale = 1 - 0.14 * Math.min(1, Math.abs(x) / (width / 2));
      item.style.transform = `translateX(${x.toFixed(2)}px) scale(${scale.toFixed(4)})`;
    });
  };
  const measure = () => {
    const ratio = step ? pos / step : 0;
    step = items[0].offsetWidth + GAP;
    total = step * items.length;
    width = reel.clientWidth;
    pos = ratio * step;
    goal = null;
    draw();
  };

  let last = 0, frame = 0;
  const tick = now => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!drag) {
      if (goal !== null) {
        pos += (goal - pos) * (1 - Math.exp(-dt * 9));
        speed = 0;
        if (Math.abs(goal - pos) < 0.5) { pos = goal; goal = null; }
      } else {
        const target = hovering || focused ? 0 : DRIFT;
        speed += (target - speed) * (1 - Math.exp(-dt * 3));
        pos += speed * dt;
      }
      draw();
    }
    frame = requestAnimationFrame(tick);
  };

  const nudge = dir => {
    const from = goal ?? pos;
    goal = Math.round((from + dir * step) / step) * step;
  };
  for (const [name, label, dir, path] of [
    ['prev', 'Previous project', 1, 'M15 5l-7 7 7 7'],
    ['next', 'Next project', -1, 'M9 5l7 7-7 7'],
  ]) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `reel-btn ${name}`;
    btn.setAttribute('aria-label', label);
    btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
    btn.addEventListener('click', () => nudge(dir));
    reel.append(btn);
  }

  reel.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hovering = true; });
  reel.addEventListener('pointerleave', () => { hovering = false; });
  reel.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible')) return;
    focused = true;
    reel.scrollLeft = 0; // the browser may scroll the row itself to show the focused link
    const i = items.indexOf(e.target);
    if (i >= 0) goal = pos - wrap(i * step + pos);
  });
  reel.addEventListener('focusout', () => { focused = false; });

  reel.addEventListener('dragstart', e => e.preventDefault());
  reel.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('.reel-btn')) return;
    drag = { id: e.pointerId, startX: e.clientX, x: e.clientX, t: e.timeStamp };
    moved = false;
    speed = 0;
    goal = null;
  });
  // On window, so letting go outside the row still ends the drag.
  window.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!moved && Math.abs(e.clientX - drag.startX) < 6) return;
    if (!moved) { moved = true; drag.x = e.clientX; reel.classList.add('dragging'); }
    const dx = e.clientX - drag.x;
    const dt = Math.max(1, e.timeStamp - drag.t) / 1000;
    pos += dx;
    speed = speed * 0.6 + (dx / dt) * 0.4;
    drag.x = e.clientX;
    drag.t = e.timeStamp;
    draw();
  });
  const release = e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (e.timeStamp - drag.t > 80) speed = 0; // held still before letting go
    speed = Math.max(-2500, Math.min(2500, speed));
    drag = null;
    reel.classList.remove('dragging');
    setTimeout(() => { moved = false; });
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  // A drag that ends on a preview shouldn't open it.
  reel.addEventListener('click', e => { if (moved) e.preventDefault(); }, true);

  measure();
  new ResizeObserver(measure).observe(reel);
  // Only animate while the row is on screen.
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }).observe(reel);
}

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
