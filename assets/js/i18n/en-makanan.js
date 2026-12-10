/* Hi!Cal v2 — English for makanan.html and assets/js/pages/makanan.js.
   Keys are the exact Indonesian source strings (see H.t in core.js); values are US English.
   Loaded after en-core.js: core and glossary keys are there already. */
window.HICAL_EN = Object.assign(window.HICAL_EN || {}, {

  /* ---------- Static markup (makanan.html) ---------- */
  'Lokasi': 'Breadcrumb',
  'Detail makanan': 'Food details',
  'Takaran': 'Amount',
  'Berat': 'Weight',
  'Volume': 'Volume',
  'Geser untuk mengubah berat': 'Slide to change the weight',
  'Porsi ini dalam sehari': 'This serving in your day',
  'Butuh berapa lama untuk membakarnya?': 'How long would it take to burn it off?',
  'Komposisi energi': 'Where the energy comes from',
  'Per 100 g': 'Per 100 g',
  'Bandingkan dengan makanan lain': 'Compare with another food',
  'Pilih makanan lain untuk melihat selisih energi, karbohidrat, protein, dan lemaknya.':
    'Pick another food to see how they differ in energy, carbs, protein, and fat.',
  'Cari makanan untuk dibandingkan': 'Search for a food to compare',
  'Cari: nasi putih, tempe goreng…': 'Search: white rice, tempeh…',
  'Masak sendiri di rumah': 'Make it at home',
  'Gizi resep ini dihitung dari bahan dan takarannya sendiri, jadi angkanya bisa berbeda dari label gizi di halaman ini.':
    'This recipe’s nutrition is worked out from its own ingredients and amounts, so the numbers can differ from the nutrition label on this page.',
  'Makanan serupa': 'Similar foods',
  'Minuman serupa': 'Similar drinks',
  'Lihat semua': 'See all',

  /* ---------- Not found ---------- */
  'Makanan tidak ditemukan': 'Food not found',
  'Pilih makanan': 'Choose a food',
  'Makanan ini tidak ada di Hi!Cal': 'This food isn’t on Hi!Cal',
  'Kami tidak menemukan makanan dari tautan ini. Mungkin alamatnya salah ketik atau sudah berubah. Cari makanannya dari daftar kalori.':
    'We couldn’t find a food for this link. The address may have a typo, or it may have changed. Look for the food in the calorie list.',
  'Belum ada makanan yang dipilih': 'No food selected yet',
  'Pilih makanan dari daftar kalori untuk melihat label gizi dan takarannya.':
    'Pick a food from the calorie list to see its nutrition label and serving sizes.',

  /* ---------- Head: name, photo, source ---------- */
  /* English only: the dish's Indonesian name under the English one */
  'Dalam bahasa Indonesia: {name}': 'In Indonesian: {name}',
  'Sepiring ayam bakar kecap yang mengilap, dengan irisan jeruk nipis, tomat ceri, dan daun peterseli':
    'A plate of glossy sweet soy grilled chicken with lime wedges, cherry tomatoes, and parsley',
  'Sepiring gado-gado: sayuran rebus, tahu, telur, dan kerupuk yang disiram saus kacang':
    'A plate of gado-gado: boiled vegetables, tofu, egg, and crackers covered in peanut sauce',
  'Semangkuk mi kuah dengan potongan daging sapi, sawi hijau, dan acar':
    'A bowl of noodle soup with pieces of beef, mustard greens, and pickles',
  'Pizza utuh dengan taburan keju, sosis, jamur, zaitun hitam, paprika hijau, dan jagung':
    'A whole pizza topped with cheese, sausage, mushrooms, black olives, green bell pepper, and corn',
  'Rendang sapi berbumbu cokelat kemerahan di mangkuk putih, dihias daun jeruk':
    'Reddish-brown spiced beef rendang in a white bowl, garnished with lime leaves',
  'Sumber: {source}{conf}. Angka gizi adalah perkiraan.': 'Source: {source}{conf}. Nutrition figures are estimates.',
  'Angka gizi adalah perkiraan.': 'Nutrition figures are estimates.',
  'lihat sumber': 'see source',
  'tingkat keyakinan: {level}': 'confidence: {level}',
  /* the data's confidence ids */
  'keyakinan|tinggi': 'high',
  'keyakinan|sedang': 'medium',
  'keyakinan|rendah': 'low',
  '{name}: {kcal} kkal per {portion}. {blurb}': '{name}: {kcal} kcal for {portion}. {blurb}',

  /* ---------- Amount: presets, field, slider ---------- */
  '½ porsi': '½ serving',
  'Pilih porsi atau isi beratnya sendiri. Semua angka di halaman ini ikut menyesuaikan.':
    'Pick a serving or enter your own weight. Every number on this page updates to match.',
  'Pilih porsi atau isi volumenya sendiri. Semua angka di halaman ini ikut menyesuaikan.':
    'Pick a serving or enter your own volume. Every number on this page updates to match.',
  'Geser untuk mengubah berat dalam gram': 'Slide to change the weight in grams',
  'Geser untuk mengubah volume dalam mililiter': 'Slide to change the volume in milliliters',
  '{n} gram': { one: '{n} gram', other: '{n} grams' },
  '{n} mililiter': { one: '{n} milliliter', other: '{n} milliliters' },
  'Jumlahnya belum diisi. Isi angka antara 1 dan {max}.': 'Enter an amount between 1 and {max}.',
  'Isi dengan angka saja, misalnya {n}.': 'Use numbers only, for example {n}.',
  'Terlalu sedikit. Isi paling sedikit 1 {unit}.': 'That’s too little. Enter at least 1 {unit}.',
  'Terlalu banyak. Isi paling banyak {max}.': 'That’s too much. Enter {max} at most.',
  'Energi {amount}:': 'Energy in {amount}:',
  '{pct}% dari target harianmu': '{pct}% of your daily target',
  '{pct}% dari acuan harian': '{pct}% of the daily reference',
  'kurang dari 1': 'less than 1',

  /* ---------- This serving in your day ---------- */
  '{kcal} dari target harianmu {target}': '{kcal} of your {target} daily target',
  '{kcal} dari acuan harian {target}': '{kcal} of the {target} daily reference',
  'Porsi ini {pct}% dari {kcal} kkal': 'This serving is {pct}% of {kcal} kcal',
  'Porsi ini lebih besar dari targetmu untuk satu hari penuh.': 'This serving is more than your whole daily target.',
  'Porsi ini lebih besar dari acuan untuk satu hari penuh.': 'This serving is more than the whole daily reference.',
  'Sudah masuk jurnal. Total hari ini sekarang {total} ({pct}%).': 'It’s in your journal. Today’s total is now {total} ({pct}%).',
  'Hari ini kamu sudah mencatat {today} di jurnal. Ditambah porsi ini, totalnya jadi {total} ({pct}%).':
    'You’ve logged {today} in your journal today. With this serving, your total comes to {total} ({pct}%).',
  'Persentase ini memakai targetmu dari Kalkulator, {kcal} per hari.': 'This percentage uses your target from the Calculator: {kcal} a day.',
  'Angka {kcal} adalah acuan label gizi untuk orang dewasa pada umumnya. Kebutuhanmu bisa lebih tinggi atau lebih rendah.':
    'The {kcal} figure is the nutrition label reference for a typical adult. Your needs may be higher or lower.',

  /* ---------- Burn it off ---------- */
  'Perkiraan lama aktivitas yang memakai energi sebanyak {kcal}, dihitung dengan berat badanmu, {kg}, dari Kalkulator.':
    'Roughly how long each activity takes to use {kcal}, based on your weight from the Calculator, {kg}.',
  'Perkiraan lama aktivitas yang memakai energi sebanyak {kcal}, dihitung dengan berat badan {kg}.':
    'Roughly how long each activity takes to use {kcal}, based on a body weight of {kg}.',
  '{link} supaya hitungannya memakai berat badanmu sendiri.': '{link} so the estimate uses your own weight.',
  /* big display: abbreviated; spoken text: words */
  'tampil|{num} menit': '{num} min',
  'tampil|{num} jam': '{num} h',
  '{num} menit': { one: '{num} minute', other: '{num} minutes' },
  '{num} jam': { one: '{num} hour', other: '{num} hours' },
  'kurang dari 1 menit': 'less than 1 minute',
  'Ini hanya gambaran seberapa besar energinya, bukan ajakan untuk “menebus” makanan dengan olahraga. Tubuhmu tetap memakai energi sepanjang hari, bahkan saat istirahat.':
    'This only shows how much energy that is. It isn’t a nudge to “work off” food with exercise: your body uses energy all day, even at rest.',
  'Nilai MET dari {source}.': 'MET values from the {source}.',

  /* ---------- Where the energy comes from ---------- */
  'karbohidrat': 'carbs',
  'protein': 'protein',
  'lemak': 'fat',
  'Makanan ini hampir tidak mengandung energi dari karbohidrat, protein, atau lemak.':
    'This food has almost no energy from carbs, protein, or fat.',
  'minuman|Makanan ini hampir tidak mengandung energi dari karbohidrat, protein, atau lemak.':
    'This drink has almost no energy from carbs, protein, or fat.',
  'Energinya terbagi hampir rata antara {a} ({pa}%) dan {b} ({pb}%).': 'Its energy is split almost evenly between {a} ({pa}%) and {b} ({pb}%).',
  'Seluruh energinya berasal dari {a}.': 'All of its energy comes from {a}.',
  'Hampir seluruh energinya berasal dari {a} ({pa}%).': 'Almost all of its energy comes from {a} ({pa}%).',
  'Sebagian besar energinya berasal dari {a} ({pa}%).': 'Most of its energy comes from {a} ({pa}%).',
  'Energinya paling banyak berasal dari {a} ({pa}%), disusul {b} ({pb}%).': 'Its largest share of energy comes from {a} ({pa}%), followed by {b} ({pb}%).',
  'Dihitung dari {a} per gram karbohidrat dan protein, serta {b} per gram lemak.':
    'Based on {a} per gram of carbs and protein, and {b} per gram of fat.',
  'Per 100 {unit}': 'Per 100 {unit}',
  'Tanda – berarti sumber data belum mencantumkan nilainya.': 'A\u00a0– means the data source doesn’t list this value.',

  /* ---------- Compare ---------- */
  'Bandingkan dengan makanan atau minuman lain': 'Compare with another food or drink',
  'Pilih makanan atau minuman lain untuk melihat selisih energi, karbohidrat, protein, dan lemaknya.':
    'Pick another food or drink to see how they differ in energy, carbs, protein, and fat.',
  'Cari makanan atau minuman untuk dibandingkan': 'Search for a food or drink to compare',
  'Cari: air kelapa, susu sapi…': 'Search: coconut water, milk…',
  'Coba bandingkan dengan:': 'Try comparing with:',
  'Perbandingan dengan {name} ditampilkan.': 'Showing the comparison with {name}.',
  'Perbandingan dihapus.': 'Comparison cleared.',
  'Bandingkan per': 'Compare per',
  'Per porsi': 'Per serving',
  'Hapus perbandingan': 'Clear comparison',
  'Lihat detail {name}': 'See details for {name}',
  'sama': 'same',
  'Per 100&nbsp;{unit}, {b} punya energi yang hampir sama dengan {a}.': 'Per 100&nbsp;{unit}, {b} and {a} have almost the same energy.',
  'Per 100&nbsp;{unit}, {b} punya energi <b>{diff} lebih banyak</b> daripada {a}.': 'Per 100&nbsp;{unit}, the energy in {b} is <b>{diff} higher</b> than in {a}.',
  'Per 100&nbsp;{unit}, {b} punya energi <b>{diff} lebih sedikit</b> daripada {a}.': 'Per 100&nbsp;{unit}, the energy in {b} is <b>{diff} lower</b> than in {a}.',
  /* {bP}/{aP}: the serving without nested brackets ("1 medium piece, 60 g", or "37 g"); no verb agrees with a
     name, because some English names are plural ("Shrimp crackers") */
  '{B} {bServ} punya energi yang hampir sama dengan {a} {aServ}.': '{B} ({bP}) and {a} ({aP}) have almost the same energy.',
  '{B} {bServ} punya energi <b>{diff} lebih banyak</b> daripada {a} {aServ}.': 'The energy in {b} ({bP}) is <b>{diff} higher</b> than in {a} ({aP}).',
  '{B} {bServ} punya energi <b>{diff} lebih sedikit</b> daripada {a} {aServ}.': 'The energy in {b} ({bP}) is <b>{diff} lower</b> than in {a} ({aP}).',
  /* {aL}/{bL}: the names as the sentence above writes them */
  'Perbandingan {a} dan {b}, {per}': 'Comparison of {aL} and {bL}, {per}',
  'Zat gizi': 'Nutrient',
  'Selisih': 'Difference',
  'Selisih = {b} dikurangi {a}. Tanda + berarti {b} lebih banyak, tanda − berarti lebih sedikit.':
    'Difference = {b} minus {a}. A\u00a0+ means more in {b}; a\u00a0− means less.',
  'Saran makanan pembanding': 'Foods to compare with',
  'Itu makanan yang sedang kamu lihat. Coba cari makanan lain, misalnya “nasi” atau “tempe”.':
    'That’s the food you’re looking at. Try another one, like “rice” or “tempeh”.',
  'Belum ada “{q}” di database. Coba nama lain, misalnya “nasi” atau “tempe”.':
    'No “{q}” in the database yet. Try another name, like “rice” or “tempeh”.',

  /* ---------- Recipe and similar foods ---------- */
  'kkal/porsi': 'kcal/serving',
  '(±&nbsp;{g})': '(about&nbsp;{g})',
  'Resep Hi!Cal': 'Hi!Cal recipe',
  'Lihat resep': 'See recipe',
  'Sesama {cat}': 'Other {cat}',
  'Lihat semua {cat}': 'See all {cat}'
});
