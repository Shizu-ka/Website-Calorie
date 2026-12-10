# Hi!Cal v2

Calories and home recipes for Indonesian food, in English and Bahasa Indonesia. Look up the calories in everyday dishes, read their nutrition on an Indonesian-style "Nutrition Information" label (BPOM format), work out how much energy you need, log what you eat each day, and cook recipes with servings you can scale.

v2 is a complete redesign of the first version, which is still on the `main` branch.

![Hi!Cal home page: "How many calories on your plate?" with a search box and a nutrition label for nasi goreng](docs/screenshots/home.png)

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/foods.png" alt="Food calories list with search, sorting, category filters and food cards"></td>
    <td width="50%"><img src="docs/screenshots/food-detail.jpg" alt="Beef rendang detail page with photo and nutrition label"></td>
  </tr>
  <tr>
    <td><b>Food calories</b>: search, sort, filter by category, card or table view</td>
    <td><b>Food detail</b>: nutrition label for any amount, with sources</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/recipes.jpg" alt="Recipe list with today's pick, sweet soy grilled chicken"></td>
    <td><img src="docs/screenshots/recipe.png" alt="Village-style nasi goreng recipe with prep and cook times and a servings control"></td>
  </tr>
  <tr>
    <td><b>Recipes</b>: search by dish or by what's in your kitchen</td>
    <td><b>Recipe</b>: scalable servings, ingredient checklist, cook mode</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/calculator.png" alt="Energy needs calculator showing a daily target of 2,380 kcal"></td>
    <td><img src="docs/screenshots/journal.png" alt="Food journal for today with meals and a summary against the daily target"></td>
  </tr>
  <tr>
    <td><b>Calculator</b>: daily energy needs, BMI and macro targets</td>
    <td><b>Journal</b>: meals by day, totals against your target</td>
  </tr>
</table>

### On a phone

<p align="center">
  <img src="docs/screenshots/m-food-dark.png" width="260" alt="Chicken satay detail page on a phone, dark theme">
  <img src="docs/screenshots/m-cook.png" width="260" alt="Cook mode on a phone: step 1 of 7, boil the chicken, with a 30-minute timer">
  <img src="docs/screenshots/m-journal.png" width="260" alt="Food journal on a phone, dark theme, 82% of the daily target">
</p>

Every page works on small screens and has a light and a dark theme.

## Pages

| Page | What it does |
|---|---|
| `index.html` | Home: food search, interactive nutrition label, everyday foods, daily needs, featured recipes |
| `kalori.html` | 50 foods and drinks: typo-tolerant search, category filters, sorting, card or table view |
| `makanan.html?id=…` | Food detail: nutrition label per serving or per gram, how long it takes to burn off, comparison with another food |
| `resep.html` | Recipe list: search by name or ingredient, filter by difficulty and time |
| `masak.html?id=…` | Recipe detail: 1 to 24 servings, ingredient checklist, a timer for each step, full-screen cook mode, nutrition per serving |
| `kalkulator.html` | Daily energy needs (Mifflin–St Jeor × activity level), BMI and macro targets. A saved target is used on every page |
| `jurnal.html` | Food journal by day and by meal, summary against your target, 7-day chart, JSON export and import |

## Running it

There is nothing to build or install. Either:

- Open `index.html` directly in a browser (it works from `file://`).
- Or serve the repo root and open `http://localhost:8000/`:
  ```sh
  python3 -m http.server 8000
  ```
- On GitHub Pages, the site runs as is from the root of this branch.

## Languages

The site is available in Bahasa Indonesia and English. The language is chosen before the page renders, in this order:

1. `?lang=id` or `?lang=en` in the URL. This choice is saved.
2. A previously saved choice (`hical.v2.lang` in `localStorage`).
3. The device's time zone. Indonesian time zones (WIB, WITA, WIT) get Bahasa Indonesia; every other time zone gets English.
4. The browser language, if the time zone can't be read.

Detection uses the time zone, not the IP address, so no outside service is called and it works offline. An automatically detected language is not saved.

Visitors can switch with the globe button (ID/EN) in the header, in the phone menu, or in the footer. The choice is saved and applies on every page.

<p align="center">
  <img src="docs/screenshots/m-home-id.png" width="260" alt="Home page in Bahasa Indonesia: Berapa kalori di piringmu?">
  <img src="docs/screenshots/m-home.png" width="260" alt="Home page in English: How many calories on your plate?">
  <img src="docs/screenshots/m-menu.png" width="260" alt="Phone menu with the language switch: Bahasa Indonesia or English">
</p>

To add or change text:

- Interface text goes through `HiCal.t('Indonesian source text')`, with the Indonesian string as the key. The English translations are in `assets/js/i18n/en-core.js` (shared) and `en-<page>.js`. Static markup uses the `data-i18n`, `data-i18n-html` and `data-i18n-attr` attributes.
- Food, recipe and reference data are translated in `assets/js/data-*-en.js`. The original Indonesian names are kept, so an English search finds both "fried rice" and "nasi goreng".
- Open a page with `?lang=en` and check `HiCal.i18n.missing` (untranslated text) and `HiCal.i18n.missingData` (untranslated data) in the console. Both should be empty.

## Data and calculations

- **Food nutrition:** per 100 g (or 100 ml), mostly from TKPI (the Indonesian Food Composition Table) 2017, with some from USDA FoodData Central and package labels. Each food's page lists its source.
- **% Daily Value (%AKG):** calculated against BPOM's nutrition label reference, Regulation No. 10 of 2026 (2,150 kcal), or against your personal target once you save one in the calculator.
- **Sugar limit:** 50 g a day (Indonesian Ministry of Health Regulation No. 30 of 2013).
- **BMI categories:** Indonesian Ministry of Health Regulation No. 41 of 2014.
- **Energy needs:** Mifflin–St Jeor (1990).
- **Activity energy:** MET values from the 2024 Adult Compendium of Physical Activities.

The numbers on this site are estimates for healthy adults, not medical advice.

## Privacy

Your profile, target, journal and recently viewed foods are stored only in your browser's `localStorage` (prefix `hical.v2.`). Nothing is sent to a server. Use the JSON export on the journal page to back up your data or move it to another device.

## Project structure

```
.
├── *.html                  the 7 pages
├── docs/screenshots/       images for this README
└── assets/
    ├── css/hical.css       design system (color tokens, type, components, light and dark themes)
    ├── css/pages/*.css     page-specific styles
    ├── js/core.js          shared window.HiCal API: search, calculations, storage, header and footer, UI components, i18n
    ├── js/data-*.js        food, recipe and nutrition reference data
    ├── js/data-*-en.js     English translations of that data
    ├── js/i18n/en-*.js     English dictionaries for the interface text
    ├── js/pages/*.js       logic for each page
    ├── fonts/              Archivo and Plus Jakarta Sans (SIL OFL, license texts included)
    └── img/                photos in AVIF and JPEG
```

All scripts are classic scripts (not modules), and the data loads as global variables, so the site still works when opened directly from `file://`.
