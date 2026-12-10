/* Hi!Cal v2 — food detail page (makanan.html?id=<foodId>&g=<grams>&vs=<foodId>) */
(function () {
  'use strict';
  var H = window.HiCal;

  var MIN_G = 1;
  var MAX_G = H.LIMITS.grams;   // the same limit as the add-to-journal sheet and the jurnal editor
  /* every string goes through H.t: the key is the exact Indonesian text (English in i18n/en-makanan.js) */
  var MACRO_NAMES = { carbs: 'karbohidrat', protein: 'protein', fat: 'lemak' };
  /* alt text describes what is actually in each photo (H.t at render time) */
  var ALT = {
    'ayam-bakar': 'Sepiring ayam bakar kecap yang mengilap, dengan irisan jeruk nipis, tomat ceri, dan daun peterseli',
    'gado-gado': 'Sepiring gado-gado: sayuran rebus, tahu, telur, dan kerupuk yang disiram saus kacang',
    'mi-kuah-sapi': 'Semangkuk mi kuah dengan potongan daging sapi, sawi hijau, dan acar',
    pizza: 'Pizza utuh dengan taburan keju, sosis, jamur, zaitun hitam, paprika hijau, dan jagung',
    rendang: 'Rendang sapi berbumbu cokelat kemerahan di mangkuk putih, dihias daun jeruk'
  };

  var S = {};      // page state
  var el = {};     // element cache

  /* ------------------------------------------------------------------ */
  /* helpers                                                             */
  /* ------------------------------------------------------------------ */
  function num(v) { var n = Number(v); return isFinite(n) ? n : NaN; }
  function lcFirst(s) { s = String(s || ''); return s.charAt(0).toLowerCase() + s.slice(1); }
  /** a food name inside a sentence: lower-case first letter, except English names that open with a proper
      adjective ("Indonesian fried chicken") or an acronym */
  function lcName(s) {
    s = String(s || '');
    if (H.lang === 'en' && (/^(Indonesian|Chinese|Javanese|Balinese|Sundanese|Padang|Betawi|Manado|Thai|Japanese|Korean|Indian|American|English|French|Italian)\b/.test(s) || /^.[A-Z]/.test(s))) return s;
    return lcFirst(s);
  }
  /** escaped food name; an English page marks a name still in Indonesian with lang="id" */
  function nameHTML(f, lower) {
    var n = lower ? lcName(f.name) : f.name, a = H.i18n.idLangAttr(f.name, f.nameId);
    return a ? '<span' + a + '>' + H.esc(n) + '</span>' : H.esc(n);
  }
  var KK = H.t('kkal');
  /** "{n} gram" / "{n} mililiter" for the slider's aria-valuetext (English: "1 gram", "80 grams") */
  function unitWords(n) { return H.t(S.unit === 'ml' ? '{n} mililiter' : '{n} gram', { n: n }); }
  function portionKcal(f) {
    var k = num(f && f.per100 && f.per100.kcal), g = num(f && f.portion && f.portion.grams);
    return k >= 0 && g > 0 ? (k * g) / 100 : NaN;
  }
  function validFood(f) {
    return !!(f && f.per100 && f.portion && num(f.portion.grams) > 0 && num(f.per100.kcal) >= 0);
  }
  function arrow() { return H.ui.icon('arrow-right'); }
  function fmtPct(p) {
    if (!(p > 0)) return '0';
    if (p < 1) return '&lt;1';
    return H.fmt(p);
  }
  /** fmtPct for plain text (aria-label, live region): "<1" in words */
  function pctWords(p) { return p > 0 && p < 1 ? H.t('kurang dari 1') : fmtPct(p); }
  /** "…% dari target harianmu" / "…% dari acuan harian" */
  function pctOfDay(pct, t) { return H.t(t.personal ? '{pct}% dari target harianmu' : '{pct}% dari acuan harian', { pct: pct }); }
  /* burn times: the big display ("29 menit", "1 jam 25 menit") and the spoken text; English shows
     "29 min" / "1 h 25 min" in display type and says "29 minutes" / "1 hour 25 minutes" */
  function minPart(n, html) { return H.t('{num} menit', { n: n, num: html ? '<span class="num">' + n + '</span>' : n }, html ? 'tampil' : null); }
  function hourPart(n, html) { return H.t('{num} jam', { n: n, num: html ? '<span class="num">' + n + '</span>' : n }, html ? 'tampil' : null); }
  function minutesHTML(m) {
    if (!(m > 0)) return minPart(0, true);
    if (m < 1) return H.t('{num} menit', { n: m, num: '<span class="num">&lt;1</span>' }, 'tampil');
    m = Math.round(m);
    if (m < 60) return minPart(m, true);
    var h = Math.floor(m / 60), r = m % 60;
    return hourPart(h, true) + (r ? ' ' + minPart(r, true) : '');
  }
  function minutesText(m) {
    if (!(m > 0)) return minPart(0);
    if (m < 1) return H.t('kurang dari 1 menit');
    m = Math.round(m);
    if (m < 60) return minPart(m);
    var h = Math.floor(m / 60), r = m % 60;
    return hourPart(h) + (r ? ' ' + minPart(r) : '');
  }
  function unitText(unit) { return unit === 'kkal' ? KK : unit; }
  function gText(v, unit) { return v == null ? naHTML() : (unit === 'mg' || unit === 'kkal' ? H.fmt(v) : H.fmtG(v)) + ' ' + unitText(unit); }
  function naHTML() { return '<span aria-hidden="true">–</span><span class="visually-hidden">' + H.t('tidak ada data') + '</span>'; }
  /** a number and its unit ("116 kkal", "60 kg") that never wrap apart in a sentence */
  function nb(n, unit) { return n + '&nbsp;' + unit; }
  /* "1 potong", "60 g", "½ porsi": no line break between a number and the word after it (core helper) */
  var NB_RE = H.NB_RE, escNb = H.escNb;

  /** daily reference: core already checks the saved profile; a broken one must not take the page down */
  function readTarget() {
    var t = null;
    try { t = H.profile.target(); } catch (e) { t = null; }
    return t && num(t.kcal) > 0 ? t : Object.assign({ personal: false, kcal: 2150 }, H.REF && H.REF.akg);
  }
  /** body weight for the burn times: core falls back to 60 kg when no usable weight is saved */
  function readWeight() {
    var p = null, w = 60;
    try { p = H.profile.get(); w = H.profile.weight(); } catch (e) { /* corrupt profile */ }
    return { kg: w, personal: !!p && num(p.weight) === w };
  }
  function todayKcal() {
    try { var k = num(H.journal.totals(H.journal.key()).kcal); return k > 0 ? k : 0; } catch (e) { return 0; }
  }

  /* ------------------------------------------------------------------ */
  /* not found                                                           */
  /* ------------------------------------------------------------------ */
  function notFound(main, id) {
    H.setTitle(H.t(id ? 'Makanan tidak ditemukan' : 'Pilih makanan'));
    H.ui.notFound(main, id ? {
      title: H.t('Makanan ini tidak ada di Hi!Cal'),
      text: H.t('Kami tidak menemukan makanan dari tautan ini. Mungkin alamatnya salah ketik atau sudah berubah. Cari makanannya dari daftar kalori.'),
      href: 'kalori.html',
      linkText: H.t('Lihat semua makanan')
    } : {
      title: H.t('Belum ada makanan yang dipilih'),
      text: H.t('Pilih makanan dari daftar kalori untuk melihat label gizi dan takarannya.'),
      href: 'kalori.html',
      linkText: H.t('Lihat semua makanan')
    });
  }

  /* ------------------------------------------------------------------ */
  /* head: crumbs, name, photo, source                                   */
  /* ------------------------------------------------------------------ */
  function renderHead() {
    var f = S.food, cat = H.categoryLabel(f.category), idName = H.i18n.idLangAttr(f.name, f.nameId);
    H.$('[data-crumbs]').innerHTML =
      '<a href="kalori.html">' + H.t('Kalori') + '</a><span aria-hidden="true">›</span>' +
      '<a href="kalori.html?kat=' + encodeURIComponent(f.category) + '">' + H.esc(cat) + '</a><span aria-hidden="true">›</span>' +
      '<span aria-current="page"' + idName + '>' + H.esc(f.name) + '</span>';
    H.$('[data-cat]').textContent = cat;
    var h1 = H.$('[data-name]');
    h1.textContent = f.name;
    if (idName) h1.setAttribute('lang', 'id');
    // English: the Indonesian name is what the dish is called on a menu or at a warung, so it stays in view
    if (H.lang === 'en' && f.nameId && H.norm(f.nameId) !== H.norm(f.name) && H.norm(f.name).indexOf(H.norm(f.nameId)) < 0) {
      var alt = document.createElement('p');
      alt.className = 'fd-idname';
      alt.innerHTML = H.t('Dalam bahasa Indonesia: {name}', { name: '<span lang="id">' + H.esc(f.nameId) + '</span>' });
      h1.insertAdjacentElement('afterend', alt);
    }
    var blurb = H.$('[data-blurb]');
    // textContent keeps it safe; the no-break space keeps "116 kkal." from leaving "kkal." alone on a line
    if (f.blurb) blurb.textContent = f.blurb.replace(NB_RE, '$1 '); else blurb.hidden = true;

    var media = H.$('[data-media]');
    if (f.image && H.ui.hasImage(f.image)) {
      media.innerHTML = H.ui.picture(f.image, ALT[f.image] ? H.t(ALT[f.image]) : f.name, { eager: true });
      media.hidden = false;
    }

    var src = H.$('[data-source]');
    // the confidence level is a data id ("tinggi", "sedang", "rendah"): only its label is translated
    var conf = f.confidence ? ' · ' + H.t('tingkat keyakinan: {level}', { level: H.esc(H.t(f.confidence, null, 'keyakinan')) }) : '';
    if (f.source || f.sourceUrl) {
      var label = escNb(f.source || H.t('lihat sumber')); // "(±180 g setelah dimasak)" keeps its number and unit together
      src.innerHTML = H.t('Sumber: {source}{conf}. Angka gizi adalah perkiraan.', {
        source: f.sourceUrl ? '<a href="' + H.esc(f.sourceUrl) + '" rel="noopener">' + label + '</a>' : label,
        conf: conf
      });
    } else {
      src.textContent = H.t('Angka gizi adalah perkiraan.');
    }

    var meta = H.$('meta[name="description"]');
    if (meta) {
      meta.setAttribute('content', H.t('{name}: {kcal} kkal per {portion}. {blurb}', {
        name: f.name, kcal: H.fmt(portionKcal(f)), portion: H.portionText(f), blurb: f.blurb || ''
      }));
    }
  }

  /* ------------------------------------------------------------------ */
  /* portion control                                                     */
  /* ------------------------------------------------------------------ */
  function presetList() {
    var g = S.portionG, seen = {}, out = [];
    [
      { g: g, label: S.food.portion.label, count: true },
      { g: Math.max(MIN_G, Math.round(g / 2)), label: H.t('½ porsi'), count: true },
      { g: Math.round(g * 2), label: H.t('2 porsi'), count: true },
      { g: 100, label: '100 ' + S.unit, count: false }
    ].forEach(function (p) {
      if (p.g < MIN_G || p.g > MAX_G || seen[p.g]) return;
      seen[p.g] = true;
      out.push(p);
    });
    return out;
  }
  function renderPresets() {
    el.presets.innerHTML = presetList().map(function (p) {
      return '<button type="button" class="chip" aria-pressed="false" data-preset="' + p.g + '">' + H.esc(p.label) +
        (p.count ? ' <span class="chip__count"><span aria-hidden="true">· </span>' + H.fmt(p.g) + '&nbsp;' + S.unit + '</span>' : '') + '</button>';
    }).join('');
  }
  function syncPresets() {
    var hit = false;
    H.$$('[data-preset]', el.presets).forEach(function (b) {
      var on = !hit && Number(b.dataset.preset) === S.grams;
      if (on) hit = true;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function sliderBase() {
    var m = Math.ceil((S.portionG * 4) / 50) * 50;
    return Math.min(MAX_G, Math.max(200, m));
  }
  function fitSlider() {
    var max = Math.max(sliderBase(), Math.min(MAX_G, Math.ceil(S.grams / 50) * 50));
    el.range.max = String(max);
    el.rangeMax.textContent = H.fmt(max) + ' ' + S.unit;
  }
  /* the error <p> stays in the DOM as a polite live region; an empty one collapses in CSS */
  function showError(msg) {
    if (el.error.textContent !== msg) el.error.textContent = msg;
    el.gInput.setAttribute('aria-invalid', 'true');
    el.gInput.setAttribute('aria-describedby', 'fd-g-error');
  }
  function hideError() {
    if (el.error.textContent) el.error.textContent = '';
    el.gInput.removeAttribute('aria-invalid');
    el.gInput.removeAttribute('aria-describedby');
  }
  /** value typed in the number field → grams, or an error message. Read like everywhere else (H.parseAmount):
      "1.000" is one thousand, "2,5" is two and a half */
  function parseAmount() {
    var u = S.unit, raw = String(el.gInput.value || '').trim(), max = H.fmt(MAX_G) + ' ' + u;
    if (!raw) return { error: H.t('Jumlahnya belum diisi. Isi angka antara 1 dan {max}.', { max: max }) };
    var neg = /^[-−]/.test(raw);   // "-5": say it is too little rather than "not a number"
    var v = H.parseAmount(neg ? raw.slice(1) : raw);
    if (!isFinite(v)) return { error: H.t('Isi dengan angka saja, misalnya {n}.', { n: S.portionG }) };
    if (neg || v < MIN_G) return { error: H.t('Terlalu sedikit. Isi paling sedikit 1 {unit}.', { unit: u }) };
    if (v > MAX_G) return { error: H.t('Terlalu banyak. Isi paling banyak {max}.', { max: max }) };
    return { grams: Math.max(MIN_G, Math.round(v)) };
  }

  /* g= in the URL follows the amount 250 ms after it settles, and at once when the field or slider
     loses focus or the page is left, so Back never returns to an older amount */
  var urlTimer = 0;
  function writeURL() {
    clearTimeout(urlTimer);
    urlTimer = 0;
    H.setParams({ g: S.grams === S.portionG ? null : S.grams });
  }
  function syncURL() { clearTimeout(urlTimer); urlTimer = setTimeout(writeURL, 250); }
  function flushURL() { if (urlTimer) writeURL(); }

  /* the visible <output> is silent (it changes on every slider step and keystroke);
     one summary is spoken once the amount stops changing */
  var announceAmount = H.debounce(function () {
    // the field went invalid after the last good value (e.g. "500" → "5000"): the error message speaks instead
    if (el.gInput.getAttribute('aria-invalid') === 'true') return;
    var pct = S.target.kcal ? (S.n.kcal / S.target.kcal) * 100 : 0;
    el.portionLive.textContent = H.t('Energi {amount}:', { amount: H.fmt(S.grams) + ' ' + S.unit }) + ' ' + H.fmt(S.n.kcal) + ' ' + KK + ', ' +
      pctOfDay(pctWords(pct), S.target);
  }, 700);

  /** single entry point for every change of amount. source: 'input' | 'range' | 'preset' | 'init' */
  function setGrams(g, source) {
    S.grams = g;
    if (source !== 'input') { el.gInput.value = String(g); hideError(); }
    if (source !== 'range') fitSlider();
    el.range.value = String(g);
    el.range.setAttribute('aria-valuetext', unitWords(H.fmt(g)));
    // a new amount is a new "what if": the day panel stops treating this portion as already logged
    if (source !== 'init') S.addedId = null;
    renderAmount();
    if (source !== 'init') { syncURL(); announceAmount(); }
  }

  function bindPortion() {
    el.presets.addEventListener('click', function (e) {
      var b = e.target.closest('[data-preset]');
      if (b) setGrams(Number(b.dataset.preset), 'preset');
    });
    el.gInput.addEventListener('input', function () {
      var r = parseAmount();
      if (r.error) { showError(r.error); return; }
      hideError();
      setGrams(r.grams, 'input');
    });
    // tidy the field when leaving it (e.g. "60.4" → "60"); an invalid value stays so the error still makes sense
    el.gInput.addEventListener('change', function () {
      var r = parseAmount();
      if (!r.error) el.gInput.value = String(r.grams);
    });
    el.range.addEventListener('input', function () {
      var v = Math.round(Number(el.range.value));
      if (v >= MIN_G && v <= MAX_G) setGrams(v, 'range');
    });
    el.gInput.addEventListener('blur', flushURL);
    el.range.addEventListener('blur', flushURL);
    window.addEventListener('pagehide', flushURL);
  }

  /* ------------------------------------------------------------------ */
  /* everything that depends on the amount                               */
  /* ------------------------------------------------------------------ */
  function renderAmount() {
    S.n = H.nutrients(S.food, S.grams);
    syncPresets();
    var pct = S.target.kcal ? (S.n.kcal / S.target.kcal) * 100 : 0;
    el.out.innerHTML = '<span class="visually-hidden">' + H.t('Energi {amount}:', { amount: H.fmt(S.grams) + ' ' + S.unit }) + ' </span>' +
      '<span class="num">' + H.fmt(S.n.kcal) + '</span> ' + KK +
      '<span class="visually-hidden">, ' + pctOfDay(fmtPct(pct), S.target) + '</span>';
    renderLabel();
    renderDay();
    renderBurn();
    renderCompareTable();
  }

  function renderLabel() {
    el.label.innerHTML = H.ui.nutritionLabel(S.n, {
      name: S.food.name,
      nameLang: H.i18n.idLangAttr(S.food.name, S.food.nameId) ? 'id' : null,
      serving: H.portionText(S.food, S.grams),
      level: 2,
      target: S.target
    });
  }

  function renderDay() {
    var t = S.target, kcal = S.n.kcal || 0;
    var pct = t.kcal ? (kcal / t.kcal) * 100 : 0;
    var over = pct > 100;
    var today = todayKcal();
    var html = '<div class="fd-day__main">' +
      '<p class="fd-day__pct"><span class="num">' + fmtPct(pct) + '</span><span class="fd-day__pct-u">%</span></p>' +
      '<div class="fd-day__body">' +
      '<p class="fd-day__text">' + H.t(t.personal ? '{kcal} dari target harianmu {target}' : '{kcal} dari acuan harian {target}', {
        kcal: '<b class="tnum">' + nb(H.fmt(kcal), KK) + '</b>', target: '<b class="tnum">' + nb(H.fmt(t.kcal), KK) + '</b>'
      }) + '</p>' +
      '<div class="meter' + (over ? ' is-over' : '') + '" role="img" aria-label="' + H.t('Porsi ini {pct}% dari {kcal} kkal', { pct: pctWords(pct), kcal: H.fmt(t.kcal) }) + '" style="--value:' + Math.min(100, pct).toFixed(1) + '%"><span class="meter__fill"></span></div>' +
      (over ? '<p class="fd-day__over small">' + H.t(t.personal ? 'Porsi ini lebih besar dari targetmu untuk satu hari penuh.' : 'Porsi ini lebih besar dari acuan untuk satu hari penuh.') + '</p>' : '') +
      '</div></div>';
    // right after "Tambah ke jurnal" the journal total already holds this portion: don't add it twice
    var logged = false;
    try { logged = !!S.addedId && H.journal.day().some(function (e) { return e.id === S.addedId; }); } catch (e) { logged = false; }
    if (logged) {
      html += '<p class="fd-day__today">' + H.t('Sudah masuk jurnal. Total hari ini sekarang {total} ({pct}%).', {
        total: '<b class="tnum">' + nb(H.fmt(today), KK) + '</b>', pct: fmtPct((today / t.kcal) * 100)
      }) + '</p>';
    } else if (today > 0) {
      var total = today + kcal;
      html += '<p class="fd-day__today">' + H.t('Hari ini kamu sudah mencatat {today} di jurnal. Ditambah porsi ini, totalnya jadi {total} ({pct}%).', {
        today: '<b class="tnum">' + nb(H.fmt(today), KK) + '</b>', total: '<b class="tnum">' + nb(H.fmt(total), KK) + '</b>', pct: fmtPct((total / t.kcal) * 100)
      }) + '</p>';
    }
    html += '<p class="fd-day__ref small">' + (t.personal
      ? H.t('Persentase ini memakai targetmu dari Kalkulator, {kcal} per hari.', { kcal: nb(H.fmt(t.kcal), KK) }) + ' <a href="kalkulator.html">' + H.t('Ubah target') + '</a>'
      : H.t('Angka {kcal} adalah acuan label gizi untuk orang dewasa pada umumnya. Kebutuhanmu bisa lebih tinggi atau lebih rendah.', { kcal: nb(H.fmt(t.kcal), KK) }) + ' <a href="kalkulator.html">' + H.t('Hitung kebutuhanmu') + '</a>') +
      '</p>';
    el.day.innerHTML = html;
  }

  function renderBurn() {
    var kcal = S.n.kcal || 0, w = S.weight;
    var acts = (H.REF.activities || []).filter(function (a) { return a && num(a.met) > 0 && a.label; });
    var amount = '<b class="tnum">' + nb(H.fmt(kcal), KK) + '</b>';
    el.burnIntro.innerHTML = w.personal
      ? H.t('Perkiraan lama aktivitas yang memakai energi sebanyak {kcal}, dihitung dengan berat badanmu, {kg}, dari Kalkulator.', { kcal: amount, kg: nb(H.fmt(w.kg, 1), 'kg') })
      : H.t('Perkiraan lama aktivitas yang memakai energi sebanyak {kcal}, dihitung dengan berat badan {kg}.', { kcal: amount, kg: nb(H.fmt(w.kg), 'kg') }) + ' ' +
        H.t('{link} supaya hitungannya memakai berat badanmu sendiri.', { link: '<a href="kalkulator.html">' + H.t('Hitung kebutuhanmu') + '</a>' });
    el.burn.innerHTML = acts.map(function (a) {
      var m = H.calc.burnMinutes(kcal, num(a.met), w.kg);
      return '<li class="fd-burn__item"><p class="fd-burn__time" aria-hidden="true">' + minutesHTML(m) + '</p>' +
        '<p class="fd-burn__label"><span class="visually-hidden">' + minutesText(m) + ': </span>' + escNb(a.label) + '</p></li>';
    }).join('');
    el.burn.hidden = !acts.length;
    var met = H.REF.sources && H.REF.sources.met;
    el.burnNote.innerHTML = H.ui.icon('info') + '<p>' + H.t('Ini hanya gambaran seberapa besar energinya, bukan ajakan untuk “menebus” makanan dengan olahraga. Tubuhmu tetap memakai energi sepanjang hari, bahkan saat istirahat.') +
      (met && met.url ? ' ' + H.t('Nilai MET dari {source}.', { source: '<a href="' + H.esc(met.url) + '" rel="noopener">' + H.esc(met.label) + '</a>' }) : '') + '</p>';
  }

  /* ------------------------------------------------------------------ */
  /* composition (per 100 g, does not change with the amount)            */
  /* ------------------------------------------------------------------ */
  function renderMix() {
    var p = S.food.per100, share = H.energyShare(p);
    var ranked = ['carbs', 'protein', 'fat'].map(function (k) { return { k: k, v: share[k] }; })
      .sort(function (a, b) { return b.v - a.v; });
    var top = ranked[0], second = ranked[1], text;
    function mac(x) { return H.t(MACRO_NAMES[x.k]); }
    function pc(x) { return Math.round(x.v); }
    // a drink reads "This drink …" in English; Indonesian keeps one sentence for both
    if (!(top.v > 0)) text = H.t('Makanan ini hampir tidak mengandung energi dari karbohidrat, protein, atau lemak.', null, S.food.category === 'minuman' ? 'minuman' : null);
    else if (top.v - second.v < 6) text = H.t('Energinya terbagi hampir rata antara {a} ({pa}%) dan {b} ({pb}%).', { a: mac(top), pa: pc(top), b: mac(second), pb: pc(second) });
    else if (Math.round(top.v) >= 100) text = H.t('Seluruh energinya berasal dari {a}.', { a: mac(top) });
    else if (top.v >= 90) text = H.t('Hampir seluruh energinya berasal dari {a} ({pa}%).', { a: mac(top), pa: pc(top) });
    else if (top.v >= 50) text = H.t('Sebagian besar energinya berasal dari {a} ({pa}%).', { a: mac(top), pa: pc(top) });
    else text = H.t('Energinya paling banyak berasal dari {a} ({pa}%), disusul {b} ({pb}%).', { a: mac(top), pa: pc(top), b: mac(second), pb: pc(second) });
    H.$('[data-mix-text]').textContent = text;
    H.$('[data-mix]').innerHTML = H.ui.macroBar(p, { large: true, legend: true }) +
      '<p class="fd-mix__how small">' + H.t('Dihitung dari {a} per gram karbohidrat dan protein, serta {b} per gram lemak.', { a: nb(4, KK), b: nb(9, KK) }) + '</p>';

    H.$('[data-facts-title]').textContent = H.t('Per 100 {unit}', { unit: S.unit });
    // macros in the same order as the bar and legend right above: karbohidrat, protein, lemak
    var rows = [
      ['Energi', p.kcal, 'kkal', true],
      ['Karbohidrat', p.carbs, 'g'],
      ['Protein', p.protein, 'g'],
      ['Lemak', p.fat, 'g'],
      ['Serat', p.fiber, 'g'],
      ['Gula', p.sugar, 'g'],
      ['Natrium', p.sodium, 'mg']
    ];
    var missing = false;
    H.$('[data-facts]').innerHTML = rows.map(function (r) {
      var v = r[1] == null || !isFinite(Number(r[1])) ? null : Number(r[1]);
      if (v == null) missing = true;
      var val = v == null ? naHTML()
        : r[3] ? '<span class="num">' + H.fmt(v) + '</span> ' + unitText(r[2])
          : (r[2] === 'mg' ? H.fmt(v) : H.fmtG(v)) + ' ' + r[2];
      return '<div' + (r[3] ? ' class="fd-fact--kcal"' : '') + '><dt class="eyebrow">' + H.t(r[0]) + '</dt><dd>' + val + '</dd></div>';
    }).join('');
    var note = H.$('[data-facts-note]');
    if (missing && !note) {
      note = document.createElement('p');
      note.className = 'fd-facts__note small';
      note.setAttribute('data-facts-note', '');
      note.textContent = H.t('Tanda – berarti sumber data belum mencantumkan nilainya.');
      H.$('[data-facts]').insertAdjacentElement('afterend', note);
    }
  }

  /* ------------------------------------------------------------------ */
  /* compare                                                             */
  /* ------------------------------------------------------------------ */
  function suggestions() {
    var base = portionKcal(S.food);
    var same = S.similar.slice(0, 3);
    if (same.length < 3) {
      ['nasi-putih', 'tempe-goreng', 'telur-rebus', 'es-teh-manis'].forEach(function (id) {
        var f = H.foodById(id);
        if (same.length < 3 && f && f.id !== S.food.id && same.indexOf(f) < 0 && validFood(f)) same.push(f);
      });
    }
    return isFinite(base) ? same : [];
  }
  function renderTry() {
    var list = suggestions();
    el.cmpTry.hidden = !list.length || !!S.vs;
    if (!list.length) return;
    el.cmpTry.innerHTML = '<span>' + H.t('Coba bandingkan dengan:') + '</span>' + list.map(function (f) {
      return '<button type="button" class="chip" data-vs="' + H.esc(f.id) + '"' + H.i18n.idLangAttr(f.name, f.nameId) + '>' + H.esc(f.name) + '</button>';
    }).join('');
  }

  function setVs(f) {
    S.vs = f && f.id !== S.food.id && validFood(f) ? f : null;
    H.setParams({ vs: S.vs ? S.vs.id : null });
    renderCompare();
    el.cmpLive.textContent = S.vs ? H.t('Perbandingan dengan {name} ditampilkan.', { name: S.vs.name }) : H.t('Perbandingan dihapus.');
  }

  function hundredLabel() {
    var a = S.unit, b = S.vs ? H.unitOf(S.vs) : a;
    return H.t('Per 100 {unit}', { unit: a === b ? a : 'g/ml' });
  }

  /** "Lihat detail nasi putih": .link-arrow is a flex box, so a name inside its own span (lang="id")
      would split the label into separate flex items; English keeps the label in one span */
  function moreLabel(o) {
    var t = H.t('Lihat detail {name}', { name: nameHTML(o, true) });
    return H.lang === 'en' ? '<span>' + t + '</span>' : t;
  }

  function renderCompare() {
    renderTry();
    if (!S.vs) { el.cmp.hidden = true; el.cmp.innerHTML = ''; return; }
    var o = S.vs;
    el.cmp.hidden = false;
    el.cmp.innerHTML =
      '<div class="fd-cmp__bar">' +
      '<div class="seg fd-cmp__mode" role="radiogroup" aria-label="' + H.t('Bandingkan per') + '">' +
      '<input type="radio" name="fd-mode" id="fd-mode-porsi" value="porsi"' + (S.mode === 'porsi' ? ' checked' : '') + '><label for="fd-mode-porsi">' + H.t('Per porsi') + '</label>' +
      '<input type="radio" name="fd-mode" id="fd-mode-100" value="100"' + (S.mode === '100' ? ' checked' : '') + '><label for="fd-mode-100">' + hundredLabel() + '</label>' +
      '</div>' +
      '<button type="button" class="btn btn--ghost btn--sm fd-cmp__clear" data-cmp-clear>' + H.ui.icon('x') + H.t('Hapus perbandingan') + '</button>' +
      '</div>' +
      '<p class="fd-cmp__sum" data-cmp-sum></p>' +
      '<div data-cmp-table></div>' +
      '<a class="link-arrow fd-cmp__more" href="makanan.html?id=' + encodeURIComponent(o.id) + '">' + moreLabel(o) + ' ' + arrow() + '</a>';
    renderCompareTable();
  }

  function diffHTML(d, unit) {
    if (d == null || isNaN(d)) return naHTML();
    var a = Math.abs(d);
    var tiny = unit === 'kkal' ? a < 0.5 : a < 0.05;
    if (tiny) return '<span class="fd-diff">' + H.t('sama') + '</span>';
    // the number never breaks; on a narrow screen the unit may drop under it instead of overflowing the card
    return '<span class="fd-diff"><span class="fd-nw">' + (d > 0 ? '+' : '−') + (unit === 'kkal' ? H.fmt(a) : H.fmtG(a)) + '</span> ' + unitText(unit) + '</span>';
  }
  /** H.portionText without nested brackets: "1 medium piece, 60 g", or just "37 g" for a custom amount */
  function servFlat(food, grams) {
    var g = grams == null ? food.portion.grams : grams;
    if (grams != null && grams !== food.portion.grams) return H.fmt(g) + ' ' + H.unitOf(food);
    return food.portion.label + ', ' + H.fmt(g) + ' ' + H.unitOf(food);
  }
  function renderCompareTable() {
    if (!S.vs || !el.cmp || el.cmp.hidden) return;
    var host = H.$('[data-cmp-table]', el.cmp), sum = H.$('[data-cmp-sum]', el.cmp);
    if (!host) return;
    var f = S.food, o = S.vs, per100 = S.mode === '100';
    var a = per100 ? H.nutrients(f, 100) : S.n;
    var b = per100 ? H.nutrients(o, 100) : H.nutrients(o);
    var aServ = per100 ? '100 ' + H.unitOf(f) : H.portionText(f, S.grams);
    var bServ = per100 ? '100 ' + H.unitOf(o) : H.portionText(o);
    // phones show only the amount in the column heads ("60 g"); the full portion stays for screen readers
    var aShort = per100 ? '100 ' + H.unitOf(f) : H.fmt(S.grams) + ' ' + H.unitOf(f);
    var bShort = per100 ? '100 ' + H.unitOf(o) : H.fmt(o.portion.grams) + ' ' + H.unitOf(o);
    function servHTML(full, short) {
      return '<span class="fd-table__serv">' + (full === short ? escNb(full)
        : '<span class="fd-long">' + escNb(full) + '</span><span class="fd-short" aria-hidden="true">' + escNb(short) + '</span>') + '</span>';
    }
    // same macro order as the composition bar: karbohidrat, protein, lemak
    var rows = [
      [H.t('Energi'), 'kcal', 'kkal', 'energy'],
      ['<span class="fd-long">' + H.t('Karbohidrat') + '</span><span class="fd-short" aria-hidden="true">' + H.t('Karbo') + '</span>', 'carbs', 'g', 'carbs'],
      [H.t('Protein'), 'protein', 'g', 'protein'],
      [H.t('Lemak'), 'fat', 'g', 'fat']
    ];

    var d = (b.kcal || 0) - (a.kcal || 0);
    // one sentence per case, so English can order it its own way ("Steamed white rice, 1 plate (150 g), has …")
    var sv = {
      unit: H.unitOf(f) === H.unitOf(o) ? H.unitOf(f) : 'g/ml',
      B: nameHTML(o), b: nameHTML(o, true), a: nameHTML(f, true),
      bServ: escNb(lcFirst(bServ)), aServ: escNb(lcFirst(aServ)),
      // English puts the serving in brackets after the name, so its own "(60 g)" becomes ", 60 g"
      bP: escNb(lcFirst(servFlat(o))), aP: escNb(lcFirst(servFlat(f, S.grams))),
      diff: nb(H.fmt(Math.abs(d)), KK)
    };
    sum.innerHTML = H.t(per100
      ? (Math.abs(d) < 0.5 ? 'Per 100&nbsp;{unit}, {b} punya energi yang hampir sama dengan {a}.'
        : d > 0 ? 'Per 100&nbsp;{unit}, {b} punya energi <b>{diff} lebih banyak</b> daripada {a}.'
          : 'Per 100&nbsp;{unit}, {b} punya energi <b>{diff} lebih sedikit</b> daripada {a}.')
      : (Math.abs(d) < 0.5 ? '{B} {bServ} punya energi yang hampir sama dengan {a} {aServ}.'
        : d > 0 ? '{B} {bServ} punya energi <b>{diff} lebih banyak</b> daripada {a} {aServ}.'
          : '{B} {bServ} punya energi <b>{diff} lebih sedikit</b> daripada {a} {aServ}.'), sv);

    host.innerHTML = '<table class="fd-table"><colgroup><col class="fd-table__c1"><col><col><col></colgroup>' +
      '<caption class="visually-hidden">' + H.t('Perbandingan {a} dan {b}, {per}', { a: nameHTML(f), b: nameHTML(o), aL: sv.a, bL: sv.b, per: per100 ? hundredLabel().toLowerCase() : H.t('per porsi') }) + '</caption>' +
      '<thead><tr><th scope="col"><span class="visually-hidden">' + H.t('Zat gizi') + '</span></th>' +
      '<th scope="col">' + nameHTML(f) + servHTML(aServ, aShort) + '</th>' +
      '<th scope="col">' + nameHTML(o) + servHTML(bServ, bShort) + '</th>' +
      '<th scope="col">' + H.t('Selisih') + '</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var va = a[r[1]], vb = b[r[1]];
        var max = Math.max(va || 0, vb || 0) || 1;
        function cell(v) {
          var txt = r[3] === 'energy' && v != null
            ? '<span class="num">' + H.fmt(v) + '</span> <span class="fd-table__u">' + KK + '</span>'
            : gText(v, r[2]);
          return '<td><span class="fd-table__v' + (r[3] === 'energy' ? ' fd-table__v--big' : '') + '">' + txt + '</span>' +
            '<span class="fd-table__bar fd-table__bar--' + r[3] + '" aria-hidden="true"><i style="width:' + (v == null || !(v > 0) ? 0 : Math.max(2, (v / max) * 100)).toFixed(1) + '%"></i></span></td>';
        }
        return '<tr><th scope="row">' + r[0] + '</th>' + cell(va) + cell(vb) +
          '<td class="fd-table__diff">' + (va == null || vb == null ? naHTML() : diffHTML(vb - va, r[2])) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<p class="fd-table__key small">' + H.t('Selisih = {b} dikurangi {a}. Tanda + berarti {b} lebih banyak, tanda − berarti lebih sedikit.', { b: nameHTML(o, true), a: nameHTML(f, true) }) + '</p>';
  }

  function bindCompare() {
    var cb;
    var hidCurrent = false;
    cb = H.ui.combobox(el.vsInput, {
      label: H.t('Saran makanan pembanding'),
      search: function (q) {
        var res = H.searchFoods(q, { limit: 9 }).map(function (r) { return r.item; });
        hidCurrent = res.some(function (f) { return f.id === S.food.id; });
        return res.filter(function (f) { return f.id !== S.food.id && validFood(f); }).slice(0, 8);
      },
      render: H.ui.foodOption,
      empty: function (q) {
        return hidCurrent
          ? H.t('Itu makanan yang sedang kamu lihat. Coba cari makanan lain, misalnya “nasi” atau “tempe”.')
          : H.t('Belum ada “{q}” di database. Coba nama lain, misalnya “nasi” atau “tempe”.', { q: H.esc(q) });
      },
      onPick: function (f) {
        setVs(f);
        el.vsInput.value = '';
        cb.refresh();
      },
      onSubmit: function (q, items) {
        if (items && items.length) {
          cb.close();
          setVs(items[0]);
          el.vsInput.value = '';
          cb.refresh();
        }
      }
    });
    el.cmpTry.addEventListener('click', function (e) {
      var b = e.target.closest('[data-vs]');
      if (!b) return;
      setVs(H.foodById(b.dataset.vs));
      // the suggestion row is now hidden; keep focus in the comparison
      var mode = H.$('input[name="fd-mode"]:checked', el.cmp);
      if (mode) mode.focus();
    });
    el.cmp.addEventListener('change', function (e) {
      if (e.target && e.target.name === 'fd-mode') {
        S.mode = e.target.value === '100' ? '100' : 'porsi';
        renderCompareTable();
      }
    });
    el.cmp.addEventListener('click', function (e) {
      if (e.target.closest('[data-cmp-clear]')) {
        setVs(null);
        el.vsInput.focus();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* recipe + similar foods                                              */
  /* ------------------------------------------------------------------ */
  function renderRecipe() {
    var r = null;
    try { r = H.recipeForFood(S.food.id); } catch (e) { r = null; }
    if (!r || !r.id) return;
    var total = (num(r.prepMinutes) || 0) + (num(r.cookMinutes) || 0);
    var kcal = r.perServing && num(r.perServing.kcal);
    // the serving weight, worded as on masak.html, so "440 kkal/porsi" is not read against the label's smaller portion
    var g = r.perServing && num(r.perServing.grams);
    var meta = [];
    if (total > 0) meta.push('<span>' + H.ui.icon('clock') + escNb(H.fmtMinutes(total)) + '</span>');
    if (num(r.servings) > 0) meta.push('<span>' + H.ui.icon('users') + nb(H.fmt(r.servings), H.unitLabel('porsi', r.servings)) + '</span>');
    if (kcal >= 0) meta.push('<span>' + H.ui.icon('flame') + nb(H.fmt(kcal), H.t('kkal/porsi')) + (g > 0 ? ' ' + H.t('(±&nbsp;{g})', { g: nb(H.fmt(g), 'g') }) : '') + '</span>');
    H.$('[data-recipe]').innerHTML = '<a class="fd-recipe" href="masak.html?id=' + encodeURIComponent(r.id) + '">' +
      '<div class="fd-recipe__media">' + H.ui.recipeMedia(r, { alt: '' }) + '</div>' +
      '<div class="fd-recipe__body">' +
      '<p class="eyebrow">' + H.t('Resep Hi!Cal') + (r.region ? ' · ' + H.esc(r.region) : '') + '</p>' +
      '<p class="fd-recipe__title"' + H.i18n.idLangAttr(r.title, r.titleId) + '>' + H.esc(r.title) + '</p>' +
      (r.blurb ? '<p class="fd-recipe__blurb">' + H.esc(r.blurb) + '</p>' : '') +
      (meta.length ? '<p class="fd-recipe__meta">' + meta.join('') + '</p>' : '') +
      '<span class="fd-recipe__go">' + H.t('Lihat resep') + ' ' + arrow() + '</span>' +
      '</div></a>';
    H.$('[data-recipe-sec]').hidden = false;
  }

  function findSimilar() {
    var base = portionKcal(S.food);
    return H.foods.filter(function (f) {
      return f.id !== S.food.id && f.category === S.food.category && validFood(f);
    }).map(function (f) {
      return { f: f, d: Math.abs(portionKcal(f) - base) };
    }).sort(function (a, b) {
      return a.d - b.d || a.f.name.localeCompare(b.f.name, H.lang);
    }).slice(0, 4).map(function (x) { return x.f; });
  }

  function renderSimilar() {
    if (!S.similar.length) return;
    var cat = H.categoryLabel(S.food.category);
    H.$('[data-similar-eyebrow]').textContent = H.t('Sesama {cat}', { cat: lcFirst(cat) });
    H.$('#fd-similar-title').textContent = H.t(S.food.category === 'minuman' ? 'Minuman serupa' : 'Makanan serupa');
    var all = H.$('[data-similar-all]');
    all.href = 'kalori.html?kat=' + encodeURIComponent(S.food.category);
    all.firstChild.textContent = H.t('Lihat semua {cat}', { cat: lcFirst(cat) }) + ' ';
    H.$('[data-similar]').innerHTML = S.similar.map(H.ui.foodTile).join('');
    H.$('[data-similar-sec]').hidden = false;
  }

  /* ------------------------------------------------------------------ */
  /* init                                                                */
  /* ------------------------------------------------------------------ */
  function readInitialGrams() {
    var raw = H.param('g');
    if (raw == null) return S.portionG;
    var v = H.parseAmount(raw);
    if (isFinite(v) && v >= MIN_G && v <= MAX_G) return Math.round(v);
    H.setParams({ g: null });
    return S.portionG;
  }

  function init() {
    var main = H.$('#main');
    if (!main) return;
    var id = H.param('id');
    var food = id ? H.foodById(id) : null;
    if (!validFood(food)) { notFound(main, id); return; }
    // makanan.css keeps the page invisible until here, so nothing jumps while it is filled in below
    var page = H.$('[data-fd]');
    if (page) page.classList.add('is-ready');

    S.food = food;
    S.unit = H.unitOf(food);
    S.portionG = Math.round(num(food.portion.grams));
    S.target = readTarget();
    S.weight = readWeight();
    S.mode = 'porsi';
    S.similar = findSimilar();

    H.setTitle(food.name);
    try { H.recent.add(food.id); } catch (e) { H.store.set('recent', [food.id]); }

    el.presets = H.$('[data-presets]');
    el.gInput = H.$('#fd-g');
    el.range = H.$('#fd-range');
    el.rangeMax = H.$('[data-range-max]');
    el.error = H.$('[data-g-error]');
    el.out = H.$('[data-portion-out]');
    el.portionLive = H.$('[data-portion-live]');
    el.label = H.$('[data-label]');
    el.day = H.$('[data-day]');
    el.burn = H.$('[data-burn]');
    el.burnIntro = H.$('[data-burn-intro]');
    el.burnNote = H.$('[data-burn-note]');
    el.cmp = H.$('[data-cmp]');
    el.cmpTry = H.$('[data-cmp-try]');
    el.cmpLive = H.$('[data-cmp-live]');
    el.vsInput = H.$('#fd-vs');

    var isMl = S.unit === 'ml';
    H.$('[data-g-label]').textContent = H.t(isMl ? 'Volume' : 'Berat');
    H.$('[data-g-unit-sr]').textContent = ' ' + H.t(isMl ? 'dalam mililiter' : 'dalam gram');
    H.$('[data-portion-hint]').textContent = H.t(isMl ? 'Pilih porsi atau isi volumenya sendiri. Semua angka di halaman ini ikut menyesuaikan.'
      : 'Pilih porsi atau isi beratnya sendiri. Semua angka di halaman ini ikut menyesuaikan.');
    H.$('[data-unit]').textContent = S.unit;
    H.$('[data-range-label]').textContent = H.t(isMl ? 'Geser untuk mengubah volume dalam mililiter' : 'Geser untuk mengubah berat dalam gram');
    H.$('[data-range-min]').textContent = '1 ' + S.unit;
    el.range.min = String(MIN_G);
    // drinks: the compare search can still pick foods, so name both
    if (S.food.category === 'minuman') {
      var cmpTitle = H.$('#fd-cmp-title');
      cmpTitle.textContent = H.t('Bandingkan dengan makanan atau minuman lain');
      cmpTitle.nextElementSibling.textContent = H.t('Pilih makanan atau minuman lain untuk melihat selisih energi, karbohidrat, protein, dan lemaknya.');
      H.$('label[for="fd-vs"]').textContent = H.t('Cari makanan atau minuman untuk dibandingkan');
      el.vsInput.placeholder = H.t('Cari: air kelapa, susu sapi…');
    }

    renderHead();
    renderPresets();
    renderMix();
    renderRecipe();
    renderSimilar();

    var vsId = H.param('vs');
    if (vsId) {
      var vs = H.foodById(vsId);
      if (vs && vs.id !== food.id && validFood(vs)) S.vs = vs;
      else H.setParams({ vs: null });
    }

    setGrams(readInitialGrams(), 'init');
    renderCompare();

    bindPortion();
    bindCompare();
    H.$('[data-add]').addEventListener('click', function () {
      // journal.add fires hical:journal before onAdded runs, so render the day panel again once the id is known
      H.ui.addToJournal({ food: S.food }, { grams: S.grams, onAdded: function (e) { S.addedId = e && e.id; renderDay(); } });
    });

    document.addEventListener('hical:profile', function () {
      S.target = readTarget();
      S.weight = readWeight();
      renderAmount();
    });
    document.addEventListener('hical:journal', renderDay);
  }

  H.ready(init);
})();
