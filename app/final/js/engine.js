/* FreshFlow demo (tetroid) — calculations. Pure functions, no DOM.
   Spec: docs/day2/data-and-calc.md §3 */
(function (FF) {
  var P = function () { return FF.params; };

  // Half-up rounding (42.5 → 43). One function for the whole app.
  function roundHalfUp(x) { return Math.floor(x + 0.5 + 1e-9); }

  function mean(a) { return a.length ? a.reduce(function (s, v) { return s + v; }, 0) / a.length : 0; }

  // Seeded random numbers (mulberry32) and a normal draw
  function rng(seed) {
    var t = seed >>> 0;
    var next = function () {
      t += 0x6D2B79F5; var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
    next.normal = function () {
      var u = 1 - next(), v = next();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
    return next;
  }

  // 3.1 usual estimate with a receipt of every step
  // input: { fullSales:[4 same weekdays], markdownSales:[4], forecast, event }
  function usualEstimate(input) {
    var p = P();
    var observed = input.fullSales.map(function (f, i) {
      return f + p.markdownDemandWeight * (input.markdownSales ? input.markdownSales[i] : 0);
    });
    var avg = mean(observed);
    var wf = p.weatherFactor[input.forecast] || 1;
    var ef = input.event ? p.eventFactor : 1;
    var usual = avg * wf * ef;
    var excluded = (input.markdownSales || []).reduce(function (s, v) { return s + v; }, 0);
    return {
      avg: avg, weatherFactor: wf, eventFactor: ef, usual: usual,
      excludedMarkdownUnits: excluded,
      steps: [
        { key: 'avg4', value: avg },
        { key: 'weather', factor: wf, weather: input.forecast, value: avg * wf },
        { key: 'event', factor: ef, value: usual }
      ]
    };
  }

  // 3.1 suggestion. mode 'pool' (pre-orders are normal shelf stock) or 'pickup'
  function suggestCooking(usual, preorders, mode) {
    var p = P(); preorders = preorders || 0;
    if (mode === 'pickup') return roundHalfUp(usual + preorders);
    return roundHalfUp(Math.max(preorders, usual + preorders * p.newShopperShare));
  }

  // Reason chips: always shown on a change, required at the threshold
  function reasonRule(suggested, chosen) {
    var change = suggested ? Math.abs(chosen - suggested) / suggested : 0;
    return { show: chosen !== suggested, required: change >= P().overrideThreshold - 1e-9, change: change };
  }

  // 3.2 markdown. input: { R, F, slot, forecast, actual, price, weightKg, prevRate, D (optional override) }
  function markdown(input) {
    var p = P();
    var w = (p.weatherFactor[input.actual] || 1) / (p.weatherFactor[input.forecast] || 1);
    var s = p.shareAfter[input.slot];
    var D = input.D != null ? input.D : input.F * s * w;
    var prev = input.prevRate || 0;
    var options = p.markdownRates.map(function (d) {
      var allowed = !(d === 0.5 && input.slot !== p.lastHourSlot) && d >= prev - 1e-9;
      var sold = Math.min(input.R, D * p.lift[d]);
      var unsold = input.R - sold;
      var V = sold * input.price * (1 - d)
        - unsold * (input.weightKg * p.disposalFeePerKg + p.wastePenaltyPerUnit)
        - p.lambda * d * input.price * Math.min(input.R, D);
      return { rate: d, allowed: allowed, sold: sold, unsold: unsold, value: V };
    });
    var best = null;
    options.forEach(function (o) { if (o.allowed && (!best || o.value > best.value + 1e-9)) best = o; });
    var bestAny = options.reduce(function (a, o) { return o.value > a.value ? o : a; });
    return { D: D, w: w, s: s, options: options, chosen: best.rate, best: best, bestAny: bestAny };
  }

  // ±N buttons ADD to the current number (+5 twice = +10); never below 0
  function stepAdd(current, delta) { return Math.max(0, current + delta); }

  // Price after a markdown, rounded down to whole yen
  function priceAfter(price, rate) { return Math.floor(price * (1 - rate)); }

  // One night, today's way vs FreshFlow, on the same true demand.
  // input: { item, dayDemand, F, forecast, actual, cookedToday, cookedFresh }
  function simulateNight(input) {
    var p = P(), it = input.item;
    var w = (p.weatherFactor[input.actual] || 1) / (p.weatherFactor[input.forecast] || 1);
    var Dd = input.dayDemand, sa = p.shareAfter;
    var pre1830 = Math.round(Dd * (1 - sa['18:30']));
    var pre1800 = Dd * (1 - sa['18:00']);

    function result(name, cooked) {
      return { name: name, cooked: cooked, stockedAt18: cooked > pre1800, steps: [], stickers: 0,
        fullSold: 0, mdSold: 0, mdLossYen: 0, wasted: 0 };
    }
    // Today's way: nothing at 18:30, half price on everything left at 20:30
    var t = result('today', input.cookedToday);
    t.fullSold = Math.min(t.cooked, pre1830);
    var left = t.cooked - t.fullSold;
    t.steps.push({ at: '18:30', left: left, rate: 0 });
    var sold = Math.min(left, Math.round(Dd * (sa['18:30'] - sa['20:30']) * w));
    t.fullSold += sold; left -= sold;
    t.steps.push({ at: '20:30', left: left, rate: left > 0 ? 0.5 : 0 });
    if (left > 0) {
      t.stickers += left;
      var md = Math.min(left, Math.round(Dd * sa['20:30'] * w * p.lift[0.5]));
      t.mdSold = md; t.mdLossYen = md * (it.price - priceAfter(it.price, 0.5)); left -= md;
    }
    t.wasted = left; t.steps.push({ at: 'close', left: left });

    // FreshFlow: suggestion at 18:30, second check at 20:00
    var f = result('freshflow', input.cookedFresh);
    f.fullSold = Math.min(f.cooked, pre1830);
    var R = f.cooked - f.fullSold;
    var m1 = markdown({ R: R, F: input.F, slot: '18:30', forecast: input.forecast, actual: input.actual, price: it.price, weightKg: it.weightKg });
    f.steps.push({ at: '18:30', left: R, rate: m1.chosen, md: m1 });
    if (m1.chosen > 0) f.stickers += R;
    var d1 = Math.min(R, Math.round(Dd * (sa['18:30'] - sa['20:00']) * w * p.lift[m1.chosen]));
    if (m1.chosen > 0) { f.mdSold += d1; f.mdLossYen += d1 * (it.price - priceAfter(it.price, m1.chosen)); } else f.fullSold += d1;
    var R2 = R - d1;
    var m2 = R2 > 0 ? markdown({ R: R2, F: input.F, slot: '20:00', forecast: input.forecast, actual: input.actual, price: it.price, weightKg: it.weightKg, prevRate: m1.chosen }) : null;
    var rate2 = m2 ? m2.chosen : m1.chosen;
    f.steps.push({ at: '20:00', left: R2, rate: rate2, md: m2 });
    if (m2 && rate2 > m1.chosen) f.stickers += R2;
    var d2 = R2 > 0 ? Math.min(R2, Math.round(Dd * sa['20:00'] * w * p.lift[rate2])) : 0;
    if (rate2 > 0) { f.mdSold += d2; f.mdLossYen += d2 * (it.price - priceAfter(it.price, rate2)); } else f.fullSold += d2;
    f.wasted = R2 - d2; f.steps.push({ at: 'close', left: f.wasted });

    [t, f].forEach(function (r) {
      r.wasteKg = r.wasted * it.weightKg;
      r.wasteCostYen = r.wasted * it.price * p.costRate;
      r.disposalYen = r.wasteKg * p.disposalFeePerKg;
      r.grossYen = r.fullSold * it.price + r.mdSold * it.price - r.mdLossYen - r.cooked * it.price * p.costRate - r.disposalYen;
    });
    return { today: t, freshflow: f, w: w };
  }

  // Staff minutes for a store-night from sticker counts
  function staffMinutes(stickersFreshflow) {
    var p = P();
    return { today: p.todayStickerMinutes, freshflow: p.freshflowFixedMinutes + stickersFreshflow * p.secondsPerSticker / 60 };
  }

  // Minutes for the 18:30 task on screen B: counting items plus stickers
  function countTaskMinutes(itemsCounted, stickers) {
    var p = P();
    return (itemsCounted * p.countSecondsPerItem + stickers * p.secondsPerSticker) / 60;
  }

  // Deck-formula value calculator (deck slide 5)
  function valueCalc(opts) {
    var v = P().value; opts = opts || {};
    var wasteCut = opts.wasteCut != null ? opts.wasteCut : v.wasteCut;
    var mdCut = opts.markdownCut != null ? opts.markdownCut : v.markdownCut;
    var cann = opts.cannibalisation != null ? opts.cannibalisation : P().cannibalisation;
    var pilotShare = (v.pilotStores / v.stores) * (v.pilotWeeks / 52);
    var deliFees = v.disposalFeesYen * (v.deliDisposalYen / v.allDisposalYen);
    var waste = v.deliDisposalYen * pilotShare * wasteCut;
    var fees = deliFees * pilotShare * wasteCut;
    var md = v.deliMarkdownYen * pilotShare * mdCut * v.markdownCountedShare;
    var gross = waste + fees + md;
    var pilot = gross * (1 - cann);
    var chainYear = pilot / pilotShare;
    return { waste: waste, fees: fees, markdown: md, gross: gross, pilot: pilot, chainYear: chainYear,
      shareOfOperatingProfit: chainYear / v.operatingProfitYen };
  }

  FF.engine = { roundHalfUp: roundHalfUp, mean: mean, rng: rng, usualEstimate: usualEstimate,
    suggestCooking: suggestCooking, reasonRule: reasonRule, stepAdd: stepAdd, markdown: markdown, priceAfter: priceAfter,
    simulateNight: simulateNight, staffMinutes: staffMinutes, countTaskMinutes: countTaskMinutes, valueCalc: valueCalc };
})(window.FF = window.FF || {});
