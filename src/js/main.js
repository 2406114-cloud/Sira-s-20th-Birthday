(function () {
  'use strict';
  const App = window.App;
  const C = window.CONTENT;

  let opened = false;
  let letterOpened = false;
  let wishMade = false;

  /* =========================================================
     RENDER KONTEN DARI content.js
     ========================================================= */
  function renderContent() {
    /* ---- meta ---- */
    if (C.meta && C.meta.title) document.title = C.meta.title;

    /* ---- 01 cover ---- */
    App.setText('#coverEyebrow', C.cover.eyebrow);
    App.setText('#coverTurning', C.cover.turning);
    App.setText('#coverDate', C.cover.date);
    App.setText('#coverNote', C.cover.note);
    App.setText('#openBtnLabel', C.cover.button);
    App.renderLines(document.getElementById('coverName'), C.cover.nameLines);

    /* ---- 02 hero ---- */
    App.setText('#heroEyebrow', C.hero.eyebrow);
    App.renderLines(document.getElementById('heroName'), C.hero.nameLines);
    App.setText('#heroHeadline', C.hero.headline);
    App.setText('#heroText', C.hero.text);
    App.fillImage(document.getElementById('heroImg'), C.hero.image, C.hero.imageAlt, 0);

    const meta = document.getElementById('heroMeta');
    if (meta) {
      meta.innerHTML = '';
      (C.hero.meta || []).forEach(function (t, i) {
        if (i > 0) {
          const d = document.createElement('span');
          d.className = 'dot';
          d.setAttribute('aria-hidden', 'true');
          meta.appendChild(d);
        }
        const s = document.createElement('span');
        s.textContent = t;
        meta.appendChild(s);
      });
    }

    /* ---- 03 intro ---- */
    const statement = document.getElementById('introStatement');
    if (statement) {
      statement.innerHTML = '';
      (C.intro.statement || []).forEach(function (line) {
        const wrap = document.createElement('span');
        wrap.className = 'reveal-line';
        const inner = document.createElement(line.em ? 'em' : 'span');
        inner.textContent = line.text;
        wrap.appendChild(inner);
        statement.appendChild(wrap);
      });
    }
    App.setText('#introText', C.intro.text);
    App.setText('#introCaption', C.intro.caption);
    App.fillImage(document.getElementById('introImg'), C.intro.image, C.intro.imageAlt, 2);

    /* ---- 05 story ---- */
    const timeline = document.getElementById('timeline');
    if (timeline) {
      (C.story.items || []).forEach(function (item) {
        const art = document.createElement('article');
        art.className = 'tl-item';

        const dot = document.createElement('span');
        dot.className = 'tl-item__dot';
        dot.setAttribute('aria-hidden', 'true');

        const media = document.createElement('div');
        media.className = 'tl-item__media';
        media.appendChild(App.createImage(item.image, item.alt, 'tl-item__img', 3));

        const body = document.createElement('div');
        body.className = 'tl-item__body';

        const idx = document.createElement('span');
        idx.className = 'tl-item__index';
        idx.textContent = item.index;

        const title = document.createElement('h3');
        title.className = 'tl-item__title';
        title.textContent = item.title;

        const date = document.createElement('p');
        date.className = 'tl-item__date';
        date.textContent = item.date;

        const text = document.createElement('p');
        text.className = 'tl-item__text';
        text.textContent = item.text;

        body.appendChild(idx);
        body.appendChild(title);
        body.appendChild(date);
        body.appendChild(text);

        art.appendChild(dot);
        art.appendChild(media);
        art.appendChild(body);
        timeline.appendChild(art);
      });
    }

    /* ---- 06 little things ---- */
    const grid = document.getElementById('littleGrid');
    if (grid) {
      (C.little.items || []).forEach(function (item) {
        const card = document.createElement('article');
        card.className = 'little-card';

        const icon = document.createElement('span');
        icon.className = 'little-card__icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.innerHTML = '<svg><use href="#i-' + (item.icon || 'flower') + '"/></svg>';

        const title = document.createElement('h3');
        title.className = 'little-card__title';
        title.textContent = item.title;

        const text = document.createElement('p');
        text.className = 'little-card__text';
        text.textContent = item.text;

        card.appendChild(icon);
        card.appendChild(title);
        card.appendChild(text);
        grid.appendChild(card);
      });
    }

    /* ---- 07 letter ---- */
    App.setText('#letterDate', C.letter.date);
    App.setText('#letterTitle', C.letter.title);
    App.setText('#letterSign', C.letter.signature);
    App.setText('#readLetterBtn', C.letter.button);

    const body = document.getElementById('letterBody');
    if (body) {
      body.innerHTML = '';
      (C.letter.paragraphs || []).forEach(function (p) {
        const el = document.createElement('p');
        el.textContent = p;
        body.appendChild(el);
      });
    }

    /* ---- 08 birthday ---- */
    App.renderLines(document.getElementById('birthdayTitle'), C.birthday.titleLines);
    App.setText('#birthdayText', C.birthday.text);
    App.setText('#wishBtn', C.birthday.button);

    const wishes = document.getElementById('wishes');
    if (wishes) {
      wishes.innerHTML = '';
      (C.birthday.wishes || []).forEach(function (w, i) {
        const li = document.createElement('li');
        li.className = 'wish';
        const num = document.createElement('span');
        num.className = 'wish__num';
        num.textContent = String(i + 1).padStart(2, '0');
        const p = document.createElement('p');
        p.textContent = w;
        li.appendChild(num);
        li.appendChild(p);
        wishes.appendChild(li);
      });
    }

    /* ---- 09 finale ---- */
    App.renderLines(document.getElementById('finaleTitle'), C.finale.titleLines);
    App.setText('#finaleText', C.finale.text);
    App.setText('#finaleName', C.finale.name);
    App.setText('#backTop', C.finale.button);
    App.setText('#footerNote', C.finale.footerNote);
    App.setText('#footerDate', C.finale.footerDate);
    App.fillImage(document.getElementById('finaleImg'), C.hero.image, C.hero.imageAlt, 1);
  }

  /* =========================================================
     OPENING COVER — FOTO
     Kolase 5 bingkai dan foto latar Opening sekarang SEPENUHNYA
     diurus oleh src/js/opening-frames.js dari sumber khusus
     src/data/opening-photos.js (OPENING_PHOTOS + OPENING_BACKGROUND).
     main.js tidak lagi mengambil foto dari Hero / Intro / Memories /
     Story, sehingga koleksi Opening tetap terpisah dari section lain.
     ========================================================= */

  /* Parallax ringan: foto bergeser sedikit mengikuti kursor.
     Dimatikan untuk pengguna yang memilih reduced motion. */
  function bindCoverParallax() {
    const cover = document.getElementById('cover');
    const collage = document.getElementById('coverCollage');
    if (!cover || !collage || App.prefersReducedMotion()) return;

    let raf = null;
    let tx = 0;
    let ty = 0;

    cover.addEventListener('mousemove', function (e) {
      const rect = cover.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * -26;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * -20;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        collage.style.setProperty('--mx', tx.toFixed(1) + 'px');
        collage.style.setProperty('--my', ty.toFixed(1) + 'px');
      });
    }, { passive: true });
  }

  /* =========================================================
     FALLBACK: content.js gagal dimuat / render gagal
     ========================================================= */
  function showContentFallback() {
    const cover = document.getElementById('cover');
    const gift = document.getElementById('gift');
    const site = document.getElementById('site');
    if (cover) cover.style.display = 'none';
    /* Jangan biarkan layar hadiah menutupi situs saat konten gagal dimuat. */
    if (gift) gift.style.display = 'none';
    if (site) site.removeAttribute('inert');
    App.resetScrollLock();

    /* Isi minimal agar halaman tidak tampak rusak/kosong ketika
       src/data/content.js gagal dimuat. */
    App.setText('#heroEyebrow', 'Content unavailable');
    App.renderLines(document.getElementById('heroName'), [{ text: 'Sira Tiara Wangi' }]);
    App.setText('#heroHeadline', 'Konten tidak dapat dimuat.');
    App.setText('#heroText', 'Silakan muat ulang halaman ini. Seluruh animasi dan navigasi tetap berfungsi.');
    App.setText('#footerNote', 'Made with love, especially for Sira.');
    App.setText('#footerDate', '18 December 2026');

    if (App.fillImage) App.fillImage(document.getElementById('heroImg'), null, 'Sira', 0);

    /* Tandai siap supaya failsafe di index.html tidak perlu menimpa apa pun. */
    window.__appReady = true;
  }

  /* Pindahkan fokus ke konten setelah cover terbuka, supaya pengguna
     keyboard/screen reader tidak tertinggal pada tombol yang sudah hilang. */
  function focusHero() {
    const hero = document.getElementById('hero');
    if (!hero) return;
    hero.setAttribute('tabindex', '-1');
    try { hero.focus({ preventScroll: true }); } catch (err) { hero.focus(); }
  }

  /* =========================================================
     COVER OPEN
     ========================================================= */
  function openCover() {
    if (opened) return;
    opened = true;

    const cover = document.getElementById('cover');
    const content = document.getElementById('coverContent');
    const site = document.getElementById('site');
    let coverDone = false;

    /* Idempoten: boleh dipanggil dari timeline maupun timer pengaman. */
    function finishCover() {
      if (coverDone) return;
      coverDone = true;
      if (cover) cover.style.display = 'none';
      focusHero();
    }

    if (site) site.removeAttribute('inert');
    App.resetScrollLock();
    window.scrollTo(0, 0);

    if (App.music && typeof App.music.play === 'function') {
      try { App.music.play(); } catch (err) { /* musik opsional */ }
    }

    if (!window.gsap || App.prefersReducedMotion()) {
      finishCover();
      App.initAnimations();
      if (App.scheduleScrollRefresh) App.scheduleScrollRefresh(40);
      return;
    }

    const gsap = window.gsap;
    const tl = gsap.timeline();

    tl.to(content, { y: -26, opacity: 0, duration: 0.7, ease: 'power2.in' }, 0)
      .to('.cover__collage', { opacity: 0, duration: 0.8, ease: 'power2.in' }, 0)
      .to('.cover__panel--left', { xPercent: -100, duration: 1.25, ease: 'power4.inOut' }, 0.3)
      .to('.cover__panel--right', { xPercent: 100, duration: 1.25, ease: 'power4.inOut' }, 0.3)
      .to('.cover__ornaments', { opacity: 0, duration: 0.6 }, 0.3)
      .add(function () { App.initAnimations(); }, 0.6)
      .add(finishCover, 1.5)
      .add(function () {
        App.playHeroIntro();
        if (App.scheduleScrollRefresh) App.scheduleScrollRefresh(40);
        else if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      }, 1.2);

    /* Pengaman: bila frame/timeline tersendat (perangkat lambat), cover
       tetap ditutup supaya pengunjung tidak tertahan di halaman opening. */
    setTimeout(finishCover, 2600);
  }

  /* =========================================================
     LETTER
     ========================================================= */
  function openLetter() {
    if (letterOpened) return;
    letterOpened = true;

    const stage = document.getElementById('letterStage');
    if (!stage) return;
    const flap = stage.querySelector('.envelope__flap');
    const paper = stage.querySelector('.envelope__paper');
    const envelope = stage.querySelector('.envelope');
    const actions = document.querySelector('.letter-actions');

    const finish = function () {
      stage.classList.add('is-open');

      /* Tombol sudah tidak terlihat setelah amplop terbuka — matikan
         agar tidak bisa difokuskan lagi oleh keyboard. */
      const readBtn = document.getElementById('readLetterBtn');
      if (readBtn) readBtn.disabled = true;
      if (actions) actions.style.display = 'none';

      const title = document.getElementById('letterTitle');
      if (title) {
        title.setAttribute('tabindex', '-1');
        try { title.focus({ preventScroll: true }); } catch (err) { /* abaikan */ }
      }

      /* Amplop hilang & kartu muncul → tinggi halaman berubah. */
      if (App.scheduleScrollRefresh) App.scheduleScrollRefresh(80);

      if (!window.gsap || App.prefersReducedMotion()) return;
      const gsap = window.gsap;
      gsap.fromTo('#letterCard',
        { opacity: 0, y: 46, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power3.out' });
      gsap.from('#letterCard > *', {
        y: 24, opacity: 0, duration: 0.8, stagger: 0.12, delay: 0.2, ease: 'power2.out'
      });
    };

    if (!window.gsap || App.prefersReducedMotion() || !flap || !paper || !envelope) {
      finish();
      return;
    }

    const gsap = window.gsap;
    const tl = gsap.timeline({ onComplete: finish });
    tl.to(flap, { rotateX: 180, duration: 1, ease: 'power3.inOut' }, 0)
      .set(flap, { zIndex: 1 }, 0.5)
      .to(paper, { y: '-46%', duration: 0.9, ease: 'power3.out' }, 0.5)
      .to(actions, { opacity: 0, y: 12, duration: 0.45, ease: 'power2.out' }, 1.0)
      .to(envelope, { opacity: 0, y: -34, duration: 0.6, ease: 'power2.inOut' }, 1.15);
  }

  /* =========================================================
     MAKE A WISH
     ========================================================= */
  function makeAWish() {
    if (wishMade) return;
    wishMade = true;

    const btn = document.getElementById('wishBtn');
    if (btn) { btn.disabled = true; btn.style.opacity = '0.5'; }

    const flames = document.querySelectorAll('.cake__flames ellipse');
    if (window.gsap && !App.prefersReducedMotion()) {
      window.gsap.to(flames, { scale: 0.2, opacity: 0, duration: 0.5, stagger: 0.08, transformOrigin: '50% 100%' });
    } else {
      flames.forEach(function (f) { f.style.opacity = '0'; });
    }

    /* Pesan harapan baru ditampilkan setelah tombol ditekan. */
    const wishes = document.getElementById('wishes');
    if (wishes) {
      wishes.classList.add('is-revealed');
      wishes.removeAttribute('aria-hidden');

      if (window.gsap && !App.prefersReducedMotion()) {
        window.gsap.from(wishes.children, {
          y: 40, opacity: 0, duration: 0.9, stagger: 0.16, delay: 0.35, ease: 'power3.out'
        });
      }

      /* Wishes menambah tinggi halaman saat muncul — hitung ulang trigger. */
      if (App.scheduleScrollRefresh) App.scheduleScrollRefresh(80);
    }

    const canvas = document.getElementById('confetti');
    if (canvas && !App.prefersReducedMotion()) App.confetti(canvas);
  }

  /* =========================================================
     CONFETTI (mengikuti perubahan ukuran viewport)
     ========================================================= */
  App.confetti = function (canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const colors = ['#F3DFE1', '#D9A6AD', '#BD818C', '#B4C2A6', '#E9EFE3', '#FBF9F4'];
    let W = 0;
    let H = 0;
    let raf = null;
    let resizeTimer = null;
    let last = performance.now();

    function sizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width || window.innerWidth);
      H = Math.max(1, rect.height || window.innerHeight);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    sizeCanvas();

    const parts = [];
    for (let i = 0; i < 130; i++) {
      parts.push({
        x: W * (0.18 + Math.random() * 0.64),
        y: H * 0.56,
        vx: (Math.random() - 0.5) * 8,
        vy: -(4 + Math.random() * 8),
        w: 4 + Math.random() * 7,
        h: 6 + Math.random() * 9,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.26,
        c: colors[i % colors.length],
        life: 0
      });
    }

    function handleResize() {
      const oldW = W;
      const oldH = H;
      sizeCanvas();
      if (!oldW || !oldH) return;
      const sx = W / oldW;
      const sy = H / oldH;
      parts.forEach(function (p) {
        p.x *= sx;
        p.y *= sy;
      });
    }

    function detach() {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      clearTimeout(resizeTimer);
    }

    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(handleResize, 120);
    }

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });

    function frame(t) {
      const dt = Math.min((t - last) / 16.67, 3);
      last = t;
      ctx.clearRect(0, 0, W, H);
      let alive = false;

      parts.forEach(function (p) {
        p.vy += 0.17 * dt;
        p.vx *= 0.995;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.life += dt;
        if (p.y < H + 80) alive = true;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - p.life / 220);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      if (alive) raf = requestAnimationFrame(frame);
      else {
        if (raf) cancelAnimationFrame(raf);
        ctx.clearRect(0, 0, W, H);
        detach();
      }
    }
    raf = requestAnimationFrame(frame);
  };

  /* =========================================================
     INIT
     ========================================================= */
  function bindControls() {
    const openBtn = document.getElementById('openBtn');
    if (openBtn) openBtn.addEventListener('click', openCover);

    const readBtn = document.getElementById('readLetterBtn');
    if (readBtn) readBtn.addEventListener('click', openLetter);

    const wishBtn = document.getElementById('wishBtn');
    if (wishBtn) wishBtn.addEventListener('click', makeAWish);

    /* fallback keyboard pada opening cover */
    window.addEventListener('keydown', function (e) {
      if (opened) return;
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const active = document.activeElement;
      if (active && active.id === 'openBtn') {
        e.preventDefault();
        openCover();
      }
    });
  }

  function init() {
    /* Kontrol dipasang lebih dulu supaya kegagalan render konten tidak
       membuat pengguna terkunci di opening cover. */
    bindControls();

    if (!C) {
      showContentFallback();
    } else {
      try {
        renderContent();
      } catch (err) {
        if (window.console && console.error) console.error('Gagal merender konten:', err);
        showContentFallback();
      }
    }

    /* Navigasi tetap diinisialisasi walau content.js gagal dimuat:
       pengunjung masih bisa berpindah bagian dan tidak tertahan di cover. */
    try {
      bindCoverParallax();
      if (C && C.memories && App.initGallery) App.initGallery(C.memories.photos);
      if (C && App.initCountdown) App.initCountdown(C.meta && C.meta.birthdayISO);
      if (C && C.music && App.initMusic) App.initMusic(C.music);
      if (App.initNavigation) App.initNavigation();
    } catch (err) {
      if (window.console && console.error) console.error('Gagal menginisialisasi fitur:', err);
    }

    /* penanda untuk failsafe di index.html */
    window.__appReady = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
