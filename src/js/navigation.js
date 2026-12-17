(function () {
  'use strict';
  const App = (window.App = window.App || {});

  /* Navigasi diturunkan dari DOM: setiap <section class="scene"> di dalam
     <main> otomatis menjadi satu titik navigasi. Label diambil dari
     data-nav, lalu .scene__label (tanpa nomor chapter), lalu id.
     Tidak ada daftar section hardcoded lagi. */
  function collectSections() {
    const main = document.getElementById('main');
    if (!main) return [];

    return Array.prototype.slice
      .call(main.querySelectorAll(':scope > section.scene[id]'))
      .map(function (el) {
        const labelEl = el.querySelector('.scene__label');
        let label = el.getAttribute('data-nav');

        if (!label && labelEl) {
          const clone = labelEl.cloneNode(true);
          const num = clone.querySelector('span');
          if (num) num.remove();
          label = clone.textContent.replace(/\s+/g, ' ').trim();
        }

        return { id: el.id, el: el, label: label || el.id };
      });
  }

  /* =========================================================
     SMOOTH SCROLL YANG AMAN UNTUK SCROLLTRIGGER
     `window.scrollTo({ behavior: 'smooth' })` bisa dibatalkan di
     tengah jalan ketika ScrollTrigger melakukan refresh (halaman
     berhenti di posisi acak). Animasi rAF ini menulis posisi
     setiap frame, sehingga refresh tidak menghentikannya.
     Dibatalkan bila pengguna menggulir / menekan tombol sendiri.
     ========================================================= */
  let scrollRaf = null;

  function cancelSmoothScroll() {
    if (scrollRaf) cancelAnimationFrame(scrollRaf);
    scrollRaf = null;
  }

  App.scrollToY = function (y) {
    cancelSmoothScroll();

    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const target = Math.max(0, Math.min(max, y));
    const start = window.pageYOffset;
    const dist = target - start;

    if (App.prefersReducedMotion() || Math.abs(dist) < 2) {
      window.scrollTo(0, target);
      return;
    }

    const duration = Math.min(1300, 520 + Math.abs(dist) * 0.06);
    const t0 = performance.now();
    const ease = function (t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      window.scrollTo(0, start + dist * ease(p));
      if (p < 1) {
        scrollRaf = requestAnimationFrame(step);
      } else {
        scrollRaf = null;
        window.scrollTo(0, target);
      }
    }
    scrollRaf = requestAnimationFrame(step);
  };

  App.initNavigation = function () {
    const nav = document.getElementById('dotNav');
    const fill = document.getElementById('progressFill');
    const cue = document.getElementById('scrollCue');
    const backTop = document.getElementById('backTop');
    const sections = collectSections();
    const dots = [];

    /* ---- Build dots ---- */
    if (nav && sections.length) {
      nav.innerHTML = '';
      sections.forEach(function (s) {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', s.label);
        b.title = s.label;
        b.addEventListener('click', function () { scrollToId(s.id); });
        nav.appendChild(b);
        dots.push(b);
      });
    } else if (nav) {
      nav.hidden = true;
    }

    function scrollToId(id) {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.pageYOffset;
      App.scrollToY(top);
    }

    /* Gulir manual pengguna membatalkan animasi yang sedang berjalan. */
    ['wheel', 'touchstart'].forEach(function (evt) {
      window.addEventListener(evt, cancelSmoothScroll, { passive: true });
    });
    window.addEventListener('keydown', function (e) {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].indexOf(e.key) !== -1) {
        cancelSmoothScroll();
      }
    });

    /* ---- Active section ---- */
    if ('IntersectionObserver' in window && dots.length) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const idx = sections.findIndex(function (s) { return s.id === entry.target.id; });
          if (idx < 0) return;
          dots.forEach(function (d, i) {
            const active = i === idx;
            d.classList.toggle('is-active', active);
            if (active) d.setAttribute('aria-current', 'true');
            else d.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

      sections.forEach(function (s) { io.observe(s.el); });
    }

    /* ---- Progress bar ---- */
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        const doc = document.documentElement;
        const h = doc.scrollHeight - window.innerHeight;
        const p = h > 0 ? (window.pageYOffset / h) * 100 : 0;
        if (fill) fill.style.width = Math.min(100, Math.max(0, p)) + '%';
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    /* ---- Scroll cue ---- */
    if (cue) {
      cue.addEventListener('click', function () {
        const next = sections[1] || sections[0];
        if (next) scrollToId(next.id);
      });
    }

    /* ---- Back to beginning ---- */
    if (backTop) {
      backTop.addEventListener('click', function () { App.scrollToY(0); });
    }

    App.scrollToId = scrollToId;
  };
})();
