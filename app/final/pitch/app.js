/* FreshFlow pitch pages — for judges, not for the store.
   The app steps show the real store app (../store/) inside device frames.
   Arrow keys step the script, R restarts, ▶ plays it. Every number comes from js/engine.js. */
(function (FF) {
  var E = FF.engine, M = FF.mock, P = FF.params, t = FF.i18n.t;
  var app = document.getElementById('app');
  var forecast = M.scene.forecast;
  var est = {}, sugg = {};
  M.items.forEach(function (it) {
    var lf = M.lastFour(it.id);
    est[it.id] = E.usualEstimate({ fullSales: lf.fullSales, markdownSales: lf.markdownSales, forecast: forecast, event: false });
    est[it.id].lf = lf; sugg[it.id] = E.suggestCooking(est[it.id].usual, 0, 'pool');
  });
  var score = M.scorecard();
  var ACTUAL = 'heavyRain'; // the demo night (S1)

  // ---------- steps ----------
  // view: which page; frame: store-app route and preset shown in a device frame
  var STEPS = [
    { view: 'problem' },
    { view: 'flow' },
    { view: 'app', frame: 'tablet', route: 'plan', preset: '' },
    { view: 'app', frame: 'tablet', route: 'plan', preset: 's1' },
    { view: 'app', frame: 'phone', route: 'count', preset: 'count-s1' },
    { view: 'app', frame: 'phone', route: 'count', preset: 'count-s2' },
    { view: 'night', nstep: 0 }, { view: 'night', nstep: 1 }, { view: 'night', nstep: 2 },
    { view: 'replay' }, { view: 'rules' }, { view: 'value' }, { view: 'sources' }
  ];
  var NAV = [['problem', 0, 'pNav0'], ['flow', 1, 'pNav1'], ['app', 2, 'pNav2'], ['app', 4, 'pNav3'], ['night', 6, 'pNav4'], ['replay', 9, 'pNav5'], ['rules', 10, 'pNav6'], ['value', 11, 'pNav7'], ['sources', 12, 'pNav8']];
  var state = { step: 0, showQ: false, past: null, value: { wasteCut: 20, markdownCut: 15, cann: 25 } };

  // ---------- helpers ----------
  function yen(x) { return (x < 0 ? '−' : '') + '¥' + Math.abs(Math.round(x)).toLocaleString('en-US'); }
  function man(x) { return FF.i18n.lang === 'ja' ? '約' + Math.round(x / 1e5) * 10 + '万円' : '≈¥' + (Math.round(x / 1e5) / 10).toFixed(1) + 'M'; }
  function oku(x) { return FF.i18n.lang === 'ja' ? '約' + (Math.round(x / 1e7) / 10).toFixed(1) + '億円' : '≈¥' + Math.round(x / 1e7) * 10 + 'M'; }
  function name(it) { return FF.i18n.lang === 'ja' ? it.ja : it.en; }
  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  function pct(r) { return Math.round(r * 100); }
  function mins(n) { return t('min', { n: Math.round(n) }); }
  function q(key) { return state.showQ ? '<span class="qtag">' + t(key) + '</span>' : ''; }
  function cookedToday(id) { var lf = est[id].lf; return Math.round(E.mean(lf.fullSales.map(function (f, i) { return f + lf.markdownSales[i]; })) * P.todayOverCook); }
  function sceneNight(id) {
    return E.simulateNight({ item: M.item(id), dayDemand: M.sceneDayDemand(id), F: est[id].usual, forecast: forecast, actual: ACTUAL,
      cookedToday: cookedToday(id), cookedFresh: id === 'karaage' ? M.scene.chiefKaraage : sugg[id] });
  }

  // ---------- pages ----------
  function problem() {
    function card(k) { return '<div class="vcard"><div>' + t('prob' + k) + '</div><b>' + t('prob' + k + 'V') + '</b><div class="vnote">' + t('prob' + k + 'S') + '</div></div>'; }
    return '<h2>' + t('probTitle') + '</h2><p class="lead">' + t('probScene') + '</p>' +
      '<div class="cards4">' + card('Loss') + card('Time') + card('Gap') + card('Miss') + '</div>' +
      '<div class="who2"><b>' + t('probWho') + '</b>' + t('colon') + t('probWhoV') + '</div>';
  }
  function flow() {
    var steps = [1, 2, 3, 4].map(function (i) { return '<div class="fstep"><b>' + t('flow' + i) + '</b><span>' + t('flow' + i + 's') + '</span></div>'; }).join('<div class="farrow">→</div>');
    return '<h2>' + t('flowTitle') + '</h2><div class="flow">' + steps + '</div><p class="vnote">' + t('flowNote') + '</p>';
  }
  function appFrame(s) {
    var src = '../store/index.html#/' + s.route + '?embed=1' + (s.preset ? '&preset=' + s.preset : '') + (FF.i18n.lang === 'en' ? '&lang=en' : '');
    return '<div class="scene"><b>' + t(s.frame === 'tablet' ? 'sceneA' : 'sceneB') + '</b><span>' + t(s.frame === 'tablet' ? 'whereA' : 'whereB') + '</span></div>' +
      '<div class="framenote">' + t('frameNote') + q(s.route === 'plan' ? 'q2' : 'q1') + '</div>' +
      '<div class="frame ' + s.frame + '"><iframe id="storeframe" title="FreshFlow store app" src="' + src + '"></iframe></div>';
  }
  function night(nstep) {
    var n, label, it, past = state.past;
    if (past) {
      it = past.item;
      n = E.simulateNight({ item: it, dayDemand: past.dayDemand, F: past.F, forecast: past.forecast, actual: past.actual, cookedToday: past.cookedToday, cookedFresh: past.cookedFresh });
      label = t('pastLabel', { d: M.TODAY - past.day, i: name(it), f: t(past.forecast), a: t(past.actual), e: past.event ? t('withEvent') : '' });
    } else { it = M.item('karaage'); n = sceneNight('karaage'); label = t('sceneLabel', { a: t(ACTUAL) }); }
    var stickers = 0; M.items.forEach(function (x) { stickers += sceneNight(x.id).freshflow.stickers; });
    var work = E.staffMinutes(stickers);
    function col(key, r) {
      var lines = '<div class="nrow"><span>' + t('cooked') + '</span><b class="num">' + r.cooked + '</b></div>' +
        '<div class="nrow"><span>' + t('shelf18') + q('q3') + '</span><b class="' + (r.stockedAt18 ? 'ok' : 'bad') + '">' + (r.stockedAt18 ? t('stocked') : t('empty')) + '</b></div>';
      r.steps.forEach(function (s, i) {
        if (s.at === 'close' || i > nstep) return;
        var same = i > 0 && r.steps[0].rate === s.rate;
        var act = s.rate === 0 || s.left === 0 || same ? t('action0') : s.rate === 0.5 && key === 'today' ? t('actionHalf', { n: s.left }) : t('actionPct', { n: s.left, p: pct(s.rate) });
        lines += '<div class="nrow"><span class="num">' + s.at + '</span><span>' + t('leftAt', { n: s.left }) + ' · ' + act + '</span></div>';
      });
      if (nstep >= 2) lines += '<div class="nrow"><span>' + t('wasted') + '</span><b class="' + (r.wasted ? 'bad' : 'ok') + '">' + t('packs', { n: r.wasted }) + ' (' + f1(r.wasteKg) + ' kg)</b></div>' +
        '<div class="nrow"><span>' + t('gross') + '</span><b class="num">' + yen(r.grossYen) + '</b></div>';
      return '<div class="ncol ' + key + '"><h3>' + t(key) + '</h3><div class="nsub">' + t(key === 'today' ? 'todaySub' : 'freshSub') + '</div>' + lines + '</div>';
    }
    var band = nstep >= 2 ? '<div class="resultband pop"><div class="rb-label">' + t(past ? 'wasted' : 'band') + '</div>' +
      '<div class="rb-big"><span class="bad num">' + t('packs', { n: n.today.wasted }) + '</span> → <span class="ok num flash">' + t('packs', { n: n.freshflow.wasted }) + '</span></div>' +
      '<div class="rb-sub">' + t('bandKg', { a: f1(n.today.wasteKg), b: f1(n.freshflow.wasteKg) }) + '</div>' +
      (past ? '<div class="rb-note">' + t('pastWork') + '</div>' : '<div class="rb-sub">' + t('bandWork', { a: mins(work.today), b: mins(work.freshflow) }) + '</div><div class="rb-note">' + t('workNote', { lim: P.newWorkLimitMinutes }) + '</div>') + '</div>' : '';
    var steps = ['step1', 'step2', 'stepClose'].map(function (k, i) { return '<button class="sbtn' + (i === nstep ? ' on' : '') + '" data-a="go" data-n="' + (6 + i) + '">' + t(k) + '</button>'; }).join('');
    return '<div class="nhead"><h2>' + t('nightTitle') + '</h2><span class="example">' + t('exampleTag') + '</span></div><div class="nlabel">' + label + '</div><div class="nsteps">' + steps +
      '<button class="sbtn alt" data-a="another">' + t('another') + '</button>' + (past ? '<button class="sbtn alt" data-a="scene">' + t('backScene') + '</button>' : '') + '</div>' +
      band + '<div class="ncols">' + col('today', n.today) + col('freshflow', n.freshflow) + '</div>';
  }
  var replayCache = null;
  function replay() {
    if (!replayCache) replayCache = FFR.mock.runReplay(FFR.mock.buildWorld(FFR.params.seed), FFR.params);
    var E2 = FFR.engine, r = replayCache, t2 = r.today, f2 = r.freshflow;
    function red(a, b) { return a ? Math.round((1 - b / a) * 100) : 0; }
    function kpi(label, a, b, n) { return '<div class="vcard"><div>' + label + '</div><b><span class="bad num">' + a + '</span> → <span class="ok num">' + b + '</span></b><div>' + t('reduceTag', { n: n }) + '</div></div>'; }
    function shortYen(v) { if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'; if (v >= 1e3) return Math.round(v / 1e3) + 'K'; return '' + Math.round(v); }
    var wks = r.weeks, max = 1; wks.forEach(function (w) { max = Math.max(max, w.todayWaste, w.ffWaste); });
    var W = 720, H = 230, L = 56, R = 10, T = 12, B = 28, pw = W - L - R, ph = H - T - B, gw = pw / wks.length, bw = Math.min(16, gw * 0.28), svg = '';
    for (var g = 0; g <= 4; g++) { var val = max * g / 4, y = T + ph - (val / max) * ph; svg += '<line x1="' + L + '" y1="' + y + '" x2="' + (W - R) + '" y2="' + y + '" stroke="#e4ebe6"/><text x="' + (L - 6) + '" y="' + (y + 3) + '" text-anchor="end" font-size="10" fill="#7b8a82">' + shortYen(val) + '</text>'; }
    wks.forEach(function (w, i) {
      var cx = L + gw * i + gw / 2, h1 = (w.todayWaste / max) * ph, h2 = (w.ffWaste / max) * ph;
      svg += '<rect x="' + (cx - bw - 1) + '" y="' + (T + ph - h1) + '" width="' + bw + '" height="' + h1 + '" rx="2" fill="#e2532d" opacity="0.8"/><rect x="' + (cx + 1) + '" y="' + (T + ph - h2) + '" width="' + bw + '" height="' + h2 + '" rx="2" fill="#17694f"/>';
      if (i % 2 === 0) svg += '<text x="' + cx + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10" fill="#7b8a82">W' + w.week + '</text>';
    });
    return '<h2>' + t('replayTitle') + '</h2><div class="vbig">' +
      '<div class="vcard"><div>' + t('replayFloor') + '</div><b>' + man(E2.deckValue(FFR.params)) + '</b><div class="vnote">' + t('replayFloorSub') + '</div></div>' +
      '<div class="vcard main"><div>' + t('replayCeil') + '</div><b>' + man(r.netYen) + '</b><div class="vnote">' + t('replayCeilSub', { p: oku(r.annual85) }) + '</div></div></div>' +
      '<div class="kpis">' + kpi(t('kpiWaste'), E2.pct(t2.wasteRate), E2.pct(f2.wasteRate), red(t2.wasteRate, f2.wasteRate)) +
      kpi(t('kpiMd'), E2.pct(t2.markdownRate), E2.pct(f2.markdownRate), red(t2.markdownRate, f2.markdownRate)) +
      kpi(t('kpiStaff'), mins(t2.staffMinutesPerDay), mins(f2.staffMinutesPerDay), red(t2.staffMinutesPerDay, f2.staffMinutesPerDay)) +
      kpi(t('kpiSell'), String(t2.soldOutBefore18Days), String(f2.soldOutBefore18Days), red(t2.soldOutBefore18Days, f2.soldOutBefore18Days)) + '</div>' +
      '<div class="rchart"><div class="chartT">' + t('chartT') + '</div><svg viewBox="0 0 ' + W + ' ' + H + '" role="img">' + svg + '</svg>' +
      '<div class="legend"><span><i style="background:#e2532d"></i>' + t('today') + '</span><span><i style="background:#17694f"></i>' + t('freshflow') + '</span></div></div><p class="vnote">' + t('replayNote') + '</p>';
  }
  function rules() {
    var L = FF.learn(), acc = L.accuracy;
    function pctS(x) { return (x >= 0 ? '+' : '−') + Math.abs(Math.round(x * 100)) + '%'; }
    function fac(e) { return '×' + (1 + e.pct).toFixed(2) + ' <small class="range">(' + (1 + e.lo).toFixed(2) + '–' + (1 + e.hi).toFixed(2) + ')</small>'; }
    var reg = '<table><tr><th>' + t('catCol') + '</th><th>' + t('effRain') + '</th><th>' + t('effEvent') + '</th></tr>' +
      FFModel.CAT_IDS.map(function (c) { return '<tr><td>' + t('cat_' + c) + '</td><td class="num">' + fac(L.byCat[c].rain) + '</td><td class="num">' + fac(L.byCat[c].event) + '</td></tr>'; }).join('') + '</table>';
    function bar(key, label) { var m = acc[key].miss; return '<div class="accrow"><span>' + t(label) + '</span><div class="accbar"><i class="' + key + '" style="width:' + Math.min(100, m / 0.35 * 100).toFixed(0) + '%"></i></div><b class="num">' + (m * 100).toFixed(1) + '%</b></div>'; }
    var sc = '<table><tr><th>' + t('reasonCol') + '</th><th>' + t('nCol') + '</th><th>' + t('closerCol') + '</th><th>' + t('liftCol') + '</th><th>' + t('nextCol') + '</th></tr>' +
      score.map(function (b) { var lift = pctS(b.avgLift); return '<tr><td>' + t('r_' + b.reason) + '</td><td class="num">' + b.n + '</td><td class="num">' + b.chiefCloser + ' / ' + b.n + '</td><td class="num">' + lift + '</td><td>' + (b.becomesRule ? '<b class="ok">' + t('becomes', { x: lift }) + '</b>' : t('watch')) + '</td></tr>'; }).join('') + '</table>';
    return '<h2>' + t('rulesTitle') + '</h2><h3>' + t('regTitle', { n: L.rows.toLocaleString('en-US') }) + q('q4') + '</h3><p class="vnote">' + t('regNote', { s: L.stores, i: L.items, d: L.days, ms: L.ms }) + '</p>' + reg +
      '<h3>' + t('accTitle') + q('q2') + '</h3>' + bar('today', 'accToday') + bar('last4', 'accLast4') + bar('model', 'accModel') +
      '<p class="vnote">' + t('accNote', { w: Math.round(acc.days / 7), e: (acc.today.eventMiss * 100).toFixed(1), m: (acc.model.eventMiss * 100).toFixed(1) }) + '</p>' +
      '<h3>' + t('scoreTitle') + q('q3') + q('q6') + '</h3>' + sc + '<p class="vnote">' + t('learnedNote') + '</p>';
  }
  // Value page numbers, computed from the sliders (also used while a slider is being dragged)
  function valueNumbers() {
    var v = state.value, r = E.valueCalc({ wasteCut: v.wasteCut / 100, markdownCut: v.markdownCut / 100, cannibalisation: v.cann / 100 });
    var perStore = r.chainYear / P.value.stores, fee = 50000 * 12;
    return { r: r, perStore: perStore, fee: fee, text: {
      'v-pilot': man(r.pilot), 'v-chain': oku(r.chainYear), 'v-share': t('opShare', { p: Math.round(r.shareOfOperatingProfit * 100) }),
      'v-break': t('breakdown', { w: man(r.waste), f: man(r.fees), m: man(r.markdown) }),
      'v-back': man(perStore), 'v-backs': t('bizBackS', { v: man(perStore), x: Math.round(perStore / fee) }),
      'v-gap': t('chiefGap', { a: 3.2, b: 6.3, c: v.wasteCut, d: f1(6.3 * (1 - v.wasteCut / 100)) }),
      'sl-wasteCut': v.wasteCut + '%', 'sl-markdownCut': v.markdownCut + '%', 'sl-cann': v.cann + '%' } };
  }
  function updateValueNumbers() {
    var n = valueNumbers();
    Object.keys(n.text).forEach(function (id) { var el = document.getElementById(id); if (el) el.textContent = n.text[id]; });
  }
  function value() {
    var v = state.value, n = valueNumbers(), x = n.text;
    function slider(key, label, min, max) { return '<label class="slider"><span>' + t(label) + t('colon') + '<b id="sl-' + key + '">' + x['sl-' + key] + '</b></span><input type="range" min="' + min + '" max="' + max + '" value="' + v[key] + '" data-a="slider" data-k="' + key + '"></label>'; }
    return '<h2>' + t('valueTitle') + '</h2><div class="vbig"><div class="vcard"><div>' + t('pilot') + '</div><b id="v-pilot">' + x['v-pilot'] + '</b></div>' +
      '<div class="vcard main"><div>' + t('chain') + '</div><b id="v-chain">' + x['v-chain'] + '</b><div id="v-share">' + x['v-share'] + '</div></div></div>' +
      '<div class="target">' + t('targetTag') + '</div><div class="vnote" id="v-break">' + x['v-break'] + '</div>' +
      slider('wasteCut', 'wasteCut', 5, 35) + slider('markdownCut', 'mdCut', 0, 30) + slider('cann', 'cann', 10, 30) +
      '<h3>' + t('bizTitle') + '</h3><div class="vbig"><div class="vcard"><div>' + t('bizFee') + '</div><b>' + yen(n.fee) + '</b><div class="vnote">' + t('bizFeeS') + '</div></div>' +
      '<div class="vcard"><div>' + t('bizBack') + '</div><b id="v-back">' + x['v-back'] + '</b><div class="vnote" id="v-backs">' + x['v-backs'] + '</div></div></div>' +
      '<p><b>' + t('bizWho') + '</b></p><p class="vnote">' + t('bizPilot') + '</p>' +
      '<p class="vnote" id="v-gap">' + x['v-gap'] + '</p>';
  }
  function sources() {
    var C = t('srcCase'), A = t('srcAssume');
    var rows = [
      ['sr_cost', '52%', C + ' Exh. 7'], ['sr_fee', '¥95/kg', C + ' Exh. 8'], ['sr_rain', t('sv_learned'), A],
      ['sr_event', '×' + P.eventFactor, A + t('paren', { x: t('sv_event') })], ['sr_share', pct(P.shareAfter['18:30']) + '%', A], ['sr_lift', '×' + P.lift[0.2], A],
      ['sr_lambda', String(P.lambda), A], ['sr_cann', pct(P.cannibalisation) + '%', t('srcDeck')], ['sr_today', mins(P.todayStickerMinutes), C + ' Exh. 5' + t('paren', { x: '50–70' })],
      ['sr_fixed', mins(P.freshflowFixedMinutes), A], ['sr_sticker', P.secondsPerSticker + 's', A], ['sr_limit', mins(P.newWorkLimitMinutes), C + ' Exh. 9'],
      ['sr_cut', '20%', t('srcDeck')], ['sr_mock', t('sv_mock'), A], ['sr_soldtime', '—', t('srcOurs')]
    ].map(function (x) { return '<tr><td>' + t(x[0]) + '</td><td class="num">' + x[1] + '</td><td>' + x[2] + '</td></tr>'; }).join('');
    return '<h2>' + t('srcTitle') + '</h2><p class="lead">' + t('srcIntro') + '</p><table><tr><th>' + t('srcCol1') + '</th><th>' + t('srcCol2') + '</th><th>' + t('srcCol3') + '</th></tr>' + rows + '</table>';
  }

  // ---------- render ----------
  function render(keepScroll) {
    document.documentElement.lang = FF.i18n.lang;
    var s = STEPS[state.step];
    var body = s.view === 'problem' ? problem() : s.view === 'flow' ? flow() : s.view === 'app' ? appFrame(s) : s.view === 'night' ? night(s.nstep)
      : s.view === 'replay' ? replay() : s.view === 'rules' ? rules() : s.view === 'value' ? value() : sources();
    var nav = NAV.map(function (x) { var on = s.view === x[0] && (x[0] !== 'app' || (x[1] === 2 ? state.step < 4 : state.step >= 4)); return '<button class="nav' + (on ? ' on' : '') + '" data-a="go" data-n="' + x[1] + '">' + t(x[2]) + '</button>'; }).join('');
    var dots = STEPS.map(function (_, i) { return '<span class="dot' + (i === state.step ? ' on' : '') + '"></span>'; }).join('');
    app.innerHTML = '<header><div class="logo">Fresh<span>Flow</span></div><div class="store">' + t('pTitle') + ' <span class="mock">' + t('mock') + '</span></div>' +
      '<div class="tools"><a class="toollink" href="../store/index.html' + (FF.i18n.lang === 'en' ? '?lang=en' : '') + '" target="_blank" rel="noopener">' + t('pOpenStore') + '</a>' +
      '<button data-a="autoplay">' + (autoTimer ? t('demoStop') : t('demoBtn')) + '</button><button data-a="q" class="' + (state.showQ ? 'on' : '') + '">' + t('qBtn') + '</button><button data-a="lang">' + t('langBtn') + '</button><button data-a="reset">' + t('reset') + '</button></div></header>' +
      '<nav>' + nav + '</nav><main>' + body + '</main>' +
      '<footer><span class="dots">' + dots + '</span><b>' + (state.step + 1) + '. ' + t('p' + state.step) + '</b><span class="hint">' + t('hint') + '</span></footer>';
    if (!keepScroll) window.scrollTo(0, 0);
  }
  function go(i) { state.step = Math.max(0, Math.min(STEPS.length - 1, i)); if (STEPS[state.step].view !== 'night') state.past = null; render(); }

  var autoTimer = null;
  function toggleAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; render(); return; }
    go(0);
    autoTimer = setInterval(function () { if (state.step >= STEPS.length - 1) { clearInterval(autoTimer); autoTimer = null; render(); } else go(state.step + 1); }, 6000);
    render();
  }

  app.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return;
    var a = b.dataset.a;
    if (a !== 'autoplay' && autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    if (a === 'autoplay') return toggleAuto();
    if (a === 'go') return go(+b.dataset.n);
    if (a === 'another') state.past = M.pastNight(Math.floor(Math.random() * 100000));
    else if (a === 'scene') state.past = null;
    else if (a === 'q') state.showQ = !state.showQ;
    else if (a === 'lang') FF.i18n.lang = FF.i18n.lang === 'ja' ? 'en' : 'ja';
    else if (a === 'reset') { state = { step: 0, showQ: false, past: null, value: { wasteCut: 20, markdownCut: 15, cann: 25 } }; }
    render();
  });
  app.addEventListener('input', function (ev) { if (ev.target.dataset.a === 'slider') { state.value[ev.target.dataset.k] = +ev.target.value; updateValueNumbers(); } });
  app.addEventListener('change', function (ev) { if (ev.target.dataset.a === 'slider') render(true); });
  // arrow keys pressed inside the embedded store app
  window.addEventListener('message', function (ev) {
    var k = ev.data && ev.data.freshflowKey; if (!k) return;
    if (k === 'ArrowRight') go(state.step + 1); else if (k === 'ArrowLeft') go(state.step - 1); else go(0);
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.target.tagName === 'INPUT') return;
    if (ev.key === 'ArrowRight') go(state.step + 1);
    else if (ev.key === 'ArrowLeft') go(state.step - 1);
    else if (ev.key === 'r' || ev.key === 'R') go(0);
  });
  if (/[?&]lang=en/.test(location.search)) FF.i18n.lang = 'en';
  render();
})(window.FF = window.FF || {});
