/* Hi!Cal v2 — English for core.js (header, footer, shared UI) and the shared glossary.
   Keys are the exact Indonesian source strings (see H.t in core.js); values are US English.
   A value is a string, or {one, other} picked by vars.n (H.t) / qty (H.unitLabel).
   Page strings live in en-<page>.js, loaded after this file. */
window.HICAL_EN = Object.assign(window.HICAL_EN || {}, {

  /* ---------- <title> and meta description of every page (applied by core) ---------- */
  'Hi!Cal — Kalori makanan Indonesia & resep rumahan': 'Hi!Cal — Indonesian food calories & home recipes',
  'Cari kalori makanan Indonesia, hitung kebutuhan energi harian, catat jurnal makan, dan masak resep rumahan dengan info gizi per porsi.':
    'Look up calories in Indonesian food, work out your daily energy needs, keep a food journal, and cook home recipes with nutrition info per serving.',
  'Kalori makanan — Hi!Cal': 'Food calories — Hi!Cal',
  'Database kalori makanan dan minuman sehari-hari di Indonesia, dari nasi goreng sampai es teh manis. Cari, saring per kategori, dan bandingkan energi, karbohidrat, protein, serta lemak per porsi atau per 100 gram.':
    'Calories in everyday Indonesian food and drinks, from nasi goreng to sweet iced tea. Search, filter by category, and compare energy, carbs, protein, and fat per serving or per 100 grams.',
  'Detail makanan — Hi!Cal': 'Food details — Hi!Cal',
  'Kalori, karbohidrat, protein, dan lemak makanan Indonesia per porsi. Atur takarannya sendiri, lihat label gizinya, dan bandingkan dengan makanan lain.':
    'Calories, carbs, protein, and fat in Indonesian food per serving. Set your own amount, see the nutrition label, and compare it with other foods.',
  'Resep — Hi!Cal': 'Recipes — Hi!Cal',
  'Resep rumahan Indonesia dengan takaran jelas dan info gizi per porsi. Cari berdasarkan nama masakan atau bahan yang ada di dapurmu, lalu saring menurut tingkat kesulitan dan waktu.':
    'Indonesian home recipes with clear measurements and nutrition info per serving. Search by dish or by what’s in your kitchen, then filter by difficulty and time.',
  'Detail resep — Hi!Cal': 'Recipe details — Hi!Cal',
  'Resep rumahan dengan takaran yang bisa disesuaikan untuk 1–24 porsi, langkah demi langkah dengan timer, mode masak layar penuh, dan info gizi per porsi.':
    'Home recipes you can scale for 1–24 servings, step by step with timers, a full-screen cook mode, and nutrition info per serving.',
  'Kalkulator kebutuhan energi — Hi!Cal': 'Energy needs calculator — Hi!Cal',
  'Hitung perkiraan kebutuhan energi harianmu dengan rumus Mifflin–St Jeor, lengkap dengan target karbohidrat, protein, lemak, serat, dan IMT. Simpan sebagai target, lalu semua label gizi di Hi!Cal ikut menyesuaikan.':
    'Estimate your daily energy needs with the Mifflin–St Jeor equation, with targets for carbs, protein, fat, and fiber, plus your BMI. Save it as your target and every nutrition label on Hi!Cal adjusts.',
  'Jurnal makan — Hi!Cal': 'Food journal — Hi!Cal',
  'Catat makan harianmu, lihat total kalori, karbohidrat, protein, lemak, dan serat terhadap targetmu, lalu pantau tren 7 hari. Semua tersimpan di peramban kamu sendiri.':
    'Log what you eat each day, see your calories, carbs, protein, fat, and fiber against your target, and follow your 7-day trend. Everything stays in your own browser.',

  /* ---------- Header, menu, language, theme ---------- */
  'Langsung ke konten': 'Skip to content',
  'Hi!Cal versi 2, beranda': 'Hi!Cal version 2, home',
  'Utama': 'Main',
  'Kalori': 'Calories',
  'Resep': 'Recipes',
  'Kalkulator': 'Calculator',
  'Jurnal': 'Journal',
  'Hari ini': 'Today',
  'Hari ini {total} kkal dari target {target} kkal, buka jurnal': 'Today {total} kcal of your {target} kcal target, open journal',
  'Hari ini {total} kkal dari acuan {target} kkal, buka jurnal': 'Today {total} kcal of the {target} kcal reference, open journal',
  'Buka menu': 'Open menu',
  'Tutup menu': 'Close menu',
  'Ganti ke mode terang': 'Switch to light mode',
  'Ganti ke mode gelap': 'Switch to dark mode',
  'Mode terang': 'Light mode',
  'Mode gelap': 'Dark mode',
  'Bahasa': 'Language',
  'English (EN). Ganti ke Bahasa Indonesia': 'English (EN). Switch to Bahasa Indonesia',

  /* ---------- Footer ---------- */
  'Kalori makanan Indonesia, resep rumahan, dan jurnal makan harian. Semua data tersimpan di peramban kamu sendiri.':
    'Calories in Indonesian food, home recipes, and a daily food journal. All your data stays in your own browser.',
  'Jelajahi': 'Explore',
  'Kalori makanan': 'Food calories',
  'Kalkulator kebutuhan': 'Energy needs calculator',
  'Jurnal makan': 'Food journal',
  'Sumber data': 'Data sources',
  'TKPI Kemenkes RI': 'TKPI (Indonesian Food Composition Table)',
  'Label kemasan &amp; FatSecret (sebagian kecil)': 'Package labels &amp; FatSecret (a few foods)',
  'Acuan Label Gizi BPOM': 'BPOM nutrition label reference',
  '© {year} Hi!Cal · Angka gizi adalah perkiraan.': '© {year} Hi!Cal · Nutrition figures are estimates.',
  'Tekan {key} untuk mencari': 'Press {key} to search',

  /* ---------- Numbers, units, durations ---------- */
  'kkal': 'kcal',
  '{m} mnt': '{m} min',
  '{h} jam': '{h} h',
  '{n} porsi': { one: '{n} serving', other: '{n} servings' },
  '2 porsi': '2 servings',
  '{n} kkal/porsi': '{n} kcal/serving',
  'per {portion}': 'for {portion}', /* "270 kcal for 1 plate (150 g)" */
  'per porsi': 'per serving',
  'unit:g': 'g',
  'unit:mg': 'mg',
  'unit:kg': 'kg',
  'unit:ml': 'ml',
  'unit:l': 'L',
  'unit:cm': 'cm',
  'unit:sdt': 'tsp',
  'unit:sdm': 'tbsp',
  'unit:siung': { one: 'clove', other: 'cloves' },
  'unit:batang': { one: 'stalk', other: 'stalks' },
  'unit:lembar': { one: 'leaf', other: 'leaves' },
  /* count words: English just says the number ("2 potatoes", "3 eggs") */
  'unit:buah': '',
  'unit:butir': '',
  'unit:porsi': { one: 'serving', other: 'servings' },

  /* ---------- Categories, meals, goals, difficulty (labels only: the ids never change) ---------- */
  'Hidangan': 'Dishes',
  'Makanan pokok': 'Staples',
  'Lauk-pauk': 'Protein sides',
  'Sayur': 'Vegetables',
  'Buah': 'Fruit',
  'Jajanan': 'Street snacks',
  'Minuman': 'Drinks',
  'Semua': 'All',
  'Sarapan': 'Breakfast',
  'Makan siang': 'Lunch',
  'Makan malam': 'Dinner',
  'Camilan': 'Snacks',
  'Turunkan berat': 'Lose weight',
  'Jaga berat': 'Maintain weight',
  'Naikkan berat': 'Gain weight',
  'Defisit ±500 kkal/hari, kira-kira 0,5 kg per minggu.': 'A deficit of about 500 kcal a day, to lose roughly 0.5 kg a week.',
  'Makan sesuai kebutuhan energi harianmu.': 'Eat to match your daily energy needs.',
  'Surplus ±300 kkal/hari untuk kenaikan bertahap.': 'A surplus of about 300 kcal a day, for gradual gain.',
  'Mudah': 'Easy',
  'Sedang': 'Medium',
  'Sulit': 'Hard',
  'Menantang': 'Challenging',

  /* ---------- Nutrients and the nutrition label ---------- */
  'Energi': 'Energy',
  'Energi:': 'Energy:',
  'Karbohidrat': 'Carbs',
  'Karbo': 'Carbs',
  'Protein': 'Protein',
  'Lemak': 'Fat',
  'Serat': 'Fiber',
  'Gula': 'Sugars',
  'Natrium': 'Sodium',
  'IMT': 'BMI',
  'AKG': 'Daily Value',
  '% AKG': '% DV',
  '% AKG*': '% DV*',
  'Sumber energi: karbohidrat {carbs}%, protein {protein}%, lemak {fat}%': 'Energy sources: carbs {carbs}%, protein {protein}%, fat {fat}%',
  'Informasi Nilai Gizi': 'Nutrition Information',
  'Informasi nilai gizi': 'Nutrition information',
  'Informasi nilai gizi {name}': 'Nutrition information, {name}',
  'Takaran saji': 'Serving size',
  'Jumlah per sajian': 'Amount per serving',
  'Energi total': 'Total energy',
  'Energi dari lemak': 'Energy from fat',
  'Lemak total': 'Total fat',
  'Karbohidrat total': 'Total carbohydrate',
  'Serat pangan': 'Dietary fiber',
  'tidak ada data': 'no data',
  '*Persen AKG berdasarkan target energimu, {kcal} kkal per hari, dari <a href="kalkulator.html">Kalkulator</a>.':
    '*Percent Daily Values are based on your energy target of {kcal} kcal a day, from the <a href="kalkulator.html">Calculator</a>.',
  '*Persen AKG berdasarkan kebutuhan energi 2150 kkal. Kebutuhan energi Anda mungkin lebih tinggi atau lebih rendah.':
    '*Percent Daily Values (% DV) are based on a 2,150 kcal diet. Your energy needs may be higher or lower.',

  /* ---------- Search suggestions (combobox) ---------- */
  'Saran pencarian': 'Search suggestions',
  'Tidak ada hasil untuk “{q}”.': 'No results for “{q}”.',
  'Tidak ada hasil.': 'No results.',
  '{n} saran tersedia.': { one: '{n} suggestion available.', other: '{n} suggestions available.' },
  'Gunakan panah atas dan bawah untuk memilih.': 'Use the up and down arrow keys to choose.',

  /* ---------- Toasts and the add-to-journal sheet ---------- */
  'Belum tersimpan. Penyimpanan peramban penuh atau diblokir.': 'Not saved. Your browser storage is full or blocked.',
  'Tutup': 'Close',
  'Batal': 'Cancel',
  'Batalkan': 'Undo',
  'Dibatalkan.': 'Undone.',
  'Buka jurnal': 'Open journal',
  'Tambah ke jurnal': 'Add to journal',
  'Tambah ke jurnal hari ini': 'Add to today’s journal',
  'Jumlah': 'Amount',
  'dalam gram': 'in grams',
  'dalam mililiter': 'in milliliters',
  'Jumlah porsi': 'Servings',
  'Kurangi setengah porsi': 'Half a serving less',
  'Tambah setengah porsi': 'Half a serving more',
  'Waktu makan': 'Meal',
  '{name} ditambahkan ke {meal}.': '{name} added to {meal}.',

  /* ---------- Shared glossary (use these keys on pages for consistent wording) ---------- */
  'Hitung kebutuhanmu': 'Calculate your needs',
  'Ubah target': 'Change target',
  'Lihat semua makanan': 'See all foods',
  'Lihat semua resep': 'See all recipes',
  'Cari': 'Search',
  'Cari makanan': 'Search foods',
  'Hapus pencarian': 'Clear search',
  'Hapus filter': 'Clear filters',
  'Simpan': 'Save',
  'Hapus': 'Delete',
  'Salin': 'Copy',
  'Cetak': 'Print',
  'Mode masak': 'Cook mode'
});
