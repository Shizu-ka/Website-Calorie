/* Hi!Cal v2 — English overlay for HICAL_REF (data-ref.js).
   Same shape as HICAL_REF, user-visible strings only: numbers and URLs stay in the original.
   Arrays follow the original order and length; `id` is repeated only so entries can be matched. */
window.HICAL_REF_EN = {
 "footnote": "*Percent Daily Values (% DV) are based on a 2,150 kcal diet. Your energy needs may be higher or lower.",
 "bmi": [
  { "label": "Severely underweight" },
  { "label": "Underweight" },
  { "label": "Normal" },
  { "label": "Overweight" },
  { "label": "Obese" }
 ],
 "activities": [
  {
   "id": "jalan-kaki",
   "label": "Walking at an easy to moderate pace (about 4.5–5.5 km/h)"
  },
  {
   "id": "bersepeda-santai",
   "label": "Leisurely cycling (under 16 km/h)"
  },
  {
   "id": "lari-pelan",
   "label": "Jogging (about 8 km/h)"
  },
  {
   "id": "berenang-santai",
   "label": "Leisurely swimming (not lap swimming)"
  },
  {
   "id": "bersih-bersih",
   "label": "Sweeping or general housecleaning"
  }
 ],
 "activityFactors": [
  {
   "id": "sedentari",
   "label": "Sedentary",
   "description": "Mostly sitting (desk job, college classes, lounging around) with little or no exercise."
  },
  {
   "id": "ringan",
   "label": "Lightly active",
   "description": "Light exercise 1–3 days a week, or plenty of walking as part of your daily routine."
  },
  {
   "id": "sedang",
   "label": "Moderately active",
   "description": "Moderate-intensity exercise 3–5 days a week."
  },
  {
   "id": "aktif",
   "label": "Very active",
   "description": "Hard exercise 6–7 days a week."
  },
  {
   "id": "ekstra",
   "label": "Extra active",
   "description": "Hard training once or twice a day, or a physically demanding job (for example, as a manual laborer or an athlete)."
  }
 ],
 "floor": {
  "note": "Without a health professional’s supervision, daily intake shouldn’t go below 1,200 kcal for women or 1,500 kcal for men. Eating too little puts your body at risk of nutrient deficiencies (source: Harvard Health Publishing, “Calorie counting made easy”)."
 },
 "macroPresets": [
  {
   "id": "seimbang",
   "label": "Balanced",
   "note": "Based on Indonesia’s Daily Values, with fat capped at 25% of calories as the national Balanced Nutrition Guidelines recommend. A good fit for most people."
  },
  {
   "id": "tinggi-protein",
   "label": "High protein",
   "note": "Adds protein to help you stay full and hold on to muscle while you’re in a calorie deficit or lifting weights regularly."
  },
  {
   "id": "rendah-karbo",
   "label": "Low carb",
   "note": "Swaps some carbs for protein and fat. Not recommended long term without a health professional’s advice."
  }
 ],
 "disclaimer": "The numbers on Hi!Cal are estimates for healthy adults, not a substitute for medical advice. If you’re pregnant or breastfeeding, have a health condition, or are undergoing treatment, check your nutrition needs with a health professional first.",
 "sources": {
  "alg": {
   "label": "BPOM Regulation No. 10 of 2026 (Nutrition Label Reference Values, general population)"
  },
  "sugar": {
   "label": "Indonesian Ministry of Health Regulation (Permenkes) No. 30 of 2013 (sugar limit of 50 g/day)"
  },
  "bmi": {
   "label": "Indonesian Ministry of Health Regulation (Permenkes) No. 41 of 2014 (Balanced Nutrition Guidelines, BMI cutoffs)"
  },
  "met": {
   "label": "2024 Adult Compendium of Physical Activities"
  },
  "bmr": {
   "label": "Mifflin MD, St Jeor ST, et al. Am J Clin Nutr 1990;51:241–7"
  }
 }
};
