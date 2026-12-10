/* Hi!Cal v2 — English for kalkulator.html and assets/js/pages/kalkulator.js.
   Keys are the exact Indonesian source strings (see H.t in core.js); values are US English.
   Loaded after en-core.js: core and glossary keys are there already. */
window.HICAL_EN = Object.assign(window.HICAL_EN || {}, {

  /* ---------- Page head and intro (static markup) ---------- */
  'Berapa kebutuhan energimu?': 'How much energy do you need?',
  'Isi data dirimu untuk memperkirakan energi yang kamu butuhkan setiap hari. Simpan hasilnya sebagai target, lalu semua label gizi di Hi!Cal menghitung persen AKG dari targetmu, bukan dari acuan umum <span data-akg-kcal="">2.150</span>&nbsp;kkal.':
    'Enter your details to estimate how much energy you need each day. Save the result as your target, and every nutrition label on Hi!Cal works out its % Daily Value from your target instead of the standard <span data-akg-kcal="">2,150</span>&nbsp;kcal reference.',

  /* ---------- Form ---------- */
  'Data dirimu': 'Your details',
  'Tentang kamu': 'About you',
  'Jenis kelamin': 'Sex',
  'Perempuan': 'Female',
  'Laki-laki': 'Male',
  /* the method section names groups of people: "Women: BMR = …", minimum intake for women / men */
  'people|Perempuan': 'Women',
  'people|Laki-laki': 'Men',
  'Usia': 'Age',
  'tahun': 'years',
  '18–100 tahun': '18–100 years',
  'Tinggi badan': 'Height',
  'Berat badan': 'Weight',
  'Seberapa aktif kamu?': 'How active are you?',
  'Pilih yang paling mirip dengan minggu biasamu. Angka di kanan adalah faktor pengali energi istirahat.':
    'Pick the one closest to a typical week. The number on the right is the factor your resting energy is multiplied by.',
  'Apa tujuanmu?': 'What’s your goal?',
  'Komposisi makro': 'Macro split',
  'Cara membagi target energimu ke karbohidrat, protein, dan lemak.': 'How your energy target is divided among carbs, protein, and fat.',
  '{carbs}% karbohidrat · {protein}% protein · {fat}% lemak.': '{carbs}% carbs · {protein}% protein · {fat}% fat.',

  /* activity levels and macro split used only when data-ref.js is missing */
  'Jarang bergerak': 'Sedentary',
  'Kebanyakan duduk dan hampir tidak pernah olahraga.': 'Mostly sitting, with little or no exercise.',
  'Sedikit aktif': 'Lightly active',
  'Olahraga ringan 1–3 hari per minggu.': 'Light exercise 1–3 days a week.',
  'Cukup aktif': 'Moderately active',
  'Olahraga intensitas sedang 3–5 hari per minggu.': 'Moderate-intensity exercise 3–5 days a week.',
  'Seimbang': 'Balanced',

  /* ---------- Validation (inline errors, the results hint, the blur announcement) ---------- */
  'Isi usiamu, antara {min} dan {max} tahun.': 'Enter your age, between {min} and {max} years.',
  'Tulis usia dengan angka saja, misalnya {ex}.': 'Enter your age as a number only, for example {ex}.',
  'Usia harus antara {min} dan {max} tahun.': 'Age must be between {min} and {max} years.',
  'Isi tinggi badanmu, antara {min} dan {max} cm.': 'Enter your height, between {min} and {max} cm.',
  'Tulis tinggi badan dengan angka saja, misalnya {ex}.': 'Enter your height as a number only, for example {ex}.',
  'Tinggi badan harus antara {min} dan {max} cm.': 'Height must be between {min} and {max} cm.',
  'Isi berat badanmu, antara {min} dan {max} kg.': 'Enter your weight, between {min} and {max} kg.',
  'Tulis berat badan dengan angka saja, misalnya {ex}.': 'Enter your weight as a number only, for example {ex}.',
  'Berat badan harus antara {min} dan {max} kg.': 'Weight must be between {min} and {max} kg.',
  'Kalkulator ini untuk orang dewasa (18 tahun ke atas). Untuk anak dan remaja, tanyakan kebutuhan gizinya ke tenaga kesehatan, misalnya di puskesmas.':
    'This calculator is for adults (18 and over). For children and teens, ask a health professional about their nutrition needs, for example at a community health center.',
  'Tulis tinggi badan dalam sentimeter, misalnya 160 (bukan 1,60).': 'Enter your height in centimeters, for example 160 (not 1.60).',
  'Pilih jenis kelamin. Rumus energi istirahat berbeda untuk perempuan dan laki-laki.':
    'Choose your sex. The resting energy formula is different for women and men.',
  /* field names inside sentences ("Fill in your age and weight …"; "Age: …" before a message that doesn't name its field) */
  'jenis kelamin': 'sex',
  'usia': 'age',
  'tinggi badan': 'height',
  'berat badan': 'weight',
  '{a} dan {b}': '{a} and {b}',
  '{list}, dan {last}': '{list}, and {last}',
  'Isi {missing}, lalu periksa {wrong}.': 'Fill in your {missing}, then check your {wrong}.',
  'Isi {missing} untuk melihat targetmu.': 'Fill in your {missing} to see your target.',
  'Periksa {wrong} untuk melihat targetmu.': 'Check your {wrong} to see your target.',
  'Targetmu belum bisa dihitung. Periksa lagi isian di formulir.': 'We can’t calculate your target yet. Check the form again.',
  'Isi jenis kelamin, usia, tinggi badan, dan berat badan untuk melihat targetmu.': 'Fill in your sex, age, height, and weight to see your target.',

  /* ---------- Results card ---------- */
  'Target harianmu': 'Your daily target',
  'kkal per hari': 'kcal per day',
  ', belum dihitung': ', not calculated yet',
  'Tersimpan': 'Saved',
  'Belum disimpan': 'Not saved',
  'Energi istirahat (BMR)<small>Energi untuk fungsi dasar tubuh saat diam</small>':
    'Resting energy (BMR)<small>Energy your body uses at rest</small>',
  'Kebutuhan harian (TDEE)<small data-r="tdee-sub">BMR × faktor aktivitas</small>':
    'Daily needs (TDEE)<small data-r="tdee-sub">BMR × activity factor</small>',
  'Penyesuaian tujuan<small data-r="adj-sub">Sesuai tujuan yang kamu pilih</small>':
    'Goal adjustment<small data-r="adj-sub">Based on the goal you choose</small>',
  '{goal}, tidak dikurangi karena kebutuhanmu sudah di bawah {kcal} kkal': '{goal}, not lowered because your needs are already below {kcal} kcal',
  '{goal}, dibatasi agar tidak di bawah {kcal} kkal': '{goal}, kept at or above {kcal} kcal',
  '{text}, hasil dibulatkan ke 10 kkal': '{text}, rounded to the nearest 10 kcal',
  'Target tidak kami turunkan di bawah batas minimum harian.': 'We don’t lower your target below the daily minimum.',
  'Simpan sebagai target harian': 'Save as daily target',
  'Makro harian': 'Daily macros',
  '{pct}% energi': '{pct}% of energy',
  'Serat min.': 'Fiber min.',
  'Gula maks.': 'Sugars max.',
  'Natrium maks.': 'Sodium max.',
  'Indeks massa tubuh (IMT)': 'Body mass index (BMI)',
  'Isi tinggi dan berat badan': 'Enter your height and weight',
  'Skala IMT: {list}': 'BMI scale: {list}',
  'IMT kamu {bmi}, kategori {cat}.': 'Your BMI is {bmi}, category: {cat}.',
  'IMT kamu {bmi}.': 'Your BMI is {bmi}.',
  'Hapus profil': 'Delete profile',

  /* saved status under the save button */
  'Semua label gizi memakai target ini sejak {date}.': 'Every nutrition label has used this target since {date}.',
  'Semua label gizi memakai target ini.': 'Every nutrition label uses this target.',
  'Target {kcal} kkal di luar rentang {min}–{max} kkal, jadi tidak bisa disimpan sebagai target label gizi. Tanyakan angka yang pas ke dokter atau ahli gizi.':
    'A target of {kcal} kcal is outside the {min}–\u2060{max} kcal range, so it can’t be saved as your nutrition label target. Ask a doctor or dietitian for the right number.',
  'Label gizi tetap memakai target tersimpan, {kcal} kkal.': 'Nutrition labels keep using your saved target, {kcal} kcal.',
  'Label gizi tetap memakai acuan umum {akg}.': 'Nutrition labels keep using the standard {akg} reference.',
  'Target tersimpan saat ini {kcal} kkal per hari.': 'Your saved target is {kcal} kcal per day.',
  'Simpan untuk menggantinya dengan {kcal} kkal.': 'Save to replace it with {kcal} kcal.',
  'Target yang kamu simpan ({kcal} kkal) di luar rentang {min}–{max} kkal, jadi label gizi memakai acuan umum {akg}.':
    'Your saved target ({kcal} kcal) is outside the {min}–\u2060{max} kcal range, so nutrition labels use the standard {akg} reference.',
  'Simpan ulang untuk memperbaikinya.': 'Save again to fix it.',
  'Profil tersimpan tidak lengkap, jadi label gizi memakai acuan umum {akg}.': 'Your saved profile is incomplete, so nutrition labels use the standard {akg} reference.',
  'Sampai kamu menyimpan, label gizi memakai acuan umum {akg}. Datamu hanya disimpan di peramban ini.':
    'Until you save, nutrition labels use the standard {akg} reference. Your data is stored only in this browser.',

  /* toasts */
  'Target tersimpan. Semua label gizi kini memakai targetmu.': 'Target saved. Every nutrition label now uses your target.',
  'Profil dihapus.': 'Profile deleted.',
  'Profil dikembalikan.': 'Profile restored.',

  /* compact summary bar (narrow screens) */
  '<span class="num" data-r="bar-kcal">–</span> kkal per hari': '<span class="num" data-r="bar-kcal">–</span> kcal per day',
  'Lihat rincian': 'See details',

  /* ---------- Label preview ---------- */
  'Setelah kamu simpan': 'Once you save',
  'Label gizi ikut menyesuaikan': 'Nutrition labels adjust too',
  'Persen AKG di setiap label Hi!Cal dihitung dari targetmu. Contohnya <span data-r="prev-food">nasi goreng</span>: porsinya sama, tapi bagiannya dari kebutuhan harianmu bisa berbeda jauh.':
    'The % Daily Value on every Hi!Cal label is based on your target. Take <span data-r="prev-food">nasi goreng</span>: the serving stays the same, but its share of your daily needs can be very different.',
  'Energi {portion} {name} ({kcal} kkal) dibanding kebutuhan sehari:': 'Energy in {portion} of {name} ({kcal} kcal) compared with a day’s needs:',
  'Acuan umum label, {kcal} kkal': 'Standard label reference, {kcal} kcal',
  'Targetmu, {kcal} kkal': 'Your target, {kcal} kcal',
  'Targetmu': 'Your target',
  'belum dihitung': 'not calculated yet',
  'di luar rentang': 'out of range',

  /* ---------- How we calculate ---------- */
  'Cara kami menghitung': 'How we calculate',
  'Rumus, faktor aktivitas, batas minimum, dan sumbernya': 'The formula, activity factors, minimums, and sources',
  'Energi istirahat (BMR)': 'Resting energy (BMR)',
  'Energi yang dipakai tubuh untuk bernapas, memompa darah, dan menjaga suhu saat kamu diam. Kami memakai rumus Mifflin–St Jeor untuk orang dewasa:':
    'The energy your body uses to breathe, pump blood, and stay warm while you’re at rest. We use the Mifflin–St Jeor equation for adults:',
  '10 × berat (kg) + 6,25 × tinggi (cm) − 5 × usia (tahun)': '10 × weight (kg) + 6.25 × height (cm) − 5 × age (years)',
  'Dengan datamu': 'With your numbers',
  'Kebutuhan harian (TDEE)': 'Daily needs (TDEE)',
  'Energi istirahat dikalikan faktor aktivitas yang kamu pilih:': 'Your resting energy multiplied by the activity factor you choose:',
  'Penyesuaian tujuan': 'Goal adjustment',
  'Kebutuhan harian lalu ditambah atau dikurangi sesuai tujuanmu, kemudian dibulatkan ke 10 kkal terdekat.':
    'Your daily needs are then raised or lowered to match your goal and rounded to the nearest 10 kcal.',
  'Batas minimum': 'Minimum intake',
  'Saat kamu memilih menurunkan berat, target tidak kami pangkas di bawah angka ini. Kalau kebutuhan harianmu memang sudah di bawahnya, target tidak dikurangi sama sekali.':
    'When you choose to lose weight, we never cut your target below these numbers. If your daily needs are already below them, your target isn’t cut at all.',
  'Makro, serat, gula, dan natrium': 'Macros, fiber, sugars, and sodium',
  'Target energi dibagi menurut komposisi makro, lalu diubah ke gram: karbohidrat dan protein 4 kkal per gram, lemak 9 kkal per gram.':
    'Your energy target is divided according to your macro split, then converted to grams: carbs and protein have 4\u00a0kcal per gram, fat has 9\u00a0kcal per gram.',
  'Pembagian energi tiap komposisi makro': 'How each macro split divides your energy',
  'Komposisi': 'Split',
  'Serat: 14 g untuk setiap {k} kkal target. Gula: paling banyak {sugar} g per hari. Natrium: paling banyak {sodium} mg per hari, sama dengan acuan label gizi.':
    'Fiber: 14\u00a0g for every {k}\u00a0kcal of your target. Sugars: no more than {sugar}\u00a0g a day. Sodium: no more than {sodium}\u00a0mg a day, the same as the nutrition label reference.',
  'IMT = berat (kg) ÷ tinggi (m)². Angka ini hanya memakai tinggi dan berat, jadi tidak membedakan otot dan lemak. Kategorinya mengikuti batas ambang Kemenkes:':
    'BMI = weight (kg) ÷ height (m)². It uses only height and weight, so it can’t tell muscle from fat. The categories follow the cutoffs set by the Indonesian Ministry of Health (Kemenkes):',
  'Sumber': 'Sources',
  'Rumus ini dibuat untuk orang dewasa sehat. Saat hamil, menyusui, sakit, atau menjalani pengobatan, kebutuhan energimu bisa jauh berbeda, jadi minta angka yang pas ke dokter atau ahli gizi.':
    'This formula is made for healthy adults. If you’re pregnant, breastfeeding, ill, or undergoing treatment, your energy needs can be very different, so ask a doctor or dietitian for the right number.'
});
