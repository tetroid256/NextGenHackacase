/* FreshFlow demo (tetroid) — screens. Every number comes from FF.engine. */
(function (FF) {
  var E = FF.engine, M = FF.mock, P = FF.params, t = FF.i18n.t;
  var PLAN_ITEMS = ['karaage', 'sushi', 'makunouchi', 'noriben', 'croquette'];
  var COUNT_ITEMS = ['karaage', 'sushi', 'makunouchi'];
  var REASONS = ['localEvent', 'nearbySale', 'shortStaffed', 'ingredients', 'other'];
  var VIEWS = ['plan', 'count', 'night', 'value', 'rules'];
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

  function cookedToday(id) {
    var lf = est[id].lf;
    return Math.round(E.mean(lf.fullSales.map(function (f, i) { return f + lf.markdownSales[i]; })) * P.todayOverCook);
  }

  // ---------- state ----------
  var state;
  function baseState() {
    return { view: 'plan', step: 0, showQ: false,
      plan: { chosen: {}, reason: {}, decided: false, shared: [] },
      count: { actual: 'rain', counts: null, closed: false },
      night: { step: 0, past: null },
      value: { wasteCut: 20, markdownCut: 15, cann: 25 } };
  }
  function chosen(id) { return state.plan.chosen[id] != null ? state.plan.chosen[id] : sugg[id]; }

  function sceneNight(id) {
    var it = M.item(id);
    return E.simulateNight({ item: it, dayDemand: M.sceneDayDemand(id), F: est[id].usual, forecast: forecast,
      actual: state.count.actual, cookedToday: cookedToday(id), cookedFresh: id === 'karaage' ? chosen(id) : sugg[id] });
  }
  function counts() {
    if (state.count.counts) return state.count.counts;
    var c = {}; COUNT_ITEMS.forEach(function (id) { c[id] = sceneNight(id).freshflow.steps[0].left; });
    return c;
  }

  // ---------- script for arrow keys ----------
  var SCRIPT = [
    function (s) { s.view = 'plan'; },
    function (s) { s.view = 'plan'; s.plan.chosen.karaage = M.scene.chiefKaraage; s.plan.reason.karaage = 'localEvent'; s.plan.shared = ['localEvent']; },
    function (s) { s.view = 'count'; s.count.actual = 'rain'; },
    function (s) { s.view = 'count'; s.count.actual = 'heavyRain'; },
    function (s) { s.view = 'night'; s.night.step = 0; },
    function (s) { s.view = 'night'; s.night.step = 1; },
    function (s) { s.view = 'night'; s.night.step = 2; },
    function (s) { s.view = 'value'; },
    function (s) { s.view = 'rules'; }
  ];
  function goStep(i) {
    i = Math.max(0, Math.min(SCRIPT.length - 1, i));
    var keep = { showQ: state ? state.showQ : false };
    state = baseState(); state.showQ = keep.showQ;
    for (var k = 0; k <= i; k++) SCRIPT[k](state);
    state.step = i; render();
  }

  // ---------- helpers ----------
  function yen(x) { return '¥' + Math.round(x).toLocaleString('en-US'); }
  function man(x) { return FF.i18n.lang === 'ja' ? '約' + (x / 1e4).toLocaleString('ja-JP', { maximumFractionDigits: 0 }) + '万円' : '≈¥' + (x / 1e6).toFixed(1) + 'm'; }
  function oku(x) { return FF.i18n.lang === 'ja' ? '約' + (x / 1e8).toFixed(1) + '億円' : '≈¥' + Math.round(x / 1e6) + 'm'; }
  function name(it) { return FF.i18n.lang === 'ja' ? it.ja : it.en; }
  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  function q(key) { return state.showQ ? '<span class="qtag">' + t(key) + '</span>' : ''; }
  function pct(r) { return Math.round(r * 100); }

  // ---------- screens ----------
  function receipt(id) {
    var e = est[id];
    return '<div class="receipt">' +
      '<div class="r-title">' + t('receipt') + q('q2') + '</div>' +
      '<div class="r-line"><span>' + t('avg4') + '</span><span>' + e.lf.fullSales.join(' · ') + '</span></div>' +
      '<div class="r-line r-sub"><span>→ ' + t('avgIs') + '</span><b>' + f1(e.avg) + '</b></div>' +
      '<div class="r-note">' + t('notYesterday') + '</div>' +
      '<div class="r-line r-strike"><span>' + t('excluded', { n: e.excludedMarkdownUnits }) + '</span><span>×0</span></div>' +
      '<div class="r-line"><span>' + t('weatherStep', { w: t(forecast) }) + q('q1') + '</span><span>×' + e.weatherFactor.toFixed(2) + ' → ' + f1(e.avg * e.weatherFactor) + '</span></div>' +
      '<div class="r-line"><span>' + t('eventStep') + '</span><span>' + t('none') + ' ×1.00</span></div>' +
      '<div class="r-line"><span>' + t('preorder') + '</span><span>0</span></div>' +
      '<div class="r-total"><span>' + t('resultStep') + '</span><b>' + sugg[id] + '</b></div></div>';
  }

  function planScreen() {
    var rows = PLAN_ITEMS.map(function (id) {
      var it = M.item(id), c = chosen(id), rr = E.reasonRule(sugg[id], c), focus = id === 'karaage';
      var chips = rr.show ? '<div class="chips"><div class="chips-q">' + t('whyChange') + (rr.required && !state.plan.reason[id] ? ' <span class="warn">' + t('required') + '</span>' : '') + '</div>' +
        REASONS.map(function (r) { return '<button class="chip' + (state.plan.reason[id] === r ? ' on' : '') + '" data-a="reason" data-id="' + id + '" data-r="' + r + '">' + t('r_' + r) + '</button>'; }).join('') +
        '<div class="noblame">' + t('noBlame') + '</div>' +
        (state.plan.reason[id] ? '<div class="shared">✓ ' + t('shared', { r: t('r_' + state.plan.reason[id]) }) + '</div>' : '') + '</div>' : '';
      return '<div class="prow' + (focus ? ' focus' : '') + '">' +
        '<div class="pname">' + name(it) + '<small>' + t('suggest') + ' ' + sugg[id] + '</small></div>' +
        '<div class="stepper"><button data-a="minus" data-id="' + id + '">−</button><span class="big">' + c + '</span><button data-a="plus" data-id="' + id + '">＋</button></div>' +
        (focus ? receipt(id) : '<div class="oneline">' + t('avgIs') + ' ' + f1(est[id].avg) + ' × ' + est[id].weatherFactor.toFixed(2) + ' → ' + sugg[id] + '</div>') +
        chips + '</div>';
    }).join('');
    var blocked = PLAN_ITEMS.some(function (id) { var rr = E.reasonRule(sugg[id], chosen(id)); return rr.required && !state.plan.reason[id]; });
    return '<div class="who">' + t('whoPlan') + '</div><div class="frame tablet"><div class="screen">' +
      '<div class="shead"><h2>' + t('planTitle') + '</h2><div class="wx">' + t('tomorrowForecast') + ': <b>' + t(forecast) + '</b> ☔ ' + q('q1') + '</div></div>' +
      '<div class="yday">' + t('yesterday', { s: yday.suggested, c: yday.chief, a: yday.actual }) + q('q3') + '</div>' +
      rows +
      '<button class="decide"' + (blocked ? ' disabled' : '') + ' data-a="decide">' + (state.plan.decided ? '✓ ' + t('decided') : t('decideBtn')) + '</button>' +
      '</div></div>';
  }

  function stickerHtml(it, rate) {
    return '<div class="sticker"><div class="s-pct">' + pct(rate) + '%<small>OFF</small></div><div class="s-body"><div>' + name(it) + '</div><div class="s-price"><s>' + yen(it.price) + '</s> ' + yen(E.priceAfter(it.price, rate)) + '</div><div class="s-time">FreshFlow · 18:30</div></div></div>';
  }

  function countScreen() {
    var c = counts();
    var weatherBtns = ['sunny', 'cloudy', 'rain', 'heavyRain'].map(function (w) {
      return '<button class="wbtn' + (state.count.actual === w ? ' on' : '') + '" data-a="actual" data-w="' + w + '">' + t(w) + '</button>';
    }).join('');
    var items = COUNT_ITEMS.map(function (id) {
      var it = M.item(id), R = c[id];
      var m = E.markdown({ R: R, F: est[id].usual, slot: '18:30', forecast: forecast, actual: state.count.actual, price: it.price, weightKg: it.weightKg });
      var tiles = ''; for (var n = 0; n <= 15; n++) tiles += '<button class="tile' + (n === R ? ' on' : '') + '" data-a="count" data-id="' + id + '" data-n="' + n + '">' + n + '</button>';
      var opts = id === 'karaage' ? '<div class="opts"><div class="opts-t">' + t('options') + '</div>' + m.options.map(function (o) {
        return '<div class="opt' + (o.rate === m.chosen ? ' on' : '') + (o.allowed ? '' : ' off') + '"><span>' + (o.rate ? t('off', { p: pct(o.rate) }) : t('noDiscount')) + '</span><span>' + (o.allowed ? yen(o.value) : t('notNow')) + '</span></div>';
      }).join('') + '</div>' : '';
      return '<div class="crow"><div class="cname">' + name(it) + ' <small>' + t('left') + '</small></div><div class="tiles">' + tiles + '</div>' +
        '<div class="mdres ' + (m.chosen ? 'disc' : 'none') + '">' + (m.chosen ? t('off', { p: pct(m.chosen) }) + ' → ' + yen(E.priceAfter(it.price, m.chosen)) : t('noDiscount')) + '</div>' +
        '<div class="why">' + t('whyMd', { d: f1(m.D), r: R }) + '</div>' + opts +
        (m.chosen ? stickerHtml(it, m.chosen) : '') + '</div>';
    }).join('');
    var card = '<div class="plancard"><b>' + t('planCard') + '</b>: ' + name(M.item('karaage')) + ' ' + chosen('karaage') +
      (state.plan.reason.karaage ? '（' + t('r_' + state.plan.reason.karaage) + '）' : '') + ' · ' + t('tomorrowForecast') + ' ' + t(forecast) + '</div>';
    return '<div class="who">' + t('whoCount') + '</div><div class="frame phone"><div class="screen">' + card +
      '<h2>' + t('countTitle') + '</h2>' +
      '<div class="wxrow">' + q('q1') + '<div>' + t('todayForecast') + ': <b>' + t(forecast) + '</b></div><div>' + t('todayActual') + ':</div><div class="wbtns">' + weatherBtns + '</div>' +
      (state.count.actual === forecast ? '<div class="wnote">' + t('wNote') + '</div>' : '') + '</div>' +
      items + '<div class="task">' + t('taskTime') + '</div>' +
      '<button class="decide" data-a="close">' + (state.count.closed ? '✓ ' + t('closed') : t('closeBtn')) + '</button></div></div>';
  }

  function nightScreen() {
    var n, label, it;
    if (state.night.past) {
      var pn = state.night.past; it = pn.item;
      n = E.simulateNight({ item: it, dayDemand: pn.dayDemand, F: pn.F, forecast: pn.forecast, actual: pn.actual, cookedToday: pn.cookedToday, cookedFresh: pn.cookedFresh });
      label = t('pastLabel', { d: pn.day, i: name(it), f: t(pn.forecast), a: t(pn.actual), e: pn.event ? t('withEvent') : '' });
    } else {
      it = M.item('karaage'); n = sceneNight('karaage'); label = t('sceneLabel', { a: t(state.count.actual) });
    }
    // Store-level evening work: stickers over the top 10 items on the demo night
    var stickers = 0; M.items.forEach(function (x) { stickers += sceneNight(x.id).freshflow.stickers; });
    var mins = E.staffMinutes(stickers), st = state.night.step;
    function col(key, r) {
      var lines = '<div class="nrow"><span>' + t('cooked') + '</span><b>' + r.cooked + '</b></div>' +
        '<div class="nrow"><span>' + t('shelf18') + q('q3') + '</span><b class="' + (r.stockedAt18 ? 'ok' : 'bad') + '">' + (r.stockedAt18 ? t('stocked') : t('empty')) + '</b></div>';
      var at = key === 'today' ? ['18:30', '20:30'] : ['18:30', '20:00'];
      r.steps.forEach(function (s, i) {
        if (s.at === 'close' || i > st) return;
        var same = i > 0 && r.steps[0].rate === s.rate; // already stickered at 18:30
        var act = s.rate === 0 || s.left === 0 || same ? t('action0') : s.rate === 0.5 && key === 'today' ? t('actionHalf', { n: s.left }) : t('actionPct', { n: s.left, p: pct(s.rate) });
        lines += '<div class="nrow"><span>' + at[i] + '</span><span>' + t('leftAt', { n: s.left }) + ' · ' + act + '</span></div>';
      });
      if (st >= 2) {
        lines += '<div class="nrow big2"><span>' + t('wasted') + '</span><b class="' + (r.wasted ? 'bad' : 'ok') + '">' + r.wasted + ' (' + f1(r.wasteKg) + ' kg)</b></div>' +
          '<div class="nrow"><span>' + t('grossNote') + '</span><b>' + yen(r.grossYen) + '</b></div>' +
          '<div class="nrow"><span>' + t('staff') + '</span><b>' + (key === 'today' ? mins.today : Math.round(mins.freshflow)) + ' min</b></div>';
      }
      return '<div class="ncol ' + key + '"><h3>' + t(key) + '</h3><div class="nsub">' + t(key === 'today' ? 'todaySub' : 'freshSub') + '</div>' + lines + '</div>';
    }
    var steps = ['step1830', 'step2030', 'stepClose'].map(function (k, i) { return '<button class="sbtn' + (i === st ? ' on' : '') + '" data-a="nstep" data-n="' + i + '">' + t(k) + '</button>'; }).join('');
    return '<h2>' + t('nightTitle') + '</h2><div class="nlabel">' + label + '</div><div class="nsteps">' + steps +
      '<button class="sbtn alt" data-a="another">' + t('another') + '</button>' + (state.night.past ? '<button class="sbtn alt" data-a="scene">' + t('backScene') + '</button>' : '') + '</div>' +
      '<div class="ncols">' + col('today', n.today) + col('freshflow', n.freshflow) + '</div>';
  }

  function valueScreen() {
    var v = state.value, r = E.valueCalc({ wasteCut: v.wasteCut / 100, markdownCut: v.markdownCut / 100, cannibalisation: v.cann / 100 });
    function slider(key, label, min, max) {
      return '<label class="slider"><span>' + t(label) + ': <b>' + v[key] + '%</b></span><input type="range" min="' + min + '" max="' + max + '" value="' + v[key] + '" data-a="slider" data-k="' + key + '"></label>';
    }
    return '<h2>' + t('valueTitle') + '</h2><div class="vbig"><div class="vcard"><div>' + t('pilot') + '</div><b>' + man(r.pilot) + '</b></div>' +
      '<div class="vcard main"><div>' + t('chain') + '</div><b>' + oku(r.chainYear) + '</b><div>' + t('opShare', { p: Math.round(r.shareOfOperatingProfit * 100) }) + '</div></div></div>' +
      '<div class="vnote">' + t('breakdown', { w: man(r.waste), f: man(r.fees), m: man(r.markdown) }) + '</div>' +
      slider('wasteCut', 'wasteCut', 5, 35) + slider('markdownCut', 'mdCut', 0, 30) + slider('cann', 'cann', 10, 30) +
      '<div class="vnote">' + t('target') + '</div>';
  }

  function rulesScreen() {
    var lr = '<table><tr><th>' + t('ruleCol') + '</th><th>' + t('estCol') + '</th><th>' + t('daysCol') + '</th><th>' + t('usedCol') + '</th></tr>' +
      learned.map(function (x) { return '<tr><td>' + t('k_' + x.key) + '</td><td>×' + x.factor.toFixed(2) + '</td><td>' + x.days + '</td><td>×' + x.rule.toFixed(2) + '</td></tr>'; }).join('') + '</table>';
    var sc = '<table><tr><th>' + t('reasonCol') + '</th><th>' + t('nCol') + '</th><th>' + t('closerCol') + '</th><th>' + t('liftCol') + '</th><th>' + t('nextCol') + '</th></tr>' +
      score.map(function (b) {
        var lift = (b.avgLift >= 0 ? '+' : '') + Math.round(b.avgLift * 100) + '%';
        return '<tr><td>' + t('r_' + b.reason) + '</td><td>' + b.n + '</td><td>' + b.chiefCloser + ' / ' + b.n + '</td><td>' + lift + '</td><td>' + (b.becomesRule ? t('becomes', { x: lift }) : t('watch')) + '</td></tr>';
      }).join('') + '</table>';
    var shared = state.plan.shared.length ? state.plan.shared.map(function (r) { return '<span class="chip on">' + t('r_' + r) + '</span>'; }).join(' ') : t('sharedNone');
    return '<h2>' + t('rulesTitle') + '</h2><h3>' + t('learnedTitle') + '</h3>' + lr + '<p class="vnote">' + t('learnedNote') + '</p>' +
      '<h3>' + t('scoreTitle') + q('q3') + '</h3>' + sc + '<h3>' + t('sharedTitle') + '</h3><p>' + shared + '</p>';
  }

  // ---------- render ----------
  function render() {
    document.documentElement.lang = FF.i18n.lang;
    var nav = VIEWS.map(function (v) { var k = 'nav' + v.charAt(0).toUpperCase() + v.slice(1); return '<button class="nav' + (state.view === v ? ' on' : '') + '" data-a="view" data-v="' + v + '">' + t(k) + '</button>'; }).join('');
    var body = { plan: planScreen, count: countScreen, night: nightScreen, value: valueScreen, rules: rulesScreen }[state.view]();
    app.innerHTML = '<header><div class="logo">Fresh<span>Flow</span></div><div class="store">' + t('store') + ' <span class="mock">' + t('mock') + '</span></div>' +
      '<div class="tools"><button data-a="q" class="' + (state.showQ ? 'on' : '') + '">' + t('qBtn') + '</button><button data-a="lang">' + t('langBtn') + '</button><button data-a="reset">' + t('reset') + '</button></div></header>' +
      '<nav>' + nav + '</nav><main>' + body + '</main><footer>' + t('hint') + ' · ' + (state.step + 1) + '/' + SCRIPT.length + '</footer>';
  }

  // ---------- events ----------
  app.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return;
    var a = b.dataset.a, id = b.dataset.id;
    if (a === 'view') state.view = b.dataset.v;
    else if (a === 'plus' || a === 'minus') { state.plan.chosen[id] = Math.max(0, chosen(id) + (a === 'plus' ? 1 : -1)); if (state.plan.chosen[id] === sugg[id]) delete state.plan.reason[id]; state.plan.decided = false; }
    else if (a === 'reason') { state.plan.reason[id] = b.dataset.r; if (state.plan.shared.indexOf(b.dataset.r) < 0) state.plan.shared.push(b.dataset.r); }
    else if (a === 'decide' && state.view === 'plan') state.plan.decided = true;
    else if (a === 'actual') state.count.actual = b.dataset.w;
    else if (a === 'count') { var c = counts(); c[id] = +b.dataset.n; state.count.counts = c; }
    else if (a === 'close') state.count.closed = true;
    else if (a === 'nstep') state.night.step = +b.dataset.n;
    else if (a === 'another') { state.night.past = M.pastNight(Math.floor(Math.random() * 100000)); state.night.step = 2; }
    else if (a === 'scene') state.night.past = null;
    else if (a === 'q') state.showQ = !state.showQ;
    else if (a === 'lang') { FF.i18n.lang = FF.i18n.lang === 'ja' ? 'en' : 'ja'; }
    else if (a === 'reset') return goStep(0);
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
