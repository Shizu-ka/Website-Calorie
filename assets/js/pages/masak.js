/* Hi!Cal v2 — recipe detail + cook mode (masak.html?id=<recipeId>&porsi=<n>) */
(function () {
  'use strict';
  var H = window.HiCal;

  var MIN_SERV = 1, MAX_SERV = 24;
  // H.t: the key is the exact Indonesian text (English in assets/js/i18n/en-masak.js)
  var STATUS = { running: H.t('Berjalan'), paused: H.t('Dijeda'), done: H.t('Selesai') };
  var EN = H.lang === 'en';

  var recipe = null;   // current recipe
  var steps = [];      // recipe.steps (validated)
  var groups = [];     // [{title, items:[{key, item}]}]
  var itemsByKey = {}; // key -> ingredient item
  var base = 1;        // recipe.servings
  var servings = 1;    // current scaled servings
  var checked = {};    // key -> true
  var timers = {};     // step index -> {dur, end, left, state}
  var tickId = null;
  var baseTitle = '';
  var root = null;
  var audioCtx = null;
  var flashId = null;

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clampServ(n) {
    n = Math.round(Number(n));
    if (!isFinite(n)) return null;
    return Math.min(MAX_SERV, Math.max(MIN_SERV, n));
  }
  /** lowercase the first letter for use mid-sentence ("Uleni adonan" → "uleni adonan"), keeps acronyms */
  function lcFirst(s) {
    s = String(s || '');
    return /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  }
  function minutesWords(m) {
    m = Math.round(m || 0);
    if (m < 60) return H.t('{n} menit', { n: m });
    var h = Math.floor(m / 60), r = m % 60;
    return H.t('{n} jam', { n: h }) + (r ? ' ' + H.t('{n} menit', { n: r }) : '');
  }
  function fmtClock(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return (h ? h + ':' + pad(m) : pad(m)) + ':' + pad(sec);
  }
  /** the number H.fmtQty shows (1.04 → 1), so English says "1 clove", not "1 cloves" */
  function shownQty(q) {
    var w = Math.floor(q + 1e-9), fr = q - w;
    return fr < 0.06 && w ? w : fr > 0.94 ? w + 1 : q;
  }
  function isOne(n) { return n > 0 && n <= 1; }
  /** unit word for `q`: Indonesian as is ("sdt"); English via H.unitLabel ("tsp", "3 cloves"), or a
      per-ingredient word from en-masak.js ("bawang merah|unit:siung": "" → "6 shallots", not "6 cloves shallots") */
  function unitWord(it, u, q) {
    if (!EN || !u) return H.unitLabel(u, q);
    var n = shownQty(q), ctx = it.nameId || '';
    if (ctx && H.i18n.has(ctx + '|unit:' + u)) return H.t('unit:' + u, { n: n }, ctx);
    return H.unitLabel(u, n);
  }
  /** scaled quantity text: "1½ sdt", "375 g" (small kg/l become g/ml), null when the recipe gives no amount */
  function amount(it, factor) {
    var q = Number(it.qty);
    if (it.qty == null || it.qty === '' || !isFinite(q)) return null;
    q = q * factor;
    var u = it.unit || '';
    if (u === 'kg' && q < 1) { q *= 1000; u = 'g'; }
    else if (u === 'l' && q < 1) { q *= 1000; u = 'ml'; }
    var w = unitWord(it, u, q);
    return H.fmtQty(q, u) + (w ? ' ' + w : '');
  }
  /* English count nouns follow the scaled amount: "1 carrot" → "2 carrots", "2 potatoes" → "½ potato".
     The overlay name is written for the recipe's own amount; only a change of number rewrites it. */
  var SINGULAR_EN = { leaves: 'leaf', potatoes: 'potato', tomatoes: 'tomato', chilies: 'chili', chillies: 'chilli', mangoes: 'mango', halves: 'half', loaves: 'loaf' };
  function singularEn(w) {
    var lw = w.toLowerCase();
    if (hasOwn(SINGULAR_EN, lw)) return SINGULAR_EN[lw];
    if (/[^aeiou]ies$/.test(lw)) return w.slice(0, -3) + 'y';
    if (/(ss|us|is)$/.test(lw)) return w; // "asam kandis" is not a plural
    if (/(x|z|ch|sh|ss)es$/.test(lw)) return w.slice(0, -2);
    return /s$/.test(lw) ? w.slice(0, -1) : w;
  }
  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  /** same head rule as H.i18n.pluralizeHead: "makrut lime leaves" → "makrut lime leaf", "bay leaves (daun salam)" → "bay leaf (daun salam)" */
  function singularizeHead(text) {
    var cut = text.search(/\s*[,+(]|\s+(of|with|without|in|and|plus)\s/i);
    var head = cut < 0 ? text : text.slice(0, cut), tail = cut < 0 ? '' : text.slice(cut);
    return head.replace(/([A-Za-z]+)$/, function (w) { return singularEn(w); }) + tail;
  }
  /** the ingredient name to show at `factor`: Indonesian as is; English count nouns agree with the amount */
  function ingName(it, factor) {
    var name = String(it.name), q = Number(it.qty);
    if (!EN || name === it.nameId || it.qty == null || it.qty === '' || !isFinite(q) || factor === 1) return name;
    if (unitWord(it, it.unit || '', q) !== '') return name; // "3 cloves garlic": the unit carries the number
    var was = isOne(shownQty(q)), now = isOne(shownQty(q * factor));
    if (was === now) return name;
    return now ? singularizeHead(name) : H.i18n.pluralizeHead(name);
  }
  /** escaped name; English marks the Indonesian name in brackets ("shrimp paste (terasi)") with lang="id" */
  function ingNameHTML(it, f) {
    var name = ingName(it, f), id = String(it.nameId || ''), tag = '(' + id + ')', at = name.lastIndexOf(tag);
    if (!EN || !id || name === id || at < 0) return H.esc(name);
    return H.esc(name.slice(0, at)) + '(' + H.i18n.idHtml(id) + ')' + H.esc(name.slice(at + tag.length));
  }
  function noteOf(it) {
    var n = String(it.note || '').trim();
    // English: the overlay's "as needed" note would repeat the quantity column
    return n.toLowerCase() === 'secukupnya' || (EN && n.toLowerCase() === H.t('secukupnya').toLowerCase()) ? '' : n;
  }
  /** the step title inside a sentence: Indonesian lowercases it ("Uleni adonan" → "timer uleni adonan");
      English keeps it as is after a colon ("Timer: Knead the dough") */
  function inSentence(s) { return EN ? String(s || '') : lcFirst(s); }
  function factor() { return servings / base; }
  function kcalPerServing() {
    var k = recipe.perServing && Number(recipe.perServing.kcal);
    return isFinite(k) ? k : null;
  }

  var liveEl = null;
  /** polite announcement; uses the cook-mode region while it is open (the page behind it is inert) */
  function announce(msg) {
    var el = cook.open ? H.$('[data-cook-live]', cook.el) : liveEl;
    if (!el) return;
    el.textContent = '';
    setTimeout(function () { el.textContent = msg; }, 60);
  }

  /* ------------------------------------------------------------------ */
  /* Data preparation (defensive: data may be incomplete)                */
  /* ------------------------------------------------------------------ */
  function prepare(r) {
    steps = (Array.isArray(r.steps) ? r.steps : []).filter(function (s) { return s && (s.title || s.text); });
    groups = [];
    itemsByKey = {};
    (Array.isArray(r.ingredientGroups) ? r.ingredientGroups : []).forEach(function (g, gi) {
      if (!g || !Array.isArray(g.items)) return;
      var items = [];
      g.items.forEach(function (it, ii) {
        if (!it || !it.name) return;
        var key = gi + '-' + ii;
        itemsByKey[key] = it;
        items.push({ key: key, item: it });
      });
      if (items.length) groups.push({ title: g.title || '', titleId: g.titleId, items: items });
    });
    base = clampServ(r.servings) || 1;
  }

  function loadChecked() {
    var v = H.store.get('checked.' + recipe.id, []);
    var out = {};
    if (Array.isArray(v)) v.forEach(function (k) { if (typeof k === 'string' && itemsByKey[k]) out[k] = true; });
    return out;
  }
  function saveChecked() {
    var keys = Object.keys(checked);
    if (keys.length) H.store.set('checked.' + recipe.id, keys);
    else H.store.remove('checked.' + recipe.id);
  }

  /* ------------------------------------------------------------------ */
  /* Markup                                                              */
  /* ------------------------------------------------------------------ */
  function headMedia(r) {
    if (!H.ui.hasImage(r.image)) return H.ui.recipeCover(r);
    var html = H.ui.picture(r.image, '', { eager: true });
    var tall = r.image + '-tall';
    // portrait crop beside the title on wide screens, landscape everywhere else
    if (H.ui.hasImage(tall) && html.indexOf('<picture>') === 0) {
      html = '<picture><source media="(min-width: 901px)" type="image/avif" srcset="assets/img/' + H.esc(tall) + '.avif">' +
        '<source media="(min-width: 901px)" srcset="assets/img/' + H.esc(tall) + '.jpg">' + html.slice(9);
    }
    return html;
  }

  function ingredientList(prefix) {
    var f = factor();
    return groups.map(function (g, gi) {
      var hid = prefix + 'g' + gi;
      return '<div class="ing-group">' +
        (g.title ? '<h3 class="ing-group__title" id="' + hid + '"' + H.i18n.idLangAttr(g.title, g.titleId) + '>' + H.esc(g.title) + '</h3>' : '') +
        '<ul class="ing-list" role="list"' + (g.title ? ' aria-labelledby="' + hid + '"' : '') + '>' +
        g.items.map(function (x) {
          var it = x.item, amt = amount(it, f), note = noteOf(it);
          return '<li class="ing">' +
            '<label class="ing__row">' +
            '<input class="ing__check" type="checkbox" data-key="' + x.key + '">' +
            '<span class="ing__qty' + (amt ? '' : ' ing__qty--free') + '" data-qty="' + x.key + '">' + H.esc(amt || H.t('secukupnya')) + '</span>' +
            '<span class="ing__text"><span class="ing__name"' + H.i18n.idLangAttr(it.name, it.nameId) + '>' + ingNameHTML(it, f) + '</span>' +
            (note ? '<span class="ing__note">' + H.esc(note) + '</span>' : '') + '</span>' +
            '</label></li>';
        }).join('') + '</ul></div>';
    }).join('');
  }

  function timerHTML(i, large) {
    var st = steps[i], mins = Number(st.timerMinutes);
    var name = H.esc(stepName(i));
    return '<div class="timer' + (large ? ' timer--lg' : '') + '" data-timer="' + i + '" data-state="idle" role="group" aria-label="' + H.t('Timer {name}', { name: name }) + '">' +
      '<button type="button" class="btn btn--sm timer__start" data-t="start">' + H.ui.icon('timer') +
      H.t('Mulai timer {time}', { time: H.esc(H.fmtMinutes(mins)) }) + '<span class="visually-hidden"> ' + H.t('untuk {name}', { name: name }) + '</span></button>' +
      '<div class="timer__run" hidden>' +
      '<div class="timer__readout"><span class="timer__time num" role="timer" aria-live="off">' + fmtClock(mins * 60000) + '</span>' +
      '<span class="timer__status">' + STATUS.running + '</span></div>' +
      '<div class="timer__ctrl">' +
      '<button type="button" class="btn btn--sm" data-t="toggle">' + H.ui.icon('pause') + H.t('Jeda') + '</button>' +
      '<button type="button" class="btn btn--sm btn--ghost" data-t="restart">' + H.ui.icon('reset') + H.t('Ulangi') + '</button>' +
      '<button type="button" class="icon-btn timer__stop" data-t="stop" aria-label="' + H.t('Hentikan timer {name}', { name: name }) + '" title="' + H.t('Hentikan timer') + '">' + H.ui.icon('x') + '</button>' +
      '</div>' +
      '<div class="timer__bar" aria-hidden="true"><span></span></div>' +
      '</div></div>';
  }

  function stepsHTML() {
    return steps.map(function (st, i) {
      var hasTimer = Number(st.timerMinutes) > 0;
      return '<li class="step" id="langkah-' + (i + 1) + '">' +
        '<span class="step__n num" aria-hidden="true">' + (i + 1) + '</span>' +
        '<div class="step__body">' +
        '<h3 class="step__title"><span class="visually-hidden">' + H.t('Langkah {n}:', { n: i + 1 }) + ' </span>' + H.esc(st.title || '') + '</h3>' +
        (st.text ? '<p class="step__text">' + H.esc(st.text) + '</p>' : '') +
        (hasTimer ? timerHTML(i) : '') +
        '</div></li>';
    }).join('');
  }

  /** nutrition label for one serving; its %AKG and footnote use the current profile target */
  var labelShown = '';
  function labelHTML() {
    var ps = recipe.perServing || {};
    return H.ui.nutritionLabel(ps, {
      name: recipe.title,
      nameLang: H.i18n.idLangAttr(recipe.title, recipe.titleId) ? 'id' : '',
      serving: H.t('1 porsi') + (Number(ps.grams) > 0 ? ' ' + H.t('(± {g} g)', { g: H.fmt(ps.grams) }) : ''),
      level: 2
    });
  }
  /** the target changed after load (saved in another tab, or Back from Kalkulator): redraw only the label */
  function refreshLabel() {
    var old = H.$('#gizi .nlabel');
    if (!old) return;
    var html = labelHTML();
    if (html === labelShown) return;
    var hadFocus = old.contains(document.activeElement);
    old.outerHTML = html;
    labelShown = html;
    if (hadFocus) {
      var next = H.$('#gizi .nlabel a') || H.$('#gizi [data-journal]');
      if (next) next.focus();
    }
  }

  function render() {
    var r = recipe;
    var total = (Number(r.prepMinutes) || 0) + (Number(r.cookMinutes) || 0);
    var kcal = kcalPerServing();
    var food = r.foodId ? H.foodById(r.foodId) : null;
    var tips = (Array.isArray(r.tips) ? r.tips : []).filter(Boolean);
    // the difficulty is an Indonesian id ("Sedang"): only its label is translated
    var eyebrow = [r.region, typeof r.difficulty === 'string' ? H.t(r.difficulty) : r.difficulty].filter(Boolean).map(H.esc).join(' · ');
    var titleLang = H.i18n.idLangAttr(r.title, r.titleId);
    var kkal = H.t('kkal');
    var hasWake = 'wakeLock' in navigator;
    // ingredients without an amount ("secukupnya", e.g. the rice served with soto) are not in the numbers
    var hasFree = groups.some(function (g) { return g.items.some(function (x) { return amount(x.item, 1) == null; }); });
    labelShown = labelHTML();

    var head = '<div class="wrap rhead-wrap">' +
      '<nav class="crumbs" aria-label="' + H.t('Lokasi') + '"><a href="resep.html">' + H.t('Resep') + '</a><span aria-hidden="true">›</span><span aria-current="page"' + titleLang + '>' + H.esc(r.title) + '</span></nav>' +
      '<div class="rhead' + (H.ui.hasImage(r.image) ? '' : ' rhead--cover') + '">' +
      '<div class="rhead__text">' +
      (eyebrow ? '<p class="eyebrow">' + eyebrow + '</p>' : '') +
      '<h1 class="display h1 rhead__title"' + titleLang + '>' + H.esc(r.title) + '</h1>' +
      (r.intro || r.blurb ? '<p class="lead rhead__intro">' + H.esc(r.intro || r.blurb) + '</p>' : '') +
      '</div>' +
      // no photo: a landscape motif, not the tall portrait slot a photo gets beside the title
      '<div class="rhead__media media-frame' + (H.ui.hasImage(r.image) ? '' : ' rhead__media--cover') + '">' + headMedia(r) + '</div>' +
      '<div class="rhead__facts">' +
      '<dl class="facts rfacts">' +
      '<div><dt class="eyebrow">' + H.t('Persiapan') + '</dt><dd>' + H.fmtMinutes(r.prepMinutes) + '</dd></div>' +
      '<div><dt class="eyebrow">' + H.t('Memasak') + '</dt><dd>' + H.fmtMinutes(r.cookMinutes) + '</dd></div>' +
      '<div><dt class="eyebrow">' + H.t('Total') + '</dt><dd>' + H.fmtMinutes(total) + '</dd></div>' +
      '<div><dt class="eyebrow">' + H.t('Porsi', null, 'fakta') + '</dt><dd data-fact-porsi>' + H.t('{n} porsi', { n: servings }) + '</dd></div>' +
      '<div><dt class="eyebrow">' + H.t('Energi per porsi') + '</dt><dd>' + (kcal == null ? '–' : H.fmt(kcal) + ' ' + kkal) + '</dd></div>' +
      '</dl>' +
      (steps.length ? '<div class="rhead__cta no-print">' +
        '<button type="button" class="btn btn--primary" data-cook-open>' + H.ui.icon('maximize') + H.t('Mode masak') + '</button>' +
        '<p class="small muted">' + (hasWake ? H.t('Satu langkah per layar dengan huruf besar, dan layar tidak meredup selama memasak.') : H.t('Satu langkah per layar dengan huruf besar.')) + '</p>' +
        '<a class="btn btn--ghost rhead__gizi" href="#gizi">' + H.ui.icon('chevron-down') + H.t('Info gizi') + '</a>' +
        '</div>' : '') +
      '</div></div></div>';

    var ingCount = Object.keys(itemsByKey).length;
    var bahan = '<section class="rsec rsec--bahan" id="bahan" aria-labelledby="bahan-title">' +
      '<div class="rsec__head"><h2 class="display h4" id="bahan-title">' + H.t('Bahan') + '</h2>' +
      '<p class="rsec__for" data-for>' + H.t('untuk {n} porsi', { n: servings }) + '</p></div>' +
      '<div class="scaler no-print">' +
      '<div class="scaler__ctl">' +
      '<label class="scaler__label" for="porsi">' + H.t('Porsi') + '<span class="visually-hidden"> ' + H.t('(1 sampai 24)') + '</span></label>' +
      '<div class="stepper">' +
      '<button type="button" data-serv="-1" aria-label="' + H.t('Kurangi porsi') + '" aria-controls="porsi">' + H.ui.icon('minus') + '</button>' +
      '<input class="stepper__value scaler__input" id="porsi" type="number" inputmode="numeric" min="' + MIN_SERV + '" max="' + MAX_SERV + '" step="1" value="' + servings + '">' +
      '<button type="button" data-serv="1" aria-label="' + H.t('Tambah porsi') + '" aria-controls="porsi">' + H.ui.icon('plus') + '</button>' +
      '</div>' +
      '<button type="button" class="btn btn--ghost btn--sm scaler__reset" data-serv-reset hidden>' + H.t('Kembali ke {n} porsi', { n: base }) + '</button>' +
      '</div>' +
      '<p class="scaler__total"><span class="eyebrow">' + H.t('Total resep') + '</span><span class="scaler__kcal"><span class="num" data-total>' +
      (kcal == null ? '–' : H.fmt(kcal * servings)) + '</span> ' + kkal + '</span>' +
      '<span class="scaler__math small" data-total-math>' + (kcal == null ? '' : servings + ' × ' + H.fmt(kcal) + ' ' + kkal) + '</span></p>' +
      '</div>' +
      (ingCount ? '<div class="ing-tools no-print">' +
        '<button type="button" class="btn btn--sm" data-copy>' + H.ui.icon('copy') + H.t('Salin daftar belanja') + '</button>' +
        '<button type="button" class="btn btn--sm btn--ghost" data-uncheck aria-disabled="true">' + H.ui.icon('reset') + H.t('Hapus centang') + '</button>' +
        '<p class="ing-tools__count small" data-check-count></p>' +
        '</div>' +
        '<div class="ing-groups" data-ing-main>' + ingredientList('m') + '</div>'
        : '<p class="muted">' + H.t('Daftar bahan untuk resep ini belum tersedia.') + '</p>') +
      '</section>';

    var langkah = '<section class="rsec" id="langkah" aria-labelledby="langkah-title">' +
      '<div class="rsec__head"><h2 class="display h4" id="langkah-title">' + H.t('Langkah') + '</h2>' +
      (steps.length ? '<button type="button" class="btn btn--sm no-print" data-cook-open>' + H.ui.icon('maximize') + H.t('Mode masak') + '</button>' : '') +
      '</div>' +
      (steps.length ? '<ol class="steps" role="list">' + stepsHTML() + '</ol>' : '<p class="muted">' + H.t('Langkah memasak untuk resep ini belum tersedia.') + '</p>') +
      '</section>';

    var tipsHTML = tips.length ? '<section class="rsec" id="tips" aria-labelledby="tips-title">' +
      '<div class="rsec__head"><h2 class="display h4" id="tips-title">' + H.t('Tips') + '</h2></div>' +
      '<ul class="tips" role="list">' + tips.map(function (t) { return '<li>' + H.esc(t) + '</li>'; }).join('') + '</ul>' +
      '</section>' : '';

    var foodName = food ? H.esc(lcFirst(food.name)) : '';
    if (food && H.i18n.idLangAttr(food.name, food.nameId)) foodName = '<span lang="id">' + foodName + '</span>';
    // .link-arrow is inline-flex: in English the whole label sits in one span, so a lang="id" name inside it
    // stays part of one wrapping sentence instead of becoming its own flex column with gaps for spaces
    var foodLinkLabel = H.t('Kalori {name} di daftar makanan', { name: foodName });
    if (EN) foodLinkLabel = '<span>' + foodLinkLabel + '</span>';
    var aside = '<aside class="detail__aside raside" id="gizi" aria-label="' + H.t('Info gizi per porsi') + '">' +
      labelShown +
      '<div class="raside__actions no-print">' +
      '<button type="button" class="btn btn--primary btn--block" data-journal>' + H.ui.icon('plus') + H.t('Tambah 1 porsi ke jurnal') + '</button>' +
      '<button type="button" class="btn btn--block" data-print>' + H.ui.icon('printer') + H.t('Cetak resep') + '</button>' +
      '</div>' +
      '<p class="note raside__note">' + H.ui.icon('info') + '<span>' + H.t('Angka gizi per porsi adalah perkiraan yang dihitung dari daftar bahan resep ini.') +
      (hasFree ? ' ' + H.t('Bahan tanpa takaran (secukupnya) tidak ikut dihitung.') : '') +
      ' ' + H.t('Hasilnya bisa bergeser, tergantung merek bahan dan besar porsimu.') + '</span></p>' +
      (food ? '<a class="link-arrow raside__food no-print" href="makanan.html?id=' + encodeURIComponent(food.id) + '">' + foodLinkLabel + ' ' + H.ui.icon('arrow-right') + '</a>' : '') +
      '</aside>';

    var others = [];
    var at = H.recipes.indexOf(r);
    for (var k = 1; k < H.recipes.length && others.length < 3; k++) {
      var o = H.recipes[(at + k) % H.recipes.length];
      if (o && o !== r) others.push(o);
    }
    var othersHTML = '';
    if (others.length) {
      var cards = '';
      others.forEach(function (o) { try { cards += H.ui.recipeCard(o); } catch (e) { /* skip malformed recipe */ } });
      if (cards) {
        othersHTML = '<section class="section section--alt rothers no-print" aria-labelledby="others-title"><div class="wrap">' +
          '<div class="section-head"><div class="section-head__text"><p class="eyebrow">' + H.t('Masak apa lagi?') + '</p>' +
          '<h2 class="display h3" id="others-title">' + H.t('Resep lainnya') + '</h2></div>' +
          '<a class="link-arrow" href="resep.html">' + H.t('Lihat semua resep') + ' ' + H.ui.icon('arrow-right') + '</a></div>' +
          '<div class="grid-cards">' + cards + '</div></div></section>';
      }
    }

    root.innerHTML = '<article class="recipe">' + head +
      '<div class="wrap rbody"><div class="detail"><div class="rmain">' + bahan + langkah + tipsHTML + '</div>' + aside + '</div></div>' +
      '</article>' + othersHTML +
      '<p class="visually-hidden" aria-live="polite" data-live></p>';
    liveEl = H.$('[data-live]', root);
  }

  /* ------------------------------------------------------------------ */
  /* Servings scaler                                                     */
  /* ------------------------------------------------------------------ */
  var announceScale = H.debounce(function () {
    var k = kcalPerServing();
    announce(H.t('Takaran untuk {n} porsi.', { n: servings }) + (k == null ? '' : ' ' + H.t('Total resep {kcal} kkal.', { kcal: H.fmt(k * servings) })));
  }, 450);

  function setServings(n, opts) {
    opts = opts || {};
    var v = clampServ(n);
    if (v == null) v = servings;
    servings = v;
    var f = factor(), k = kcalPerServing();
    H.$$('[data-qty]').forEach(function (el) {
      var it = itemsByKey[el.getAttribute('data-qty')];
      if (!it) return;
      var a = amount(it, f);
      el.textContent = a || H.t('secukupnya');
      if (EN) { var nm = H.$('.ing__name', el.parentNode), h = ingNameHTML(it, f); if (nm && nm.innerHTML !== h) nm.innerHTML = h; }
    });
    var input = H.$('#porsi');
    if (input && !opts.typing) input.value = servings;
    H.$$('[data-serv]').forEach(function (b) {
      var d = Number(b.getAttribute('data-serv'));
      b.setAttribute('aria-disabled', (d < 0 && servings <= MIN_SERV) || (d > 0 && servings >= MAX_SERV) ? 'true' : 'false');
    });
    var reset = H.$('[data-serv-reset]');
    if (reset) reset.hidden = servings === base;
    var set = function (sel, txt) { H.$$(sel).forEach(function (el) { el.textContent = txt; }); };
    set('[data-total]', k == null ? '–' : H.fmt(k * servings));
    set('[data-total-math]', k == null ? '' : servings + ' × ' + H.fmt(k) + ' ' + H.t('kkal'));
    set('[data-fact-porsi]', H.t('{n} porsi', { n: servings }));
    set('[data-for]', H.t('untuk {n} porsi', { n: servings }));
    set('[data-cook-for]', H.t('Bahan untuk {n} porsi', { n: servings }));
    H.setParams({ porsi: servings === base ? null : servings });
    if (!opts.silent) announceScale();
  }

  /* ------------------------------------------------------------------ */
  /* Checklist                                                           */
  /* ------------------------------------------------------------------ */
  function syncChecks() {
    H.$$('[data-key]').forEach(function (cb) {
      var on = !!checked[cb.getAttribute('data-key')];
      cb.checked = on;
      var li = cb.closest('.ing');
      if (li) li.classList.toggle('is-checked', on);
    });
    var n = Object.keys(checked).length, total = Object.keys(itemsByKey).length;
    var count = H.$('[data-check-count]');
    if (count) count.textContent = n ? H.t('{done} dari {n} bahan dicentang', { done: n, n: total }) : H.t('{n} bahan. Centang yang sudah siap.', { n: total });
    var btn = H.$('[data-uncheck]');
    if (btn) btn.setAttribute('aria-disabled', n ? 'false' : 'true');
  }

  function clearChecks() {
    var prev = Object.assign({}, checked);
    if (!Object.keys(prev).length) return;
    checked = {};
    saveChecked();
    syncChecks();
    H.ui.toast(H.t('Centang dihapus.'), {
      // merge, so ticks made after clearing are kept too
      actions: [{ label: H.t('Batalkan'), onClick: function () {
        Object.keys(prev).forEach(function (k) { if (itemsByKey[k]) checked[k] = true; });
        saveChecked();
        syncChecks();
      } }]
    });
  }

  function shoppingText() {
    var f = factor(), lines = [H.t('{title}: bahan untuk {n} porsi', { title: recipe.title, n: servings })];
    groups.forEach(function (g) {
      lines.push('');
      if (g.title) lines.push(g.title);
      g.items.forEach(function (x) {
        var it = x.item, a = amount(it, f), note = noteOf(it), name = ingName(it, f);
        // English: "shrimp paste (terasi)" + "briefly toasted" → "shrimp paste (terasi; briefly toasted)", not "(terasi) (…)"
        if (EN && a && note && /\)$/.test(name)) { name = name.slice(0, -1) + '; ' + note + ')'; note = ''; }
        lines.push('- ' + (a ? a + ' ' : '') + name + (a ? '' : ' ' + H.t('secukupnya')) + (note ? ' (' + note + ')' : ''));
      });
    });
    if (/^https?:/.test(location.protocol)) { lines.push(''); lines.push(H.t('Resep: {url}', { url: location.href })); }
    return lines.join('\n');
  }

  /** H.copy as a promise; it already falls back to a hidden textarea when the async clipboard is refused */
  function copyText(text) {
    try { return Promise.resolve(H.copy(text)); } catch (e) { return Promise.reject(e); }
  }

  function copyList(btn) {
    copyText(shoppingText()).then(function () {
      H.ui.toast(H.t('Daftar belanja disalin.'));
    }, function () {
      H.ui.toast(H.t('Daftar belanja gagal disalin. Pilih teks daftar bahan di halaman ini, lalu salin manual.'), { timeout: 8000 });
    }).then(function () { if (btn && document.activeElement === document.body) btn.focus(); });
  }

  /* ------------------------------------------------------------------ */
  /* Timers (Date.now() based; several can run at once)                  */
  /* ------------------------------------------------------------------ */
  function leftOf(t) { return t.state === 'running' ? Math.max(0, t.end - Date.now()) : t.left; }
  function views(i) { return H.$$('[data-timer="' + i + '"]'); }

  function paintTime(i) {
    var t = timers[i];
    if (!t) return;
    var l = leftOf(t), txt = fmtClock(l), pct = t.dur ? (1 - l / t.dur) * 100 : 100;
    views(i).forEach(function (el) {
      var time = H.$('.timer__time', el);
      if (time && time.textContent !== txt) time.textContent = txt;
      var bar = H.$('.timer__bar span', el);
      if (bar) bar.style.width = Math.min(100, Math.max(0, pct)).toFixed(2) + '%';
    });
    H.$$('[data-tray="' + i + '"] .tray__time').forEach(function (el) { if (el.textContent !== txt) el.textContent = txt; });
  }

  function paintTimer(i) {
    var t = timers[i], state = t ? t.state : 'idle';
    views(i).forEach(function (el) {
      el.setAttribute('data-state', state);
      var start = H.$('.timer__start', el), run = H.$('.timer__run', el);
      var tog = H.$('[data-t="toggle"]', el);
      if (state === 'done' && tog && document.activeElement === tog) {
        var re = H.$('[data-t="restart"]', el);
        if (re) re.focus();
      }
      if (start) start.hidden = state !== 'idle';
      if (run) run.hidden = state === 'idle';
      if (state === 'idle') return;
      H.$('.timer__status', el).textContent = STATUS[state];
      if (tog) {
        tog.hidden = state === 'done';
        tog.innerHTML = state === 'paused' ? H.ui.icon('play') + H.t('Lanjut') : H.ui.icon('pause') + H.t('Jeda');
      }
    });
    paintTime(i);
    renderTray();
    syncLeaveGuard();
  }

  function ensureTick() { if (!tickId) tickId = setInterval(tick, 250); }
  /** one-shot wake-up at the exact end time: background tabs throttle the 250 ms interval hard,
      but a fresh timeout is only aligned to ~1 s, so the finish alert stays on time */
  function arm(i) {
    var t = timers[i];
    if (!t) return;
    clearTimeout(t.wake);
    t.wake = t.state === 'running' ? setTimeout(tick, Math.max(0, t.end - Date.now()) + 40) : null;
  }
  function disarm(t) { if (t) { clearTimeout(t.wake); t.wake = null; } }

  /** warn before leaving only while a timer is running or paused (it is not saved); no listener otherwise,
      so the page stays eligible for the back/forward cache */
  var guardOn = false;
  function onBeforeUnload(e) { e.preventDefault(); e.returnValue = ''; }
  function syncLeaveGuard() {
    var need = Object.keys(timers).some(function (k) { return timers[k] && timers[k].state !== 'done'; });
    if (need === guardOn) return;
    guardOn = need;
    if (need) window.addEventListener('beforeunload', onBeforeUnload);
    else window.removeEventListener('beforeunload', onBeforeUnload);
  }
  function tick() {
    var any = false;
    Object.keys(timers).forEach(function (k) {
      var t = timers[k];
      if (!t || t.state !== 'running') return;
      if (t.end - Date.now() <= 0) { finishTimer(Number(k)); return; }
      any = true;
      paintTime(Number(k));
    });
    if (!any && tickId) { clearInterval(tickId); tickId = null; }
  }

  function primeAudio() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { audioCtx = null; }
  }
  function beep() {
    try {
      if (!audioCtx) return; // only when the user started a timer (user gesture)
      var now = audioCtx.currentTime;
      [0, 0.3, 0.6].forEach(function (d) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, now + d);
        g.gain.exponentialRampToValueAtTime(0.22, now + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.2);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(now + d); o.stop(now + d + 0.22);
      });
    } catch (e) { /* audio is a nice-to-have */ }
  }
  function stopFlash() {
    if (flashId) clearInterval(flashId);
    flashId = null;
    if (baseTitle) document.title = baseTitle;
  }
  function flashTitle(msg) {
    stopFlash();
    var n = 0;
    document.title = msg;
    flashId = setInterval(function () {
      n++;
      document.title = n % 2 ? baseTitle : msg;
      if (n >= 7) stopFlash();
    }, 1000);
  }

  function stepName(i) { return inSentence((steps[i] && steps[i].title) || H.t('langkah {n}', { n: i + 1 })); }

  function startTimer(i) {
    var mins = Number(steps[i] && steps[i].timerMinutes);
    if (!(mins > 0)) return;
    primeAudio();
    var dur = mins * 60000;
    disarm(timers[i]);
    timers[i] = { dur: dur, end: Date.now() + dur, left: dur, state: 'running', wake: null };
    arm(i);
    paintTimer(i);
    ensureTick();
    announce(H.t('Timer {name} dimulai, {time}.', { name: stepName(i), time: minutesWords(mins) }));
  }
  function toggleTimer(i) {
    var t = timers[i];
    if (!t || t.state === 'done') return;
    if (t.state === 'running') {
      t.left = Math.max(0, t.end - Date.now());
      t.state = 'paused';
      disarm(t);
      announce(H.t('Timer {name} dijeda.', { name: stepName(i) }));
    } else {
      primeAudio();
      t.end = Date.now() + t.left;
      t.state = 'running';
      arm(i);
      ensureTick();
      announce(H.t('Timer {name} dilanjutkan.', { name: stepName(i) }));
    }
    paintTimer(i);
  }
  function restartTimer(i) {
    var t = timers[i];
    if (!t) { startTimer(i); return; }
    primeAudio();
    t.end = Date.now() + t.dur;
    t.left = t.dur;
    t.state = 'running';
    arm(i);
    paintTimer(i);
    ensureTick();
    announce(H.t('Timer {name} diulang dari awal.', { name: stepName(i) }));
  }
  function stopTimer(i) {
    disarm(timers[i]);
    delete timers[i];
    paintTimer(i);
    announce(H.t('Timer {name} dihentikan.', { name: stepName(i) }));
  }
  function finishTimer(i) {
    var t = timers[i];
    if (!t || t.state === 'done') return;
    disarm(t);
    t.state = 'done';
    t.left = 0;
    paintTimer(i);
    var msg = H.t('Timer {name} selesai', { name: stepName(i) });
    H.ui.toast(msg + '.', { actions: [{ label: H.t('Ulangi'), onClick: function () { restartTimer(i); } }] });
    clearCookToast();
    beep();
    flashTitle(msg);
  }
  /**
   * core scrolls the focused control clear of a new toast only outside dialogs (WCAG 2.4.11). In cook mode at
   * ≤960px the toast sits over the bottom of the step and stays until it is closed: size the step's extra room
   * (masak.css, --cook-toast) to the toast, then bring the focused control (often the timer's "Ulangi") above it
   */
  function clearCookToast() {
    var d = cook.el;
    if (!cook.open || !d) return;
    var host = H.$('.toasts', d), main = H.$('[data-cook-main]', d);
    if (!host || !main) return;
    var room = main.getBoundingClientRect().bottom - host.getBoundingClientRect().top;
    d.style.setProperty('--cook-toast', (Math.max(0, Math.ceil(room)) + 16) + 'px');
    var a = document.activeElement;
    if (a && main.contains(a)) a.scrollIntoView({ block: 'nearest' });
  }

  /** click on any timer control (page or cook mode) */
  function onTimerClick(btn) {
    var box = btn.closest('[data-timer]');
    if (!box) return;
    var i = Number(box.getAttribute('data-timer'));
    var act = btn.getAttribute('data-t');
    if (act === 'start') {
      startTimer(i);
      var tog = H.$('[data-t="toggle"]', box);
      if (tog) tog.focus();
    } else if (act === 'toggle') toggleTimer(i);
    else if (act === 'restart') restartTimer(i);
    else if (act === 'stop') {
      stopTimer(i);
      var st = H.$('.timer__start', box);
      if (st) st.focus();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Cook mode                                                           */
  /* ------------------------------------------------------------------ */
  var cook = { el: null, idx: 0, opener: null, lock: null, open: false, showIng: false };

  function toastHost() {
    var h = H.$('.toasts');
    if (!h) {
      h = document.createElement('div');
      h.className = 'toasts';
      h.setAttribute('role', 'status');
      h.setAttribute('aria-live', 'polite');
      document.body.appendChild(h);
    }
    return h;
  }

  function buildCook() {
    var d = document.createElement('dialog');
    d.className = 'cook';
    d.setAttribute('aria-label', H.t('Mode masak: {title}', { title: recipe.title }));
    d.innerHTML =
      '<div class="cook__top">' +
      '<div class="cook__head"><p class="eyebrow">' + H.t('Mode masak') + '</p><p class="cook__recipe"' + H.i18n.idLangAttr(recipe.title, recipe.titleId) + '>' + H.esc(recipe.title) + '</p></div>' +
      '<div class="cook__tools">' +
      (groups.length ? '<button type="button" class="btn btn--sm cook__ing-btn" data-cook-ing aria-expanded="false" aria-controls="cook-ing">' + H.ui.icon('book') + H.t('Bahan') + '</button>' : '') +
      // English phones show only the ✕ here (masak.css): the aria-label keeps its name
      '<button type="button" class="btn btn--sm btn--ghost" data-cook-close' + (EN ? ' aria-label="' + H.t('Tutup') + '"' : '') + '>' + H.ui.icon('x') + H.t('Tutup') + '</button>' +
      '</div></div>' +
      '<div class="cook__meter" aria-hidden="true"><span data-cook-meter></span></div>' +
      '<div class="cook__tray" data-cook-tray hidden></div>' +
      '<div class="cook__main" data-cook-main>' +
      '<div class="cook__step" data-cook-step></div>' +
      (groups.length ? '<section class="cook__ing" id="cook-ing" hidden aria-labelledby="cook-ing-title">' +
        '<h2 class="eyebrow cook__ing-title" id="cook-ing-title" data-cook-for>' + H.t('Bahan untuk {n} porsi', { n: servings }) + '</h2>' +
        '<div class="ing-groups ing-groups--cook" data-ing-cook></div></section>' : '') +
      '</div>' +
      '<div class="cook__nav">' +
      '<button type="button" class="btn cook__prev" data-cook-prev>' + H.ui.icon('arrow-left') + '<span>' + H.t('Sebelumnya') + '</span></button>' +
      '<p class="cook__hint small" aria-hidden="true">' + H.t('Tekan {prev} atau {next} untuk pindah langkah', { prev: '<span class="kbd">←</span>', next: '<span class="kbd">→</span>' }) + '</p>' +
      '<button type="button" class="btn btn--primary cook__next" data-cook-next><span data-next-label>' + H.t('Berikutnya') + '</span>' + H.ui.icon('arrow-right') + '</button>' +
      '</div>' +
      '<p class="visually-hidden" aria-live="polite" data-cook-live></p>';
    document.body.appendChild(d);

    d.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      if (t.hasAttribute('data-t')) { onTimerClick(t); return; }
      if (t.hasAttribute('data-cook-close')) closeCook();
      else if (t.hasAttribute('data-cook-prev')) go(-1);
      else if (t.hasAttribute('data-cook-next')) {
        // finished: the next 'Mode masak' starts from step 1 (Tutup/Escape still resume mid-way)
        if (cook.idx >= steps.length - 1) { cook.idx = 0; closeCook(); }
        else go(1);
      } else if (t.hasAttribute('data-cook-ing')) toggleCookIng();
      else if (t.hasAttribute('data-cook-go')) {
        var to = Number(t.getAttribute('data-cook-go'));
        if (isFinite(to)) {
          cook.idx = to;
          renderCookStep(true);
          // the chip is gone (its step is now on screen): land on that step's timer control
          var ctl = H.$$('[data-cook-step] .timer button', d).filter(function (b) { return !b.hidden && !b.closest('[hidden]'); })[0];
          (ctl || H.$('[data-cook-next]', d)).focus();
        }
      }
    });
    d.addEventListener('change', onCheckChange);
    // on the document, not the dialog: after a click on empty space focus sits on <body>
    document.addEventListener('keydown', function (e) {
      if (!cook.open || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var tg = e.target;
      if (tg && (tg.isContentEditable || /^(TEXTAREA|SELECT)$/.test(tg.tagName) || (tg.tagName === 'INPUT' && tg.type !== 'checkbox'))) return;
      if (tg && tg.closest && tg.closest('dialog[open]') && !d.contains(tg)) return; // another dialog on top
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === 'Escape' && typeof d.showModal !== 'function') { e.preventDefault(); closeCook(); }
    });
    d.addEventListener('cancel', function (e) { e.preventDefault(); closeCook(); });
    // a stale close event (closed, then reopened before it fired) must not tear down the open dialog
    d.addEventListener('close', function () { if (cook.open && !d.open) afterClose(); });

    // swipe between steps on touch screens
    var sx = null, sy = null;
    var main = H.$('[data-cook-main]', d);
    main.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1 || e.target.closest('.cook__ing')) { sx = null; return; }
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    main.addEventListener('touchend', function (e) {
      if (sx == null) return;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 50) go(dx < 0 ? 1 : -1);
    }, { passive: true });

    cook.el = d;
  }

  function renderCookStep(announceIt) {
    var d = cook.el, n = steps.length, i = Math.min(Math.max(0, cook.idx), n - 1);
    cook.idx = i;
    var st = steps[i] || {};
    var host = H.$('[data-cook-step]', d);
    var hadFocus = host.contains(document.activeElement);
    host.innerHTML =
      '<div class="cook__stepin' + (announceIt && !H.prefersReducedMotion() ? ' is-entering' : '') + '">' +
      '<span class="cook__n num" aria-hidden="true">' + (i + 1) + '</span>' +
      '<div class="cook__copy">' +
      '<p class="eyebrow cook__progress">' + H.t('Langkah {i} dari {n}', { i: i + 1, n: n }) + '</p>' +
      '<h2 class="display cook__title">' + H.esc(st.title || '') + '</h2>' +
      (st.text ? '<p class="cook__text">' + H.esc(st.text) + '</p>' : '') +
      (Number(st.timerMinutes) > 0 ? timerHTML(i, true) : '') +
      '</div></div>';
    if (Number(st.timerMinutes) > 0) paintTimer(i); else renderTray();
    var meter = H.$('[data-cook-meter]', d);
    if (meter) meter.style.width = ((i + 1) / n * 100).toFixed(2) + '%';
    var prev = H.$('[data-cook-prev]', d);
    prev.setAttribute('aria-disabled', i === 0 ? 'true' : 'false');
    var last = i === n - 1;
    H.$('[data-next-label]', d).textContent = last ? H.t('Selesai') : H.t('Berikutnya');
    H.$('[data-cook-next]', d).setAttribute('aria-label', last ? H.t('Selesai, tutup mode masak') : H.t('Berikutnya'));
    if (announceIt) announce(H.t('Langkah {i} dari {n}', { i: i + 1, n: n }) + ': ' + (st.title || ''));
    var main = H.$('[data-cook-main]', d);
    if (main && announceIt) main.scrollTop = 0;
    // the focused control was replaced with the step: keep keyboard users inside cook mode
    if (hadFocus && !host.contains(document.activeElement)) H.$('[data-cook-next]', d).focus();
  }

  function renderTray() {
    if (!cook.el) return;
    var tray = H.$('[data-cook-tray]', cook.el);
    var ae = document.activeElement;
    var focusKey = ae && tray.contains(ae) ? ae.getAttribute('data-tray') : null;
    var keys = Object.keys(timers).map(Number).filter(function (k) { return timers[k] && k !== cook.idx; }).sort(function (a, b) { return a - b; });
    tray.hidden = !keys.length;
    tray.innerHTML = keys.length ? '<span class="eyebrow cook__tray-label">' + H.t('Timer lain') + '</span>' + keys.map(function (k) {
      var t = timers[k];
      return '<button type="button" class="tray" data-cook-go="' + k + '" data-tray="' + k + '" data-state="' + t.state + '">' +
        H.ui.icon('timer') + '<span class="tray__name">' + (k + 1) + '. ' + H.esc(steps[k].title || '') + '</span>' +
        '<span class="tray__time num">' + fmtClock(leftOf(t)) + '</span>' +
        '<span class="tray__state">' + STATUS[t.state] + '</span>' +
        '<span class="visually-hidden">, ' + H.t('buka langkah {n}', { n: k + 1 }) + '</span></button>';
    }).join('') : '';
    if (focusKey != null) {
      var again = H.$('[data-tray="' + focusKey + '"]', tray);
      (again || H.$('[data-cook-next]', cook.el)).focus();
    }
  }

  function go(delta) {
    if (!cook.open) return;
    var to = cook.idx + delta;
    if (to < 0 || to > steps.length - 1) return;
    cook.idx = to;
    renderCookStep(true);
  }

  function toggleCookIng(force) {
    var d = cook.el, panel = H.$('#cook-ing', d), btn = H.$('[data-cook-ing]', d);
    if (!panel || !btn) return;
    cook.showIng = typeof force === 'boolean' ? force : !cook.showIng;
    panel.hidden = !cook.showIng;
    btn.setAttribute('aria-expanded', cook.showIng ? 'true' : 'false');
    d.classList.toggle('has-ing', cook.showIng);
  }

  // one request at a time; a request that resolves after cook mode closed (or reopened) is released at once
  var lockPending = false, lockGen = 0;
  function requestLock() {
    try {
      if (!cook.open || cook.lock || lockPending || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
      var gen = ++lockGen;
      lockPending = true;
      navigator.wakeLock.request('screen').then(function (l) {
        if (gen !== lockGen || !cook.open || cook.lock) { l.release(); return; }
        lockPending = false;
        cook.lock = l;
        l.addEventListener('release', function () { if (cook.lock === l) cook.lock = null; });
      }, function () { if (gen === lockGen) lockPending = false; /* not allowed (battery saver, iframe policy) */ });
    } catch (e) { lockPending = false; /* unsupported */ }
  }
  function releaseLock() {
    lockGen++;
    lockPending = false;
    var l = cook.lock;
    cook.lock = null;
    if (l) { try { l.release(); } catch (e) { /* ignore */ } }
  }

  function openCook(opener) {
    if (!steps.length) return;
    if (!cook.el) buildCook();
    var d = cook.el;
    cook.opener = opener || null;
    var ingHost = H.$('[data-ing-cook]', d);
    if (ingHost) ingHost.innerHTML = ingredientList('c');
    syncChecks();
    cook.open = true;
    d.appendChild(toastHost());
    document.documentElement.classList.add('is-cooking');
    if (typeof d.showModal === 'function') {
      try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
    } else {
      d.setAttribute('open', '');
      d.classList.add('cook--fallback');
    }
    renderCookStep(false);
    announce(H.t('Mode masak dibuka.') + ' ' + H.t('Langkah {i} dari {n}', { i: cook.idx + 1, n: steps.length }) + ': ' + (steps[cook.idx].title || ''));
    var next = H.$('[data-cook-next]', d);
    if (next) next.focus();
    requestLock();
  }

  function closeCook() {
    if (!cook.open) return;
    var d = cook.el;
    if (typeof d.close === 'function' && d.open) d.close();
    else { d.removeAttribute('open'); afterClose(); }
    if (cook.open) afterClose();
  }
  function afterClose() {
    cook.open = false;
    releaseLock();
    document.documentElement.classList.remove('is-cooking');
    document.body.appendChild(toastHost());
    var back = cook.opener && document.contains(cook.opener) ? cook.opener : H.$('[data-cook-open]');
    if (back) back.focus();
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */
  function onCheckChange(e) {
    var cb = e.target;
    if (!cb || !cb.hasAttribute || !cb.hasAttribute('data-key')) return;
    var k = cb.getAttribute('data-key');
    if (cb.checked) checked[k] = true; else delete checked[k];
    saveChecked();
    syncChecks();
  }

  function bind() {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || !root.contains(b)) return;
      if (b.getAttribute('aria-disabled') === 'true') return;
      if (b.hasAttribute('data-t')) onTimerClick(b);
      else if (b.hasAttribute('data-serv')) setServings(servings + Number(b.getAttribute('data-serv')));
      else if (b.hasAttribute('data-serv-reset')) {
        setServings(base);
        var input = H.$('#porsi');
        if (input) input.focus();
      }
      else if (b.hasAttribute('data-cook-open')) openCook(b);
      else if (b.hasAttribute('data-copy')) copyList(b);
      else if (b.hasAttribute('data-uncheck')) clearChecks();
      else if (b.hasAttribute('data-journal')) H.ui.addToJournal({ recipe: recipe });
      else if (b.hasAttribute('data-print')) { try { window.print(); } catch (err) { /* print blocked */ } }
    });
    root.addEventListener('change', function (e) {
      if (e.target.id === 'porsi') setServings(e.target.value === '' ? servings : e.target.value);
      else onCheckChange(e);
    });
    var input = H.$('#porsi');
    if (input) {
      input.addEventListener('input', function () {
        var v = Number(input.value);
        if (input.value !== '' && Math.round(v) === v && v >= MIN_SERV && v <= MAX_SERV) setServings(v, { typing: true });
      });
      input.addEventListener('focus', function () { input.select(); });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') {
        tick();
        if (cook.open) requestLock();
      }
    });
    window.addEventListener('focus', function () { if (flashId && !document.hidden) setTimeout(stopFlash, 1500); });
    // ticks made in another tab (e.g. phone + laptop window) follow here
    window.addEventListener('storage', function (e) {
      if (e.key !== 'hical.v2.checked.' + recipe.id) return;
      checked = loadChecked();
      syncChecks();
    });
    // the label's %AKG follows the target: core turns a profile write in another tab into 'hical:profile';
    // a page restored with Back may have missed it, so check again on pageshow
    document.addEventListener('hical:profile', refreshLabel);
    window.addEventListener('pageshow', function (e) { if (e.persisted) refreshLabel(); });
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */
  function notFound(id) {
    H.setTitle(H.t('Resep tidak ditemukan'));
    H.ui.notFound(root, {
      title: H.t('Resep tidak ditemukan'),
      text: id
        ? H.t('Tidak ada resep dengan alamat ini. Mungkin tautannya terpotong atau salah ketik. Pilih resep dari daftar, ya.')
        : H.t('Alamat ini belum menyebut resep mana yang mau kamu buka. Pilih resep dari daftar, ya.'),
      href: 'resep.html',
      linkText: H.t('Lihat semua resep')
    });
  }

  function init() {
    root = H.$('[data-recipe]');
    if (!root) return;
    var id = H.param('id');
    var r = id ? H.recipeById(id) : null;
    if (!r) { notFound(id); return; }
    recipe = r;
    prepare(r);
    H.setTitle(r.title);
    baseTitle = document.title;
    var meta = H.$('meta[name="description"]');
    if (meta && r.blurb) meta.setAttribute('content', r.blurb);
    var rawPorsi = String(H.param('porsi') || '').trim();
    var fromUrl = rawPorsi ? clampServ(rawPorsi) : null; // "", "abc" → recipe default
    servings = fromUrl == null ? base : fromUrl;
    checked = loadChecked();
    render();
    bind();
    setServings(servings, { silent: true });
    syncChecks();
  }

  H.ready(init);
})();
