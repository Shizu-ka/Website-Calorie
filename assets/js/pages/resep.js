/* Hi!Cal v2 — recipe list (resep.html) */
(function () {
  'use strict';
  var H = window.HiCal;
  var EN = !!H && H.lang === 'en';

  /* ids and URL values stay Indonesian in both languages; labels go through H.t when shown */
  var LEVELS = [
    { id: '', label: 'Semua' },
    { id: 'mudah', label: 'Mudah' },
    { id: 'sedang', label: 'Sedang' },
    { id: 'menantang', label: 'Menantang' }
  ];
  var SORTS = [
    { id: 'pilihan', label: 'Pilihan kami' },
    { id: 'waktu', label: 'Waktu tersingkat' },
    { id: 'kalori', label: 'Kalori terendah' },
    { id: 'nama', label: 'Nama A–Z' }
  ];
  var QUICK = 60;
  var MAX_Q = 80;
  /* empty-state examples: words that really find recipes in the page language */
  var EXAMPLES = EN ? ['tempeh', 'coconut milk', 'chicken'] : ['tempe', 'santan', 'ayam'];
  /* filler words people type around ingredients ("tempe dan tahu", "resep ayam"); English search
     also understands Indonesian words, so English adds its own fillers to the Indonesian ones */
  var STOP = { dan: 1, atau: 1, dengan: 1, yang: 1, pakai: 1, untuk: 1, resep: 1 };
  if (EN) ['and', 'or', 'with', 'the', 'a', 'an', 'of', 'for', 'using', 'recipe', 'recipes'].forEach(function (w) { STOP[w] = 1; });
  var ALL = [];
  var state = { q: '', level: '', cepat: false, urut: 'pilihan' };
  var el = {};

  /* ------------------------------------------------------------------ */
  /* Data helpers (defensive: recipes may miss optional fields)           */
  /* ------------------------------------------------------------------ */
  function isValid(r) { return !!(r && typeof r === 'object' && r.id && r.title); }
  function positive(v) { v = Number(v); return isFinite(v) && v > 0 ? v : 0; }
  /** total minutes, 0 when unknown */
  function totalMinutes(r) { return positive(r.prepMinutes) + positive(r.cookMinutes); }
  function isQuick(r) { var t = totalMinutes(r); return t > 0 && t <= QUICK; }
  function servingsOf(r) { return positive(r.servings) || null; }
  function kcalOf(r) {
    var v = r.perServing && r.perServing.kcal;
    if (v == null || v === '') return null;
    v = Number(v);
    return isFinite(v) && v >= 0 ? v : null;
  }
  function levelOf(r) { return H.norm(r.difficulty); }
  function levelLabel(id) {
    var l = LEVELS.find(function (x) { return x.id === id; });
    return l ? H.t(l.label) : '';
  }
  /** counts in the page's number format (Indonesian keeps the plain digits it always showed) */
  function num(n) { return EN ? H.fmt(n) : String(n); }
  function eachIngredient(r, fn) {
    (Array.isArray(r.ingredientGroups) ? r.ingredientGroups : []).forEach(function (g) {
      (g && Array.isArray(g.items) ? g.items : []).forEach(function (it) { if (it && it.name) fn(it); });
    });
  }
  function tokensOf(q) { return H.norm(q).split(' ').filter(function (t) { return t && !STOP[t]; }); }
  /** two example ingredients for an empty state, skipping any the query already tried */
  function examplesFor(q) {
    var t = tokensOf(q);
    return EXAMPLES.filter(function (w) {
      return !t.some(function (x) { return x === w || w.indexOf(x) === 0 || x.indexOf(w) === 0; });
    }).slice(0, 2);
  }

  /* ------------------------------------------------------------------ */
  /* Why did a recipe match? Uses core's scorer (H.scoreText) so a card  */
  /* can say "Pakai: tempe" when the hit came from an ingredient.        */
  /* ------------------------------------------------------------------ */
  /**
   * ingredients that explain the match ({name, alt}), or null when the title / region / tags matched as
   * well or better. English also scores the Indonesian names (core's search finds both languages); `alt`
   * is the Indonesian ingredient name when that is what matched ("santan" → coconut milk), else null.
   */
  function ingredientHits(r, query) {
    var q = H.norm(query);
    if (!q) return null;
    var tokens = q.split(' ');
    // a literal hit inside a word scores 74 here (core's ranking uses 52): in a hint it must
    // outrank a one-letter typo (54), so "aram" names "garam", not "telur ayam"
    var score = function (text) { return H.scoreText(q, tokens, text, 74); };
    var other = score(r.title);
    other = Math.max(other, score(r.region || '') * 0.6);
    (Array.isArray(r.tags) ? r.tags : []).forEach(function (t) { other = Math.max(other, score(t) * 0.8); });
    if (EN) {
      // the Indonesian title, region and tags, weighted as in core's H.searchRecipes
      other = Math.max(other, score(r.titleId || '') * 0.96, score(r.regionId || '') * 0.6);
      (Array.isArray(r.tagsId) ? r.tagsId : []).forEach(function (t) { other = Math.max(other, score(t) * 0.8); });
    }
    var hits = [], seen = {}, best = 0;
    eachIngredient(r, function (it) {
      var sn = score(it.name), si = EN && it.nameId && it.nameId !== it.name ? score(it.nameId) : 0;
      var s = Math.max(sn, si) * 0.5;
      if (s <= 0) return;
      var alt = si > sn ? it.nameId : null;
      var key = H.norm(it.name);
      if (seen[key] != null) {
        var h = hits[seen[key]];
        if (s > h.s) { h.s = s; h.alt = alt; }
      } else { seen[key] = hits.length; hits.push({ name: it.name, alt: alt, s: s }); }
      if (s > best) best = s;
    });
    if (!hits.length || other >= best) return null;
    // only the strongest matches (a fuzzy "asam" shouldn't ride along with an exact "ayam"),
    // strongest first, recipe order among equals
    return hits
      .map(function (h, i) { h.i = i; return h; })
      .filter(function (h) { return h.s >= best * 0.8; })
      .sort(function (a, b) { return b.s - a.s || a.i - b.i; })
      .map(function (h) { return { name: h.name, alt: h.alt }; });
  }
  /** hints for a recipe found word by word ("telur tempe"): the ingredients behind each word */
  function tokenHits(r, tokens) {
    var out = [], seen = {};
    tokens.forEach(function (t) {
      (ingredientHits(r, t) || []).forEach(function (h) {
        var k = H.norm(h.name);
        if (!seen[k]) { seen[k] = 1; out.push(h); }
      });
    });
    return out.length ? out : null;
  }
  /** escape `text`, wrapping the first occurrence of each search word in <mark> */
  function markTerms(text, terms) {
    var s = String(text == null ? '' : text), low = s.toLowerCase(), ranges = [];
    terms.forEach(function (t) {
      var i = t ? low.indexOf(t) : -1;
      if (i > -1) ranges.push([i, i + t.length]);
    });
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var html = '', pos = 0;
    ranges.forEach(function (rg) {
      if (rg[0] < pos) return; // overlapping words: keep the first
      html += H.esc(s.slice(pos, rg[0])) + '<mark>' + H.esc(s.slice(rg[0], rg[1])) + '</mark>';
      pos = rg[1];
    });
    return html + H.esc(s.slice(pos));
  }

  /* ------------------------------------------------------------------ */
  /* Search + filter + sort                                              */
  /* ------------------------------------------------------------------ */
  function plainSearch(q) {
    var nq = H.norm(q);
    return ALL.filter(function (r) {
      var hay = [r.title, r.region].concat(Array.isArray(r.tags) ? r.tags : []);
      // English also searches the Indonesian title, region, tags and ingredient names
      if (EN) hay = hay.concat([r.titleId, r.regionId], Array.isArray(r.tagsId) ? r.tagsId : []);
      eachIngredient(r, function (it) { hay.push(it.name); if (EN && it.nameId) hay.push(it.nameId); });
      return H.norm(hay.join(' ')).indexOf(nq) > -1;
    }).map(function (r) { return { item: r, score: 1 }; });
  }
  /* In core's ranking an ingredient field counts half: a typo-level ingredient hit scores at
     most (30 + 40 × 0.6) × 0.5 = 27 and a hit inside a word ("ayam" in "bayam") 52 × 0.5 = 26,
     so both fall below 28. When the query clearly matches something (≥ 28), drop those weak
     hits ("ayam" → "asam kandis"); otherwise keep them, so "tmpe" still finds tempe.
     Recipes that matched only by a typo are already dropped by core (dropFuzzy) whenever
     another recipe really contains the words. */
  var STRONG = 28;
  /* English ingredient names put the describing words first ("thick coconut milk", "short bean
     sprouts"), so a phrase that starts at a word inside the name is a real match. Core scores it as a
     hit inside a word (52 × 0.5 = 26, below STRONG), which would drop Gado-gado from "coconut milk";
     count it like a word match instead (84 × 0.5 = 42), as "santan" in "santan kental" already is.
     Indonesian names lead with the noun, so Indonesian ranking is left as it is. */
  var PHRASE = 42;
  function phraseHit(r, nq) {
    var hit = false;
    eachIngredient(r, function (it) { if (!hit && (' ' + H.norm(it.name)).indexOf(' ' + nq) > -1) hit = true; });
    return hit;
  }
  function rankQuery(q) {
    var res;
    try { res = H.searchRecipes(q) || []; } catch (e) { res = plainSearch(q); }
    if (!Array.isArray(res)) res = [];
    res = res.filter(function (x) { return x && isValid(x.item); });
    var nq = H.norm(q);
    if (EN && nq.indexOf(' ') > -1) {
      res.forEach(function (x) { if (x.score < PHRASE && phraseHit(x.item, nq)) x.score = PHRASE; });
      res.sort(function (a, b) { return b.score - a.score; }); // stable: core's order among equals
    }
    if (res.some(function (x) { return x.score >= STRONG; })) {
      res = res.filter(function (x) { return x.score >= STRONG; });
    }
    return res;
  }
  /**
   * Core scores each field on its own, so "telur tempe" finds nothing: no single ingredient
   * is called that. When the whole query finds nothing, look the words up one by one and
   * keep the recipes that match every word (filler words like "dan" are skipped).
   * Results found that way carry `tokens`, so the card can name each matched ingredient.
   */
  function searchAll(q) {
    var res = rankQuery(q);
    if (res.length) return res;
    var tokens = tokensOf(q);
    if (!tokens.length || tokens.join(' ') === H.norm(q) && tokens.length === 1) return res;
    if (tokens.length === 1) {
      // only one real word left ("resep ayam" → "ayam")
      return rankQuery(tokens[0]).map(function (x) { return { item: x.item, score: x.score, tokens: tokens }; });
    }
    var acc = null;
    tokens.forEach(function (t) {
      var found = {};
      rankQuery(t).forEach(function (x) { found[String(x.item.id)] = x; });
      if (!acc) { acc = found; return; }
      Object.keys(acc).forEach(function (k) {
        if (found[k]) acc[k] = { item: acc[k].item, score: Math.min(acc[k].score, found[k].score) };
        else delete acc[k];
      });
    });
    return Object.keys(acc || {}).map(function (k) { return { item: acc[k].item, score: acc[k].score, tokens: tokens }; })
      .sort(function (a, b) { return b.score - a.score || String(a.item.title).localeCompare(String(b.item.title), H.lang); });
  }

  function compute() {
    var q = state.q.trim();
    var found = q ? searchAll(q) : ALL.map(function (r) { return { item: r }; });
    var base = found.map(function (x) { return x.item; });
    var order = {}, hints = {};
    found.forEach(function (x, i) {
      var id = String(x.item.id);
      order[id] = i;
      if (q) hints[id] = x.tokens ? tokenHits(x.item, x.tokens) : ingredientHits(x.item, q);
    });
    function pos(r) { return order[String(r.id)]; }
    function byTime(r) { return !state.cepat || isQuick(r); }
    function byLevel(r) { return !state.level || levelOf(r) === state.level; }

    var counts = {};
    LEVELS.forEach(function (l) {
      counts[l.id] = base.filter(function (r) { return byTime(r) && (!l.id || levelOf(r) === l.id); }).length;
    });
    var quickCount = base.filter(function (r) { return byLevel(r) && isQuick(r); }).length;

    var list = base.filter(function (r) { return byTime(r) && byLevel(r); });
    var cmp = {
      // "Pilihan kami": editorial order, or relevance while searching
      pilihan: function (a, b) { return pos(a) - pos(b); },
      waktu: function (a, b) {
        var ta = totalMinutes(a) || Infinity, tb = totalMinutes(b) || Infinity; // unknown time last
        return (ta === tb ? 0 : ta < tb ? -1 : 1) || pos(a) - pos(b);
      },
      kalori: function (a, b) {
        var ka = kcalOf(a), kb = kcalOf(b);
        if (ka == null && kb == null) return pos(a) - pos(b);
        if (ka == null) return 1;
        if (kb == null) return -1;
        return ka - kb || pos(a) - pos(b);
      },
      nama: function (a, b) { return String(a.title).localeCompare(String(b.title), H.lang) || pos(a) - pos(b); }
    }[state.urut] || null;
    if (cmp) list.sort(cmp);
    return { list: list, counts: counts, quickCount: quickCount, hints: hints };
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */
  /** core's "1 jam 30 mnt" with the numbers set in the display face */
  function numTime(m) {
    return H.fmtMinutes(m).replace(/\d+/g, '<span class="num">$&</span>');
  }

  function media(r, opts) {
    return H.ui.recipeMedia(r, opts);
  }

  function metaLine(r) {
    // difficulty is an Indonesian id ("Sedang"): only its label is translated, as on core's cards
    var diff = r.difficulty && typeof r.difficulty !== 'object' ? H.t(String(r.difficulty)) : r.difficulty;
    return [r.region, diff].filter(function (v) { return v && typeof v !== 'object'; }).map(H.esc).join(' · ');
  }

  function hasTerm(text, terms) {
    var low = String(text == null ? '' : text).toLowerCase();
    return terms.some(function (t) { return t && low.indexOf(t) > -1; });
  }
  /** one hinted ingredient; in English the Indonesian name follows when only it holds the search word ("coconut milk (santan)") */
  function hintName(h, terms) {
    var html = markTerms(h.name, terms);
    if (h.alt && hasTerm(h.alt, terms) && !hasTerm(h.name, terms)) html += ' (<span lang="id">' + markTerms(h.alt, terms) + '</span>)';
    return html;
  }
  /** core's recipe card, plus the "Pakai: …" ingredient hint under the title */
  function card(r, hits) {
    var hint = '';
    if (hits && hits.length) {
      var terms = tokensOf(state.q);
      if (!terms.length) terms = H.norm(state.q).split(' ');
      var shown = hits.slice(0, 2), more = hits.length - shown.length;
      hint = '<p class="badge badge--kunyit rcard__hint">' + H.ui.icon('utensils') +
        '<span>' + H.t('Pakai: {list}', { list: shown.map(function (h) { return hintName(h, terms); }).join(', ') }) +
        (more > 0 ? ' <span aria-hidden="true">+' + more + '</span><span class="visually-hidden">' + H.t('dan {n} bahan lain', { n: more }) + '</span>' : '') +
        '</span></p>';
    }
    return H.ui.recipeCard(r, { hint: hint });
  }

  function dayOfYear(d) {
    var start = Date.UTC(d.getFullYear(), 0, 1);
    var now = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((now - start) / 864e5);
  }
  /** rotating pick by day of year, photos first */
  function pickFeatured() {
    var withPhoto = ALL.filter(function (r) { return H.ui.hasImage(r.image); });
    var pool = withPhoto.length ? withPhoto : ALL;
    if (!pool.length) return null;
    return pool[dayOfYear(new Date()) % pool.length];
  }

  function renderFeatured() {
    var sec = H.$('[data-featured-section]');
    var host = H.$('[data-featured]');
    if (!sec || !host) return;
    var r = pickFeatured();
    if (!r) { sec.hidden = true; return; }
    var kcal = kcalOf(r), mins = totalMinutes(r), serv = servingsOf(r);
    var meta = metaLine(r);
    var facts = (mins ? '<div><dt class="eyebrow">' + H.t('Total waktu') + '</dt><dd>' + numTime(mins) + '</dd></div>' : '') +
      (serv ? '<div><dt class="eyebrow">' + H.t('Untuk') + '</dt><dd>' + H.t('<span class="num">{n}</span> porsi', { n: H.fmt(serv) }) + '</dd></div>' : '') +
      (kcal != null ? '<div><dt class="eyebrow">' + H.t('Per porsi') + '</dt><dd><span class="num">' + H.fmt(kcal) + '</span> ' + H.t('kkal') + '</dd></div>' : '');
    var idTitle = H.i18n.idLangAttr(r.title, r.titleId); // English page, dish name left in Indonesian
    var intro = typeof r.intro === 'string' && r.intro ? r.intro : (typeof r.blurb === 'string' ? r.blurb : '');
    host.innerHTML = '<article class="feature">' +
      '<div class="feature__media">' + media(r, { eager: true, alt: '' }) + '</div>' +
      '<div class="feature__body">' +
      '<p class="feature__kicker"><span class="badge badge--kunyit" id="feature-kicker">' + H.t('Pilihan hari ini') + '</span>' +
      (meta ? '<span class="eyebrow">' + meta + '</span>' : '') + '</p>' +
      '<h2 class="display feature__title" id="feature-title"' + idTitle + '>' + H.esc(r.title) + '</h2>' +
      (intro ? '<p class="feature__intro">' + H.esc(intro) + '</p>' : '') +
      (facts ? '<dl class="feature__facts">' + facts + '</dl>' : '') +
      '<a class="link-arrow feature__link" href="masak.html?id=' + encodeURIComponent(r.id) + '">' + H.t('Lihat resep') +
      '<span class="visually-hidden"' + idTitle + '> ' + H.esc(r.title) + '</span> ' + H.ui.icon('arrow-right') + '</a>' +
      '</div></article>';
  }

  function buildControls() {
    // spoken after each chip's count ("Mudah 3 resep"); English picks recipe / recipes in render()
    var unit = '<span class="visually-hidden"> ' + H.t('resep', { n: 2 }, 'chip') + '</span>';
    el.levels.innerHTML = LEVELS.map(function (l) {
      return '<button type="button" class="chip" data-level="' + l.id + '" aria-pressed="false">' + H.t(l.label) +
        ' <span class="chip__count" data-count-for="' + l.id + '"></span>' + unit + '</button>';
    }).join('');
    el.quickHost.innerHTML = '<button type="button" class="chip" data-quick aria-pressed="false">' + H.ui.icon('clock', 'chip__icon') +
      '<span aria-hidden="true">≤</span><span class="visually-hidden">' + H.t('Paling lama') + '</span> ' + H.t('{m} mnt', { m: QUICK }) +
      ' <span class="chip__count" data-quick-count></span>' + unit + '</button>';
    el.quick = H.$('[data-quick]', el.quickHost);
    el.sort.innerHTML = SORTS.map(function (s) {
      return '<option value="' + s.id + '">' + H.esc(H.t(s.label)) + '</option>';
    }).join('');
  }

  function hasFilters() { return !!(state.q.trim() || state.level || state.cepat); }

  function countText(n) {
    var q = state.q.trim();
    var total = ALL.length;
    var v = { n: num(n), total: num(total), q: H.esc(q) };
    if (!hasFilters()) return H.t('<b class="tnum">{n}</b> resep', v);
    if (!n) return q ? H.t('Tidak ada resep yang cocok untuk “{q}”', v) : H.t('Tidak ada resep yang cocok');
    var parts = [];
    if (state.level) parts.push(H.t('tingkat {level}', { level: levelLabel(state.level).toLowerCase() }));
    if (state.cepat) parts.push(H.t('paling lama {n} mnt', { n: QUICK }));
    var head = n < total
      ? (q ? H.t('<b class="tnum">{n}</b> dari {total} resep untuk “{q}”', v) : H.t('<b class="tnum">{n}</b> dari {total} resep', v))
      : (q ? H.t('<b class="tnum">{n}</b> resep untuk “{q}”', v) : H.t('<b class="tnum">{n}</b> resep', v));
    return head + (parts.length ? ', ' + parts.join(', ') : '');
  }

  function emptyText() {
    var q = state.q.trim();
    var filters = state.level || state.cepat;
    var picks = examplesFor(q);
    var ex = picks.length > 1 ? H.t(', misalnya nama bahan seperti “{a}” atau “{b}”', { a: picks[0], b: picks[1] })
      : picks.length ? H.t(', misalnya nama bahan seperti “{a}”', { a: picks[0] }) : '';
    var v = { q: H.esc(q), ex: ex, n: QUICK, a: EXAMPLES[0], b: EXAMPLES[1] };
    if (q && filters) return H.t('Tidak ada resep untuk “{q}” dengan filter yang kamu pilih. Coba kata lain{ex}, atau hapus filter untuk melihat semua resep.', v);
    if (q && tokensOf(q).length > 1) return H.t('Belum ada resep yang memakai semua kata di “{q}”. Coba satu bahan saja, misalnya “{a}” atau “{b}”.', v);
    if (q) return H.t('Belum ada resep atau bahan bernama “{q}”. Coba kata lain{ex}.', v);
    v.level = state.level ? levelLabel(state.level).toLowerCase() : '';
    if (state.cepat) {
      return state.level ? H.t('Belum ada resep {level} yang selesai dalam {n} menit. Hapus filter untuk melihat semua resep.', v)
        : H.t('Belum ada resep yang selesai dalam {n} menit. Hapus filter untuk melihat semua resep.', v);
    }
    return state.level ? H.t('Belum ada resep {level} di sini. Hapus filter untuk melihat semua resep.', v)
      : H.t('Belum ada resep di sini. Hapus filter untuk melihat semua resep.');
  }

  /* live count: while typing, wait for a pause so screen readers aren't flooded; any other
     update cancels the pending one, so a stale "typing" count can never overwrite it */
  var countTimer = 0;
  function setCount(html, delay) {
    clearTimeout(countTimer);
    if (delay) countTimer = setTimeout(function () { el.count.innerHTML = html; }, delay);
    else el.count.innerHTML = html;
  }

  /* URL: debounced while typing, flushed when the search loses focus or the page is left */
  var urlTimer = 0;
  function syncUrl() {
    clearTimeout(urlTimer);
    urlTimer = 0;
    H.setParams({
      q: state.q.trim() || null,
      level: state.level || null,
      cepat: state.cepat ? '1' : null,
      urut: state.urut !== 'pilihan' ? state.urut : null
    });
  }
  function syncUrlSoon() { clearTimeout(urlTimer); urlTimer = setTimeout(syncUrl, 300); }
  function flushUrl() { if (urlTimer) syncUrl(); }

  /** English: the spoken word after a chip's count follows it ("1 recipe", "3 recipes"); Indonesian never changes */
  function chipUnit(chip, n) {
    var u = EN && chip.lastElementChild;
    if (u && u.classList.contains('visually-hidden')) u.textContent = ' ' + H.t('resep', { n: n == null ? 2 : n }, 'chip');
  }

  /** opts.typing: debounce the live count so screen readers aren't flooded while typing */
  function render(opts) {
    opts = opts || {};
    var res = compute();

    el.results.innerHTML = res.list.map(function (r) { return card(r, res.hints[String(r.id)]); }).join('');
    el.results.hidden = !res.list.length;

    var noData = !ALL.length;
    el.empty.hidden = !!res.list.length;
    if (!res.list.length) {
      H.$('.empty__title', el.empty).textContent = noData ? H.t('Resep belum tersedia') : H.t('Belum ada resep yang cocok');
      el.emptyText.innerHTML = noData ? H.t('Daftar resep gagal dimuat. Muat ulang halaman ini untuk mencoba lagi.') : emptyText();
      H.$('[data-reset]', el.empty).hidden = noData || !hasFilters();
    }

    H.$$('[data-level]', el.levels).forEach(function (b) {
      var id = b.getAttribute('data-level');
      b.setAttribute('aria-pressed', id === state.level ? 'true' : 'false');
      var c = H.$('[data-count-for]', b);
      if (c) c.textContent = res.counts[id] != null ? res.counts[id] : '';
      chipUnit(b, res.counts[id]);
    });
    el.quick.setAttribute('aria-pressed', state.cepat ? 'true' : 'false');
    H.$('[data-quick-count]', el.quick).textContent = res.quickCount;
    chipUnit(el.quick, res.quickCount);
    el.sort.value = state.urut;

    el.barReset.hidden = !hasFilters() || !res.list.length;
    // the empty-state card says it visually; keep the count for screen readers only
    el.count.classList.toggle('visually-hidden', !res.list.length);
    if (el.bar) el.bar.classList.toggle('is-empty', !res.list.length);
    el.form.classList.toggle('has-value', !!state.q);

    setCount(noData ? H.t('Belum ada resep') : countText(res.list.length), opts.typing ? 350 : 0);
  }

  function setQuery(v, typing) {
    state.q = String(v || '').slice(0, MAX_Q);
    render({ typing: typing });
    if (typing) syncUrlSoon(); else syncUrl();
  }

  function reset() {
    state.q = ''; state.level = ''; state.cepat = false;
    el.input.value = '';
    render();
    syncUrl();
    el.input.focus();
  }

  var PARAMS = ['q', 'level', 'cepat', 'urut'];
  function readParams() {
    state.q = String(H.param('q') || '').slice(0, MAX_Q);
    var lv = H.norm(H.param('level') || '');
    state.level = LEVELS.some(function (l) { return l.id && l.id === lv; }) ? lv : '';
    state.cepat = H.param('cepat') === '1';
    var u = H.norm(H.param('urut') || '');
    state.urut = SORTS.some(function (s) { return s.id === u; }) ? u : 'pilihan';
  }

  function bind() {
    el.input.addEventListener('input', function () { setQuery(el.input.value, true); });
    el.input.addEventListener('blur', flushUrl);
    window.addEventListener('pagehide', flushUrl);
    el.input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && el.input.value) { e.preventDefault(); el.input.value = ''; setQuery('', false); }
    });
    el.form.addEventListener('submit', function (e) {
      e.preventDefault();
      setQuery(el.input.value, false);
      // on touch screens, close the keyboard so the results are visible
      if (window.matchMedia && matchMedia('(hover: none)').matches) el.input.blur();
    });
    el.clear.addEventListener('click', function () {
      el.input.value = '';
      setQuery('', false);
      el.input.focus();
    });
    el.levels.addEventListener('click', function (e) {
      var b = e.target.closest('[data-level]');
      if (!b) return;
      var id = b.getAttribute('data-level');
      state.level = id && state.level === id ? '' : id;
      render();
      syncUrl();
    });
    el.quick.addEventListener('click', function () {
      state.cepat = !state.cepat;
      render();
      syncUrl();
    });
    el.sort.addEventListener('change', function () {
      state.urut = SORTS.some(function (s) { return s.id === el.sort.value; }) ? el.sort.value : 'pilihan';
      render();
      syncUrl();
    });
    H.$$('[data-reset]').forEach(function (b) { b.addEventListener('click', reset); });
  }

  function init() {
    ALL = (Array.isArray(H.recipes) ? H.recipes : []).filter(isValid);
    el.form = H.$('[data-finder-form]');
    el.input = H.$('#resep-q');
    el.clear = H.$('.search__clear', el.form);
    el.levels = H.$('[data-levels]');
    el.quickHost = H.$('[data-quick-host]');
    el.sort = H.$('[data-sort]');
    el.count = H.$('[data-count]');
    el.bar = H.$('.results-bar');
    el.barReset = H.$('.results-bar [data-reset]');
    el.results = H.$('[data-results]');
    el.empty = H.$('[data-empty]');
    el.emptyText = H.$('[data-empty-text]');
    if (!el.form || !el.input || !el.results || !el.levels || !el.quickHost || !el.sort || !el.count || !el.empty) return;

    renderFeatured();
    buildControls();
    readParams();
    el.input.value = state.q;
    if (!ALL.length) {
      // nothing to search or filter: keep only the explanation
      H.$$('[data-finder], [data-finder-hint]').forEach(function (n) { n.hidden = true; });
    }
    bind();
    render();
    // tidy the address bar: drop invalid values, lower-case the level, keep unrelated params
    if (PARAMS.some(function (k) { return H.param(k) != null; })) syncUrl();
  }

  if (H && H.ready) H.ready(init);
})();
