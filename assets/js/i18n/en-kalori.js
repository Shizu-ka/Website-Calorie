/* Hi!Cal v2 — English for kalori.html and assets/js/pages/kalori.js.
   Keys are the exact Indonesian source strings (see H.t in core.js); values are US English.
   Loaded after en-core.js: core and glossary keys are there already. */
window.HICAL_EN = Object.assign(window.HICAL_EN || {}, {

  /* ---------- Static markup (kalori.html) ---------- */
  'Database kalori': 'Calorie database',
  'Makanan dan minuman sehari-hari, lengkap dengan karbohidrat, protein, dan lemaknya. Angkanya untuk satu porsi yang umum disantap, dan takarannya bisa kamu ubah di halaman detail.':
    'Everyday foods and drinks, with their carbs, protein, and fat. The numbers are for one typical serving, and you can change the amount on each food’s page.',
  'Cari dan saring makanan': 'Search and filter foods',
  'Cari: soto, tempe, es teh…': 'Search: soto, tempeh, tea…',
  'Urutkan': 'Sort by',
  'Angka yang ditampilkan': 'Values shown',
  'Per porsi': 'Per serving',
  'Tampilan hasil': 'Results view',
  'Kartu': 'Cards',
  'Tabel': 'Table',
  'Kategori': 'Categories',
  'Daftar makanan': 'Food list',
  'Angka gizi adalah perkiraan, sebagian besar dari TKPI Kemenkes RI dan USDA FoodData Central. Buka halaman detail untuk melihat sumbernya, label gizi lengkap, dan mengubah takaran.':
    'Nutrition figures are estimates, mostly from TKPI (Indonesian Food Composition Table) and USDA FoodData Central. Open a food’s page to see its sources and full nutrition label, and to change the amount.',

  /* the lead once the foods are counted ({n} is formatted) */
  '{n}&nbsp;makanan dan minuman <span class="nw">sehari-hari</span>, lengkap dengan karbohidrat, protein, dan lemaknya. Angkanya untuk satu porsi yang umum disantap, dan takarannya bisa kamu ubah di halaman detail.': {
    one: '{n}&nbsp;everyday food or drink, with its carbs, protein, and fat. The numbers are for one typical serving, and you can change the amount on the food’s page.',
    other: '{n}&nbsp;everyday foods and drinks, with their carbs, protein, and fat. The numbers are for one typical serving, and you can change the amount on each food’s page.'
  },

  /* tile serving in the per-100 view: "per 100 g" (per serving it is en-core's "for 1 plate (150 g)") */
  '100|per {portion}': 'per {portion}',

  /* ---------- Sort orders (select options, table caption, announcements) ---------- */
  'Paling cocok': 'Best match',
  'Nama A–Z': 'Name A–Z',
  'Nama Z–A': 'Name Z–A',
  'Kalori terendah': 'Lowest calories',
  'Kalori tertinggi': 'Highest calories',
  'Karbo terendah': 'Lowest carbs',
  'Karbo tertinggi': 'Highest carbs',
  'Protein terendah': 'Lowest protein',
  'Protein tertinggi': 'Highest protein',
  'Lemak terendah': 'Lowest fat',
  'Lemak tertinggi': 'Highest fat',
  '{count}, urut {order}': '{count}, sorted by {order}',

  /* ---------- Table ("col|" = column heading wording) ---------- */
  'col|Makanan': 'Food',
  'col|Takaran': 'Amount',
  'Energi (kkal)': 'Energy (kcal)',
  'col|Karbohidrat': 'Carbs',
  'Tambah': 'Add',
  'Tambah {name} ke jurnal': 'Add {name} to journal',
  'Energi dan zat gizi per 100 gram (minuman per 100 ml), urutan: {order}. Tombol di judul kolom mengubah urutan.':
    'Energy and nutrients per 100 grams (drinks per 100 ml), sorted by {order}. The buttons in the column headings change the order.',
  'Energi dan zat gizi per porsi, urutan: {order}. Tombol di judul kolom mengubah urutan.':
    'Energy and nutrients per serving, sorted by {order}. The buttons in the column headings change the order.',

  /* ---------- Result count (visible + live region): "7 of 50 foods for “ayam” in Protein sides" ---------- */
  'Tidak ada makanan': 'No foods',
  '{n} makanan': { one: '{n} food', other: '{n} foods' },
  '{n} dari {total} makanan': '{n} of {total} foods',
  '{count} untuk “{q}”': '{count} for “{q}”',
  '{count} di kategori {cat}': '{count} in {cat}',

  /* ---------- Empty states ---------- */
  'Daftar makanan gagal dimuat': 'The food list didn’t load',
  'Muat ulang halaman untuk mencoba lagi.': 'Reload the page to try again.',
  'Muat ulang': 'Reload',
  'Tidak ada “{q}” di kategori {cat}': 'No “{q}” in {cat}',
  'Tapi ada di kategori lain:': 'But it’s in other categories:',
  'Belum ada “{q}” di database': 'No “{q}” in the database yet',
  'Mungkin yang kamu cari salah satu ini:': 'Maybe you’re looking for one of these:',
  'Periksa ejaannya, atau coba kata yang lebih umum seperti “ayam”, “nasi”, atau “teh”.':
    'Check the spelling, or try a more general word like “chicken”, “rice”, or “tea”.',
  'Belum ada makanan di kategori {cat}': 'No foods in {cat} yet',
  'Lihat semua kategori untuk menemukan makanan lain.': 'Look in all categories to find other foods.',
  'Cari di semua kategori': 'Search all categories',

  /* ---------- Toast ---------- */
  'Makanan ini tidak ditemukan lagi. Muat ulang halaman, lalu coba lagi.': 'This food can’t be found anymore. Reload the page and try again.'
});
