// The spec's known answers (docs/day2/data-and-calc.md §4) as runnable checks.
// Used by the in-app self-test and by test/run.cjs.
(function (global) {
  'use strict';

  var E = global.FF.engine;
  var P = global.FF.params;

  function near(a, b, tol) {
    return Math.abs(a - b) <= (tol === undefined ? 1 : tol);
  }

  function valueMap(options) {
    var m = {};
    options.forEach(function (o) { m[o.rate] = o.value; });
    return m;
  }

  function cookingCase(id, title, opts, check) {
    return {
      id: id,
      title: title,
      group: 'Cooking plan',
      run: function (p) {
        var c = E.cookingSuggestion({
          avg4: opts.avg4,
          forecast: opts.forecast,
          hasEvent: !!opts.hasEvent,
          preorders: opts.preorders,
          mode: opts.mode,
          p: p,
        });
        var checks = [];
        if (check.usual !== undefined) checks.push({ label: 'usual estimate', actual: c.usual, expected: check.usual, tol: 0.01 });
        if (check.suggested !== undefined) checks.push({ label: 'suggested packs', actual: c.suggested, expected: check.suggested, tol: 0 });
        return checks;
      },
    };
  }

  function markdownCase(id, title, opts, check) {
    return {
      id: id,
      title: title,
      group: 'Markdown',
      run: function (p) {
        var local = p;
        if (opts.override) local = Object.assign({}, p, opts.override);
        var D = opts.expectedFull;
        var r = E.suggestMarkdown({
          remaining: opts.remaining,
          expectedFull: D,
          price: opts.price,
          weightKg: opts.weightKg,
          forecast: opts.forecast,
          actual: opts.actual,
          minRate: opts.minRate,
          allowHalf: !!opts.allowHalf,
          p: local,
        });
        var checks = [];
        if (check.chosenRate !== undefined) checks.push({ label: 'chosen markdown', actual: r.chosenRate, expected: check.chosenRate, tol: 0, asPct: true });
        if (check.D !== undefined) checks.push({ label: 'D (full-price demand till close)', actual: r.expectedFull, expected: check.D, tol: 0.01 });
        var vm = valueMap(r.options);
        if (check.values) {
          Object.keys(check.values).forEach(function (k) {
            checks.push({ label: 'expected value @ ' + Math.round(Number(k) * 100) + '% off', actual: vm[k], expected: check.values[k], tol: 1, yen: true });
          });
        }
        return checks;
      },
    };
  }

  var cases = [
    cookingCase('C1', 'avg 50 · rain forecast · no event · 0 pre-orders', { avg4: 50, forecast: 'rain', preorders: 0 }, { usual: 42.5, suggested: 43 }),
    cookingCase('C2', 'C1 + 3 pre-orders (pool)', { avg4: 50, forecast: 'rain', preorders: 3, mode: 'pool' }, { suggested: 43 }),
    cookingCase('C3', 'C1 + 3 pre-orders (pickup)', { avg4: 50, forecast: 'rain', preorders: 3, mode: 'pickup' }, { suggested: 46 }),
    cookingCase('C4', 'avg 20 · sunny · 30 pre-orders (pool)', { avg4: 20, forecast: 'sunny', preorders: 30, mode: 'pool' }, { suggested: 30 }),

    markdownCase('M1', '18:30 · 8 left · F40 · cloudy → heavy rain (D6)', {
      remaining: 8, expectedFull: 6, price: 398, weightKg: 0.3, forecast: 'cloudy', actual: 'heavyRain',
    }, { chosenRate: 0.2, values: { 0: 2331, 0.2: 2428, 0.3: 2050 } }),

    markdownCase('M2', '18:30 · 3 left · F20 · sunny (D5)', {
      remaining: 3, expectedFull: 5, price: 398, weightKg: 0.3, forecast: 'sunny', actual: 'sunny',
    }, { chosenRate: 0, values: { 0: 1194 } }),

    markdownCase('M3', '20:00 · 5 left · F40 · cloudy → heavy rain (D2.4, round 1 was 20%)', {
      remaining: 5, expectedFull: 2.4, price: 398, weightKg: 0.3, forecast: 'cloudy', actual: 'heavyRain',
      minRate: 0.2, allowHalf: true,
    }, { chosenRate: 0.3, values: { 0.2: 975, 0.3: 1039, 0.5: 876 } }),

    markdownCase('M4', '18:30 · 10 left · D4.5 · λ0 · waste weight ¥200 (no 50%)', {
      remaining: 10, expectedFull: 4.5, price: 398, weightKg: 0.3, forecast: 'sunny', actual: 'sunny',
      override: { lambda: 0, wastePenaltyPerUnit: 200 },
    }, { chosenRate: 0.3, values: { 0.3: 1594, 0.5: 1990 } }),

    markdownCase('S1', 'Demo: avg 50 · rain forecast · 18:30 · 10 left · actual heavy rain', {
      remaining: 10, expectedFull: 42.5 * 0.25 * (0.6 / 0.85), price: 398, weightKg: 0.3,
      forecast: 'rain', actual: 'heavyRain',
    }, { chosenRate: 0.2, D: 7.5, values: { 0: 2914, 0.2: 3035, 0.3: 2562 } }),

    markdownCase('S2', 'Demo: same as S1 but actual = forecast (rain)', {
      remaining: 10, expectedFull: 42.5 * 0.25, price: 398, weightKg: 0.3,
      forecast: 'rain', actual: 'rain',
    }, { chosenRate: 0, D: 10.625, values: { 0: 3980, 0.2: 2985 } }),
  ];

  function runAll(p) {
    p = p || P;
    return cases.map(function (c) {
      var checks;
      try {
        checks = c.run(p);
      } catch (err) {
        return { id: c.id, title: c.title, group: c.group, pass: false, checks: [{ label: 'error', actual: String(err), expected: '—', pass: false }] };
      }
      var allPass = true;
      checks.forEach(function (ch) {
        ch.pass = near(ch.actual, ch.expected, ch.tol);
        if (!ch.pass) allPass = false;
      });
      return { id: c.id, title: c.title, group: c.group, pass: allPass, checks: checks };
    });
  }

  // R1: the calibrated today's-way replay must land in the spec's ranges.
  function checkR1(replay) {
    var t = replay.today;
    var checks = [
      { label: "today's waste rate (share of sales)", actual: t.wasteRate, expected: 0.046, tol: 0.005, asPct: true },
      { label: "today's markdown rate (share of sales)", actual: t.markdownRate, expected: 0.079, tol: 0.008, asPct: true },
    ];
    var pass = checks.every(function (c) { return near(c.actual, c.expected, c.tol); });
    checks.forEach(function (c) { c.pass = near(c.actual, c.expected, c.tol); });
    return { id: 'R1', title: "12-week replay (today's way) matches the case levels", group: 'Replay', pass: pass, checks: checks };
  }

  global.FF.knownAnswers = { runAll: runAll, checkR1: checkR1 };
})(globalThis);
