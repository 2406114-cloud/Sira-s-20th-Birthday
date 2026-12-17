/* =========================================================
   OPENING PHOTOS — KOLEKSI FOTO PEMBUKAAN KHUSUS
   Dipisahkan dari koleksi Hero / Our Memories / Our Journey.

   Tempatkan kelima foto dalam folder:
     assets/images/opening/

   Foto latar khusus Opening (terpisah dari semua foto di atas):
     background.jpg → Foto latar fullscreen Opening Cover (portrait disarankan)
                      → diatur lewat window.OPENING_BACKGROUND di bawah.
                      → TIDAK diambil dari Hero, Intro, Memories, atau Story.

   Nama file yang dikenali (urut sesuai bingkai):
     01.jpg   → Bingkai 1 · Polaroid portrait besar (kiri)
     02.jpg   → Bingkai 2 · Frame portrait bergaya editorial (kanan)
     03.jpg   → Bingkai 3 · Persegi kecil (kiri atas)
     04.jpg   → Bingkai 4 · Polaroid kecil (kanan bawah)
     05.jpg   → Bingkai 5 · Frame landscape (bawah / sudut)

   Cara memasukkan foto:
     1. Simpan foto ke folder di atas dengan nama sesuai.
     2. Tidak perlu mengubah HTML, CSS, atau JavaScript.
        Pemetaan dilakukan berdasarkan nama file, bukan posisi hard-code.

   Catatan:
     - Foto yang belum dimasukkan tetap menampilkan placeholder estetis.
     - Foto yang rusak / format tidak didukung browser (HEIC/HEIF)
       juga akan menjaga placeholder tetap tampil.
     - Kelima bingkai bersifat independen: bingkai yang punya foto
       tidak mengubah tampilan bingkai lain.
   ========================================================= */

/* Foto latar khusus Opening Cover. Cukup letakkan file di
   assets/images/opening/background.jpg (tanpa mengubah kode).
   Bila file belum ada / gagal dimuat, placeholder estetis tampil di
   latar deep matcha dengan efek faded + overlay yang sama. */
window.OPENING_BACKGROUND = {
  src: 'assets/images/opening/background.jpg',
  alt: 'Sira Tiara Wangi'
};

window.OPENING_PHOTOS = [
  { slot: 'frame-01', src: 'assets/images/opening/01.jpg',  alt: 'Sira — Bingkai 1',   caption: '' },
  { slot: 'frame-02', src: 'assets/images/opening/02.jpg',  alt: 'Sira — Bingkai 2',   caption: '' },
  { slot: 'frame-03', src: 'assets/images/opening/03.jpg',  alt: 'Sira — Bingkai 3',   caption: '' },
  { slot: 'frame-04', src: 'assets/images/opening/04.jpg',  alt: 'Sira — Bingkai 4',   caption: '' },
  { slot: 'frame-05', src: 'assets/images/opening/05.jpg',  alt: 'Sira — Bingkai 5',   caption: '' }
];
