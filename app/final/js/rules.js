/* Learned rules from the regression (data.js + model.js, from the jasonpats entry).
   The store runs plain formulas; this shows where their factors come from and how
   well the model forecasts weeks it never saw. Computed once, on first use. */
(function (FF) {
  var cache = null;
  function learn() {
    if (cache) return cache;
    var t0 = performance.now();
    var D = FFData.build(1, { scene: 'S1' });
    var M = FFModel.fit(D);
    var eff = FFModel.effects(M, D);
    var byCat = {};
    FFModel.CAT_IDS.forEach(function (c) {
      var rain = eff.filter(function (e) { return e.key === 'rain' && e.cat === c; })[0];
      var ev = eff.filter(function (e) { return e.key === 'event' && e.cat === c; })[0];
      byCat[c] = { rain: rain, event: ev };
    });
    var rainDays = 0;
    for (var d = 0; d < D.DAYS; d++) for (var s = 0; s < D.S; s++) rainDays += D.rain[D.sd(s, d)];
    var acc = FFModel.evaluate(D, M);
    var curve = FFModel.learningCurve(D, [1, 4, 16, 44]);
    cache = { rows: D.N, days: D.DAYS, stores: D.S, items: D.I, byCat: byCat, rainDays: rainDays,
      accuracy: acc, curve: curve, ms: Math.round(performance.now() - t0) };
    return cache;
  }
  FF.learn = learn;
})(window.FF = window.FF || {});
