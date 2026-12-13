/* FreshFlow demo (tetroid) — screens. Every number comes from FF.engine. */
(function (FF) {
  var E = FF.engine, M = FF.mock, P = FF.params, t = FF.i18n.t;
  var PLAN_ITEMS = ['karaage', 'sushi', 'makunouchi', 'noriben', 'croquette'];
  var COUNT_ITEMS = ['karaage', 'sushi', 'makunouchi'];
  var REASONS = ['localEvent', 'nearbySale', 'shortStaffed', 'ingredients', 'other'];
  var VIEWS = ['plan', 'count', 'night', 'replay', 'rules', 'value'];
  var app = document.getElementById('app');

  // ---------- derived data (computed once) ----------
  var forecast = M.scene.forecast;
  var est = {}, sugg = {};
  M.items.forEach(function (it) {
    var lf = M.lastFour(it.id);
    est[it.id] = E.usualEstimate({ fullSales: lf.fullSales, markdownSales: lf.markdownSales, forecast: forecast, event: false });
    est[it.id].lf = lf;
    sugg[it.id] = E.suggestCooking(est[it.id].usual, 0, 'pool');
  });
  var learned = M.learnRules(), score = M.scorecard(), yday = M.yesterday();
  var hintLift = {}; score.forEach(function (b) { if (b.becomesRule) hintLift[b.reason] = b.avgLift; });
  var rainRule = learned.filter(function (x) { return x.key === 'rain'; })[0];
  var nearbyN = M.nearbyStores().length;

  function cookedToday(id) {
    var lf = est[id].lf;
    return Math.round(E.mean(lf.fullSales.map(function (f, i) { return f + lf.markdownSales[i]; })) * P.todayOverCook);
  }

  // ---------- state ----------
  var state, toastTimer;
  function baseState() {
    return { view: 'plan', step: 0, showQ: false, toast: null,
      plan: { focus: 'karaage', chosen: {}, reason: {}, decided: false, shared: [] },
      count: { actual: 'heavyRain', counts: {}, printed: false },
      night: { step: 0, past: null } };
  }
  function chosen(id) { return state.plan.chosen[id] != null ? state.plan.chosen[id] : sugg[id]; }

  function sceneNight(id) {
    return E.simulateNight({ item: M.item(id), dayDemand: M.sceneDayDemand(id), F: est[id].usual, forecast: forecast,
      actual: state.count.actual, cookedToday: cookedToday(id), cookedFresh: id === 'karaage' ? chosen(id) : sugg[id] });
  }
  // Leftover at 18:30: the worker's count if entered, else what the night would leave
  function leftAt1830(id) {
    return state.count.counts[id] != null ? state.count.counts[id] : sceneNight(id).freshflow.steps[0].left;
  }
  function mdFor(id, actual) {
    var it = M.item(id);
    return E.markdown({ R: leftAt1830(id), F: est[id].usual, slot: '18:30', forecast: forecast, actual: actual || state.count.actual, price: it.price, weightKg: it.weightKg });
  }

  // ---------- script for arrow keys (order follows docs/pitch-script-day2.md) ----------
  function decideKaraage(s) {
    s.plan.chosen.karaage = M.scene.chiefKaraage; s.plan.reason.karaage = 'localEvent';
    s.plan.decided = true; s.plan.shared = ['localEvent'];
  }
  var SCRIPT = [
    function (s) { s.view = 'plan'; },
    function (s) { s.view = 'plan'; decideKaraage(s); },
    function (s) { s.view = 'count'; s.count.actual = 'heavyRain'; },
    function (s) { s.view = 'count'; s.count.actual = 'rain'; },
    function (s) { s.view = 'night'; s.count.actual = 'heavyRain'; s.night.step = 0; },
    function (s) { s.view = 'night'; s.count.actual = 'heavyRain'; s.night.step = 1; },
    function (s) { s.view = 'night'; s.count.actual = 'heavyRain'; s.night.step = 2; },
    function (s) { s.view = 'replay'; },
    function (s) { s.view = 'rules'; },
    function (s) { s.view = 'value'; }
  ];
  var VIEW_FIRST_STEP = { plan: 0, count: 2, night: 4, replay: 7, rules: 8, value: 9 };
  function goStep(i) {
    i = Math.max(0, Math.min(SCRIPT.length - 1, i));
    var keep = { showQ: state ? state.showQ : false, value: state ? state.value : null };
    state = baseState(); state.showQ = keep.showQ;
    state.value = keep.value || { wasteCut: 20, markdownCut: 15, cann: 25 };
    for (var k = 0; k <= i; k++) SCRIPT[k](state); // later steps set the weather explicitly
    state.step = i;
    if (i === 1) toast([t('toastPlan', { i: name(M.item('karaage')), c: chosen('karaage') }), t('toastShare', { r: t('r_localEvent'), n: nearbyN })]);
    render(true);
  }

  // ---------- helpers ----------
  function yen(x) { return (x < 0 ? '−' : '') + '¥' + Math.abs(Math.round(x)).toLocaleString('en-US'); }
  // Display rounding follows the deck: ¥100k steps (JA 万円) and ¥10m steps for the chain
  function man(x) { return FF.i18n.lang === 'ja' ? '約' + Math.round(x / 1e5) * 10 + '万円' : '≈¥' + (Math.round(x / 1e5) / 10).toFixed(1) + 'M'; }
  function oku(x) { return FF.i18n.lang === 'ja' ? '約' + (Math.round(x / 1e7) / 10).toFixed(1) + '億円' : '≈¥' + Math.round(x / 1e7) * 10 + 'M'; }
  function name(it) { return FF.i18n.lang === 'ja' ? it.ja : it.en; }
  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  function q(key) { return state.showQ ? '<span class="qtag">' + t(key) + '</span>' : ''; }
  function pct(r) { return Math.round(r * 100); }
  function mins(n) { return t('min', { n: Math.round(n) }); }
  function toast(msgs) { state.toast = msgs; clearTimeout(toastTimer); toastTimer = setTimeout(function () { state.toast = null; render(); }, 4000); }

  // ---------- screens ----------
  function sceneCard(sceneKey, whereKey) {
    return '<div class="scene"><b>' + t(sceneKey) + '</b><span>' + t(whereKey) + '</span></div>';
  }

  function receipt(id) {
    var e = est[id], c = chosen(id), r = state.plan.reason[id];
    var chief = c !== sugg[id] ? '<div class="r-line r-chief"><span>' + t('chiefStep', { r: r ? t('r_' + r) : '…' }) + q('q6') + '</span><span class="num">' + (c > sugg[id] ? '+' : '') + (c - sugg[id]) + '</span></div>' +
      '<div class="r-total"><span>' + t('finalStep') + '</span><b class="num">' + c + '</b></div>' : '';
    return '<div class="receipt">' +
      '<div class="r-title">' + t('receipt') + q('q2') + '</div>' +
      '<div class="r-line"><span>' + t('avg4') + '</span><span class="num">' + e.lf.fullSales.join(' · ') + '</span></div>' +
      '<div class="r-line r-sub"><span>→ ' + t('avgIs') + '</span><b class="num">' + f1(e.avg) + '</b></div>' +
      '<div class="r-note">' + t('notYesterday') + '</div>' +
      '<div class="r-line r-yday"><span>' + t('ydaySales') + q('q2') + '</span><span class="num"><s>' + M.yesterdaySales(id) + '</s> ' + t('notUsed') + '</span></div>' +
      '<div class="r-line r-strike"><span>' + t('excluded', { n: e.excludedMarkdownUnits }) + '</span><span class="num">×0</span></div>' +
      '<div class="r-line"><span>' + t('weatherStep', { w: t(forecast) }) + q('q1') + '<small class="learned">' + t('learnedFrom', { n: FF.learn().rainDays }) + q('q4') + '</small></span><span class="num">×' + e.weatherFactor.toFixed(2) + ' → ' + f1(e.avg * e.weatherFactor) + '</span></div>' +
      '<div class="r-line"><span>' + t('eventStep') + '</span><span class="num">' + t('none') + ' ×1.00</span></div>' +
      '<div class="r-line"><span>' + t('preorder') + '</span><span class="num">0</span></div>' +
      '<div class="r-total"><span>' + t('resultStep') + '</span><b class="num">' + sugg[id] + '</b></div>' + chief + '</div>';
  }

  function chipsHtml(id) {
    var c = chosen(id), rr = E.reasonRule(sugg[id], c);
    if (!rr.show) return '';
    var diff = c - sugg[id];
    var warn = rr.required && !state.plan.reason[id] ? '<div class="warn">' + t('required', { n: Math.abs(diff), dir: t(diff > 0 ? 'more' : 'fewer') }) + '</div>' : '';
    return '<div class="chips"><div class="chips-q">' + t('whyChange') + '</div>' + warn +
      REASONS.map(function (r) {
        var h = hintLift[r] != null ? Math.round(sugg[id] * hintLift[r]) : null;
        var hint = h ? '<small class="hint">' + t('hint', { n: (h > 0 ? '+' : '−') + Math.abs(h) }) + '</small>' : '';
        return '<button class="chip' + (state.plan.reason[id] === r ? ' on' : '') + '" data-a="reason" data-id="' + id + '" data-r="' + r + '">' + t('r_' + r) + hint + '</button>';
      }).join('') +
      '<div class="noblame">' + t('noBlame') + q('q5') + '</div></div>';
  }

  function focusDetails(id) {
    // Shown under the focused item's row: receipt + back button + reason chips.
    // The row above already carries the name and the −5/−/+/+5 steppers.
    var c = chosen(id), d = c - sugg[id];
    return '<div class="focusrow" id="focusblock-' + id + '">' + receipt(id) +
      (d ? '<button class="backbtn" data-a="back" data-id="' + id + '">' + t('backSugg') + '</button>' : '') +
      chipsHtml(id) + '</div>';
  }

  function smallRow(id) {
    var x = M.item(id), cc = chosen(id);
    return '<div class="prow" data-a="focus" data-id="' + id + '" title="' + t('focusHint') + '"><div class="pname">' + name(x) + '<small>' + t('avgIs') + ' ' + f1(est[id].avg) + ' × ' + est[id].weatherFactor.toFixed(2) + ' → ' + t('suggest') + ' ' + sugg[id] + '</small></div>' +
      '<div class="stepper small"><button data-a="minus5" data-id="' + id + '">−5</button><button data-a="minus" data-id="' + id + '">−</button><span class="num">' + cc + '</span><button data-a="plus" data-id="' + id + '">+</button><button data-a="plus5" data-id="' + id + '">+5</button></div>' + chipsHtml(id) + '</div>';
  }

  function planScreen() {
    var focus = state.plan.focus || 'karaage', it = M.item('karaage');
    var body = PLAN_ITEMS.map(function (id) {
      // Every item keeps its row; the focused one gets its receipt underneath:
      // a · b · c ┐(receipt) ┘ · d — the order never changes
      var html = smallRow(id);
      if (id === focus) html += focusDetails(id);
      return html;
    }).join('');
    var blocked = PLAN_ITEMS.some(function (id) { var rr = E.reasonRule(sugg[id], chosen(id)); return rr.required && !state.plan.reason[id]; });
    return sceneCard('sceneA', 'whereA') + '<div class="frame tablet"><div class="screen">' +
      '<div class="shead"><h2>' + t('planTitle') + '</h2><div class="wx">' + t('tomorrowForecast') + t('colon') + '<b>' + t(forecast) + '</b> ☔' + q('q1') + '</div></div>' +
      '<div class="yday">' + t('yesterday', { i: name(it), s: yday.suggested, c: yday.chief, a: yday.actual }) + q('q3') + '</div>' +
      body +
      '<button class="decide"' + (blocked ? ' disabled' : '') + ' data-a="decide">' + (state.plan.decided ? '✓ ' + t('decided') : t('decideBtn')) + '</button>' +
      '</div></div>';
  }

  function stickerHtml(it, rate) {
    return '<div class="sticker"><div class="s-pct">' + t('stickerOff', { p: pct(rate) }) + '</div><div class="s-body"><div>' + name(it) + '</div><div class="s-price"><s>' + yen(it.price) + '</s> ' + yen(E.priceAfter(it.price, rate)) + '</div><div class="s-time">' + t('stickerTime', { t: '18:30' }) + '</div></div></div>';
  }

  function countScreen() {
    var weatherBtns = ['sunny', 'cloudy', 'rain', 'heavyRain'].map(function (w) {
      return '<button class="wbtn' + (state.count.actual === w ? ' on' : '') + '" data-a="actual" data-w="' + w + '">' + t(w) + '</button>';
    }).join('');
    var stickers = 0;
    var items = COUNT_ITEMS.map(function (id) {
      var it = M.item(id), R = leftAt1830(id), m = mdFor(id);
      if (m.chosen) stickers += R;
      var base = mdFor(id, forecast); // same count, weather as forecast
      var cause = m.w < 1 && m.chosen ? '<div class="cause">' + t('causeWorse', { a: t(state.count.actual), d0: Math.round(base.D), d: Math.round(m.D), p: pct(m.chosen) }) + q('q1') + '</div>' : '';
      var opts = '<details class="opts"><summary>' + t('calcShow') + q('q4') + '</summary><div class="opts-t">' + t('optValue') + '</div>' + m.options.map(function (o) {
        return '<div class="opt' + (o.rate === m.chosen ? ' on' : '') + (o.allowed ? '' : ' off') + '"><span>' + (o.rate ? pct(o.rate) + '%' : t('noDiscount')) + '</span><span class="num">' + (o.allowed ? yen(o.value) : t('notNow')) + '</span></div>';
      }).join('') + '</details>';
      return '<div class="crow"><div class="crow-head"><span class="cname">' + name(it) + '</span>' +
        '<div class="stepper small"><button data-a="cminus5" data-id="' + id + '">−5</button><button data-a="cminus" data-id="' + id + '">−</button><span class="num">' + t('left') + ' ' + R + '</span><button data-a="cplus" data-id="' + id + '">+</button><button data-a="cplus5" data-id="' + id + '">+5</button></div></div>' +
        '<div class="band ' + (m.chosen ? 'disc' : 'none') + '" id="band-' + id + '">' + (m.chosen ? t('bandOff', { p: pct(m.chosen), n: R, y: yen(E.priceAfter(it.price, m.chosen)) }) : t('bandNone')) + '</div>' +
        cause + '<div class="why">' + t('whyMd', { d: Math.round(m.D), r: R }) + '</div>' +
        (m.chosen ? stickerHtml(it, m.chosen) : '') + opts + '</div>';
    }).join('');
    var r = state.plan.reason.karaage;
    var card = '<div class="plancard"><b>' + t('planCard') + '</b>' + t('colon') + t('planCardBody', { i: name(M.item('karaage')), c: chosen('karaage'), r: r ? t('paren', { x: t('r_' + r) }) : '', f: t(forecast) }) + '</div>';
    var task = E.countTaskMinutes(COUNT_ITEMS.length, stickers);
    return sceneCard('sceneB', 'whereB') + '<div class="frame phone"><div class="screen">' + card +
      '<h2>' + t('countTitle') + '</h2>' +
      '<div class="wxrow"><div>' + t('todayForecast') + t('colon') + '<b>' + t(forecast) + '</b>' + q('q1') + '</div><div class="wlabel">' + t('todayActual') + '</div><div class="wbtns">' + weatherBtns + '</div>' +
      (state.count.actual === forecast ? '<div class="wnote">' + t('wNote') + '</div>' : '') + '</div>' +
      items +
      '<button class="decide" data-a="print"' + (stickers ? '' : ' disabled') + '>' + (state.count.printed ? '✓ ' + t('printed', { n: stickers }) : t('printBtn', { n: stickers })) + '</button>' +
      '<div class="task">' + t('taskTime', { m: Math.max(1, Math.round(task)), k: COUNT_ITEMS.length, n: stickers }) + '</div>' +
      '<div class="next">' + t('next2000') + '</div><div class="noblame big">' + t('noBlameB') + q('q5') + '</div></div></div>';
  }

  function nightScreen() {
    var n, label, it, past = state.night.past;
    if (past) {
      it = past.item;
      n = E.simulateNight({ item: it, dayDemand: past.dayDemand, F: past.F, forecast: past.forecast, actual: past.actual, cookedToday: past.cookedToday, cookedFresh: past.cookedFresh });
      label = t('pastLabel', { d: M.TODAY - past.day, i: name(it), f: t(past.forecast), a: t(past.actual), e: past.event ? t('withEvent') : '' });
    } else {
      it = M.item('karaage'); n = sceneNight('karaage'); label = t('sceneLabel', { a: t(state.count.actual) });
    }
    var stickers = 0; M.items.forEach(function (x) { stickers += sceneNight(x.id).freshflow.stickers; });
    var work = E.staffMinutes(stickers), st = state.night.step;
    function col(key, r) {
      var lines = '<div class="nrow"><span>' + t('cooked') + '</span><b class="num">' + r.cooked + '</b></div>' +
        '<div class="nrow"><span>' + t('shelf18') + q('q3') + '</span><b class="' + (r.stockedAt18 ? 'ok' : 'bad') + '">' + (r.stockedAt18 ? t('stocked') : t('empty')) + '</b></div>';
      r.steps.forEach(function (s, i) {
        if (s.at === 'close' || i > st) return;
        var same = i > 0 && r.steps[0].rate === s.rate;
        var act = s.rate === 0 || s.left === 0 || same ? t('action0') : s.rate === 0.5 && key === 'today' ? t('actionHalf', { n: s.left }) : t('actionPct', { n: s.left, p: pct(s.rate) });
        lines += '<div class="nrow"><span class="num">' + s.at + '</span><span>' + t('leftAt', { n: s.left }) + ' · ' + act + '</span></div>';
      });
      if (st >= 2) lines += '<div class="nrow"><span>' + t('wasted') + '</span><b class="' + (r.wasted ? 'bad' : 'ok') + '">' + t('packs', { n: r.wasted }) + ' (' + f1(r.wasteKg) + ' kg)</b></div>' +
        '<div class="nrow"><span>' + t('gross') + '</span><b class="num">' + yen(r.grossYen) + '</b></div>';
      return '<div class="ncol ' + key + '"><h3>' + t(key) + '</h3><div class="nsub">' + t(key === 'today' ? 'todaySub' : 'freshSub') + '</div>' + lines + '</div>';
    }
    var band = '';
    if (st >= 2) {
      band = '<div class="resultband pop"><div class="rb-label">' + t(past ? 'wasted' : 'band') + '</div>' +
        '<div class="rb-big"><span class="bad num">' + t('packs', { n: n.today.wasted }) + '</span> → <span class="ok num flash">' + t('packs', { n: n.freshflow.wasted }) + '</span></div>' +
        '<div class="rb-sub">' + t('bandKg', { a: f1(n.today.wasteKg), b: f1(n.freshflow.wasteKg) }) + '</div>' +
        (past ? '<div class="rb-note">' + t('pastWork') + '</div>' : '<div class="rb-sub">' + t('bandWork', { a: mins(work.today), b: mins(work.freshflow) }) + '</div><div class="rb-note">' + t('workNote', { lim: P.newWorkLimitMinutes }) + '</div>') + '</div>';
    }
    var steps = ['step1', 'step2', 'stepClose'].map(function (k, i) { return '<button class="sbtn' + (i === st ? ' on' : '') + '" data-a="nstep" data-n="' + i + '">' + t(k) + '</button>'; }).join('');
    return '<div class="nhead"><h2>' + t('nightTitle') + '</h2><span class="example">' + t('exampleTag') + '</span></div><div class="nlabel">' + label + '</div><div class="nsteps">' + steps +
      '<button class="sbtn alt" data-a="another">' + t('another') + '</button>' + (past ? '<button class="sbtn alt" data-a="scene">' + t('backScene') + '</button>' : '') + '</div>' +
      band + '<div class="ncols">' + col('today', n.today) + col('freshflow', n.freshflow) + '</div>';
  }

  function valueScreen() {
    var v = state.value, r = E.valueCalc({ wasteCut: v.wasteCut / 100, markdownCut: v.markdownCut / 100, cannibalisation: v.cann / 100 });
    function slider(key, label, min, max) {
      return '<label class="slider"><span>' + t(label) + t('colon') + '<b>' + v[key] + '%</b></span><input type="range" min="' + min + '" max="' + max + '" value="' + v[key] + '" data-a="slider" data-k="' + key + '"></label>';
    }
    var other = 6.3, exp = 3.2; // Exh. 5
    return '<h2>' + t('valueTitle') + '</h2><div class="vbig"><div class="vcard"><div>' + t('pilot') + '</div><b>' + man(r.pilot) + '</b></div>' +
      '<div class="vcard main"><div>' + t('chain') + '</div><b>' + oku(r.chainYear) + '</b><div>' + t('opShare', { p: Math.round(r.shareOfOperatingProfit * 100) }) + '</div></div></div>' +
      '<div class="target">' + t('targetTag') + '</div>' +
      '<div class="vnote">' + t('breakdown', { w: man(r.waste), f: man(r.fees), m: man(r.markdown) }) + '</div>' +
      slider('wasteCut', 'wasteCut', 5, 35) + slider('markdownCut', 'mdCut', 0, 30) + slider('cann', 'cann', 10, 30) +
      '<div class="vnote">' + t('chiefGap', { a: exp, b: other, c: v.wasteCut, d: f1(other * (1 - v.wasteCut / 100)) }) + '</div>';
  }

  function rulesScreen() {
    var L = FF.learn(), acc = L.accuracy;
    function pctS(x) { return (x >= 0 ? '+' : '−') + Math.abs(Math.round(x * 100)) + '%'; }
    function fac(e) { return '×' + (1 + e.pct).toFixed(2) + ' <small class="range">(' + (1 + e.lo).toFixed(2) + '–' + (1 + e.hi).toFixed(2) + ')</small>'; }
    var reg = '<table><tr><th>' + t('catCol') + '</th><th>' + t('effRain') + '</th><th>' + t('effEvent') + '</th></tr>' +
      FFModel.CAT_IDS.map(function (c) { return '<tr><td>' + t('cat_' + c) + '</td><td class="num">' + fac(L.byCat[c].rain) + '</td><td class="num">' + fac(L.byCat[c].event) + '</td></tr>'; }).join('') + '</table>';
    function bar(key, label) {
      var m = acc[key].miss, w = Math.min(100, m / 0.35 * 100);
      return '<div class="accrow"><span>' + t(label) + '</span><div class="accbar"><i class="' + key + '" style="width:' + w.toFixed(0) + '%"></i></div><b class="num">' + (m * 100).toFixed(1) + '%</b></div>';
    }
    var accHtml = bar('today', 'accToday') + bar('last4', 'accLast4') + bar('model', 'accModel') +
      '<p class="vnote">' + t('accNote', { w: Math.round(acc.days / 7), e: (acc.today.eventMiss * 100).toFixed(1), m: (acc.model.eventMiss * 100).toFixed(1) }) + '</p>';
    var curve = '<table><tr><th>' + t('curveWeeks') + '</th>' + L.curve.map(function (c) { return '<th class="num">' + c.weeks + '</th>'; }).join('') + '</tr>' +
      '<tr><td>' + t('curveMiss') + '</td>' + L.curve.map(function (c) { return '<td class="num">' + (c.miss * 100).toFixed(1) + '%</td>'; }).join('') + '</tr>' +
      '<tr><td>' + t('curveEvent') + '</td>' + L.curve.map(function (c) { return '<td class="num">' + pctS(c.eventPct) + ' ±' + Math.round(c.eventPm * 100) + '%</td>'; }).join('') + '</tr></table>';
    var sc = '<table><tr><th>' + t('reasonCol') + '</th><th>' + t('nCol') + '</th><th>' + t('closerCol') + '</th><th>' + t('liftCol') + '</th><th>' + t('nextCol') + '</th></tr>' +
      score.map(function (b) {
        var lift = pctS(b.avgLift);
        return '<tr><td>' + t('r_' + b.reason) + '</td><td class="num">' + b.n + '</td><td class="num">' + b.chiefCloser + ' / ' + b.n + '</td><td class="num">' + lift + '</td><td>' + (b.becomesRule ? '<b class="ok">' + t('becomes', { x: lift }) + '</b>' : t('watch')) + '</td></tr>';
      }).join('') + '</table>';
    var shared = state.plan.shared.length ? state.plan.shared.map(function (r) { return '<span class="chip on">' + t('r_' + r) + '</span>'; }).join(' ') : t('sharedNone');
    return '<h2>' + t('rulesTitle') + '</h2>' +
      '<h3>' + t('regTitle', { n: L.rows.toLocaleString('en-US') }) + q('q4') + '</h3><p class="vnote">' + t('regNote', { s: L.stores, i: L.items, d: L.days, ms: L.ms }) + '</p>' + reg +
      '<h3>' + t('accTitle') + q('q2') + '</h3>' + accHtml +
      '<h3>' + t('curveTitle') + '</h3>' + curve +
      '<h3>' + t('scoreTitle') + q('q3') + q('q6') + '</h3>' + sc + '<h3>' + t('sharedTitle') + '</h3><p>' + shared + '</p>' +
      '<p class="vnote">' + t('learnedNote') + '</p>';
  }

  // ---------- 12-week replay (grafted from shun-meme/first, isolated in FFR) ----------
  var replayCache = null;
  function replayData() {
    if (!replayCache) replayCache = window.FFR.mock.runReplay(window.FFR.mock.buildWorld(window.FFR.params.seed), window.FFR.params);
    return replayCache;
  }
  function replayScreen() {
    var E2 = window.FFR.engine, r = replayData(), t2 = r.today, f2 = r.freshflow;
    function red(a, b) { return a ? Math.round((1 - b / a) * 100) : 0; }
    function kpi(label, a, b, n) {
      return '<div class="vcard"><div>' + label + '</div><b><span class="bad num">' + a + '</span> → <span class="ok num">' + b + '</span></b><div>' + t('reduceTag', { n: n }) + '</div></div>';
    }
    function shortYen(v) {
      if (v >= 1e6) { var s = (v / 1e6).toFixed(1); if (s.indexOf('.') >= 0) s = s.replace(/\.0$/, ''); return s + 'M'; }
      if (v >= 1e3) return Math.round(v / 1e3) + 'K';
      return '' + Math.round(v);
    }
    var wks = r.weeks, max = 1;
    wks.forEach(function (w) { max = Math.max(max, w.todayWaste, w.ffWaste); });
    var W = 720, H = 230, L = 56, R = 10, T = 12, B = 28, pw = W - L - R, ph = H - T - B, gw = pw / wks.length, bw = Math.min(16, gw * 0.28), svg = '';
    for (var g = 0; g <= 4; g++) {
      var val = max * g / 4, y = T + ph - (val / max) * ph;
      svg += '<line x1="' + L + '" y1="' + y + '" x2="' + (W - R) + '" y2="' + y + '" stroke="#e4ebe6"/>';
      svg += '<text x="' + (L - 6) + '" y="' + (y + 3) + '" text-anchor="end" font-size="10" fill="#7b8a82">' + shortYen(val) + '</text>';
    }
    wks.forEach(function (w, i) {
      var cx = L + gw * i + gw / 2, h1 = (w.todayWaste / max) * ph, h2 = (w.ffWaste / max) * ph;
      svg += '<rect x="' + (cx - bw - 1) + '" y="' + (T + ph - h1) + '" width="' + bw + '" height="' + h1 + '" rx="2" fill="#e2532d" opacity="0.8"/>';
      svg += '<rect x="' + (cx + 1) + '" y="' + (T + ph - h2) + '" width="' + bw + '" height="' + h2 + '" rx="2" fill="#17694f"/>';
      if (i % 2 === 0) svg += '<text x="' + cx + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10" fill="#7b8a82">W' + w.week + '</text>';
    });
    return '<h2>' + t('replayTitle') + '</h2>' +
      '<div class="vbig">' +
      '<div class="vcard"><div>' + t('replayFloor') + '</div><b>' + man(E2.deckValue(window.FFR.params)) + '</b><div class="vnote">' + t('replayFloorSub') + '</div></div>' +
      '<div class="vcard main"><div>' + t('replayCeil') + '</div><b>' + oku(r.annual85) + '</b><div class="vnote">' + t('replayCeilSub', { p: man(r.netYen) }) + '</div></div></div>' +
      '<div class="kpis">' +
      kpi(t('kpiWaste'), E2.pct(t2.wasteRate), E2.pct(f2.wasteRate), red(t2.wasteRate, f2.wasteRate)) +
      kpi(t('kpiMd'), E2.pct(t2.markdownRate), E2.pct(f2.markdownRate), red(t2.markdownRate, f2.markdownRate)) +
      kpi(t('kpiStaff'), mins(Math.round(t2.staffMinutesPerDay)), mins(Math.round(f2.staffMinutesPerDay)), red(t2.staffMinutesPerDay, f2.staffMinutesPerDay)) +
      kpi(t('kpiSell'), String(t2.soldOutBefore18Days), String(f2.soldOutBefore18Days), red(t2.soldOutBefore18Days, f2.soldOutBefore18Days)) +
      '</div>' +
      '<div class="rchart"><div class="chartT">' + t('chartT') + '</div><svg viewBox="0 0 ' + W + ' ' + H + '" role="img">' + svg + '</svg>' +
      '<div class="legend"><span><i style="background:#e2532d"></i>' + t('today') + '</span><span><i style="background:#17694f"></i>' + t('freshflow') + '</span></div></div>' +
      '<p class="vnote">' + t('replayNote') + '</p>';
  }

  // ---------- render ----------
  var lastView = null;
  function render(scroll) {
    document.documentElement.lang = FF.i18n.lang;
    var nav = VIEWS.map(function (v) { var k = 'nav' + v.charAt(0).toUpperCase() + v.slice(1); return '<button class="nav' + (state.view === v ? ' on' : '') + '" data-a="view" data-v="' + v + '">' + t(k) + '</button>'; }).join('');
    var body = { plan: planScreen, count: countScreen, night: nightScreen, value: valueScreen, rules: rulesScreen, replay: replayScreen }[state.view]();
    var dots = SCRIPT.map(function (_, i) { return '<span class="dot' + (i === state.step ? ' on' : '') + '"></span>'; }).join('');
    var toastHtml = state.toast ? '<div class="toast">' + state.toast.map(function (m) { return '<div>✓ ' + m + '</div>'; }).join('') + '</div>' : '';
    app.innerHTML = '<header><div class="logo">Fresh<span>Flow</span></div><div class="store">' + t('store') + ' <span class="mock">' + t('mock') + '</span></div>' +
      '<div class="tools"><button data-a="autoplay">' + (autoTimer ? t('demoStop') : t('demoBtn')) + '</button><button data-a="q" class="' + (state.showQ ? 'on' : '') + '">' + t('qBtn') + '</button><button data-a="lang">' + t('langBtn') + '</button><button data-a="reset">' + t('reset') + '</button></div></header>' +
      '<nav>' + nav + '</nav><main>' + body + '</main>' + toastHtml +
      '<footer><span class="dots">' + dots + '</span><b>' + (state.step + 1) + '. ' + t('s' + state.step) + '</b><span class="hint">' + t('hint') + '</span></footer>';
    if (scroll || state.view !== lastView) {
      window.scrollTo(0, 0);
      var target = state.step === 1 ? document.querySelector('.chips') : (state.step === 2 || state.step === 3) ? document.getElementById('band-karaage') : null;
      if (target) target.scrollIntoView({ block: 'center' });
      if (target) target.classList.add('hl');
    }
    lastView = state.view;
  }

  function pop(id) { var el = document.getElementById(id); if (el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } }

  // ---------- one-button guided demo (grafted from shun-meme/first) ----------
  var autoTimer = null;
  function toggleAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; render(); return; }
    goStep(0);
    autoTimer = setInterval(function () {
      if (state.step >= SCRIPT.length - 1) { clearInterval(autoTimer); autoTimer = null; }
      else goStep(state.step + 1);
      render();
    }, 7000);
    render();
  }

  // ---------- events ----------
  app.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return;
    var a = b.dataset.a, id = b.dataset.id;
    if (a !== 'autoplay' && autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    if (a === 'autoplay') { toggleAuto(); return; }
    if (a === 'focus') { state.plan.focus = id; render(); return; }
    if (a === 'view') { state.view = b.dataset.v; state.step = VIEW_FIRST_STEP[state.view]; }
    else if (a === 'plus' || a === 'minus') {
      state.plan.chosen[id] = E.stepAdd(chosen(id), a === 'plus' ? 1 : -1);
      if (state.plan.chosen[id] === sugg[id]) delete state.plan.reason[id];
      state.plan.decided = false; render(); pop('big-' + id); return;
    }
    else if (a === 'plus5' || a === 'minus5') {
      // Adjust by five — ADDS to the current number (chief wants 53: +5, +5, then +3)
      state.plan.chosen[id] = E.stepAdd(chosen(id), a === 'plus5' ? 5 : -5);
      if (state.plan.chosen[id] === sugg[id]) delete state.plan.reason[id];
      state.plan.decided = false; render(); pop('big-' + id); return;
    }
    else if (a === 'back') { delete state.plan.chosen[id]; delete state.plan.reason[id]; state.plan.decided = false; render(); pop('big-' + id); return; }
    else if (a === 'reason') { state.plan.reason[id] = b.dataset.r; state.plan.decided = false; }
    else if (a === 'decide' && state.view === 'plan') {
      state.plan.decided = true;
      var msgs = [t('toastPlan', { i: name(M.item('karaage')), c: chosen('karaage') })];
      Object.keys(state.plan.reason).forEach(function (k) {
        var r = state.plan.reason[k];
        if (state.plan.shared.indexOf(r) < 0) state.plan.shared.push(r);
        msgs.push(t('toastShare', { r: t('r_' + r), n: nearbyN }));
      });
      toast(msgs);
    }
    else if (a === 'actual') { state.count.actual = b.dataset.w; state.count.printed = false; render(); pop('band-karaage'); return; }
    else if (a === 'cplus' || a === 'cminus') { state.count.counts[id] = Math.max(0, leftAt1830(id) + (a === 'cplus' ? 1 : -1)); state.count.printed = false; }
    else if (a === 'cplus5' || a === 'cminus5') { state.count.counts[id] = E.stepAdd(leftAt1830(id), a === 'cplus5' ? 5 : -5); state.count.printed = false; }
    else if (a === 'print') state.count.printed = true;
    else if (a === 'nstep') state.night.step = +b.dataset.n;
    else if (a === 'another') { state.night.past = M.pastNight(Math.floor(Math.random() * 100000)); state.night.step = 2; }
    else if (a === 'scene') state.night.past = null;
    else if (a === 'q') state.showQ = !state.showQ;
    else if (a === 'lang') {
      FF.i18n.lang = FF.i18n.lang === 'ja' ? 'en' : 'ja';
      try { history.replaceState(null, '', FF.i18n.lang === 'en' ? '?lang=en' : location.pathname); } catch (e) { /* file:// may refuse; the screen still switches */ }
    }
    else if (a === 'reset') { state = null; return goStep(0); }
    render();
  });
  app.addEventListener('input', function (ev) {
    if (ev.target.dataset.a === 'slider') { state.value[ev.target.dataset.k] = +ev.target.value; render(); }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.target.tagName === 'INPUT') return;
    if (ev.key === 'ArrowRight') goStep(state.step + 1);
    else if (ev.key === 'ArrowLeft') goStep(state.step - 1);
    else if (ev.key === 'r' || ev.key === 'R') goStep(0);
  });

  if (/[?&]lang=en/.test(location.search)) FF.i18n.lang = 'en';
  goStep(0);
})(window.FF = window.FF || {});
