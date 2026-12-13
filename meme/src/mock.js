// FreshFlow — seeded mock world + 12-week replay (docs/day2/data-and-calc.md §3.3, §5).
(function (global) {
  'use strict';

  var P = global.FF.params;
  var ITEMS = global.FF.ITEMS;
  var STORES = global.FF.STORES;
  var E = global.FF.engine;

  var DAY_MS = 86400000;
  var EPOCH = Date.UTC(2026, 9, 15) - 111 * DAY_MS; // day 111 = Thu 15 Oct 2026
  var WD_LABEL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MO_LABEL = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD_FACTOR = [1.10, 0.95, 0.95, 0.98, 1.00, 1.08, 1.15];
  var EVENT_LABELS = ['Local festival', 'Shopping street sale', 'High school festival', 'Sports tournament', 'Neighborhood cleanup'];

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeNormal(rng) {
    return function () {
      var u = 0, v = 0;
      while (u === 0) u = rng();
      while (v === 0) v = rng();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
  }

  function dateOf(day) { return new Date(EPOCH + day * DAY_MS); }
  function weekdayOf(day) { return dateOf(day).getUTCDay(); }
  function dateLabel(day) {
    var d = dateOf(day);
    return WD_LABEL[d.getUTCDay()] + ', ' + MO_LABEL[d.getUTCMonth()] + ' ' + d.getUTCDate();
  }
  function isoDate(day) {
    var d = dateOf(day);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  function genWeather(rng) {
    var r = rng();
    var forecast;
    if (r < 0.27) forecast = 'rain';
    else if (r < 0.30) forecast = 'heavyRain';
    else if (r < 0.65) forecast = 'cloudy';
    else forecast = 'sunny';

    var actual = forecast;
    if (rng() < 0.10) {
      if (forecast === 'rain') actual = rng() < 0.5 ? 'heavyRain' : 'cloudy';
      else if (forecast === 'heavyRain') actual = 'rain';
      else if (forecast === 'sunny') actual = 'cloudy';
      else if (forecast === 'cloudy') actual = rng() < 0.5 ? 'rain' : 'sunny';
    }
    return { forecast: forecast, actual: actual };
  }

  function buildWorld(seed) {
    seed = seed || P.seed;
    var rng = mulberry32(seed);
    var normal = makeNormal(rng);
    var days = 113; // 0..111 replay + 112 tomorrow
    var world = {
      days: days,
      stores: STORES,
      items: ITEMS,
      weather: {},
      events: {},
      trueDemand: {},
      preorders: {},
    };

    var areas = {};
    STORES.forEach(function (s) { areas[s.areaId] = true; });
    Object.keys(areas).forEach(function (areaId) {
      world.weather[areaId] = [];
      world.events[areaId] = [];
    });

    var offsets = { toyonaka: 8, sakai: 3, kobe: 5, kyoto: 11, nara: 1 };

    Object.keys(areas).forEach(function (areaId) {
      var off = offsets[areaId] === undefined ? 0 : offsets[areaId];
      for (var d = 0; d < days; d++) {
        world.weather[areaId][d] = genWeather(rng);
        if ((d + off) % 15 === 0) {
          world.events[areaId][d] = {
            kind: 'localEvent',
            label: EVENT_LABELS[Math.floor(d / 15) % EVENT_LABELS.length],
          };
        } else {
          world.events[areaId][d] = null;
        }
      }
    });

    // the demo day: rain forecast, heavier rain than forecast; tomorrow: rain forecast
    world.weather['toyonaka'][111] = { forecast: 'rain', actual: 'heavyRain' };
    world.weather['toyonaka'][112] = { forecast: 'rain', actual: 'rain' };
    world.events['toyonaka'][112] = { kind: 'localEvent', label: 'Elementary school sports day' };

    STORES.forEach(function (store) {
      world.trueDemand[store.id] = {};
      world.preorders[store.id] = {};
      var weather = world.weather[store.areaId];
      var events = world.events[store.areaId];

      ITEMS.forEach(function (item) {
        var demand = new Float64Array(days);
        var pre = new Int16Array(days);
        for (var d = 0; d < days; d++) {
          var wd = weekdayOf(d);
          var wf = P.weatherFactor[weather[d].actual] || 1;
          var ef = events[d] ? P.eventFactor : 1;
          var noise = 1 + P.demandNoise * normal();
          demand[d] = Math.max(0.5, item.base * WD_FACTOR[wd] * wf * ef * Math.max(0.25, noise));
          pre[d] = Math.floor(rng() * 6);
        }
        world.trueDemand[store.id][item.id] = demand;
        world.preorders[store.id][item.id] = pre;
      });
    });

    // demo karaage pre-orders = 3
    world.preorders['toyonaka']['karaage'][111] = 3;
    world.preorders['toyonaka']['karaage'][112] = 3;

    return world;
  }

  function mean4(arr, d) {
    return (arr[d - 7] + arr[d - 14] + arr[d - 21] + arr[d - 28]) / 4;
  }

  function emptyTotals() {
    return {
      revenue: 0, cost: 0, disposal: 0,
      wasteCost: 0, markdownYen: 0,
      cookedUnits: 0, wasteUnits: 0, markdownUnits: 0,
      soldOutBefore18: 0, markedItems: 0,
    };
  }

  function runReplay(world, p) {
    p = p || P;
    var start = 28;
    var end = 111;
    var weeks = Math.round((end - start + 1) / 7);
    var share18 = p.shareAfter['18:30'];
    var share20 = p.shareAfter['20:00'];
    var rng = mulberry32((p.seed ^ 0xB5297A4D) >>> 0);
    var normal = makeNormal(rng);

    function simulate(strategy) {
      var obs = {};
      world.stores.forEach(function (store) {
        obs[store.id] = {};
        world.items.forEach(function (item) {
          var arr = new Float64Array(world.days);
          for (var d = 0; d < start; d++) arr[d] = world.trueDemand[store.id][item.id][d];
          obs[store.id][item.id] = arr;
        });
      });

      var totals = emptyTotals();
      var weekly = [];
      for (var w = 0; w < weeks; w++) {
        weekly.push({ week: w + 1, wasteCostYen: 0, markdownYen: 0, grossProfitYen: 0 });
      }

      for (var d = start; d <= end; d++) {
        var week = Math.floor((d - start) / 7);
        world.stores.forEach(function (store) {
          var weather = world.weather[store.areaId][d];
          var event = world.events[store.areaId][d];
          world.items.forEach(function (item) {
            var arr = obs[store.id][item.id];
            var avg4 = mean4(arr, d);
            var trueD = world.trueDemand[store.id][item.id][d];
            var cooked, fullUnits, mdUnits, mdRate, soldEarly, soldEvening = 0;

            if (strategy === 'today') {
              var err = Math.max(0.4, 1 + p.todayForecastError * normal());
              cooked = E.roundHalfUp(avg4 * err * p.todayOverCook);
              if (cooked < 0) cooked = 0;

              var early = trueD * (1 - share18);
              soldEarly = Math.min(cooked, early);
              var remaining = cooked - soldEarly;

              var w1 = trueD * p.todayEveningFullShare;
              var sold1 = Math.min(remaining, w1);
              remaining -= sold1;

              var w2 = trueD * p.todayMarkdownShare;
              var sold2 = Math.min(remaining, w2 * p.lift[0.5]);
              remaining -= sold2;

              fullUnits = soldEarly + sold1;
              mdUnits = sold2;
              mdRate = 0.5;
              arr[d] = fullUnits + mdUnits; // today counts half-price sales as demand
              if (cooked < early - 1e-9) totals.soldOutBefore18++;
            } else {
              var usual = E.usualEstimate(avg4, weather.forecast, !!event, p);
              var pre = world.preorders[store.id][item.id][d];
              var suggestion = E.cookingSuggestion({
                avg4: avg4, forecast: weather.forecast, hasEvent: !!event, preorders: pre, p: p,
              });
              cooked = E.roundHalfUp(suggestion.suggested * (1 + (p.serviceBuffer || 0)));

              var early2 = trueD * (1 - share18);
              soldEarly = Math.min(cooked, early2);
              var remaining2 = cooked - soldEarly;

              var D = usual * share18 * E.weatherRatio(weather.forecast, weather.actual, p);
              var md = E.suggestMarkdown({
                remaining: remaining2,
                expectedFull: D,
                price: item.price,
                weightKg: item.weightKg,
                forecast: weather.forecast,
                actual: weather.actual,
                p: p,
              });
              mdRate = md.chosenRate;
              var eveningDemand = trueD * share18;
              soldEvening = Math.min(remaining2, eveningDemand * p.lift[mdRate]);
              remaining2 -= soldEvening;

              fullUnits = soldEarly + (mdRate === 0 ? soldEvening : 0);
              mdUnits = mdRate > 0 ? soldEvening : 0;
              // full-price-equivalent observed demand; evening markdowns are not demand
              arr[d] = mdRate > 0 ? soldEarly / (1 - share18) : fullUnits;
              if (mdRate > 0) totals.markedItems++;
              if (cooked < early2 - 1e-9) totals.soldOutBefore18++;

              var waste2 = remaining2;
              var rev2 = fullUnits * item.price + mdUnits * item.price * (1 - mdRate);
              var cost2 = cooked * item.price * p.costRate;
              var fee2 = waste2 * item.weightKg * p.disposalFeePerKg;
              totals.revenue += rev2;
              totals.cost += cost2;
              totals.disposal += fee2;
              totals.wasteCost += waste2 * item.price * p.costRate;
              totals.markdownYen += mdUnits * item.price * mdRate;
              totals.cookedUnits += cooked;
              totals.wasteUnits += waste2;
              totals.markdownUnits += mdUnits;
              weekly[week].wasteCostYen += waste2 * item.price * p.costRate;
              weekly[week].markdownYen += mdUnits * item.price * mdRate;
              weekly[week].grossProfitYen += rev2 - cost2 - fee2;
              return;
            }

            var waste = cooked - fullUnits - mdUnits;
            if (waste < 0) waste = 0;
            var rev = fullUnits * item.price + mdUnits * item.price * (1 - mdRate);
            var cost = cooked * item.price * p.costRate;
            var fee = waste * item.weightKg * p.disposalFeePerKg;
            totals.revenue += rev;
            totals.cost += cost;
            totals.disposal += fee;
            totals.wasteCost += waste * item.price * p.costRate;
            totals.markdownYen += mdUnits * item.price * mdRate;
            totals.cookedUnits += cooked;
            totals.wasteUnits += waste;
            totals.markdownUnits += mdUnits;
            weekly[week].wasteCostYen += waste * item.price * p.costRate;
            weekly[week].markdownYen += mdUnits * item.price * mdRate;
            weekly[week].grossProfitYen += rev - cost - fee;
          });
        });
      }

      var grossProfit = totals.revenue - totals.cost - totals.disposal;
      var staffMinutes = strategy === 'today'
        ? p.todayStickerMinutes
        : p.freshflowFixedMinutes + (totals.markedItems / (weeks * 7 * world.stores.length)) * (p.secondsPerSticker / 60);

      return {
        strategy: strategy,
        revenue: totals.revenue,
        cost: totals.cost,
        disposal: totals.disposal,
        grossProfitYen: grossProfit,
        wasteCostYen: totals.wasteCost,
        disposalFeeYen: totals.disposal,
        markdownYen: totals.markdownYen,
        wasteRate: totals.revenue ? totals.wasteCost / totals.revenue : 0,
        markdownRate: totals.revenue ? totals.markdownYen / totals.revenue : 0,
        wasteUnits: totals.wasteUnits,
        cookedUnits: totals.cookedUnits,
        markdownUnits: totals.markdownUnits,
        soldOutBefore18Days: totals.soldOutBefore18,
        staffMinutesPerDay: staffMinutes,
        weekly: weekly,
      };
    }

    var today = simulate('today');
    var freshflow = simulate('freshflow');
    var netYen = (freshflow.grossProfitYen - today.grossProfitYen) * (1 - p.cannibalisation);
    var weekly = [];
    for (var i = 0; i < weeks; i++) {
      weekly.push({
        week: i + 1,
        todayWaste: today.weekly[i].wasteCostYen,
        ffWaste: freshflow.weekly[i].wasteCostYen,
        todayMd: today.weekly[i].markdownYen,
        ffMd: freshflow.weekly[i].markdownYen,
        todayGP: today.weekly[i].grossProfitYen,
        ffGP: freshflow.weekly[i].grossProfitYen,
      });
    }

    return {
      today: today,
      freshflow: freshflow,
      netYen: netYen,
      annual85: netYen * (p.allStores / p.pilotStores) * (52 / p.pilotWeeks),
      weeks: weekly,
      stores: world.stores.length,
      days: end - start + 1,
    };
  }

  function buildDemo(world) {
    var store = world.stores[0];
    var today = 111;
    var tomorrow = 112;
    var forecastTomorrow = world.weather[store.areaId][tomorrow].forecast;
    var forecastToday = world.weather[store.areaId][today].forecast;
    var actualToday = world.weather[store.areaId][today].actual;
    var eventTomorrow = world.events[store.areaId][tomorrow];
    var eventToday = world.events[store.areaId][today];

    var plan = world.items.map(function (item) {
      var arr = world.trueDemand[store.id][item.id];
      var avg4 = mean4(arr, tomorrow);
      if (item.id === 'karaage') avg4 = 50;
      if (item.id === 'sushi') avg4 = 20;
      var pre = world.preorders[store.id][item.id][tomorrow];
      if (item.id === 'karaage') pre = 3;
      // The AI does not know about the local sports day yet: that is exactly
      // the knowledge the chief adds (and the one tap we collect).
      var c = E.cookingSuggestion({
        avg4: avg4,
        forecast: forecastTomorrow,
        hasEvent: false,
        preorders: pre,
        p: P,
      });
      return {
        itemId: item.id,
        avg4: avg4,
        preorders: pre,
        usual: c.usual,
        suggested: c.suggested,
        final: c.suggested,
        reason: null,
        changed: false,
      };
    });

    var counts = {};
    var usualToday = {};
    world.items.forEach(function (item) {
      var arr = world.trueDemand[store.id][item.id];
      var avgToday = (arr[104] + arr[97] + arr[90] + arr[83]) / 4;
      if (item.id === 'karaage') avgToday = 50;
      if (item.id === 'sushi') avgToday = 20;
      usualToday[item.id] = E.usualEstimate(avgToday, forecastToday, !!eventToday, P);
      counts[item.id] = Math.max(1, Math.round(arr[today] * 0.25));
    });
    counts.karaage = 10;
    counts.sushi = 3;
    usualToday.karaage = 42.5;
    usualToday.sushi = 20;

    return {
      storeId: store.id,
      storeName: store.name,
      areaName: store.areaName,
      today: today,
      tomorrow: tomorrow,
      todayLabel: dateLabel(today),
      tomorrowLabel: dateLabel(tomorrow),
      forecastToday: forecastToday,
      actualToday: actualToday,
      forecastTomorrow: forecastTomorrow,
      eventTomorrow: eventTomorrow,
      eventToday: eventToday,
      plan: plan,
      counts: counts,
      usualToday: usualToday,
    };
  }

  global.FF.mock = {
    buildWorld: buildWorld,
    runReplay: runReplay,
    buildDemo: buildDemo,
    dateLabel: dateLabel,
    isoDate: isoDate,
    weekdayOf: weekdayOf,
    EPOCH: EPOCH,
  };
})(globalThis);
