/* Hi!Cal v2 — kalkulator kebutuhan energi harian */
(function () {
  'use strict';
  var H = window.HiCal;

  var FIELDS = {
    age: { min: 18, max: 100, unit: 'tahun', label: 'Usia', yours: 'usiamu', example: '28' },
    height: { min: 120, max: 230, unit: 'cm', label: 'Tinggi badan', yours: 'tinggi badanmu', example: '160' },
    weight: { min: 30, max: 300, unit: 'kg', label: 'Berat badan', yours: 'berat badanmu', example: '55,5' }
  };
  var NAMES = { sex: 'jenis kelamin', age: 'usia', height: 'tinggi badan', weight: 'berat badan' };
  var ORDER = ['sex', 'age', 'height', 'weight'];
  var DEFAULTS = { activity: 'ringan', goal: 'jaga' };
  var PREVIEW_FOOD = 'nasi-goreng';
  var MINUS = '−';
  /* note under "Cara kami menghitung": specific to the formula, so it does not repeat the footer disclaimer */
  var CALC_NOTE = 'Rumus ini dibuat untuk orang dewasa sehat. Saat hamil, menyusui, sakit, atau menjalani pengobatan, kebutuhan energimu bisa jauh berbeda, jadi minta angka yang pas ke dokter atau ahli gizi.';

  /* used only when data-ref.js is missing or broken */
  var FALLBACK_ACTIVITY = [
    { id: 'sedentari', label: 'Jarang bergerak', description: 'Kebanyakan duduk dan hampir tidak pernah olahraga.', factor: 1.2 },
    { id: 'ringan', label: 'Sedikit aktif', description: 'Olahraga ringan 1–3 hari per minggu.', factor: 1.375 },
    { id: 'sedang', label: 'Cukup aktif', description: 'Olahraga intensitas sedang 3–5 hari per minggu.', factor: 1.55 }
  ];
  var FALLBACK_PRESETS = [{ id: 'seimbang', label: 'Seimbang', carbs: 55, protein: 15, fat: 30, note: '' }];
  var MACROS = [
    { key: 'carbs', label: 'Karbohidrat' },
    { key: 'protein', label: 'Protein' },
    { key: 'fat', label: 'Lemak' }
  ];

  var form, R = {}, ACT, GOALS, PRESETS, BMI;
  var touched = {}, dirty = false, current = null, lastNote = null;
  var narrowMQ = null, saveToast = null, clearToast = null;

  /* ------------------------------------------------------------------ */
  /* small helpers                                                        */
  /* ------------------------------------------------------------------ */
  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function byId(list, id) {
    if (id == null) return null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function joinList(a) {
    if (a.length < 2) return a[0] || '';
    if (a.length === 2) return a[0] + ' dan ' + a[1];
    return a.slice(0, -1).join(', ') + ', dan ' + a[a.length - 1];
  }
  function signed(n) {
    n = Math.round(n);
    if (n > 0) return '+' + H.fmt(n);
    if (n < 0) return MINUS + H.fmt(-n);
    return '0';
  }
  var nf1 = null;
  /** always one decimal, Indonesian style: 23 → "23,0" */
  function fmt1(n) {
    try {
      nf1 = nf1 || new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      return nf1.format(n);
    } catch (e) { return H.fmt(n, 1); }
  }
  function numStr(v) { return String(v).replace('.', ','); }
  function setText(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  function radioVal(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : null;
  }
  function setRadio(name, val) {
    H.$$('input[name="' + name + '"]', form).forEach(function (r) { r.checked = val != null && r.value === val; });
  }
  function headerH() {
    var h = H.$('.site-header');
    return (h && h.offsetHeight) || 68;
  }
  function floorFor(sex) { return ((H.REF.floor || {})[sex === 'm' ? 'male' : 'female']) || 0; }
  function akgKcalText() { return H.fmt((H.REF.akg || {}).kcal) + ' kkal'; }
  /** core only uses a target inside H.TARGET_KCAL; anything else is never saved or shown as "in use" */
  function outOfRangeText(kcal) {
    return 'Target ' + H.fmt(kcal) + ' kkal di luar rentang ' + H.fmt(H.TARGET_KCAL.min) + '–' + H.fmt(H.TARGET_KCAL.max) +
      ' kkal, jadi tidak bisa disimpan sebagai target label gizi. Tanyakan angka yang pas ke dokter atau ahli gizi.';
  }

  /* ------------------------------------------------------------------ */
  /* reference lists (defensive against missing / malformed data)        */
  /* ------------------------------------------------------------------ */
  function loadLists() {
    ACT = (H.REF.activityFactors || []).filter(function (a) { return a && a.id && a.label && isNum(a.factor) && a.factor > 0; });
    if (!ACT.length) ACT = FALLBACK_ACTIVITY;
    GOALS = (H.GOALS || []).filter(function (g) { return g && g.id && isNum(g.delta); });
    if (!GOALS.length) GOALS = [{ id: 'jaga', label: 'Jaga berat', delta: 0, note: '' }];
    PRESETS = (H.REF.macroPresets || []).filter(function (m) { return m && m.id && isNum(m.carbs) && isNum(m.protein) && isNum(m.fat); });
    if (!PRESETS.length) PRESETS = FALLBACK_PRESETS;
    BMI = (H.REF.bmi || []).filter(function (c) { return c && c.label; }).slice().sort(function (a, b) {
      return (a.min == null ? -1 : a.min) - (b.min == null ? -1 : b.min);
    });
  }

  /* ------------------------------------------------------------------ */
  /* form building + prefill                                              */
  /* ------------------------------------------------------------------ */
  function choiceHTML(name, item, desc, extra) {
    var id = name + '-' + item.id;
    return '<div class="choice"><input type="radio" name="' + name + '" id="' + H.esc(id) + '" value="' + H.esc(item.id) + '">' +
      '<label for="' + H.esc(id) + '"><strong>' + H.esc(item.label) + '</strong>' + (extra || '') +
      (desc ? '<span>' + H.esc(desc) + '</span>' : '') + '</label></div>';
  }

  function buildForm() {
    H.$('[data-activities]').innerHTML = ACT.map(function (a) {
      return choiceHTML('activity', a, a.description, '<em class="kalk-factor">× ' + H.fmt(a.factor, 3) + '</em>');
    }).join('');
    H.$('[data-goals]').innerHTML = GOALS.map(function (g) { return choiceHTML('goal', g, g.note); }).join('');
    H.$('[data-presets]').innerHTML = PRESETS.map(function (m) {
      var id = 'preset-' + m.id;
      return '<input type="radio" name="preset" id="' + H.esc(id) + '" value="' + H.esc(m.id) + '"><label for="' + H.esc(id) + '">' + H.esc(m.label) + '</label>';
    }).join('');
  }

  function prefill() {
    var p = H.profile.get() || {};
    setRadio('sex', p.sex === 'f' || p.sex === 'm' ? p.sex : null);
    Object.keys(FIELDS).forEach(function (k) {
      var v = typeof p[k] === 'string' ? H.parseAmount(p[k], true) : p[k];
      form.elements[k].value = isNum(v) && v > 0 ? numStr(v) : '';
      // a stored value that is out of range shows its error right away, next to the field
      touched[k] = !!form.elements[k].value;
    });
    var act = byId(ACT, p.activity);
    if (!act && isNum(p.factor)) act = ACT.filter(function (a) { return Math.abs(a.factor - p.factor) < 0.001; })[0] || null;
    setRadio('activity', (act || byId(ACT, DEFAULTS.activity) || ACT[0]).id);
    setRadio('goal', (byId(GOALS, p.goal) || byId(GOALS, DEFAULTS.goal) || GOALS[0]).id);
    setRadio('preset', (byId(PRESETS, p.preset) || PRESETS[0]).id);
  }

  /* ------------------------------------------------------------------ */
  /* reading + validation                                                 */
  /* ------------------------------------------------------------------ */
  function check(k, raw) {
    var F = FIELDS[k];
    var s = String(raw == null ? '' : raw).replace(/\s+/g, '');
    if (!s) return { empty: true, error: 'Isi ' + F.yours + ', antara ' + F.min + ' dan ' + F.max + ' ' + F.unit + '.' };
    // core's parser in decimals mode: no field here reaches 1.000, so a dot is a decimal point like a comma (55.5 = 55,5).
    // "60," while typing counts as 60
    var v = H.parseAmount(s.replace(/^(\d+)[.,]$/, '$1'), true);
    if (!isNum(v)) return { error: 'Tulis ' + F.label.toLowerCase() + ' dengan angka saja, misalnya ' + F.example + '.' };
    if (k === 'age' && v < F.min) {
      return { error: 'Kalkulator ini untuk orang dewasa (18 tahun ke atas). Untuk anak dan remaja, tanyakan kebutuhan gizinya ke tenaga kesehatan, misalnya di puskesmas.' };
    }
    if (k === 'height' && v >= 0.5 && v < 3) return { error: 'Tulis tinggi badan dalam sentimeter, misalnya 160 (bukan 1,60).' };
    if (v < F.min || v > F.max) return { error: F.label + ' harus antara ' + F.min + ' dan ' + F.max + ' ' + F.unit + '.' };
    return { value: v };
  }

  function read() {
    var s = { errors: {}, empty: {} };
    s.sex = radioVal('sex');
    if (s.sex !== 'f' && s.sex !== 'm') {
      s.sex = null;
      s.errors.sex = 'Pilih jenis kelamin. Rumus energi istirahat berbeda untuk perempuan dan laki-laki.';
      s.empty.sex = true;
    }
    Object.keys(FIELDS).forEach(function (k) {
      var r = check(k, form.elements[k].value);
      if (r.error) { s.errors[k] = r.error; if (r.empty) s.empty[k] = true; }
      else s[k] = r.value;
    });
    s.activity = byId(ACT, radioVal('activity')) || ACT[0];
    s.goal = byId(GOALS, radioVal('goal')) || byId(GOALS, DEFAULTS.goal) || GOALS[0];
    s.preset = byId(PRESETS, radioVal('preset')) || PRESETS[0];
    s.valid = !Object.keys(s.errors).length;
    s.plan = null;
    if (s.valid) {
      try {
        s.plan = H.calc.plan({ sex: s.sex, age: s.age, height: s.height, weight: s.weight, factor: s.activity.factor, goal: s.goal.id, preset: s.preset.id });
        if (!s.plan || !isNum(s.plan.kcal)) s.plan = null;
      } catch (e) { s.plan = null; }
    }
    s.bmi = null;
    if (isNum(s.height) && isNum(s.weight)) {
      s.bmi = H.calc.bmi(s.weight, s.height);
      s.bmiCat = H.calc.bmiCategory(s.bmi);
    }
    return s;
  }

  function profileFrom(s) {
    return {
      sex: s.sex, age: s.age, height: s.height, weight: s.weight,
      activity: s.activity.id, factor: s.activity.factor,
      goal: s.goal.id, preset: s.preset.id,
      target: s.plan.target
    };
  }

  function matchesSaved(s, p) {
    if (!p || !s.plan || !p.target) return false;
    return p.sex === s.sex && Number(p.age) === s.age && Number(p.height) === s.height && Number(p.weight) === s.weight &&
      p.activity === s.activity.id && p.goal === s.goal.id && p.preset === s.preset.id &&
      Number(p.target.kcal) === s.plan.target.kcal;
  }

  /* ------------------------------------------------------------------ */
  /* errors                                                                */
  /* ------------------------------------------------------------------ */
  /** mode: 'input' (only clear or refresh an error already shown), 'change', 'submit' */
  function syncError(k, s, mode) {
    var el = H.$('#' + k + '-err');
    if (!el) return;
    var msg = s.errors[k] || '';
    if (mode === 'input' && el.hidden) msg = '';
    if (mode !== 'submit' && !touched[k]) msg = '';
    el.textContent = msg;
    el.hidden = !msg;
    if (k === 'sex') {
      H.$$('input[name="sex"]', form).forEach(function (r) { r.setAttribute('aria-invalid', msg ? 'true' : 'false'); });
      H.$('.kalk-sex .seg', form).classList.toggle('is-invalid', !!msg);
    } else {
      form.elements[k].setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
  }

  function hintText(s) {
    var missing = [], wrong = [];
    ORDER.forEach(function (k) { if (s.errors[k]) (s.empty[k] ? missing : wrong).push(NAMES[k]); });
    if (missing.length && wrong.length) return 'Isi ' + joinList(missing) + ', lalu periksa ' + joinList(wrong) + '.';
    if (missing.length) return 'Isi ' + joinList(missing) + ' untuk melihat targetmu.';
    if (wrong.length) return 'Periksa ' + joinList(wrong) + ' untuk melihat targetmu.';
    return 'Targetmu belum bisa dihitung. Periksa lagi isian di formulir.';
  }

  /* ------------------------------------------------------------------ */
  /* results                                                               */
  /* ------------------------------------------------------------------ */
  function renderMain(s) {
    var p = s.plan;
    setText(R.kcal, p ? H.fmt(p.target.kcal) : '—'); // em dash: an en dash at this size reads as a small chip
    R.big.classList.toggle('is-empty', !p);
    R.card.classList.toggle('is-empty', !p);
    if (p) R.kcal.removeAttribute('aria-hidden'); else R.kcal.setAttribute('aria-hidden', 'true');
    R.kcalEmpty.hidden = !!p;
    R.hint.hidden = !!p;
    setText(R.hint, p ? '' : hintText(s));

    setText(R.bmr, p ? H.fmt(p.bmr) + ' kkal' : '–');
    setText(R.tdee, p ? H.fmt(p.tdee) + ' kkal' : '–');
    setText(R.tdeeSub, 'BMR × ' + H.fmt(s.activity.factor, 3) + ' (' + s.activity.label.toLowerCase() + ')');

    var adj = '–', adjSub = s.goal.label;
    if (p) {
      var shownTdee = Math.round(p.tdee), delta = s.goal.delta;
      if (p.floorApplied) {
        var fl = floorFor(s.sex);
        if (p.tdee <= fl) {
          delta = 0;
          adjSub = s.goal.label + ', tidak dikurangi karena kebutuhanmu sudah di bawah ' + H.fmt(fl) + ' kkal';
        } else {
          delta = p.target.kcal - shownTdee;
          adjSub = s.goal.label + ', dibatasi agar tidak di bawah ' + H.fmt(fl) + ' kkal';
        }
      }
      adj = signed(delta) + ' kkal';
      // the chain on screen must add up: say so when the target was rounded to 10 kkal
      if (shownTdee + Math.round(delta) !== p.target.kcal) adjSub += ', hasil dibulatkan ke 10 kkal';
    }
    setText(R.adj, adj);
    setText(R.adjSub, adjSub);

    var showFloor = !!(p && p.floorApplied);
    R.floor.hidden = !showFloor;
    if (showFloor) {
      var note = (H.REF.floor && H.REF.floor.note) || 'Target tidak kami turunkan di bawah batas minimum harian.';
      R.floor.innerHTML = H.ui.icon('info') + '<span>' + H.esc(note) + '</span>';
    }
  }

  function renderMacros(s) {
    var p = s.plan, pr = (p && p.preset) || s.preset;
    R.macrobar.innerHTML = MACROS.map(function (m) {
      return '<span class="macrobar__seg macrobar__seg--' + m.key + '" style="width:' + (Number(pr[m.key]) || 0) + '%"></span>';
    }).join('');
    R.macros.innerHTML = MACROS.map(function (m) {
      return '<li><i class="dot--' + m.key + '" aria-hidden="true"></i><span class="kalk-macros__name">' + m.label +
        '</span><span class="kalk-macros__pct">' + H.fmt(pr[m.key]) + '% energi</span><b>' + (p ? H.fmt(p.target[m.key]) + ' g' : '–') + '</b></li>';
    }).join('');
    setText(R.presetName, pr.label || '');
    var t = p ? p.target : H.REF.akg || {};
    setText(R.fiber, p ? H.fmt(p.target.fiber) + ' g' : '–');
    setText(R.sugar, isNum(t.sugar) ? H.fmt(t.sugar) + ' g' : '–');
    setText(R.sodium, isNum(t.sodium) ? H.fmt(t.sodium) + ' mg' : '–');

    var noteHTML = '<b>' + H.fmt(pr.carbs) + '% karbohidrat · ' + H.fmt(pr.protein) + '% protein · ' + H.fmt(pr.fat) + '% lemak.</b> ' + H.esc(s.preset.note || '');
    if (lastNote !== noteHTML) { R.presetNote.innerHTML = noteHTML; lastNote = noteHTML; }
  }

  function rangeText(c) {
    if (c.min == null && isNum(c.max)) return '< ' + H.fmt(c.max + 0.1, 1);
    if (c.max == null && isNum(c.min)) return '> ' + H.fmt(c.min - 0.1, 1);
    if (isNum(c.min) && isNum(c.max)) return H.fmt(c.min, 1) + '–' + H.fmt(c.max, 1);
    return '';
  }

  function renderBmi(s) {
    var has = isNum(s.bmi) && s.bmi > 0;
    var cat = has ? s.bmiCat : null;
    setText(R.bmi, has ? fmt1(s.bmi) : '');
    R.bmi.hidden = !has;
    setText(R.bmiCat, has ? (cat ? cat.label : '') : 'Isi tinggi dan berat badan');
    R.bmiCat.classList.toggle('is-empty', !has);

    if (!BMI.length) { R.scale.hidden = true; return; }
    var idx = -1;
    if (cat) BMI.forEach(function (c, i) { if (c.label === cat.label) idx = i; });
    var n = BMI.length, pos = null;
    if (idx > -1) {
      var c = BMI[idx];
      var lo = c.min == null ? (isNum(c.max) ? c.max - 3 : 0) : c.min - 0.05;
      var hi = c.max == null ? (isNum(c.min) ? c.min + 8 : lo + 5) : c.max + 0.05;
      var r = Math.round(s.bmi * 10) / 10;
      var frac = Math.max(0.06, Math.min(0.94, (r - lo) / (hi - lo || 1)));
      pos = ((idx + frac) / n) * 100;
    }
    R.scale.style.setProperty('--n', n);
    R.scale.setAttribute('role', 'img');
    R.scale.setAttribute('aria-label', 'Skala IMT: ' + BMI.map(function (c) { return c.label + ' ' + rangeText(c); }).join(', ') +
      (has ? '. IMT kamu ' + fmt1(s.bmi) + (cat ? ', kategori ' + cat.label : '') + '.' : '.'));
    R.scale.innerHTML = '<div class="kalk-scale__bar">' +
      BMI.map(function (c, i) { return '<span class="kalk-scale__seg' + (i === idx ? ' is-active' : '') + '"></span>'; }).join('') +
      (pos == null ? '' : '<span class="kalk-scale__marker" style="left:' + pos.toFixed(2) + '%"></span>') + '</div>' +
      '<ul class="kalk-scale__labels" role="list">' + BMI.map(function (c, i) {
        return '<li' + (i === idx ? ' class="is-active"' : '') + '><b>' + H.esc(c.label) + '</b><span>' + H.esc(rangeText(c)) + '</span></li>';
      }).join('') + '</ul>';
  }

  function fmtDate(ts) {
    try { return new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/ /g, '\u00a0'); } catch (e) { return ''; }
  }

  function renderStatus(s) {
    var p = H.profile.get();
    // the target every other page (header chip, labels, jurnal) uses right now
    var used = H.profile.target();
    var inUse = !!(p && used.personal);
    var planOk = !!(s.plan && H.profile.validKcal(s.plan.target.kcal));
    var match = inUse && matchesSaved(s, p); // never "Tersimpan" for a stored target core ignores
    var storedKcal = p && p.target ? Number(p.target.kcal) : NaN;
    var replace = s.plan ? ' Simpan untuk menggantinya dengan ' + H.fmt(s.plan.target.kcal) + ' kkal.' : '';

    R.status.hidden = !s.plan && !p;
    R.status.className = 'badge kalk-status' + (match ? ' is-saved' : '');
    R.status.innerHTML = match ? H.ui.icon('check') + 'Tersimpan' : 'Belum disimpan';

    R.foot.hidden = !p;
    var info;
    if (match) {
      var when = isNum(p.savedAt) ? fmtDate(p.savedAt) : '';
      info = 'Semua label gizi memakai target ini' + (when ? ' sejak ' + when : '') + '.';
    } else if (s.plan && !planOk) {
      info = outOfRangeText(s.plan.target.kcal) + ' Label gizi tetap memakai ' +
        (inUse ? 'target tersimpan, ' + H.fmt(used.kcal) + ' kkal.' : 'acuan umum ' + akgKcalText() + '.');
    } else if (inUse) {
      info = 'Target tersimpan saat ini ' + H.fmt(used.kcal) + ' kkal per hari.' + replace;
    } else if (p && isNum(storedKcal) && storedKcal > 0) {
      info = 'Target yang kamu simpan (' + H.fmt(storedKcal) + ' kkal) di luar rentang ' + H.fmt(H.TARGET_KCAL.min) + '–' + H.fmt(H.TARGET_KCAL.max) +
        ' kkal, jadi label gizi memakai acuan umum ' + akgKcalText() + '.' + (replace || ' Simpan ulang untuk memperbaikinya.');
    } else if (p) {
      info = 'Profil tersimpan tidak lengkap, jadi label gizi memakai acuan umum ' + akgKcalText() + '. Simpan ulang untuk memperbaikinya.';
    } else {
      info = 'Sampai kamu menyimpan, label gizi memakai acuan umum ' + akgKcalText() + '. Datamu hanya disimpan di peramban ini.';
    }
    setText(R.savedInfo, info);
  }

  function renderPreview(s) {
    if (!R.preview || R.preview.hidden) return;
    var food = H.foodById(PREVIEW_FOOD) || H.foods[0];
    var akg = H.REF.akg || {};
    var n = H.nutrients(food);
    // a target outside H.TARGET_KCAL can't be saved, so the labels would never use it
    var plan = s.plan && H.profile.validKcal(s.plan.target.kcal) ? s.plan : null;
    var target = plan ? Object.assign({ personal: true }, akg, plan.target) : Object.assign({ personal: false }, akg);
    R.prevLabel.innerHTML = H.ui.nutritionLabel(n, { name: food.name, serving: H.portionText(food), level: 3, target: target });

    function row(label, ref, cls, emptyText) {
      var pct = ref ? (n.kcal / ref) * 100 : null;
      return '<div class="kalk-compare__row' + (cls ? ' ' + cls : '') + '"><p class="kalk-compare__head"><span>' + label + '</span>' +
        (pct == null ? '<b class="is-empty">' + (emptyText || 'belum dihitung') + '</b>' : '<b class="tnum">' + H.fmt(pct) + '%</b>') + '</p>' +
        '<div class="meter" aria-hidden="true" style="--value:' + (pct == null ? 0 : Math.min(100, pct)).toFixed(1) + '%"><span class="meter__fill"></span></div></div>';
    }
    R.compare.innerHTML = '<p class="kalk-compare__cap">Energi ' + H.esc(food.portion.label) + ' ' + H.esc(food.name.toLowerCase()) +
      ' (' + H.fmt(n.kcal) + ' kkal) dibanding kebutuhan sehari:</p>' +
      row('Acuan umum label, ' + H.fmt(akg.kcal) + ' kkal', akg.kcal, 'is-ref') +
      row(s.plan ? 'Targetmu, ' + H.fmt(s.plan.target.kcal) + ' kkal' : 'Targetmu', plan ? plan.target.kcal : null, 'is-you', s.plan && !plan ? 'di luar rentang' : '');
  }

  function renderWorked(s) {
    var el = H.$('[data-r="worked"]');
    if (!el) return;
    if (!s.plan) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = '<span class="eyebrow">Dengan datamu</span>' +
      '<code>10 × ' + H.esc(H.fmt(s.weight, 1)) + ' + 6,25 × ' + H.esc(H.fmt(s.height, 1)) + ' ' + MINUS + ' 5 × ' + H.esc(H.fmt(s.age, 1)) + ' ' +
      (s.sex === 'm' ? '+ 5' : MINUS + ' 161') + ' = ' + H.fmt(s.plan.bmr) + ' kkal</code>';
  }

  function update() {
    var s = read();
    current = s;
    renderMain(s);
    renderMacros(s);
    renderBmi(s);
    renderStatus(s);
    renderPreview(s);
    renderWorked(s);
    setText(R.barKcal, s.plan ? H.fmt(s.plan.target.kcal) : '–');
    updateBar();
    return s;
  }

  /* ------------------------------------------------------------------ */
  /* method (details)                                                      */
  /* ------------------------------------------------------------------ */
  function renderMethod() {
    var ref = H.REF, floor = ref.floor || {}, akg = ref.akg || {};
    var html = '';
    html += '<div class="kalk-m"><h3 class="kalk-m__title">Energi istirahat (BMR)</h3>' +
      '<p>Energi yang dipakai tubuh untuk bernapas, memompa darah, dan menjaga suhu saat kamu diam. Kami memakai rumus Mifflin–St Jeor untuk orang dewasa:</p>' +
      '<div class="kalk-formula">' +
      '<p><span class="eyebrow">Perempuan</span><code>BMR = 10 × berat (kg) + 6,25 × tinggi (cm) ' + MINUS + ' 5 × usia (tahun) ' + MINUS + ' 161</code></p>' +
      '<p><span class="eyebrow">Laki-laki</span><code>BMR = 10 × berat (kg) + 6,25 × tinggi (cm) ' + MINUS + ' 5 × usia (tahun) + 5</code></p>' +
      '<p data-r="worked" hidden></p></div></div>';

    html += '<div class="kalk-m"><h3 class="kalk-m__title">Kebutuhan harian (TDEE)</h3>' +
      '<p>Energi istirahat dikalikan faktor aktivitas yang kamu pilih:</p><ul class="kalk-m__list" role="list">' +
      ACT.map(function (a) { return '<li><span>' + H.esc(a.label) + '</span><b class="tnum">× ' + H.fmt(a.factor, 3) + '</b></li>'; }).join('') + '</ul></div>';

    html += '<div class="kalk-m"><h3 class="kalk-m__title">Penyesuaian tujuan</h3>' +
      '<p>Kebutuhan harian lalu ditambah atau dikurangi sesuai tujuanmu, kemudian dibulatkan ke 10 kkal terdekat.</p><ul class="kalk-m__list" role="list">' +
      GOALS.map(function (g) { return '<li><span>' + H.esc(g.label) + '</span><b class="tnum">' + signed(g.delta) + ' kkal</b></li>'; }).join('') + '</ul></div>';

    if (floor.female || floor.male) {
      html += '<div class="kalk-m"><h3 class="kalk-m__title">Batas minimum</h3>' +
        '<ul class="kalk-m__list" role="list"><li><span>Perempuan</span><b class="tnum">' + H.fmt(floor.female) + ' kkal</b></li>' +
        '<li><span>Laki-laki</span><b class="tnum">' + H.fmt(floor.male) + ' kkal</b></li></ul>' +
        '<p>Saat kamu memilih menurunkan berat, target tidak kami pangkas di bawah angka ini. Kalau kebutuhan harianmu memang sudah di bawahnya, target tidak dikurangi sama sekali.</p>' +
        (floor.note ? '<p>' + H.esc(floor.note) + '</p>' : '') + '</div>';
    }

    html += '<div class="kalk-m"><h3 class="kalk-m__title">Makro, serat, gula, dan natrium</h3>' +
      '<p>Target energi dibagi menurut komposisi makro, lalu diubah ke gram: karbohidrat dan protein 4 kkal per gram, lemak 9 kkal per gram.</p>' +
      '<div class="kalk-table-wrap"><table class="kalk-table"><caption class="visually-hidden">Pembagian energi tiap komposisi makro</caption>' +
      '<thead><tr><th scope="col">Komposisi</th><th scope="col">Karbohidrat</th><th scope="col">Protein</th><th scope="col">Lemak</th></tr></thead><tbody>' +
      PRESETS.map(function (m) {
        return '<tr><th scope="row">' + H.esc(m.label) + '</th><td>' + H.fmt(m.carbs) + '%</td><td>' + H.fmt(m.protein) + '%</td><td>' + H.fmt(m.fat) + '%</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p>Serat: 14 g untuk setiap 1.000 kkal target. Gula: paling banyak ' + H.fmt(akg.sugar) + ' g per hari. Natrium: paling banyak ' +
      H.fmt(akg.sodium) + ' mg per hari, sama dengan acuan label gizi.</p></div>';

    if (BMI.length) {
      html += '<div class="kalk-m"><h3 class="kalk-m__title">Indeks massa tubuh (IMT)</h3>' +
        '<p>IMT = berat (kg) ÷ tinggi (m)². Angka ini hanya memakai tinggi dan berat, jadi tidak membedakan otot dan lemak. Kategorinya mengikuti batas ambang Kemenkes:</p>' +
        '<ul class="kalk-m__list" role="list">' + BMI.map(function (c) {
          return '<li><span>' + H.esc(c.label) + '</span><b class="tnum">' + H.esc(rangeText(c)) + '</b></li>';
        }).join('') + '</ul></div>';
    }

    var src = ref.sources && typeof ref.sources === 'object' ? Object.keys(ref.sources).map(function (k) { return ref.sources[k]; })
      .filter(function (x) { return x && x.label; }) : [];
    if (src.length) {
      html += '<div class="kalk-m"><h3 class="kalk-m__title">Sumber</h3><ul class="kalk-sources">' +
        src.map(function (x) {
          var url = /^https?:\/\//.test(String(x.url || '')) ? x.url : '';
          return '<li>' + (url ? '<a href="' + H.esc(url) + '" rel="noopener">' + H.esc(x.label) + '</a>' : H.esc(x.label)) + '</li>';
        }).join('') + '</ul></div>';
    }
    R.methodBody.innerHTML = html;

    // calculator-specific caveat; the general site disclaimer already sits in the footer just below
    R.disclaimer.innerHTML = H.ui.icon('info') + '<span>' + H.esc(CALC_NOTE) + '</span>';
  }

  /* ------------------------------------------------------------------ */
  /* sticky aside + compact summary bar                                    */
  /* ------------------------------------------------------------------ */
  /* narrow screens only (on wide screens the results column is sticky):
     show the bar while the form is on screen and the big number is not */
  function inView(el, top, bottom) {
    var b = el.getBoundingClientRect();
    return b.bottom > top && b.top < bottom;
  }
  function updateBar() {
    if (!narrowMQ && window.matchMedia) narrowMQ = matchMedia('(max-width: 900px)');
    var narrow = !narrowMQ || narrowMQ.matches;
    var show = false;
    if (narrow && current && current.plan) {
      var top = headerH(), bottom = window.innerHeight;
      show = inView(form, top, bottom) && !inView(R.big, top, bottom);
    }
    if (R.bar.hidden === !show) return;
    R.bar.hidden = !show;
    // on <html> so scroll-padding keeps focused fields clear of the bar
    document.documentElement.classList.toggle('kalk-has-bar', show);
    // the bar moves the toasts up: refresh core's toast scroll-padding or it goes stale (WCAG 2.4.11)
    padToasts();
  }
  /**
   * core's toast padding: while a toast is open, scroll-padding covers everything from the toast's top
   * down (bar included); with none, the inline value is cleared so the `html.kalk-has-bar` rule applies.
   */
  function padToasts() { H.ui.padToasts(); }

  /* ------------------------------------------------------------------ */
  /* actions                                                               */
  /* ------------------------------------------------------------------ */
  function focusFirstInvalid(s) {
    for (var i = 0; i < ORDER.length; i++) {
      var k = ORDER[i];
      if (!s.errors[k]) continue;
      var el = k === 'sex' ? H.$('input[name="sex"]', form) : form.elements[k];
      if (el) el.focus();
      return;
    }
  }

  function isBlank() {
    return !radioVal('sex') && Object.keys(FIELDS).every(function (k) { return !String(form.elements[k].value).trim(); });
  }

  /** an error shown on blur goes to the status region: focus has already moved to the next field.
      Compared with what the region last said, so an unchanged error is not repeated and a fixed field clears it. */
  function announceError(k) {
    var st = H.$('#kalk-field-status'), el = H.$('#' + k + '-err');
    if (!st || !el) return;
    var msg = el.hidden ? '' : el.textContent;
    // name the field unless the message already does ("Tinggi badan harus…", "Isi usiamu…")
    if (msg && msg.toLowerCase().indexOf(NAMES[k]) < 0) msg = NAMES[k].charAt(0).toUpperCase() + NAMES[k].slice(1) + ': ' + msg;
    if (st.textContent !== msg) st.textContent = msg;
  }

  /** submit/clear speak for themselves (focus + aria-describedby, toasts): drop any pending blur announcement */
  function clearFieldStatus() {
    var st = H.$('#kalk-field-status');
    if (st) st.textContent = '';
  }

  function onSubmit(e) {
    e.preventDefault();
    clearFieldStatus();
    ORDER.forEach(function (k) { touched[k] = true; });
    var s = update();
    syncAll(s, 'submit');
    if (!s.valid || !s.plan) { focusFirstInvalid(s); return; }
    // nothing was saved: drop an older "Target tersimpan" toast, but keep a pending "Batalkan" usable
    function refuse(msg) {
      if (saveToast) saveToast.close();
      saveToast = H.ui.toast(msg, { timeout: 7000 });
    }
    // core ignores a target outside H.TARGET_KCAL, so it must never be saved as if it were in use
    if (!H.profile.validKcal(s.plan.target.kcal)) { refuse(outOfRangeText(s.plan.target.kcal)); return; }
    if (!H.profile.save(profileFrom(s))) { refuse(H.STORE_FAIL); return; }
    dirty = false; // the form now matches what is stored
    closeToasts();
    saveToast = H.ui.toast('Target tersimpan. Semua label gizi kini memakai targetmu.', {
      actions: [{ label: 'Buka jurnal', href: 'jurnal.html' }]
    });
  }

  /** a newer save/delete replaces the previous toast instead of stacking copies */
  function closeToasts() {
    if (saveToast) saveToast.close();
    if (clearToast) clearToast.close();
    saveToast = clearToast = null;
  }

  function onClear() {
    clearFieldStatus();
    var old = H.profile.get();
    H.profile.clear();
    R.save.focus();
    closeToasts();
    // core keeps a toast with actions open until it is used or closed, so "Batalkan" stays reachable
    clearToast = H.ui.toast('Profil dihapus.', {
      actions: [{
        label: 'Batalkan',
        onClick: function () {
          clearToast = null;
          if (!old) return;
          // the stored copy, not H.profile.save: undo keeps the original savedAt
          var ok = H.store.set('profile', old);
          if (ok) H.emit('hical:profile');
          // the toast is about to disappear: put focus back where the action started
          if (!R.foot.hidden) R.clear.focus(); else R.save.focus();
          if (ok) H.ui.toast('Profil dikembalikan.'); else H.ui.toast(H.STORE_FAIL, { timeout: 7000 });
        }
      }]
    });
  }

  function onBarLink(e) {
    e.preventDefault();
    R.aside.scrollIntoView({ behavior: H.prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    try { R.aside.focus({ preventScroll: true }); } catch (err) { R.aside.focus(); }
  }

  /* ------------------------------------------------------------------ */
  /* init                                                                  */
  /* ------------------------------------------------------------------ */
  function init() {
    form = H.$('#kalk-form');
    if (!form || !H.calc) return;
    H.$$('[data-r]').forEach(function (el) {
      var k = el.getAttribute('data-r').replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); });
      R[k] = el;
    });
    R.aside = H.$('#hasil');
    R.card = H.$('.kalk-res');
    R.presetNote = H.$('#preset-note');

    loadLists();
    buildForm();
    prefill();

    var akgK = H.$('[data-akg-kcal]');
    if (akgK && H.REF.akg && H.REF.akg.kcal) akgK.textContent = H.fmt(H.REF.akg.kcal);
    if (!H.foods.length) R.preview.hidden = true;
    else setText(R.prevFood, (H.foodById(PREVIEW_FOOD) || H.foods[0]).name.toLowerCase());

    renderMethod();

    form.addEventListener('input', function (e) {
      dirty = true;
      var k = e.target && e.target.name;
      var s = update();
      if (FIELDS[k]) syncError(k, s, 'input');
    });
    form.addEventListener('change', function (e) {
      dirty = true;
      var k = e.target && e.target.name;
      if (k === 'sex' || FIELDS[k]) touched[k] = true;
      var s = update();
      if (k === 'sex' || FIELDS[k]) {
        syncError(k, s, 'change');
        announceError(k);
      }
    });
    form.addEventListener('submit', onSubmit);
    R.clear.addEventListener('click', onClear);
    R.barLink.addEventListener('click', onBarLink);

    // a profile saved elsewhere refills a form the user has not edited (or emptied); otherwise only the status changes
    document.addEventListener('hical:profile', function () {
      if (H.profile.get() && (!dirty || isBlank())) { prefill(); syncAll(update(), 'change'); }
      else update();
    });
    // back/forward cache: the profile may have changed on another page
    window.addEventListener('pageshow', function (e) { if (e.persisted) update(); });
    window.addEventListener('scroll', updateBar, { passive: true });
    // a width change can rewrap an open toast, so its scroll-padding is measured again too
    window.addEventListener('resize', H.debounce(function () { updateBar(); padToasts(); }, 150));

    syncAll(update(), 'change');
    // announce preset changes from now on, not the initial fill on page load
    R.presetNote.setAttribute('aria-live', 'polite');
  }

  function syncAll(s, mode) { ORDER.forEach(function (k) { syncError(k, s, mode); }); }

  H.ready(init);
})();
