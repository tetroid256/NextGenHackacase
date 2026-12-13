// FreshFlow — calculation engine (docs/day2/data-and-calc.md §3, §4).
// Pure functions. No DOM. Loaded as a classic script; also require()-able in Node.
(function (global) {
  'use strict';

  var P = global.FF.params;

  function roundHalfUp(x) {
    return Math.floor(x + 0.5);
  }

  // --- cooking plan -------------------------------------------------------

  function usualEstimate(avg4, forecast, hasEvent, p) {
    p = p || P;
    var m = p.weatherFactor[forecast];
    if (m === undefined) m = 1;
    if (hasEvent) m *= p.eventFactor;
    return avg4 * m;
  }

  function cookingSuggestion(opts) {
    var p = opts.p || P;
    var usual = usualEstimate(opts.avg4, opts.forecast, !!opts.hasEvent, p);
    var pre = opts.preorders || 0;
    var mode = opts.mode || p.preorderMode;
    var raw = mode === 'pickup'
      ? usual + pre
      : Math.max(pre, usual + pre * p.newShopperShare);
    return {
      usual: usual,
      suggested: roundHalfUp(raw),
      raw: raw,
      mode: mode,
    };
  }

  function needsReason(suggested, final, p) {
    p = p || P;
    if (!suggested) return Math.abs(final) > 0;
    return Math.abs(final - suggested) / suggested >= p.overrideThreshold - 1e-9;
  }

  function changeRatio(suggested, final) {
    if (!suggested) return 0;
    return (final - suggested) / suggested;
  }

  // --- evening pricing ----------------------------------------------------

  function weatherRatio(forecast, actual, p) {
    p = p || P;
    var f = p.weatherFactor[forecast] || 1;
    var a = p.weatherFactor[actual] || 1;
    return a / f;
  }

  // options for one decision; expectedFull = D (closing-time full-price demand)
  function markdownOptions(opts) {
    var p = opts.p || P;
    var R = opts.remaining;
    var D = opts.expectedFull;
    var price = opts.price;
    var weightKg = opts.weightKg;
    var minRate = opts.minRate || 0;
    var allowHalf = !!opts.allowHalf;
    var fee = weightKg * p.disposalFeePerKg + p.wastePenaltyPerUnit;

    return p.markdownRates
      .filter(function (d) { return d >= minRate - 1e-9; })
      .map(function (d) {
        var sold = Math.min(R, D * p.lift[d]);
        var unsold = Math.max(0, R - sold);
        var value = sold * price * (1 - d)
          - unsold * fee
          - p.lambda * d * price * Math.min(R, D);
        var allowed = d < 0.5 - 1e-9 || allowHalf;
        return { rate: d, sold: sold, unsold: unsold, value: value, allowed: allowed };
      });
  }

  function pickBest(options) {
    var allowed = options.filter(function (o) { return o.allowed; });
    if (!allowed.length) return null;
    var best = allowed[0];
    for (var i = 1; i < allowed.length; i++) {
      if (allowed[i].value > best.value + 1e-9) best = allowed[i];
    }
    return best;
  }

  function markdownReason(opts) {
    var p = opts.p || P;
    var R = opts.remaining;
    var D = opts.expectedFull;
    var rate = opts.chosenRate;
    var w = weatherRatio(opts.forecast, opts.actual, p);
    var weather = w < 0.99 ? 'Heavier rain than forecast — fewer customers'
      : w > 1.01 ? 'Weather turned out better than forecast'
      : 'As forecast';
    if (rate <= 0) {
      return weather + '. Sells through by closing — no markdown needed';
    }
    var packs = Math.ceil(Math.max(0, R - D) - 1e-9);
    if (packs < 1) packs = 1;
    return weather + '. About ' + packs + (packs === 1 ? ' pack' : ' packs') + ' would be left otherwise';
  }

  function suggestMarkdown(opts) {
    var p = opts.p || P;
    var D = opts.expectedFull;
    var options = markdownOptions({
      remaining: opts.remaining,
      expectedFull: D,
      price: opts.price,
      weightKg: opts.weightKg,
      minRate: opts.minRate,
      allowHalf: opts.allowHalf,
      p: p,
    });
    var best = pickBest(options);
    if (!best) {
      return { chosenRate: 0, options: [], expectedFull: D, best: null, reasonText: '' };
    }
    var reasonText = markdownReason({
      remaining: opts.remaining,
      expectedFull: D,
      chosenRate: best.rate,
      forecast: opts.forecast,
      actual: opts.actual,
      p: p,
    });
    return {
      chosenRate: best.rate,
      chosen: best,
      options: options,
      expectedFull: D,
      reasonText: reasonText,
    };
  }

  // --- slide 5 deck formula ----------------------------------------------

  function deckValue(p) {
    p = p || P;
    var waste = p.pilotWasteCost * p.wasteCut;
    var md = p.pilotMarkdownYen * p.markdownCut * p.markdownCountedAtHalf;
    var subtotal = waste + p.disposalFeeSaving + md;
    return subtotal * (1 - p.cannibalisation);
  }

  function annualFromPilot(pilotYen, p) {
    p = p || P;
    return pilotYen * (p.allStores / p.pilotStores) * (52 / p.pilotWeeks);
  }

  // --- formatting ---------------------------------------------------------

  function yen(n) {
    var v = Math.round(n);
    var sign = v < 0 ? '-' : '';
    v = Math.abs(v);
    function trim(x) {
      var s = x.toFixed(2);
      if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
      return s;
    }
    if (v >= 1e6) return sign + '¥' + trim(v / 1e6) + 'M';
    if (v >= 1e5) return sign + '¥' + Math.round(v / 1e3) + 'K';
    return sign + '¥' + v.toLocaleString('en-US');
  }

  function pct(x, digits) {
    return (x * 100).toFixed(digits === undefined ? 1 : digits) + '%';
  }

  global.FF.engine = {
    roundHalfUp: roundHalfUp,
    usualEstimate: usualEstimate,
    cookingSuggestion: cookingSuggestion,
    needsReason: needsReason,
    changeRatio: changeRatio,
    weatherRatio: weatherRatio,
    markdownOptions: markdownOptions,
    suggestMarkdown: suggestMarkdown,
    deckValue: deckValue,
    annualFromPilot: annualFromPilot,
    yen: yen,
    pct: pct,
  };
})(globalThis);
