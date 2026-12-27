(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const body = document.body;
  const root = document.documentElement;

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const HAS_GSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const HAS_LENIS = typeof window.Lenis !== 'undefined';
  const motion = HAS_GSAP && !RM;

  root.classList.remove('no-js');
  root.classList.toggle('motion', motion);
  if (HAS_GSAP) gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (motion && HAS_LENIS) {
    lenis = new Lenis({ lerp: 0.085 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const lockScroll = (on) => {
    body.classList.toggle('lock', on);
    if (lenis) on ? lenis.stop() : lenis.start();
  };

  const scrollToHref = (href) => {
    if (href === '#top') {
      lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
      return;
    }
    const el = $(href);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0 });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  };

  /* ---------- menu ---------- */
  const menuBtn = $('#mb');
  const setMenu = (open) => {
    body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    lockScroll(open);
  };
  menuBtn.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  $$('#menu a, .pill a').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      setMenu(false);
      scrollToHref(a.getAttribute('href'));
    });
  });

  /* ---------- lightbox (plain JS) ---------- */
  const lb = $('#lb');
  const lbImg = $('img', lb);
  const lbCount = $('#lc');
  const lbClose = $('.x', lb);
  let items = [];
  let idx = 0;
  let lastFocus = null;

  const showAt = (i) => {
    if (!items.length) return;
    idx = (i + items.length) % items.length;
    const item = items[idx];
    lbImg.classList.add('fade');
    lbImg.onload = () => lbImg.classList.remove('fade');
    lbImg.alt = item.alt;
    lbImg.src = item.src;
    if (lbImg.complete && lbImg.naturalWidth) lbImg.classList.remove('fade');
    lbCount.textContent = `${idx + 1} / ${items.length}`;
  };

  const openLB = (list, i) => {
    items = list;
    lastFocus = document.activeElement;
    lb.classList.add('on');
    lb.setAttribute('aria-hidden', 'false');
    lockScroll(true);
    showAt(i);
    lbClose.focus({ preventScroll: true });
  };

  const closeLB = () => {
    lb.classList.remove('on');
    lb.setAttribute('aria-hidden', 'true');
    lockScroll(false);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };

  const photoItem = (p) => ({ src: 'images/full/' + p.f, alt: `${p.c} photograph by Muhammad Ansar` });

  lbClose.addEventListener('click', closeLB);
  $('.pv', lb).addEventListener('click', () => showAt(idx - 1));
  $('.nx', lb).addEventListener('click', () => showAt(idx + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLB(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lb.classList.contains('on')) closeLB();
      else if (body.classList.contains('menu-open')) setMenu(false);
      return;
    }
    if (!lb.classList.contains('on')) return;
    if (e.key === 'ArrowLeft') showAt(idx - 1);
    if (e.key === 'ArrowRight') showAt(idx + 1);
  });
  let touchX = null;
  lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50) showAt(idx + (dx < 0 ? 1 : -1));
  });

  /* works + portraits open the full photo set at the matching image */
  $$('[data-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = $('img', btn).getAttribute('src').split('/').pop();
      const i = Math.max(0, PHOTOS.findIndex((p) => p.f === name));
      openLB(PHOTOS.map(photoItem), i);
    });
  });

  /* design pieces open the design set */
  const designBtns = $$('[data-full]');
  designBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      const list = designBtns.map((b) => ({ src: b.dataset.full, alt: $('img', b).alt }));
      openLB(list, i);
    });
  });

  /* ---------- gallery with filters ---------- */
  const mas = $('#mas');
  const fl = $('#fl');
  const countEl = $('#n');
  const cats = ['All', ...new Set(PHOTOS.map((p) => p.c))];
  let list = PHOTOS;
  if (countEl) countEl.textContent = `(${PHOTOS.length})`;

  const renderGallery = () => {
    mas.textContent = '';
    const frag = document.createDocumentFragment();
    list.forEach((p, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ph';
      btn.setAttribute('aria-label', `Open ${p.c} photo ${i + 1} of ${list.length}`);
      const img = new Image();
      img.src = 'images/thumb/' + p.f;
      img.width = p.w;
      img.height = p.h;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = `${p.c} photograph by Muhammad Ansar`;
      btn.append(img);
      btn.addEventListener('click', () => openLB(list.map(photoItem), i));
      frag.append(btn);
    });
    mas.append(frag);
    if (motion) {
      gsap.fromTo($$('.ph', mas), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.02, ease: 'power2.out', clearProps: 'transform' });
    }
    if (HAS_GSAP) ScrollTrigger.refresh();
  };

  cats.forEach((cat, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = cat;
    b.setAttribute('aria-pressed', String(i === 0));
    if (i === 0) b.classList.add('on');
    b.addEventListener('click', () => {
      $$('button', fl).forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('on');
      b.setAttribute('aria-pressed', 'true');
      list = cat === 'All' ? PHOTOS : PHOTOS.filter((p) => p.c === cat);
      renderGallery();
    });
    fl.append(b);
  });
  renderGallery();

  /* ---------- custom cursor (fine pointers only) ---------- */
  const cur = $('#cur');
  if (motion && FINE) {
    let mx = 0, my = 0, cx = 0, cy = 0;
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; });
    gsap.ticker.add(() => {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cur.style.transform = `translate(${cx}px,${cy}px)`;
    });
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest('[data-cur], button, a');
      cur.classList.toggle('on', !!t);
    });
  } else if (cur) {
    cur.remove();
  }

  /* ==========================================================================
     GSAP motion (only when the library loaded and motion is allowed)
     ========================================================================== */
  if (!motion) {
    $('#load').style.display = 'none';
    return;
  }

  /* loader, then hero intro */
  const load = $('#load');
  const cnt = $('#cnt');
  const counter = { v: 0 };
  const intro = gsap.timeline({ paused: true })
    .to(load, { yPercent: -100, duration: 0.9, ease: 'power4.inOut', onComplete: () => { load.style.display = 'none'; } })
    .to('#ttl span', { y: 0, duration: 1.1, stagger: 0.12, ease: 'power4.out' }, '-=0.3')
    .from('.h1i', { scale: 1.2, duration: 1.8, ease: 'power3.out' }, '<');

  gsap.to(counter, {
    v: 100,
    duration: 1.4,
    ease: 'power2.inOut',
    onUpdate: () => { cnt.textContent = String(Math.round(counter.v)); },
    onComplete: () => intro.play(),
  });

  /* hero: diamond reveal on scroll, pinned */
  gsap.timeline({
    scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=120%', scrub: 0.6, pin: true },
  })
    .to('.h2i', { clipPath: 'polygon(50% -60%,160% 50%,50% 160%,-60% 50%)', ease: 'none' }, 0)
    .to('.art', { rotate: 90, scale: 1.4, ease: 'none' }, 0)
    .to('#ttl', { scale: 1.15, opacity: 0.2, ease: 'none' }, 0);

  /* works: clip reveal + parallax */
  $$('.w').forEach((w) => {
    const img = $('img', w);
    gsap.fromTo(w,
      { clipPath: 'inset(18% 12% 18% 12%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: w, start: 'top 95%', end: 'top 35%', scrub: true } });
    gsap.fromTo(img,
      { scale: 1.25, yPercent: -8 },
      { scale: 1, yPercent: 8, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* background turns dark from services onward */
  ScrollTrigger.create({
    trigger: '#services',
    start: 'top 70%',
    end: 'top 20%',
    scrub: true,
    animation: gsap.to(body, { backgroundColor: '#1f2223', color: '#f2f2f0', ease: 'none' }),
  });

  /* sticky service cards recede as the next one arrives */
  const cards = $$('.card');
  cards.forEach((card, i) => {
    if (i === cards.length - 1) return;
    gsap.to(card, {
      scale: 0.93,
      ease: 'none',
      scrollTrigger: { trigger: cards[i + 1], start: 'top 70%', end: 'top 12%', scrub: true },
    });
  });

  /* corner micro text swaps per section */
  const corners = $$('.c');
  let lastCorner = '';
  const swapCorners = (text) => {
    if (text === lastCorner) return;
    lastCorner = text;
    const parts = text.split('|');
    gsap.to(corners, {
      opacity: 0,
      duration: 0.2,
      overwrite: true,
      onComplete: () => {
        corners.forEach((el, i) => { el.textContent = parts[i] || ''; });
        gsap.to(corners, { opacity: 1, duration: 0.4 });
      },
    });
  };
  $$('[data-c]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => { if (self.isActive) swapCorners(sec.dataset.c); },
    });
  });

  /* scroll reveals for content blocks */
  const reveal = (selector) => {
    const els = $$(selector);
    if (!els.length) return;
    els.forEach((el) => el.classList.add('ri'));
    ScrollTrigger.batch(els, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => gsap.to(batch, {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.12,
        clearProps: 'transform',
      }),
    });
  };
  reveal('.pics img');
  reveal('.pf');
  reveal('.pc');
  reveal('.cc');
  reveal('.dg');
  reveal('.logo-card');
  reveal('.ad-card');
  reveal('.step-card');

  /* footer wordmark rises as the footer enters */
  gsap.from('.big', {
    yPercent: 60,
    ease: 'none',
    scrollTrigger: { trigger: '#contact', start: 'top 40%', end: 'bottom bottom', scrub: true },
  });

  /* refresh trigger positions once images have loaded */
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
