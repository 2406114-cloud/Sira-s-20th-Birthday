(function () {
  'use strict';
  const App = (window.App = window.App || {});

  /* Hitung mundur ke tanggal ulang tahun (WIB, UTC+7).
     Satu fungsi ini mengurus SEMUA countdown di halaman, karena opening
     cover dan section hero sama-sama memakai tanggal yang sama.
     Setiap elemen dengan [data-countdown-root] berdiri sendiri dan
     menunjuk elemen pesan / ringkasan layar-bacanya lewat data attribute. */
  App.initCountdown = function (targetISO) {
    const roots = document.querySelectorAll('[data-countdown-root]');
    if (!roots.length) return;

    const target = new Date(targetISO).getTime();
    if (isNaN(target)) {
      Array.prototype.forEach.call(roots, function (root) { root.hidden = true; });
      return;
    }

    const meta = (window.CONTENT && window.CONTENT.meta) || {};
    const label = meta.birthdayLabel || '18 December 2026';
    const doneMessage = meta.todayMessage || 'Today Is Your Special Day';

    const pad = function (n) { return String(n).padStart(2, '0'); };

    Array.prototype.forEach.call(roots, function (root) {
      const cells = {
        days: root.querySelector('[data-cd="days"]'),
        hours: root.querySelector('[data-cd="hours"]'),
        minutes: root.querySelector('[data-cd="minutes"]'),
        seconds: root.querySelector('[data-cd="seconds"]')
      };

      const msg = document.getElementById(root.getAttribute('data-countdown-msg') || '');
      const a11y = document.getElementById(root.getAttribute('data-countdown-a11y') || '');

      let timer = null;
      let lastAnnounce = '';

      /* Angka pada grid ditandai aria-hidden di HTML. Ringkasan untuk
         pembaca layar diperbarui paling banyak sekali per menit, supaya
         tidak ada pengumuman tiap detik. */
      function announce(d, h, m) {
        if (!a11y) return;
        const next = 'Tersisa ' + d + ' hari, ' + h + ' jam, ' + m + ' menit menuju ' + label + '.';
        if (next === lastAnnounce) return;
        lastAnnounce = next;
        a11y.textContent = next;
      }

      function finish() {
        if (timer) { clearInterval(timer); timer = null; }
        root.hidden = true;
        if (msg) {
          msg.hidden = false;
          msg.textContent = doneMessage.toUpperCase();
        }
        if (a11y) a11y.textContent = doneMessage;
      }

      function tick() {
        const diff = target - Date.now();
        if (diff <= 0) { finish(); return; }

        const d = Math.floor(diff / 86400000);
        const h = Math.floor(diff / 3600000) % 24;
        const m = Math.floor(diff / 60000) % 60;
        const s = Math.floor(diff / 1000) % 60;

        if (cells.days) cells.days.textContent = pad(d);
        if (cells.hours) cells.hours.textContent = pad(h);
        if (cells.minutes) cells.minutes.textContent = pad(m);
        if (cells.seconds) cells.seconds.textContent = pad(s);

        announce(d, h, m);
      }

      tick();
      if (!root.hidden) timer = setInterval(tick, 1000);
    });
  };
})();
