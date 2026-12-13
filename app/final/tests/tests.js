/* Known-answer tests (docs/day2/data-and-calc.md §4). Open tests/index.html. */
(function () {
  var E = FF.engine, results = [];
  function near(a, b, tol) { return Math.abs(a - b) <= (tol == null ? 1 : tol); }
  function test(name, fn) {
    try { var msg = fn(); results.push({ name: name, ok: msg === true, msg: msg === true ? '' : msg }); }
    catch (e) { results.push({ name: name, ok: false, msg: String(e) }); }
  }
  function vals(m) { var o = {}; m.options.forEach(function (x) { o[x.rate] = Math.round(x.value); }); return o; }
  var karaage = { price: 398, weightKg: 0.3 };

  test('C1 average 50, rain forecast → usual 42.5, suggest 43', function () {
    var u = E.usualEstimate({ fullSales: [50, 50, 50, 50], forecast: 'rain' });
    return near(u.usual, 42.5, 1e-9) && E.suggestCooking(u.usual, 0, 'pool') === 43 || 'got ' + u.usual;
  });
  test('C2 C1 + 3 pre-orders (pool) → 43', function () { return E.suggestCooking(42.5, 3, 'pool') === 43 || 'fail'; });
  test('C3 C1 + 3 pre-orders (pickup) → 46', function () { return E.suggestCooking(42.5, 3, 'pickup') === 46 || 'fail'; });
  test('C4 average 20, sunny, 30 pre-orders (pool) → 30', function () { return E.suggestCooking(20, 30, 'pool') === 30 || 'fail'; });
  test('Half-price sales are not counted as demand', function () {
    var u = E.usualEstimate({ fullSales: [48, 52, 49, 51], markdownSales: [6, 4, 5, 7], forecast: 'rain' });
    return near(u.avg, 50, 1e-9) && u.excludedMarkdownUnits === 22 || 'avg ' + u.avg;
  });
  test('M1 18:30, 8 left, F40, forecast cloudy, heavy rain → 20% (2331/2428/2050)', function () {
    var m = E.markdown({ R: 8, F: 40, slot: '18:30', forecast: 'cloudy', actual: 'heavyRain', price: 398, weightKg: 0.3 });
    var v = vals(m);
    return m.chosen === 0.2 && near(v[0], 2331) && near(v[0.2], 2428) && near(v[0.3], 2050) || JSON.stringify(v);
  });
  test('M2 18:30, 3 left, F20, sunny → 0% (1194)', function () {
    var m = E.markdown({ R: 3, F: 20, slot: '18:30', forecast: 'sunny', actual: 'sunny', price: 398, weightKg: 0.3 });
    return m.chosen === 0 && near(vals(m)[0], 1194) || JSON.stringify(vals(m));
  });
  test('M3 20:00, 5 left, F40, heavy rain, first round 20% → 30% (975/1039/876)', function () {
    var m = E.markdown({ R: 5, F: 40, slot: '20:00', forecast: 'cloudy', actual: 'heavyRain', price: 398, weightKg: 0.3, prevRate: 0.2 });
    var v = vals(m);
    return m.chosen === 0.3 && near(v[0.2], 975) && near(v[0.3], 1039) && near(v[0.5], 876) || JSON.stringify(v);
  });
  test('M4 18:30, 10 left, D 4.5, λ 0, penalty 200 → 50% best (1990) but 30% chosen (1594)', function () {
    var p = FF.params, l = p.lambda, w = p.wastePenaltyPerUnit;
    p.lambda = 0; p.wastePenaltyPerUnit = 200;
    try {
      var m = E.markdown({ R: 10, D: 4.5, slot: '18:30', forecast: 'sunny', actual: 'sunny', price: 398, weightKg: 0.3 });
      var v = vals(m);
      return m.bestAny.rate === 0.5 && near(v[0.5], 1990) && m.chosen === 0.3 && near(v[0.3], 1594) || JSON.stringify(v);
    } finally { p.lambda = l; p.wastePenaltyPerUnit = w; }
  });
  test('S1 demo: rain forecast, 10 left, heavier rain → 20% (2914/3035/2562)', function () {
    var m = E.markdown({ R: 10, F: 42.5, slot: '18:30', forecast: 'rain', actual: 'heavyRain', price: 398, weightKg: 0.3 });
    var v = vals(m);
    return m.chosen === 0.2 && near(m.D, 7.5, 0.01) && near(v[0], 2914) && near(v[0.2], 3035) && near(v[0.3], 2562) || JSON.stringify(v);
  });
  test('S2 demo: rain as forecast → no discount (3980/2985)', function () {
    var m = E.markdown({ R: 10, F: 42.5, slot: '18:30', forecast: 'rain', actual: 'rain', price: 398, weightKg: 0.3 });
    var v = vals(m);
    return m.chosen === 0 && near(v[0], 3980) && near(v[0.2], 2985) || JSON.stringify(v);
  });
  test('Reason chips show on any change; required at 15%+', function () {
    var a = E.reasonRule(43, 48), b = E.reasonRule(43, 50), c = E.reasonRule(43, 43);
    return a.show && !a.required && b.required && !c.show || JSON.stringify([a, b, c]);
  });
  test('Scene: karaage suggestion is 43, 10 left at 18:30 with 48 cooked', function () {
    var s = FF.mock.scene, u = E.usualEstimate({ fullSales: s.karaage.fullSales, markdownSales: s.karaage.markdownSales, forecast: 'rain' });
    var n = E.simulateNight({ item: karaage, dayDemand: s.karaage.dayDemand, F: u.usual, forecast: 'rain', actual: 'heavyRain', cookedToday: 59, cookedFresh: 48 });
    return E.suggestCooking(u.usual, 0, 'pool') === 43 && n.freshflow.steps[0].left === 10 && n.freshflow.steps[0].rate === 0.2 || JSON.stringify(n.freshflow.steps[0]);
  });
  test('Scene night: FreshFlow bins less than today, shelf still stocked at 18:00', function () {
    var n = E.simulateNight({ item: karaage, dayDemand: 50.7, F: 42.5, forecast: 'rain', actual: 'heavyRain', cookedToday: 59, cookedFresh: 48 });
    return n.freshflow.wasted < n.today.wasted && n.freshflow.stockedAt18 && n.today.stockedAt18 || JSON.stringify([n.today.wasted, n.freshflow.wasted]);
  });
  test('Value calculator: 5 stores × 12 weeks ≈ ¥2.7m, 85 stores a year ≈ ¥200m (≈23%)', function () {
    var v = E.valueCalc();
    return near(v.pilot, 2.74e6, 0.05e6) && near(v.chainYear, 2.02e8, 0.05e8) && near(v.shareOfOperatingProfit, 0.232, 0.01) || JSON.stringify(v);
  });
  test('Learned rules from mock history land near the rule values', function () {
    var L = FF.mock.learnRules();
    return L.every(function (x) { return Math.abs(x.factor - x.rule) < 0.08 && x.days > 5; }) || JSON.stringify(L);
  });
  test('Never above normal price; 50% only from 20:00', function () {
    var m = E.markdown({ R: 30, F: 10, slot: '18:30', forecast: 'sunny', actual: 'heavyRain', price: 398, weightKg: 0.3 });
    var half = m.options.filter(function (o) { return o.rate === 0.5; })[0];
    return !half.allowed && m.options.every(function (o) { return o.rate >= 0; }) || 'fail';
  });

  test('±N buttons add up: +5 twice = +10, never below 0', function () {
    var x = E.stepAdd(E.stepAdd(43, 5), 5), y = E.stepAdd(3, -5);
    return x === 53 && y === 0 || [x, y].join(',');
  });
  test('One tap of +5 gives scene S1: 43 → 48, chips shown, reason optional', function () {
    var c = E.stepAdd(43, 5), r = E.reasonRule(43, c);
    return c === 48 && r.show && !r.required || JSON.stringify(r);
  });
  test('Regression learns bento rain ≈ ×0.85 (scene S1) from the mock year', function () {
    var L = FF.learn(), f = 1 + L.byCat.bento.rain.pct;
    return Math.abs(f - 0.85) < 0.03 && L.rainDays > 100 || 'factor ' + f.toFixed(3);
  });
  test('Regression misses less than today\'s way and the spreadsheet on unseen weeks', function () {
    var a = FF.learn().accuracy;
    return a.model.miss < a.last4.miss && a.last4.miss < a.today.miss || JSON.stringify([a.today.miss, a.last4.miss, a.model.miss]);
  });
  test('Past nights start from demand at the forecast weather (no double weather)', function () {
    var p = FF.mock.pastNight(7), row = FF.mock.data.history.toyonaka[p.item.id][p.day], wf = FF.params.weatherFactor;
    return Math.abs(p.dayDemand - row.trueDemand / wf[row.actual] * wf[row.forecast]) < 1e-9 || 'fail';
  });

  var ok = results.filter(function (r) { return r.ok; }).length;
  document.getElementById('summary').textContent = ok + ' / ' + results.length + ' passed';
  document.getElementById('summary').className = ok === results.length ? 'pass' : 'fail';
  document.getElementById('list').innerHTML = results.map(function (r) {
    return '<li class="' + (r.ok ? 'pass' : 'fail') + '">' + (r.ok ? '✓ ' : '✗ ') + r.name + (r.msg ? ' — ' + r.msg : '') + '</li>';
  }).join('');
})();
