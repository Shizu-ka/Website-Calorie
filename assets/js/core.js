/* ==========================================================================
   Hi!Cal v2 — core
   Shared helpers for every page. Classic script (no modules) so the site also
   works when index.html is opened straight from disk (file://).
   Load order on every page (all defer): data-ref.js, data-foods.js, data-recipes.js,
   data-ref-en.js, data-foods-en.js, data-recipes-en.js, i18n/en-core.js, i18n/en-<page>.js,
   core.js, pages/<page>.js.
   ========================================================================== */
(function () {
  'use strict';

  var H = (window.HiCal = window.HiCal || {});
  H.version = '2.0.0';

  /* ------------------------------------------------------------------ */
  /* Language                                                             */
  /* ------------------------------------------------------------------ */
  /* The inline <head> script of every page picks the language before the first paint
     (?lang= → stored choice → device time zone → browser language) and sets <html lang>.
     Indonesian is the source language: H.t(key) takes the exact Indonesian text as its key,
     so Indonesian output never changes. English lives in window.HICAL_EN (assets/js/i18n/). */
  var docEl = document.documentElement;
  function hasOwn(o, k) { return o != null && Object.prototype.hasOwnProperty.call(o, k); }
  H.lang = docEl.getAttribute('lang') === 'en' ? 'en' : 'id';
  H.locale = H.lang === 'en' ? 'en-US' : 'id-ID';
  /** the two languages, each named in its own language */
  H.LANGS = [{ id: 'id', name: 'Bahasa Indonesia', code: 'ID' }, { id: 'en', name: 'English', code: 'EN' }];
  H.i18n = {
    /** dictionary keys (and "unit:…" keys) English asked for but HICAL_EN lacks, deduped, first seen first */
    missing: [],
    /** data strings the English overlays leave in Indonesian: "food:nasi-goreng.blurb", "recipe:…", "ref.…" */
    missingData: [],
    /** true when HICAL_EN has an English text for `key` (never records a miss) */
    has: function (key) { var d = window.HICAL_EN; return hasOwn(d, key) && d[key] != null; }
  };
  function i18nMiss(key) { if (H.i18n.missing.indexOf(key) < 0) H.i18n.missing.push(key); }
  /** "{name}" → String(vars.name); unknown or null placeholders stay as they are */
  function interp(s, vars) {
    s = String(s);
    if (!vars || s.indexOf('{') < 0) return s;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return hasOwn(vars, k) && vars[k] != null ? String(vars[k]) : m; });
  }
  /** English singular: 1, a lone fraction ("½ serving"), or a number between 0 and 1 */
  function isOne(n) {
    if (typeof n === 'number') return n > 0 && n <= 1;
    n = String(n == null ? '' : n).trim();
    return n === '1' || /^[½¼¾⅓⅔⅛]$/.test(n);
  }
  function pickForm(v, n) { return v && typeof v === 'object' ? (isOne(n) ? v.one : v.other) : v; }
  function enValue(key, ctx) {
    var d = window.HICAL_EN || {};
    if (ctx && hasOwn(d, ctx + '|' + key)) return d[ctx + '|' + key];
    return hasOwn(d, key) ? d[key] : undefined;
  }
  /**
   * Translate. key: the exact Indonesian text, with {placeholders}; vars: values for them (format numbers
   * with H.fmt first, escape HTML as before); ctx: optional context, English looks up "ctx|key" first.
   * Indonesian returns the key interpolated. English returns HICAL_EN[key] (a string, or {one, other}
   * picked by vars.n); a missing key is recorded in H.i18n.missing and the Indonesian is returned.
   */
  H.t = function (key, vars, ctx) {
    if (key == null) return '';
    key = String(key);
    if (H.lang !== 'en' || !key) return interp(key, vars);
    var v = pickForm(enValue(key, ctx), vars && vars.n);
    if (typeof v !== 'string') { i18nMiss(key); return interp(key, vars); }
    return interp(v, vars);
  };
  /** unit word for display: Indonesian as is ("sdt"); English from HICAL_EN["unit:sdt"], {one, other} by qty */
  H.unitLabel = function (unit, qty) {
    unit = unit == null ? '' : String(unit);
    if (H.lang !== 'en' || !unit) return unit;
    var v = pickForm(enValue('unit:' + unit), qty == null ? NaN : Number(qty));
    if (typeof v !== 'string') { i18nMiss('unit:' + unit); return unit; }
    return v;
  };
  /** escaped text kept in Indonesian inside an English page (dish names, regulations): lang="id" for screen readers */
  H.i18n.idHtml = function (text) {
    return H.lang === 'en' ? '<span lang="id">' + H.esc(text) + '</span>' : H.esc(text);
  };

  /* English plurals for portion words: "1 bowl" → "bowls", "medium piece + broth" → "medium pieces + broth" */
  var PLURAL_EN = { fish: 'fish', catfish: 'catfish', leaf: 'leaves', loaf: 'loaves', half: 'halves', knife: 'knives', potato: 'potatoes', tomato: 'tomatoes', mango: 'mangoes', person: 'people' };
  H.i18n.pluralEn = function (w) {
    var lw = String(w).toLowerCase();
    if (hasOwn(PLURAL_EN, lw)) return PLURAL_EN[lw];
    if (/fish$/.test(lw)) return w;
    if (/(s|x|z|ch|sh)$/.test(lw)) return w + 'es';
    if (/[^aeiou]y$/.test(lw)) return w.slice(0, -1) + 'ies';
    return w + 's';
  };
  /** pluralises the noun that ends the first phrase: "piece, boneless" → "pieces, boneless", "ear of corn" → "ears of corn" */
  H.i18n.pluralizeHead = function (text) {
    text = String(text);
    var cut = text.search(/\s*[,+(]|\s+(of|with|without|in|and|plus)\s/i);
    var head = cut < 0 ? text : text.slice(0, cut), tail = cut < 0 ? '' : text.slice(cut);
    return head.replace(/([A-Za-z]+)$/, function (w) { return H.i18n.pluralEn(w); }) + tail;
  };

  /* ----- Static markup: data-i18n, data-i18n-html, data-i18n-attr, <title>, meta description ----- */
  function normWs(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  H.i18n.norm = normWs;
  function sel(root, q) {
    var list = Array.prototype.slice.call(root.querySelectorAll(q));
    if (root.matches && root.matches(q)) list.unshift(root);
    return list;
  }
  /** English text into an element that may hold icons: text nodes change, text-free children (svg) stay */
  function setText(el, v) {
    var kids = Array.prototype.slice.call(el.childNodes);
    var hasTextEl = kids.some(function (n) { return n.nodeType === 1 && normWs(n.textContent); });
    var texts = kids.filter(function (n) { return n.nodeType === 3 && normWs(n.nodeValue); });
    if (hasTextEl || !texts.length || texts.length === kids.length) { el.textContent = v; return; }
    texts.forEach(function (n, i) {
      if (i) { n.nodeValue = ''; return; }
      var lead = /^\s*/.exec(n.nodeValue)[0], trail = /\s*$/.exec(n.nodeValue)[0];
      n.nodeValue = lead + v + trail;
    });
  }
  /**
   * Translate static markup under `root` (default: document) into English; no-op in Indonesian.
   * [data-i18n]: key = whitespace-normalised textContent (NBSP counts as a space), the text is replaced
   *   (text-free children such as icons stay). [data-i18n-html]: key = whitespace-normalised innerHTML,
   *   replaced by the English HTML. [data-i18n-attr="placeholder aria-label …"]: each listed attribute's
   *   value is its own key. Each element is translated once; misses go to H.i18n.missing.
   */
  H.i18n.apply = function (root) {
    if (H.lang !== 'en') return;
    root = root || document;
    sel(root, '[data-i18n]').forEach(function (el) {
      if (el.__hcI18nText) return;
      el.__hcI18nText = true;
      var key = normWs(el.textContent);
      if (!key) return;
      var v = H.t(key);
      if (v !== key) setText(el, v);
    });
    sel(root, '[data-i18n-html]').forEach(function (el) {
      if (el.__hcI18nHtml) return;
      el.__hcI18nHtml = true;
      var key = normWs(el.innerHTML);
      if (!key) return;
      var v = H.t(key);
      if (v !== key) el.innerHTML = v;
    });
    sel(root, '[data-i18n-attr]').forEach(function (el) {
      var done = el.__hcI18nAttr || (el.__hcI18nAttr = {});
      String(el.getAttribute('data-i18n-attr') || '').split(/\s+/).forEach(function (a) {
        if (!a || done[a]) return;
        done[a] = true;
        var key = normWs(el.getAttribute(a));
        if (key) el.setAttribute(a, H.t(key));
      });
    });
    if (root === document) {
      if (!applyStatic.titleDone) {
        applyStatic.titleDone = true;
        var tk = normWs(document.title);
        if (tk) document.title = H.t(tk);
        var md = document.querySelector('meta[name="description"]');
        var mk = md && normWs(md.getAttribute('content'));
        if (mk) md.setAttribute('content', H.t(mk));
      }
    }
  };
  /** hreflang alternates for search engines: ?lang=id, ?lang=en, and the address without it (x-default, which
      picks the language itself). Absolute URLs are required, so only over http(s). */
  function addAlternates() {
    if (!/^https?:$/.test(location.protocol) || document.querySelector('link[hreflang]')) return;
    [['id', 'id'], ['en', 'en'], ['x-default', null]].forEach(function (a) {
      var l = document.createElement('link');
      l.rel = 'alternate';
      l.hreflang = a[0];
      l.href = location.origin + H.i18n.url(a[1]).replace(/#.*$/, '');
      document.head.appendChild(l);
    });
  }
  function applyStatic() {
    addAlternates();
    H.i18n.apply(document);
    docEl.classList.remove('i18n-pending');
    if (docEl.getAttribute('class') === '') docEl.removeAttribute('class');
  }

  /* ----- Switching ----- */
  /** this page's address without ?lang= (other parameters and the hash stay) */
  H.i18n.url = function (lang) {
    var p = new URLSearchParams(location.search);
    p.delete('lang');
    if (lang) p.set('lang', lang);
    var qs = p.toString();
    return location.pathname + (qs ? '?' + qs : '') + location.hash;
  };
  /** remember `lang` and show this page in it; if storage is refused, the choice travels in ?lang= instead */
  H.i18n.setLang = function (lang) {
    if (lang !== 'id' && lang !== 'en') return;
    // last chance for a page to keep unsaved input across the reload (kalkulator.js listens)
    H.emit('hical:beforelang', { lang: lang });
    var ok = H.store.set('lang', lang);
    var had = new URLSearchParams(location.search).has('lang');
    H.i18n.go(ok ? H.i18n.url() : H.i18n.url(lang), ok && !had);
  };
  /** navigation used by setLang (tests may replace it): reload when the address stays the same */
  H.i18n.go = function (url, reload) {
    if (reload) location.reload();
    else location.replace(url);
  };

  /* ----- English data overlays (HICAL_FOODS_EN, HICAL_RECIPES_EN, HICAL_REF_EN) ----- */
  /* Strings only, same shape, matched by key and array index; ids, enums and URLs are never replaced. */
  var KEEP = { id: 1, foodId: 1, recipeId: 1, category: 1, unit: 1, image: 1, difficulty: 1, confidence: 1, url: 1, sourceUrl: 1 };
  function overlayStrings(tgt, ov, path, skip) {
    var isArr = Array.isArray(tgt);
    (isArr ? tgt.map(function (x, i) { return i; }) : Object.keys(tgt)).forEach(function (k) {
      if (!isArr && (KEEP[k] || (skip && skip[k]))) return;
      var v = tgt[k], o;
      if (isArr) o = Array.isArray(ov) ? ov[k] : undefined;
      else o = ov && typeof ov === 'object' && !Array.isArray(ov) && hasOwn(ov, k) ? ov[k] : undefined;
      var p = path + (isArr ? '[' + k + ']' : '.' + k);
      if (typeof v === 'string') {
        if (typeof o === 'string') tgt[k] = o;
        else if (v.trim()) H.i18n.missingData.push(p);
      } else if (v && typeof v === 'object') overlayStrings(v, o, p);
    });
  }
  function clone(o) { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return null; } }
  var ORIG = { foods: {}, recipes: {} };
  /** the untouched Indonesian food / recipe (a copy), in both languages; null when unknown */
  H.i18n.originalFood = function (id) { return hasOwn(ORIG.foods, id) ? clone(ORIG.foods[id]) : null; };
  H.i18n.originalRecipe = function (id) { return hasOwn(ORIG.recipes, id) ? clone(ORIG.recipes[id]) : null; };
  function overlayData() {
    var en = H.lang === 'en';
    var FE = window.HICAL_FOODS_EN, RE = window.HICAL_RECIPES_EN;
    if (en && Array.isArray(window.HICAL_FOODS) && !FE) H.i18n.missingData.push('HICAL_FOODS_EN');
    if (en && Array.isArray(window.HICAL_RECIPES) && !RE) H.i18n.missingData.push('HICAL_RECIPES_EN');
    if (en && window.HICAL_REF && !window.HICAL_REF_EN) H.i18n.missingData.push('HICAL_REF_EN');
    // the page scripts cope with broken data on their own: never throw here
    (Array.isArray(window.HICAL_FOODS) ? window.HICAL_FOODS : []).forEach(function (f) {
      if (!f || typeof f !== 'object' || !f.id) return;
      var orig = clone(f) || {};
      ORIG.foods[f.id] = orig;
      if (en) {
        var o = hasOwn(FE, f.id) ? FE[f.id] : null;
        if (!o) H.i18n.missingData.push('food:' + f.id);
        else {
          overlayStrings(f, o, 'food:' + f.id, { aliases: 1 });
          // English aliases first, then the Indonesian name and aliases: search finds both languages
          var seen = {};
          f.aliases = [].concat(Array.isArray(o.aliases) ? o.aliases : [], [orig.name], Array.isArray(orig.aliases) ? orig.aliases : [])
            .filter(function (a) { var k = typeof a === 'string' ? a.toLowerCase() : ''; if (!k || seen[k]) return false; seen[k] = 1; return true; });
        }
      }
      f.nameId = orig.name;
    });
    (Array.isArray(window.HICAL_RECIPES) ? window.HICAL_RECIPES : []).forEach(function (r) {
      if (!r || typeof r !== 'object' || !r.id) return;
      var orig = clone(r) || {};
      ORIG.recipes[r.id] = orig;
      if (en) {
        if (!hasOwn(RE, r.id)) H.i18n.missingData.push('recipe:' + r.id);
        overlayStrings(r, hasOwn(RE, r.id) ? RE[r.id] : null, 'recipe:' + r.id);
      }
      r.titleId = orig.title;
      r.regionId = orig.region;
      r.tagsId = Array.isArray(orig.tags) ? orig.tags : [];
      (Array.isArray(r.ingredientGroups) ? r.ingredientGroups : []).forEach(function (g, gi) {
        var og = Array.isArray(orig.ingredientGroups) ? orig.ingredientGroups[gi] : null;
        if (g && og && typeof g === 'object') g.titleId = og.title;
        (g && Array.isArray(g.items) ? g.items : []).forEach(function (it, ii) {
          if (it && typeof it === 'object' && og && Array.isArray(og.items) && og.items[ii]) it.nameId = og.items[ii].name;
        });
      });
    });
    if (en && window.HICAL_REF && typeof window.HICAL_REF === 'object') overlayStrings(window.HICAL_REF, window.HICAL_REF_EN || null, 'ref');
  }
  overlayData();

  H.foods = window.HICAL_FOODS || [];
  H.recipes = window.HICAL_RECIPES || [];

  /* ------------------------------------------------------------------ */
  /* Reference values                                                    */
  /* ------------------------------------------------------------------ */
  H.REF = window.HICAL_REF || {
    akg: { kcal: 2150, protein: 60, fat: 63, carbs: 325, fiber: 30, sodium: 1500, sugar: 50 },
    footnote: H.t('*Persen AKG berdasarkan kebutuhan energi 2150 kkal. Kebutuhan energi Anda mungkin lebih tinggi atau lebih rendah.'),
    bmi: [],
    activities: [],
    activityFactors: [],
    floor: { female: 1200, male: 1500 },
    macroPresets: [],
    disclaimer: ''
  };

  H.CATEGORIES = [
    { id: 'hidangan', label: 'Hidangan' },
    { id: 'pokok', label: 'Makanan pokok' },
    { id: 'lauk', label: 'Lauk-pauk' },
    { id: 'sayur', label: 'Sayur' },
    { id: 'buah', label: 'Buah' },
    { id: 'jajanan', label: 'Jajanan' },
    { id: 'minuman', label: 'Minuman' }
  ];
  H.categoryLabel = function (id) {
    var c = H.CATEGORIES.find(function (x) { return x.id === id; });
    return c ? c.label : id;
  };

  H.MEALS = [
    { id: 'sarapan', label: 'Sarapan' },
    { id: 'siang', label: 'Makan siang' },
    { id: 'malam', label: 'Makan malam' },
    { id: 'camilan', label: 'Camilan' }
  ];
  H.mealLabel = function (id) {
    var m = H.MEALS.find(function (x) { return x.id === id; });
    return m ? m.label : id;
  };
  /** labels in the page language; labelId keeps the Indonesian (search matches both) */
  function translateLabels(list, fields) {
    list.forEach(function (x) {
      fields.forEach(function (k) { x[k + 'Id'] = x[k]; if (H.lang === 'en') x[k] = H.t(x[k]); });
    });
  }
  translateLabels(H.CATEGORIES, ['label']);
  translateLabels(H.MEALS, ['label']);

  var NUTRIENTS = ['kcal', 'protein', 'fat', 'carbs', 'fiber', 'sugar', 'sodium'];
  H.NUTRIENTS = NUTRIENTS;

  /* ------------------------------------------------------------------ */
  /* DOM + string helpers                                                */
  /* ------------------------------------------------------------------ */
  H.$ = function (sel, root) { return (root || document).querySelector(sel); };
  H.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  H.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  /* "1 piring", "½ porsi", "(170 g)": no line break between a number and the word after it */
  H.NB_RE = /([\d½¼¾⅓⅔⅛]) (?=[a-z])/g;
  /** H.esc for display, with a no-break space after each number (never for stored or copied text) */
  H.escNb = function (s) { return H.esc(s).replace(H.NB_RE, '$1&nbsp;'); };
  H.ready = function (fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  };
  H.debounce = function (fn, ms) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms);
    };
  };
  H.setTitle = function (t) { document.title = t ? t + ' — Hi!Cal' : 'Hi!Cal'; };
  H.param = function (name) { return new URLSearchParams(location.search).get(name); };
  H.setParams = function (obj) {
    var p = new URLSearchParams(location.search);
    Object.keys(obj).forEach(function (k) {
      var v = obj[k];
      if (v == null || v === '' || v === false) p.delete(k);
      else p.set(k, v);
    });
    var qs = p.toString();
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) { /* file:// in some browsers */ }
  };
  H.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  H.emit = function (name, detail) { document.dispatchEvent(new CustomEvent(name, { detail: detail })); };
  H.prefersReducedMotion = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  H.copy = function (text) {
    function legacy() {
      return new Promise(function (resolve, reject) {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        (document.querySelector('dialog[open]') || document.body).appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        ta.parentNode.removeChild(ta);
        if (ok) resolve(); else reject(new Error('copy failed'));
      });
    }
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).catch(legacy);
    return legacy();
  };

  /** one message for every write to localStorage that failed (storage full or blocked) */
  H.STORE_FAIL = H.t('Belum tersimpan. Penyimpanan peramban penuh atau diblokir.');
  /** limits for amounts typed by the user, the same on every page */
  H.LIMITS = { grams: 5000, servings: 20 };
  /**
   * Read a typed amount in the page's language.
   * Indonesian: "2,5" = 2.5 and "1.000" = 1000; with `decimals` (recipe servings) a dot is always a
   * decimal point: "1.5" = 1.5. English: "2.5" = 2.5 and "1,000" = 1000; a comma that is not a
   * thousands separator ("2,5"), or any comma with `decimals`, reads as a decimal point.
   * Returns NaN when it isn't a number.
   */
  H.parseAmount = function (raw, decimals) {
    var s = String(raw == null ? '' : raw).trim().replace(/\s+/g, '');
    if (!s) return NaN;
    if (H.lang === 'en') {
      if (!decimals && /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    } else if (!decimals && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    s = s.replace(',', '.');
    return /^\d*\.?\d+$/.test(s) ? Number(s) : NaN;
  };

  /* ------------------------------------------------------------------ */
  /* Number formatting (H.locale: Indonesian 1.234,5 · English 1,234.5)  */
  /* ------------------------------------------------------------------ */
  var nf = {};
  function numberFormat(dec) {
    if (!nf[dec]) nf[dec] = new Intl.NumberFormat(H.locale, { maximumFractionDigits: dec, minimumFractionDigits: 0 });
    return nf[dec];
  }
  H.fmt = function (n, dec) {
    if (n == null || isNaN(n)) return '–';
    dec = dec || 0;
    return numberFormat(dec).format(dec ? n : Math.round(n));
  };
  /** grams for labels: <10 g → 1 decimal, otherwise whole grams */
  H.fmtG = function (n) {
    if (n == null || isNaN(n)) return '–';
    if (n > 0 && n < 0.5) return '<' + H.fmt(0.5, 1);
    return n < 10 ? H.fmt(Math.round(n * 10) / 10, 1) : H.fmt(n);
  };
  H.fmtMinutes = function (m) {
    m = Math.round(m || 0);
    if (m < 60) return H.t('{m} mnt', { m: m });
    var h = Math.floor(m / 60), r = m % 60;
    return H.t('{h} jam', { h: h }) + (r ? ' ' + H.t('{m} mnt', { m: r }) : '');
  };
  var FRACTIONS = [[0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']];
  /** recipe quantities: 1.5 → "1½", 0.25 → "¼", 437.5 g → "440" */
  H.fmtQty = function (q, unit) {
    if (q == null || isNaN(q)) return '';
    if (unit === 'g' || unit === 'ml') {
      if (q >= 100) return H.fmt(Math.round(q / 5) * 5);
      if (q >= 10) return H.fmt(Math.round(q));
      return H.fmt(Math.round(q * 2) / 2, 1);
    }
    var whole = Math.floor(q + 1e-9), frac = q - whole;
    if (frac < 0.06) return String(whole || 0) === '0' ? H.fmt(q, 2) : H.fmt(whole);
    if (frac > 0.94) return H.fmt(whole + 1);
    for (var i = 0; i < FRACTIONS.length; i++) {
      if (Math.abs(frac - FRACTIONS[i][0]) < 0.06) return (whole ? whole : '') + FRACTIONS[i][1];
    }
    return H.fmt(q, 1);
  };

  /* ------------------------------------------------------------------ */
  /* Nutrition math                                                       */
  /* ------------------------------------------------------------------ */
  H.foodById = function (id) { return H.foods.find(function (f) { return f.id === id; }) || null; };
  H.recipeById = function (id) { return H.recipes.find(function (r) { return r.id === id; }) || null; };
  H.recipeForFood = function (foodId) { return H.recipes.find(function (r) { return r.foodId === foodId; }) || null; };
  H.unitOf = function (food) { return food && food.unit === 'ml' ? 'ml' : 'g'; };
  H.portionText = function (food, grams) {
    var g = grams == null ? food.portion.grams : grams;
    if (grams != null && grams !== food.portion.grams) return H.fmt(g) + ' ' + H.unitOf(food);
    return food.portion.label + ' (' + H.fmt(g) + ' ' + H.unitOf(food) + ')';
  };
  /** nutrients for `grams` of a food (per100 based) */
  H.nutrients = function (food, grams) {
    var f = (grams == null ? food.portion.grams : grams) / 100, out = {};
    NUTRIENTS.forEach(function (k) {
      var v = food.per100[k];
      out[k] = v == null ? null : v * f;
    });
    return out;
  };
  H.scaleNutrients = function (n, factor) {
    var out = {};
    NUTRIENTS.forEach(function (k) { out[k] = n[k] == null ? null : n[k] * factor; });
    return out;
  };
  H.sumNutrients = function (list) {
    var out = {};
    NUTRIENTS.forEach(function (k) { out[k] = 0; });
    list.forEach(function (n) {
      if (!n) return;
      NUTRIENTS.forEach(function (k) { out[k] += n[k] || 0; });
    });
    return out;
  };
  /** % of energy from carbs / protein / fat (Atwater 4-4-9) */
  H.energyShare = function (n) {
    var c = (n.carbs || 0) * 4, p = (n.protein || 0) * 4, f = (n.fat || 0) * 9, t = c + p + f;
    if (!t) return { carbs: 0, protein: 0, fat: 0 };
    return { carbs: (c / t) * 100, protein: (p / t) * 100, fat: (f / t) * 100 };
  };

  /* ------------------------------------------------------------------ */
  /* Search (typo tolerant, Indonesian-friendly)                          */
  /* ------------------------------------------------------------------ */
  H.norm = function (s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  };
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      var rowMin = i;
      for (j = 1; j <= b.length; j++) {
        var cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  // set by scoreText: true when its last non-zero score needed a typo match (one or two edits)
  var lastFuzzy = false;
  /**
   * 0–100 match score of query `q` (normalised, split into `tokens`) against `text`.
   * `inWord` overrides the score for a literal hit inside a word (default 52).
   */
  function scoreText(q, tokens, text, inWord) {
    lastFuzzy = false;
    var t = H.norm(text);
    if (!t) return 0;
    if (t === q) return 100;
    if (t.indexOf(q) === 0) return 92;
    var words = t.split(' ');
    if (words.some(function (w) { return w.indexOf(q) === 0; })) return 84;
    if (q.length >= 3 && t.indexOf(q) > -1) return inWord || 52; // inside a word ("ayam" in "bayam")
    var total = 0;
    for (var i = 0; i < tokens.length; i++) {
      var qt = tokens[i], best = 0;
      for (var j = 0; j < words.length; j++) {
        var w = words[j];
        if (w === qt) best = Math.max(best, 1);
        else if (w.indexOf(qt) === 0) best = Math.max(best, 0.9);
        else if (qt.length >= 3 && w.indexOf(qt) > -1) best = Math.max(best, 0.7);
        else if (qt.length >= 4) {
          var d = Math.min(lev(qt, w, 2), lev(qt, w.slice(0, qt.length), 2));
          if (d <= 1) best = Math.max(best, 0.6);
          else if (d <= 2 && qt.length >= 7) best = Math.max(best, 0.45);
        }
      }
      if (!best) return 0;
      if (best < 0.7) lastFuzzy = true; // only the typo branches score below 0.7
      total += best;
    }
    return 30 + (40 * total) / tokens.length;
  }
  /** the scorer behind searchFoods/searchRecipes, for pages that explain a match (resep "Pakai: …") */
  H.scoreText = function (q, tokens, text, inWord) { return scoreText(q, tokens, text, inWord); };
  function rank(list, query, fields, opts) {
    var q = H.norm(query);
    opts = opts || {};
    if (!q) return [];
    var tokens = q.split(' ');
    var out = [];
    list.forEach(function (item) {
      var best = 0, exact = false;
      fields(item).forEach(function (pair) {
        var s = scoreText(q, tokens, pair[0]) * pair[1];
        if (s > 0 && !lastFuzzy) exact = true;
        if (s > best) best = s;
      });
      if (best > 0) out.push({ item: item, score: best, fuzzy: !exact });
    });
    // dropFuzzy: when some item really contains the words, hide items that only matched by a typo
    // ("asam" must not list "ayam" recipes next to the ones made with asam)
    if (opts.dropFuzzy && out.some(function (r) { return !r.fuzzy; })) out = out.filter(function (r) { return !r.fuzzy; });
    out.sort(function (a, b) { return b.score - a.score || (opts.name(a.item)).localeCompare(opts.name(b.item), H.lang); });
    // when there are strong matches, drop the weak typo tail ("sate" should not list "semangka")
    if (opts.trim !== false && out.length) {
      var cut = out[0].score >= 55 ? 55 : out[0].score * 0.6;
      out = out.filter(function (r) { return r.score >= cut; });
    }
    return opts.limit ? out.slice(0, opts.limit) : out;
  }
  /** Indonesian category label, for English search ("minuman" still finds drinks) */
  function categoryLabelId(id) {
    var c = H.CATEGORIES.find(function (x) { return x.id === id; });
    return c ? c.labelId || c.label : '';
  }
  /**
   * returns [{item: food, score}] best first. In English the aliases already hold the Indonesian
   * name and aliases (see overlayData), and the Indonesian category label is searched too.
   */
  H.searchFoods = function (query, opts) {
    opts = opts || {};
    var list = opts.category ? H.foods.filter(function (f) { return f.category === opts.category; }) : H.foods;
    return rank(list, query, function (f) {
      var fields = [[f.name, 1], [H.categoryLabel(f.category), 0.55]];
      if (H.lang === 'en') fields.push([categoryLabelId(f.category), 0.55]);
      (f.aliases || []).forEach(function (a) { fields.push([a, 0.96]); });
      return fields;
    }, { limit: opts.limit, trim: opts.trim, name: function (f) { return f.name; } });
  };
  /** in English also matches the Indonesian title, region, tags and ingredient names */
  H.searchRecipes = function (query, opts) {
    opts = opts || {};
    var en = H.lang === 'en';
    return rank(H.recipes, query, function (r) {
      var fields = [[r.title, 1], [r.region || '', 0.6]];
      if (en) fields.push([r.titleId || '', 0.96], [r.regionId || '', 0.6]);
      (r.tags || []).forEach(function (t) { fields.push([t, 0.8]); });
      if (en) (r.tagsId || []).forEach(function (t) { fields.push([t, 0.8]); });
      (r.ingredientGroups || []).forEach(function (g) {
        g.items.forEach(function (it) {
          fields.push([it.name, 0.5]);
          if (en && it.nameId) fields.push([it.nameId, 0.5]);
        });
      });
      return fields;
    }, { limit: opts.limit, trim: false, dropFuzzy: true, name: function (r) { return r.title; } });
  };
  /** wrap the first case-insensitive match of `q` in <mark> (escaped) */
  H.highlight = function (text, q) {
    var s = String(text), nq = String(q || '').trim();
    if (!nq) return H.esc(s);
    var i = s.toLowerCase().indexOf(nq.toLowerCase());
    if (i < 0) return H.esc(s);
    return H.esc(s.slice(0, i)) + '<mark>' + H.esc(s.slice(i, i + nq.length)) + '</mark>' + H.esc(s.slice(i + nq.length));
  };

  /* ------------------------------------------------------------------ */
  /* Storage                                                              */
  /* ------------------------------------------------------------------ */
  var PREFIX = 'hical.v2.';
  H.store = {
    get: function (k, fallback) {
      try {
        var v = localStorage.getItem(PREFIX + k);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set: function (k, v) {
      try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); return true; } catch (e) { return false; }
    },
    remove: function (k) { try { localStorage.removeItem(PREFIX + k); } catch (e) { /* ignore */ } }
  };
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key.indexOf(PREFIX) !== 0) return;
    var k = e.key.slice(PREFIX.length);
    if (k === 'journal') H.emit('hical:journal');
    if (k === 'profile') H.emit('hical:profile');
    if (k === 'recent') H.emit('hical:recent');
    if (k === 'theme') applyStoredTheme();
  });

  /* ------------------------------------------------------------------ */
  /* Calculator                                                           */
  /* ------------------------------------------------------------------ */
  H.GOALS = [
    { id: 'turun', label: 'Turunkan berat', delta: -500, note: 'Defisit ±500 kkal/hari, kira-kira 0,5 kg per minggu.' },
    { id: 'jaga', label: 'Jaga berat', delta: 0, note: 'Makan sesuai kebutuhan energi harianmu.' },
    { id: 'naik', label: 'Naikkan berat', delta: 300, note: 'Surplus ±300 kkal/hari untuk kenaikan bertahap.' }
  ];
  translateLabels(H.GOALS, ['label', 'note']);
  H.calc = {
    /** Mifflin–St Jeor. sex: 'm' | 'f'; weight kg; height cm; age years */
    bmr: function (p) { return 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161); },
    bmi: function (weight, heightCm) { var m = heightCm / 100; return weight / (m * m); },
    /** Kemenkes categories: BMI rounded to 1 decimal, last category whose min ≤ value (REF.bmi sorted ascending) */
    bmiCategory: function (bmi) {
      var cats = (H.REF.bmi || []).slice().sort(function (a, b) { return (a.min == null ? -1 : a.min) - (b.min == null ? -1 : b.min); });
      var r = Math.round(bmi * 10) / 10, found = cats[0] || null;
      cats.forEach(function (c) { if (c.min == null || r >= c.min) found = c; });
      return found;
    },
    /** full plan → target kcal and macro grams */
    plan: function (p) {
      var bmr = H.calc.bmr(p);
      var tdee = bmr * p.factor;
      var goal = H.GOALS.find(function (g) { return g.id === p.goal; }) || H.GOALS[1];
      var kcal = tdee + goal.delta;
      var floor = (H.REF.floor || {})[p.sex === 'm' ? 'male' : 'female'] || 0;
      var floorApplied = false;
      // never cut below the floor; if needs are already below it, don't cut at all
      if (goal.delta < 0 && kcal < floor) { kcal = Math.min(tdee, floor); floorApplied = true; }
      kcal = Math.round(kcal / 10) * 10;
      var preset = (H.REF.macroPresets || []).find(function (m) { return m.id === p.preset; }) ||
        (H.REF.macroPresets || [])[0] || { carbs: 55, protein: 15, fat: 30 };
      return {
        bmr: bmr,
        tdee: tdee,
        kcal: kcal,
        floorApplied: floorApplied,
        preset: preset,
        target: {
          kcal: kcal,
          carbs: Math.round((kcal * preset.carbs) / 100 / 4),
          protein: Math.round((kcal * preset.protein) / 100 / 4),
          fat: Math.round((kcal * preset.fat) / 100 / 9),
          fiber: Math.round((kcal / 1000) * 14),
          sodium: H.REF.akg.sodium,
          sugar: H.REF.akg.sugar
        }
      };
    },
    /** minutes of an activity (MET) to burn kcal at a body weight */
    burnMinutes: function (kcal, met, weightKg) {
      var perMin = (met * 3.5 * weightKg) / 200;
      return perMin ? kcal / perMin : 0;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Profile (personal target)                                            */
  /* ------------------------------------------------------------------ */
  /**
   * Daily targets core accepts from storage (kcal). Covers everything Kalkulator can produce
   * (about 470–8.570 kkal) and still rejects corrupt values. Import and Kalkulator use the same rule.
   */
  H.TARGET_KCAL = { min: 400, max: 10000 };
  H.profile = {
    get: function () { var p = H.store.get('profile', null); return p && typeof p === 'object' && !Array.isArray(p) ? p : null; },
    /** returns false when the browser refused to store it */
    save: function (p) { p.savedAt = Date.now(); var ok = H.store.set('profile', p); H.emit('hical:profile'); return ok; },
    clear: function () { H.store.remove('profile'); H.emit('hical:profile'); },
    /** true when `k` kcal is a daily target the labels will use */
    validKcal: function (k) { k = Number(k); return isFinite(k) && k >= H.TARGET_KCAL.min && k <= H.TARGET_KCAL.max; },
    /** daily reference: personal target when saved, otherwise BPOM label reference */
    target: function () {
      var p = H.profile.get();
      var t = p && typeof p === 'object' && p.target && typeof p.target === 'object' ? p.target : null;
      var kcal = t ? Number(t.kcal) : 0;
      if (H.profile.validKcal(kcal)) {
        var out = Object.assign({ personal: true }, H.REF.akg);
        ['protein', 'fat', 'carbs', 'fiber', 'sodium', 'sugar'].forEach(function (k) {
          var v = Number(t[k]);
          if (isFinite(v) && v > 0) out[k] = v;
        });
        out.kcal = kcal;
        return out;
      }
      return Object.assign({ personal: false }, H.REF.akg);
    },
    weight: function () { var p = H.profile.get(); var w = Number(p && p.weight); return isFinite(w) && w >= 20 && w <= 400 ? w : 60; }
  };

  /* ------------------------------------------------------------------ */
  /* Journal                                                              */
  /* ------------------------------------------------------------------ */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  H.journal = {
    key: function (d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); },
    parseKey: function (k) { var a = String(k).split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); },
    shiftKey: function (k, days) { var d = H.journal.parseKey(k); d.setDate(d.getDate() + days); return H.journal.key(d); },
    all: function () { var a = H.store.get('journal', {}); return a && typeof a === 'object' && !Array.isArray(a) ? a : {}; },
    _list: function (all, k) { if (!Array.isArray(all[k])) all[k] = []; all[k] = all[k].filter(function (e) { return e && typeof e === 'object'; }); return all[k]; },
    _save: function (all) { var ok = H.store.set('journal', all); H.emit('hical:journal'); return ok; },
    day: function (k) {
      var d = H.journal.all()[k || H.journal.key()];
      return Array.isArray(d) ? d.filter(function (e) { return e && typeof e === 'object'; }) : [];
    },
    /* Writes report a refused save (storage full or blocked) instead of pretending it worked:
       add → null, update/remove → false (null = entry not found), restore/setDay → false,
       clearDay → false (otherwise the removed entries). */
    /** entry: {foodId, grams, meal} or {recipeId, servings, meal} */
    add: function (k, entry) {
      var all = H.journal.all();
      k = k || H.journal.key();
      var e = Object.assign({ id: H.uid(), at: Date.now() }, entry);
      if (e.grams != null) e.grams = Math.max(1, Math.round(e.grams));
      H.journal._list(all, k).push(e);
      if (!H.journal._save(all)) return null;
      return e;
    },
    update: function (k, id, patch) {
      var all = H.journal.all(), list = H.journal._list(all, k);
      var e = list.find(function (x) { return x.id === id; });
      if (!e) return null;
      Object.assign(e, patch);
      if (e.grams != null) e.grams = Math.max(1, Math.round(e.grams));
      if (!H.journal._save(all)) return false;
      return e;
    },
    remove: function (k, id) {
      var all = H.journal.all(), list = H.journal._list(all, k);
      var i = list.findIndex(function (x) { return x.id === id; });
      if (i < 0) return null;
      var removed = list.splice(i, 1)[0];
      if (!list.length) delete all[k];
      if (!H.journal._save(all)) return false;
      return { entry: removed, index: i };
    },
    restore: function (k, entry, index) {
      var all = H.journal.all(), list = H.journal._list(all, k);
      list.splice(Math.min(index == null ? list.length : index, list.length), 0, entry);
      return H.journal._save(all);
    },
    clearDay: function (k) {
      var all = H.journal.all(), old = all[k] || [];
      delete all[k];
      return H.journal._save(all) ? old : false;
    },
    setDay: function (k, entries) {
      var all = H.journal.all();
      if (entries && entries.length) all[k] = entries; else delete all[k];
      return H.journal._save(all);
    },
    /**
     * name / amount / nutrients / link for one entry; null when its food or recipe no longer exists.
     * Energy is rounded here, once, so every total is the sum of the whole numbers shown per entry.
     */
    info: function (e) {
      if (!e || typeof e !== 'object') return null;
      var n;
      if (e.recipeId) {
        var r = H.recipeById(e.recipeId);
        if (!r) return null;
        var s = Number(e.servings) > 0 ? Number(e.servings) : 1;
        n = H.scaleNutrients(r.perServing, s);
        if (n.kcal != null) n.kcal = Math.round(n.kcal);
        return {
          name: r.title,
          amount: H.t('{n} porsi', { n: H.fmtQty(s) }),
          nutrients: n,
          href: 'masak.html?id=' + encodeURIComponent(r.id),
          kind: 'recipe'
        };
      }
      var f = H.foodById(e.foodId);
      if (!f) return null;
      if (!(Number(e.grams) > 0)) e = Object.assign({}, e, { grams: f.portion.grams });
      n = H.nutrients(f, e.grams);
      if (n.kcal != null) n.kcal = Math.round(n.kcal);
      return {
        name: f.name,
        amount: e.grams === f.portion.grams ? H.portionText(f) : H.fmt(e.grams) + ' ' + H.unitOf(f),
        nutrients: n,
        href: 'makanan.html?id=' + encodeURIComponent(f.id),
        kind: 'food',
        food: f
      };
    },
    totals: function (k) {
      return H.sumNutrients(H.journal.day(k).map(function (e) { var i = H.journal.info(e); return i && i.nutrients; }));
    },
    defaultMeal: function (d) {
      var h = (d || new Date()).getHours();
      if (h < 10) return 'sarapan';
      if (h < 14) return 'siang';
      if (h < 17) return 'camilan';
      if (h < 21) return 'malam';
      return 'camilan';
    }
  };

  /* Recently viewed foods */
  H.recent = {
    add: function (id) {
      var cur = H.store.get('recent', []);
      var list = (Array.isArray(cur) ? cur : []).filter(function (x) { return x !== id; });
      list.unshift(id);
      H.store.set('recent', list.slice(0, 8));
    },
    list: function () { var cur = H.store.get('recent', []); return (Array.isArray(cur) ? cur : []).map(H.foodById).filter(Boolean); }
  };

  /* ------------------------------------------------------------------ */
  /* Theme                                                                */
  /* ------------------------------------------------------------------ */
  H.theme = {
    get: function () { return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'; },
    set: function (t) {
      document.documentElement.dataset.theme = t;
      H.store.set('theme', t);
      H.$$('[data-theme-toggle]').forEach(syncThemeButton);
    },
    toggle: function () { H.theme.set(H.theme.get() === 'dark' ? 'light' : 'dark'); }
  };
  function syncThemeButton(btn) {
    var dark = H.theme.get() === 'dark';
    btn.innerHTML = H.ui.icon(dark ? 'sun' : 'moon');
    btn.setAttribute('aria-label', dark ? H.t('Ganti ke mode terang') : H.t('Ganti ke mode gelap'));
    btn.setAttribute('title', dark ? H.t('Mode terang') : H.t('Mode gelap'));
  }
  /** follow a theme picked in another tab, or while this page sat in the back/forward cache */
  function applyStoredTheme() {
    var t = H.store.get('theme');
    if (t !== 'dark' && t !== 'light') return;
    document.documentElement.dataset.theme = t;
    if (H.ui) H.$$('[data-theme-toggle]').forEach(syncThemeButton);
  }

  /* ------------------------------------------------------------------ */
  /* UI                                                                   */
  /* ------------------------------------------------------------------ */
  var ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    flame: '<path d="M12 22c4 0 7-2.7 7-7 0-3.5-2.5-6.5-4.5-8.5 0 2.5-1.5 4-3 4.5C11.5 8 10 5 8.5 3 8 6.5 5 9 5 14.5 5 19 8 22 12 22z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
    printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    utensils: '<path d="M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3zm0 0v7"/>',
    pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
    scale: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15zM20 17v5H6.5A2.5 2.5 0 0 1 4 19.5"/>',
    maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
    walk: '<circle cx="13" cy="4" r="2"/><path d="m9 20 3-6 3 3v5M7 12l2-4 4 1 3 3 3 1M9 8l-2 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'
  };
  H.ui = {};
  H.ui.icon = function (name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  };

  /* [width, height, optional focal point for object-position when a frame crops the photo] */
  var IMG = {
    pizza: [990, 743], 'gado-gado': [990, 743], rendang: [990, 743],
    'pizza-tall': [582, 800], 'gado-gado-tall': [582, 800], 'rendang-tall': [582, 800],
    'ayam-bakar': [1000, 652, '85% 50%'], 'mi-kuah-sapi': [1000, 652]
  };
  H.ui.hasImage = function (key) { return !!(key && IMG[key]); };
  /** <picture> with AVIF + JPEG fallback. opts: {tall, eager, cls} */
  H.ui.picture = function (key, alt, opts) {
    opts = opts || {};
    var k = opts.tall && IMG[key + '-tall'] ? key + '-tall' : key;
    var d = IMG[k];
    if (!d) return '';
    return '<picture><source type="image/avif" srcset="assets/img/' + k + '.avif">' +
      '<img class="' + (opts.cls || '') + '" src="assets/img/' + k + '.jpg" alt="' + H.esc(alt || '') + '" width="' + d[0] + '" height="' + d[1] + '"' +
      (d[2] ? ' style="object-position:' + d[2] + '"' : '') +
      (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"></picture>';
  };

  /** horizontal energy-split bar (carbs / protein / fat) */
  H.ui.macroBar = function (n, opts) {
    opts = opts || {};
    var s = H.energyShare(n);
    function seg(k) { return s[k] >= 0.5 ? '<span class="macrobar__seg macrobar__seg--' + k + '" style="width:' + s[k].toFixed(1) + '%"></span>' : ''; }
    var label = H.t('Sumber energi: karbohidrat {carbs}%, protein {protein}%, lemak {fat}%', { carbs: Math.round(s.carbs), protein: Math.round(s.protein), fat: Math.round(s.fat) });
    var bar = '<div class="macrobar' + (opts.large ? ' macrobar--lg' : '') + '" ' +
      (opts.hidden ? 'aria-hidden="true"' : 'role="img" aria-label="' + label + '"') + '>' +
      seg('carbs') + seg('protein') + seg('fat') + '</div>';
    if (!opts.legend) return bar;
    return bar + '<div class="macro-legend" aria-hidden="true">' +
      '<span><i class="dot--carbs"></i>' + H.t('Karbohidrat') + ' <b>' + Math.round(s.carbs) + '%</b></span>' +
      '<span><i class="dot--protein"></i>' + H.t('Protein') + ' <b>' + Math.round(s.protein) + '%</b></span>' +
      '<span><i class="dot--fat"></i>' + H.t('Lemak') + ' <b>' + Math.round(s.fat) + '%</b></span></div>';
  };

  /** ' lang="id"' when an English page shows a name still in Indonesian (untranslated dish name) */
  function idLangAttr(name, original) {
    return H.lang === 'en' && original != null && name === original ? ' lang="id"' : '';
  }
  H.i18n.idLangAttr = idLangAttr;
  /** food tile (link to detail) */
  H.ui.foodTile = function (f) {
    var n = H.nutrients(f, f.portion.grams);
    return '<a class="tile" href="makanan.html?id=' + encodeURIComponent(f.id) + '">' +
      '<span class="eyebrow tile__cat">' + H.esc(H.categoryLabel(f.category)) + '</span>' +
      '<span class="tile__name"' + idLangAttr(f.name, f.nameId) + '>' + H.esc(f.name) + '</span>' +
      '<span class="tile__energy"><span class="num tile__kcal">' + H.fmt(n.kcal) + '</span><span class="tile__unit">' + H.t('kkal') + '</span></span>' +
      '<span class="tile__portion">' + H.t('per {portion}', { portion: H.escNb(H.portionText(f)) }) + '</span>' +
      H.ui.macroBar(n, { hidden: true }) + '</a>';
  };

  var COVERS = ['', 'rcover--sambal', 'rcover--telang'];
  /** coloured motif for a recipe without a photo; no text, every caller shows the title beside it */
  H.ui.recipeCover = function (r) {
    var i = 0;
    for (var c = 0; c < r.id.length; c++) i += r.id.charCodeAt(c);
    return '<div class="rcover ' + COVERS[i % COVERS.length] + '" aria-hidden="true"></div>';
  };
  H.ui.recipeMedia = function (r, opts) {
    return H.ui.hasImage(r.image) ? H.ui.picture(r.image, opts && opts.alt != null ? opts.alt : '', opts) : H.ui.recipeCover(r);
  };
  /**
   * recipe card (link to masak.html). opts.hint: trusted HTML placed right after the title
   * (resep's "Pakai: …" badge). Missing optional fields are left out, never shown as "undefined" or "0 porsi".
   */
  H.ui.recipeCard = function (r, opts) {
    var hint = opts && typeof opts === 'object' && opts.hint ? opts.hint : ''; // Array.map passes an index here
    function pos(v) { v = Number(v); return isFinite(v) && v > 0 ? v : 0; }
    var mins = pos(r.prepMinutes) + pos(r.cookMinutes), serv = pos(r.servings);
    var kcal = r.perServing ? r.perServing.kcal : null;
    kcal = kcal == null || kcal === '' ? null : Number(kcal);
    if (kcal != null && !(isFinite(kcal) && kcal >= 0)) kcal = null;
    // difficulty is an Indonesian id ("Sedang"): only its label is translated
    var diff = r.difficulty && typeof r.difficulty !== 'object' ? H.t(String(r.difficulty)) : r.difficulty;
    var meta = [r.region, diff].filter(function (v) { return v && typeof v !== 'object'; }).map(H.esc).join(' · ');
    return '<a class="rcard" href="masak.html?id=' + encodeURIComponent(r.id) + '">' +
      '<div class="rcard__media">' + H.ui.recipeMedia(r) + '</div>' +
      '<div class="rcard__body">' +
      (meta ? '<span class="eyebrow">' + meta + '</span>' : '') +
      '<h3 class="rcard__title"' + idLangAttr(r.title, r.titleId) + '>' + H.esc(r.title) + '</h3>' +
      hint +
      (r.blurb ? '<p class="rcard__blurb">' + H.esc(r.blurb) + '</p>' : '') +
      '<div class="rcard__meta">' +
      (mins ? '<span>' + H.ui.icon('clock') + H.fmtMinutes(mins) + '</span>' : '') +
      (serv ? '<span>' + H.ui.icon('users') + H.t('{n} porsi', { n: H.fmt(serv) }) + '</span>' : '') +
      (kcal != null ? '<span>' + H.ui.icon('flame') + H.t('{n} kkal/porsi', { n: H.fmt(kcal) }) + '</span>' : '') +
      '</div></div></a>';
  };

  /**
   * "Informasi Nilai Gizi" label.
   * n: nutrients; opts: {name, nameLang ("id" for a dish name left in Indonesian), serving, level (heading level, default 2), sticker, target, id}
   */
  H.ui.nutritionLabel = function (n, opts) {
    opts = opts || {};
    var t = opts.target || H.profile.target();
    var lvl = opts.level || 2;
    function pct(v, ref) { return v == null || !ref ? '' : Math.round((v / ref) * 100) + '%'; }
    function row(label, val, unit, p, sub) {
      label = H.t(label);
      return '<div class="nlabel__row' + (sub ? ' nlabel__row--sub' : '') + '"><span>' + (sub ? label : '<b>' + label + '</b>') + ' ' +
        (val == null ? '<span class="nlabel__na" aria-hidden="true">–</span><span class="visually-hidden">' + H.t('tidak ada data') + '</span>' : (unit === 'mg' ? H.fmt(val) : H.fmtG(val)) + ' ' + unit) +
        '</span><span>' + (p ? '<span class="visually-hidden">' + H.t('AKG') + ' </span>' + p : '') + '</span></div>';
    }
    var kkal = H.t('kkal');
    var foot = t.personal
      ? H.t('*Persen AKG berdasarkan target energimu, {kcal} kkal per hari, dari <a href="kalkulator.html">Kalkulator</a>.', { kcal: H.fmt(t.kcal) })
      : H.esc(H.REF.footnote);
    return '<section class="nlabel' + (opts.sticker ? ' nlabel--sticker' : '') + '"' + (opts.id ? ' id="' + opts.id + '"' : '') +
      ' aria-label="' + (opts.name ? H.t('Informasi nilai gizi {name}', { name: H.esc(opts.name) }) : H.t('Informasi nilai gizi')) + '">' +
      '<h' + lvl + ' class="nlabel__title">' + H.t('Informasi Nilai Gizi') + '</h' + lvl + '>' +
      (opts.name ? '<p class="nlabel__name"' + (opts.nameLang ? ' lang="' + H.esc(opts.nameLang) + '"' : '') + '>' + H.esc(opts.name) + '</p>' : '') +
      '<div class="nlabel__serving"><span>' + H.t('Takaran saji') + '</span><span>' + H.escNb(opts.serving || '') + '</span></div>' +
      '<div class="nlabel__rule"></div>' +
      '<p class="nlabel__caps">' + H.t('Jumlah per sajian') + '</p>' +
      '<div class="nlabel__energy"><span class="nlabel__energy-label">' + H.t('Energi total') + '</span>' +
      '<span class="nlabel__energy-val"><span class="num">' + H.fmt(n.kcal) + '</span> ' + kkal + '</span></div>' +
      '<div class="nlabel__sub"><span>' + H.t('Energi dari lemak') + '</span><span>' + H.fmt((n.fat || 0) * 9) + ' ' + kkal + '</span></div>' +
      '<div class="nlabel__rule nlabel__rule--mid"></div>' +
      '<div class="nlabel__akg" aria-hidden="true">' + H.t('% AKG*') + '</div>' +
      row('Lemak total', n.fat, 'g', pct(n.fat, t.fat)) +
      row('Protein', n.protein, 'g', pct(n.protein, t.protein)) +
      row('Karbohidrat total', n.carbs, 'g', pct(n.carbs, t.carbs)) +
      row('Serat pangan', n.fiber, 'g', pct(n.fiber, t.fiber), true) +
      row('Gula', n.sugar, 'g', '', true) +
      row('Natrium', n.sodium, 'mg', pct(n.sodium, t.sodium)) +
      '<div class="nlabel__rule"></div>' +
      '<p class="nlabel__foot">' + foot + '</p></section>';
  };

  /** full-page "not found" state; renders the page's h1 unless o.heading says otherwise */
  H.ui.notFound = function (el, o) {
    var tag = /^(h[1-6]|p)$/.test(o.heading || '') ? o.heading : 'h1';
    el.innerHTML = '<div class="wrap section"><div class="empty">' +
      '<' + tag + ' class="empty__title">' + H.esc(o.title) + '</' + tag + '><p class="muted">' + H.esc(o.text) + '</p>' +
      '<a class="btn btn--primary" href="' + H.esc(o.href) + '">' + H.esc(o.linkText) + '</a></div></div>';
  };

  /* ----- Toasts ----- */
  /** keep space under the last Tab stop for a visible toast (WCAG 2.4.11): it must never cover the focused control */
  function padForToasts() {
    var root = document.documentElement, host = H.$('.toasts');
    var live = host && !host.closest('dialog') && host.querySelector('.toast:not(.is-leaving)');
    root.style.scrollPaddingBottom = live ? Math.ceil(innerHeight - host.getBoundingClientRect().top + 16) + 'px' : '';
  }
  /** pages that move the toast host (kalkulator's sticky bar) call this again so the padding never goes stale */
  H.ui.padToasts = padForToasts;
  /**
   * msg: plain text. opts: {actions: [{label, onClick, href}], timeout, returnFocus}.
   * Toasts without actions close after `timeout` (5 s). Toasts with actions (undo, links) stay until
   * they are used or closed with "Tutup" / Escape, so keyboard users can always reach them; only the
   * newest one stays open.
   */
  H.ui.toast = function (msg, opts) {
    opts = opts || {};
    var actions = opts.actions || [];
    var ret = opts.returnFocus || document.activeElement;
    var host = H.$('.toasts');
    if (!host) {
      host = document.createElement('div');
      host.className = 'toasts';
      host.setAttribute('role', 'status');
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    // toasts must sit inside an open modal dialog, or they are inert and hidden behind it
    var modal = null;
    try { modal = document.querySelector('dialog:modal'); } catch (e) { modal = document.querySelector('dialog[open]'); }
    var parent = modal || document.body;
    if (host.parentNode !== parent) parent.appendChild(host);
    // a new undo replaces the previous one instead of piling up
    if (actions.length) {
      H.$$('.toast.has-actions:not(.is-leaving)', host).forEach(function (old) { if (old._close) old._close(); });
    }
    var el = document.createElement('div');
    el.className = 'toast' + (actions.length ? ' has-actions' : '');
    el.innerHTML = '<span class="toast__msg"></span>';
    el.firstChild.textContent = msg;
    /** after an action or "Tutup", put focus back where it was instead of dropping it on <body> */
    function giveBackFocus() {
      if (el.contains(document.activeElement) && ret && ret !== document.body && ret.isConnected && typeof ret.focus === 'function') ret.focus();
    }
    actions.forEach(function (a) {
      var b = document.createElement(a.href ? 'a' : 'button');
      b.className = 'toast__action';
      b.textContent = a.label;
      if (a.href) b.href = a.href; else b.type = 'button';
      b.addEventListener('click', function () {
        if (a.onClick) a.onClick();
        if (!a.href) giveBackFocus();
        close();
      });
      el.appendChild(b);
    });
    var timer = null;
    if (actions.length) {
      var x = document.createElement('button');
      x.type = 'button';
      x.className = 'toast__close';
      x.setAttribute('aria-label', H.t('Tutup'));
      x.innerHTML = H.ui.icon('x');
      x.addEventListener('click', function () { giveBackFocus(); close(); });
      el.appendChild(x);
      el.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        e.preventDefault(); // inside a modal (cook mode, add sheet) Escape closes only the toast
        e.stopPropagation();
        giveBackFocus();
        close();
      });
    } else {
      var restart = function (ms) { clearTimeout(timer); timer = setTimeout(close, ms); };
      restart(opts.timeout || 5000);
      el.addEventListener('mouseenter', function () { clearTimeout(timer); });
      el.addEventListener('mouseleave', function () { restart(2500); });
      el.addEventListener('focusin', function () { clearTimeout(timer); });
      el.addEventListener('focusout', function (e) { if (!el.contains(e.relatedTarget)) restart(2500); });
    }
    host.appendChild(el);
    padForToasts();
    function close() {
      clearTimeout(timer);
      if (!el.parentNode || el.classList.contains('is-leaving')) return;
      el.classList.add('is-leaving');
      padForToasts();
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); padForToasts(); }, 200);
    }
    el._close = close;
    // the focused control may already sit where the toast appeared
    var fa = document.activeElement;
    if (fa && fa !== document.body && !el.contains(fa) && !host.closest('dialog')) {
      var fr = fa.getBoundingClientRect(), hr = host.getBoundingClientRect();
      if (fr.bottom > hr.top && fr.top < hr.bottom) fa.scrollIntoView({ block: 'nearest' });
    }
    return { close: close };
  };

  /* ----- Accessible combobox (search with suggestions) ----- */
  var cbCount = 0;
  /**
   * input: <input> inside .search
   * opts: {search(q) -> items, render(item, q) -> html, onPick(item), onSubmit(q, items), label, empty(q) -> html, minChars}
   */
  H.ui.combobox = function (input, opts) {
    var wrap = input.closest('.search') || input.parentNode;
    var id = input.id || 'cb' + (++cbCount);
    input.id = id;
    var list = document.createElement('ul');
    list.className = 'listbox';
    list.id = id + '-list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', opts.label || H.t('Saran pencarian'));
    list.hidden = true;
    wrap.appendChild(list);
    var live = document.createElement('div');
    live.className = 'visually-hidden';
    live.setAttribute('aria-live', 'polite');
    wrap.appendChild(live);
    // announce once typing pauses, not on every keystroke; the arrow-key hint only once per focus
    var hinted = false, HINT = H.t('Gunakan panah atas dan bawah untuk memilih.');
    var say = H.debounce(function (t) {
      if (live.textContent === t) return;
      live.textContent = t;
      if (t.indexOf(HINT) > -1) hinted = true;
    }, 500);
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', list.id);
    input.setAttribute('autocomplete', 'off');
    var items = [], active = -1;
    var clearBtn = wrap.querySelector('.search__clear');

    function setOpen(open) {
      list.hidden = !open;
      input.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) { active = -1; input.removeAttribute('aria-activedescendant'); }
    }
    function update() {
      var q = input.value;
      wrap.classList.toggle('has-value', !!q);
      if (q.trim().length < (opts.minChars || 1)) { items = []; list.innerHTML = ''; setOpen(false); say(''); return; }
      items = opts.search(q) || [];
      active = -1;
      if (!items.length) {
        list.innerHTML = '<li class="listbox__empty" role="presentation">' + (opts.empty ? opts.empty(q) : H.t('Tidak ada hasil untuk “{q}”.', { q: H.esc(q) })) + '</li>';
        say(H.t('Tidak ada hasil.'));
      } else {
        list.innerHTML = items.map(function (it, i) {
          return '<li class="listbox__opt" role="option" id="' + list.id + '-' + i + '" aria-selected="false" data-i="' + i + '">' + opts.render(it, q) + '</li>';
        }).join('');
        say(H.t('{n} saran tersedia.', { n: items.length }) + (hinted ? '' : ' ' + HINT));
      }
      setOpen(true);
    }
    function highlight(i) {
      var opt = list.querySelectorAll('[role="option"]');
      if (!opt.length) return;
      active = (i + opt.length) % opt.length;
      opt.forEach(function (o, j) { o.setAttribute('aria-selected', j === active ? 'true' : 'false'); });
      input.setAttribute('aria-activedescendant', opt[active].id);
      opt[active].scrollIntoView({ block: 'nearest' });
    }
    function pick(i) {
      var it = items[i];
      if (!it) return;
      setOpen(false);
      opts.onPick(it);
    }
    input.addEventListener('input', update);
    input.addEventListener('focus', function () { hinted = false; if (input.value.trim()) update(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) update(); highlight(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); highlight(active - 1); }
      else if (e.key === 'Enter') {
        if (!list.hidden && active > -1) { e.preventDefault(); pick(active); }
        else if (opts.onSubmit) { e.preventDefault(); opts.onSubmit(input.value, items); }
      } else if (e.key === 'Escape') {
        if (!list.hidden) { e.preventDefault(); setOpen(false); items = []; }
        else if (input.value) { e.preventDefault(); input.value = ''; update(); }
      }
    });
    input.addEventListener('blur', function () { setTimeout(function () { setOpen(false); }, 120); });
    list.addEventListener('mousedown', function (e) { e.preventDefault(); });
    list.addEventListener('click', function (e) {
      var li = e.target.closest('[role="option"]');
      if (li) pick(Number(li.dataset.i));
    });
    if (clearBtn) clearBtn.addEventListener('click', function () { input.value = ''; update(); input.focus(); if (opts.onClear) opts.onClear(); });
    return { refresh: update, close: function () { setOpen(false); } };
  };

  /** standard food suggestion row for comboboxes; English also shows the Indonesian name when it differs */
  H.ui.foodOption = function (f, q) {
    var n = H.nutrients(f, f.portion.grams);
    var orig = H.lang === 'en' && f.nameId && H.norm(f.nameId) !== H.norm(f.name) && H.norm(f.name).indexOf(H.norm(f.nameId)) < 0
      ? '<span lang="id">' + H.highlight(f.nameId, q) + '</span> · ' : '';
    return '<span><span class="listbox__name"' + idLangAttr(f.name, f.nameId) + '>' + H.highlight(f.name, q) + '</span><br><span class="listbox__meta">' +
      // English: the longer meta line (it also carries the Indonesian name) must not wrap inside "(300 g)";
      // Indonesian keeps its plain spaces so its markup stays as it was
      orig + H.esc(H.categoryLabel(f.category)) + ' · ' + (H.lang === 'en' ? H.escNb : H.esc)(H.portionText(f)) + '</span></span>' +
      '<span class="listbox__kcal"><b>' + H.fmt(n.kcal) + '</b>' + H.t('kkal') + '</span>';
  };

  /* ----- Add-to-journal dialog ----- */
  var dlg, dlgOpenedAt = 0;
  /** item: {food} or {recipe}; opts: {grams, servings, meal, dayKey} */
  H.ui.addToJournal = function (item, opts) {
    opts = opts || {};
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.className = 'sheet';
      dlg.setAttribute('aria-labelledby', 'atj-eyebrow atj-title');
      document.body.appendChild(dlg);
      dlg.addEventListener('click', function (e) {
        if (e.target === dlg && e.detail < 2 && Date.now() - dlgOpenedAt > 400) dlg.close();
      });
    }
    var food = item.food, recipe = item.recipe;
    var unit = food ? H.unitOf(food) : '';
    var meal = opts.meal || H.journal.defaultMeal();
    var dayKey = opts.dayKey || H.journal.key();
    var isToday = dayKey === H.journal.key();
    var name = food ? food.name : recipe.title;
    /** "1 piring" → "2 piring", "10 tusuk" → "20 tusuk", "½ buah" → "1 buah"; no leading number → "2 porsi".
        English: "1 bowl" → "2 bowls", "1 medium piece + broth" → "2 medium pieces + broth" */
    function doubleLabel(l) {
      var m = /^(½|\d+)\s+(.*)$/.exec(l);
      if (!m) return H.t('2 porsi');
      var rest = m[2];
      if (H.lang === 'en' && m[1] === '1') rest = H.i18n.pluralizeHead(rest);
      return (m[1] === '½' ? '1' : String(Number(m[1]) * 2)) + ' ' + rest;
    }
    // a text field, not type=number: "1.000" must read as one thousand (H.parseAmount), not as 1
    var amountField = food
      ? '<div class="field"><label class="field__label" for="atj-grams">' + H.t('Jumlah') + '<span class="visually-hidden"> ' + (unit === 'ml' ? H.t('dalam mililiter') : H.t('dalam gram')) + '</span></label>' +
        '<div class="cluster" style="--cluster-gap:.5rem">' +
        '<button type="button" class="chip" data-g="' + food.portion.grams + '">' + H.esc(food.portion.label) + '</button>' +
        '<button type="button" class="chip" data-g="' + food.portion.grams * 2 + '">' + H.esc(doubleLabel(food.portion.label)) + '</button>' +
        '<button type="button" class="chip" data-g="100">100 ' + unit + '</button></div>' +
        '<div class="input-unit"><input class="input" id="atj-grams" type="text" inputmode="numeric" autocomplete="off" value="' + Math.round(opts.grams || food.portion.grams) + '" required><span class="input-unit__u" aria-hidden="true">' + unit + '</span></div></div>'
      : '<div class="field"><span class="field__label" id="atj-serv-l">' + H.t('Jumlah porsi') + '</span>' +
        '<div class="stepper" role="group" aria-labelledby="atj-serv-l"><button type="button" data-s="-0.5" aria-label="' + H.t('Kurangi setengah porsi') + '">' + H.ui.icon('minus') + '</button>' +
        '<output id="atj-serv" class="stepper__value" aria-live="polite">' + H.fmtQty(opts.servings || 1) + '</output>' +
        '<button type="button" data-s="0.5" aria-label="' + H.t('Tambah setengah porsi') + '">' + H.ui.icon('plus') + '</button></div></div>';
    var nameOrig = food ? food.nameId : recipe.titleId;
    dlg.innerHTML = '<form method="dialog" class="atj">' +
      '<div class="sheet__head"><div><p class="eyebrow" id="atj-eyebrow">' + (isToday ? H.t('Tambah ke jurnal hari ini') : H.t('Tambah ke jurnal')) + '</p>' +
      '<h2 class="title" id="atj-title" style="font-size:1.5rem;margin-top:.25rem"' + idLangAttr(name, nameOrig) + '>' + H.esc(name) + '</h2></div>' +
      '<button type="button" class="icon-btn" data-close aria-label="' + H.t('Tutup') + '">' + H.ui.icon('x') + '</button></div>' +
      '<div class="sheet__body">' + amountField +
      '<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="field__label" style="margin-bottom:.4rem">' + H.t('Waktu makan') + '</legend><div class="seg seg--block">' +
      H.MEALS.map(function (m) {
        return '<input type="radio" name="atj-meal" id="atj-m-' + m.id + '" value="' + m.id + '"' + (m.id === meal ? ' checked' : '') + '><label for="atj-m-' + m.id + '">' + m.label + '</label>';
      }).join('') + '</div></fieldset>' +
      '<p class="note" style="align-items:center"><span>' + H.t('Energi:') + ' <strong class="tnum" id="atj-kcal"></strong></span></p>' +
      '</div><div class="sheet__foot"><button type="button" class="btn btn--ghost" data-close>' + H.t('Batal') + '</button>' +
      '<button type="submit" class="btn btn--primary">' + H.ui.icon('plus') + H.t('Tambah ke jurnal') + '</button></div></form>';

    var servings = opts.servings || 1;
    var gramsInput = H.$('#atj-grams', dlg);
    function kcal() {
      if (food) {
        var g = H.parseAmount(gramsInput.value) || 0;
        return H.nutrients(food, g).kcal;
      }
      return recipe.perServing.kcal * servings;
    }
    function refresh() { H.$('#atj-kcal', dlg).textContent = H.fmt(kcal()) + ' ' + H.t('kkal'); }
    refresh();
    if (gramsInput) {
      gramsInput.addEventListener('input', refresh);
      H.$$('[data-g]', dlg).forEach(function (b) {
        b.addEventListener('click', function () { gramsInput.value = b.dataset.g; refresh(); });
      });
    }
    H.$$('[data-s]', dlg).forEach(function (b) {
      b.addEventListener('click', function () {
        servings = Math.min(H.LIMITS.servings, Math.max(0.5, servings + Number(b.dataset.s)));
        H.$('#atj-serv', dlg).textContent = H.fmtQty(servings);
        refresh();
      });
    });
    H.$$('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
    H.$('form', dlg).addEventListener('submit', function (e) {
      e.preventDefault();
      var mealSel = (H.$('input[name="atj-meal"]:checked', dlg) || {}).value || meal;
      var entry;
      if (food) {
        var g = Math.round(H.parseAmount(gramsInput.value));
        if (!g || g < 1 || g > H.LIMITS.grams) {
          gramsInput.setAttribute('aria-invalid', 'true');
          gramsInput.focus();
          return;
        }
        gramsInput.removeAttribute('aria-invalid');
        entry = H.journal.add(dayKey, { foodId: food.id, grams: g, meal: mealSel });
      } else {
        entry = H.journal.add(dayKey, { recipeId: recipe.id, servings: servings, meal: mealSel });
      }
      // storage refused the write: say so and keep the sheet open, no success toast
      if (!entry) { H.ui.toast(H.STORE_FAIL, { timeout: 7000 }); return; }
      dlg.close();
      H.ui.toast(H.t('{name} ditambahkan ke {meal}.', { name: name, meal: H.mealLabel(mealSel).toLowerCase() }), {
        actions: [
          { label: H.t('Batalkan'), onClick: function () { H.journal.remove(dayKey, entry.id); H.ui.toast(H.t('Dibatalkan.')); } },
          { label: H.t('Buka jurnal'), href: 'jurnal.html' + (isToday ? '' : '?d=' + dayKey) }
        ]
      });
      if (opts.onAdded) opts.onAdded(entry);
    });
    dlgOpenedAt = Date.now();
    dlg.showModal();
    var first = gramsInput || H.$('[data-s]', dlg);
    if (first) first.focus();
  };

  /* ------------------------------------------------------------------ */
  /* Chrome: header, footer, today chip, menu, shortcuts                  */
  /* ------------------------------------------------------------------ */
  var NAV = [['kalori', 'kalori.html', 'Kalori'], ['resep', 'resep.html', 'Resep'], ['kalkulator', 'kalkulator.html', 'Kalkulator'], ['jurnal', 'jurnal.html', 'Jurnal']];
  /** the other language: the header switch goes there */
  function otherLang() { return H.lang === 'en' ? 'id' : 'en'; }
  /** "Bahasa Indonesia · English": both languages, each named in its own language; the current one is marked */
  function langOptions(cls) {
    return H.LANGS.map(function (l) {
      return '<button type="button" class="' + cls + '" data-lang-to="' + l.id + '" lang="' + l.id + '"' +
        (l.id === H.lang ? ' aria-current="true"' : '') + '>' + l.name + '</button>';
    }).join(cls === 'site-footer__lang-opt' ? '<span aria-hidden="true"> · </span>' : '');
  }
  function headerHTML(page) {
    var active = { makanan: 'kalori', masak: 'resep' }[page] || page;
    var cur = H.LANGS.filter(function (l) { return l.id === H.lang; })[0];
    // visible text is the current language's code; the name says the language and what a press does
    var langLabel = H.lang === 'en' ? H.t('English (EN). Ganti ke Bahasa Indonesia') : 'Bahasa Indonesia (ID). Ganti ke English';
    return '<a class="skip-link" href="#main">' + H.t('Langsung ke konten') + '</a>' +
      '<header class="site-header"><div class="wrap site-header__bar">' +
      '<a class="brand" href="index.html" aria-label="' + H.t('Hi!Cal versi 2, beranda') + '"><span class="brand__hi">Hi!</span>Cal<span class="brand__v" aria-hidden="true">v2</span></a>' +
      '<nav class="nav" id="site-nav" aria-label="' + H.t('Utama') + '"><ul class="nav__list">' +
      NAV.map(function (n) {
        // detail pages (makanan, masak) mark their section, not themselves, as current
        var cur = n[0] === page ? ' aria-current="page"' : n[0] === active ? ' aria-current="true"' : '';
        return '<li><a class="nav__link" href="' + n[1] + '"' + cur + '>' + H.t(n[2]) + '</a></li>';
      }).join('') + '</ul>' +
      // phones: the open menu also offers both languages by name
      '<div class="nav__lang" role="group" aria-label="' + H.t('Bahasa') + '">' + H.ui.icon('globe', 'nav__lang-icon') + langOptions('nav__lang-opt') + '</div></nav>' +
      '<div class="header-actions">' +
      '<a class="today-chip" href="jurnal.html" data-today-chip>' + H.ui.icon('flame') +
      '<span class="today-chip__label">' + H.t('Hari ini') + '</span><span class="today-chip__val"><span class="tnum" data-today-kcal>0</span>' +
      '<span class="today-chip__unit">&nbsp;' + H.t('kkal') + '</span></span><span class="today-chip__fill" aria-hidden="true"></span></a>' +
      '<button class="icon-btn lang-btn" type="button" data-lang-to="' + otherLang() + '" aria-label="' + langLabel + '" title="' + langLabel + '">' +
      H.ui.icon('globe') + '<span class="lang-btn__code">' + cur.code + '</span></button>' +
      '<button class="icon-btn" type="button" data-theme-toggle></button>' +
      '<button class="icon-btn menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="' + H.t('Buka menu') + '">' + H.ui.icon('menu') + '</button>' +
      '</div></div></header>';
  }
  /** hasSearch: the page has a [data-hc-search] field, the only place the "/" shortcut works */
  function footerHTML(hasSearch) {
    return '<footer class="site-footer"><div class="wrap">' +
      '<div class="site-footer__grid">' +
      '<div><a class="brand" href="index.html"><span class="brand__hi">Hi!</span>Cal<span class="brand__v">v2</span></a>' +
      '<p class="site-footer__note">' + H.t('Kalori makanan Indonesia, resep rumahan, dan jurnal makan harian. Semua data tersimpan di peramban kamu sendiri.') + '</p>' +
      (H.REF.disclaimer ? '<p class="site-footer__note">' + H.esc(H.REF.disclaimer) + '</p>' : '') + '</div>' +
      '<div><h2>' + H.t('Jelajahi') + '</h2><ul>' +
      '<li><a href="kalori.html">' + H.t('Kalori makanan') + '</a></li><li><a href="resep.html">' + H.t('Resep') + '</a></li>' +
      '<li><a href="kalkulator.html">' + H.t('Kalkulator kebutuhan') + '</a></li><li><a href="jurnal.html">' + H.t('Jurnal makan') + '</a></li></ul></div>' +
      '<div><h2>' + H.t('Sumber data') + '</h2><ul>' +
      '<li><a href="https://www.panganku.org/" rel="noopener">' + H.t('TKPI Kemenkes RI') + '</a></li>' +
      '<li><a href="https://fdc.nal.usda.gov/" rel="noopener">USDA FoodData Central</a></li>' +
      '<li>' + H.t('Label kemasan &amp; FatSecret (sebagian kecil)') + '</li>' +
      '<li><a href="https://standarpangan.pom.go.id/" rel="noopener">' + H.t('Acuan Label Gizi BPOM') + '</a></li></ul></div>' +
      '</div><div class="site-footer__base"><span>' + H.t('© {year} Hi!Cal · Angka gizi adalah perkiraan.', { year: new Date().getFullYear() }) + '</span>' +
      (hasSearch ? '<span class="site-footer__hint">' + H.t('Tekan {key} untuk mencari', { key: '<span class="kbd">/</span>' }) + '</span>' : '') +
      '<span class="site-footer__lang" role="group" aria-label="' + H.t('Bahasa') + '">' + langOptions('site-footer__lang-opt') + '</span>' +
      '</div></div></footer>';
  }
  function updateTodayChip() {
    var chip = H.$('[data-today-chip]');
    if (!chip) return;
    var tot = H.journal.totals(H.journal.key()).kcal;
    var tg = H.profile.target(), target = tg.kcal;
    var pctv = target ? Math.min(100, (tot / target) * 100) : 0;
    H.$('[data-today-kcal]', chip).textContent = H.fmt(tot);
    chip.style.setProperty('--fill', pctv.toFixed(1) + '%');
    chip.classList.toggle('is-over', tot > target);
    // starts with the visible text ("Hari ini 1.151 kkal", or "1.151 kkal" on phones) so speech commands match
    // without a saved profile 2.150 is the label reference, "acuan" as on every page, not a personal target
    chip.setAttribute('aria-label', tg.personal
      ? H.t('Hari ini {total} kkal dari target {target} kkal, buka jurnal', { total: H.fmt(tot), target: H.fmt(target) })
      : H.t('Hari ini {total} kkal dari acuan {target} kkal, buka jurnal', { total: H.fmt(tot), target: H.fmt(target) }));
  }
  function mountChrome() {
    var page = document.body.dataset.page || '';
    var h = H.$('[data-hc="header"]');
    if (h) h.outerHTML = headerHTML(page);
    var f = H.$('[data-hc="footer"]');
    // the search fields are all in the static HTML, so they exist by now
    if (f) f.outerHTML = footerHTML(!!H.$('[data-hc-search]'));

    H.$$('[data-theme-toggle]').forEach(function (b) {
      syncThemeButton(b);
      b.addEventListener('click', H.theme.toggle);
    });

    var menuBtn = H.$('.menu-btn'), nav = H.$('#site-nav');
    if (menuBtn && nav) {
      var setMenu = function (open) {
        nav.classList.toggle('is-open', open);
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.setAttribute('aria-label', open ? H.t('Tutup menu') : H.t('Buka menu'));
        menuBtn.innerHTML = H.ui.icon(open ? 'x' : 'menu');
      };
      menuBtn.addEventListener('click', function () {
        var open = !nav.classList.contains('is-open');
        setMenu(open);
        // the toggle comes after the links in the DOM: take focus into the menu, or the next Tab lands under it
        if (open) { var first = H.$('.nav__link', nav); if (first) first.focus(); }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
      });
      // the event path, not the live tree: setMenu swaps the icon, so the clicked <svg> may already be detached
      document.addEventListener('click', function (e) {
        if (!nav.classList.contains('is-open')) return;
        var p = e.composedPath ? e.composedPath() : [e.target];
        if (p.indexOf(menuBtn) > -1 || p.indexOf(nav) > -1) return;
        setMenu(false);
      });
      // keyboard focus left the menu: close it, so the fixed panel never covers the focused element
      var closeIfFocusLeft = function (e) {
        if (nav.classList.contains('is-open') && e.relatedTarget && !nav.contains(e.relatedTarget) && e.relatedTarget !== menuBtn) setMenu(false);
      };
      nav.addEventListener('focusout', closeIfFocusLeft);
      menuBtn.addEventListener('focusout', closeIfFocusLeft);
      // closed before the page enters the back/forward cache, so Back never restores an open menu
      window.addEventListener('pagehide', function () { if (nav.classList.contains('is-open')) setMenu(false); });
    }

    // language switches (header, phone menu, footer): remember the choice and reload this page
    H.$$('[data-lang-to]').forEach(function (b) {
      b.addEventListener('click', function () { if (b.dataset.langTo !== H.lang) H.i18n.setLang(b.dataset.langTo); });
    });

    updateTodayChip();
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      // back from a page where the language was switched: show this one in the chosen language too
      var l = H.store.get('lang');
      if ((l === 'id' || l === 'en') && l !== H.lang) { H.i18n.setLang(l); return; }
      applyStoredTheme(); updateTodayChip();
    });
    document.addEventListener('hical:journal', updateTodayChip);
    document.addEventListener('hical:profile', updateTodayChip);

    // "/" focuses the page's main search, on pages that have one; it never leaves the page
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (document.querySelector('dialog[open]')) return;
      var s = H.$('[data-hc-search]');
      if (!s) return; // no search here: leave "/" alone
      e.preventDefault();
      s.focus(); if (s.select) s.select();
    });
  }

  // static markup is translated now, before the page script runs (core.js is deferred, so the DOM is parsed)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyStatic);
  else applyStatic();
  document.addEventListener('DOMContentLoaded', mountChrome);
})();
