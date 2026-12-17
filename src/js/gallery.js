(function () {
  'use strict';
  const App = (window.App = window.App || {});

  const ROTATIONS = [-2.4, 1.8, -1.2, 2.6, -1.8, 1.2, -2.2, 1.6, -1.4];
  const RATIOS = ['4 / 5', '1 / 1', '3 / 4', '4 / 5', '1 / 1', '3 / 4', '4 / 5', '1 / 1', '3 / 4'];

  App.initGallery = function (photos) {
    const gallery = document.getElementById('gallery');
    if (!gallery) return;
    const list = Array.isArray(photos) ? photos : [];
    gallery.innerHTML = '';

    list.forEach(function (photo, i) {
      const fig = document.createElement('figure');
      fig.className = 'gal-item';
      fig.style.setProperty('--rot', (ROTATIONS[i % ROTATIONS.length]) + 'deg');
      fig.style.setProperty('--ar', RATIOS[i % RATIOS.length]);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gal-item__inner';
      btn.setAttribute('aria-label', 'Perbesar foto: ' + (photo.caption || photo.alt || 'foto'));

      const img = App.createImage(photo.src, photo.alt || photo.caption || 'Kenangan', 'gal-item__img', i);
      img.style.aspectRatio = RATIOS[i % RATIOS.length];
      btn.appendChild(img);

      const cap = document.createElement('figcaption');
      cap.className = 'gal-item__cap';
      cap.textContent = photo.caption || '';

      fig.appendChild(btn);
      if (photo.caption) fig.appendChild(cap);

      btn.addEventListener('click', function () { open(i, btn); });
      gallery.appendChild(fig);
    });

    /* ---------------- LIGHTBOX ---------------- */
    const box = document.getElementById('lightbox');
    const lbImg = document.getElementById('lbImg');
    const lbCap = document.getElementById('lbCap');
    const btnClose = document.getElementById('lbClose');
    const btnPrev = document.getElementById('lbPrev');
    const btnNext = document.getElementById('lbNext');
    if (!box) return;

    let current = 0;
    let lastFocus = null;

    function render(i) {
      const p = list[i];
      if (!p) return;
      App.fillImage(lbImg, p.src, p.alt || p.caption || 'Kenangan', i);
      if (lbCap) lbCap.textContent = p.caption || '';
      current = i;
    }

    const site = document.getElementById('site');

    function open(i, trigger) {
      lastFocus = trigger || document.activeElement;
      render(i);
      box.hidden = false;
      /* Konten di belakang dialog dijadikan inert: fokus keyboard dan
         pembaca layar tidak bisa masuk ke halaman utama selama lightbox
         terbuka. */
      if (site) site.setAttribute('inert', '');
      if (App.lockScroll) App.lockScroll();
      else document.body.classList.add('is-scroll-locked');
      if (btnClose) btnClose.focus();
    }

    function close() {
      box.hidden = true;
      if (site) site.removeAttribute('inert');
      if (App.unlockScroll) App.unlockScroll();
      else document.body.classList.remove('is-scroll-locked');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      lastFocus = null;
    }

    function next() { if (list.length) render((current + 1) % list.length); }
    function prev() { if (list.length) render((current - 1 + list.length) % list.length); }

    if (btnClose) btnClose.addEventListener('click', close);
    if (btnNext) btnNext.addEventListener('click', next);
    if (btnPrev) btnPrev.addEventListener('click', prev);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });

    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'ArrowRight') { next(); return; }
      if (e.key === 'ArrowLeft') { prev(); return; }

      /* Focus trap sederhana: Tab hanya berputar di dalam dialog. */
      if (e.key === 'Tab') {
        const focusables = [btnClose, btnPrev, btnNext].filter(function (el) {
          return el && !el.disabled && el.offsetParent !== null;
        });
        if (!focusables.length) { e.preventDefault(); return; }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        } else if (!box.contains(document.activeElement)) {
          e.preventDefault(); first.focus();
        }
      }
    });

    /* swipe pada mobile */
    let startX = 0;
    box.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 60) { dx > 0 ? prev() : next(); }
    }, { passive: true });
  };
})();
