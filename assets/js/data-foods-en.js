/* Hi!Cal v2 — English overlay for the food database (window.HICAL_FOODS).
   Keyed by food id; same shape as the original, user-visible strings only.
   Numbers, ids, categories, units, confidence levels and URLs are never translated here:
   core.js merges this overlay in English mode and keeps the Indonesian originals
   (food.nameId, and the original name + aliases stay searchable after these aliases). */
window.HICAL_FOODS_EN = {
 "ayam-bakar": {
  "name": "Sweet soy grilled chicken",
  "aliases": ["grilled chicken", "barbecue chicken", "bbq chicken", "sweet soy chicken", "soy glazed chicken", "kecap chicken"],
  "portion": { "label": "1 boneless piece" },
  "blurb": "Chicken grilled with a sticky sweet soy glaze; it’s high in protein, but the glaze adds sugar and sodium too.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) via Panganku, code FP0120 “Chicken, breast meat, grilled”"
 },
 "ayam-goreng": {
  "name": "Indonesian fried chicken",
  "aliases": ["fried chicken", "crispy fried chicken", "deep fried chicken", "spiced fried chicken"],
  "portion": { "label": "1 boneless piece" },
  "blurb": "Spiced chicken fried until crisp; it’s a great source of protein, and if you peel off the skin, you cut the fat too.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health), average of 6 Indonesian-style fried chicken entries (FP0024, FP0028, FP0029, FP0030, FP0032, FP0033)"
 },
 "bakso": {
  "name": "Bakso meatball soup",
  "aliases": ["meatball soup", "meatballs", "beef meatball soup", "meatball noodle soup", "beef balls"],
  "portion": { "label": "1 bowl" },
  "blurb": "Springy beef meatballs in broth with noodles and mustard greens; the broth is high in sodium, so you don’t have to finish it.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health), meatball noodle soup, code AP0086"
 },
 "bubur-ayam": {
  "name": "Chicken rice porridge",
  "aliases": ["chicken porridge", "chicken congee", "congee", "rice porridge", "porridge", "rice gruel"],
  "portion": { "label": "1 bowl" },
  "blurb": "Silky rice porridge topped with shredded chicken, fried dough sticks, and crackers; the toppings are what push the calories up, so go easy on them if you’re watching your intake.",
  "source": "Calculated from a recipe using TKPI (Indonesian Food Composition Table, Ministry of Health) components via Panganku: rice AP0001, boiled chicken FP0130, fried dough sticks AP0480, tapioca crackers BP0123, fried soybeans CP0006, chicken stock NP0106, sweet soy sauce NP0120; sodium: TKPI AP0402"
 },
 "capcay": {
  "name": "Capcay vegetable stir-fry",
  "aliases": ["chop suey", "stir fried vegetables", "vegetable stir fry", "veggie stir fry", "mixed vegetables", "tjap tjoy"],
  "portion": { "label": "1 bowl" },
  "blurb": "A Chinese-Indonesian stir-fry of mixed vegetables in a thick sauce; it’s low in calories and an easy way to get more vegetables into your meals.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health), code DP0030 “Cap cai, vegetables”"
 },
 "gado-gado": {
  "name": "Gado-gado",
  "aliases": ["indonesian salad", "peanut sauce salad", "salad with peanut sauce", "vegetable salad", "peanut salad"],
  "portion": { "label": "1 plate" },
  "blurb": "Boiled vegetables, rice cakes, tofu, and egg doused in peanut sauce; the rice cakes add a lot of carbs, so cut back on them if you’re on a diet.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health), code DP0031; sodium: TKPI ketoprak AP0060 as a proxy"
 },
 "ketoprak": {
  "name": "Ketoprak tofu salad",
  "aliases": ["tofu with peanut sauce", "tofu peanut salad", "rice cake with tofu", "jakarta tofu salad"],
  "portion": { "label": "1 plate" },
  "blurb": "Fried tofu, rice cakes, rice vermicelli, and bean sprouts smothered in a Jakarta-style peanut sauce; it’s filling and gives you a decent amount of plant protein.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) via Panganku, code AP0060"
 },
 "mi-kuah-sapi": {
  "name": "Beef noodle soup",
  "aliases": ["beef noodles", "noodle soup", "beef broth noodles", "beef soup"],
  "portion": { "label": "1 bowl" },
  "blurb": "A bowl of noodles in hot beef broth; it’s moderate in calories but high in sodium, so leave some of the broth in the bowl.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health), code AP0086 “Meatball noodle soup” (closest match)"
 },
 "mie-goreng": {
  "name": "Mi goreng",
  "aliases": ["fried noodles", "stir fried noodles", "indonesian fried noodles", "egg noodles", "mee goreng"],
  "portion": { "label": "1 plate" },
  "blurb": "Yellow noodles stir-fried with sweet soy sauce, egg, and vegetables; a single plate already counts as a full meal.",
  "source": "FatSecret (generic Mee Goreng); fiber/sugar/sodium: USDA FDC #167677"
 },
 "nasi-goreng": {
  "name": "Nasi goreng",
  "aliases": ["fried rice", "indonesian fried rice", "plain fried rice"],
  "portion": { "label": "1 plate" },
  "blurb": "Everyone’s favorite fried rice, seasoned with shallots and sweet soy sauce; the oil makes the calories climb fast. These numbers are for plain fried rice, so if you add egg or chicken, log them separately.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) via Panganku, code AP0447; sodium: USDA FDC FNDDS 58150110"
 },
 "opor-ayam": {
  "name": "Chicken opor curry",
  "aliases": ["chicken in coconut milk", "coconut milk chicken", "coconut chicken", "white chicken curry", "chicken curry"],
  "portion": { "label": "1 piece + sauce" },
  "blurb": "Chicken in a savory coconut milk sauce, a classic Eid dish; the sauce is fairly high in fat, so use less of it if you’re watching calories.",
  "source": "Average of TKPI (Indonesian Food Composition Table, Ministry of Health) code FP0456 “Opor” and FatSecret Indonesia “Opor Ayam”"
 },
 "pecel": {
  "name": "Pecel vegetable salad",
  "aliases": ["vegetables with peanut sauce", "peanut sauce vegetables", "javanese salad", "vegetable salad", "peanut salad"],
  "portion": { "label": "1 plate" },
  "blurb": "Boiled mixed vegetables topped with a spicy Javanese peanut sauce flavored with aromatic ginger; the vegetables add fiber, but the sauce is calorie-dense, so go easy on it.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) via Panganku, lotek code DP0662; sodium: calculated from TKPI pecel sauce CP0099"
 },
 "pizza": {
  "name": "Cheese pizza",
  "aliases": ["cheese pizza", "pizza slice", "slice of pizza", "margherita"],
  "portion": { "label": "1 slice" },
  "blurb": "Flatbread topped with melted cheese and tomato sauce; one slice is already about 285 kcal, so do the math before you reach for a second.",
  "source": "USDA FDC #173292 (SR Legacy: Fast foods, pizza chain, 14\" pizza, cheese topping, regular crust)"
 },
 "rendang-sapi": {
  "name": "Beef rendang",
  "aliases": ["beef rendang", "beef curry", "dry beef curry", "slow cooked beef"],
  "portion": { "label": "1 medium piece" },
  "blurb": "Beef slow-cooked for hours in coconut milk and Minang spices until the flavors soak in; it’s rich in protein, and a medium piece is about 116 kcal.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health), code FP0062 “Beef, rendang, cooked dish”"
 },
 "sate-ayam": {
  "name": "Chicken satay",
  "aliases": ["chicken satay", "satay", "chicken skewers", "skewers", "chicken sate"],
  "portion": { "label": "10 skewers + peanut sauce" },
  "blurb": "Skewered pieces of seasoned chicken, grilled and topped with a savory peanut sauce; the sauce adds a lot of fat, so don’t overdo it.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) via Panganku, code FP0461 “Chicken satay”"
 },
 "soto-ayam": {
  "name": "Chicken soto",
  "aliases": ["chicken soto", "soto", "chicken soup", "turmeric chicken soup", "yellow chicken soup", "chicken noodle soup"],
  "portion": { "label": "1 bowl" },
  "blurb": "A turmeric-spiced yellow broth with shredded chicken, glass noodles, bean sprouts, and egg; without rice it’s fairly low in calories, which makes it a good pick if you’re watching your intake.",
  "source": "Calculated from a recipe using TKPI (Indonesian Food Composition Table, Ministry of Health): soto Kudus FP0078 (broth + chicken) + glass noodles AP0360 + boiled chicken egg HP0022; sodium: soto Bandung FP0074 as a proxy"
 },
 "jagung-manis-rebus": {
  "name": "Boiled sweet corn",
  "aliases": ["sweet corn", "corn", "boiled corn", "corn on the cob", "maize"],
  "portion": { "label": "1 medium ear" },
  "blurb": "Boiled sweet corn is convenient and naturally sweet; gram for gram, it has about half the calories of white rice, which makes it a good snack.",
  "source": "USDA FDC #169999 (NDB 11168)"
 },
 "kentang-rebus": {
  "name": "Boiled potato",
  "aliases": ["boiled potato", "boiled potatoes", "potato", "potatoes", "steamed potato"],
  "portion": { "label": "1 medium potato" },
  "blurb": "Potatoes boiled without oil are low in fat and fairly light on calories, making them a good swap for rice when you want to vary your carbs.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) – Potato, steamed BP0112, panganku.org"
 },
 "lontong": {
  "name": "Lontong rice cake",
  "aliases": ["rice cake", "compressed rice cake", "pressed rice", "rice roll"],
  "portion": { "label": "1 serving" },
  "blurb": "Compressed rice boiled for hours in a banana-leaf wrapper; its high water content means fewer calories per gram than white rice. If you eat it in vegetable curry (lontong sayur) or with chicken opor, remember to count the sauce too.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) – Tepo/lontong AP0368, panganku.org"
 },
 "mi-instan-goreng": {
  "name": "Instant fried noodles",
  "aliases": ["instant noodles", "instant fried noodles", "indomie", "instant mie goreng", "instant ramen"],
  "portion": { "label": "1 pack, cooked" },
  "blurb": "Instant fried noodles, a dorm-room favorite; one pack is about 400 kcal and has more than half your daily sodium limit, so add vegetables and don’t have them too often. The figures per 100 g here are for cooked noodles; 1 dry pack (85 g) cooks up to about 180 g.",
  "source": "Indomie Mi Goreng label, 85 g dry (±180 g cooked), via Open Food Facts; equivalent to TKPI AP0306"
 },
 "nasi-merah": {
  "name": "Steamed red rice",
  "aliases": ["red rice", "brown rice", "cooked red rice", "whole grain rice"],
  "portion": { "label": "1 plate" },
  "blurb": "Red rice with the bran layer still intact; it has more fiber than white rice, so it’s a good pick if you want more fiber in your diet.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) via NilaiGizi.com; fiber/sugar: USDA FDC 169704"
 },
 "nasi-putih": {
  "name": "Steamed white rice",
  "aliases": ["white rice", "rice", "steamed rice", "cooked rice", "plain rice"],
  "portion": { "label": "1 plate" },
  "blurb": "Soft, tender rice, the staple of every meal; almost all of its calories come from carbs, so mind how many scoops you take if you’re managing your weight.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) via NilaiGizi.com"
 },
 "nasi-uduk": {
  "name": "Nasi uduk coconut rice",
  "aliases": ["coconut rice", "coconut milk rice", "rice with coconut milk", "savory rice"],
  "portion": { "label": "1 serving" },
  "blurb": "Savory Jakarta-style rice cooked with coconut milk and spices; the coconut fat makes it slightly higher in calories than plain white rice, and that’s before the sides and sambal.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) – Savory rice (nasi gurih), via NilaiGizi.com; sugar: FatSecret Indonesia"
 },
 "roti-tawar": {
  "name": "White bread",
  "aliases": ["white bread", "bread", "sandwich bread", "sliced bread", "toast"],
  "portion": { "label": "2 slices" },
  "blurb": "Soft white bread, a breakfast staple; most of its calories come from wheat flour, so keep an eye on the jam or butter you spread on it too.",
  "source": "USDA FDC SR Legacy (NDB 18069, white bread commercially prepared)"
 },
 "ubi-jalar-rebus": {
  "name": "Boiled sweet potato",
  "aliases": ["sweet potato", "sweet potatoes", "boiled sweet potato", "steamed sweet potato", "yam"],
  "portion": { "label": "1 medium sweet potato" },
  "blurb": "Boiled sweet potato is naturally sweet and fairly high in fiber, and the yellow and orange varieties also contain beta-carotene; it makes a great afternoon snack.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) – Yellow sweet potato, steamed, via NilaiGizi.com"
 },
 "lele-goreng": {
  "name": "Fried catfish",
  "aliases": ["fried catfish", "catfish", "fried fish", "fish"],
  "portion": { "label": "1 medium catfish" },
  "blurb": "Crispy fried catfish, the star of pecel lele street stalls; it’s high in protein, but frying roughly doubles the calories of raw catfish.",
  "source": "FatSecret Indonesia (generic catfish, “Ikan Lele”, 100 g)"
 },
 "tahu-goreng": {
  "name": "Fried tofu",
  "aliases": ["fried tofu", "tofu", "bean curd", "fried bean curd"],
  "portion": { "label": "1 medium piece" },
  "blurb": "White tofu, briefly fried; it’s soft, relatively low in calories, and still gives you plant protein plus calcium.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) CP0062 “Fried tofu”"
 },
 "telur-dadar": {
  "name": "Omelet",
  "aliases": ["omelet", "omelette", "egg omelet", "indonesian omelet"],
  "portion": { "label": "1 omelet" },
  "blurb": "Beaten egg fried flat in oil; it’s savory but has almost twice the fat of a boiled egg, so use just a little oil.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) HP0001 “Chicken egg, omelet, cooked dish”"
 },
 "telur-rebus": {
  "name": "Boiled egg",
  "aliases": ["boiled egg", "hard boiled egg", "egg", "eggs"],
  "portion": { "label": "1 egg" },
  "blurb": "A chicken egg simply boiled in water, no oil needed; one medium egg gives you about 7 grams of protein for roughly 85 kcal.",
  "source": "USDA FDC #173424 (SR Legacy, Egg, whole, cooked, hard-boiled)"
 },
 "tempe-goreng": {
  "name": "Fried tempeh",
  "aliases": ["fried tempeh", "tempeh", "soybean cake", "fermented soybean cake"],
  "portion": { "label": "1 medium piece" },
  "blurb": "Fried tempeh is rich in plant protein and fiber, but it soaks up a lot of oil, so drain it well before you dig in.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) CP0076 “Pure soybean tempeh, fried”"
 },
 "sayur-asem": {
  "name": "Tamarind vegetable soup",
  "aliases": ["tamarind soup", "sour vegetable soup", "sour soup", "vegetable soup"],
  "portion": { "label": "1 bowl" },
  "blurb": "A fresh, tangy tamarind soup with chayote, long beans, and corn; it’s light on calories and goes well with rice.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) DP0047 “Tamarind vegetable soup (sayur asem/sayur asam)”"
 },
 "sayur-bayam": {
  "name": "Clear spinach soup",
  "aliases": ["spinach soup", "clear spinach soup", "spinach", "clear soup", "vegetable soup"],
  "portion": { "label": "1 bowl" },
  "blurb": "Spinach in a light, clear broth with shallots and fingerroot; it’s very low in calories, so you can load up on vegetables without worry.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) DP0663 “Clear spinach soup” via panganku.org"
 },
 "tumis-kangkung": {
  "name": "Stir-fried water spinach",
  "aliases": ["water spinach", "stir fried water spinach", "morning glory", "kangkong", "ong choy", "stir fried greens"],
  "portion": { "label": "1 serving" },
  "blurb": "Water spinach stir-fried with garlic and chili; it has a fair amount of fiber, but the cooking oil gives it about three times the calories of boiled water spinach.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) DP0419 “Water spinach, stir-fried” via panganku.org"
 },
 "alpukat": {
  "name": "Avocado",
  "aliases": ["avocado", "avocados", "avo"],
  "portion": { "label": "½ medium avocado" },
  "blurb": "Avocado is soft and buttery, and most of its fat is monounsaturated; that’s good for your heart, as long as you keep your portions in check.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) via nilaigizi.com; fiber & sugar: USDA FDC #171707"
 },
 "apel": {
  "name": "Apple",
  "aliases": ["apple", "apples", "red apple", "green apple", "fuji apple"],
  "portion": { "label": "1 medium apple" },
  "blurb": "Wash crisp apples well and eat them with the skin on, since the skin holds almost half of the fiber.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) via nilaigizi.com; sugar: USDA FDC #171688"
 },
 "jeruk": {
  "name": "Orange",
  "aliases": ["orange", "oranges", "sweet orange", "tangerine", "mandarin", "citrus"],
  "portion": { "label": "1 medium orange" },
  "blurb": "Sweet oranges are rich in vitamin C; eat the fruit itself, not the juice, so you still get the fiber and stay full longer.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) via nilaigizi.com; sugar: USDA FDC #169097"
 },
 "mangga": {
  "name": "Mango",
  "aliases": ["mango", "mangoes", "harum manis mango", "arumanis mango"],
  "portion": { "label": "1 medium mango" },
  "blurb": "Harum manis mangoes are fragrant, sweet, and relatively low in calories, but most of their carbs are natural sugars, so enjoy them in moderation if you’re watching your sugar intake.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) via nilaigizi.com; sugar: estimated from USDA FDC #169910"
 },
 "pepaya": {
  "name": "Papaya",
  "aliases": ["papaya", "papayas", "pawpaw"],
  "portion": { "label": "1 medium slice" },
  "blurb": "Soft, sweet papaya is low in calories but rich in vitamin C, and its fiber can help keep your digestion regular.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) via nilaigizi.com; sugar: USDA FDC #169926"
 },
 "pisang": {
  "name": "Banana",
  "aliases": ["banana", "bananas", "ambon banana", "cavendish banana"],
  "portion": { "label": "1 medium banana" },
  "blurb": "Ambon bananas are sweet and easy to take anywhere; they’re fairly high in carbs, which makes them a good energy snack before you get active.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) via nilaigizi.com; sugar: USDA FDC #173944"
 },
 "semangka": {
  "name": "Watermelon",
  "aliases": ["watermelon", "red watermelon", "melon"],
  "portion": { "label": "1 large wedge" },
  "blurb": "Watermelon is about 92% water and very low in calories, perfect for cooling off on a hot afternoon.",
  "source": "TKPI 2017 (Indonesian Food Composition Table, Ministry of Health) via nilaigizi.com; fiber & sugar: USDA FDC #167765"
 },
 "bakwan": {
  "name": "Vegetable fritter",
  "aliases": ["vegetable fritter", "vegetable fritters", "veggie fritter", "fritter"],
  "portion": { "label": "1 medium fritter" },
  "blurb": "Cabbage, carrot, and bean sprouts fried in batter, a street-stall favorite; each one is about 140 kcal and fairly salty, so one or two is plenty.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) “Vegetable fritters (bakwan/bala-bala/ote-ote)” (AP0031), via NilaiGizi.com & Panganku"
 },
 "kerupuk-udang": {
  "name": "Shrimp crackers",
  "aliases": ["shrimp crackers", "prawn crackers", "shrimp chips", "prawn chips", "crackers", "krupuk"],
  "portion": { "label": "1 large cracker" },
  "blurb": "Fried shrimp crackers feel light but are energy-dense: almost 480 kcal per 100 grams, so try not to eat them by the handful.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) “Shrimp crackers, fried” (BP0045), via NilaiGizi.com"
 },
 "klepon": {
  "name": "Klepon rice balls",
  "aliases": ["palm sugar rice balls", "glutinous rice balls", "sweet rice balls", "pandan rice balls", "rice balls"],
  "portion": { "label": "5 balls" },
  "blurb": "Pandan-flavored glutinous rice balls filled with molten palm sugar and rolled in grated coconut; five of them come to about 215 kcal, mostly from carbs, so they make a nice small snack.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) “Klepon, cake” (AP0058), via NilaiGizi.com & Panganku"
 },
 "martabak-manis": {
  "name": "Sweet martabak",
  "aliases": ["sweet martabak", "indonesian pancake", "thick pancake", "pancake", "chocolate cheese pancake"],
  "portion": { "label": "1 slice" },
  "blurb": "A thick, fluffy griddle pancake loaded with chocolate, cheese, and peanuts; one slice has about as many calories as a plate of white rice, so it’s more fun to share with friends.",
  "source": "FatSecret “Martabak Manis” (1 slice = 90 g), cited by Hello Sehat"
 },
 "pisang-goreng": {
  "name": "Banana fritter",
  "aliases": ["banana fritter", "banana fritters", "fried banana", "fried bananas", "fried plantain"],
  "portion": { "label": "1 fritter" },
  "blurb": "Banana coated in batter and fried until crisp; about half its calories come from the oil, so one or two is enough for your afternoon snack.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) via Panganku, code EP0052 “Banana fritters in batter”"
 },
 "air-kelapa": {
  "name": "Young coconut water",
  "aliases": ["coconut water", "young coconut", "young coconut water", "coconut juice", "fresh coconut"],
  "portion": { "label": "1 glass" },
  "blurb": "Young coconut water is refreshing, low in calories, and a natural source of potassium; great when you’re thirsty after being active, as long as there’s no added syrup.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) “Young coconut, water, fresh” (QR0001), via NilaiGizi.com"
 },
 "kopi-susu-gula-aren": {
  "name": "Palm sugar iced latte",
  "aliases": ["palm sugar iced latte", "palm sugar latte", "iced latte", "iced coffee", "coffee", "latte"],
  "portion": { "label": "1 regular cup" },
  "blurb": "The trendy iced coffee with milk and palm sugar syrup; a regular cup packs about 28 grams of sugar, roughly seven teaspoons, so ask for less sugar if it’s your daily coffee.",
  "source": "Nutrition label for Point Coffee Aren Latte (200 ml), via NilaiGizi.com"
 },
 "es-teh-manis": {
  "name": "Sweet iced tea",
  "aliases": ["sweet iced tea", "iced tea", "sweet tea", "ice tea", "tea"],
  "portion": { "label": "1 glass" },
  "blurb": "The must-have drink with any street-stall meal; one glass can contain more than 30 grams of sugar, so try ordering it half as sweet.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) “Tea, brewed, beverage” (QR0229), via Panganku"
 },
 "jus-alpukat": {
  "name": "Avocado smoothie",
  "aliases": ["avocado smoothie", "avocado juice", "avocado shake", "avocado milkshake", "smoothie"],
  "portion": { "label": "1 glass" },
  "blurb": "Avocado smoothies from street juice stalls usually come with sugar and sweetened condensed milk; one glass is about 250 kcal, so ask for no condensed milk or less sugar if you want it lighter.",
  "source": "Calculated from a recipe using TKPI (Indonesian Food Composition Table, Ministry of Health) components: fresh avocado, white sugar, sweetened condensed milk; fiber & sugar: USDA FDC"
 },
 "susu-sapi": {
  "name": "Whole milk",
  "aliases": ["whole milk", "milk", "cow’s milk", "cows milk", "fresh milk", "full cream milk", "full fat milk"],
  "portion": { "label": "1 glass" },
  "blurb": "Whole cow’s milk is a convenient source of protein and calcium; a 200 ml glass gives you about 6–7 grams of protein.",
  "source": "TKPI (Indonesian Food Composition Table, Ministry of Health) “Cow’s milk, fresh” (JR0006), via NilaiGizi.com"
 }
};
