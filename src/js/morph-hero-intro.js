(/* =========================================================
   MORPH — HERO → INTRODUCTION
   Phase B.
   =========================================================
   Konsep:
   - Objek yang sama (gambar hero → gambar intro) ditransfer
     secara kontinu lewat ScrollTrigger scrub.
   - Gambar hero mulai kecil/tersembunyi saat scroll ke intro,
     sedangkan gambar intro muncul dari posisi hero dan membesar
     ke finalnya.
   - Background chapter berubah halus.
   - Typography berpindah/berubah skala.
   - Tidak ada duplikasi akhir: saat morph selesai, hero img
     sudah tidak terlihat dan intro img sudah di posisi final.
   ========================================================= */

'use strict';
var App = window.App || (window.App = {});

App.morphHeroIntro = function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  var prefersReduced = App.prefersReducedMotion();
  if (prefersReduced) return;

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;

  /* Preflight: kedua gambar harus ada dan terisi. Jika salah satu
     belum siap (mis. gambar gagal dimuat atau kondisi lain), morph
     dilewati — website tetap berfungsi normal. */
  var heroImg = document.getElementById('heroImg');
  var introImg = document.getElementById('introImg');
  if (!heroImg || !introImg) return;
  if (!heroImg.src || heroImg.src === window.location.href + '#' ||
      heroImg.src.indexOf('data:image/svg') === 0 ||
      introImg.src.indexOf('data:image/svg') === 0) {
    // placeholder SVG atau belum ada — skip morph ini.
    return;
  }

  /* ----------------------------------------------------------
     1. SATU objek gambar yang "berpindah".
        Strategi:
          - heroImg dimulai terlihat, perlahan menghilang sekaligus
            mengecil & turun sedangkan introImg muncul dari posisi
            hero dan membesar.
          - Ini bukan crossfade dua gambar: posisi, skala, dan opacity
            dikontrol bersamaan sehingga terasa satu objek yang
            bertransformasi.
   ---------------------------------------------------------- */
  var heroImgRect = heroImg.getBoundingClientRect();
  var introImgRect = introImg.getBoundingClientRect();

  /* Jika ukuran viewport memungkinkan keduanya tertimbun, kita
     gunakan pendekatan "hero menyusut → intro mengambil alih".
     Lebih rapi daripada overlay dua gambar penuh. */
  var heroVisibleStart = 1;
  var heroVisibleEnd = 0;
  var heroScaleStart = 1;
  var heroScaleEnd = 0.32;
  var heroYStart = 0;
  var heroYEnd = 60;

  var introScaleStart = 0.78;
  var introScaleEnd = 1;
  var introYStart = -30;
  var introYEnd = 0;

  gsap.fromTo(heroImg, {
    opacity: heroVisibleStart,
    scale: heroScaleStart,
    y: heroYStart,
    transformOrigin: '50% 50%',
    willChange: 'transform,opacity'
  }, {
    opacity: heroVisibleEnd,
    scale: heroScaleEnd,
    y: heroYEnd,
    duration: 1,
    ease: 'power2.inOut',
    scrollTrigger: {
      trigger: '.scene--intro',
      start: 'top 55%',
      end: 'top 10%',
      scrub: 1.2,
      invalidateOnRefresh: true
    }
  });

  /* Gambar intro mulai "memakan" posisi hero dan tumbuh ke ukuran
     finalnya. */
  gsap.fromTo(introImg, {
    scale: introScaleStart,
    y: introYStart,
    opacity: 0.92,
    transformOrigin: '50% 50%',
    willChange: 'transform,opacity'
  }, {
    scale: introScaleEnd,
    y: introYEnd,
    opacity: 1,
    duration: 1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.scene--intro',
      start: 'top 55%',
      end: 'top 10%',
      scrub: 1.2,
      invalidateOnRefresh: true
    }
  });

  /* ----------------------------------------------------------
     2. Typography morph.
        Nama hero bergerak + mengecil menuju area intro,
        sementara statement intro muncul.
   ---------------------------------------------------------- */
  var heroName = document.querySelector('.hero__name');
  var introStatement = document.getElementById('introStatement');
  if (heroName && introStatement) {
    gsap.fromTo(heroName, {
      y: 0,
      opacity: 1,
      scale: 1,
      transformOrigin: '50% 50%'
    }, {
      y: 40,
      opacity: 0,
      scale: 0.82,
      duration: 0.9,
      ease: 'power2.in',
      scrollTrigger: {
        trigger: '.scene--intro',
        start: 'top 50%',
        end: 'top 14%',
        scrub: 1.2,
        invalidateOnRefresh: true
      }
    });

    gsap.fromTo(introStatement, {
      opacity: 0,
      y: 20
    }, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.intro__statement',
        start: 'top 78%',
        end: 'top 35%',
        scrub: true,
        invalidateOnRefresh: true
      }
    });
  }

  /* ----------------------------------------------------------
     3. Background morph halus antar chapter.
        Pale matcha (hero) → ivory (intro).
   ---------------------------------------------------------- */
  var heroSection = document.querySelector('.scene--hero');
  var introSection = document.querySelector('.scene--intro');
  if (heroSection && introSection) {
    gsap.fromTo(heroSection, {
      backgroundColor: '#E9EFE3'
    }, {
      backgroundColor: '#FBF9F4',
      ease: 'none',
      duration: 1,
      scrollTrigger: {
        trigger: '.scene--hero',
        start: 'top 60%',
        end: 'bottom 40%',
        scrub: true,
        invalidateOnRefresh: true
      }
    });

    gsap.fromTo(introSection, {
      backgroundColor: '#FBF9F4'
    }, {
      backgroundColor: '#F6EBE7',
      ease: 'none',
      duration: 1,
      scrollTrigger: {
        trigger: '.scene--intro',
        start: 'top 40%',
        end: 'bottom 40%',
        scrub: true,
        invalidateOnRefresh: true
      }
    });
  }

  /* ----------------------------------------------------------
     4. Elemen dekoratif penyambung.
        Garis dekoratif tipis di hero bergerak ke posisi
        penghubung ke intro.
   ---------------------------------------------------------- */
  var heroRule = document.querySelector('.hero__rule, .scene--hero .rule');
  if (heroRule) {
    gsap.fromTo(heroRule, {
      opacity: 1,
      scaleX: 1,
      transformOrigin: '50% 50%'
    }, {
      opacity: 0,
      scaleX: 0.4,
      y: -10,
      duration: 0.8,
      ease: 'power2.in',
      scrollTrigger: {
        trigger: '.scene--hero',
        start: 'top 50%',
        end: 'top 20%',
        scrub: 1.2,
        invalidateOnRefresh: true
      }
    });
  }

  /* ----------------------------------------------------------
     Refresh setelah setup agar ScrollTrigger mengukur ulang
     posisi trigger.
   ---------------------------------------------------------- */
  if (App.scheduleScrollRefresh) {
    App.scheduleScrollRefresh(120);
  } else {
    ScrollTrigger.refresh();
  }
};
