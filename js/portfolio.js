/* ==========================================================================
   Harris Kampourakis — Portfolio 2026 · interactions & motion
   Requires (optional): GSAP 3 + ScrollTrigger, Lenis. Degrades gracefully.
   ========================================================================== */
(function () {
  'use strict';

  var body = document.body;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined';
  var hasST = hasGsap && typeof window.ScrollTrigger !== 'undefined';
  var hasLenis = typeof window.Lenis !== 'undefined';
  var isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  var motion = hasGsap && !reduce;

  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Year ---------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Smooth scroll (Lenis) ---------- */
  var lenis = null;
  if (hasLenis && !reduce) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    if (hasST) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var rafLenis = function (t) { lenis.raf(t); requestAnimationFrame(rafLenis); };
      requestAnimationFrame(rafLenis);
    }
    lenis.stop();
  }

  function scrollToTarget(hash) {
    var target = hash === '#top' ? 0 : $(hash);
    if (target === null) return;
    if (lenis) {
      lenis.scrollTo(target, { offset: hash === '#top' ? 0 : -72, duration: 1.4, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    } else if (target === 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      var y = target.getBoundingClientRect().top + window.pageYOffset - 72;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  $$('[data-scroll]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var hash = a.getAttribute('href');
      if (!hash || hash.charAt(0) !== '#') return;
      e.preventDefault();
      closeMenu();
      scrollToTarget(hash);
      if (history.replaceState) history.replaceState(null, '', hash === '#top' ? ' ' : hash);
    });
  });

  /* ---------- Mobile menu ---------- */
  var menuToggle = $('#menuToggle');
  var mobileMenu = $('#mobileMenu');
  function openMenu() {
    body.classList.add('menu-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop(); else body.style.overflow = 'hidden';
  }
  function closeMenu() {
    if (!body.classList.contains('menu-open')) return;
    body.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start(); else body.style.overflow = '';
  }
  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      body.classList.contains('menu-open') ? closeMenu() : openMenu();
    });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Header: scrolled / hide on scroll down ---------- */
  var header = $('#siteHeader');
  var progress = $('#progressBar');
  var lastY = 0;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) {
      header.classList.toggle('is-scrolled', y > 40);
    }
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Split text into words (keeps <em>/<strong>) ---------- */
  function wrapWords(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var parts = child.textContent.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'w';
          var wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = p;
          w.appendChild(wi); frag.appendChild(w);
        });
        child.parentNode.replaceChild(frag, child);
      } else if (child.nodeType === 1) {
        wrapWords(child);
      }
    });
  }

  /* ---------- Static fallback (no GSAP or reduced motion) ---------- */
  function staticState() {
    body.classList.remove('is-loading');
    var pre = $('#preloader'); if (pre) pre.parentNode.removeChild(pre);
    var photo = $('#heroPhoto'); if (photo) { photo.style.clipPath = 'none'; var im = photo.querySelector('img'); if (im) im.style.transform = 'none'; }
    $$('.skill').forEach(function (s) {
      var f = s.querySelector('.skill__fill'); if (f) f.style.transform = 'none';
      var l = s.querySelector('.skill__pct'); if (l) l.textContent = s.getAttribute('data-skill') + '%';
    });
    $$('.timeline__line').forEach(function (l) { l.style.transform = 'none'; });
    $$('[data-count]').forEach(function (c) { c.textContent = c.getAttribute('data-count'); });
    if (lenis) lenis.start();
  }

  /* ---------- Preloader + hero intro ---------- */
  var preloader = $('#preloader');
  var heroPhoto = $('#heroPhoto');

  function heroIntro() {
    body.classList.remove('is-loading');
    if (lenis) lenis.start();
    if (!motion) { staticState(); return; }

    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.from('[data-hero="line"]', { yPercent: 150, duration: 1.3, stagger: 0.14 }, 0);
    if (heroPhoto) {
      gsap.set(heroPhoto, { clipPath: 'inset(100% 0% 0% 0% round 18px)' });
      tl.to(heroPhoto, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.5, ease: 'power4.inOut' }, 0.15)
        .to(heroPhoto.querySelector('img'), { scale: 1, duration: 2, ease: 'power3.out' }, 0.15);
    }
    tl.from('[data-hero="fade"]', { y: 28, opacity: 0, duration: 1, stagger: 0.1 }, 0.55)
      .from('#siteHeader .container', { y: -24, opacity: 0, duration: 0.9, clearProps: 'all' }, 0.7)
      .from('.marquee', { opacity: 0, y: 24, duration: 0.9 }, 0.9);
  }

  if (!motion) {
    staticState();
  } else if (preloader) {
    var count = { v: 0 };
    var countEl = $('#preCount');
    var ptl = gsap.timeline({ onComplete: function () { preloader.style.display = 'none'; } });
    ptl.to('.preloader__name .li', { y: 0, duration: 1.1, stagger: 0.12, ease: 'power4.out' }, 0.1)
      .to(count, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: function () { if (countEl) countEl.textContent = Math.round(count.v); } }, 0)
      .to('#preLine', { scaleX: 1, duration: 1.7, ease: 'power2.inOut' }, 0)
      .to('.preloader__name .li', { y: '-150%', duration: 0.7, stagger: 0.06, ease: 'power3.in' }, '+=0.15')
      .to('.preloader__top, .preloader__bottom', { opacity: 0, duration: 0.4 }, '<')
      .to(preloader, { yPercent: -100, duration: 1, ease: 'power4.inOut', onStart: heroIntro }, '-=0.15');
  } else {
    heroIntro();
  }

  /* ---------- Scroll-driven motion ---------- */
  if (motion && hasST) {

    // Hero parallax
    if (heroPhoto) {
      gsap.to(heroPhoto.querySelector('img'), {
        yPercent: 12, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
    gsap.to('.hero__content', {
      y: -70, opacity: 0.25, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '80% top', scrub: true }
    });

    // Generic reveal
    $$('[data-reveal]').forEach(function (el) {
      gsap.from(el, {
        y: 44, opacity: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    // Word reveal headings
    $$('[data-split]').forEach(function (el) {
      wrapWords(el);
      gsap.from(el.querySelectorAll('.wi'), {
        yPercent: 150, duration: 1.1, ease: 'power4.out', stagger: 0.035,
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
    });

    // Counters
    $$('[data-count]').forEach(function (el) {
      var to = parseFloat(el.getAttribute('data-count')) || 0;
      var o = { v: 0 };
      gsap.to(o, {
        v: to, duration: 1.8, ease: 'power2.out',
        onUpdate: function () { el.textContent = Math.round(o.v); },
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      });
    });

    // Skills
    $$('.skill').forEach(function (el, i) {
      var pct = parseFloat(el.getAttribute('data-skill')) || 0;
      var fill = el.querySelector('.skill__fill');
      var lbl = el.querySelector('.skill__pct');
      var o = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: 'top 86%', once: true,
        onEnter: function () {
          gsap.to(fill, { scaleX: 1, duration: 1.5, ease: 'power3.out', delay: i * 0.06 });
          gsap.to(o, { v: pct, duration: 1.5, ease: 'power3.out', delay: i * 0.06, onUpdate: function () { lbl.textContent = Math.round(o.v) + '%'; } });
        }
      });
    });

    // Timeline lines
    $$('[data-timeline]').forEach(function (tl) {
      var line = tl.querySelector('.timeline__line');
      if (!line) return;
      gsap.to(line, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: tl, start: 'top 80%', end: 'bottom 55%', scrub: 0.6 }
      });
    });
  }

  /* ---------- Work grid: reveal, filters, load more ---------- */
  var cards = $$('[data-work]');
  var loadMoreBtn = $('#loadMore');
  var workMore = $('#workMore');
  var extrasShown = false;
  var INITIAL_VISIBLE = 10; // cards shown before "Load more"

  // First N cards visible, the rest behind "Load more" (no need to set is-extra in the HTML)
  cards.forEach(function (c, i) { c.classList.toggle('is-extra', i >= INITIAL_VISIBLE); });

  // Filter counters computed from the cards
  $$('.filter').forEach(function (btn) {
    var cat = btn.getAttribute('data-cat') || btn.getAttribute('data-filter');
    var n = cat === 'all' ? cards.length : cards.filter(function (c) { return (c.getAttribute('data-cat') || '').split(/\s+/).indexOf(cat) !== -1; }).length;
    var sup = btn.querySelector('sup');
    if (sup) sup.textContent = n;
  });
  function revealCard(card) {
    if (card._revealed) return;
    card._revealed = true;
    if (!(motion && hasST)) return;
    var media = card.querySelector('.work__media');
    var bodyEl = card.querySelector('.work__body');
    var tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 90%', once: true } });
    tl.from(media, { clipPath: 'inset(0% 0% 100% 0% round 18px)', duration: 1.2, ease: 'power4.inOut' }, 0)
      .from(media.querySelector('img'), { scale: 1.25, duration: 1.6, ease: 'power3.out', clearProps: 'transform' }, 0)
      .from(bodyEl, { y: 20, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.5);
  }

  cards.forEach(function (c) { if (!c.classList.contains('is-extra')) revealCard(c); });

  function showExtras() {
    if (extrasShown) return;
    extrasShown = true;
    cards.forEach(function (c) { c.classList.remove('is-extra'); });
    if (workMore) workMore.classList.add('is-done');
    if (hasST) ScrollTrigger.refresh();
    cards.forEach(revealCard);
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', function () {
      var first = $('.work.is-extra');
      showExtras();
      if (first) setTimeout(function () { scrollToTarget('#' + (first.id || (first.id = 'work-extra-first'))); }, 50);
    });
  }

  var filterBtns = $$('.filter');
  var grid = $('#workGrid');
  function applyFilter(cat) {
    cards.forEach(function (c) {
      var cats = (c.getAttribute('data-cat') || '').split(/\s+/);
      var match = cat === 'all' || cats.indexOf(cat) !== -1;
      c.classList.toggle('is-hidden', !match);
    });
    if (cat !== 'all') {
      cards.forEach(function (c) { c.classList.remove('is-extra'); });
      if (workMore) workMore.classList.add('is-done');
    } else if (!extrasShown) {
      cards.forEach(function (c, i) { if (i >= INITIAL_VISIBLE) c.classList.add('is-extra'); });
      if (workMore) workMore.classList.remove('is-done');
    }
    cards.forEach(function (c) { if (!c.classList.contains('is-hidden') && !c.classList.contains('is-extra')) revealCard(c); });
    if (hasST) ScrollTrigger.refresh();
  }
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.classList.contains('is-active')) return;
      filterBtns.forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      var cat = btn.getAttribute('data-filter');
      if (motion && grid) {
        gsap.to(grid, { opacity: 0, y: 14, duration: 0.3, ease: 'power2.in', onComplete: function () {
          applyFilter(cat);
          gsap.to(grid, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' });
        } });
      } else {
        applyFilter(cat);
      }
    });
  });

  /* ---------- Active nav link ---------- */
  var navLinks = $$('#nav a');
  var sections = ['about', 'services', 'skills', 'education', 'experience', 'work', 'contact'];
  function setActive(id) {
    navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + id); });
  }
  if (hasST) {
    sections.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el, start: 'top 45%', end: 'bottom 45%',
        onToggle: function (self) { if (self.isActive) setActive(id); }
      });
    });
  } else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    sections.forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }



  /* ---------- Service card glow follows cursor ---------- */
  $$('[data-tilt]').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Refresh after fonts / images ---------- */
  if (hasST) {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }
})();
