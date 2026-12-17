
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  let initialized = false;
  let refreshTimer = null;
  let refreshBound = false;

  /* =========================================================
     REFRESH MANAGEMENT
     Semua pemicu refresh masuk ke satu antrean debounce:
     font selesai dimuat, gambar selesai dimuat, load, resize,
     rotasi perangkat, dan perubahan lebar dokumen.
     ========================================================= */

  function scheduleRefresh(delay) {
    if (!window.ScrollTrigger) return;

    clearTimeout(refreshTimer);

    refreshTimer = setTimeout(function () {
      refreshTimer = null;
      window.ScrollTrigger.refresh();
    }, typeof delay === 'number' ? delay : 180);
  }

  App.scheduleScrollRefresh = scheduleRefresh;

  function bindRefreshSources() {
    if (refreshBound) return;
    refreshBound = true;

    if (!window.ScrollTrigger) return;

    /* 1. Font web */
    if (
      document.fonts &&
      document.fonts.ready &&
      typeof document.fonts.ready.then === 'function'
    ) {
      document.fonts.ready
        .then(function () {
          scheduleRefresh(80);
        })
        .catch(function () {
          scheduleRefresh(80);
        });
    }

    /* 2. Gambar yang belum selesai dimuat */
    Array.prototype.forEach.call(document.images, function (img) {
      if (img.complete) return;

      img.addEventListener('load', function () {
        scheduleRefresh(120);
      }, { once: true });

      img.addEventListener('error', function () {
        scheduleRefresh(120);
      }, { once: true });
    });

    /* 3. Semua resource selesai */
    window.addEventListener('load', function () {
      scheduleRefresh(120);
    });

    /* 4. Resize / rotasi perangkat */
    let resizeRaf = null;

    window.addEventListener('resize', function () {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);

      resizeRaf = requestAnimationFrame(function () {
        resizeRaf = null;
        scheduleRefresh(200);
      });
    }, { passive: true });

    window.addEventListener('orientationchange', function () {
      scheduleRefresh(320);
    });

    /* 5. ResizeObserver */
    if (window.ResizeObserver) {
      let lastWidth = document.documentElement.clientWidth;
      let roTimer = null;

      const ro = new ResizeObserver(function () {
        const w = document.documentElement.clientWidth;

        if (w === lastWidth) return;

        lastWidth = w;
        clearTimeout(roTimer);

        roTimer = setTimeout(function () {
          scheduleRefresh(200);
        }, 200);
      });

      ro.observe(document.documentElement);
    }
  }

  /* =========================================================
     HERO INTRO
     ========================================================= */

  App.playHeroIntro = function () {
    if (!window.gsap || App.prefersReducedMotion()) return;

    const gsap = window.gsap;
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' }
    });

    tl.fromTo('.hero__frame',
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.5,
          ease: 'power4.inOut'
        }, 0)
      .from('.hero__img', {
        scale: 1.2,
        duration: 2.2,
        ease: 'power3.out'
      }, 0)
      .from('.hero .eyebrow', {
        y: 22,
        opacity: 0,
        duration: 0.8
      }, 0.35)
      .from('.hero__name .reveal-line > *', {
        yPercent: 120,
        duration: 1.1,
        stagger: 0.12
      }, 0.42)
      .from('.hero__headline', {
        y: 26,
        opacity: 0,
        duration: 0.9
      }, 0.85)
      .from('.hero__text', {
        y: 22,
        opacity: 0,
        duration: 0.9
      }, 1.0)
      .from('.hero__meta', {
        y: 16,
        opacity: 0,
        duration: 0.8
      }, 1.1)
      .from('.countdown', {
        y: 20,
        opacity: 0,
        duration: 0.9
      }, 1.2)
      .from('.hero__num', {
        scale: 0.6,
        opacity: 0,
        duration: 1.6,
        ease: 'power3.out'
      }, 0.5)
      .from('.scroll-cue', {
        opacity: 0,
        y: 16,
        duration: 0.8
      }, 1.6);

    /* HERO → INTRODUCTION MORPH */
    if (App.morphHeroIntro) {
      try {
        App.morphHeroIntro();
      } catch (err) {
        if (window.console && console.warn) {
          console.warn('Hero→Intro morph gagal:', err);
        }
      }
    }
  };

  /* =========================================================
     SCROLL ANIMATIONS
     ========================================================= */

  App.initAnimations = function () {
    if (initialized) return;
    if (!window.gsap || !window.ScrollTrigger) return;

    initialized = true;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    gsap.registerPlugin(ScrollTrigger);

    ScrollTrigger.config({
      ignoreMobileResize: true
    });

    bindRefreshSources();

    if (App.prefersReducedMotion()) {
      scheduleRefresh(30);
      return;
    }

    /* ===================== 03 · INTRO ===================== */

    gsap.from('.intro__statement .reveal-line > *', {
      scrollTrigger: {
        trigger: '.scene--intro',
        start: 'top 72%'
      },
      yPercent: 115,
      duration: 1.2,
      stagger: 0.12,
      ease: 'power3.out'
    });

    gsap.from('.intro__text', {
      scrollTrigger: {
        trigger: '.intro__grid',
        start: 'top 82%'
      },
      y: 40,
      opacity: 0,
      duration: 1,
      ease: 'power3.out'
    });

    gsap.fromTo('.intro__figure',
      {
        clipPath: 'inset(0% 0% 100% 0%)',
        y: 40
      },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        y: 0,
        duration: 1.3,
        ease: 'power4.inOut',
        scrollTrigger: {
          trigger: '.intro__grid',
          start: 'top 82%'
        }
      });

    gsap.to('.intro__figure img', {
      yPercent: -8,
      ease: 'none',
      scrollTrigger: {
        trigger: '.intro__grid',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });

    /* Background transition ivory -> soft rose */
    gsap.fromTo('.scene--intro',
      {
        backgroundColor: '#FBF9F4'
      },
      {
        backgroundColor: '#F6EBE7',
        ease: 'none',
        scrollTrigger: {
          trigger: '.scene--intro',
          start: 'top 60%',
          end: 'bottom 60%',
          scrub: true
        }
      });

    /* ===================== 04 · MEMORIES ===================== */

    /*
       Gallery sengaja tidak memakai animasi masuk per foto.
       Semua foto langsung terlihat dalam susunan grid CSS.
       Lightbox tetap ditangani oleh gallery.js.
    */

    gsap.from('.gallery__hint', {
      scrollTrigger: {
        trigger: '.gallery__hint',
        start: 'top 92%'
      },
      opacity: 0,
      y: 14,
      duration: 0.9
    });

    /* ===================== 05 · STORY ===================== */

    gsap.fromTo('#timelineProgress',
      {
        height: '0%'
      },
      {
        height: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: '.timeline',
          start: 'top 72%',
          end: 'bottom 78%',
          scrub: 0.6
        }
      });

    gsap.utils.toArray('.tl-item').forEach(function (item) {
      const media = item.querySelector('.tl-item__media');
      const body = item.querySelector('.tl-item__body');
      const dot = item.querySelector('.tl-item__dot');

      if (media) {
        gsap.fromTo(media,
          {
            clipPath: 'inset(0% 0% 100% 0%)'
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.2,
            ease: 'power4.inOut',
            scrollTrigger: {
              trigger: item,
              start: 'top 82%'
            }
          });
      }

      if (body) {
        gsap.from(body.children, {
          scrollTrigger: {
            trigger: item,
            start: 'top 82%'
          },
          y: 30,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out'
        });
      }

      if (dot) {
        gsap.from(dot, {
          scrollTrigger: {
            trigger: item,
            start: 'top 82%'
          },
          scale: 0,
          duration: 0.7,
          ease: 'back.out(2.2)'
        });
      }
    });

    /* ===================== 06 · LITTLE THINGS ===================== */
    /* Animasi dipindah ke gsap.matchMedia di bawah. */

    /* ===================== 07 · LETTER ===================== */

    gsap.from('.envelope', {
      scrollTrigger: {
        trigger: '.letter-stage',
        start: 'top 78%'
      },
      y: 60,
      opacity: 0,
      scale: 0.92,
      duration: 1.2,
      ease: 'power3.out'
    });

    /* ===================== 08 · BIRTHDAY ===================== */

    gsap.from('.birthday__twenty', {
      scrollTrigger: {
        trigger: '.scene--birthday',
        start: 'top 78%'
      },
      scale: 0.55,
      opacity: 0,
      duration: 1.6,
      ease: 'power3.out'
    });

    gsap.from('.birthday__title .reveal-line > *', {
      scrollTrigger: {
        trigger: '.scene--birthday',
        start: 'top 70%'
      },
      yPercent: 110,
      duration: 1.1,
      stagger: 0.1,
      ease: 'power3.out'
    });

    gsap.from(['.birthday__text', '.cake', '#wishBtn'], {
      scrollTrigger: {
        trigger: '.scene--birthday',
        start: 'top 62%'
      },
      y: 34,
      opacity: 0,
      duration: 1,
      stagger: 0.12,
      ease: 'power3.out'
    });

    gsap.to('.birthday__twenty', {
      yPercent: -18,
      ease: 'none',
      scrollTrigger: {
        trigger: '.scene--birthday',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });

    /* ===================== 09 · FINALE ===================== */

    gsap.fromTo('.finale__media img',
      {
        scale: 1.25,
        yPercent: -6
      },
      {
        scale: 1.08,
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: '.scene--finale',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });

    gsap.from('.finale__title .reveal-line > *', {
      scrollTrigger: {
        trigger: '.scene--finale',
        start: 'top 70%'
      },
      yPercent: 115,
      duration: 1.2,
      stagger: 0.12,
      ease: 'power3.out'
    });

    gsap.from(['.finale__text', '.finale__name', '#backTop', '.footer'], {
      scrollTrigger: {
        trigger: '.scene--finale',
        start: 'top 58%'
      },
      y: 30,
      opacity: 0,
      duration: 1,
      stagger: 0.1,
      ease: 'power3.out'
    });

    /* Ornamen cover memakai animasi CSS. */

    /* =========================================================
       BREAKPOINT-AWARE ANIMATIONS
       Galeri tidak dianimasikan agar seluruh foto langsung tampil.
       Animasi Little Things tetap dipertahankan.
       ========================================================= */

    const mm = gsap.matchMedia();

    mm.add('(min-width: 721px)', function () {

      /* Animasi Little Things - Desktop */
      gsap.utils.toArray('.little-card').forEach(function (card, i) {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 88%'
          },
          y: i % 2 ? 56 : 40,
          x: (i % 3 - 1) * 30,
          opacity: 0,
          duration: 1,
          delay: (i % 3) * 0.06,
          ease: 'power3.out'
        });
      });

    });

    mm.add('(max-width: 720px)', function () {

      /* Animasi Little Things - Mobile */
      gsap.utils.toArray('.little-card').forEach(function (card, i) {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 90%'
          },
          y: 40,
          opacity: 0,
          duration: 0.9,
          delay: (i % 3) * 0.05,
          ease: 'power3.out'
        });
      });

    });

    /* Refresh awal setelah semua tween dan trigger terbentuk. */
    scheduleRefresh(60);
  };

})();
