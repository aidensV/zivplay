<img src="assets/icon.svg" width="64" height="64" alt="">

# ZivPlay — Pasar Ceria

Anak membantu Zivi si kelinci menyiapkan bekal piknik. Game berbahasa Indonesia ini dirancang untuk anak sekitar usia empat tahun. Setiap kegiatan menggunakan gambar dan narasi agar anak bisa bermain sebelum lancar membaca.

## Cara bermain

1. Unduh dan ekstrak seluruh proyek. Buka [index.html](index.html) di browser modern, lalu ketuk **Mulai**.
2. Ketuk apel, pisang, jeruk, dan stroberi untuk mengenal namanya.
3. Pilih apel sesuai warna, bandingkan ukuran jeruk, lalu ambil dua dari tiga pisang.
4. Masukkan dua apel merah dan satu jeruk besar ke keranjang. Setelah piknik, pilih **Main Lagi** atau **Pulang**.

Ketuk **Ulangi** untuk mendengar petunjuk lagi. Dalam mode senyap, tombol itu menyorot petunjuk visual. **Suara** mengaktifkan atau mematikan audio. **Rumah** mengakhiri sesi dan kembali ke layar pembuka.

## Narasi dan penggunaan data

Game mengutamakan suara bahasa Indonesia yang ditandai lokal oleh browser melalui Web Speech API. Di halaman awal, game tidak mengunduh MP3. Jika suara lokal tersedia dan berfungsi, game terus menggunakan suara perangkat.

Jika suara lokal belum tersedia atau gagal mulai, game meminta klip MP3 untuk kalimat yang sedang dibutuhkan. Seluruh 41 klip cadangan berukuran sekitar 594 KB. Klip ini dibuat dengan Sound dan disunting untuk permainan. Beberapa arahan dipersingkat. Suara dan pelafalan dapat berbeda dari suara perangkat.

Untuk bermain luring, simpan seluruh folder termasuk aset. Saat membuka versi web, klip yang belum tersimpan di browser memerlukan koneksi ke situs. Jika audio tidak tersedia, petunjuk gambar tetap bisa digunakan.

## Menjalankan proyek

Proyek menggunakan HTML, CSS, JavaScript, dan SVG tanpa proses build. Untuk menguji lewat HTTP, jalankan perintah berikut dari folder proyek.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Buka [localhost:8000](http://127.0.0.1:8000/). Untuk memeriksa penggunaan data, buka panel Network, saring permintaan dengan kata `mp3`, lalu muat ulang halaman dan ketuk **Mulai**.

## Struktur proyek

- [index.html](index.html) dan [styles.css](styles.css) mengatur layar permainan dan tata letak responsif.
- [js/game.js](js/game.js) mengatur aktivitas, keranjang, dan perpindahan layar.
- [js/art.js](js/art.js) menggambar Zivi, kios, buah, dan ikon dalam format SVG.
- [js/audio.js](js/audio.js) mengelola narasi serta efek bunyi.
- [js/voice-manifest.js](js/voice-manifest.js) memasangkan teks dengan [klip cadangan](assets/voice/id/).

## Lisensi

[Apache License 2.0](LICENSE)
