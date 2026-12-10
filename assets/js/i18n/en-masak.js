/* Hi!Cal v2 — English for masak.html and assets/js/pages/masak.js.
   Keys are the exact Indonesian source strings (see H.t in core.js); values are US English.
   Loaded after en-core.js: core and glossary keys are there already (units, "{n} porsi", "kkal",
   "Mode masak", "Tutup", "Batalkan", "Lihat semua resep", the nutrition label …). */
window.HICAL_EN = Object.assign(window.HICAL_EN || {}, {

  /* ---------- Per-ingredient unit words ("<Indonesian ingredient>|unit:<unit>", masak.js unitWord) ----------
     en-core.js maps every unit used in data-recipes.js (sdt → tsp, siung → clove/cloves, batang → stalk/stalks,
     lembar → leaf/leaves, buah/butir → just the number …). A few ingredients read better without the unit word:
     "6 shallots", not "6 cloves shallots"; "3 makrut lime leaves", not "3 leaves makrut lime leaves". */
  'bawang merah|unit:siung': '',
  'daun bawang|unit:batang': '',
  'daun jeruk|unit:lembar': '',
  'daun salam|unit:lembar': '',
  'daun kunyit|unit:lembar': '',

  /* ---------- Head: crumbs, facts, cook-mode call to action ---------- */
  'Lokasi': 'Breadcrumb',
  'Persiapan': 'Prep',
  'Memasak': 'Cook',
  'Total': 'Total',
  'Porsi': 'Servings',
  'fakta|Porsi': 'Makes', /* the facts row: "Makes 4 servings", as on resep's featured card */
  'Energi per porsi': 'Per serving', /* the facts row: "Energy per serving" wrapped to two lines at 1280–1440px and pushed its value below the others */
  'Satu langkah per layar dengan huruf besar, dan layar tidak meredup selama memasak.':
    'One step per screen in large type, and your screen stays on while you cook.',
  'Satu langkah per layar dengan huruf besar.': 'One step per screen in large type.',
  'Info gizi': 'Nutrition',

  /* ---------- Ingredients and the servings scaler ---------- */
  'Bahan': 'Ingredients',
  'untuk {n} porsi': { one: 'for {n} serving', other: 'for {n} servings' },
  'Bahan untuk {n} porsi': { one: 'Ingredients for {n} serving', other: 'Ingredients for {n} servings' },
  '(1 sampai 24)': '(1 to 24)',
  'Kurangi porsi': 'Fewer servings',
  'Tambah porsi': 'More servings',
  'Kembali ke {n} porsi': { one: 'Reset to {n} serving', other: 'Reset to {n} servings' },
  'Total resep': 'Recipe total',
  'Takaran untuk {n} porsi.': { one: 'Amounts for {n} serving.', other: 'Amounts for {n} servings.' },
  'Total resep {kcal} kkal.': 'Recipe total: {kcal} kcal.',
  'secukupnya': 'as needed',
  'Salin daftar belanja': 'Copy shopping list',
  'Hapus centang': 'Uncheck all',
  '{done} dari {n} bahan dicentang': { one: '{done} of {n} ingredient checked', other: '{done} of {n} ingredients checked' },
  '{n} bahan. Centang yang sudah siap.': { one: '{n} ingredient. Check it off when it’s ready.', other: '{n} ingredients. Check off the ones you have ready.' },
  'Centang dihapus.': 'All ingredients unchecked.',
  'Daftar bahan untuk resep ini belum tersedia.': 'The ingredient list for this recipe isn’t available yet.',

  /* copied shopping list (plain text) */
  '{title}: bahan untuk {n} porsi': { one: '{title}: ingredients for {n} serving', other: '{title}: ingredients for {n} servings' },
  'Resep: {url}': 'Recipe: {url}',
  'Daftar belanja disalin.': 'Shopping list copied.',
  'Daftar belanja gagal disalin. Pilih teks daftar bahan di halaman ini, lalu salin manual.':
    'Couldn’t copy the shopping list. Select the ingredient list on this page and copy it yourself.',

  /* ---------- Steps and timers ---------- */
  'Langkah': 'Steps',
  'Langkah {n}:': 'Step {n}:',
  'langkah {n}': 'step {n}',
  'Langkah memasak untuk resep ini belum tersedia.': 'The cooking steps for this recipe aren’t available yet.',
  'Tips': 'Tips',
  'Timer {name}': 'Timer: {name}',
  'Mulai timer {time}': 'Start {time} timer',
  'untuk {name}': 'for “{name}”',
  'Jeda': 'Pause',
  'Lanjut': 'Resume',
  'Ulangi': 'Restart',
  'Hentikan timer': 'Stop timer',
  'Hentikan timer {name}': 'Stop timer: {name}',
  'Berjalan': 'Running',
  'Dijeda': 'Paused',
  'Selesai': 'Done',
  '{n} menit': { one: '{n} minute', other: '{n} minutes' },
  '{n} jam': { one: '{n} hour', other: '{n} hours' },
  'Timer {name} dimulai, {time}.': 'Timer started: {name}, {time}.',
  'Timer {name} dijeda.': 'Timer paused: {name}.',
  'Timer {name} dilanjutkan.': 'Timer resumed: {name}.',
  'Timer {name} diulang dari awal.': 'Timer restarted: {name}.',
  'Timer {name} dihentikan.': 'Timer stopped: {name}.',
  'Timer {name} selesai': 'Time’s up: {name}',

  /* ---------- Cook mode ---------- */
  'Mode masak: {title}': 'Cook mode: {title}',
  'Mode masak dibuka.': 'Cook mode opened.',
  'Sebelumnya': 'Previous',
  'Berikutnya': 'Next',
  'Selesai, tutup mode masak': 'Done, close cook mode',
  'Tekan {prev} atau {next} untuk pindah langkah': 'Press {prev} or {next} to change steps',
  'Langkah {i} dari {n}': 'Step {i} of {n}',
  'Timer lain': 'Other timers',
  'buka langkah {n}': 'go to step {n}',

  /* ---------- Nutrition aside ---------- */
  'Info gizi per porsi': 'Nutrition per serving',
  '1 porsi': '1 serving',
  '(± {g} g)': '(about {g} g)',
  'Tambah 1 porsi ke jurnal': 'Add 1 serving to journal',
  'Cetak resep': 'Print recipe',
  'Angka gizi per porsi adalah perkiraan yang dihitung dari daftar bahan resep ini.':
    'Nutrition per serving is an estimate based on this recipe’s ingredient list.',
  'Bahan tanpa takaran (secukupnya) tidak ikut dihitung.': 'Ingredients without an amount (“as needed”) aren’t counted.',
  'Hasilnya bisa bergeser, tergantung merek bahan dan besar porsimu.':
    'Actual values vary with the brands you use and the size of your servings.',
  'Kalori {name} di daftar makanan': 'Calories in {name} on the food list',

  /* ---------- More recipes, not found ---------- */
  'Masak apa lagi?': 'What else to cook?',
  'Resep lainnya': 'More recipes',
  'Resep tidak ditemukan': 'Recipe not found',
  'Tidak ada resep dengan alamat ini. Mungkin tautannya terpotong atau salah ketik. Pilih resep dari daftar, ya.':
    'There’s no recipe at this address. The link may be cut off or mistyped. Please pick a recipe from the list.',
  'Alamat ini belum menyebut resep mana yang mau kamu buka. Pilih resep dari daftar, ya.':
    'This address doesn’t say which recipe to open. Please pick a recipe from the list.'
});
