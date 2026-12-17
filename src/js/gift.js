/* =========================================================
   GIFT SURPRISE — layar kejutan sebelum Opening Cover
   Alur: Gift Screen → animasi buka kotak → Opening Cover.
   - Memakai GSAP yang sudah dimuat di index.html (tanpa library baru).
   - Musik mulai pada interaksi pertama (ketukan pada kotak / tombol),
     lalu kontrol play/pause yang sudah ada tetap dipakai di dalam situs.
   - Scroll tetap terkunci oleh kelas awal html/body.is-scroll-locked
     sampai tombol "Open Your Surprise" di Opening Cover ditekan
     (main.js → App.resetScrollLock). gift.js tidak membuka kunci itu.
   - Bila GSAP gagal dimuat atau prefers-reduced-motion aktif,
     layar hadiah langsung beralih ke Opening Cover tanpa animasi.
   ========================================================= */
(function () {
  'use strict';

  var App = (window.App = window.App || {});

  var gift = null;
  var cover = null;
  var box = null;
  var cta = null;
  var inner = null;
  var flash = null;
  var fx = null;

  var OPENING = false;
  var DONE = false;
  var fxState = { raf: null, cancel: null };

  function reduce() {
    if (typeof App.prefersReducedMotion === 'function') return App.prefersReducedMotion();
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* Musik boleh mulai setelah interaksi pertama pengunjung. */
  function startMusic() {
    if (App.music && typeof App.music.play === 'function') {
      try { App.music.play(); } catch (err) { /* musik opsional */ }
    }
  }

  function focusOpenButton() {
    var openBtn = document.getElementById('openBtn');
    if (!openBtn) return;
    try { openBtn.focus({ preventScroll: true }); }
    catch (err) { openBtn.focus(); }
  }

  function hideGift() {
    if (!gift) return;
    gift.hidden = true;
    gift.setAttribute('aria-hidden', 'true');
  }

  function revealCoverInstant() {
    if (cover) {
      cover.classList.remove('is-pending');
      cover.removeAttribute('inert');
      cover.removeAttribute('aria-hidden');
      cover.style.opacity = '';
    }
    hideGift();
    focusOpenButton();
  }

  /* =========================================================
     CONFETTI + KELOPAK (canvas sementara di atas layar hadiah)
     ========================================================= */
  function stopFx() {
    if (typeof fxState.cancel === 'function') {
      try { fxState.cancel(); } catch (err) { /* abaikan */ }
    }
    fxState.cancel = null;
    fxState.raf = null;
  }

  function runFx() {
    if (!fx || !box || reduce()) return;
    var ctx = fx.getContext && fx.getContext('2d');
    if (!ctx) return;

    stopFx();

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth || document.documentElement.clientWidth || 1;
    var H = window.innerHeight || document.documentElement.clientHeight || 1;
    fx.width = Math.round(W * dpr);
    fx.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var rect = box.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height * 0.44;

    var confettiColors = ['#F3DFE1', '#D9A6AD', '#B4C2A6', '#E9EFE3', '#FBF9F4', '#EBC9A8'];
    var petalColors = ['#F3DFE1', '#D9A6AD', '#F7C9CF', '#E9EFE3'];
    var parts = [];
    var i;

    for (i = 0; i < 64; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      var sp = 5 + Math.random() * 9.5;
      parts.push({
        type: 'confetti',
        x: cx + (Math.random() - 0.5) * 34,
        y: cy + (Math.random() - 0.5) * 12,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2,
        w: 4 + Math.random() * 6,
        h: 6 + Math.random() * 8,
        rot: Math.random() * 6.283,
        vr: (Math.random() - 0.5) * 0.3,
        c: confettiColors[(Math.random() * confettiColors.length) | 0],
        sway: Math.random() * 6.283,
        life: 0,
        ttl: 140 + Math.random() * 60
      });
    }

    for (i = 0; i < 30; i++) {
      parts.push({
        type: 'petal',
        x: cx + (Math.random() - 0.5) * 120,
        y: cy + (Math.random() - 0.5) * 44,
        vx: (Math.random() - 0.5) * 3.2,
        vy: -1.4 - Math.random() * 3.1,
        s: 3.6 + Math.random() * 4,
        rot: Math.random() * 6.283,
        vr: (Math.random() - 0.5) * 0.08,
        c: petalColors[(Math.random() * petalColors.length) | 0],
        sway: Math.random() * 6.283,
        life: 0,
        ttl: 170 + Math.random() * 70
      });
    }

    var stopped = false;
    var last = performance.now();

    function frame(t) {
      if (stopped) return;
      var dt = Math.min((t - last) / 16.67, 3);
      last = t;
      ctx.clearRect(0, 0, W, H);

      var alive = false;

      for (var k = 0; k < parts.length; k++) {
        var p = parts[k];
        p.life += dt;
        if (p.life > p.ttl) continue;
        alive = true;

        if (p.type === 'confetti') {
          p.vy += 0.16 * dt;
          p.vx *= 0.992;
          p.x += (p.vx + Math.sin(p.life * 0.05 + p.sway) * 0.5) * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        } else {
          p.vy += 0.05 * dt;
          p.vx *= 0.994;
          p.x += (p.vx + Math.sin(p.life * 0.03 + p.sway) * 0.8) * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl) * 0.85;
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.s * 0.5, p.s, 0, 0, 6.283);
          ctx.fill();
          ctx.restore();
        }
      }

      if (alive) {
        fxState.raf = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, W, H);
        fxState.raf = null;
      }
    }

    fxState.cancel = function () {
      stopped = true;
      if (fxState.raf) cancelAnimationFrame(fxState.raf);
      fxState.raf = null;
      ctx.clearRect(0, 0, W, H);
    };

    fxState.raf = requestAnimationFrame(frame);
  }

  /* =========================================================
     ANIMASI BUKA HADIAH (GSAP)
     ========================================================= */
  function play() {
    if (OPENING || DONE || !gift) return;
    OPENING = true;

    /* Interaksi pertama → musik boleh mulai. */
    startMusic();

    if (box) box.disabled = true;
    if (cta) cta.disabled = true;

    var gsap = window.gsap;

    /* Fallback: tanpa GSAP / reduced motion → langsung ke Opening Cover. */
    if (!gsap || reduce()) {
      DONE = true;
      revealCoverInstant();
      return;
    }

    var frames = cover ? cover.querySelectorAll('.opening-frame') : [];

    /* Siapkan cover di belakang layar hadiah (belum terlihat). */
    gsap.set(cover, { opacity: 0 });
    gsap.set('.cover__content', { opacity: 0, y: 14 });
    if (frames.length) gsap.set(frames, { opacity: 0 });

    cover.classList.remove('is-pending');
    cover.removeAttribute('inert');
    cover.removeAttribute('aria-hidden');

    var tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: function () {
        DONE = true;
        hideGift();
        stopFx();
        gsap.set(cover, { clearProps: 'opacity' });
        gsap.set('.cover__content', { clearProps: 'opacity,transform' });
        if (frames.length) gsap.set(frames, { clearProps: 'opacity' });
        focusOpenButton();
      }
    });

    /* 1. Kotak bergerak sedikit (angkat + goyang halus). */
    tl.to(inner, { scale: 1.04, duration: 0.34, ease: 'power2.out' }, 0)
      .to(inner, { rotationZ: 3.2, duration: 0.11, ease: 'sine.inOut' }, 0.05)
      .to(inner, { rotationZ: -3.2, duration: 0.13, ease: 'sine.inOut' }, 0.16)
      .to(inner, { rotationZ: 2.2, duration: 0.12, ease: 'sine.inOut' }, 0.29)
      .to(inner, { rotationZ: -1.6, duration: 0.12, ease: 'sine.inOut' }, 0.41)
      .to(inner, { rotationZ: 0, duration: 0.16, ease: 'sine.out' }, 0.53)
      .to(cta, { opacity: 0, y: 12, duration: 0.38, ease: 'power2.in' }, 0.1);

    /* 2. Pita terlepas: simpul terangkat lalu pita meluncur keluar. */
    tl.to('.gift__bow', { y: -14, scale: 0.84, duration: 0.28, ease: 'power2.out' }, 0.4)
      .to('.gift__bow', { y: -48, x: 10, rotation: -18, opacity: 0, duration: 0.48, ease: 'power2.in' }, 0.66)
      .to('.gift__ribbon-v', {
        scaleY: 0.12, y: 30, opacity: 0, transformOrigin: '50% 100%',
        duration: 0.52, ease: 'power2.inOut'
      }, 0.48)
      .to('.gift__ribbon-h', {
        scaleX: 0.14, x: 36, opacity: 0, transformOrigin: '0% 50%',
        duration: 0.52, ease: 'power2.inOut'
      }, 0.6);

    /* 3. Cahaya lembut muncul dari dalam kotak. */
    tl.to('.gift__light', { opacity: 1, scale: 1.06, duration: 0.68, ease: 'power2.out' }, 0.9);

    /* 4. Tutup kotak terbuka dengan rotasi 3D. */
    tl.to('.gift__lid', {
      rotationX: -118, y: -8,
      duration: 0.98, ease: 'power3.inOut'
    }, 1.0)
      .to(inner, { y: -6, duration: 0.42, ease: 'power2.out' }, 1.0)
      .to(inner, { y: 0, duration: 0.52, ease: 'power2.inOut' }, 1.42)
      .to('.gift__light', { opacity: 0.72, scale: 1.24, duration: 0.8, ease: 'sine.inOut' }, 1.72);

    /* 5. Confetti dan kelopak bunga bergerak. */
    tl.add(function () { runFx(); }, 1.12);

    /* 6. Transisi cinematic menuju Opening Cover yang sudah ada. */
    tl.to(inner, { y: -16, scale: 0.97, duration: 0.55, ease: 'power2.inOut' }, 2.18)
      .to('.gift__ornaments', { opacity: 0.35, duration: 0.55, ease: 'power2.inOut' }, 2.18)
      .to(gift, { opacity: 0, duration: 0.95, ease: 'power2.inOut' }, 2.24)
      .to(cover, { opacity: 1, duration: 1.0, ease: 'power2.out' }, 2.28)
      .to(flash, { opacity: 0.92, duration: 0.3, ease: 'power2.out' }, 2.34)
      .to('.cover__bg-img', { scale: 1, duration: 1.7, ease: 'power3.out' }, 2.3)
      .to('.cover__content', { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out' }, 2.42)
      .to(flash, { opacity: 0, duration: 0.7, ease: 'power2.inOut' }, 2.68);

    if (frames.length) {
      tl.to(frames, {
        opacity: 1, duration: 1.0, stagger: 0.1, ease: 'power2.out'
      }, 2.5);
    }
  }

  /* =========================================================
     INIT
     ========================================================= */
  function initGift() {
    gift = document.getElementById('gift');
    cover = document.getElementById('cover');
    box = document.getElementById('giftBox');
    cta = document.getElementById('giftOpenBtn');
    inner = gift ? gift.querySelector('.gift__box-inner') : null;
    flash = document.getElementById('giftFlash');
    fx = document.getElementById('giftFx');

    if (!gift) {
      /* Tidak ada layar hadiah di DOM → pastikan cover tetap bisa tampil. */
      if (cover) {
        cover.classList.remove('is-pending');
        cover.removeAttribute('inert');
        cover.removeAttribute('aria-hidden');
      }
      window.__giftReady = true;
      return;
    }

    if (box) box.addEventListener('click', function (e) { e.preventDefault(); play(); });
    if (cta) cta.addEventListener('click', function (e) { e.preventDefault(); play(); });

    /* Keyboard: Enter / Spasi saat fokus tidak berada pada tombol lain. */
    document.addEventListener('keydown', function (e) {
      if (OPENING || DONE) return;
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (e.target && (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.tagName === 'INPUT')) return;
      if (gift.hidden) return;
      e.preventDefault();
      play();
    });

    window.__giftReady = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGift);
  } else {
    initGift();
  }
})();
