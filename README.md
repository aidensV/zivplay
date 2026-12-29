<img src="assets/icon.svg" width="64" height="64" alt="">

# ZivPlay — Pasar Ceria

Anak membantu Zivi si kelinci menyiapkan bekal piknik. Game berbahasa Indonesia ini dirancang untuk anak sekitar usia empat tahun. Setiap kegiatan memakai gambar prabaca, animasi sentuh lembut (**Motion**), efek suara interaktif orisinal (**Howler.js**), dan narasi suara lokal browser (**Web Speech API**) agar anak tetap bisa bermain sebelum lancar membaca.

## Teknologi

- **React 19 + TypeScript + Vite** (build statis untuk **Vercel**, rute `/` dan `/games/pasar-ceria` via React Router & `React.lazy`).
- **Motion** (`motion`) untuk respons sentuh buah, terbang lengkung ke keranjang, pantulan keranjang, serta ekspresi lembut Zivi (menghormati `prefers-reduced-motion`).
- **Howler.js** (`howler`) untuk memutar sprite efek bunyi pendek orisinal yang disintesis di memori (tanpa file audio eksternal atau jaringan runtime).
- **PWA (vite-plugin-pwa + Workbox)** menyimpan aset lokal agar permainan dapat dibuka kembali secara luring setelah pemuatan pertama.
- **Vitest & Playwright** untuk pengujian aturan permainan dan alur Chromium.

## Cara bermain

1. Buka aplikasi di `/` atau langsung ke `/games/pasar-ceria`, lalu ketuk **Mulai**.
2. Ketuk apel, pisang, jeruk, dan stroberi untuk mengenal namanya.
3. Pilih apel sesuai warna, bandingkan ukuran jeruk, lalu ambil dua dari tiga pisang.
4. Masukkan dua apel merah dan satu jeruk besar ke keranjang. Setelah piknik, pilih **Main Lagi** atau **Pulang**.

Ketuk **Ulangi** untuk mendengar petunjuk lagi; dalam mode senyap atau saat suara lokal belum tersedia, tombol ini menyorot petunjuk visual. **Suara** mengaktifkan atau mematikan seluruh audio (pilihan senyap bertahan saat mengulang). **Rumah** mengakhiri sesi dan kembali ke layar pembuka (tetap bisa disentuh saat transisi).

## Narasi dan keterbatasan audio

Game hanya menggunakan **Web Speech API** dengan suara bahasa Indonesia yang ditandai **lokal** oleh browser (`localService === true`). Tag bahasa yang diterima mencakup `id-ID`, `id_ID`, `in-ID`, dan `in_ID` (menyesuaikan Chrome Android/Xiaomi), serta menolak suara jarak jauh (remote) maupun suara bahasa daerah lain (seperti Jawa/Sunda). Game juga memantau event `voiceschanged` bila daftar suara terlambat dimuat.

Game **tidak lagi menyertakan rekaman MP3 cadangan**, tidak memutar musik, dan tidak mengunduh suara dari layanan cloud. Bila perangkat atau browser belum memiliki suara bahasa Indonesia lokal (misalnya Chromium desktop tanpa paket suara lokal), narasi tidak diputar tetapi:

- Seluruh alur permainan tetap berjalan lancar.
- Efek bunyi interaktif Howler.js tetap berbunyi selama tidak dimatikan.
- Petunjuk gambar prabaca tetap ditampilkan dan disorot saat **Ulangi** ditekan.
- Setelah buah keempat dieksplorasi tanpa TTS, tombol **Lanjut** tampil sekitar 2,2 detik sebelum beralih otomatis.

## Menjalankan dan menguji di desktop

Membutuhkan Node.js `>=20.19.0`.

```bash
# Pasang dependensi sesuai lockfile
npm ci

# Jalankan server pengembangan
npm run dev

# Periksa tipe TypeScript, lint, dan unit test
npm run typecheck
npm run lint
npm test

# Bangun bundle produksi (dist/) dan jalankan pratinjau lokal
npm run build
npm run preview
```

Buka `http://127.0.0.1:4173/` atau `http://127.0.0.1:4173/games/pasar-ceria` untuk menguji build produksi dan kemampuan luring PWA. Untuk memeriksa bahwa tidak ada permintaan audio jaringan, buka DevTools → tab **Network**, saring dengan `mp3`, lalu muat ulang halaman dan selesaikan seluruh permainan.

## Struktur proyek

- `src/app/App.tsx` — konfigurasi `MotionConfig`, React Router (`/` dan `/games/pasar-ceria`), serta `React.lazy`.
- `src/shared/audio/` — pengelola narasi Web Speech API lokal (`voice.ts`), sprite efek bunyi WAV in-memory dengan Howler.js (`sfx.ts`), dan koordinator bersama (`audioManager.ts`).
- `src/shared/components/HudControls.tsx` — kontrol bersama Rumah, Ulangi, dan Suara.
- `src/games/pasar-ceria/logic/` — tipe TypeScript dan aturan permainan murni beserta unit test Vitest.
- `src/games/pasar-ceria/art/art.tsx` — ilustrasi SVG orisinal Zivi, kios, keranjang, buah, dan ikon UI.
- `src/games/pasar-ceria/components/` — layar permainan, balon petunjuk, buah interaktif, keranjang, animasi terbang lengkung Motion, dan banner transisi.
- `src/games/pasar-ceria/styles/pasarCeria.module.css` — gaya buku cerita responsif (CSS Modules).
- `vercel.json` — rewrite fallback agar rute `/games/pasar-ceria` dapat dibuka dan dimuat ulang langsung di Vercel.

## Lisensi

[Apache License 2.0](LICENSE)
