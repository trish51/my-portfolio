/* ============================================================
   CAROUSEL.JS
   The coverflow carousel used by "Disciplines" and "More".
   Handles: infinite symmetric looping (by cloning the edge
   cards so the item opposite the active one appears mirrored
   on both sides), drag/swipe, click-to-select, keyboard arrows,
   and a draggable dot scrubber.

   This file only defines the Carousel class — it isn't
   instantiated here. See main.js for
     new Carousel(document.getElementById('s1-carousel'), {...})

   Depends on: piecewise() from utils.js, bindCardFX() from
   card-effects.js. Load this file after both.
   ============================================================ */

class Carousel {
  constructor(root, opts = {}) {
    this.root = root;
    const realSlides = Array.from(root.children).filter((el) => el.classList.contains('slide'));
    realSlides.forEach((s, i) => { s.dataset.real = i; });
    this.n = realSlides.length;
    this.spacing = opts.spacing || 200;
    this.dotsWrap = opts.dotsWrap;
    this.loop = this.n >= 3;
    this.K = this.loop ? Math.min(2, this.n - 1) : 0;

    if (this.loop) {
      // Clone the last K and first K real slides so the item opposite the
      // active one is always mirrored on BOTH far edges — without this,
      // an even-count carousel looks lopsided (more cards on one side).
      const firstReal = realSlides[0];
      const prepend = realSlides.slice(this.n - this.K).map((s, i) => this.cloneSlide(s, this.n - this.K + i));
      const append = realSlides.slice(0, this.K).map((s, i) => this.cloneSlide(s, i));
      prepend.forEach((c) => root.insertBefore(c, firstReal));
      append.forEach((c) => root.appendChild(c));
      this.slides = Array.from(root.children).filter((el) => el.classList.contains('slide'));
    } else {
      this.slides = realSlides;
    }

    this.position = this.K;
    this.active = 0;
    this._suppressClick = true; // updated per-gesture in bindDragSource's end()
    if (this.dotsWrap) this.buildDots();

    // The browser fires its own native 'click' after every tap/pointerup —
    // we don't prevent that upstream (doing so was what broke native scroll
    // and long-press on mobile before), so instead we gate it here: only let
    // it through when the tap was genuinely on the already-active card.
    this.slides.forEach((slide) => {
      slide.addEventListener('click', (e) => {
        if (this._suppressClick) e.preventDefault();
      });
    });

    this.bindDragSource(this.root, this.spacing);
    if (this.dotsWrap) this.bindDragSource(this.dotsWrap, 55);

    this.root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.setActiveReal(this.active - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); this.setActiveReal(this.active + 1); }
    });

    this.render();
  }

  cloneSlide(sourceSlide, realIndex) {
    const clone = sourceSlide.cloneNode(true);
    clone.dataset.real = realIndex;
    clone.setAttribute('aria-hidden', 'true');
    const card = clone.querySelector('.card');
    if (card) {
      card.setAttribute('tabindex', '-1');
      bindCardFX(card);
    }
    return clone;
  }

  wrapReal(x) { return ((x % this.n) + this.n) % this.n; }

  render() {
    this.slides.forEach((slide, idx) => {
      const d = idx - this.position;
      const ad = Math.abs(d);
      const x = d * this.spacing;
      const scale = piecewise(ad, [[0, 1], [1, 0.82], [2, 0.64], [3, 0.5]]);
      const opacity = piecewise(ad, [[0, 1], [1, 0.5], [2, 0.15], [2.5, 0]]);
      const blur = ad >= 1.6 ? Math.min((ad - 1.6) * 5, 4) : 0;
      slide.style.transform = `translate(-50%,-50%) translateX(${x}px) scale(${scale})`;
      slide.style.opacity = Math.max(0, opacity);
      slide.style.filter = blur > 0.1 ? `blur(${blur}px)` : '';
      slide.style.zIndex = Math.round(100 - ad * 10);
      slide.style.pointerEvents = ad < 2.1 ? 'auto' : 'none';
      slide.style.visibility = opacity <= 0.02 ? 'hidden' : 'visible';
      slide.classList.toggle('is-active', ad < 0.5);
    });
    if (this.dots) {
      const nearestExt = Math.round(this.position);
      const nearestReal = this.loop ? this.wrapReal(nearestExt - this.K) : nearestExt;
      this.dots.forEach((dot, i) => dot.classList.toggle('active', i === nearestReal));
    }
  }

  buildDots() {
    this.dotsWrap.innerHTML = '';
    this.dots = Array.from({ length: this.n }, () => {
      const b = document.createElement('span');
      b.className = 'dot';
      this.dotsWrap.appendChild(b);
      return b;
    });
  }

  settle() {
    let targetExt = Math.round(this.position);
    targetExt = Math.max(0, Math.min(this.slides.length - 1, targetExt));
    this.position = targetExt;
    this.active = this.loop ? this.wrapReal(targetExt - this.K) : targetExt;
    this.render();
    clearTimeout(this._normTimer);
    this._normTimer = setTimeout(() => this.normalizeInstant(), 520);
  }

  setActiveReal(realIdx) {
    realIdx = this.wrapReal(realIdx);
    if (!this.loop) {
      this.position = realIdx; this.active = realIdx; this.render();
      return;
    }
    const { K, n } = this;
    const candidates = [K + realIdx, K + realIdx - n, K + realIdx + n];
    let best = candidates[0], bestDist = Infinity;
    candidates.forEach((c) => { const dist = Math.abs(c - this.position); if (dist < bestDist) { bestDist = dist; best = c; } });
    this.position = best;
    this.active = realIdx;
    this.render();
    clearTimeout(this._normTimer);
    this._normTimer = setTimeout(() => this.normalizeInstant(), 520);
  }

  // After the visible snap-to-active animation finishes, silently
  // teleport position by ±n if it's sitting in "clone territory" —
  // invisible to the eye since clones are pixel-identical to the
  // real card they represent. This is what makes the loop infinite.
  normalizeInstant() {
    if (!this.loop) return;
    const { K, n } = this;
    let shifted = false;
    if (this.position < K) { this.position += n; shifted = true; }
    else if (this.position >= K + n) { this.position -= n; shifted = true; }
    if (shifted) {
      this.slides.forEach((s) => { s.style.transition = 'none'; });
      this.render();
      void this.root.offsetWidth;
      requestAnimationFrame(() => { this.slides.forEach((s) => { s.style.transition = ''; }); });
    }
  }

  bindDragSource(el, pxPerStep) {
    let dragging = false, captured = false, startX = 0, startY = 0, startPos = 0, moved = false, downSlide = null, startTime = 0;
    const DIRECTION_THRESHOLD = 6; // px of movement before we decide scroll vs drag intent

    el.addEventListener('pointerdown', (e) => {
      dragging = true; captured = false; moved = false;
      startX = e.clientX; startY = e.clientY; startPos = this.position;
      startTime = Date.now();
      downSlide = e.target.closest ? e.target.closest('.slide') : null;
      // Deliberately do NOT capture the pointer yet — we don't know if this is a
      // vertical scroll, a horizontal drag, or a tap/long-press until there's some
      // movement. Capturing too early is what was blocking native scroll and the
      // native long-press context menu on touch devices.
    });

    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!captured) {
        if (Math.abs(dx) < DIRECTION_THRESHOLD && Math.abs(dy) < DIRECTION_THRESHOLD) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          // Vertical intent — this is a page scroll, not a carousel drag. Bail out
          // entirely and let the browser handle it natively.
          dragging = false;
          return;
        }
        // Horizontal intent confirmed — now, and only now, take over the gesture.
        captured = true;
        this.root.classList.add('dragging');
        if (this.dotsWrap) this.dotsWrap.classList.add('dragging');
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
      }

      moved = true;
      this.position = startPos - dx / pxPerStep;
      // keep position inside the safe render window at all times, even mid-drag,
      // so a long or fast continuous drag never outruns the rendered card buffer
      if (this.loop) {
        const { K, n } = this;
        while (this.position < K) { this.position += n; startPos += n; }
        while (this.position >= K + n) { this.position -= n; startPos -= n; }
      }
      this.render();
    });

    const end = (isCancel) => {
      if (!dragging) return;
      dragging = false;
      this.root.classList.remove('dragging');
      if (this.dotsWrap) this.dotsWrap.classList.remove('dragging');
      const elapsed = Date.now() - startTime;

      if (isCancel) {
        // The browser took the gesture over (native scroll, long-press menu, etc.)
        // — never treat this as a tap or let a click through.
        this._suppressClick = true;
        if (captured) this.settle();
        downSlide = null;
        return;
      }
      if (!moved && downSlide && elapsed < 600) {
        // A genuine quick tap with no movement. A held-but-not-moved touch past
        // 600ms is treated as a long-press attempt, not a tap, so it won't
        // hijack the browser's own context menu (handled by the `else` below).
        const realIdx = parseInt(downSlide.dataset.real, 10);
        if (realIdx === this.active) {
          // tapping the already-centered card — let the native click through
          this._suppressClick = false;
        } else {
          // tapping a side card — bring it to center only, never navigate
          this._suppressClick = true;
          this.setActiveReal(realIdx);
        }
      } else {
        this._suppressClick = true;
        if (captured) this.settle();
      }
      downSlide = null;
    };
    el.addEventListener('pointerup', () => end(false));
    el.addEventListener('pointercancel', () => end(true));
    el.addEventListener('pointerleave', () => { if (dragging && captured) end(false); });
  }
}
