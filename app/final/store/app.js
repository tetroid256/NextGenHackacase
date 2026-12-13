/* FreshFlow store app — the tool the deli chief and the evening worker use.
   No pitch material here: no script, no judge notes, no comparisons.
   Every number comes from js/engine.js; data is mock (labelled on screen).
   Routes: #/plan  #/count  #/close   Options: ?lang=en  &embed=1 (no saving)  &preset=s1|count-s1|count-s2 */
(function (FF) {
  var E = FF.engine, M = FF.mock, P = FF.params, t = FF.i18n.t;
  var ITEMS = M.items.map(function (x) { return x.id; });
  var REASONS = ['localEvent', 'nearbySale', 'shortStaffed', 'ingredients', 'other'];
  var SHAREABLE = ['localEvent', 'nearbySale']; // store-internal reasons (staffing, ingredients) are not sent to other stores
  var KEY = 'freshflow-store-v1';
  var app = document.getElementById('app');

  // ---------- options from the URL (the pitch page embeds this app with a preset) ----------
  function opt(name) { var m = new RegExp('[?&#]' + name + '=([^&#]*)').exec(location.href); return m ? decodeURIComponent(m[1]) : null; }
  var embed = opt('embed') === '1', preset = opt('preset');
  var LANG_KEY = 'freshflow-lang';
  try { if (!embed && localStorage.getItem(LANG_KEY)) FF.i18n.lang = localStorage.getItem(LANG_KEY); } catch (e) { /* ignore */ }
  if (opt('lang')) FF.i18n.lang = opt('lang') === 'en' ? 'en' : 'ja';

  // ---------- the evening's data (computed once) ----------
  var forecast = M.scene.forecast, est = {}, sugg = {};
  ITEMS.forEach(function (id) {
    var lf = M.lastFour(id);
    est[id] = E.usualEstimate({ fullSales: lf.fullSales, markdownSales: lf.markdownSales, forecast: forecast, event: false });
    est[id].lf = lf;
    sugg[id] = E.suggestCooking(est[id].usual, 0, 'pool');
  });
  var score = M.scorecard(), hintLift = {};
  score.forEach(function (b) { if (b.becomesRule) hintLift[b.reason] = b.avgLift; });
  var nearbyN = M.nearbyStores().length;

  // ---------- state (saved on this device unless embedded) ----------
  function base() {
    return { plan: { focus: null, chosen: {}, reason: {}, decided: false, shared: [] },
      count: { actual: 'heavyRain', slot: '18:30', counts: {}, counts2: {}, printed: false },
      close: { binned: {}, soldOut: {}, saved: false } };
  }
  function applyPreset(s, p) {
    if (!p) return s;
    s.plan.chosen.karaage = M.scene.chiefKaraage; s.plan.reason.karaage = 'localEvent';
    s.plan.decided = true; s.plan.shared = ['localEvent'];
    if (p === 's1') s.plan.focus = 'karaage';
    if (p === 'count-s2') s.count.actual = 'rain';
    return s;
  }
  function load() {
    if (embed) return applyPreset(base(), preset);
    try { var raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) { /* storage off: start fresh */ }
    return base();
  }
  function save() { if (embed) return; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  var state = load(), modal = null, toastMsgs = null, toastTimer;

  function route() { var m = /#\/(plan|count|close)/.exec(location.hash); return m ? m[1] : 'plan'; }
  function chosen(id) { return state.plan.chosen[id] != null ? state.plan.chosen[id] : sugg[id]; }

  // Expected leftovers (pre-fill before the worker counts): the night as planned
  function night(id) {
    return E.simulateNight({ item: M.item(id), dayDemand: M.sceneDayDemand(id), F: est[id].usual, forecast: forecast,
      actual: state.count.actual, cookedToday: chosen(id), cookedFresh: chosen(id) });
  }
  function left1(id) { return state.count.counts[id] != null ? state.count.counts[id] : night(id).freshflow.steps[0].left; }
  function md1(id, actual) {
    var it = M.item(id);
    return E.markdown({ R: left1(id), F: est[id].usual, slot: '18:30', forecast: forecast, actual: actual || state.count.actual, price: it.price, weightKg: it.weightKg });
  }
  function left2(id) {
    if (state.count.counts2[id] != null) return state.count.counts2[id];
    // after a real 18:30 count, expect what that count leaves once the 18:30 suggestion has sold
    if (state.count.counts[id] != null) return Math.max(0, left1(id) - Math.round(md1(id).best.sold));
    return night(id).freshflow.steps[1].left;
  }
  function md2(id) {
    var it = M.item(id);
    return E.markdown({ R: left2(id), F: est[id].usual, slot: '20:00', forecast: forecast, actual: state.count.actual, price: it.price, weightKg: it.weightKg, prevRate: md1(id).chosen });
  }

  // ---------- helpers ----------
  function yen(x) { return '¥' + Math.round(x).toLocaleString('en-US'); }
  function name(it) { return FF.i18n.lang === 'ja' ? it.ja : it.en; }
  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  function pct(r) { return Math.round(r * 100); }
  function toast(msgs) { toastMsgs = msgs; clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastMsgs = null; render(); }, 4000); }
  function stepper(prefix, id, value, label) {
    return '<div class="stepper small"><button data-a="' + prefix + 'm5" data-id="' + id + '">−5</button><button data-a="' + prefix + 'm1" data-id="' + id + '">−</button>' +
      '<span class="num" id="n-' + prefix + id + '">' + (label || '') + value + '</span><button data-a="' + prefix + 'p1" data-id="' + id + '">+</button><button data-a="' + prefix + 'p5" data-id="' + id + '">+5</button></div>';
  }

  // ---------- plan (chief) ----------
  function receipt(id) {
    var e = est[id], c = chosen(id), r = state.plan.reason[id];
    var chief = c !== sugg[id] ? '<div class="r-line r-chief"><span>' + t('chiefStep', { r: r ? t('r_' + r) : '…' }) + '</span><span class="num">' + (c > sugg[id] ? '+' : '') + (c - sugg[id]) + '</span></div>' +
      '<div class="r-total"><span>' + t('finalStep') + '</span><b class="num">' + c + '</b></div>' : '';
    return '<div class="receipt">' +
      '<div class="r-line"><span>' + t('avg4') + '</span><span class="num">' + e.lf.fullSales.join(' · ') + '</span></div>' +
      '<div class="r-line r-sub"><span>→ ' + t('avgIs') + '</span><b class="num">' + f1(e.avg) + '</b></div>' +
      '<div class="r-line r-yday"><span>' + t('ydaySales') + '</span><span class="num"><s>' + M.yesterdaySales(id) + '</s> ' + t('notUsed') + '</span></div>' +
      '<div class="r-line r-strike"><span>' + t('excluded', { n: e.excludedMarkdownUnits }) + '</span><span class="num">×0</span></div>' +
      '<div class="r-line"><span>' + t('weatherStep', { w: t(forecast) }) + '<small class="learned">' + t('learnedFrom', { n: FF.learn().rainDays }) + '</small></span><span class="num">×' + e.weatherFactor.toFixed(2) + ' → ' + f1(e.avg * e.weatherFactor) + '</span></div>' +
      '<div class="r-line"><span>' + t('eventStep') + '</span><span class="num">' + t('none') + ' ×1.00</span></div>' +
      '<div class="r-line"><span>' + t('preorder') + '</span><span class="num">0</span></div>' +
      '<div class="r-total"><span>' + t('resultStep') + '</span><b class="num">' + sugg[id] + '</b></div>' + chief + '</div>';
  }
  function chips(id) {
    var c = chosen(id), rr = E.reasonRule(sugg[id], c);
    if (!rr.show) return '';
    var diff = c - sugg[id];
    var warn = rr.required && !state.plan.reason[id] ? '<div class="warn">' + t('required', { n: Math.abs(diff), dir: t(diff > 0 ? 'more' : 'fewer') }) + '</div>' : '';
    return '<div class="chips" id="chips-' + id + '"><div class="chips-q">' + t('whyChange') + '</div>' + warn +
      REASONS.map(function (r) {
        var h = hintLift[r] != null ? Math.round(sugg[id] * hintLift[r]) : null;
        var hint = h ? '<small class="hint">' + t('chipHint', { n: (h > 0 ? '+' : '−') + Math.abs(h) }) + '</small>' : '';
        return '<button class="chip' + (state.plan.reason[id] === r ? ' on' : '') + '" data-a="reason" data-id="' + id + '" data-r="' + r + '">' + t('r_' + r) + hint + '</button>';
      }).join('') + '<div class="noblame">' + t('noBlame') + '</div></div>';
  }
  function planScreen() {
    var y = M.yesterday();
    var rows = ITEMS.map(function (id) {
      var it = M.item(id), c = chosen(id), open = state.plan.focus === id, d = c - sugg[id];
      return '<div class="srow' + (open ? ' open' : '') + '"><button class="sname" data-a="focus" data-id="' + id + '">' + name(it) +
        '<small>' + t('suggest') + ' ' + sugg[id] + (d ? ' → ' + c + t('paren', { x: (d > 0 ? '+' : '') + d }) : '') + '</small></button>' +
        stepper('p', id, c) + '</div>' +
        (open ? '<div class="sdetail">' + receipt(id) + (d ? '<button class="backbtn" data-a="back" data-id="' + id + '">' + t('backSugg') + '</button>' : '') + '</div>' : '') +
        chips(id);
    }).join('');
    var blocked = ITEMS.some(function (id) { var rr = E.reasonRule(sugg[id], chosen(id)); return rr.required && !state.plan.reason[id]; });
    return '<div class="spage">' +
      '<div class="shead"><h2>' + t('planTitle') + '</h2><div class="wx">' + t('sPlanSub', { n: ITEMS.length, w: t(forecast) }) + '</div></div>' +
      '<div class="yday">' + t('yesterday', { i: name(M.item('karaage')), s: y.suggested, c: y.chief, a: y.actual }) + '</div>' +
      '<div class="tip">' + t('sTapRow') + '</div>' + rows +
      '<div class="actions"><button class="decide"' + (blocked ? ' disabled' : '') + ' data-a="decide">' + (state.plan.decided ? '✓ ' + t('decided') : t('decideBtn')) + '</button>' +
      '<button class="secondary" data-a="sheet">' + t('sPrintSheet') + '</button></div></div>';
  }

  // ---------- markdowns (evening worker) ----------
  function sticker(it, rate) {
    return '<div class="sticker"><div class="s-pct">' + t('stickerOff', { p: pct(rate) }) + '</div><div class="s-body"><div>' + name(it) + '</div><div class="s-price"><s>' + yen(it.price) + '</s> ' + yen(E.priceAfter(it.price, rate)) + '</div><div class="s-time">' + t('stickerTime', { t: state.count.slot }) + '</div></div></div>';
  }
  function stickerList() {
    var list = [];
    ITEMS.forEach(function (id) {
      var m1 = md1(id), it = M.item(id);
      if (state.count.slot === '18:30') { if (m1.chosen) list.push({ it: it, rate: m1.chosen, n: left1(id) }); }
      else { var m2 = md2(id); if (m2.chosen > m1.chosen) list.push({ it: it, rate: m2.chosen, n: left2(id) }); }
    });
    return list;
  }
  function countScreen() {
    var second = state.count.slot === '20:00';
    var weatherBtns = ['sunny', 'cloudy', 'rain', 'heavyRain'].map(function (w) {
      return '<button class="wbtn' + (state.count.actual === w ? ' on' : '') + '" data-a="actual" data-w="' + w + '">' + t(w) + '</button>';
    }).join('');
    var slots = ['18:30', '20:00'].map(function (s) { return '<button class="sbtn' + (state.count.slot === s ? ' on' : '') + '" data-a="slot" data-s="' + s + '">' + t(s === '18:30' ? 'sSlot1830' : 'sSlot2000') + '</button>'; }).join('');
    var rows = ITEMS.map(function (id) {
      var it = M.item(id), m1 = md1(id), m = second ? md2(id) : m1, R = second ? left2(id) : left1(id);
      var newSticker = second ? m.chosen > m1.chosen : m.chosen > 0;
      var band = m.chosen
        ? (newSticker ? t('bandOff', { p: pct(m.chosen), n: R, y: yen(E.priceAfter(it.price, m.chosen)) }) : t('sFirstRate', { p: t('off', { p: pct(m1.chosen) }) }) + ' · ' + t('sKeep'))
        : t('bandNone');
      var base = md1(id, forecast);
      var cause = !second && m.w < 1 && m.chosen ? '<div class="cause">' + t('causeWorse', { a: t(state.count.actual), d0: Math.round(base.D), d: Math.round(m.D), p: pct(m.chosen) }) + '</div>' : '';
      var opts = '<details class="opts"><summary>' + t('calcShow') + '</summary><div class="opts-t">' + t('optValue') + '</div>' + m.options.map(function (o) {
        return '<div class="opt' + (o.rate === m.chosen ? ' on' : '') + (o.allowed ? '' : ' off') + '"><span>' + (o.rate ? pct(o.rate) + '%' : t('noDiscount')) + '</span><span class="num">' + (o.allowed ? yen(o.value) : t('notNow')) + '</span></div>';
      }).join('') + '</details>';
      return '<div class="crow"><div class="crow-head"><span class="cname">' + name(it) + '</span>' + stepper(second ? 'd' : 'c', id, R, t('left') + ' ') + '</div>' +
        '<div class="band ' + (m.chosen ? 'disc' : 'none') + '" id="band-' + id + '">' + band + '</div>' +
        cause + '<div class="why">' + t('whyMd', { d: Math.round(m.D), r: R }) + '</div>' + opts + '</div>';
    }).join('');
    var list = stickerList(), n = list.reduce(function (a, x) { return a + x.n; }, 0);
    var task = E.countTaskMinutes(ITEMS.length, n);
    var r = state.plan.reason.karaage;
    return '<div class="spage narrow">' +
      '<div class="plancard"><b>' + t('planCard') + '</b>' + t('colon') + t('planCardBody', { i: name(M.item('karaage')), c: chosen('karaage'), r: r ? t('paren', { x: t('r_' + r) }) : '', f: t(forecast) }) + '</div>' +
      '<div class="nsteps">' + slots + '</div>' +
      '<h2>' + t(second ? 'sCountTitle20' : 'countTitle') + '</h2>' +
      '<div class="wxrow"><div>' + t('todayForecast') + t('colon') + '<b>' + t(forecast) + '</b></div><div class="wlabel">' + t('todayActual') + '</div><div class="wbtns">' + weatherBtns + '</div>' +
      (state.count.actual === forecast ? '<div class="wnote">' + t('wNote') + '</div>' : '') + '</div>' +
      '<div class="tip">' + t('sCountHint') + (second ? ' ' + t('sOnly2000') : '') + '</div>' + rows +
      '<button class="decide" data-a="stickers"' + (n ? '' : ' disabled') + '>' + (state.count.printed ? '✓ ' + t('printed', { n: n }) : t('printBtn', { n: n })) + '</button>' +
      '<div class="task">' + t('taskTime', { m: Math.max(1, Math.round(task)), k: ITEMS.length, n: n }) + '</div>' +
      (second ? '' : '<div class="next">' + t('next2000') + '</div>') + '<div class="noblame big">' + t('noBlameB') + '</div></div>';
  }

  // ---------- closing log ----------
  function closeScreen() {
    var totalN = 0, totalKg = 0;
    var rows = ITEMS.map(function (id) {
      var it = M.item(id), b = state.close.binned[id] != null ? state.close.binned[id] : night(id).freshflow.wasted;
      totalN += b; totalKg += b * it.weightKg;
      var so = state.close.soldOut[id] || '';
      var sel = ['', 'before18', '18to20', 'after20'].map(function (v) {
        return '<button class="tbtn' + (so === v ? ' on' : '') + '" data-a="soldout" data-id="' + id + '" data-v="' + v + '">' + t(v === '' ? 'sSoldNo' : v === 'before18' ? 'sBefore18' : v === '18to20' ? 's18to20' : 'sAfter20') + '</button>';
      }).join('');
      return '<div class="crow"><div class="crow-head"><span class="cname">' + name(it) + '</span>' + stepper('b', id, b, t('sBinned') + ' ') + '</div>' +
        '<div class="soldout"><span>' + t('sSoldOut') + '</span>' + sel + '</div></div>';
    }).join('');
    return '<div class="spage narrow"><h2>' + t('sCloseTitle') + '</h2>' +
      '<div class="band ' + (totalN ? 'disc' : 'none') + '">' + t('sCloseSummary', { n: totalN, kg: f1(totalKg) }) + '</div>' + rows +
      '<button class="decide" data-a="saveclose">' + (state.close.saved ? '✓ ' + t('sSavedClose') : t('sSaveClose')) + '</button>' +
      '<div class="noblame big">' + t('noBlameB') + '</div></div>';
  }

  // ---------- print sheets (real print dialog; the sheet is the only thing printed) ----------
  function sheetModal() {
    var rows = ITEMS.map(function (id) {
      var r = state.plan.reason[id];
      return '<tr><td>' + name(M.item(id)) + '</td><td class="num big3">' + chosen(id) + '</td><td>' + (r ? t('r_' + r) : '') + '</td></tr>';
    }).join('');
    return '<div class="modal"><div class="sheet print-area"><h2>' + t('sSheetTitle') + '</h2><div>' + t('tomorrowForecast') + t('colon') + t(forecast) + '</div>' +
      '<table><tr><th>' + t('sSheetItem') + '</th><th>' + t('sSheetQty') + '</th><th>' + t('sSheetNote') + '</th></tr>' + rows + '</table></div>' +
      '<div class="modal-actions"><button class="decide" data-a="print">' + t('sPrintNow') + '</button><button class="secondary" data-a="closemodal">' + t('sClose') + '</button></div></div>';
  }
  function stickerModal() {
    var list = stickerList(), total = 0, tiles = '';
    list.forEach(function (x) { total += x.n; for (var i = 0; i < x.n; i++) tiles += sticker(x.it, x.rate); });
    return '<div class="modal"><div class="sheet print-area"><h2>' + t('sStickerSheet') + '</h2><div>' + (total ? t('sSheetTotal', { n: total }) : t('sNoStickers')) + '</div>' +
      '<div class="stickergrid">' + tiles + '</div></div>' +
      '<div class="modal-actions"><button class="decide" data-a="print"' + (total ? '' : ' disabled') + '>' + t('sPrintNow') + '</button><button class="secondary" data-a="closemodal">' + t('sClose') + '</button></div></div>';
  }

  // ---------- render ----------
  function render() {
    document.documentElement.lang = FF.i18n.lang;
    var r = route();
    var nav = [['plan', 'sNavPlan', 'sRolePlan'], ['count', 'sNavCount', 'sRoleCount'], ['close', 'sNavClose', 'sRoleClose']].map(function (x) {
      return '<a class="snav' + (r === x[0] ? ' on' : '') + '" href="#/' + x[0] + (embed ? '?embed=1' + (preset ? '&preset=' + preset : '') + (FF.i18n.lang === 'en' ? '&lang=en' : '') : '') + '"><b>' + t(x[1]) + '</b><small>' + t(x[2]) + '</small></a>';
    }).join('');
    var body = { plan: planScreen, count: countScreen, close: closeScreen }[r]();
    app.innerHTML = '<header class="sheader"><div class="logo">Fresh<span>Flow</span></div><div class="store">' + t('store') + ' <span class="mock">' + t('mock') + '</span></div>' +
      '<div class="tools"><button data-a="lang">' + t('langBtn') + '</button>' + (embed ? '' : '<button data-a="resetdata">' + t('sResetData') + '</button>') + '</div></header>' +
      '<nav class="snavs">' + nav + '</nav><main>' + body + '</main>' +
      (modal === 'sheet' ? sheetModal() : modal === 'stickers' ? stickerModal() : '') +
      (toastMsgs ? '<div class="toast">' + toastMsgs.map(function (m) { return '<div>✓ ' + m + '</div>'; }).join('') + '</div>' : '');
  }
  function pop(id) { var el = document.getElementById(id); if (el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } }

  // ---------- events ----------
  var STEP = { m5: -5, m1: -1, p1: 1, p5: 5 };
  app.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return;
    var a = b.dataset.a, id = b.dataset.id, kind = a.charAt(0), step = STEP[a.slice(1)];
    if (step != null && 'pcdb'.indexOf(kind) >= 0 && a.length === 3) {
      if (kind === 'p') { state.plan.chosen[id] = E.stepAdd(chosen(id), step); if (state.plan.chosen[id] === sugg[id]) delete state.plan.reason[id]; state.plan.decided = false; }
      if (kind === 'c') { state.count.counts[id] = E.stepAdd(left1(id), step); state.count.printed = false; }
      if (kind === 'd') { state.count.counts2[id] = E.stepAdd(left2(id), step); state.count.printed = false; }
      if (kind === 'b') { var cur = state.close.binned[id] != null ? state.close.binned[id] : night(id).freshflow.wasted; state.close.binned[id] = E.stepAdd(cur, step); state.close.saved = false; }
      save(); render(); pop('n-' + kind + id); return;
    }
    if (a === 'focus') state.plan.focus = state.plan.focus === id ? null : id;
    else if (a === 'back') { delete state.plan.chosen[id]; delete state.plan.reason[id]; state.plan.decided = false; }
    else if (a === 'reason') { state.plan.reason[id] = b.dataset.r; state.plan.decided = false; }
    else if (a === 'decide') {
      state.plan.decided = true;
      var msgs = [t('toastPlan', { i: t('sAllItems'), c: ITEMS.reduce(function (s, x) { return s + chosen(x); }, 0) })];
      Object.keys(state.plan.reason).forEach(function (k) {
        var r = state.plan.reason[k];
        if (SHAREABLE.indexOf(r) < 0 || state.plan.shared.indexOf(r) >= 0) return;
        state.plan.shared.push(r);
        msgs.push(t('toastShare', { r: t('r_' + r), n: nearbyN }));
      });
      toast(msgs);
    }
    else if (a === 'sheet') modal = 'sheet';
    else if (a === 'stickers') modal = 'stickers';
    else if (a === 'closemodal') modal = null;
    else if (a === 'print') { if (modal === 'stickers') state.count.printed = true; save(); window.print(); }
    else if (a === 'actual') { state.count.actual = b.dataset.w; state.count.printed = false; save(); render(); pop('band-karaage'); return; }
    else if (a === 'slot') { state.count.slot = b.dataset.s; state.count.printed = false; }
    else if (a === 'soldout') { state.close.soldOut[id] = b.dataset.v; state.close.saved = false; }
    else if (a === 'saveclose') state.close.saved = true;
    else if (a === 'lang') { FF.i18n.lang = FF.i18n.lang === 'ja' ? 'en' : 'ja'; if (!embed) { try { localStorage.setItem(LANG_KEY, FF.i18n.lang); } catch (e) { /* ignore */ } } }
    else if (a === 'resetdata') { if (window.confirm(t('sResetConfirm'))) { state = base(); modal = null; } }
    save(); render();
  });
  window.addEventListener('hashchange', function () {
    var p = opt('preset'), l = opt('lang');
    if (embed && p !== preset) { preset = p; state = applyPreset(base(), preset); }
    if (l) FF.i18n.lang = l === 'en' ? 'en' : 'ja';
    modal = null; render(); window.scrollTo(0, 0); focusPreset();
  });
  // When embedded with a preset, bring the part that matters into view
  function focusPreset() {
    var el = preset === 's1' ? document.getElementById('chips-karaage') : /^count/.test(preset || '') ? document.getElementById('band-karaage') : null;
    // scroll only this window (scrollIntoView would also move the pitch page around the frame)
    if (el) { window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight / 3)); el.classList.add('hl'); }
  }
  if (embed) document.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'r' || ev.key === 'R') {
      try { window.parent.postMessage({ freshflowKey: ev.key }, '*'); } catch (e) { /* not embedded */ }
    }
  });
  render(); focusPreset();
})(window.FF = window.FF || {});
