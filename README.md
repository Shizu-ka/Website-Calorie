# Hi!Cal v2

Situs kalori dan resep rumahan berbahasa Indonesia. Kamu bisa mencari kalori makanan sehari-hari, membaca gizinya dalam format label "Informasi Nilai Gizi" ala BPOM, menghitung kebutuhan energi, mencatat makanan harian, dan memasak resep dengan takaran yang bisa disesuaikan.

v2 adalah desain ulang total dari versi pertama. Versi pertama tetap ada di branch `main`.

## Halaman

| Halaman | Isi |
|---|---|
| `index.html` | Beranda: pencarian makanan, label gizi interaktif, makanan sehari-hari, kebutuhan harian, resep pilihan |
| `kalori.html` | Daftar 50 makanan dan minuman: cari (tahan salah ketik), filter kategori, urutkan, tampilan kartu atau tabel |
| `makanan.html?id=…` | Detail makanan: label gizi per porsi atau per gram, berapa lama membakarnya, perbandingan dengan makanan lain |
| `resep.html` | Daftar resep: cari berdasarkan nama atau bahan, filter tingkat kesulitan dan waktu |
| `masak.html?id=…` | Detail resep: takaran 1–24 porsi, daftar bahan yang bisa dicentang, timer per langkah, mode masak layar penuh, gizi per porsi |
| `kalkulator.html` | Kebutuhan energi harian (Mifflin–St Jeor × tingkat aktivitas), IMT, target makro; target bisa disimpan dan dipakai di semua halaman |
| `jurnal.html` | Jurnal makan per hari dan per waktu makan, ringkasan terhadap target, grafik 7 hari, ekspor/impor JSON |

## Cara menjalankan

Tidak perlu build atau instalasi. Pilih salah satu:

- Buka `index.html` langsung di browser (bisa dari `file://`).
- Atau jalankan server statis dari root repo, lalu buka `http://localhost:8000/`:
  ```sh
  python3 -m http.server 8000
  ```
- Di GitHub Pages, situs jalan apa adanya dari root branch ini.

## Data dan perhitungan

- **Gizi makanan:** per 100 g (atau 100 ml), terutama dari TKPI (Tabel Komposisi Pangan Indonesia) 2017, sebagian dari USDA FoodData Central dan label kemasan. Sumber tiap makanan tercantum di halaman detailnya.
- **%AKG:** dihitung terhadap Acuan Label Gizi BPOM No. 10 Tahun 2026 (2.150 kkal), atau terhadap target pribadi kalau sudah disimpan di kalkulator.
- **Batas gula:** 50 g/hari (Permenkes No. 30 Tahun 2013).
- **Kategori IMT:** Permenkes No. 41 Tahun 2014.
- **Kebutuhan energi:** Mifflin–St Jeor (1990).
- **Energi aktivitas:** nilai MET dari 2024 Adult Compendium of Physical Activities.

Angka di situs ini adalah perkiraan untuk orang dewasa sehat, bukan nasihat medis.

## Privasi

Profil, target, jurnal, dan daftar makanan yang terakhir dilihat hanya disimpan di `localStorage` browser kamu (awalan `hical.v2.`). Tidak ada data yang dikirim ke server. Gunakan ekspor JSON di halaman jurnal untuk cadangan atau pindah perangkat.

## Struktur

```
.
├── *.html                  7 halaman
└── assets/
    ├── css/hical.css       design system (token warna, tipografi, komponen, tema terang/gelap)
    ├── css/pages/*.css     gaya khusus tiap halaman
    ├── js/core.js          API bersama window.HiCal: pencarian, perhitungan, penyimpanan, header/footer, komponen UI
    ├── js/data-*.js        data makanan, resep, dan acuan gizi
    ├── js/pages/*.js       logika tiap halaman
    ├── fonts/              Archivo dan Plus Jakarta Sans (lisensi SIL OFL, teks lisensi disertakan)
    └── img/                foto AVIF + JPEG
```

Semua skrip adalah skrip biasa (bukan modul) dan data dimuat sebagai variabel global. Karena itu situs tetap jalan saat dibuka langsung dari `file://`.
