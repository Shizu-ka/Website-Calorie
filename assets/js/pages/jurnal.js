/* Hi!Cal v2 — jurnal (daily food journal)
   Text goes through H.t with the exact Indonesian as its key (English: assets/js/i18n/en-jurnal.js);
   dates and numbers follow H.locale. */
(function () {
  'use strict';
  var H = window.HiCal;
  if (!H) return;

  var STAPLES = ['nasi-putih', 'telur-rebus', 'tempe-goreng'];
  var MACROS = [
    { k: 'carbs', label: 'Karbohidrat' },
    { k: 'protein', label: 'Protein' },
    { k: 'fat', label: 'Lemak' },
    { k: 'fiber', label: 'Serat' }
  ];
  var OPTIONAL = [['fiber', 'serat'], ['sugar', 'gula'], ['sodium', 'natrium']];
  var KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
  var MAX_FILE = 5 * 1024 * 1024;
  var MAX_GRAMS = H.LIMITS.grams, MAX_SERV = H.LIMITS.servings; // the same limits on every page
  var MEAL_IDS = H.MEALS.map(function (m) { return m.id; });
  var LAST_MEAL = MEAL_IDS[MEAL_IDS.length - 1];

  function dtf(o) {
    try { return new Intl.DateTimeFormat(H.locale, o); } catch (e) { return new Intl.DateTimeFormat(undefined, o); }
  }
  var DF = {
    long: dtf({ weekday: 'long', day: 'numeric', month: 'long' }),
    longY: dtf({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    wd: dtf({ weekday: 'long' }),
    wdShort: dtf({ weekday: 'short' }),
    month: dtf({ month: 'long' }),
    navY: dtf({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  };

  var state = { day: null, meal: null, mealPinned: false, editing: null, focusAfter: null, live: '', shownToday: null };
  var els = {};
  var pendingConfirm = null, confirmOpenedAt = 0;

  /* ------------------------------------------------------------------ */
  /* Dates                                                               */
  /* ------------------------------------------------------------------ */
  function today() { return H.journal.key(); }
  function parse(k) { return H.journal.parseKey(k); }
  function shift(k, n) { return H.journal.shiftKey(k, n); }
  function isToday(k) { return k === today(); }
  function validKey(k) {
    if (typeof k !== 'string' || !KEY_RE.test(k)) return false;
    var d = parse(k);
    return !isNaN(d.getTime()) && H.journal.key(d) === k;
  }
  function daysAgo(k) {
    var a = parse(today()), b = parse(k);
    return Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
  }
  function thisYear(d) { return d.getFullYear() === new Date().getFullYear(); }
  /** "Rabu, 9 Desember" (+ year when not this year) */
  function dateText(k) { var d = parse(k); return (thisYear(d) ? DF.long : DF.longY).format(d); }
  /** the day nav's date: English shortens a date from another year ("Wed, Sep 24, 2025") so it fits a 360px screen */
  function navDate(k) { var d = parse(k); return H.lang === 'en' && !thisYear(d) ? DF.navY.format(d) : dateText(k); }
  /** "Rabu 9 Desember" — for spoken labels (English: "Wednesday, December 9") */
  function plainDate(k) {
    var d = parse(k);
    if (H.lang === 'en') return dateText(k);
    return DF.wd.format(d) + ' ' + d.getDate() + ' ' + DF.month.format(d) + (thisYear(d) ? '' : ' ' + d.getFullYear());
  }
  function relText(k) {
    var n = daysAgo(k);
    return n === 0 ? H.t('Hari ini') : n === 1 ? H.t('Kemarin') : H.t('{n} hari lalu', { n: H.fmt(n) });
  }
  /** a day/entry count: raw in Indonesian, as before ("1050"); en-US grouping in English ("1,050").
      H.fmt(1) is "1", so English singular forms still apply */
  function countText(n) { return H.lang === 'en' ? H.fmt(n) : n; }
  /** "3 hari", "12 catatan" (English: "3 days", "12 entries") */
  function daysText(n) { return H.t('{n} hari', { n: countText(n) }); }
  function entriesText(n) { return H.t('{n} catatan', { n: countText(n) }); }
  /** "serat dan gula" (English: "fiber and sugar", "fiber, sugar, and sodium") */
  function joinAnd(list) {
    if (H.lang === 'en' && list.length > 1) {
      try { return new Intl.ListFormat(H.locale, { type: 'conjunction' }).format(list); } catch (e) { /* old browsers */ }
      return list.slice(0, -1).join(', ') + (list.length > 2 ? ',' : '') + ' and ' + list[list.length - 1];
    }
    return list.join(' dan ');
  }

  /* ------------------------------------------------------------------ */
  /* Data (defensive: storage may hold anything)                         */
  /* ------------------------------------------------------------------ */
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function allDays() {
    var a;
    try { a = H.journal.all(); } catch (e) { a = null; }
    return isObj(a) ? a : {};
  }
  function entriesOf(k, all) {
    var l = (all || allDays())[k];
    return Array.isArray(l) ? l.filter(isObj) : [];
  }
  function infoOf(e) {
    try {
      var i = H.journal.info(e);
      return i && i.nutrients && i.name ? i : null;
    } catch (err) { return null; }
  }
  function totalsOf(list) {
    return H.sumNutrients(list.map(function (e) { var i = infoOf(e); return i && i.nutrients; }));
  }
  function mealOf(e) { return MEAL_IDS.indexOf(e.meal) > -1 ? e.meal : LAST_MEAL; }
  function findEntry(id) {
    var l = entriesOf(state.day);
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }
  function safeProfile() {
    var p;
    try { p = H.profile.get(); } catch (e) { p = null; }
    return isObj(p) ? p : null;
  }
  /** daily target: core already checks the stored profile; only keep a 2.150 kkal floor in case core fails */
  function target() {
    var t = null;
    try { t = H.profile.target(); } catch (e) { t = null; }
    var out = Object.assign({}, H.REF.akg, t);
    out.personal = !!(t && t.personal);
    if (!(Number(out.kcal) > 0)) out.kcal = 2150;
    return out;
  }
  function stats(all) {
    var days = 0, entries = 0;
    Object.keys(all).forEach(function (k) {
      if (!Array.isArray(all[k])) return;
      var n = all[k].filter(isObj).length;
      if (n) { days++; entries += n; }
    });
    return { days: days, entries: entries };
  }
  /** amounts must be positive numbers: a bad one falls back to the default portion (as core does for recipes) */
  function fixAmount(e) {
    if (e.recipeId) {
      var s = Number(e.servings), ns = s > 0 && isFinite(s) ? Math.min(MAX_SERV, s) : 1;
      if (ns !== e.servings) { e.servings = ns; return true; }
    } else if (e.foodId) {
      var g = Number(e.grams), f = H.foodById(e.foodId);
      var ng = g > 0 && isFinite(g) ? Math.min(MAX_GRAMS, Math.max(1, Math.round(g))) : (f ? f.portion.grams : null);
      if (ng != null && ng !== e.grams) { e.grams = ng; return true; }
    }
    return false;
  }
  /**
   * Self-heal stored data: drop days that aren't lists and entries that aren't objects
   * (nothing can show them), give id-less entries an id so they can be edited or deleted,
   * and turn unreadable amounts into a usable one so totals never go negative or NaN.
   * A journal stored as an array is reset: core would add to it and JSON would silently drop the entry.
   */
  function repairJournal() {
    var raw;
    try { raw = H.store.get('journal', null); } catch (e) { return; }
    if (raw == null || typeof raw !== 'object') return;
    if (Array.isArray(raw)) { H.store.set('journal', {}); return; }
    var changed = false;
    Object.keys(raw).forEach(function (k) {
      if (!Array.isArray(raw[k])) { delete raw[k]; changed = true; return; }
      var seen = {};
      var list = raw[k].filter(function (e) { return isObj(e); });
      if (list.length !== raw[k].length) changed = true;
      list.forEach(function (e) {
        if (typeof e.id !== 'string' || !e.id || seen[e.id]) { e.id = H.uid(); changed = true; }
        seen[e.id] = true;
        if (fixAmount(e)) changed = true;
      });
      if (list.length) raw[k] = list; else { delete raw[k]; changed = true; }
    });
    if (changed) H.store.set('journal', raw);
  }
  function defaultMeal(k, list) {
    if (isToday(k)) return H.journal.defaultMeal();
    for (var i = 0; i < MEAL_IDS.length; i++) {
      var id = MEAL_IDS[i];
      if (!list.some(function (e) { return mealOf(e) === id; })) return id;
    }
    return MEAL_IDS[0];
  }
  function kcalText(n) { return H.fmt(n) + ' ' + H.t('kkal'); }
  /** the Indonesian name of an entry's food or recipe (English pages may show it untranslated) */
  function origName(e, i) {
    if (!i) return null;
    if (i.kind === 'recipe') { var r = H.recipeById(e.recipeId); return r ? r.titleId : null; }
    return i.food ? i.food.nameId : null;
  }
  /** ' lang="id"' on a dish name the English data leaves in Indonesian; '' otherwise and in Indonesian */
  function nameAttr(e, i) { return H.i18n.idLangAttr(i.name, origName(e, i)); }
  /** escaped name, wrapped in <span lang="id"> when it is an untranslated dish name */
  function langSpan(name, attr) { return attr ? '<span' + attr + '>' + H.esc(name) + '</span>' : H.esc(name); }
  function nameHTML(e, i) { return langSpan(i.name, nameAttr(e, i)); }
  function foodNameHTML(f) { return langSpan(f.name, H.i18n.idLangAttr(f.name, f.nameId)); }
  /** escaped amount text with number and unit kept together ("(70 g)" never breaks before "g)"): core's H.escNb */
  function amountHTML(s) { return H.escNb(s); }
  function icon(name) { return H.ui.icon(name); }

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */
  function render() {
    var t = today();
    if (!validKey(state.day) || state.day > t) state.day = t;
    var all = allDays(), list = entriesOf(state.day, all), tg = target(), totals = totalsOf(list);
    var act = document.activeElement;
    var prevFk = act && act.getAttribute ? act.getAttribute('data-fk') : null;
    if (state.editing && !findEntry(state.editing.id)) state.editing = null;
    if (!state.mealPinned) state.meal = defaultMeal(state.day, list);
    state.shownToday = t;

    renderHead();
    renderAddLabel();
    renderSummary(totals, tg);
    renderDay(list);
    renderActions(list);
    renderLabel(list, totals, tg);
    renderWeek(all, tg);
    renderStats(all);
    announce(totals, tg);

    var want = state.focusAfter;
    state.focusAfter = null;
    // the planned target may not exist (e.g. a save the browser refused): then keep focus where it was
    if (!(want && focusFk(want)) && prevFk && act && !document.contains(act)) focusFk(prevFk);
  }

  /** focus by data-fk; `fk` may be a list of candidates, first one that exists wins */
  function focusFk(fk) {
    if (!fk) return false;
    if (Array.isArray(fk)) { for (var i = 0; i < fk.length; i++) if (focusFk(fk[i])) return true; return false; }
    var el = null;
    if (fk === 'search') el = els.q;
    else if (fk === 'title') el = els.title;
    else el = H.$$('[data-fk]').filter(function (x) { return x.getAttribute('data-fk') === fk; })[0];
    if (!el || el.disabled || el.hidden) return false;
    el.focus();
    return document.activeElement === el;
  }

  function announce(totals, tg) {
    var left = tg.kcal - totals.kcal;
    var msg = H.t(left >= 0 ? '{day}: {total} dari {target}, sisa {left}.' : '{day}: {total} dari {target}, lebih {left}.', {
      day: isToday(state.day) ? H.t('Hari ini') : dateText(state.day),
      total: kcalText(totals.kcal), target: kcalText(tg.kcal), left: kcalText(Math.abs(left))
    });
    if (msg !== state.live) { state.live = msg; els.live.textContent = msg; }
  }

  function renderHead() {
    var k = state.day, td = isToday(k);
    els.title.textContent = td ? H.t('Isi piringmu hari ini') : dateText(k);
    els.rel.textContent = relText(k);
    els.date.textContent = navDate(k);
    els.prev.setAttribute('aria-label', H.t('Hari sebelumnya, {date}', { date: plainDate(shift(k, -1)) }));
    els.next.disabled = td;
    els.next.setAttribute('aria-label', td ? H.t('Hari berikutnya') : H.t('Hari berikutnya, {date}', { date: plainDate(shift(k, 1)) }));
    els.goToday.hidden = td;
    H.setTitle(td ? H.t('Jurnal hari ini') : H.t('Jurnal {date}', { date: dateText(k) }));
  }

  function renderAddLabel() {
    var td = isToday(state.day);
    els.addLabel.innerHTML = H.t('Tambah makanan ke <strong>{meal}</strong>', { meal: H.esc(H.mealLabel(state.meal).toLowerCase()) }) +
      (td ? '' : ' <span class="jr-add__day">' + H.t('untuk {date}', { date: H.esc(dateText(state.day)) }) + '</span>');
  }

  function renderSummary(totals, tg) {
    var kcal = totals.kcal || 0, left = tg.kcal - kcal, over = left < 0;
    var pct = tg.kcal ? (kcal / tg.kcal) * 100 : 0;
    var td = isToday(state.day);
    var personal = tg.personal;
    var macros = MACROS.map(function (m) {
      var v = totals[m.k] || 0, ref = tg[m.k] || 0, p = ref ? Math.min(100, (v / ref) * 100) : 0;
      return '<li class="macro">' +
        '<div class="macro__row"><span class="macro__name"><i class="dot--' + m.k + '" aria-hidden="true"></i>' + H.t(m.label) + '</span>' +
        '<span class="macro__val"><b>' + H.fmtG(v) + '</b> / ' + H.fmt(ref) + ' g</span></div>' +
        '<div class="meter meter--sm meter--' + m.k + '" aria-hidden="true" style="--value:' + p.toFixed(1) + '%"><span class="meter__fill"></span></div></li>';
    }).join('');
    var src = personal
      ? '<p>' + H.t('{kcal} adalah target pribadimu dari Kalkulator.', { kcal: kcalText(tg.kcal) }) + '</p><a class="link-arrow" href="kalkulator.html" data-fk="src-link">' + H.t('Ubah target') + ' ' + icon('arrow-right') + '</a>'
      : '<p>' + H.t('{kcal} adalah acuan label gizi untuk umum. Kebutuhanmu bisa lebih tinggi atau lebih rendah.', { kcal: kcalText(tg.kcal) }) + '</p><a class="link-arrow" href="kalkulator.html" data-fk="src-link">' + H.t('Hitung kebutuhanmu') + ' ' + icon('arrow-right') + '</a>';

    els.summary.innerHTML =
      '<h2 class="eyebrow" id="sum-title">' + (td ? H.t('Energi hari ini') : H.t('Energi {date}', { date: H.esc(dateText(state.day)) })) + '</h2>' +
      '<div class="sum__energy">' +
      '<p class="sum__big"><span class="num">' + H.fmt(kcal) + '</span><span class="sum__unit">' + H.t('kkal') + '</span></p>' +
      '<p class="sum__of">' + H.t(personal ? 'dari target <b class="tnum">{kcal}</b>' : 'dari acuan <b class="tnum">{kcal}</b>', { kcal: kcalText(tg.kcal) }) + '</p></div>' +
      '<div class="meter' + (over ? ' is-over' : '') + '" aria-hidden="true" style="--value:' + Math.min(100, pct).toFixed(1) + '%"><span class="meter__fill"></span></div>' +
      '<p class="sum__left' + (over ? ' is-over' : '') + '"><span>' + H.t(over ? 'Lebih <b class="tnum">{kcal}</b>' : 'Sisa <b class="tnum">{kcal}</b>', { kcal: kcalText(Math.abs(left)) }) + '</span>' +
      '<span class="tnum">' + H.t(personal ? '{pct}% dari target' : '{pct}% dari acuan', { pct: H.fmt(pct) }) + '</span></p>' +
      '<h3 class="visually-hidden">' + H.t('Zat gizi makro') + '</h3>' +
      '<ul class="sum__macros" role="list">' + macros + '</ul>' +
      '<div class="sum__src">' + src + '</div>';
  }

  /* ----- meals / empty state ----- */
  function renderDay(list) {
    if (!list.length) { els.day.innerHTML = emptyHTML(); return; }
    els.day.innerHTML = '<div class="meals">' + H.MEALS.map(function (m) {
      var items = list.filter(function (e) { return mealOf(e) === m.id; });
      var sub = totalsOf(items).kcal;
      return '<section class="meal' + (items.length ? '' : ' meal--empty') + '" aria-labelledby="meal-' + m.id + '">' +
        '<div class="meal__head">' +
        '<h2 class="meal__title" id="meal-' + m.id + '">' + H.esc(m.label) + '</h2>' +
        (items.length ? '<p class="meal__kcal"><span class="num">' + H.fmt(sub) + '</span> ' + H.t('kkal') + '</p>' : '') +
        '<button class="btn btn--sm meal__add" type="button" data-add="' + m.id + '" data-fk="add-' + m.id + '">' + icon('plus') +
        '<span class="meal__add-text">' + H.t('Tambah') + '</span><span class="visually-hidden"> ' + H.t('ke {meal}', { meal: H.esc(m.label.toLowerCase()) }) + '</span></button></div>' +
        (items.length ? '<ul class="entries" role="list">' + items.map(entryHTML).join('') + '</ul>' : '<p class="meal__none">' + H.t('Belum ada catatan.') + '</p>') +
        '</section>';
    }).join('') + '</div>';
  }

  function entryHTML(e) {
    var i = infoOf(e), id = H.esc(e.id);
    if (!i) {
      return '<li class="entry entry--missing" data-id="' + id + '">' +
        '<div class="entry__main"><span class="entry__name">' + H.t('Item tidak ditemukan') + '</span>' +
        '<span class="entry__amt">' + H.t('Datanya sudah tidak ada di Hi!Cal. Hapus catatan ini.') + '</span></div>' +
        '<p class="entry__kcal"><span aria-hidden="true">–</span><span class="visually-hidden">' + H.t('Energi tidak diketahui') + '</span></p>' +
        '<div class="entry__actions">' + delBtn(e, H.esc(H.t('Item tidak ditemukan'))) + '</div></li>';
    }
    if (state.editing && state.editing.id === e.id) return editHTML(e, i);
    return '<li class="entry" data-id="' + id + '">' +
      '<div class="entry__main"><a class="entry__name" href="' + H.esc(i.href) + '" data-fk="link-' + id + '"' + nameAttr(e, i) + '>' + H.esc(i.name) + '</a>' +
      '<span class="entry__amt">' + (i.kind === 'recipe' ? '<span class="badge badge--kunyit">' + H.t('Resep', null, 'badge') + '</span> ' : '') + amountHTML(i.amount) + '</span></div>' +
      '<p class="entry__kcal"><span class="num">' + H.fmt(i.nutrients.kcal) + '</span> ' + H.t('kkal') + '</p>' +
      '<div class="entry__actions">' +
      '<button class="btn btn--ghost entry__btn" type="button" data-act="edit" data-id="' + id + '" data-fk="edit-' + id + '">' + icon('pencil') +
      '<span class="entry__btn-text">' + H.t('Ubah') + '</span><span class="visually-hidden"> ' + nameHTML(e, i) + '</span></button>' +
      delBtn(e, nameHTML(e, i)) + '</div></li>';
  }
  /** nameHtml: the entry's name, already escaped (and marked lang="id" when it is Indonesian on an English page) */
  function delBtn(e, nameHtml) {
    var id = H.esc(e.id);
    return '<button class="btn btn--ghost entry__btn entry__btn--del" type="button" data-act="del" data-id="' + id + '" data-fk="del-' + id + '">' + icon('trash') +
      '<span class="entry__btn-text">' + H.t('Hapus') + '</span><span class="visually-hidden"> ' + nameHtml + '</span></button>';
  }

  function editSpec(e, i) {
    if (i.kind === 'recipe') return { recipe: true, min: 0.5, max: MAX_SERV, step: 0.5, unit: 'porsi', word: 'porsi', value: Number(e.servings) || 1 };
    var u = H.unitOf(i.food);
    return { recipe: false, min: 1, max: MAX_GRAMS, step: 1, unit: u, word: u === 'ml' ? 'mililiter' : 'gram', value: Math.round(Number(e.grams) || i.food.portion.grams) };
  }
  /** core's reader, as in the add dialog: "1,5" porsi = 1.5; "1.000" g = 1000. NaN when it isn't a number */
  function parseAmount(raw, recipe) { return H.parseAmount(raw, recipe); }
  function amountText(v, recipe) { return recipe ? H.fmt(v, 1) : String(v); }
  /** the unit beside the amount field: "porsi", "g", "ml" (English: "serving" / "servings" by the typed amount) */
  function unitWord(s, v) { return H.unitLabel(s.unit, v > 0 ? v : s.value); }
  function editKcal(e, i, v) {
    if (!(v > 0) || v > editSpec(e, i).max) return null;
    if (i.kind === 'recipe') { var r = H.recipeById(e.recipeId); return r ? r.perServing.kcal * v : null; }
    return H.nutrients(i.food, v).kcal;
  }
  function editHTML(e, i) {
    var s = editSpec(e, i), id = H.esc(e.id);
    var raw = state.editing.value != null ? state.editing.value : amountText(s.value, s.recipe);
    var v = parseAmount(raw, s.recipe), k = editKcal(e, i, v);
    // text fields, as in core's add dialog: "1,5" porsi works everywhere (number fields drop the comma in
    // many browsers) and "1.000" g stays one thousand (a number field reads it as 1 and steps from there)
    var type = 'type="text" inputmode="' + (s.recipe ? 'decimal' : 'numeric') + '" autocomplete="off" spellcheck="false"';
    return '<li class="entry is-editing" data-id="' + id + '">' +
      '<div class="entry__main"><span class="entry__name"' + nameAttr(e, i) + '>' + H.esc(i.name) + '</span>' +
      '<span class="entry__amt">' + H.t('Sekarang {amount}, {kcal}', { amount: amountHTML(i.amount), kcal: kcalText(i.nutrients.kcal) }) + '</span></div>' +
      '<form class="entry__edit" data-edit-form data-id="' + id + '" novalidate>' +
      '<label class="visually-hidden" for="jr-edit">' + H.t(s.recipe ? 'Jumlah {name} dalam porsi' : s.word === 'mililiter' ? 'Jumlah {name} dalam mililiter' : 'Jumlah {name} dalam gram', { name: nameHTML(e, i) }) + '</label>' +
      '<div class="input-unit entry__input"><input class="input" id="jr-edit" ' + type +
      ' value="' + H.esc(raw) + '" data-fk="edit-input"' +
      ' aria-describedby="jr-edit-kcal jr-edit-hint"><span class="input-unit__u" aria-hidden="true">' + unitWord(s, v) + '</span></div>' +
      '<p class="entry__preview tnum" id="jr-edit-kcal" aria-live="polite">' + (k == null ? '–' : '≈ ' + kcalText(k)) + '</p>' +
      '<div class="entry__edit-btns">' +
      '<button class="btn btn--primary btn--sm" type="submit">' + H.t('Simpan') + '</button>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-act="cancel">' + H.t('Batal') + '</button></div>' +
      '<p class="entry__hint" id="jr-edit-hint">' + H.t('Enter untuk menyimpan, Esc untuk batal.') + '</p>' +
      '<p class="field__error" id="jr-edit-err" role="alert" hidden></p>' +
      '</form></li>';
  }

  function quickFoods() {
    var out = [], seen = {};
    function push(f) { if (f && !seen[f.id] && out.length < 6) { seen[f.id] = true; out.push(f); } }
    var recent = [];
    try { recent = H.recent.list(); } catch (e) { recent = []; }
    (Array.isArray(recent) ? recent : []).slice(0, 4).forEach(push);
    STAPLES.map(H.foodById).forEach(push);
    return out;
  }
  function emptyHTML() {
    var td = isToday(state.day), foods = quickFoods();
    return '<div class="empty jr-empty">' +
      '<h2 class="empty__title" tabindex="-1" data-fk="empty">' + (td ? H.t('Piringmu masih kosong') : H.t('Belum ada catatan di tanggal ini')) + '</h2>' +
      '<p class="muted jr-empty__text">' + (td
        ? H.t('Catat makanan pertamamu hari ini. Cari lewat kolom di atas, atau mulai dari yang sering kamu makan.')
        : H.t('Lupa mencatat? Kamu masih bisa menambahkannya sekarang. Cari lewat kolom di atas, atau pilih di bawah ini.')) + '</p>' +
      (foods.length ? '<div class="jr-quick"><h3 class="eyebrow" id="jr-quick-title">' + H.t('Tambah cepat') + '</h3>' +
        '<ul class="chips jr-quick__list" role="list" aria-labelledby="jr-quick-title">' + foods.map(function (f) {
          return '<li><button class="chip jr-chip" type="button" data-quick="' + H.esc(f.id) + '" data-fk="quick-' + H.esc(f.id) + '">' + icon('plus') +
            '<span class="visually-hidden">' + H.t('Tambah') + ' </span>' + foodNameHTML(f) + ' <span class="chip__count">' + kcalText(H.nutrients(f).kcal) + '</span></button></li>';
        }).join('') + '</ul></div>' : '') +
      '</div>';
  }

  function renderActions(list) {
    if (!list.length) { els.actions.hidden = true; els.actions.innerHTML = ''; return; }
    var td = isToday(state.day);
    els.actions.hidden = false;
    els.actions.innerHTML =
      '<button class="btn btn--sm" type="button" data-act="copy" data-fk="act-copy">' + icon('copy') + H.t('Salin ringkasan') + '</button>' +
      (td ? '' : '<button class="btn btn--sm" type="button" data-act="to-today" data-fk="act-today">' + icon('calendar') + H.t('Salin ke hari ini') + '</button>') +
      '<button class="btn btn--sm btn--ghost btn--danger jr-actions__clear" type="button" data-act="clear" data-fk="act-clear">' + icon('trash') +
      (td ? H.t('Kosongkan hari ini') : H.t('Kosongkan hari itu')) + '</button>';
  }

  /* ----- day total as the signature nutrition label ----- */
  function renderLabel(list, totals, tg) {
    var infos = list.map(infoOf).filter(Boolean);
    if (!infos.length) { els.label.hidden = true; els.label.innerHTML = ''; return; }
    var n = Object.assign({}, totals), partial = [];
    OPTIONAL.forEach(function (pair) {
      var missing = infos.filter(function (i) { return i.nutrients[pair[0]] == null; }).length;
      if (missing === infos.length) n[pair[0]] = null;
      else if (missing) partial.push(pair[1]);
    });
    var td = isToday(state.day);
    els.label.hidden = false;
    els.label.innerHTML = H.ui.nutritionLabel(n, {
      name: td ? H.t('Total makan hari ini') : H.t('Total makan {date}', { date: dateText(state.day) }),
      serving: entriesText(infos.length),
      level: 2,
      target: tg
    }) + (partial.length
      ? '<p class="jr-label__note">' + H.t('Data {list} belum tersedia untuk sebagian makanan, jadi totalnya bisa lebih tinggi dari yang tertulis.', {
        list: joinAnd(partial.map(function (w) { return H.t(w); }))
      }) + '</p>'
      : '<p class="jr-label__note">' + H.t('Total semua catatan di tanggal ini. Angka gizi adalah perkiraan.') + '</p>');
  }

  /* ----- 7-day chart ----- */
  function renderWeek(all, tg) {
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var k = shift(state.day, -i), list = entriesOf(k, all);
      days.push({ k: k, n: list.length, kcal: list.length ? totalsOf(list).kcal || 0 : 0 });
    }
    var maxV = Math.max.apply(null, days.map(function (d) { return d.kcal; }).concat([tg.kcal]));
    var scale = maxV * 1.18 || 1;
    var logged = days.filter(function (d) { return d.n > 0; });
    var personal = tg.personal;

    // nothing logged in the window: a short note instead of seven empty bars
    var empty = !logged.length;
    els.week.classList.toggle('week-card--empty', empty);
    els.weekAvg.hidden = empty;
    if (empty) {
      els.weekAvg.innerHTML = '';
      els.week.innerHTML = '<p class="week-empty"><b>' + H.t('Belum ada catatan dalam 7 hari ini.') + '</b> ' +
        H.t('Grafik energi harian muncul setelah kamu mencatat makanan.') + ' ' +
        H.t(personal ? 'Target harianmu {kcal}&nbsp;kkal.' : 'Acuan harian {kcal}&nbsp;kkal.', { kcal: H.fmt(tg.kcal) }) + '</p>';
      return;
    }

    var avg = logged.reduce(function (s, d) { return s + d.kcal; }, 0) / logged.length;
    els.weekAvg.innerHTML = '<span class="eyebrow">' + H.t('Rata-rata') + '</span> <span class="week-avg__fig"><span class="num">' + H.fmt(avg) + '</span> ' + H.t('kkal/hari') + '</span> ' +
      '<span class="week-avg__note">' + H.t('dari {n} hari yang tercatat', { n: logged.length }) + '</span>';

    var bars = days.map(function (d) {
      var cur = d.k === state.day, over = d.n && d.kcal > tg.kcal;
      var h = d.n ? Math.max(1.2, (d.kcal / scale) * 100) : 0;
      var date = parse(d.k);
      var label = plainDate(d.k) + ': ' + (d.n ? kcalText(d.kcal) + (over ? H.t(personal ? ', di atas target' : ', di atas acuan') : '') : H.t('belum ada catatan'));
      return '<li><button class="week__bar' + (d.n ? '' : ' is-blank') + '" type="button" data-day-key="' + d.k + '" data-fk="bar-' + d.k + '"' +
        (cur ? ' aria-current="date"' : '') + ' aria-label="' + H.esc(label) + '" style="--h:' + h.toFixed(2) + '%">' +
        '<span class="week__area" aria-hidden="true"><span class="week__fill"></span>' +
        '<span class="week__val"><span class="num">' + (d.n ? H.fmt(d.kcal) : '–') + '</span></span></span>' +
        '<span class="week__day" aria-hidden="true"><span>' + H.esc(DF.wdShort.format(date)) + '</span><b>' + date.getDate() + '</b></span>' +
        '</button></li>';
    }).join('');

    els.week.innerHTML =
      '<div class="week-legend" aria-hidden="true"><span><i class="week-legend__cur"></i>' + H.t('Hari yang dibuka') + '</span>' +
      '<span><i class="week-legend__line"></i>' + H.t(personal ? 'Target {kcal}' : 'Acuan {kcal}', { kcal: kcalText(tg.kcal) }) + '</span></div>' +
      '<div class="week" style="--t:' + (tg.kcal / scale).toFixed(4) + '">' +
      '<span class="week__target" aria-hidden="true"></span>' +
      '<ol class="week__bars" role="list" aria-label="' + H.t('Energi harian, 7 hari sampai {date}. Pilih hari untuk membukanya.', { date: H.esc(plainDate(state.day)) }) + '">' + bars + '</ol></div>';
  }

  function renderStats(all) {
    var s = stats(all);
    els.stats.textContent = s.entries
      ? H.t('Tersimpan di peramban ini: {days}, {entries}.', { days: daysText(s.days), entries: entriesText(s.entries) })
      : H.t('Belum ada catatan tersimpan di peramban ini.');
  }

  /* ------------------------------------------------------------------ */
  /* Actions                                                             */
  /* ------------------------------------------------------------------ */
  function go(k, opts) {
    opts = opts || {};
    var t = today();
    if (!validKey(k) || k > t) k = t;
    if (k !== state.day) { state.editing = null; state.mealPinned = false; }
    state.day = k;
    H.setParams({ d: k === t ? null : k });
    if (opts.focus) state.focusAfter = opts.focus;
    render();
  }

  function openAdd(item) {
    try {
      H.ui.addToJournal(item, {
        dayKey: state.day,
        meal: state.meal,
        onAdded: function (entry) {
          var li = H.$$('.entry').filter(function (x) { return x.getAttribute('data-id') === entry.id; })[0];
          if (li && !H.prefersReducedMotion()) li.classList.add('is-new');
          var a = document.activeElement;
          if (!a || a === document.body || !document.contains(a)) focusFk('link-' + entry.id);
        }
      });
    } catch (e) {
      H.ui.toast(H.t('Formulir tambah tidak bisa dibuka. Muat ulang halaman, lalu coba lagi.'));
    }
  }

  function pickResult(it) {
    if (!it || !it.item) return;
    els.q.value = '';
    els.search.classList.remove('has-value');
    openAdd(it.type === 'recipe' ? { recipe: it.item } : { food: it.item });
  }

  function targetMeal(id) {
    state.meal = id;
    state.mealPinned = true;
    renderAddLabel();
    var smooth = !H.prefersReducedMotion();
    try { els.addWrap.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' }); } catch (e) { /* old browsers */ }
    els.q.focus({ preventScroll: true });
  }

  function startEdit(id) {
    var e = findEntry(id);
    if (!e || !infoOf(e)) return;
    state.editing = { id: id, value: null };
    state.focusAfter = 'edit-input';
    render();
    var input = H.$('#jr-edit');
    if (input && input.select) { try { input.select(); } catch (err) { /* old browsers */ } }
  }
  function updatePreview(input) {
    input.removeAttribute('aria-invalid');
    input.setAttribute('aria-describedby', 'jr-edit-kcal jr-edit-hint');
    var err = H.$('#jr-edit-err');
    if (err) err.hidden = true;
    var en = state.editing && findEntry(state.editing.id), i = en && infoOf(en);
    var v = i ? parseAmount(input.value, i.kind === 'recipe') : NaN;
    var k = i ? editKcal(en, i, v) : null;
    var out = H.$('#jr-edit-kcal');
    if (out) out.textContent = k == null ? '–' : '≈ ' + kcalText(k);
    // English says "1 serving" / "2 servings": keep the unit beside the field in step with the amount
    var u = input.parentNode && H.$('.input-unit__u', input.parentNode), w = i && unitWord(editSpec(en, i), v);
    if (u && w && u.textContent !== w) u.textContent = w;
  }
  function cancelEdit() {
    var id = state.editing && state.editing.id;
    state.editing = null;
    state.focusAfter = id ? 'edit-' + id : null;
    render();
  }
  function saveEdit(form) {
    var id = state.editing && state.editing.id, e = id && findEntry(id), i = e && infoOf(e);
    if (!i) { state.editing = null; render(); return; }
    var s = editSpec(e, i), input = H.$('#jr-edit', form), err = H.$('#jr-edit-err', form);
    var v = parseAmount(input.value, s.recipe);
    if (!(v >= s.min && v <= s.max)) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', 'jr-edit-err jr-edit-kcal');
      err.textContent = s.recipe
        ? H.t('Isi jumlah porsi antara {min} dan {max}.', { min: H.fmt(s.min, 1), max: H.fmt(s.max) })
        : H.t('Isi angka antara 1 dan {max} {unit}.', { max: H.fmt(s.max), unit: unitWord(s, s.max) });
      err.hidden = false;
      input.focus();
      return;
    }
    var patch = s.recipe ? { servings: Math.max(0.5, Math.round(v * 2) / 2) } : { grams: Math.round(v) };
    var typed = input.value;
    state.editing = null;
    state.focusAfter = 'edit-' + id;
    var updated = H.journal.update(state.day, id, patch);
    if (updated === false) {
      // the browser refused the save: like the add sheet, keep the editor open with what was typed
      state.editing = { id: id, value: typed };
      state.focusAfter = 'edit-input';
      render();
      H.ui.toast(H.STORE_FAIL, { timeout: 7000 });
      return;
    }
    if (!updated) { render(); return; }
    var after = infoOf(updated);
    H.ui.toast(H.t('Tersimpan: {name}, {amount}.', { name: i.name, amount: after ? after.amount : '' }));
  }

  function removeEntry(id) {
    var k = state.day, list = entriesOf(k), e = null;
    for (var x = 0; x < list.length; x++) if (list[x].id === id) e = list[x];
    if (!e) return;
    // an entry whose food is gone has a context of its own in English ("Missing item deleted.")
    var i = infoOf(e), name = i ? i.name : H.t('Item tidak ditemukan'), ctx = i ? null : 'missing';
    var same = list.filter(function (y) { return mealOf(y) === mealOf(e); }), j = same.indexOf(e);
    var neighbour = same[j + 1] || same[j - 1];
    var after = list.length === 1 ? 'empty' : neighbour ? 'del-' + neighbour.id : 'add-' + mealOf(e);
    state.focusAfter = after;
    if (state.editing && state.editing.id === id) state.editing = null;
    var res = H.journal.remove(k, id);
    if (res === false) {
      // not deleted after all: stay on its Hapus
      focusFk('del-' + id);
      H.ui.toast(H.STORE_FAIL, { timeout: 7000 });
      return;
    }
    if (!res) { state.focusAfter = null; render(); return; }
    H.ui.toast(H.t('{name} dihapus.', { name: name }, ctx), {
      actions: [{
        label: H.t('Batalkan'),
        onClick: function () {
          // back on the restored entry; if the browser refused the save, where the delete left focus;
          // the day's heading when another day is on screen
          state.focusAfter = state.day === k ? ['edit-' + res.entry.id, 'del-' + res.entry.id, after] : 'title';
          if (H.journal.restore(k, res.entry, res.index)) H.ui.toast(H.t('{name} dikembalikan.', { name: name }, ctx));
          else H.ui.toast(H.STORE_FAIL, { timeout: 7000 });
        }
      }]
    });
  }

  function summaryText() {
    var k = state.day, list = entriesOf(k), totals = totalsOf(list), tg = target(), left = tg.kcal - totals.kcal;
    var lines = [H.t('Jurnal makan, {date}', { date: DF.longY.format(parse(k)) }),
      H.t(tg.personal
        ? (left >= 0 ? 'Total {total} dari target {target} (sisa {left})' : 'Total {total} dari target {target} (lebih {left})')
        : (left >= 0 ? 'Total {total} dari acuan {target} (sisa {left})' : 'Total {total} dari acuan {target} (lebih {left})'),
      { total: kcalText(totals.kcal), target: kcalText(tg.kcal), left: kcalText(Math.abs(left)) }),
      MACROS.map(function (m) { return H.t(m.label) + ' ' + H.fmtG(totals[m.k] || 0) + ' g'; }).join(' · ')];
    H.MEALS.forEach(function (m) {
      var items = list.filter(function (e) { return mealOf(e) === m.id; });
      if (!items.length) return;
      lines.push('', m.label + ' (' + kcalText(totalsOf(items).kcal) + ')');
      items.forEach(function (e) {
        var i = infoOf(e);
        lines.push(i ? '- ' + i.name + ', ' + i.amount + ': ' + kcalText(i.nutrients.kcal) : '- ' + H.t('Item tidak ditemukan'));
      });
    });
    lines.push('', H.t('Angka gizi adalah perkiraan. Dicatat di Hi!Cal.'));
    return lines.join('\n');
  }
  function copySummary() {
    var p;
    try { p = H.copy(summaryText()); } catch (e) { p = Promise.reject(e); }
    Promise.resolve(p).then(function () {
      H.ui.toast(H.t('Ringkasan disalin. Tinggal tempel di catatan atau chat.'));
    }, function () {
      H.ui.toast(H.t('Ringkasan belum tersalin. Izinkan akses papan klip di peramban, lalu coba lagi.'), { timeout: 7000 });
    });
  }

  function copyToToday() {
    var t = today(), from = state.day, src = entriesOf(from).filter(function (e) { return !!infoOf(e); });
    if (from === t) return;
    if (!src.length) { H.ui.toast(H.t('Tidak ada catatan yang bisa disalin: datanya sudah tidak ada di Hi!Cal.')); return; }
    var now = Date.now(), ids = {};
    var copies = src.map(function (e) { var c = Object.assign({}, e, { id: H.uid(), at: now }); ids[c.id] = true; return c; });
    if (!H.journal.setDay(t, entriesOf(t).concat(copies))) { H.ui.toast(H.STORE_FAIL, { timeout: 7000 }); return; }
    H.ui.toast(H.t('{n} catatan disalin ke hari ini.', { n: countText(copies.length) }), {
      // "Batalkan" first, as on every undo toast; the second action has the day nav's own label
      actions: [
        {
          label: H.t('Batalkan'),
          onClick: function () {
            // back on "Salin ke hari ini" (the button the toast remembers has been re-rendered by now);
            // the day's heading if that button is gone (another day on screen)
            state.focusAfter = state.day === from ? ['act-today', 'title'] : 'title';
            // take out only the copies: anything added to today since then stays
            if (H.journal.setDay(t, entriesOf(t).filter(function (e) { return !ids[e.id]; }))) H.ui.toast(H.t('Salinan dibatalkan.'));
            else H.ui.toast(H.STORE_FAIL, { timeout: 7000 });
          }
        },
        { label: H.t('Ke hari ini'), onClick: function () { go(t, { focus: 'title' }); } }
      ]
    });
  }

  /** a whole day is a lot to lose in one click: ask first (the undo toast still follows) */
  function confirmClear() {
    var k = state.day, td = isToday(k), list = entriesOf(k);
    if (!list.length) return;
    openConfirm({
      eyebrow: td ? H.t('Kosongkan hari ini') : H.t('Kosongkan hari itu'),
      title: td ? H.t('Kosongkan semua catatan hari ini?') : H.t('Kosongkan semua catatan hari {date}?', { date: dateText(k) }),
      body: '<p>' + H.t('<strong>{n} catatan</strong> ({kcal}) akan dihapus dari jurnal.', { n: countText(list.length), kcal: kcalText(totalsOf(list).kcal) }) + '</p>',
      ok: H.t('Kosongkan'),
      danger: true,
      onOk: function () { clearDay(k); },
      onCancel: function () { focusFk('act-clear'); }
    });
  }

  function clearDay(k) {
    var td = isToday(k);
    if (!entriesOf(k).length) return;
    if (state.day === k) { state.editing = null; state.focusAfter = 'empty'; }
    var old = H.journal.clearDay(k);
    if (old === false) {
      // nothing was emptied: back on the button (a mouse click may not have focused it)
      if (state.day === k) focusFk('act-clear');
      H.ui.toast(H.STORE_FAIL, { timeout: 7000 });
      return;
    }
    H.ui.toast(td ? H.t('Jurnal hari ini dikosongkan.') : H.t('Jurnal {date} dikosongkan.', { date: dateText(k) }), {
      actions: [{
        label: H.t('Batalkan'),
        onClick: function () {
          // back on "Kosongkan"; if the browser refused the save the day is still empty: its heading
          state.focusAfter = state.day === k ? ['act-clear', 'empty'] : 'title';
          // put the cleared entries back in front of anything added to that day since
          if (H.journal.setDay(k, (Array.isArray(old) ? old : []).concat(entriesOf(k)))) H.ui.toast(H.t('Catatan dikembalikan.'));
          else H.ui.toast(H.STORE_FAIL, { timeout: 7000 });
        }
      }]
    });
  }

  /* ----- confirm dialog (#jr-confirm): restore from a file, empty a day ----- */
  /** o: {eyebrow, title, body (HTML), ok, danger, onOk, onCancel} */
  function openConfirm(o) {
    pendingConfirm = o;
    els.confirmEyebrow.textContent = o.eyebrow;
    els.confirmTitle.textContent = o.title;
    els.confirmBody.innerHTML = o.body;
    els.confirmOk.textContent = o.ok;
    els.confirmOk.className = 'btn ' + (o.danger ? 'btn--danger' : 'btn--primary');
    confirmOpenedAt = Date.now();
    try { els.confirm.showModal(); } catch (e) { els.confirm.setAttribute('open', ''); }
    var cancel = H.$('.sheet__foot [data-confirm-cancel]', els.confirm);
    if (cancel) cancel.focus();
  }
  function closeConfirm() {
    var o = pendingConfirm;
    pendingConfirm = null;
    if (els.confirm.open) els.confirm.close();
    if (o && o.onCancel) o.onCancel(); else els.importBtn.focus();
  }
  function acceptConfirm() {
    var o = pendingConfirm;
    pendingConfirm = null;
    if (els.confirm.open) els.confirm.close();
    if (o) o.onOk(); else els.importBtn.focus();
  }

  /* ----- backup: export / import ----- */
  function exportData() {
    var data = {
      app: 'Hi!Cal',
      kind: 'hical-backup',
      version: 2,
      exportedAt: new Date().toISOString(),
      profile: safeProfile(),
      journal: allDays()
    };
    var name = H.t('hical-jurnal-{date}.json', { date: today() });
    try {
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.hidden = true;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      var s = stats(data.journal);
      H.ui.toast(H.t('Data diunduh: {file} ({days}, {entries}).', { file: name, days: daysText(s.days), entries: entriesText(s.entries) }));
    } catch (e) {
      H.ui.toast(H.t('Data belum bisa diunduh di peramban ini. Coba buka Hi!Cal di Chrome, Firefox, atau Safari terbaru.'), { timeout: 7000 });
    }
  }

  function cleanEntry(e) {
    if (!isObj(e)) return null;
    var meal = MEAL_IDS.indexOf(e.meal) > -1 ? e.meal : LAST_MEAL;
    var id = typeof e.id === 'string' && e.id && e.id.length <= 64 ? e.id : H.uid();
    var at = Number(e.at);
    if (!(at > 0 && isFinite(at))) at = Date.now();
    if (typeof e.recipeId === 'string' && e.recipeId) {
      var s = Number(e.servings);
      if (!(s > 0 && s <= MAX_SERV)) return null;
      return { id: id, at: at, recipeId: e.recipeId.slice(0, 80), servings: s, meal: meal };
    }
    if (typeof e.foodId === 'string' && e.foodId) {
      var g = Number(e.grams);
      if (!(g >= 1 && g <= MAX_GRAMS)) return null;
      return { id: id, at: at, foodId: e.foodId.slice(0, 80), grams: Math.round(g), meal: meal };
    }
    return null;
  }
  /**
   * Only the fields Kalkulator writes, with the right types: a crafted file must not plant
   * markup or junk that other pages would read. No usable target → no profile.
   */
  function cleanProfile(p) {
    if (!isObj(p) || !isObj(p.target)) return null;
    var kcal = Number(p.target.kcal);
    if (!H.profile.validKcal(kcal)) return null; // exactly what core will use
    var out = { target: {} };
    ['kcal', 'carbs', 'protein', 'fat', 'fiber', 'sodium', 'sugar'].forEach(function (k) {
      var v = Number(p.target[k]);
      if (p.target[k] != null && v > 0 && v < 1e5) out.target[k] = v;
    });
    ['age', 'height', 'weight', 'factor', 'savedAt'].forEach(function (k) {
      var v = Number(p[k]);
      if (p[k] != null && v > 0 && isFinite(v)) out[k] = v;
    });
    ['sex', 'activity', 'goal', 'preset'].forEach(function (k) {
      if (typeof p[k] === 'string' && /^[a-z0-9-]{1,40}$/i.test(p[k])) out[k] = p[k];
    });
    return out;
  }
  function parseBackup(text) {
    var bad = H.t('File ini bukan cadangan Hi!Cal. Pilih file .json dari tombol “Unduh data (JSON)”.');
    var d;
    try { d = JSON.parse(text); } catch (e) { return { error: bad }; }
    if (!isObj(d) || !isObj(d.journal)) return { error: bad };
    var journal = {}, days = 0, entries = 0, skipped = 0;
    Object.keys(d.journal).forEach(function (k) {
      var list = d.journal[k];
      if (!validKey(k) || !Array.isArray(list)) { skipped += Array.isArray(list) ? list.length : 1; return; }
      var seen = {};
      var clean = list.map(cleanEntry).filter(function (e) {
        if (!e) return false;
        if (seen[e.id]) e.id = H.uid();
        seen[e.id] = true;
        return true;
      });
      skipped += list.length - clean.length;
      if (clean.length) { journal[k] = clean; days++; entries += clean.length; }
    });
    var profile = cleanProfile(d.profile);
    if (!entries && !profile) return { error: H.t('File ini tidak berisi catatan jurnal yang bisa dibaca. Pilih file cadangan lain.') };
    return { journal: journal, profile: profile, badProfile: !profile && d.profile != null, days: days, entries: entries, skipped: skipped };
  }
  function onFile() {
    var f = els.file.files && els.file.files[0];
    if (!f) return;
    els.file.value = '';
    if (f.size > MAX_FILE) { H.ui.toast(H.t('File terlalu besar (maksimal 5 MB). Pilih file cadangan dari “Unduh data (JSON)”.'), { timeout: 7000 }); return; }
    var r = new FileReader();
    r.onload = function () {
      var p = parseBackup(String(r.result || ''));
      if (p.error) { H.ui.toast(p.error, { timeout: 7000 }); els.importBtn.focus(); return; }
      confirmImport(p);
    };
    r.onerror = function () { H.ui.toast(H.t('File tidak bisa dibaca. Coba pilih ulang filenya.'), { timeout: 7000 }); };
    r.readAsText(f);
  }
  function confirmImport(p) {
    var cur = stats(allDays());
    openConfirm({
      eyebrow: H.t('Pulihkan dari file'),
      title: H.t('Ganti data di peramban ini?'),
      body: '<p>' + H.t(p.profile ? 'Isi file: <strong>{days}, {entries}</strong>, plus profil dan target.' : 'Isi file: <strong>{days}, {entries}</strong>.',
        { days: daysText(p.days), entries: entriesText(p.entries) }) + '</p>' +
        '<p class="muted">' + H.t('Sekarang di peramban ini ada {days}, {entries}. Semua catatan jurnal akan diganti dengan isi file.', { days: daysText(cur.days), entries: entriesText(cur.entries) }) + ' ' +
        (p.profile ? H.t('Profil dan targetmu juga ikut diganti.')
          : p.badProfile ? H.t('Profil dan targetmu tidak berubah karena profil di file ini tidak bisa dibaca.')
          : H.t('Profil dan targetmu tidak berubah karena file ini tidak menyimpannya.')) + '</p>' +
        (p.skipped ? '<p class="note">' + icon('info') + '<span>' + H.t('{n} catatan di file tidak bisa dibaca dan akan dilewati.', { n: countText(p.skipped) }) + '</span></p>' : ''),
      ok: H.t('Ganti dengan isi file'),
      onOk: function () { applyImport(p); },
      onCancel: function () { els.importBtn.focus(); }
    });
  }
  function applyImport(p) {
    var prev = { journal: allDays(), profile: safeProfile() };
    // all or nothing: if the profile can't be stored, the old journal goes back too
    var ok = H.store.set('journal', p.journal);
    if (ok && p.profile && !H.store.set('profile', p.profile)) { H.store.set('journal', prev.journal); ok = false; }
    if (!ok) {
      H.ui.toast(H.STORE_FAIL, { timeout: 7000 });
      els.importBtn.focus();
      return;
    }
    state.editing = null;
    state.focusAfter = 'title';
    H.emit('hical:journal');
    if (p.profile) H.emit('hical:profile');
    H.ui.toast(H.t('Data dipulihkan: {days}, {entries}.', { days: daysText(p.days), entries: entriesText(p.entries) }), {
      actions: [{
        label: H.t('Batalkan'),
        onClick: function () {
          var back = H.store.set('journal', prev.journal);
          if (back && p.profile) {
            if (prev.profile) back = H.store.set('profile', prev.profile); else H.store.remove('profile');
          }
          H.emit('hical:journal');
          if (p.profile) H.emit('hical:profile');
          if (back) H.ui.toast(H.t('Data sebelumnya dikembalikan.'));
          else H.ui.toast(H.STORE_FAIL, { timeout: 7000 });
        }
      }]
    });
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */
  function recipeOption(r, q) {
    var ps = r.perServing || {};
    // English: the Indonesian title too when it differs, as core's food rows do ("Nasi goreng kampung · …")
    var orig = H.lang === 'en' && r.titleId && H.norm(r.titleId) !== H.norm(r.title) && H.norm(r.title).indexOf(H.norm(r.titleId)) < 0
      ? '<span lang="id">' + H.highlight(r.titleId, q) + '</span> · ' : '';
    return '<span><span class="listbox__name"' + H.i18n.idLangAttr(r.title, r.titleId) + '>' + H.highlight(r.title, q) + '</span> <span class="badge badge--kunyit jr-tag">' + H.t('Resep', null, 'badge') + '</span><br>' +
      '<span class="listbox__meta">' + orig + H.t('Masak sendiri') + ' · ' + H.t('{n} porsi', { n: 1 }) + (ps.grams ? ' (' + H.fmt(ps.grams) + ' g)' : '') + '</span></span>' +
      '<span class="listbox__kcal"><b>' + H.fmt(ps.kcal) + '</b>' + H.t('kkal/porsi') + '</span>';
  }

  function initSearch() {
    H.ui.combobox(els.q, {
      label: H.t('Saran makanan dan resep'),
      search: function (q) {
        var foods = H.searchFoods(q, { limit: 7 }).map(function (r) { return { type: 'food', item: r.item, score: r.score }; });
        var recipes = H.searchRecipes(q, { limit: 3 })
          .filter(function (r) { return r.item && r.item.perServing; })
          .map(function (r) { return { type: 'recipe', item: r.item, score: r.score }; });
        return foods.concat(recipes).sort(function (a, b) { return b.score - a.score; }).slice(0, 8);
      },
      render: function (it, q) { return it.type === 'recipe' ? recipeOption(it.item, q) : H.ui.foodOption(it.item, q); },
      empty: function (q) { return H.t('Belum ada “{q}” di database. Coba nama lain, misalnya “ayam” atau “nasi”.', { q: H.esc(q) }); },
      onPick: pickResult,
      onSubmit: function (q, items) { if (q.trim() && items && items.length) pickResult(items[0]); }
    });
  }

  function bind() {
    els.prev.addEventListener('click', function () { go(shift(state.day, -1)); });
    els.next.addEventListener('click', function () {
      if (isToday(state.day)) return;
      go(shift(state.day, 1));
      if (els.next.disabled) els.prev.focus();
    });
    els.goToday.addEventListener('click', function () { go(today(), { focus: 'title' }); });

    els.main.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || !els.main.contains(b)) return;
      if (b.hasAttribute('data-add')) return targetMeal(b.getAttribute('data-add'));
      // every action re-renders the list, so the 2nd click of a double-click would hit whatever
      // moved under the pointer (the next entry's Hapus, a quick-add chip…): ignore it
      if (e.detail > 1) return;
      if (b.hasAttribute('data-quick')) {
        var f = H.foodById(b.getAttribute('data-quick'));
        if (f) openAdd({ food: f });
        return;
      }
      var act = b.getAttribute('data-act'), id = b.getAttribute('data-id');
      if (act === 'edit') startEdit(id);
      else if (act === 'del') removeEntry(id);
      else if (act === 'cancel') cancelEdit();
      else if (act === 'copy') copySummary();
      else if (act === 'to-today') copyToToday();
      else if (act === 'clear') confirmClear();
    });
    els.main.addEventListener('submit', function (e) {
      var form = e.target.closest('[data-edit-form]');
      if (!form) return;
      e.preventDefault();
      saveEdit(form);
    });
    els.main.addEventListener('input', function (e) {
      if (e.target.id !== 'jr-edit' || !state.editing) return;
      state.editing.value = e.target.value;
      updatePreview(e.target);
    });
    els.main.addEventListener('keydown', function (e) {
      // holding Enter on Hapus would repeat it on every entry focus moves to
      if (e.repeat && e.key === 'Enter' && e.target.closest('[data-act], [data-quick]')) { e.preventDefault(); return; }
      if (!state.editing || !e.target.closest('[data-edit-form]')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        cancelEdit();
      } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && e.target.id === 'jr-edit' && e.target.type === 'text') {
        // both amount fields are text (for "1,5" porsi and "1.000" g), so give them a number field's arrow-key steps
        var en = findEntry(state.editing.id), i = en && infoOf(en);
        if (!i) return;
        var s = editSpec(en, i), cur = parseAmount(e.target.value, s.recipe);
        if (!(cur > 0)) cur = s.value;
        var next = Math.round((cur + (e.key === 'ArrowUp' ? s.step : -s.step)) / s.step) * s.step;
        next = Math.min(s.max, Math.max(s.min, next));
        e.preventDefault();
        e.target.value = amountText(next, s.recipe);
        state.editing.value = e.target.value;
        updatePreview(e.target);
      }
    });

    els.week.addEventListener('click', function (e) {
      var b = e.target.closest('[data-day-key]');
      if (!b || e.detail > 1) return; // the chart shifts after a click: a double-click would open a 2nd, unrelated day
      var k = b.getAttribute('data-day-key');
      if (k === state.day) { els.title.focus(); return; }
      go(k, { focus: 'title' });
    });

    els.exportBtn.addEventListener('click', exportData);
    els.importBtn.addEventListener('click', function () { els.file.click(); });
    els.file.addEventListener('change', onFile);
    els.confirm.addEventListener('submit', function (e) { e.preventDefault(); acceptConfirm(); });
    H.$$('[data-confirm-cancel]', els.confirm).forEach(function (b) { b.addEventListener('click', closeConfirm); });
    els.confirm.addEventListener('cancel', function (e) { e.preventDefault(); closeConfirm(); });
    // a backdrop click closes it, but not the 2nd click of the double-click on "Kosongkan" that opened it
    // (the same guard core gives its add dialog, which covers double-clicks on chips and suggestions)
    els.confirm.addEventListener('click', function (e) {
      if (e.target === els.confirm && e.detail < 2 && Date.now() - confirmOpenedAt > 400) closeConfirm();
    });

    document.addEventListener('hical:journal', function () { repairJournal(); render(); });
    document.addEventListener('hical:profile', render);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden || today() === state.shownToday) return;
      followToday();
      render();
    });
    // Back/forward cache: the page comes back frozen, and storage changes made meanwhile
    // (e.g. "Tambah ke jurnal" on a food page) fired no events here. Re-read everything;
    // the event also refreshes core's header chip.
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      followToday();
      H.emit('hical:journal');
    });
  }

  /** the date rolled over while the page was open: follow "today" if that's what was showing */
  function followToday() {
    var t = today();
    if (!state.shownToday || t === state.shownToday || state.day !== state.shownToday) return;
    state.day = t;
    state.mealPinned = false;
    state.editing = null;
    H.setParams({ d: null });
  }

  function init() {
    els = {
      main: H.$('.jr-main'),
      title: H.$('[data-title]'),
      rel: H.$('[data-rel]'),
      date: H.$('[data-date]'),
      prev: H.$('[data-prev]'),
      next: H.$('[data-next]'),
      goToday: H.$('[data-go-today]'),
      live: H.$('[data-live]'),
      summary: H.$('[data-summary]'),
      addWrap: H.$('.jr-add'),
      addLabel: H.$('[data-add-label]'),
      search: H.$('.jr-add .search'),
      q: H.$('#jr-q'),
      day: H.$('[data-day]'),
      actions: H.$('[data-actions]'),
      label: H.$('[data-label]'),
      week: H.$('[data-week]'),
      weekAvg: H.$('[data-week-avg]'),
      stats: H.$('[data-data-stats]'),
      exportBtn: H.$('[data-export]'),
      importBtn: H.$('[data-import]'),
      file: H.$('[data-file]'),
      confirm: H.$('#jr-confirm'),
      confirmEyebrow: H.$('[data-confirm-eyebrow]'),
      confirmTitle: H.$('#jr-confirm-title'),
      confirmBody: H.$('[data-confirm-body]'),
      confirmOk: H.$('[data-confirm-ok]')
    };
    if (!els.main || !els.summary) return;
    var p = H.param('d'), t = today();
    state.day = validKey(p) && p <= t ? p : t;
    if (p && state.day !== p) H.setParams({ d: null });
    if (state.day === t && p) H.setParams({ d: null });
    repairJournal();
    initSearch();
    bind();
    render();
  }

  H.ready(init);
})();
