/* Hi!Cal v2 — English for index.html and assets/js/pages/home.js.
   Keys are the exact Indonesian source strings (see H.t in core.js); values are US English.
   Loaded after en-core.js: core and glossary keys are there already. */
window.HICAL_EN = Object.assign(window.HICAL_EN || {}, {

  /* ---------- Hero ---------- */
  'Kalori makanan Indonesia': 'Indonesian food calories',
  // data-i18n-html: the key is the heading's innerHTML
  'Berapa kalori di <em>piringmu</em>?': 'How many calories on your&nbsp;<em>plate</em>?',
  'Ketik makanan yang sedang kamu santap, dari nasi goreng sampai es kopi susu. Angkanya langsung muncul, lengkap dengan karbohidrat, protein, dan lemaknya.':
    'Type what you’re eating, from <span lang="id">nasi goreng</span> to a palm sugar iced latte. The numbers show up right away, with the carbs, protein, and fat.',
  'Cari: rendang, bakso…': 'Search: rendang, satay…',
  'Coba:': 'Try:',
  'Contoh': 'Example',
  'Hasil teratas': 'Top result',
  'Lihat detail': 'See details',
  'Jeda contoh': 'Pause examples',
  'Putar contoh': 'Play examples',
  'Saran makanan': 'Food suggestions',
  'Belum ada “{q}” di database. Coba nama lain, misalnya “ayam” atau “nasi”.':
    'No “{q}” in the database yet. Try another name, like “chicken” or “rice”.',

  /* ---------- Everyday foods, recently viewed ---------- */
  'Yang biasa disantap': 'What people usually eat',
  // no .nw here: "by the numbers" is wider than a 360px phone; home.css balances the English lines instead
  'Makanan <span class="nw">sehari-hari</span>, dalam angka': 'Everyday food, by the numbers',
  'Lihat semua {n} makanan': { one: 'See all {n} food', other: 'See all {n} foods' },
  'Terakhir kamu lihat': 'Recently viewed',

  /* ---------- Daily needs ---------- */
  'Kebutuhan harian': 'Daily needs',
  // "What’s yours?" (not "What about you?": unbreakable, that is wider than a 320–390px phone column); home.css trims it below 341px
  '2.150&nbsp;kkal itu rata-rata. Kamu?': '2,150&nbsp;kcal is an&nbsp;average. What’s&nbsp;yours?',
  'Label gizi di kemasan memakai 2.150 kkal sebagai acuan. Kebutuhanmu bisa jauh berbeda, tergantung usia, tinggi, berat, dan seberapa aktif kamu. Hitung sekali, lalu semua label di Hi!Cal menyesuaikan dengan targetmu.':
    'Nutrition labels on packaged food use 2,150 kcal as the reference. Your needs can be very different, depending on your age, height, weight, and how active you are. Work it out once, and every label on Hi!Cal adjusts to your target.',
  'Contoh perhitungan': 'Sample calculations',
  '{name}, {age} tahun': '{name}, {age}',
  'Mahasiswi, jarang olahraga': 'College student, rarely exercises',
  'Karyawan, olahraga 3× seminggu': 'Office worker, works out 3×\u00a0a\u00a0week',
  'Kurir motor, aktif seharian': 'Motorbike courier, on the go all day',
  'Target harianmu': 'Your daily target',
  'Sudah {today} dari {target} kkal hari ini': '{today} of {target} kcal so far today',
  'Sisa {kcal}': '{kcal} left',
  'Lebih {kcal}': '{kcal} over',

  /* ---------- Recipes ---------- */
  'Resep rumahan': 'Home recipes',
  'Masak sendiri, tahu angkanya': 'Cook at home, know the numbers',
  'Setiap resep punya info gizi per porsi, takaran yang bisa disesuaikan, dan mode masak langkah demi langkah.':
    'Every recipe comes with nutrition info per serving, amounts you can scale, and a <span class="nw">step-by-step</span> cook mode.',

  /* ---------- Method ---------- */
  'Dari mana angkanya?': 'Where do the numbers come from?',
  'Tabel komposisi pangan': 'Food composition tables',
  'Nilai gizi sebagian besar diambil dari TKPI Kemenkes RI dan USDA FoodData Central; beberapa makanan memakai label kemasan atau FatSecret. Sumber tiap makanan tercantum di halaman detailnya.':
    'Most nutrition values come from TKPI (Indonesian Food Composition Table), published by the Indonesian Ministry of Health (Kemenkes), and from USDA FoodData Central; a few foods use package labels or FatSecret. Each food’s detail page lists its source.',
  'Format label BPOM': 'BPOM label format',
  'Persen AKG memakai Acuan Label Gizi BPOM, sama seperti label di kemasan yang kamu temui di minimarket.':
    'Percent Daily Values follow the nutrition label reference of BPOM, Indonesia’s food and drug authority, just like the labels on packaged food at any Indonesian minimarket.',
  'Tersimpan di perangkatmu': 'Stored on your device',
  'Jurnal dan profilmu disimpan di peramban ini saja. Tidak ada akun, tidak ada yang dikirim ke server.':
    'Your journal and profile stay in this browser only. No account, and nothing is sent to a server.'
});
