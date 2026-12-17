(function () {
  'use strict';
  const App = (window.App = window.App || {});

  const OPENING_SLOTS = [
    'frame-01',
    'frame-02',
    'frame-03',
    'frame-04',
    'frame-05'
  ];

  /* ----------------------------------------------------------
     Frasa per bingkai — dipakai untuk placeholder dan label a11y.
     Tidak memakan konten utama; hanya label tekstural kecil.
     ---------------------------------------------------------- */
  const SLOT_LABELS = {
    'frame-01': 'Bingkai 1 — Polaroid portrait',
    'frame-02': 'Bingkai 2 — Editorial portrait',
    'frame-03': 'Bingkai 3 — Potret kecil',
    'frame-04': 'Bingkai 4 — Polaroid kecil',
    'frame-05': 'Bingkai 5 — Potret landscape'
  };

  /* ----------------------------------------------------------
     Bangun placeholder estetis per frame.
     Warna & komposisi berbeda tiap slot agar tidak seragam.
     ---------------------------------------------------------- */
  App.openingPlaceholder = function (slot, width, height) {
    width = width || 1200;
    height = height || 1600;

    const palettes = {
      'frame-01': ['#E9EFE3', '#B4C2A6', '#F3DFE1'],
      'frame-02': ['#FBF9F4', '#D9A6AD', '#E9EFE3'],
      'frame-03': ['#F3DFE1', '#E9EFE3', '#B4C2A6'],
      'frame-04': ['#FBF9F4', '#E9EFE3', '#D9A6AD'],
      'frame-05': ['#E9EFE3', '#F3DFE1', '#B4C2A6']
    };

    const palette = palettes[slot] || palettes['frame-01'];
    const text = String(SLOT_LABELS[slot] || 'Sira').replace(/[<>&"]/g, '');
    const halfW = width / 2;
    const halfH = height / 2;

    const top = palette[0];
    const mid = palette[1];
    const accent = palette[2];

    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '">' +
        '<defs>' +
          '<linearGradient id="g-' + slot + '" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="' + top + '"/>' +
            '<stop offset="55%" stop-color="' + mid + '"/>' +
            '<stop offset="100%" stop-color="' + accent + '"/>' +
          '</linearGradient>' +
          '<radialGradient id="r-' + slot + '" cx="50%" cy="42%" r="62%">' +
            '<stop offset="0%" stop-color="' + mid + '" stop-opacity="0.55"/>' +
            '<stop offset="100%" stop-color="' + mid + '" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<filter id="n-' + slot + '">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>' +
            '<feColorMatrix values="0 0 0 0 0.32  0 0 0 0 0.4  0 0 0 0 0.29  0 0 0 0.06 0"/>' +
          '</filter>' +
        '</defs>' +
        '<rect width="100%" height="100%" fill="url(#g-' + slot + ')"/>' +
        '<rect width="100%" height="100%" fill="url(#r-' + slot + ')"/>' +
        '<rect width="100%" height="100%" filter="url(#n-' + slot + ')" opacity="0.5"/>' +
        // Ivory photo border / mat frame
        '<rect x="' + (width * 0.07) + '" y="' + (height * 0.08) + '" ' +
               'width="' + (width * 0.86) + '" height="' + (height * 0.84) + '" ' +
               'fill="#FBF9F4" rx="' + Math.max(2, width * 0.016) + '"/>' +
        // soft inner shadow line
        '<rect x="' + (width * 0.07) + '" y="' + (height * 0.08) + '" ' +
               'width="' + (width * 0.86) + '" height="' + (height * 0.84) + '" ' +
               'fill="none" stroke="#E9EFE3" stroke-width="2" rx="' + Math.max(2, width * 0.016) + '"/>' +
        // dekorasi floral minimalis — setumpuk kelopak kecil
        '<g fill="none" stroke="' + accent + '" stroke-width="1.6" opacity="0.75">' +
          '<ellipse cx="' + (width * 0.20) + '" cy="' + (height * 0.20) + '" rx="6" ry="13"/>' +
          '<ellipse cx="' + (width * 0.20) + '" cy="' + (height * 0.20) + '" rx="6" ry="13" transform="rotate(72 ' + (width * 0.20) + ' ' + (height * 0.20) + ')"/>' +
          '<ellipse cx="' + (width * 0.20) + '" cy="' + (height * 0.20) + '" rx="6" ry="13" transform="rotate(144 ' + (width * 0.20) + ' ' + (height * 0.20) + ')"/>' +
          '<ellipse cx="' + (width * 0.20) + '" cy="' + (height * 0.20) + '" rx="6" ry="13" transform="rotate(216 ' + (width * 0.20) + ' ' + (height * 0.20) + ')"/>' +
          '<ellipse cx="' + (width * 0.20) + '" cy="' + (height * 0.20) + '" rx="6" ry="13" transform="rotate(288 ' + (width * 0.20) + ' ' + (height * 0.20) + ')"/>' +
          '<circle cx="' + (width * 0.20) + '" cy="' + (height * 0.20) + '" r="2.4" fill="' + accent + '" stroke="none"/>' +
        '</g>' +
        // second smaller flora
        '<g fill="none" stroke="' + accent + '" stroke-width="1.4" opacity="0.6">' +
          '<ellipse cx="' + (width * 0.82) + '" cy="' + (height * 0.78) + '" rx="4.5" ry="10"/>' +
          '<ellipse cx="' + (width * 0.82) + '" cy="' + (height * 0.78) + '" rx="4.5" ry="10" transform="rotate(72 ' + (width * 0.82) + ' ' + (height * 0.78) + ')"/>' +
          '<ellipse cx="' + (width * 0.82) + '" cy="' + (height * 0.78) + '" rx="4.5" ry="10" transform="rotate(144 ' + (width * 0.82) + ' ' + (height * 0.78) + ')"/>' +
          '<circle cx="' + (width * 0.82) + '" cy="' + (height * 0.78) + '" r="1.8" fill="' + accent + '" stroke="none"/>' +
        '</g>' +
        '<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" ' +
             'font-family="Georgia, serif" font-size="' + Math.round(width * 0.032) + '" ' +
             'fill="' + accent + '" fill-opacity="0.45" letter-spacing="' + Math.max(2, width * 0.003) + '" ' +
             'transform="rotate(-1.2 ' + halfW + ' ' + halfH + ')">' + text + '</text>' +
      '</svg>';

    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

  /* ----------------------------------------------------------
     Placeholder estetis foto latar Opening Cover (fullscreen).
     Tampil selama assets/images/opening/background.jpg belum ada.
     Tetap terkena efek faded + overlay Deep Matcha dari CSS.
     ---------------------------------------------------------- */
  App.openingBackgroundPlaceholder = function () {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">' +
        '<defs>' +
          '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#405846"/>' +
            '<stop offset="50%" stop-color="#5D7763"/>' +
            '<stop offset="100%" stop-color="#B4C2A6"/>' +
          '</linearGradient>' +
          '<radialGradient id="bloom" cx="50%" cy="44%" r="46%">' +
            '<stop offset="0%" stop-color="#F3DFE1" stop-opacity="0.38"/>' +
            '<stop offset="100%" stop-color="#F3DFE1" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<rect width="1600" height="1000" fill="url(#bg)"/>' +
        '<rect width="1600" height="1000" fill="url(#bloom)"/>' +
        '<g fill="none" stroke="#FBF9F4" stroke-width="2" opacity="0.28">' +
          '<ellipse cx="300" cy="240" rx="18" ry="42"/>' +
          '<ellipse cx="300" cy="240" rx="18" ry="42" transform="rotate(72 300 240)"/>' +
          '<ellipse cx="300" cy="240" rx="18" ry="42" transform="rotate(144 300 240)"/>' +
          '<ellipse cx="300" cy="240" rx="18" ry="42" transform="rotate(216 300 240)"/>' +
          '<ellipse cx="300" cy="240" rx="18" ry="42" transform="rotate(288 300 240)"/>' +
          '<circle cx="300" cy="240" r="7" fill="#FBF9F4" stroke="none"/>' +
        '</g>' +
        '<g fill="none" stroke="#F3DFE1" stroke-width="2" opacity="0.3">' +
          '<ellipse cx="1310" cy="760" rx="14" ry="34"/>' +
          '<ellipse cx="1310" cy="760" rx="14" ry="34" transform="rotate(72 1310 760)"/>' +
          '<ellipse cx="1310" cy="760" rx="14" ry="34" transform="rotate(144 1310 760)"/>' +
          '<ellipse cx="1310" cy="760" rx="14" ry="34" transform="rotate(216 1310 760)"/>' +
          '<ellipse cx="1310" cy="760" rx="14" ry="34" transform="rotate(288 1310 760)"/>' +
          '<circle cx="1310" cy="760" r="6" fill="#F3DFE1" stroke="none"/>' +
        '</g>' +
        '<text x="50%" y="94%" text-anchor="middle" font-family="Georgia, serif" font-style="italic" ' +
          'font-size="26" letter-spacing="4" fill="#FBF9F4" fill-opacity="0.35">' +
          'Sira Tiara Wangi</text>' +
      '</svg>';

    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

  /* ----------------------------------------------------------
     Foto latar Opening Cover (fullscreen, sumber terpisah).
     Jika OPENING_BACKGROUND kosong / file gagal dimuat, tampilkan
     placeholder estetis (bukan disembunyikan) dengan efek faded
     dan overlay Deep Matcha yang sama dari CSS.
     ---------------------------------------------------------- */
  function initOpeningBackground() {
    const img = document.getElementById('coverBgImg');
    if (!img) return;

    const entry = window.OPENING_BACKGROUND;

    const markMissing = function () {
      img.classList.remove('is-missing');
      img.classList.add('is-placeholder');
      img.src = App.openingBackgroundPlaceholder();
    };

    if (!entry || !entry.src) { markMissing(); return; }

    img.addEventListener('error', function () {
      if (console && console.warn) {
        console.warn('[opening] Foto latar belum tersedia — placeholder ditampilkan. ' +
          'Tambahkan file: ' + entry.src);
      }
      markMissing();
    }, { once: true });

    img.loading = 'eager';
    img.decoding = 'async';
    img.alt = '';
    img.src = entry.src;
  }

  /* ----------------------------------------------------------
     Tempatkan satu bingkai berdasarkan slot.
     Struktur: .opening-frame > .opening-frame__frame > img
     ---------------------------------------------------------- */
  function placeFrame(container, slot) {
    if (!container) return null;

    const figure = document.createElement('figure');
    figure.className = 'opening-frame';
    /* [PERBAIKAN] responsive.css menargetkan .opening-frame--frame-01 dst.;
       tanpa class ini aturan mobile tidak pernah berlaku. */
    figure.classList.add('opening-frame--' + slot);
    figure.setAttribute('data-slot', slot);

    const frame = document.createElement('div');
    frame.className = 'opening-frame__frame';

    const img = document.createElement('img');
    img.alt = SLOT_LABELS[slot] || 'Sira';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.classList.add('opening-frame__img');

    frame.appendChild(img);
    figure.appendChild(frame);
    container.appendChild(figure);

    return figure;
  }

  /* ----------------------------------------------------------
     Isi satu bingkai dari OPENING_PHOTOS berdasarkan slot.
     Jika file belum ada / gagal dimuat → placeholder.
     ---------------------------------------------------------- */
  function fillFrameBySlot(figure, slot) {
    if (!figure) return;

    const img = figure.querySelector('.opening-frame__img');
    if (!img) return;

    const entry = (window.OPENING_PHOTOS || []).find(function (p) { return p && p.slot === slot; });
    if (!entry) {
      img.src = App.openingPlaceholder(slot);
      img.classList.add('is-placeholder');
      return;
    }

    const fallback = function () {
      img.src = App.openingPlaceholder(slot);
      img.classList.add('is-placeholder');
      if (console && console.warn) {
        console.warn('[opening] Bingkai ' + slot + ' belum punya foto — placeholder tetap tampil. ' +
          'Tambahkan file: ' + entry.src);
      }
    };

    img.addEventListener('error', fallback, { once: true });
    img.src = entry.src;
    img.alt = entry.alt || img.alt;
  }

  /* ----------------------------------------------------------
     Pasang kelima bingkai ke coverCollage.
     Dipanggil sekali saat halaman siap.
     ---------------------------------------------------------- */
  function mountOpeningFrames() {
    const collage = document.getElementById('coverCollage');
    if (!collage) return;

    /* Kumpulkan slot yang sudah ada (bisa dipanggil berkali-kali tanpa duplikasi). */
    const existing = new Set();
    Array.prototype.forEach.call(collage.querySelectorAll('.opening-frame'), function (f) {
      if (f.getAttribute('data-slot')) existing.add(f.getAttribute('data-slot'));
    });

    Array.prototype.forEach.call(collage.querySelectorAll('.opening-frame'), function (f) {
      fillFrameBySlot(f, f.getAttribute('data-slot'));
    });

    OPENING_SLOTS.forEach(function (slot) {
      if (existing.has(slot)) return;
      const figure = placeFrame(collage, slot);
      if (figure) fillFrameBySlot(figure, slot);
    });
  }

  /* ----------------------------------------------------------
     Entrance lembut: fade + naik sedikit + sedikit rotasi masuk.
     Dipanggil sekali setelah gambar siap (idle + gambar dimuat).
     ---------------------------------------------------------- */
  function entranceOpeningFrames() {
    if (!window.gsap || App.prefersReducedMotion()) return;
    const gsap = window.gsap;
    const frames = document.querySelectorAll('.opening-frame');
    if (!frames.length) return;

    gsap.fromTo(frames, {
      opacity: 0,
      y: 24,
      scale: 0.97
    }, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 1.1,
      stagger: 0.13,
      ease: 'power3.out',
      overwrite: 'auto'
    });
  }

  /* ----------------------------------------------------------
     Floating lembut (CSS), parallax ringan saat kursor bergerak.
     Hanya aktif saat cover terbuka dan reduced motion tidak dipilih.
     ---------------------------------------------------------- */
  function initOpeningMotion() {
    if (App.prefersReducedMotion()) return;

    const cover = document.getElementById('cover');
    const collage = document.getElementById('coverCollage');
    if (!cover || !collage) return;

    /* Parallax halus mengikuti kursor — scope ke cover, bukan whole page. */
    let raf = null;
    let mx = 0;
    let my = 0;

    cover.addEventListener('mousemove', function (e) {
      const rect = cover.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mx = ((e.clientX - rect.left) / rect.width - 0.5) * -18;
      my = ((e.clientY - rect.top) / rect.height - 0.5) * -12;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        collage.style.setProperty('--ox', mx.toFixed(1) + 'px');
        collage.style.setProperty('--oy', my.toFixed(1) + 'px');
      });
    }, { passive: true });

    /* Jeda parallax saat kursor meninggalkan cover. */
    cover.addEventListener('mouseleave', function () {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = null;
      }
      collage.style.setProperty('--ox', '0px');
      collage.style.setProperty('--oy', '0px');
    });
  }

  function bindEntranceOnImageReady() {
    if (window.OPENING_PHOTOS) {
      window.OPENING_PHOTOS.forEach(function (p) {
        if (!p || !p.src) return;
        const probe = new Image();
        probe.decoding = 'async';
        probe.addEventListener('load', function () {
          scheduleEntrance();
        }, { once: true });
        probe.addEventListener('error', function () {
          scheduleEntrance();
        }, { once: true });
        probe.src = p.src;
      });
    }
  }

  let entranceScheduled = false;
  function scheduleEntrance() {
    if (entranceScheduled) return;
    entranceScheduled = true;
    const run = function () {
      entranceScheduled = false;
      /* Selama layar hadiah masih tampil, animasi masuk bingkai diurus
         oleh timeline gift.js agar tidak bentrok. */
      const cover = document.getElementById('cover');
      if (cover && cover.classList.contains('is-pending')) return;
      entranceOpeningFrames();
    };
    if (window.requestIdleCallback) {
      requestIdleCallback(run, { timeout: 2500 });
    } else {
      setTimeout(run, 600);
    }
  }

  /* ----------------------------------------------------------
     Ekspor & inisialisasi
     ---------------------------------------------------------- */
  /* Entrance bingkai yang sama juga bisa dipanggil manual setelah
     layar hadiah selesai (gift.js sudah menganimasikan bingkai sendiri). */
  App.playOpeningEntrance = entranceOpeningFrames;

  App.initOpeningFrames = function () {
    initOpeningBackground();
    mountOpeningFrames();
    bindEntranceOnImageReady();
    initOpeningMotion();
    scheduleEntrance();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { App.initOpeningFrames(); });
  } else {
    App.initOpeningFrames();
  }
})();