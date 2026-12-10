/* Hi!Cal v2 — home page */
(function () {
  'use strict';
  var H = window.HiCal;

  var FEATURED = ['rendang-sapi', 'nasi-goreng', 'kopi-susu-gula-aren', 'gado-gado', 'martabak-manis', 'bakso', 'sate-ayam'];
  // a fixed everyday selection, not measured: the site collects no search data
  var EVERYDAY = ['nasi-putih', 'nasi-goreng', 'rendang-sapi', 'gado-gado', 'bakso', 'sate-ayam', 'tempe-goreng', 'es-teh-manis'];
  // English suggests words its own food names and aliases match ("fried rice" finds nasi goreng)
  var TRY = H.lang === 'en' ? ['fried rice', 'satay', 'iced latte', 'banana fritter'] : ['nasi goreng', 'bakso', 'es kopi susu', 'pisang goreng'];
  // role: the Indonesian text, translated where it is shown
  var PERSONAS = [
    { name: 'Rina', role: 'Mahasiswi, jarang olahraga', sex: 'f', age: 21, height: 155, weight: 50, factor: 1.2 },
    { name: 'Budi', role: 'Karyawan, olahraga 3× seminggu', sex: 'm', age: 34, height: 168, weight: 65, factor: 1.55 },
    { name: 'Dimas', role: 'Kurir motor, aktif seharian', sex: 'm', age: 26, height: 170, weight: 62, factor: 1.725 }
  ];
  /** a food's name as HTML: in English an untranslated (Indonesian) name is marked lang="id" */
  function nameHtml(f) {
    return H.i18n.idLangAttr(f.name, f.nameId) ? '<span lang="id">' + H.esc(f.name) + '</span>' : H.esc(f.name);
  }

  function pickFoods(ids, n) {
    var list = ids.map(H.foodById).filter(Boolean);
    if (n && list.length < n) {
      H.foods.forEach(function (f) { if (list.length < n && list.indexOf(f) < 0) list.push(f); });
    }
    return n ? list.slice(0, n) : list;
  }

  /* ----- hero: live nutrition label ----- */
  function initHero() {
    var labelHost = H.$('[data-hero-label]');
    var cap = H.$('[data-hero-cap]');
    var input = H.$('#hero-q');
    var featured = pickFoods(FEATURED);
    if (!featured.length) featured = H.foods.slice(0, 5);
    if (!featured.length) return;
    // paused: pointer or focus inside the label (temporary); stopped: the user pressed "Jeda contoh" (pause)
    var idx = 0, shown = null, timer = null, paused = false, stopped = false, userTyped = false;

    function heroLabelHTML(food) {
      return H.ui.nutritionLabel(H.nutrients(food), {
        name: food.name, nameLang: H.i18n.idLangAttr(food.name, food.nameId) ? 'id' : undefined,
        serving: H.portionText(food), sticker: true, level: 2
      });
    }
    function show(food, prefix) {
      if (!food || food === shown) return;
      shown = food;
      labelHost.innerHTML = heroLabelHTML(food);
      var lbl = labelHost.firstElementChild;
      if (!H.prefersReducedMotion()) {
        lbl.classList.add('is-stamping');
        lbl.addEventListener('animationend', function () { lbl.classList.remove('is-stamping'); }, { once: true });
      }
      cap.innerHTML = '<span>' + H.t(prefix || 'Contoh') + ': <b>' + nameHtml(food) + '</b></span>' +
        '<a class="link-arrow" href="makanan.html?id=' + encodeURIComponent(food.id) + '">' + H.t('Lihat detail') + '<span class="visually-hidden"> ' +
        nameHtml(food) + '</span> ' + H.ui.icon('arrow-right') + '</a>';
    }

    // on phones the label sits in the page flow: keep room for the tallest featured label, so the rotation never
    // moves the sections below. CSS reserves it for first paint; this measures (other fonts, zoom, a profile footnote)
    function reserve() {
      var probe = document.createElement('div'), max = 0;
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:absolute;top:0;left:0;right:0;visibility:hidden;pointer-events:none';
      labelHost.parentNode.appendChild(probe);
      featured.forEach(function (food) { probe.innerHTML = heroLabelHTML(food); max = Math.max(max, probe.offsetHeight); });
      probe.remove();
      labelHost.style.minHeight = '';
      // only ever grow the CSS reserve: a smaller inline value would pull the page up after first paint
      if (max > (parseFloat(getComputedStyle(labelHost).minHeight) || 0)) labelHost.style.minHeight = max + 'px';
    }

    function tick() {
      if (stopped || paused || userTyped || document.hidden) return;
      idx = (idx + 1) % featured.length;
      show(featured[idx]);
    }
    show(featured[0]);
    if (!H.prefersReducedMotion() && featured.length > 1) {
      timer = setInterval(tick, 4200);
      reserve();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserve);
      window.addEventListener('resize', H.debounce(reserve, 200));
    }

    // WCAG 2.2.2: anyone can stop the rotating example (the button stays hidden when nothing rotates)
    var toggle = H.$('[data-hero-toggle]');
    function renderToggle() {
      toggle.setAttribute('aria-pressed', String(stopped));
      toggle.innerHTML = H.ui.icon(stopped ? 'play' : 'pause') + '<span>' + H.t(stopped ? 'Putar contoh' : 'Jeda contoh') + '</span>';
    }
    if (timer && toggle) {
      toggle.hidden = false;
      renderToggle();
      toggle.addEventListener('click', function () { stopped = !stopped; renderToggle(); });
    }

    // a target saved elsewhere changes the %AKG: redraw the label only (no caption change, no stamp)
    document.addEventListener('hical:profile', function () {
      if (shown) labelHost.innerHTML = heroLabelHTML(shown);
      if (timer) reserve();
    });

    var heroLabel = H.$('.hero__label');
    ['mouseenter', 'focusin'].forEach(function (ev) { heroLabel.addEventListener(ev, function () { paused = true; }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { heroLabel.addEventListener(ev, function () { paused = false; }); });

    H.ui.combobox(input, {
      label: H.t('Saran makanan'),
      search: function (q) {
        var res = H.searchFoods(q, { limit: 7 }).map(function (r) { return r.item; });
        userTyped = !!q.trim();
        if (res.length) show(res[0], 'Hasil teratas');
        return res;
      },
      render: H.ui.foodOption,
      empty: function (q) {
        return H.t('Belum ada “{q}” di database. Coba nama lain, misalnya “ayam” atau “nasi”.', { q: H.esc(q) });
      },
      onPick: function (f) { location.href = 'makanan.html?id=' + encodeURIComponent(f.id); },
      onSubmit: function (q) {
        if (q.trim()) location.href = 'kalori.html?q=' + encodeURIComponent(q.trim());
      },
      onClear: function () { userTyped = false; }
    });
    input.addEventListener('input', function () { if (!input.value.trim()) userTyped = false; });

    var tryHost = H.$('[data-try-list]');
    TRY.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = t.charAt(0).toUpperCase() + t.slice(1);
      b.addEventListener('click', function () {
        input.value = t;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
      });
      tryHost.appendChild(b);
    });
  }

  /* ----- everyday foods + recently viewed ----- */
  function initEveryday() {
    H.$('[data-popular]').innerHTML = pickFoods(EVERYDAY, 8).map(H.ui.foodTile).join('');
    var all = H.$('[data-all-foods]');
    if (all && H.foods.length) all.firstChild.textContent = H.t('Lihat semua {n} makanan', { n: H.foods.length }) + ' ';
    renderRecent();
  }
  /** also runs after Back (bfcache) and when another tab opens a food */
  function renderRecent() {
    var box = H.$('[data-recent]');
    if (!box) return;
    var recent = H.recent.list().slice(0, 6);
    H.$('[data-recent-list]').innerHTML = recent.map(function (f) {
      return '<a class="chip" href="makanan.html?id=' + encodeURIComponent(f.id) + '">' + nameHtml(f) +
        ' <span class="chip__count">' + H.fmt(H.nutrients(f).kcal) + ' ' + H.t('kkal') + '</span></a>';
    }).join('');
    box.hidden = !recent.length;
  }

  /* ----- personal need panel ----- */
  function renderNeed() {
    var panel = H.$('[data-need-panel]');
    var cta = H.$('[data-need-cta]');
    // only a target core actually uses counts as "yours"; anything else shows the examples
    var t = H.profile.target();
    if (t.personal) {
      var today = H.journal.totals(H.journal.key());
      var pct = t.kcal ? Math.min(100, (today.kcal / t.kcal) * 100) : 0;
      var left = t.kcal - today.kcal, kkal = H.t('kkal');
      var kcalB = function (v) { return '<b class="tnum">' + H.fmt(v) + ' ' + kkal + '</b>'; };
      panel.innerHTML = '<div class="need-card">' +
        '<p class="eyebrow">' + H.t('Target harianmu') + '</p>' +
        '<p class="need-card__big"><span class="num">' + H.fmt(t.kcal) + '</span> ' + kkal + '</p>' +
        '<div class="meter' + (left < 0 ? ' is-over' : '') + '" role="img" aria-label="' + H.t('Sudah {today} dari {target} kkal hari ini', { today: H.fmt(today.kcal), target: H.fmt(t.kcal) }) + '" style="--value:' + pct.toFixed(1) + '%"><span class="meter__fill"></span></div>' +
        '<p class="need-card__row"><span>' + H.t('Hari ini') + ' ' + kcalB(today.kcal) + '</span><span>' +
        (left >= 0 ? H.t('Sisa {kcal}', { kcal: kcalB(left) }) : H.t('Lebih {kcal}', { kcal: kcalB(-left) })) + '</span></p></div>';
      if (cta) cta.textContent = H.t('Ubah target');
      return;
    }
    if (cta) cta.textContent = H.t('Hitung kebutuhanmu');
    panel.innerHTML = '<p class="eyebrow need__cap">' + H.t('Contoh perhitungan') + '</p><ul class="personas" role="list">' +
      PERSONAS.map(function (p) {
        var kcal = Math.round((H.calc.bmr(p) * p.factor) / 10) * 10;
        return '<li class="persona"><div><p class="persona__who">' + H.esc(H.t('{name}, {age} tahun', { name: p.name, age: p.age })) + '</p><p class="persona__role">' + H.esc(H.t(p.role)) +
          ' · ' + p.height + '&nbsp;cm, ' + p.weight + '&nbsp;kg</p></div><p class="persona__kcal"><span class="num">' + H.fmt(kcal) + '</span> ' + H.t('kkal') + '</p></li>';
      }).join('') + '</ul>';
  }

  function initRecipes() {
    var list = H.recipes.slice().sort(function (a, b) { return (H.ui.hasImage(b.image) ? 1 : 0) - (H.ui.hasImage(a.image) ? 1 : 0); });
    H.$('[data-recipes]').innerHTML = list.slice(0, 3).map(H.ui.recipeCard).join('');
  }

  H.ready(function () {
    initHero();
    initEveryday();
    renderNeed();
    initRecipes();
    document.addEventListener('hical:journal', renderNeed);
    document.addEventListener('hical:profile', renderNeed);
    document.addEventListener('hical:recent', renderRecent);
    window.addEventListener('pageshow', function (e) { if (e.persisted) renderRecent(); });
  });
})();
