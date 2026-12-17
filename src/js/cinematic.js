/* =========================================================
   CINEMATIC LAYER — Matcha in Bloom
   Kode orisinil. Hanya terinspirasi pada level ide dari
   referensi (typewriter letter, scroll reveal, floating
   elements); tidak ada kode GitHub yang disalin.

   Tidak mengubah main.js: semua dipicu lewat pengamatan DOM
   (#site kehilangan atribut inert, #letterStage mendapat
   class is-open).
   ========================================================= */
(function () {
  'use strict';
  var App = (window.App = window.App || {});

  function reduce() {
    if (App.prefersReducedMotion) return App.prefersReducedMotion();
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* Jalankan cb setelah cover dibuka. */
  function whenSiteOpen(cb) {
    var site = document.getElementById('site');
    if (!site) return;
    if (!site.hasAttribute('inert')) { cb(); return; }
    var mo = new MutationObserver(function () {
      if (site.hasAttribute('inert')) return;
      mo.disconnect();
      cb();
    });
    mo.observe(site, { attributes: true, attributeFilter: ['inert'] });
  }

  /* ---------- 1. Surat: kata muncul satu per satu ---------- */
  function initLetterReveal() {
    var stage = document.getElementById('letterStage');
    if (!stage || reduce()) return;
    var started = false;

    var mo = new MutationObserver(function () {
      if (started || !stage.classList.contains('is-open')) return;
      started = true;
      mo.disconnect();

      var words = [];
      stage.querySelectorAll('#letterBody p').forEach(function (p) {
        var text = p.textContent;
        p.textContent = '';
        text.split(/(\s+)/).forEach(function (tok) {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { p.appendChild(document.createTextNode(tok)); return; }
          var s = document.createElement('span');
          s.className = 'cx-word';
          s.textContent = tok;
          p.appendChild(s);
          words.push(s);
        });
      });

      var step = Math.min(70, 7000 / Math.max(words.length, 1));
      words.forEach(function (w, i) { w.style.transitionDelay = (400 + i * step) + 'ms'; });

      requestAnimationFrame(function () {
        requestAnimationFrame(function () { stage.classList.add('cx-reading'); });
      });

      /* Ketuk kartu untuk menampilkan seluruh surat sekaligus. */
      var card = document.getElementById('letterCard');
      if (card) card.addEventListener('click', function () {
        words.forEach(function (w) { w.style.transitionDelay = '0ms'; });
      }, { once: true });
    });
    mo.observe(stage, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- 2. Penanda bab saat berpindah scene ---------- */
  function initChapterTag() {
    var scenes = document.querySelectorAll('.scene[data-nav]');
    if (!scenes.length || !('IntersectionObserver' in window)) return;

    var tag = document.createElement('p');
    tag.className = 'cx-chapter';
    tag.setAttribute('aria-hidden', 'true');
    tag.innerHTML = '<span class="cx-chapter__n"></span><span class="cx-chapter__t"></span>';
    document.body.appendChild(tag);

    var num = tag.firstChild;
    var title = tag.lastChild;
    var current = null;
    var timer = null;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || e.target === current) return;
        var label = e.target.querySelector('.scene__label span');
        if (!label) return; /* hero tidak memakai penanda */
        current = e.target;
        num.textContent = label.textContent;
        title.textContent = e.target.getAttribute('data-nav');
        tag.classList.add('is-on');
        clearTimeout(timer);
        timer = setTimeout(function () { tag.classList.remove('is-on'); }, 2600);
      });
    }, { threshold: 0.55 });

    scenes.forEach(function (s) { io.observe(s); });
  }

  /* ---------- 3. Parallax foto (property translate/scale, bebas konflik dengan GSAP) ---------- */
  function initParallax() {
    if (reduce() || !('IntersectionObserver' in window)) return;
    var imgs = Array.prototype.slice.call(
      document.querySelectorAll('.hero__img, .intro__img, .tl-item__img, .finale__media img')
    );
    if (!imgs.length) return;

    var visible = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target);
      });
    }, { rootMargin: '10% 0px' });

    imgs.forEach(function (img) {
      var parent = img.parentElement;
      if (parent && getComputedStyle(parent).overflow === 'visible') parent.style.overflow = 'hidden';
      img.style.scale = '1.12';
      io.observe(img);
    });

    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight;
      visible.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        var p = ((r.top + r.height / 2) - vh / 2) / vh;
        p = Math.max(-1, Math.min(1, p));
        img.style.translate = '0 ' + (p * -r.height * 0.05).toFixed(1) + 'px';
      });
    }
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  /* ---------- 4. Vignette + kelopak jatuh ---------- */
  function initPetals() {
    var vg = document.createElement('div');
    vg.className = 'cx-vignette';
    vg.setAttribute('aria-hidden', 'true');
    document.body.appendChild(vg);

    if (reduce()) return;
    var canvas = document.createElement('canvas');
    canvas.className = 'cx-petals';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var colors = ['#D9A6AD', '#F3DFE1', '#B4C2A6', '#E9EFE3'];
    var W = 0, H = 0;

    function size() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size, { passive: true });

    function make(fromTop) {
      return {
        x: Math.random() * W,
        y: fromTop ? -20 - Math.random() * H * 0.3 : Math.random() * H,
        s: 6 + Math.random() * 8,
        vy: 0.25 + Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 0.25,
        ph: Math.random() * 6.28,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.012,
        c: colors[(Math.random() * colors.length) | 0],
        a: 0.25 + Math.random() * 0.3
      };
    }

    var parts = [];
    var count = W < 700 ? 10 : 18;
    for (var i = 0; i < count; i++) parts.push(make(false));

    var raf = null;
    var last = performance.now();

    function frame(t) {
      var dt = Math.min((t - last) / 16.67, 3);
      last = t;
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p, idx) {
        p.ph += 0.012 * dt;
        p.x += (p.vx + Math.sin(p.ph) * 0.35) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y > H + 20 || p.x < -30 || p.x > W + 30) p = parts[idx] = make(true);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.a;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.s * 0.45, p.s, 0, 0, 6.283);
        ctx.fill();
        ctx.restore();
      });
      raf = requestAnimationFrame(frame);
    }

    /* Hemat baterai: berhenti saat tab tidak aktif. */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = null; }
      else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
    raf = requestAnimationFrame(frame);
  }

  /* ---------- Init ---------- */
  function init() {
    initLetterReveal();
    whenSiteOpen(function () {
      initChapterTag();
      initParallax();
      initPetals();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();