/* Hi!Cal v2 — kalori: food calorie database (live search, category chips,
   sort, per portion / per 100 g, card or table view, URL sync). */
(function () {
  'use strict';
  var H = window.HiCal;
  if (!H) return;

  /* field + direction (1 = ascending). Keys double as ?urut= values (never translated);
     labels are Indonesian H.t keys, shown through sortLabel() */
  var SORTS = {
    cocok: { label: 'Paling cocok' },
    nama: { label: 'Nama A–Z', field: 'name', dir: 1 },
    'nama-za': { label: 'Nama Z–A', field: 'name', dir: -1 },
    'kalori-rendah': { label: 'Kalori terendah', field: 'kcal', dir: 1 },
    'kalori-tinggi': { label: 'Kalori tertinggi', field: 'kcal', dir: -1 },
    'karbo-rendah': { label: 'Karbo terendah', field: 'carbs', dir: 1 },
    'karbo-tinggi': { label: 'Karbo tertinggi', field: 'carbs', dir: -1 },
    'protein-rendah': { label: 'Protein terendah', field: 'protein', dir: 1 },
    protein: { label: 'Protein tertinggi', field: 'protein', dir: -1 },
    'lemak-rendah': { label: 'Lemak terendah', field: 'fat', dir: 1 },
    'lemak-tinggi': { label: 'Lemak tertinggi', field: 'fat', dir: -1 }
  };
  /* what the <select> always offers ("Paling cocok" only while searching) */
  var MENU = ['cocok', 'nama', 'kalori-rendah', 'kalori-tinggi', 'protein'];
  /* table header buttons: [ascending key, descending key] */
  var COLUMN_SORTS = {
    name: ['nama', 'nama-za'],
    kcal: ['kalori-rendah', 'kalori-tinggi'],
    carbs: ['karbo-rendah', 'karbo-tinggi'],
    protein: ['protein-rendah', 'protein'],
    fat: ['lemak-rendah', 'lemak-tinggi']
  };
  /* macros in the site-wide order of the macro bar and its legend: karbohidrat, protein, lemak */
  var COLS = [
    { field: 'name', label: 'Makanan', cls: 'kt-c-name' },
    { label: 'Takaran', cls: 'kt-c-portion' },
    { field: 'kcal', label: 'Energi (kkal)', cls: 'kt-n kt-c-kcal' },
    // the full word where the table has room; "Karbo" (hidden from screen readers) on narrow screens
    { field: 'carbs', label: 'Karbohidrat', short: 'Karbo', cls: 'kt-n', dot: 'carbs' },
    { field: 'protein', label: 'Protein', cls: 'kt-n', dot: 'protein' },
    { field: 'fat', label: 'Lemak', cls: 'kt-n', dot: 'fat' },
    { label: 'Tambah ke jurnal', hide: true, cls: 'kt-c-act' }
  ];
  /** a column head's label HTML (labels are Indonesian H.t keys; "col" picks the column wording in English) */
  function colLabel(c) {
    var l = H.esc(H.t(c.label, null, 'col'));
    if (c.short) return '<span class="kt-long">' + l + '</span><span class="kt-short" aria-hidden="true">' + H.esc(H.t(c.short, null, 'col')) + '</span>';
    return c.hide ? '<span class="visually-hidden">' + l + '</span>' : l;
  }
  function sortLabel(key) { return H.t(SORTS[key].label); }
  /** a label inside a sentence: Indonesian lower-cases it all ("urut nama a–z"), English only the first letter */
  function inSentence(l) { return H.lang === 'en' ? l.charAt(0).toLowerCase() + l.slice(1) : l.toLowerCase(); }
  /** the active category inside a sentence: Indonesian "di kategori minuman", English "in drinks" */
  function catInSentence() { return inSentence(H.categoryLabel(state.kat)); }
  /** a food name that English shows untranslated (a dish name) is marked lang="id"; Indonesian is unchanged */
  function nameHTML(f, html) {
    var a = H.i18n.idLangAttr(f.name, f.nameId);
    return a ? '<span' + a + '>' + html + '</span>' : html;
  }
  /**
   * the name, highlighted. English: one <span> run, so inside a flex box (the table's name link, a .chip) the
   * space next to a <mark> or a no-wrap word survives ("Fried <mark>chicken</mark>", not "Friedchicken"),
   * and a hyphenated word stays whole ("vegetable / stir-fry", not "stir- / fry"). Indonesian markup is unchanged.
   */
  function nameMarkup(f, q) {
    var html = H.highlight(f.name, q);
    if (H.lang !== 'en') return html;
    return '<span>' + html.replace(/[A-Za-z]+(?:-[A-Za-z]+)+/g, '<span class="nw">$&</span>') + '</span>';
  }

  /* maps keyed by data/URL strings have no prototype, so ids like "constructor" are just ids */
  var foods = [], byId = Object.create(null), catTotals = Object.create(null);
  var state = { q: '', kat: '', sort: null, per: 'porsi', view: 'kartu' };
  var el = {};
  var headerH = 68;

  /* ------------------------------------------------------------------ */
  /* Data helpers                                                         */
  /* ------------------------------------------------------------------ */
  function has(obj, key) { return key != null && Object.prototype.hasOwnProperty.call(obj, key); }
  function isValid(f) {
    return !!(f && typeof f.id === 'string' && f.id && f.name && f.per100 &&
      typeof f.per100.kcal === 'number' && isFinite(f.per100.kcal) &&
      f.portion && f.portion.grams > 0);
  }
  function safeSearch(q) {
    try { return H.searchFoods(q) || []; } catch (e) { return []; }
  }
  function query() { return state.q.trim(); }
  function defaultSort() { return query() ? 'cocok' : 'nama'; }
  function currentSort() {
    var s = state.sort;
    if (!has(SORTS, s) || s === 'cocok') s = null;
    return s || defaultSort();
  }
  /** remember an explicit choice; picking the default means "follow the default" */
  function setSort(key) {
    state.sort = !has(SORTS, key) || key === 'cocok' || key === defaultSort() ? null : key;
  }
  function per100() { return state.per === '100'; }
  function amount(f) { return per100() ? 100 : f.portion.grams; }
  function nutr(f) { return H.nutrients(f, amount(f)); }
  function value(f, field) {
    var v = f.per100[field];
    return v == null || isNaN(v) ? null : (v * amount(f)) / 100;
  }
  /** escaped text with a no-break space after a number ("1 piring", "½ buah", "50 makanan"): core's H.escNb.
      Display only: H.portionText and stored journal amounts keep plain spaces. */
  var escNb = H.escNb;
  /** "1 piring (250 g)" with the number and its unit, and the gram amount, each kept on one line; or "100 g" */
  function servingHTML(f) {
    if (per100()) return '100&nbsp;' + H.unitOf(f);
    return escNb(f.portion.label) + ' <span class="nw">(' + H.fmt(f.portion.grams) + '&nbsp;' + H.unitOf(f) + ')</span>';
  }
  function byName(a, b) { return String(a.name).localeCompare(String(b.name), H.lang); }
  function sortFoods(list, def) {
    return list.slice().sort(function (a, b) {
      if (def.field === 'name') return byName(a, b) * def.dir;
      var va = value(a, def.field), vb = value(b, def.field);
      if (va == null || vb == null) {
        if (va == null && vb == null) return byName(a, b);
        return va == null ? 1 : -1; // missing data always last
      }
      return (va - vb) * def.dir || byName(a, b);
    });
  }
  function foodHref(f) { return 'makanan.html?id=' + encodeURIComponent(f.id); }

  /**
   * H.searchFoods, best first, limited to the foods this page shows. core's ranking already drops the
   * typo-level tail when there are real hits (a name, an alias or the category name itself; see rank()
   * in core.js), so "sate" doesn't list pepaya via its alias "kates" and "buah" doesn't list bakso *kuah*,
   * while "sayur" still includes tumis kangkung and a typo-only search ("rendng") keeps its close guesses.
   */
  function searchMatches(q) {
    return safeSearch(q).filter(function (r) { return r && r.item && byId[r.item.id] === r.item && r.score > 0; })
      .map(function (r) { return r.item; });
  }

  function compute() {
    var q = query();
    var matches = q ? searchMatches(q) : foods.slice();
    var counts = Object.create(null);
    matches.forEach(function (f) { counts[f.category] = (counts[f.category] || 0) + 1; });
    var list = state.kat ? matches.filter(function (f) { return f.category === state.kat; }) : matches;
    var sort = currentSort();
    if (sort !== 'cocok') list = sortFoods(list, SORTS[sort]);
    return { q: q, matches: matches, counts: counts, list: list, sort: sort };
  }

  /** close matches for a query that found nothing: whole query, then each word, then a shorter prefix */
  function closeMatches(q) {
    var best = Object.create(null);
    function take(results, weight) {
      results.forEach(function (r) {
        var f = r.item;
        if (!f || byId[f.id] !== f) return;
        var s = r.score * weight;
        if (!best[f.id] || best[f.id].s < s) best[f.id] = { f: f, s: s };
      });
    }
    var n = H.norm(q);
    take(safeSearch(q), 1);
    var words = n.split(' ').filter(function (t) { return t.length >= 3; });
    if (words.length > 1) words.forEach(function (w) { take(safeSearch(w), 0.9); });
    if (!Object.keys(best).length && n.length >= 5) take(safeSearch(n.slice(0, Math.max(4, Math.ceil(n.length * 0.6)))), 0.8);
    return Object.keys(best).map(function (k) { return best[k]; })
      .sort(function (a, b) { return b.s - a.s || byName(a.f, b.f); })
      .slice(0, 3).map(function (x) { return x.f; });
  }

  /* ------------------------------------------------------------------ */
  /* Templates                                                            */
  /* ------------------------------------------------------------------ */
  /* same markup as H.ui.foodTile, plus: per-100 numbers, query highlight,
     and a notch so the name's first line clears the add button */
  function tileHTML(f, q) {
    var n = nutr(f);
    return '<li class="kt-item">' +
      '<a class="tile" href="' + foodHref(f) + '">' +
      '<span class="eyebrow tile__cat">' + H.esc(H.categoryLabel(f.category)) + '</span>' +
      '<span class="tile__name"' + H.i18n.idLangAttr(f.name, f.nameId) + '><span class="kt-notch" aria-hidden="true"></span>' + nameMarkup(f, q) + '</span>' +
      '<span class="tile__energy"><span class="num tile__kcal">' + H.fmt(n.kcal) + '</span><span class="tile__unit">' + H.t('kkal') + '</span></span>' +
      '<span class="tile__portion">' + H.t('per {portion}', { portion: servingHTML(f) }, per100() ? '100' : null) + '</span>' +
      H.ui.macroBar(n, { hidden: true }) + '</a>' +
      '<button type="button" class="kt-add" data-add="' + H.esc(f.id) + '" aria-label="' + addLabel(f) + '" title="' + H.t('Tambah ke jurnal') + '">' +
      H.ui.icon('plus') + '</button></li>';
  }

  /** "Tambah Nasi goreng ke jurnal" (escaped, for an attribute) */
  function addLabel(f) { return H.t('Tambah {name} ke jurnal', { name: H.esc(f.name) }); }

  function cardsHTML(list, q) {
    return '<ul class="grid-tiles kt-grid' + (per100() ? ' is-per100' : '') + '" role="list">' + list.map(function (f) { return tileHTML(f, q); }).join('') + '</ul>';
  }

  function gramsCell(v) {
    if (v == null) return '<td class="kt-n"><span aria-hidden="true">–</span><span class="visually-hidden">' + H.t('tidak ada data') + '</span></td>';
    return '<td class="kt-n">' + H.fmtG(v) + '<span class="kt-u"> g</span></td>';
  }

  function tableHTML(list, q, sort) {
    var def = has(SORTS, sort) ? SORTS[sort] : {};
    var head = COLS.map(function (c) {
      var inner = colLabel(c), attrs = '';
      if (c.field) {
        var active = def.field === c.field;
        if (active) attrs = ' aria-sort="' + (def.dir === 1 ? 'ascending' : 'descending') + '"';
        var icon = H.ui.icon('chevron-down', 'kt-th__icon');
        var numeric = c.field !== 'name';
        // numeric columns are right-aligned: the arrow goes first so the label lines up with the numbers
        inner = '<button type="button" class="kt-th' + (active ? ' is-sorted' + (def.dir === 1 ? ' is-asc' : '') : '') + '" data-sort-col="' + c.field + '" data-fk="th-' + c.field + '">' +
          (numeric ? icon : '') +
          (c.dot ? '<i class="kt-dot dot--' + c.dot + '" aria-hidden="true"></i>' : '') +
          '<span>' + inner + '</span>' + (numeric ? '' : icon) + '</button>';
      }
      return '<th scope="col" class="' + c.cls + '"' + attrs + '>' + inner + '</th>';
    }).join('');
    var rows = list.map(function (f) {
      var n = nutr(f);
      return '<tr>' +
        '<th scope="row" class="kt-c-name"><a href="' + foodHref(f) + '"' + H.i18n.idLangAttr(f.name, f.nameId) + '>' + nameMarkup(f, q) + '</a>' +
        '<span class="kt-c-name__sub">' + servingHTML(f) + '</span></th>' +
        '<td class="kt-c-portion">' + servingHTML(f) + '</td>' +
        '<td class="kt-n kt-c-kcal"><span class="num">' + H.fmt(n.kcal) + '</span></td>' +
        gramsCell(n.carbs) + gramsCell(n.protein) + gramsCell(n.fat) +
        '<td class="kt-c-act"><button type="button" class="btn btn--sm kt-row-add" data-add="' + H.esc(f.id) + '" aria-label="' + addLabel(f) + '">' +
        H.ui.icon('plus') + H.t('Tambah') + '</button></td></tr>';
    }).join('');
    var label = H.t(def.label && sort !== 'cocok' ? def.label : 'Paling cocok');
    var order = label.charAt(0).toLowerCase() + label.slice(1);
    var caption = per100()
      ? H.t('Energi dan zat gizi per 100 gram (minuman per 100 ml), urutan: {order}. Tombol di judul kolom mengubah urutan.', { order: order })
      : H.t('Energi dan zat gizi per porsi, urutan: {order}. Tombol di judul kolom mengubah urutan.', { order: order });
    return '<div class="kt-table-wrap" role="region" aria-labelledby="kt-caption">' +
      '<table class="kt-table"><caption id="kt-caption" class="visually-hidden">' + H.esc(caption) + '</caption>' +
      '<thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function emptyHTML(r) {
    if (!foods.length) {
      return '<div class="empty kt-empty"><p class="empty__title">' + H.t('Daftar makanan gagal dimuat') + '</p>' +
        '<p class="muted">' + H.t('Muat ulang halaman untuk mencoba lagi.') + '</p>' +
        '<button type="button" class="btn btn--primary" data-reload>' + H.t('Muat ulang') + '</button></div>';
    }
    var q = r.q, cat = state.kat ? catInSentence() : '';
    var sugg = [], title, text, elsewhere = false;
    if (q && r.matches.length) {
      elsewhere = true;
      title = H.t('Tidak ada “{q}” di kategori {cat}', { q: q, cat: cat });
      text = H.t('Tapi ada di kategori lain:');
      sugg = r.matches.slice(0, 3);
    } else if (q) {
      title = H.t('Belum ada “{q}” di database', { q: q });
      sugg = closeMatches(q);
      text = sugg.length
        ? H.t('Mungkin yang kamu cari salah satu ini:')
        : H.t('Periksa ejaannya, atau coba kata yang lebih umum seperti “ayam”, “nasi”, atau “teh”.');
    } else {
      title = H.t('Belum ada makanan di kategori {cat}', { cat: cat });
      text = H.t('Lihat semua kategori untuk menemukan makanan lain.');
    }
    var basis = per100() ? '/100' : '';
    return '<div class="empty kt-empty">' +
      '<p class="empty__title">' + H.esc(title) + '</p>' +
      '<p class="muted">' + H.esc(text) + '</p>' +
      (sugg.length ? '<ul class="chips kt-sugg" role="list">' + sugg.map(function (f) {
        return '<li><a class="chip" href="' + foodHref(f) + '">' + nameHTML(f, nameMarkup(f, '')) +
          ' <span class="chip__count">' + H.fmt(nutr(f).kcal) + '&nbsp;' + H.t('kkal') + (basis ? basis + '&nbsp;' + H.unitOf(f) : '') + '</span></a></li>';
      }).join('') + '</ul>' : '') +
      '<div class="cluster kt-empty__actions">' +
      (elsewhere ? '<button type="button" class="btn btn--primary" data-allcats data-fk="empty-allcats">' + H.t('Cari di semua kategori') + '</button>' : '') +
      '<button type="button" class="btn ' + (elsewhere ? 'btn--ghost' : 'btn--primary') + '" data-reset data-fk="empty-reset">' + H.t('Hapus filter') + '</button>' +
      '</div></div>';
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                            */
  /* ------------------------------------------------------------------ */
  /** "12 makanan", "7 dari 50 makanan untuk “ayam” di kategori lauk-pauk", "Tidak ada makanan untuk “x”".
      It always starts with the number when there is one: render() bolds that first word. */
  function countText(r) {
    var n = r.list.length;
    var s;
    // with a search or category active, say how much of the whole list is left (as resep does)
    if (!n) s = H.t('Tidak ada makanan');
    else if ((r.q || state.kat) && n < foods.length) s = H.t('{n} dari {total} makanan', { n: H.fmt(n), total: H.fmt(foods.length) });
    else s = H.t('{n} makanan', { n: H.fmt(n) });
    if (r.q) s = H.t('{count} untuk “{q}”', { count: s, q: r.q });
    if (state.kat) s = H.t('{count} di kategori {cat}', { count: s, cat: catInSentence() });
    return s;
  }

  function buildChips() {
    var cats = [{ id: '', label: H.t('Semua') }].concat(H.CATEGORIES.filter(function (c) { return catTotals[c.id]; }));
    el.cats.innerHTML = cats.map(function (c) {
      return '<button type="button" class="chip" data-kat="' + H.esc(c.id) + '" aria-pressed="false">' +
        H.esc(c.label) + ' <span class="chip__count">0</span></button>';
    }).join('');
  }
  function updateChips(r) {
    H.$$('[data-kat]', el.cats).forEach(function (b) {
      var id = b.getAttribute('data-kat');
      var n = id ? r.counts[id] || 0 : r.matches.length;
      b.setAttribute('aria-pressed', id === state.kat ? 'true' : 'false');
      b.querySelector('.chip__count').textContent = H.fmt(n);
      b.classList.toggle('is-zero', !n);
    });
  }

  function syncSortSelect(sort) {
    var keys = MENU.filter(function (k) { return k !== 'cocok' || query(); });
    if (keys.indexOf(sort) < 0) keys.push(sort);
    var sig = keys.join(',');
    if (el.sort.getAttribute('data-sig') !== sig) {
      el.sort.innerHTML = keys.map(function (k) {
        return '<option value="' + k + '">' + H.esc(sortLabel(k)) + '</option>';
      }).join('');
      el.sort.setAttribute('data-sig', sig);
    }
    el.sort.value = sort;
  }

  var announce = H.debounce(function (t) { el.live.textContent = t; }, 450);

  /* URL: debounced while typing, flushed when the search loses focus or the page is left,
     so Back from a result tapped right after typing still restores the search */
  var urlTimer = 0;
  function writeURL() {
    clearTimeout(urlTimer);
    urlTimer = 0;
    var sort = currentSort();
    H.setParams({
      q: query() || null,
      kat: state.kat || null,
      urut: sort !== defaultSort() ? sort : null,
      per: per100() ? '100' : null,
      tampilan: state.view === 'tabel' ? 'tabel' : null,
      fokus: null
    });
  }
  function syncURL() { clearTimeout(urlTimer); urlTimer = setTimeout(writeURL, 250); }
  function flushURL() { if (urlTimer) writeURL(); }

  function updateTitle(q) {
    var t = H.t('Kalori makanan');
    if (state.kat) t += ' · ' + H.categoryLabel(state.kat);
    if (q) t = '“' + q + '” · ' + t;
    H.setTitle(t);
  }

  function updateTableScroll() {
    var w = H.$('.kt-table-wrap', el.results);
    if (!w) return;
    // keyboard users can scroll the table only when it actually overflows
    if (w.scrollWidth > w.clientWidth + 1) w.setAttribute('tabindex', '0');
    else w.removeAttribute('tabindex');
  }

  /** after a filter change while the toolbar is stuck, bring the top of the results back into view */
  function keepResultsInView() {
    if (!isStuck()) return;
    var barBottom = el.bar.getBoundingClientRect().bottom;
    var top = el.section.getBoundingClientRect().top;
    if (top < barBottom) window.scrollTo(0, Math.max(0, window.pageYOffset + top - barBottom));
  }

  /** sayOrder: also announce the sort order (a table header press changes nothing else that is spoken) */
  function render(fromUser, sayOrder) {
    var r = compute();
    var ae = document.activeElement;
    var fk = ae && el.results.contains(ae) ? ae.getAttribute('data-fk') : null;

    updateChips(r);
    syncSortSelect(r.sort);

    var text = countText(r);
    el.count.innerHTML = r.list.length
      ? '<b>' + H.fmt(r.list.length) + '</b> ' + escNb(text.replace(/^\S+\s/, ''))
      : escNb(text);
    if (fromUser) announce(sayOrder && r.list.length && r.sort !== 'cocok' ? H.t('{count}, urut {order}', { count: text, order: inSentence(sortLabel(r.sort)) }) : text);
    else el.live.textContent = text;
    if (el.head) el.head.hidden = !r.list.length; // the empty state carries its own title + reset
    if (el.reset) el.reset.hidden = !(r.q || state.kat);

    if (!r.list.length) el.results.innerHTML = emptyHTML(r);
    else if (state.view === 'tabel') el.results.innerHTML = tableHTML(r.list, r.q, r.sort);
    else el.results.innerHTML = cardsHTML(r.list, r.q);

    if (fk) {
      var again = el.results.querySelector('[data-fk="' + fk + '"]');
      if (again) again.focus();
    }
    updateTableScroll();
    updateTitle(r.q);
    syncURL();
    if (fromUser) keepResultsInView();
  }

  /* ------------------------------------------------------------------ */
  /* Interaction                                                          */
  /* ------------------------------------------------------------------ */
  function syncSearchBox() { el.search.classList.toggle('has-value', !!el.input.value); }

  function setQuery(v) {
    state.q = String(v || '').slice(0, 80);
    if (el.input.value !== state.q) el.input.value = state.q;
    syncSearchBox();
    render(true);
  }

  function reset() {
    state.q = '';
    state.kat = '';
    state.sort = null;
    el.input.value = '';
    syncSearchBox();
    render(true);
    el.input.focus();
  }

  /* a double-click on "+" that lands its second click on the new dialog's backdrop is ignored by core's
     dialog (detail >= 2 or within 400 ms of opening), so no page-level guard is needed here */
  function openAdd(id) {
    var f = has(byId, id) ? byId[id] : null;
    if (!f) { H.ui.toast(H.t('Makanan ini tidak ditemukan lagi. Muat ulang halaman, lalu coba lagi.')); return; }
    H.ui.addToJournal({ food: f });
  }

  function bind() {
    el.form.addEventListener('submit', function (e) {
      e.preventDefault();
      // on touch screens the "Cari" key should reveal the results, not keep the keyboard up
      if (window.matchMedia && matchMedia('(hover: none)').matches) el.input.blur();
    });
    el.input.addEventListener('input', function () { setQuery(el.input.value); });
    el.input.addEventListener('blur', flushURL);
    window.addEventListener('pagehide', flushURL);
    el.input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && el.input.value) { e.preventDefault(); setQuery(''); }
    });
    el.clear.addEventListener('click', function () { setQuery(''); el.input.focus(); });

    el.cats.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kat]');
      if (!b) return;
      var id = b.getAttribute('data-kat');
      state.kat = id && id === state.kat ? '' : id; // pressing the active chip again shows everything
      render(true);
    });

    el.sort.addEventListener('change', function () { setSort(el.sort.value); render(true); });

    H.$$('input[name="per"]', el.form).forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) return;
        state.per = radio.value === '100' ? '100' : 'porsi';
        render(true);
      });
    });
    H.$$('input[name="tampilan"]', el.form).forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) return;
        state.view = radio.value === 'tabel' ? 'tabel' : 'kartu';
        render(true);
      });
    });

    if (el.reset) el.reset.addEventListener('click', reset);

    el.results.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t || !el.results.contains(t)) return;
      if (t.hasAttribute('data-add')) openAdd(t.getAttribute('data-add'));
      else if (t.hasAttribute('data-sort-col')) {
        var col = t.getAttribute('data-sort-col');
        var pair = has(COLUMN_SORTS, col) ? COLUMN_SORTS[col] : null;
        if (!pair) return;
        var cur = currentSort();
        // first click sorts ascending; clicking the sorted column again flips it
        setSort(cur === pair[0] ? pair[1] : pair[0]);
        render(true, true);
      } else if (t.hasAttribute('data-allcats')) {
        state.kat = '';
        render(true);
        // the button is gone; land on the chip that now says what changed (no phone keyboard popping up)
        var all = H.$('[data-kat=""]', el.cats);
        if (all) all.focus();
      } else if (t.hasAttribute('data-reset')) reset();
      else if (t.hasAttribute('data-reload')) location.reload();
    });

    window.addEventListener('resize', H.debounce(updateTableScroll, 150));
  }

  /* toolbar gets a hairline + shadow only while it is stuck under the header
     (a scroll check rather than IntersectionObserver, whose rootMargin is ignored inside iframes) */
  var sticky = false, sentinel = null;
  function isStuck() {
    return !!(sticky && sentinel && sentinel.getBoundingClientRect().top < headerH);
  }
  function watchStuck() {
    sentinel = document.createElement('div');
    sentinel.className = 'kt-sentinel';
    sentinel.setAttribute('aria-hidden', 'true');
    el.bar.parentNode.insertBefore(sentinel, el.bar);
    function check() {
      var stuck = isStuck();
      if (stuck !== el.bar.classList.contains('is-stuck')) el.bar.classList.toggle('is-stuck', stuck);
    }
    function measure() {
      sticky = getComputedStyle(el.bar).position === 'sticky';
      // keyboard focus scrolled into view must land below the stuck toolbar, not under it
      document.documentElement.style.scrollPaddingTop = sticky ? Math.ceil(headerH + el.bar.offsetHeight + 16) + 'px' : '';
      check();
    }
    // scroll events already arrive once per frame; the check is one rect read
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', H.debounce(measure, 150));
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                                 */
  /* ------------------------------------------------------------------ */
  function readURL() {
    state.q = String(H.param('q') || '').slice(0, 80);
    var kat = H.param('kat');
    state.kat = has(catTotals, kat) && H.CATEGORIES.some(function (c) { return c.id === kat; }) ? kat : '';
    var urut = H.param('urut');
    setSort(has(SORTS, urut) ? urut : null);
    state.per = H.param('per') === '100' ? '100' : 'porsi';
    state.view = H.param('tampilan') === 'tabel' ? 'tabel' : 'kartu';
  }

  function init() {
    el.form = H.$('[data-form]');
    el.bar = H.$('[data-bar]');
    el.search = H.$('[data-search]');
    el.input = H.$('#kt-q');
    el.clear = H.$('[data-clear]');
    el.sort = H.$('[data-sort]');
    el.cats = H.$('[data-cats]');
    el.section = H.$('[data-results-section]');
    el.results = H.$('[data-results]');
    el.head = H.$('[data-results-head]');
    el.count = H.$('[data-count]');
    el.live = H.$('[data-live]');
    el.reset = H.$('[data-reset]');
    if (!el.form || !el.bar || !el.search || !el.input || !el.clear || !el.sort || !el.cats ||
      !el.section || !el.results || !el.count || !el.live) return;

    var hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h'));
    if (hh > 0) headerH = hh;

    (Array.isArray(H.foods) ? H.foods : []).forEach(function (f) {
      if (!isValid(f) || byId[f.id]) return;
      byId[f.id] = f;
      foods.push(f);
      catTotals[f.category] = (catTotals[f.category] || 0) + 1;
    });

    // the real count; without data the static lead stays and the empty state explains what went wrong
    var lead = H.$('[data-lead]');
    if (lead && foods.length) {
      lead.innerHTML = H.t('{n}&nbsp;makanan dan minuman <span class="nw">sehari-hari</span>, lengkap dengan karbohidrat, protein, dan lemaknya. ' +
        'Angkanya untuk satu porsi yang umum disantap, dan takarannya bisa kamu ubah di halaman detail.', { n: H.fmt(foods.length) });
    }

    buildChips();
    readURL();
    el.input.value = state.q;
    syncSearchBox();
    H.$('#kt-per-' + (per100() ? '100' : 'porsi')).checked = true;
    H.$('#kt-view-' + state.view).checked = true;

    bind();
    render(false);
    watchStuck();

    // keep the active category chip in view, centred, in the horizontally scrolling row (mobile)
    var active = H.$('[data-kat][aria-pressed="true"]', el.cats);
    if (active && el.cats.scrollWidth > el.cats.clientWidth) {
      var ar = active.getBoundingClientRect(), cr = el.cats.getBoundingClientRect();
      el.cats.scrollLeft += ar.left - cr.left - (cr.width - ar.width) / 2;
    }

    if (H.param('fokus') === '1') {
      el.input.focus();
      el.input.select();
    }
  }

  H.ready(init);
})();
