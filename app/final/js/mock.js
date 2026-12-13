/* FreshFlow demo (tetroid) — seeded mock data. Everything here is an
   assumption except the case numbers cited in params.js. The demo scene
   (known answers S1/S2) is fixed so the script's numbers never move. */
(function (FF) {
  var E = FF.engine, P = FF.params;

  var items = [
    { id: 'karaage', ja: '唐揚げ', en: 'Karaage', price: 398, weightKg: 0.3, base: 50 },
    { id: 'sushi', ja: '寿司盛り合わせ', en: 'Sushi platter', price: 598, weightKg: 0.35, base: 20 },
    { id: 'makunouchi', ja: '幕の内弁当', en: 'Makunouchi bento', price: 498, weightKg: 0.45, base: 30 },
    { id: 'noriben', ja: 'のり弁', en: 'Nori bento', price: 398, weightKg: 0.4, base: 28 },
    { id: 'croquette', ja: 'コロッケ', en: 'Croquettes', price: 298, weightKg: 0.25, base: 26 },
    { id: 'potato', ja: 'ポテトサラダ', en: 'Potato salad', price: 298, weightKg: 0.25, base: 18 },
    { id: 'yakitori', ja: '焼き鳥', en: 'Yakitori', price: 398, weightKg: 0.25, base: 24 },
    { id: 'tempura', ja: '天ぷら盛り合わせ', en: 'Tempura', price: 498, weightKg: 0.3, base: 16 },
    { id: 'kaisendon', ja: '海鮮丼', en: 'Seafood bowl', price: 598, weightKg: 0.4, base: 14 },
    { id: 'onigiri', ja: 'おにぎりセット', en: 'Onigiri set', price: 398, weightKg: 0.3, base: 22 }
  ];
  var stores = [
    { id: 'toyonaka', ja: '豊中店', en: 'Toyonaka', area: 'A', scale: 1.0 },
    { id: 'storeB', ja: 'B店', en: 'Store B', area: 'A', scale: 0.9 },
    { id: 'storeC', ja: 'C店', en: 'Store C', area: 'A', scale: 1.1 },
    { id: 'storeD', ja: 'D店', en: 'Store D', area: 'A', scale: 0.8 },
    { id: 'storeE', ja: 'E店', en: 'Store E', area: 'B', scale: 1.0 }
  ];
  var weekday = [1.0, 0.95, 0.95, 0.97, 1.0, 1.08, 1.12]; // index = day % 7 (assumption)
  var DAYS = 364, TODAY = 364; // history is days 0..363; the demo night is day 364

  function weatherDay(r) {
    var x = r(), forecast = x < 0.45 ? 'sunny' : x < 0.70 ? 'cloudy' : 'rain';
    var actual = forecast;
    if (r() < 0.10) { // forecast misses on 10% of days, half of them worse
      if (r() < 0.5) actual = forecast === 'rain' ? 'heavyRain' : 'rain';
      else actual = forecast === 'rain' ? 'cloudy' : forecast;
    }
    return { forecast: forecast, actual: actual };
  }

  function build() {
    var r = E.rng(P.seed);
    var wf = P.weatherFactor;
    var weather = [], areaEvent = { A: [], B: [] }, sale = {};
    for (var d = 0; d <= TODAY; d++) weather.push(weatherDay(r));
    for (d = 0; d <= TODAY; d++) { areaEvent.A.push(r() < 2 / 30); areaEvent.B.push(r() < 2 / 30); }
    stores.forEach(function (s) { sale[s.id] = []; for (var d2 = 0; d2 <= TODAY; d2++) sale[s.id].push(r() < 1 / 30); });

    var history = {}; // history[store][item] = [{day, trueDemand, cooked, full, md, waste, ...}]
    stores.forEach(function (s) {
      history[s.id] = {};
      items.forEach(function (it) {
        var rows = [];
        for (var d = 0; d < DAYS; d++) {
          var w = weather[d], ev = areaEvent[s.area][d], ns = sale[s.id][d];
          var mu = it.base * s.scale * weekday[d % 7] * wf[w.actual] * (ev ? P.eventFactor : 1) * (ns ? 0.85 : 1);
          var trueDemand = Math.max(0, mu * (1 + 0.15 * r.normal()));
          // Today's way: last year's level for the weekday plus gut feel; ignores weather and events
          var habit = it.base * s.scale * weekday[d % 7];
          var cooked = Math.max(1, Math.round(habit * P.todayOverCook * (1 + 0.12 * r.normal())));
          var full = Math.min(cooked, Math.round(trueDemand * (1 - P.shareAfter['20:30'])));
          var left = cooked - full;
          var md = Math.min(left, Math.round(trueDemand * P.shareAfter['20:30'] * P.lift[0.5]));
          rows.push({ day: d, trueDemand: trueDemand, cooked: cooked, full: full, md: md, waste: left - md,
            forecast: w.forecast, actual: w.actual, event: ev, nearbySale: ns, weekday: d % 7 });
        }
        history[s.id][it.id] = rows;
      });
    });
    return { weather: weather, areaEvent: areaEvent, sale: sale, history: history };
  }

  var data = build();

  // ---- Learned rules: factors estimated from the mock history (12 months) ----
  // Uses days that did not sell out before 20:30, so full-price sales show demand.
  function learnRules() {
    var acc = {}; function add(k, v) { (acc[k] = acc[k] || []).push(v); }
    stores.forEach(function (s) {
      items.forEach(function (it) {
        data.history[s.id][it.id].forEach(function (row) {
          if (row.md + row.waste === 0) return; // sold out: demand hidden
          var demand = row.full / (1 - P.shareAfter['20:30']);
          var norm = demand / (it.base * s.scale * weekday[row.weekday]);
          if (!row.event && !row.nearbySale) add('w_' + row.actual, norm);
          if (!row.nearbySale && (row.actual === 'sunny' || row.actual === 'cloudy')) add(row.event ? 'ev1' : 'ev0', norm);
        });
      });
    });
    var clear = E.mean((acc.w_sunny || []).concat(acc.w_cloudy || []));
    function days(k) { return Math.round((acc[k] || []).length / items.length); }
    return [
      { key: 'rain', factor: E.mean(acc.w_rain) / clear, days: days('w_rain'), rule: P.weatherFactor.rain },
      { key: 'heavyRain', factor: E.mean(acc.w_heavyRain) / clear, days: days('w_heavyRain'), rule: P.weatherFactor.heavyRain },
      { key: 'event', factor: E.mean(acc.ev1) / E.mean(acc.ev0), days: days('ev1'), rule: P.eventFactor }
    ];
  }

  // ---- Chiefs' past overrides (last 12 weeks, 5 stores, all items) ----
  // Reasons and how the chief changed the number are mock; the score is computed.
  function overrideLog() {
    var r = E.rng(P.seed + 7), log = [];
    stores.forEach(function (s) {
      items.forEach(function (it) {
        var rows = data.history[s.id][it.id];
        for (var d = DAYS - 84; d < DAYS; d++) {
          var row = rows[d], reason = null, adj = 0;
          if (row.event) { reason = 'localEvent'; adj = 0.10 + 0.05 * r.normal(); }
          else if (row.nearbySale) { reason = 'nearbySale'; adj = -0.10 + 0.05 * r.normal(); }
          else if (r() < 0.02) { reason = 'shortStaffed'; adj = -0.12; }
          if (!reason) continue;
          var prev = [7, 14, 21, 28].map(function (k) { return rows[d - k]; });
          var ai = E.mean(prev.map(function (x) { return x.full; })) / (1 - P.shareAfter['20:30']) * P.weatherFactor[row.forecast]; // full-price sales stop at 20:30
          var chief = ai * (1 + adj);
          log.push({ store: s.id, item: it.id, day: d, reason: reason, ai: ai, chief: chief, actual: row.trueDemand });
        }
      });
    });
    return log;
  }

  function scorecard() {
    var by = {};
    overrideLog().forEach(function (o) {
      var b = by[o.reason] = by[o.reason] || { reason: o.reason, n: 0, chiefCloser: 0, lift: [] };
      b.n++; if (Math.abs(o.chief - o.actual) < Math.abs(o.ai - o.actual)) b.chiefCloser++;
      b.lift.push(o.actual / o.ai - 1);
    });
    return ['localEvent', 'nearbySale', 'shortStaffed'].filter(function (k) { return by[k]; }).map(function (k) {
      var b = by[k]; b.avgLift = E.mean(b.lift); b.rate = b.chiefCloser / b.n;
      b.becomesRule = b.n >= 8 && b.rate >= 0.6; return b;
    });
  }

  // ---- The demo scene (S1/S2): Toyonaka, karaage, fixed numbers ----
  var scene = {
    store: 'toyonaka', forecast: 'rain', localEventTomorrow: true,
    karaage: { fullSales: [48, 52, 49, 51], markdownSales: [6, 4, 5, 7], dayDemand: 50.7, preorders: 0 },
    chiefKaraage: 48
  };

  // Last 4 same weekdays for an item at Toyonaka before the demo night
  function lastFour(itemId) {
    if (itemId === 'karaage') return scene.karaage;
    var rows = data.history[scene.store][itemId];
    var prev = [7, 14, 21, 28].map(function (k) { return rows[TODAY - k]; });
    return { fullSales: prev.map(function (x) { return x.full; }), markdownSales: prev.map(function (x) { return x.md; }) };
  }

  // True demand of the demo night for the non-scene items (seeded)
  function sceneDayDemand(itemId) {
    if (itemId === 'karaage') return scene.karaage.dayDemand;
    var it = items.filter(function (x) { return x.id === itemId; })[0];
    var r = E.rng(P.seed + it.base * 31);
    return Math.max(0, it.base * weekday[TODAY % 7] * P.weatherFactor.rain * (1 + 0.12 * r.normal()));
  }

  // Yesterday's sales for an item at Toyonaka (shown struck through: the plan does not use them)
  function yesterdaySales(itemId) {
    var row = data.history[scene.store][itemId][TODAY - 1];
    return row.full + row.md;
  }

  // Yesterday's score for karaage at Toyonaka (suggestion, chief's number, actual)
  function yesterday() {
    var rows = data.history[scene.store].karaage, d = TODAY - 1, row = rows[d];
    var prev = [7, 14, 21, 28].map(function (k) { return rows[d - k]; });
    var est = E.usualEstimate({ fullSales: prev.map(function (x) { return x.full; }), markdownSales: prev.map(function (x) { return x.md; }), forecast: row.forecast, event: false });
    return { suggested: E.suggestCooking(est.usual, 0, 'pool'), chief: row.cooked, actual: Math.round(row.trueDemand) };
  }

  // A random past night for "another night" (same engine, different demand)
  function pastNight(seedOffset) {
    var r = E.rng(P.seed + 1000 + seedOffset);
    var d = 60 + Math.floor(r() * (DAYS - 60));
    var it = items[Math.floor(r() * 3)]; // karaage, sushi or makunouchi
    var rows = data.history[scene.store][it.id], row = rows[d];
    var prev = [7, 14, 21, 28].map(function (k) { return rows[d - k]; });
    var est = E.usualEstimate({ fullSales: prev.map(function (x) { return x.full; }), markdownSales: prev.map(function (x) { return x.md; }), forecast: row.forecast, event: row.event });
    return { day: d, item: it, forecast: row.forecast, actual: row.actual, event: row.event,
      // the night applies actual ÷ forecast to the evening, so start from demand at the forecast weather
      dayDemand: row.trueDemand / P.weatherFactor[row.actual] * P.weatherFactor[row.forecast], F: est.usual, cookedFresh: E.suggestCooking(est.usual, 0, 'pool'),
      cookedToday: Math.round(E.mean(prev.map(function (x) { return x.full + x.md; })) * P.todayOverCook) };
  }

  // Stores in the same area as the demo store (who receives a shared reason)
  function nearbyStores() {
    var home = stores.filter(function (x) { return x.id === scene.store; })[0];
    return stores.filter(function (x) { return x.area === home.area && x.id !== home.id; });
  }

  FF.mock = { items: items, stores: stores, data: data, scene: scene, TODAY: TODAY,
    learnRules: learnRules, scorecard: scorecard, overrideLog: overrideLog,
    lastFour: lastFour, nearbyStores: nearbyStores, sceneDayDemand: sceneDayDemand, yesterday: yesterday, yesterdaySales: yesterdaySales, pastNight: pastNight,
    item: function (id) { return items.filter(function (x) { return x.id === id; })[0]; } };
})(window.FF = window.FF || {});
