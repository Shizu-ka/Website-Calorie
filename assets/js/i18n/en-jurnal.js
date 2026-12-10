/* Hi!Cal v2 — English for jurnal.html and assets/js/pages/jurnal.js.
   Keys are the exact Indonesian source strings (see H.t in core.js); values are US English.
   Loaded after en-core.js: core and glossary keys are there already. */
window.HICAL_EN = Object.assign(window.HICAL_EN || {}, {

  /* ---------- Static markup (jurnal.html) ---------- */
  'Isi piringmu hari ini': 'What’s on your plate today',
  'Pilih hari': 'Choose a day',
  'Hari sebelumnya': 'Previous day',
  'Hari berikutnya': 'Next day',
  'Ke hari ini': 'Go to today',
  'Tambah makanan ke <strong>sarapan</strong>': 'Add food to <strong>breakfast</strong>',
  'Cari makanan atau resep…': 'Search foods or recipes…',
  'Tren energi': 'Energy trend',
  '7 hari terakhir': 'Last 7 days',
  'Data kamu': 'Your data',
  'Jurnal ini hanya tersimpan di peramban ini': 'This journal is saved only in this browser',
  'Tidak ada akun dan tidak ada yang dikirim ke server. Unduh cadangan sebelum ganti perangkat atau menghapus data peramban, lalu pulihkan dari file itu kapan saja.':
    'There’s no account, and nothing is sent to a server. Download a backup before you switch devices or clear your browser data, then restore from that file any time.',
  'Unduh data (JSON)': 'Download data (JSON)',
  'Pulihkan dari file': 'Restore from file',
  'Pilih file cadangan Hi!Cal (.json)': 'Choose a Hi!Cal backup file (.json)',
  'Ganti data di peramban ini?': 'Replace the data in this browser?',
  // short on purpose: it sits beside "Cancel" in a footer row that must fit a 320px screen
  'Ganti dengan isi file': 'Replace data',

  /* ---------- Day header, day navigation, live summary ---------- */
  'Kemarin': 'Yesterday',
  '{n} hari lalu': { one: '{n} day ago', other: '{n} days ago' },
  'Hari sebelumnya, {date}': 'Previous day, {date}',
  'Hari berikutnya, {date}': 'Next day, {date}',
  'Jurnal hari ini': 'Today’s journal',
  'Jurnal {date}': 'Journal for {date}',
  '{day}: {total} dari {target}, sisa {left}.': '{day}: {total} of {target}, {left} left.',
  '{day}: {total} dari {target}, lebih {left}.': '{day}: {total} of {target}, {left} over.',
  'Tambah makanan ke <strong>{meal}</strong>': 'Add food to <strong>{meal}</strong>',
  'untuk {date}': 'on {date}',

  /* ---------- Day summary ---------- */
  'Energi hari ini': 'Today’s energy',
  'Energi {date}': 'Energy on {date}',
  'dari target <b class="tnum">{kcal}</b>': 'of your <b class="tnum">{kcal}</b> target',
  'dari acuan <b class="tnum">{kcal}</b>': 'of the <b class="tnum">{kcal}</b> reference',
  'Sisa <b class="tnum">{kcal}</b>': '<b class="tnum">{kcal}</b> left',
  'Lebih <b class="tnum">{kcal}</b>': '<b class="tnum">{kcal}</b> over',
  '{pct}% dari target': '{pct}% of your target',
  '{pct}% dari acuan': '{pct}% of the reference',
  'Zat gizi makro': 'Macronutrients',
  '{kcal} adalah target pribadimu dari Kalkulator.': '{kcal} is your personal target from the Calculator.',
  '{kcal} adalah acuan label gizi untuk umum. Kebutuhanmu bisa lebih tinggi atau lebih rendah.':
    '{kcal} is the general reference used on nutrition labels. Your needs may be higher or lower.',

  /* ---------- Meals and entries ---------- */
  'Tambah': 'Add',
  'ke {meal}': 'to {meal}',
  'Belum ada catatan.': 'Nothing logged yet.',
  'badge|Resep': 'Recipe',
  'Ubah': 'Edit',
  'Item tidak ditemukan': 'Item not found',
  'Datanya sudah tidak ada di Hi!Cal. Hapus catatan ini.': 'It’s no longer in Hi!Cal. Delete this entry.',
  'Energi tidak diketahui': 'Energy unknown',

  /* inline edit */
  'Sekarang {amount}, {kcal}': 'Currently {amount}, {kcal}',
  'Jumlah {name} dalam porsi': 'Amount of {name} in servings',
  'Jumlah {name} dalam gram': 'Amount of {name} in grams',
  'Jumlah {name} dalam mililiter': 'Amount of {name} in milliliters',
  'Enter untuk menyimpan, Esc untuk batal.': 'Press Enter to save, Esc to cancel.',
  'Isi jumlah porsi antara {min} dan {max}.': 'Enter between {min} and {max} servings.',
  'Isi angka antara 1 dan {max} {unit}.': 'Enter a number between 1 and {max} {unit}.',
  'Tersimpan: {name}, {amount}.': 'Saved: {name}, {amount}.',

  /* delete + undo ("missing|…": an entry whose food is no longer in Hi!Cal) */
  '{name} dihapus.': '{name} deleted.',
  '{name} dikembalikan.': '{name} restored.',
  'missing|{name} dihapus.': 'Missing item deleted.',
  'missing|{name} dikembalikan.': 'Missing item restored.',
  'Formulir tambah tidak bisa dibuka. Muat ulang halaman, lalu coba lagi.': 'The add form couldn’t open. Reload the page, then try again.',

  /* empty day */
  'Piringmu masih kosong': 'Your plate is still empty',
  'Belum ada catatan di tanggal ini': 'Nothing logged on this day',
  'Catat makanan pertamamu hari ini. Cari lewat kolom di atas, atau mulai dari yang sering kamu makan.':
    'Log your first food of the day. Search in the box above, or start with something you eat often.',
  'Lupa mencatat? Kamu masih bisa menambahkannya sekarang. Cari lewat kolom di atas, atau pilih di bawah ini.':
    'Forgot to log it? You can still add it now. Search in the box above, or pick something below.',
  'Tambah cepat': 'Quick add',

  /* search */
  'Saran makanan dan resep': 'Food and recipe suggestions',
  'Masak sendiri': 'Home-cooked',
  'kkal/porsi': 'kcal/serving',
  'Belum ada “{q}” di database. Coba nama lain, misalnya “ayam” atau “nasi”.':
    'No “{q}” in the database yet. Try another name, like “chicken” or “rice”.',

  /* ---------- Day actions: copy summary, copy to today, clear the day ---------- */
  'Salin ringkasan': 'Copy summary',
  'Salin ke hari ini': 'Copy to today',
  'Kosongkan hari ini': 'Clear today',
  'Kosongkan hari itu': 'Clear this day',
  'Kosongkan': 'Clear',
  'Kosongkan semua catatan hari ini?': 'Clear all of today’s entries?',
  'Kosongkan semua catatan hari {date}?': 'Clear all entries for {date}?',
  '<strong>{n} catatan</strong> ({kcal}) akan dihapus dari jurnal.': {
    one: '<strong>{n} entry</strong> ({kcal}) will be deleted from the journal.',
    other: '<strong>{n} entries</strong> ({kcal}) will be deleted from the journal.'
  },
  'Jurnal hari ini dikosongkan.': 'Today’s journal cleared.',
  'Jurnal {date} dikosongkan.': 'Journal for {date} cleared.',
  'Catatan dikembalikan.': 'Entries restored.',
  'Ringkasan disalin. Tinggal tempel di catatan atau chat.': 'Summary copied. Paste it into a note or a chat.',
  'Ringkasan belum tersalin. Izinkan akses papan klip di peramban, lalu coba lagi.':
    'The summary wasn’t copied. Allow clipboard access in your browser, then try again.',
  'Tidak ada catatan yang bisa disalin: datanya sudah tidak ada di Hi!Cal.': 'Nothing to copy: those items are no longer in Hi!Cal.',
  '{n} catatan disalin ke hari ini.': { one: '{n} entry copied to today.', other: '{n} entries copied to today.' },
  'Salinan dibatalkan.': 'Copied entries removed.',

  /* copied summary text */
  'Jurnal makan, {date}': 'Food journal, {date}',
  'Total {total} dari target {target} (sisa {left})': 'Total {total} of your {target} target ({left} left)',
  'Total {total} dari target {target} (lebih {left})': 'Total {total} of your {target} target ({left} over)',
  'Total {total} dari acuan {target} (sisa {left})': 'Total {total} of the {target} reference ({left} left)',
  'Total {total} dari acuan {target} (lebih {left})': 'Total {total} of the {target} reference ({left} over)',
  'Angka gizi adalah perkiraan. Dicatat di Hi!Cal.': 'Nutrition figures are estimates. Logged with Hi!Cal.',

  /* ---------- Day nutrition label ---------- */
  'Total makan hari ini': 'Total eaten today',
  'Total makan {date}': 'Total eaten on {date}',
  '{n} catatan': { one: '{n} entry', other: '{n} entries' },
  '{n} hari': { one: '{n} day', other: '{n} days' },
  'serat': 'fiber',
  'gula': 'sugar',
  'natrium': 'sodium',
  'Data {list} belum tersedia untuk sebagian makanan, jadi totalnya bisa lebih tinggi dari yang tertulis.':
    'Some foods are missing {list} data, so the totals may be higher than shown.',
  'Total semua catatan di tanggal ini. Angka gizi adalah perkiraan.': 'The total of every entry on this day. Nutrition figures are estimates.',

  /* ---------- 7-day chart ---------- */
  'Rata-rata': 'Average',
  'kkal/hari': 'kcal/day',
  'dari {n} hari yang tercatat': { one: 'over {n} logged day', other: 'over {n} logged days' },
  'Hari yang dibuka': 'Selected day',
  'Target {kcal}': 'Target {kcal}',
  'Acuan {kcal}': 'Reference {kcal}',
  ', di atas target': ', above target',
  ', di atas acuan': ', above the reference',
  'belum ada catatan': 'nothing logged',
  'Energi harian, 7 hari sampai {date}. Pilih hari untuk membukanya.': 'Daily energy, 7 days through {date}. Choose a day to open it.',
  'Belum ada catatan dalam 7 hari ini.': 'Nothing logged in these 7 days.',
  'Grafik energi harian muncul setelah kamu mencatat makanan.': 'Your daily energy chart appears once you log food.',
  'Target harianmu {kcal}&nbsp;kkal.': 'Your daily target: {kcal}&nbsp;kcal.',
  'Acuan harian {kcal}&nbsp;kkal.': 'Daily reference: {kcal}&nbsp;kcal.',

  /* ---------- Your data: backup and restore ---------- */
  'Tersimpan di peramban ini: {days}, {entries}.': 'Saved in this browser: {days}, {entries}.',
  'Belum ada catatan tersimpan di peramban ini.': 'No entries saved in this browser yet.',
  'hical-jurnal-{date}.json': 'hical-journal-{date}.json',
  'Data diunduh: {file} ({days}, {entries}).': 'Data downloaded: {file} ({days}, {entries}).',
  'Data belum bisa diunduh di peramban ini. Coba buka Hi!Cal di Chrome, Firefox, atau Safari terbaru.':
    'This browser couldn’t download the data. Try Hi!Cal in the latest Chrome, Firefox, or Safari.',
  'File ini bukan cadangan Hi!Cal. Pilih file .json dari tombol “Unduh data (JSON)”.':
    'This file isn’t a Hi!Cal backup. Choose a .json file made with the “Download data (JSON)” button.',
  'File ini tidak berisi catatan jurnal yang bisa dibaca. Pilih file cadangan lain.':
    'This file has no journal entries that can be read. Choose another backup file.',
  'File terlalu besar (maksimal 5 MB). Pilih file cadangan dari “Unduh data (JSON)”.':
    'This file is too big (5 MB max). Choose a backup file made with the “Download data (JSON)” button.',
  'File tidak bisa dibaca. Coba pilih ulang filenya.': 'The file couldn’t be read. Try choosing it again.',
  'Isi file: <strong>{days}, {entries}</strong>, plus profil dan target.': 'In the file: <strong>{days}, {entries}</strong>, plus your profile and target.',
  'Isi file: <strong>{days}, {entries}</strong>.': 'In the file: <strong>{days}, {entries}</strong>.',
  'Sekarang di peramban ini ada {days}, {entries}. Semua catatan jurnal akan diganti dengan isi file.':
    'This browser has {days}, {entries} right now. Every journal entry will be replaced with what’s in the file.',
  'Profil dan targetmu juga ikut diganti.': 'Your profile and target will be replaced too.',
  'Profil dan targetmu tidak berubah karena profil di file ini tidak bisa dibaca.':
    'Your profile and target stay the same, because the profile in this file can’t be read.',
  'Profil dan targetmu tidak berubah karena file ini tidak menyimpannya.':
    'Your profile and target stay the same, because this file doesn’t include them.',
  '{n} catatan di file tidak bisa dibaca dan akan dilewati.': {
    one: '{n} entry in the file can’t be read and will be skipped.',
    other: '{n} entries in the file can’t be read and will be skipped.'
  },
  'Data dipulihkan: {days}, {entries}.': 'Data restored: {days}, {entries}.',
  'Data sebelumnya dikembalikan.': 'Your previous data is back.'
});
