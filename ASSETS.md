# ASSETS — Sira Tiara Wangi · Matcha in Bloom

Folder `assets/` sudah dibuat, tetapi **belum berisi foto atau musik apa pun**.
Selama file di bawah belum ada, website otomatis memakai placeholder SVG bertema
Matcha (lihat `src/js/utils.js`) dan ambient music dari Web Audio API
(lihat `src/js/music.js`). Tidak ada foto stok, foto orang lain, atau musik palsu
di dalam project ini.

Cukup letakkan file dengan **nama dan path persis** seperti di bawah, lalu reload.
Tidak perlu mengubah kode.

---

## 1. Hero & Intro — `assets/images/hero/`

| File | Dipakai di | Rekomendasi |
| --- | --- | --- |
| `hero.jpg` | `hero.image` (Scene 02) dan juga latar finale (Scene 09) | Potret vertikal, **3:4**, minimal 1200 × 1600 px |
| `intro.jpg` | `intro.image` (Scene 03) | Potret **4:5**, minimal 900 × 1125 px |

- `hero.jpg` dipakai dua kali (hero + finale blur). Sebaiknya foto dengan ruang
  kosong di sisi atas/bawah agar crop aman.
- Format: `.jpg` (foto) atau `.webp` — jika memakai `.webp`, sesuaikan nama file
  di `src/data/content.js`.

## 2. Galeri — `assets/images/gallery/`

Sembilan foto, rasio bervariasi (diatur otomatis oleh CSS, jadi cukup foto asli):

| File | Rasio tampil |
| --- | --- |
| `01.jpg` | 4:5 (portrait) |
| `02.jpg` | 1:1 |
| `03.jpg` | 3:4 |
| `04.jpg` | 4:5 |
| `05.jpg` | 1:1 |
| `06.jpg` | 3:4 |
| `07.jpg` | 4:5 |
| `08.jpg` | 1:1 |
| `09.jpg` | 3:4 |

- Resolusi aman: sisi terpanjang **1200–1600 px**, ukuran file < 400 KB per foto.
- Caption & alt text diedit di `src/data/content.js` → `memories.photos`.

## 3. Timeline — `assets/images/timeline/`

| File | Dipakai di |
| --- | --- |
| `01.jpg` | Story 01 — The Beginning |
| `02.jpg` | Story 02 — Getting Closer |
| `03.jpg` | Story 03 — Beautiful Moments |
| `04.jpg` | Story 04 — Today |

- Rasio tampil **4:3** (landscape), minimal 1200 × 900 px.

## 4. Dekorasi — `assets/images/decorations/`

Folder ini **belum dipakai oleh kode**. Disiapkan untuk fase desain berikutnya
(ornamen bunga/daun, tekstur kertas, bingkai). Jangan diisi dulu kecuali memang
akan dipakai.

## 5. Opening — `assets/images/opening/`

Folder khusus untuk **Opening Cover**, terpisah dari Hero, Intro, Gallery,
dan Timeline. Selama file belum ada, placeholder estetis Matcha otomatis
tampil (termasuk untuk foto latar).

| File | Dipakai di | Rekomendasi |
| --- | --- | --- |
| `background.jpg` | Foto latar fullscreen Opening Cover (efek faded + overlay Deep Matcha) | Potret atau landscape resolusi tinggi, minimal 1600 px sisi terpanjang |
| `01.jpg` | Bingkai 1 · Polaroid portrait besar (kiri) | Potret **3:4**, minimal 900 × 1200 px |
| `02.jpg` | Bingkai 2 · Editorial portrait (kanan) | Potret **4:5**, minimal 900 × 1125 px |
| `03.jpg` | Bingkai 3 · Square kecil (kiri atas) | Persegi **1:1**, minimal 700 × 700 px |
| `04.jpg` | Bingkai 4 · Polaroid kecil (kanan bawah) | Persegi **1:1**, minimal 700 × 700 px |
| `05.jpg` | Bingkai 5 · Landscape (kiri bawah) | Landscape **4:3**, minimal 1000 × 750 px |

- Cukup letakkan file dengan nama di atas. Pemetaan diatur di
  `src/data/opening-photos.js` → `OPENING_BACKGROUND` dan `OPENING_PHOTOS`.
- Jangan ganti ekstensi HEIC menjadi `.jpg`; konversi dulu ke JPEG asli.

## 6. Musik — `assets/music/`

| File | Dipakai di |
| --- | --- |
| `birthday-music.mp3` | `music.src` di `src/data/content.js` |

- Lagu instrumental lembut, ukuran < 5 MB, durasi 2–4 menit (di-loop otomatis).
- Selama file belum ada: tombol musik tetap berfungsi dan memutar ambient
  Web Audio API sebagai fallback.
- Volume default: `0.55` (`src/data/content.js` → `music.volume`).

---

## Catatan

- **Ekstensi harus sesuai isi file.** Foto dari iPhone sering berupa HEIC/HEIF;
  mengganti namanya menjadi `.jpg` tidak membuatnya bisa dibuka browser —
  gambar akan gagal dimuat dan placeholder yang tampil. Konversi dulu ke JPEG
  asli, misalnya: `ffmpeg -i foto.heic -frames:v 1 -q:v 2 hero.jpg`.
  Bila sebuah gambar gagal dimuat, nama file yang bermasalah sekarang muncul
  sebagai peringatan di browser console (`[image] Gagal memuat ...`).
- Path bersifat case-sensitive di hosting Linux. Gunakan huruf kecil semua:
  `assets/images/gallery/01.jpg`, bukan `Assets/Images/Gallery/01.jpg`.
- Setelah menambahkan foto, hard refresh (Ctrl/Cmd + Shift + R) agar cache
  browser tidak menampilkan placeholder lama.
