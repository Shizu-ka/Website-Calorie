/* Hi!Cal v2 — reference values (verified Dec 2026). */
window.HICAL_REF = {
 "akg": {
  "kcal": 2150,
  "protein": 60,
  "fat": 63,
  "carbs": 325,
  "fiber": 30,
  "sodium": 1500,
  "sugar": 50
 },
 "footnote": "*Persen AKG berdasarkan kebutuhan energi 2150 kkal. Kebutuhan energi Anda mungkin lebih tinggi atau lebih rendah.",
 "bmi": [
  {
   "label": "Sangat kurus",
   "min": null,
   "max": 16.9
  },
  {
   "label": "Kurus",
   "min": 17,
   "max": 18.4
  },
  {
   "label": "Normal",
   "min": 18.5,
   "max": 25
  },
  {
   "label": "Gemuk",
   "min": 25.1,
   "max": 27
  },
  {
   "label": "Obesitas",
   "min": 27.1,
   "max": null
  }
 ],
 "activities": [
  {
   "id": "jalan-kaki",
   "label": "Jalan kaki santai–sedang (±4,5–5,5 km/jam)",
   "met": 3.8
  },
  {
   "id": "bersepeda-santai",
   "label": "Bersepeda santai (<16 km/jam)",
   "met": 4
  },
  {
   "id": "lari-pelan",
   "label": "Lari pelan (±8 km/jam)",
   "met": 8.5
  },
  {
   "id": "berenang-santai",
   "label": "Berenang santai (bukan latihan bolak-balik)",
   "met": 6
  },
  {
   "id": "bersih-bersih",
   "label": "Menyapu / bersih-bersih rumah",
   "met": 3.3
  }
 ],
 "activityFactors": [
  {
   "id": "sedentari",
   "label": "Jarang bergerak",
   "description": "Kebanyakan duduk (kerja kantoran, kuliah, rebahan) dan hampir tidak pernah olahraga.",
   "factor": 1.2
  },
  {
   "id": "ringan",
   "label": "Sedikit aktif",
   "description": "Olahraga ringan 1–3 hari per minggu, atau sering jalan kaki dalam aktivitas sehari-hari.",
   "factor": 1.375
  },
  {
   "id": "sedang",
   "label": "Cukup aktif",
   "description": "Olahraga intensitas sedang 3–5 hari per minggu.",
   "factor": 1.55
  },
  {
   "id": "aktif",
   "label": "Sangat aktif",
   "description": "Olahraga berat 6–7 hari per minggu.",
   "factor": 1.725
  },
  {
   "id": "ekstra",
   "label": "Ekstra aktif",
   "description": "Latihan berat setiap hari atau dua kali sehari, atau pekerjaan fisik berat (misalnya buruh, atlet).",
   "factor": 1.9
  }
 ],
 "floor": {
  "female": 1200,
  "male": 1500,
  "note": "Tanpa pengawasan tenaga kesehatan, asupan harian sebaiknya tidak di bawah 1.200 kkal untuk perempuan dan 1.500 kkal untuk laki-laki. Makan terlalu sedikit membuat tubuh berisiko kekurangan zat gizi (sumber: Harvard Health Publishing, 'Calorie counting made easy')."
 },
 "macroPresets": [
  {
   "id": "seimbang",
   "label": "Seimbang",
   "carbs": 60,
   "protein": 15,
   "fat": 25,
   "note": "Mengikuti pola AKG/ALG Indonesia dengan lemak maksimal 25% energi sesuai Pedoman Gizi Seimbang. Cocok untuk kebanyakan orang."
  },
  {
   "id": "tinggi-protein",
   "label": "Tinggi protein",
   "carbs": 45,
   "protein": 30,
   "fat": 25,
   "note": "Protein lebih banyak untuk membantu rasa kenyang dan menjaga otot saat defisit kalori atau rutin latihan beban."
  },
  {
   "id": "rendah-karbo",
   "label": "Rendah karbo",
   "carbs": 35,
   "protein": 30,
   "fat": 35,
   "note": "Karbohidrat dikurangi dan diganti protein serta lemak. Sebaiknya tidak dijalani jangka panjang tanpa saran tenaga kesehatan."
  }
 ],
 "disclaimer": "Angka di Hi!Cal hanyalah perkiraan untuk orang dewasa sehat dan bukan pengganti saran medis. Kalau kamu sedang hamil, menyusui, punya penyakit tertentu, atau sedang menjalani pengobatan, konsultasikan dulu kebutuhan gizimu dengan tenaga kesehatan ya.",
 "sources": {
  "alg": {
   "label": "Peraturan BPOM No. 10 Tahun 2026 (Acuan Label Gizi, kelompok umum)",
   "url": "https://peraturan.go.id/files/peraturan-bpom-no-10-tahun-2026.pdf"
  },
  "sugar": {
   "label": "Permenkes RI No. 30 Tahun 2013 (batas gula 50 g/hari)",
   "url": "https://peraturan.go.id/files/bn617-2013.pdf"
  },
  "bmi": {
   "label": "Permenkes RI No. 41 Tahun 2014 (Pedoman Gizi Seimbang, batas ambang IMT)",
   "url": "https://peraturan.go.id/files/bn1110-2014.pdf"
  },
  "met": {
   "label": "2024 Adult Compendium of Physical Activities",
   "url": "https://pacompendium.com"
  },
  "bmr": {
   "label": "Mifflin MD, St Jeor ST, dkk. Am J Clin Nutr 1990;51:241–7",
   "url": "https://pubmed.ncbi.nlm.nih.gov/2305711/"
  }
 }
};
