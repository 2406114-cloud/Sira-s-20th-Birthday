(function () {
  'use strict';
  const App = (window.App = window.App || {});

  /* =========================================================
     AMBIENT FALLBACK — dibuat dengan Web Audio API.
     Dipakai otomatis bila file mp3 belum tersedia.
     ========================================================= */
  function createAmbient() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;

    let ctx;
    try { ctx = new Ctx(); } catch (err) { return null; }

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    /* --- Pad lembut --- */
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 1000;
    const padGain = ctx.createGain();
    padGain.gain.value = 0.05;
    padFilter.connect(padGain);
    padGain.connect(master);

    const padFreqs = [130.81, 196.00, 261.63, 329.63];
    const oscs = padFreqs.map(function (f, i) {
      const o = ctx.createOscillator();
      o.type = i % 2 ? 'sine' : 'triangle';
      o.frequency.value = f;
      o.detune.value = (i - 1.5) * 6;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.45 : 0.2;
      o.connect(g); g.connect(padFilter);
      o.start();
      return o;
    });

    /* --- Bell / music-box --- */
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    let bellTimer = null;

    function bell() {
      const t = ctx.currentTime;
      const f = scale[Math.floor(Math.random() * scale.length)];
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 3.4);
    }

    function scheduleBell() {
      bell();
      bellTimer = setTimeout(scheduleBell, 2200 + Math.random() * 1800);
    }

    return {
      start: function () {
        if (ctx.state === 'suspended') ctx.resume();
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 2.5);
        if (!bellTimer) scheduleBell();
      },
      pause: function () {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
        if (bellTimer) { clearTimeout(bellTimer); bellTimer = null; }
        setTimeout(function () { if (ctx.state === 'running') ctx.suspend(); }, 700);
      },
      resume: function () {
        if (ctx.state === 'suspended') ctx.resume();
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 1.2);
        if (!bellTimer) scheduleBell();
      },
      isRunning: function () { return ctx.state === 'running'; },
      destroy: function () {
        if (bellTimer) clearTimeout(bellTimer);
        oscs.forEach(function (o) { try { o.stop(); } catch (e) {} });
        try { ctx.close(); } catch (e) {}
      }
    };
  }

  /* =========================================================
     MUSIC CONTROLLER
     ========================================================= */
  App.initMusic = function (config) {
    const btn = document.getElementById('musicBtn');
    const label = btn ? btn.querySelector('.music-btn__label') : null;
    if (!btn) return;

    const cfg = config || {};
    const volume = typeof cfg.volume === 'number' ? cfg.volume : 0.55;

    let audio = null;
    let ambient = null;
    let mode = 'idle';        // 'file' | 'ambient'
    let playing = false;
    let started = false;
    let fileFailed = false;
    /* Status logis pemutaran ambient. AudioContext.state belum tentu
       'suspended' tepat setelah pause (suspend ditunda 700ms), jadi
       tidak boleh dipakai sebagai penentu tombol play/pause. */
    let ambientPlaying = false;

    function setUI(state) {
      playing = state;
      btn.classList.toggle('is-playing', state);
      btn.setAttribute('aria-pressed', state ? 'true' : 'false');
      btn.setAttribute('aria-label', state ? 'Jeda musik latar' : 'Putar musik latar');
      if (label) label.textContent = state ? 'Playing' : 'Music';
    }

    function ensureAudio() {
      if (audio) return audio;
      audio = new Audio();
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = volume;

      /* File tidak ada / gagal dibaca → tandai supaya pemutaran
         berikutnya langsung memakai ambient. */
      audio.addEventListener('error', function () {
        fileFailed = true;
        if (playing && mode !== 'ambient') startAmbient();
      });

      if (cfg.src) audio.src = cfg.src;
      return audio;
    }

    function startAmbient() {
      if (!ambient) ambient = createAmbient();
      if (!ambient) { setUI(false); btn.hidden = true; return; }
      mode = 'ambient';
      ambient.start();
      ambientPlaying = true;
      setUI(true);
    }

    function playFile() {
      return ensureAudio().play().then(function () {
        mode = 'file';
        setUI(true);
      }).catch(function () {
        startAmbient();
      });
    }

    /* ---- API ---- */
    App.music = {
      play: function () {
        started = true;
        if (!cfg.src || fileFailed) { startAmbient(); return; }
        playFile();
      },
      toggle: function () {
        if (!started) { App.music.play(); return; }
        if (mode === 'ambient' || fileFailed) {
          if (ambientPlaying) {
            if (ambient) ambient.pause();
            ambientPlaying = false;
            setUI(false);
          } else if (ambient) {
            ambient.resume();
            ambientPlaying = true;
            setUI(true);
          } else {
            startAmbient();
          }
          return;
        }
        if (!audio) { startAmbient(); return; }
        if (audio.paused) {
          audio.play().then(function () { setUI(true); }).catch(function () { startAmbient(); });
        } else {
          audio.pause();
          setUI(false);
        }
      }
    };

    btn.addEventListener('click', function () { App.music.toggle(); });
  };
})();
