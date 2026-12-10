/* Hi!Cal v2 — English for resep.html and assets/js/pages/resep.js.
   Keys are the exact Indonesian source strings (see H.t in core.js); values are US English.
   Loaded after en-core.js: core and glossary keys are there already. */
window.HICAL_EN = Object.assign(window.HICAL_EN || {}, {

  /* ---------- Static markup (resep.html) ---------- */
  'Resep rumahan': 'Home recipes',
  'Mau masak apa hari ini?': 'What are you cooking today?',
  'Resep rumahan dengan takaran yang jelas dan info gizi per porsi. Cari dari nama masakan, atau dari bahan yang sudah ada di dapurmu.':
    'Home recipes with clear measurements and nutrition info per serving. Search by dish, or by the ingredients already in your kitchen.',
  'Semua resep': 'All recipes',
  'Ketik satu bahan atau beberapa sekaligus, misalnya “santan” atau “telur tempe”, untuk melihat resep yang memakainya.':
    'Type one ingredient or a few at once, like “coconut milk” or “egg tempeh”, to see the recipes that use them.',
  'Cari resep atau bahan': 'Search recipes or ingredients',
  'Nama resep atau bahan': 'Recipe or ingredient',
  'Tingkat kesulitan': 'Difficulty',
  'Total waktu': 'Total time',
  'Urutkan': 'Sort by',
  'Belum ada resep yang cocok': 'No matching recipes',
  'Tentang angka per porsi': 'About the per-serving numbers',
  'Info gizi di setiap resep adalah perkiraan, dihitung dari daftar bahannya.':
    'The nutrition info on every recipe is an estimate, worked out from its ingredient list.',
  'Setiap bahan dihitung sesuai takarannya memakai nilai TKPI Kemenkes RI atau USDA FoodData Central. Totalnya lalu dibagi dengan jumlah porsi di resep.':
    'Each ingredient is counted at its listed amount, using values from TKPI (Indonesian Food Composition Table) or USDA FoodData Central. The total is then divided by the number of servings in the recipe.',
  'Hasil di dapurmu bisa berbeda. Besar porsi yang kamu ambil, merek bahan, dan banyaknya minyak yang ikut terserap mengubah angkanya.':
    'Your results may differ. How big a serving you take, the brands you use, and how much oil gets soaked up all change the numbers.',
  'Cari kalori makanan lain': 'Look up calories in other foods',

  /* ---------- Featured recipe ---------- */
  'Pilihan hari ini': 'Today’s pick',
  'Untuk': 'Makes',
  '<span class="num">{n}</span> porsi': { one: '<span class="num">{n}</span> serving', other: '<span class="num">{n}</span> servings' },
  'Per porsi': 'Per serving',
  'Lihat resep': 'See recipe',

  /* ---------- Filters and sort (labels only: level=, cepat=, urut= values never change) ---------- */
  'chip|resep': { one: 'recipe', other: 'recipes' },
  'Paling lama': 'Up to',
  'Pilihan kami': 'Our picks',
  'Waktu tersingkat': 'Shortest time',
  'Kalori terendah': 'Lowest calories',
  'Nama A–Z': 'Name A–Z',

  /* ---------- Ingredient hint on a card ---------- */
  'Pakai: {list}': 'Uses: {list}',
  'dan {n} bahan lain': { one: 'and {n} more ingredient', other: 'and {n} more ingredients' },

  /* ---------- Results count (live region) ---------- */
  '<b class="tnum">{n}</b> resep': { one: '<b class="tnum">{n}</b> recipe', other: '<b class="tnum">{n}</b> recipes' },
  '<b class="tnum">{n}</b> dari {total} resep': '<b class="tnum">{n}</b> of {total} recipes',
  '<b class="tnum">{n}</b> resep untuk “{q}”': { one: '<b class="tnum">{n}</b> recipe for “{q}”', other: '<b class="tnum">{n}</b> recipes for “{q}”' },
  '<b class="tnum">{n}</b> dari {total} resep untuk “{q}”': '<b class="tnum">{n}</b> of {total} recipes for “{q}”',
  'tingkat {level}': '{level}',
  'paling lama {n} mnt': '{n} min or less',
  'Tidak ada resep yang cocok': 'No matching recipes',
  'Tidak ada resep yang cocok untuk “{q}”': 'No recipes match “{q}”',
  'Belum ada resep': 'No recipes yet',

  /* ---------- Empty states ---------- */
  ', misalnya nama bahan seperti “{a}”': ', for example an ingredient like “{a}”',
  ', misalnya nama bahan seperti “{a}” atau “{b}”': ', for example an ingredient like “{a}” or “{b}”',
  'Tidak ada resep untuk “{q}” dengan filter yang kamu pilih. Coba kata lain{ex}, atau hapus filter untuk melihat semua resep.':
    'No recipes for “{q}” with the filters you picked. Try another word{ex}, or clear the filters to see all recipes.',
  'Belum ada resep yang memakai semua kata di “{q}”. Coba satu bahan saja, misalnya “{a}” atau “{b}”.':
    'No recipe uses all the words in “{q}” yet. Try just one ingredient, like “{a}” or “{b}”.',
  'Belum ada resep atau bahan bernama “{q}”. Coba kata lain{ex}.':
    'No recipe or ingredient matches “{q}” yet. Try another word{ex}.',
  'Belum ada resep {level} yang selesai dalam {n} menit. Hapus filter untuk melihat semua resep.':
    'There are no {level} recipes ready in {n} minutes or less yet. Clear the filters to see all recipes.',
  'Belum ada resep yang selesai dalam {n} menit. Hapus filter untuk melihat semua resep.':
    'There are no recipes ready in {n} minutes or less yet. Clear the filters to see all recipes.',
  'Belum ada resep {level} di sini. Hapus filter untuk melihat semua resep.':
    'There are no {level} recipes here yet. Clear the filters to see all recipes.',
  'Belum ada resep di sini. Hapus filter untuk melihat semua resep.':
    'There are no recipes here yet. Clear the filters to see all recipes.',
  'Resep belum tersedia': 'Recipes aren’t available',
  'Daftar resep gagal dimuat. Muat ulang halaman ini untuk mencoba lagi.': 'The recipe list didn’t load. Reload this page to try again.'
});
