(function () {
  'use strict';
  const App = (window.App = window.App || {});

  /* ---------- Placeholder SVG generator ---------- */
  const PALETTES = [
    ['#E9EFE3', '#B4C2A6'],
    ['#F3DFE1', '#D9A6AD'],
    ['#FBF9F4', '#E9EFE3'],
    ['#E9EFE3', '#F3DFE1']
  ];

  App.placeholder = function (label, w, h, seed) {
    w = w || 800; h = h || 1000;
    const p = PALETTES[(seed || 0) % PALETTES.length];
    const text = String(label || 'Sira').replace(/[<>&"]/g, '');
    const halfW = w / 2;
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="' + p[0] + '"/><stop offset="100%" stop-color="' + p[1] + '"/>' +
        '</linearGradient></defs>' +
        '<rect width="100%" height="100%" fill="url(#g)"/>' +
        '<g fill="none" stroke="#405846" stroke-opacity="0.22" stroke-width="2" stroke-linecap="round">' +
          '<path d="M' + halfW + ' ' + (h * 0.66) + ' L' + halfW + ' ' + (h * 0.32) + '"/>' +
          '<path d="M' + halfW + ' ' + (h * 0.50) + ' c ' + (-w * 0.09) + ' 0 ' + (-w * 0.14) + ' ' + (-h * 0.05) + ' ' + (-w * 0.14) + ' ' + (-h * 0.11) +
                 ' c ' + (w * 0.08) + ' 0 ' + (w * 0.14) + ' ' + (h * 0.05) + ' ' + (w * 0.14) + ' ' + (h * 0.11) + ' z"/>' +
          '<path d="M' + halfW + ' ' + (h * 0.50) + ' c ' + (w * 0.09) + ' 0 ' + (w * 0.14) + ' ' + (-h * 0.05) + ' ' + (w * 0.14) + ' ' + (-h * 0.11) +
                 ' c ' + (-w * 0.08) + ' 0 ' + (-w * 0.14) + ' ' + (h * 0.05) + ' ' + (-w * 0.14) + ' ' + (h * 0.11) + ' z"/>' +
        '</g>' +
        '<text x="50%" y="' + (h * 0.80) + '" text-anchor="middle" font-family="Georgia, serif" ' +
          'font-size="' + Math.round(w * 0.05) + '" fill="#405846" fill-opacity="0.42" letter-spacing="2">' + text + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

  /* ---------- Image factory dengan fallback otomatis ---------- */
  App.createImage = function (src, alt, className, seed) {
    const img = document.createElement('img');
    img.alt = alt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    if (className) img.className = className;

    const fallback = function () {
      /* Beri jejak di console: tanpa ini, gambar yang gagal dimuat
         (path salah, file terhapus, atau format HEIC/HEIF yang tidak
         didukung browser) hanya tampak sebagai placeholder tanpa sebab. */
      if (src && window.console && console.warn) {
        console.warn('[image] Gagal memuat "' + src + '" — memakai placeholder. ' +
          'Periksa path dan format file (HEIC/HEIF tidak didukung browser).');
      }
      img.src = App.placeholder(alt || 'Sira', 800, 1000, seed || 0);
      img.classList.add('is-placeholder');
    };

    if (!src) {
      fallback();
    } else {
      img.addEventListener('error', fallback, { once: true });
      img.src = src;
    }
    return img;
  };

  /* ---------- Set nilai gambar pada elemen yang sudah ada ---------- */
  App.fillImage = function (el, src, alt, seed) {
    if (!el) return;
    const fallback = function () {
      if (src && window.console && console.warn) {
        console.warn('[image] Gagal memuat "' + src + '" — memakai placeholder. ' +
          'Periksa path dan format file (HEIC/HEIF tidak didukung browser).');
      }
      el.src = App.placeholder(alt || 'Sira', 900, 1200, seed || 0);
      el.classList.add('is-placeholder');
    };
    if (!src) { fallback(); return; }
    el.addEventListener('error', fallback, { once: true });
    el.src = src;
    el.alt = alt || '';
  };

  /* ---------- Render baris teks (dengan dukungan italic) ---------- */
  App.renderLines = function (target, lines) {
    if (!target || !Array.isArray(lines)) return;
    target.innerHTML = '';
    /* Nama aksesibel untuk heading: baris visual terpisah-pisah,
       jadi gabungkan dengan spasi agar tidak terbaca menempel. */
    if (/^H[1-6]$/.test(target.tagName)) {
      target.setAttribute('aria-label', lines.map(function (l) { return l.text; }).join(' '));
    }
    lines.forEach(function (line) {
      const wrap = document.createElement('span');
      wrap.className = 'reveal-line';
      const inner = document.createElement(line.em ? 'em' : 'span');
      inner.textContent = line.text;
      wrap.appendChild(inner);
      target.appendChild(wrap);
    });
  };

  App.setText = function (selector, value) {
    const el = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (el && value != null) el.textContent = value;
  };

  App.prefersReducedMotion = function () {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  App.clamp = function (v, min, max) { return Math.max(min, Math.min(max, v)); };

  /* =========================================================
     SCROLL LOCK TERPUSAT
     Satu mekanisme untuk opening cover dan lightbox galeri.
     Penghitung dipakai agar dua pemakai tidak saling membuka
     kunci satu sama lain.
     ========================================================= */
  let lockCount = 0;

  function applyLock() {
    document.documentElement.classList.add('is-scroll-locked');
    document.body.classList.add('is-scroll-locked');
  }

  function releaseLock() {
    document.documentElement.classList.remove('is-scroll-locked');
    document.body.classList.remove('is-scroll-locked');
  }

  App.lockScroll = function () {
    lockCount += 1;
    applyLock();
  };

  App.unlockScroll = function () {
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) releaseLock();
  };

  /* Dipakai saat halaman harus dipastikan bisa digulir kembali,
     misalnya setelah cover dibuka atau saat konten gagal dimuat. */
  App.resetScrollLock = function () {
    lockCount = 0;
    releaseLock();
  };
})();