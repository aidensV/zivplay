/* ZivPlay — Pasar Ceria
 * Peta statis narasi bahasa Indonesia -> id file rekaman lokal (tanpa fetch manifest).
 * Kompatibel dengan file:// maupun hosting statis (mis. Vercel).
 */
(function (global) {
  'use strict';

  global.ZivVoiceManifest = {
    basePath: 'assets/voice/id/',
    extension: '.mp3',
    cues: {
      'Ayo kenali buahnya! Ketuk buah di meja, yuk!': 'mulai',
      'Apel merah! Manis dan renyah.': 'apel-merah',
      'Pisang kuning! Enak dan lembut.': 'pisang',
      'Jeruk! Bulat dan segar.': 'jeruk',
      'Stroberi! Merah mungil.': 'stroberi',
      'Ayo pilih warna!': 'warna',
      'Pilih apel merah!': 'pilih-merah',
      'Pilih apel hijau!': 'pilih-hijau',
      'Itu apel hijau. Cari yang merah, ya!': 'cari-merah',
      'Itu apel merah. Cari yang hijau, ya!': 'cari-hijau',
      'Hebat! Apel merah!': 'tepat-merah',
      'Hebat! Apel hijau!': 'tepat-hijau',
      'Ayo pilih ukuran!': 'ukuran',
      'Pilih jeruk besar!': 'pilih-besar',
      'Pilih jeruk kecil!': 'pilih-kecil',
      'Itu jeruk kecil. Pilih yang besar, ya!': 'cari-besar',
      'Itu jeruk besar. Pilih yang kecil, ya!': 'cari-kecil',
      'Betul! Jeruk besar!': 'tepat-besar',
      'Betul! Jeruk kecil!': 'tepat-kecil',
      'Ayo hitung pisang!': 'hitung',
      'Ada tiga pisang. Ambil dua pisang, ya! Ketuk satu per satu.': 'dua-pisang',
      'Satu! Satu pisang lagi, ya!': 'satu',
      'Dua! Hore!': 'dua',
      'Ayo isi pesanan!': 'pesanan',
      'Pesanan piknik! Masukkan dua apel merah dan satu jeruk besar.': 'bekal',
      'Sudah dua pisang!': 'sudah-dua',
      'Itu apel hijau. Kita butuh apel merah!': 'butuh-merah',
      'Apel merah sudah dua. Cari jeruk besar!': 'cari-jeruk',
      'Itu jeruk kecil. Kita butuh jeruk besar!': 'butuh-besar',
      'Jeruk besar sudah ada. Cari apel merah!': 'cari-apel',
      'Satu apel merah! Lanjut cari buahnya, ya!': 'satu-apel',
      'Satu apel merah! Tinggal satu apel merah lagi.': 'sisa-apel',
      'Dua apel merah! Tinggal jeruk besar!': 'sisa-jeruk',
      'Satu jeruk besar! Tinggal dua apel merah lagi.': 'sisa-dua',
      'Satu jeruk besar! Tinggal satu apel merah lagi.': 'sisa-satu',
      'Lengkap! Ayo piknik!': 'lengkap',
      'Hore, ayo piknik!': 'piknik',
      'Hore! Bekal piknik siap! Terima kasih sudah membantu Zivi!': 'akhir',
      'Apel merah sudah dua! Cari jeruk besar, yuk!': 'cukup',
      'Selamat datang di Pasar Ceria! Ayo ketuk tombol Mulai!': 'sambut',
      'Apel hijau! Segar sekali.': 'apel-hijau'
    }
  };
})(window);
