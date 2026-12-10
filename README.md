# Hi!Cal v2

Situs kalori dan resep rumahan Indonesia, dalam Bahasa Indonesia dan English. Kamu bisa mencari kalori makanan sehari-hari, membaca gizinya dalam format label "Informasi Nilai Gizi" ala BPOM, menghitung kebutuhan energi, mencatat makanan harian, dan memasak resep dengan takaran yang bisa disesuaikan.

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

## Bahasa

Situs tersedia dalam Bahasa Indonesia dan English. Bahasa dipilih otomatis sebelum halaman tampil, dengan urutan:

1. Parameter `?lang=id` atau `?lang=en` di URL. Pilihan ini disimpan.
2. Pilihan yang pernah disimpan (`hical.v2.lang` di `localStorage`).
3. Zona waktu perangkat. Zona waktu Indonesia (WIB, WITA, WIT) memakai Bahasa Indonesia, zona lain memakai English.
4. Bahasa browser, kalau zona waktu tidak terbaca.

Deteksi memakai zona waktu, bukan alamat IP, jadi tidak ada layanan luar yang dipanggil dan tetap jalan offline. Hasil deteksi otomatis tidak disimpan.

Pengunjung bisa ganti bahasa lewat tombol globe (ID/EN) di header, di menu HP, atau di footer. Pilihan itu disimpan dan berlaku di semua halaman.

Untuk menambah atau mengubah teks:

- Teks antarmuka memakai `HiCal.t('teks Indonesia')`. Terjemahan English-nya ada di `assets/js/i18n/en-core.js` (bersama) dan `en-<halaman>.js`. Markup statis memakai atribut `data-i18n`, `data-i18n-html`, dan `data-i18n-attr`.
- Data makanan, resep, dan acuan gizi diterjemahkan lewat `assets/js/data-*-en.js`. Nama asli Indonesia tetap disimpan, jadi pencarian dalam mode English tetap menemukan "nasi goreng" maupun "fried rice".
- Buka halaman dengan `?lang=en`, lalu cek `HiCal.i18n.missing` (teks belum diterjemahkan) dan `HiCal.i18n.missingData` (data belum diterjemahkan) di console. Keduanya harus kosong.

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
    ├── js/data-*-en.js     terjemahan English untuk data di atas
    ├── js/i18n/en-*.js     kamus English untuk teks antarmuka
    ├── js/pages/*.js       logika tiap halaman
    ├── fonts/              Archivo dan Plus Jakarta Sans (lisensi SIL OFL, teks lisensi disertakan)
    └── img/                foto AVIF + JPEG
```

Semua skrip adalah skrip biasa (bukan modul) dan data dimuat sebagai variabel global. Karena itu situs tetap jalan saat dibuka langsung dari `file://`.
