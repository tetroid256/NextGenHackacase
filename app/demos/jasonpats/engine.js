/* FreshFlow demo engine: all the maths, no screen code.
 * Works in the browser (window.FF) and in Node (module.exports) so it can be tested.
 * Case numbers cite the exhibit. Every other value is an ASSUMPTION for the demo;
 * the pilot would measure the real ones.
 */
(function (root) {
  'use strict';

  // ---------- Assumptions (one place, so the team can change them) ----------
  const A = {
    foodCostShare: 0.52,   // deli margin before shrink is 48% (Exh. 7), so food cost ≈ 52% of price
    disposalYenPerKg: 95,  // waste collection and incineration ≈ ¥95/kg (Exh. 8)
    lateShare: { '18:30': 0.25, '20:00': 0.10 }, // share of a day's full-price demand that comes after this time (assumption)
    rainNow: 0.6,          // evening sales fall to 60% if it starts raining (assumption)
    rainForecast: 0.88,    // a rainy day sells 12% less (assumption)
    lift: { 0: 1, 0.2: 1.4, 0.3: 1.7, 0.5: 2.3 }, // how many times more sell at each discount (assumption)
    lambda: 0.25,          // cost of teaching shoppers to wait for discounts (assumption, team's 25%)
    newShopperShare: 0.3,  // share of pre-orders from people who would not have bought anyway (assumption)
    overrideThreshold: 0.15, // a change of 15%+ asks the chief for a one-tap reason (assumption)
    planOkThreshold: 0.30,   // a plan change of 30%+ also needs the store manager's OK (assumption)
    priceOkStep: 0.25,       // a discount 25+ points deeper than suggested needs the chief's OK (assumption)
    closingTime: '21:00',  // demo store closes at 21:00; 50% off only in the last hour (assumption)
    replayNoise: 0.2,      // day-to-day demand swing in the replay (assumption)
    oldBuffer: 1.08,       // chiefs cook a little extra so shelves never look empty; tuned so today's way wastes ≈5% (case: 4.6% average, 3.2–6.3% by chief)
    ffBuffer: 1.10,        // FreshFlow's safety buffer, so it sells out less often than today (assumption)
  };

  const ITEMS = [
    { id: 'karaage',    name: 'Karaage bento',     ja: '唐揚げ弁当',     emoji: '🍗', price: 398, kg: 0.30, base: 40 },
    { id: 'makunouchi', name: 'Makunouchi bento',  ja: '幕の内弁当',     emoji: '🍱', price: 498, kg: 0.40, base: 26 },
    { id: 'sushi',      name: 'Salmon sushi',      ja: 'サーモン寿司',   emoji: '🍣', price: 598, kg: 0.30, base: 18 },
    { id: 'croquette',  name: 'Croquettes (3)',    ja: 'コロッケ3個',    emoji: '🥔', price: 198, kg: 0.25, base: 34 },
    { id: 'potsalad',   name: 'Potato salad',      ja: 'ポテトサラダ',   emoji: '🥗', price: 258, kg: 0.20, base: 22 },
    { id: 'yakisoba',   name: 'Yakisoba',          ja: '焼きそば',       emoji: '🍜', price: 298, kg: 0.35, base: 20 },
    { id: 'onigiri',    name: 'Onigiri set',       ja: 'おにぎりセット', emoji: '🍙', price: 248, kg: 0.25, base: 30 },
    { id: 'gyoza',      name: 'Gyoza (6)',         ja: '餃子6個',        emoji: '🥟', price: 298, kg: 0.20, base: 16 },
  ];
  const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));

  const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const WEEKDAY_FACTOR = [1.00, 0.95, 0.97, 1.00, 1.15, 1.20, 1.05]; // assumption

  const REASONS = [
    { id: 'event',  label: 'Local event',       emoji: '🏫' },
    { id: 'weather', label: 'Weather looks different', emoji: '🌦️' },
    { id: 'spare',  label: 'Spare ingredients', emoji: '📦' },
    { id: 'staff',  label: 'Short-staffed',     emoji: '👥' },
    { id: 'gut',    label: 'Gut feeling',       emoji: '💭' },
  ];

  // ---------- Small helpers ----------
  function rng(seed) { // mulberry32: same seed, same numbers, so the demo is repeatable
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function normal(r) { // standard normal from two uniforms
    let u = 0, v = 0;
    while (u === 0) u = r();
    while (v === 0) v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  const logn = (r, sd) => Math.exp(sd * normal(r) - (sd * sd) / 2); // mean 1
  const sum = a => a.reduce((s, x) => s + x, 0);
  const mean = a => (a.length ? sum(a) / a.length : 0);

  // ---------- 1. Past sales: the last 4 same weekdays ----------
  // Before FreshFlow, chiefs cook by gut and half-price sales get counted as demand.
  function pastSameWeekdays(itemId, weekday, seed) {
    const it = byId[itemId];
    const r = rng(seed * 101 + weekday * 7 + it.base);
    const rows = [];
    for (let w = 4; w >= 1; w--) {
      const rain = r() < 0.3;
      const demand = it.base * WEEKDAY_FACTOR[weekday] * (rain ? A.rainForecast : 1) * logn(r, 0.12);
      const cooked = Math.round(demand * (1.12 + 0.12 * normal(r)));
      let fullSold = Math.min(cooked, Math.round(demand));
      const soldOut = fullSold >= cooked;
      const left = cooked - fullSold;
      const halfSold = Math.min(left, Math.round(demand * 0.12 * r() + 1));
      // If it sold out early, sales understate demand: correct with the share that usually sells later.
      let soldOutAt = null, demandEst = fullSold;
      if (soldOut) {
        const late = 0.08 + 0.17 * r();          // share of demand that came after it sold out
        soldOutAt = late > 0.2 ? '17:50' : late > 0.14 ? '18:40' : '19:30';
        demandEst = Math.round(fullSold / (1 - late));
      }
      rows.push({ weeksAgo: w, rain, cooked, fullSold, halfSold, soldOut, soldOutAt, demandEst });
    }
    return rows;
  }

  // ---------- 2. Tomorrow's cooking suggestion ----------
  function suggest(itemId, opts) {
    const { weekday, seed, rainForecast = false, event = false, preorders = 0 } = opts;
    const past = pastSameWeekdays(itemId, weekday, seed);
    const usual = mean(past.map(p => p.demandEst));
    const oldWay = mean(past.map(p => p.fullSold + p.halfSold)); // what counting half-price sales would give
    const weatherF = rainForecast ? A.rainForecast : 1;
    const eventF = event ? 1.2 : 1;
    const raw = usual * weatherF * eventF + preorders * A.newShopperShare;
    const suggestion = Math.max(preorders, Math.round(raw));
    const why = [`last 4 ${WEEKDAYS[weekday]} avg ${Math.round(usual)}`];
    if (rainForecast) why.push('rain −12%');
    if (event) why.push('event +20%');
    if (preorders) why.push(`${preorders} pre-order${preorders > 1 ? 's' : ''}`);
    return { past, usual, oldWay: Math.round(oldWay), suggestion, why: why.join(' · ') };
  }

  function needsReason(suggestion, chosen) {
    if (!suggestion) return chosen > 0;
    return Math.abs(chosen - suggestion) / suggestion >= A.overrideThreshold;
  }

  // ---------- 3. The evening discount (docs/ideas/markdown-logic.md) ----------
  // For each allowed discount, estimate the money left by closing and pick the biggest.
  function markdown(itemId, opts) {
    const { left, forecast, time, rainNow = false, minDiscount = 0 } = opts;
    const it = byId[itemId];
    const P = it.price;
    const s = A.lateShare[time];
    const w = rainNow ? A.rainNow : 1;
    const expected = forecast * s * w;               // will still sell at full price before closing
    const binCost = A.disposalYenPerKg * it.kg;      // cost to throw one pack away
    const allowed = time === '20:00' ? [0, 0.2, 0.3, 0.5] : [0, 0.2, 0.3];
    const options = allowed.filter(d => d >= minDiscount).map(d => {
      const sold = Math.min(left, expected * A.lift[d]);
      const binned = left - sold;
      const value = sold * P * (1 - d) - binned * binCost - A.lambda * d * P * Math.min(left, expected);
      return { d, sold, binned, value };
    });
    let best = options[0];
    for (const o of options) if (o.value > best.value + 0.5) best = o; // ties go to the smaller discount
    return { expected, options, best, price: P, newPrice: Math.round(P * (1 - best.d)) };
  }

  // ---------- 4. Chief vs AI: who was closer, by reason ----------
  function overrideHistory(seed) {
    const r = rng(seed * 31 + 7);
    const rw = rng(seed * 53 + 3); // who was on shift (does not change the numbers above)
    const out = [];
    for (let i = 0; i < 60; i++) {
      const reason = ['event', 'event', 'weather', 'weather', 'spare', 'gut', 'gut', 'gut'][Math.floor(r() * 8)];
      const ai = 30 + Math.round(r() * 20);
      let demand = ai * logn(r, 0.12);
      let chief = ai;
      if (reason === 'event') { demand *= 1.2 + 0.15 * r(); chief = ai * (1.1 + 0.2 * r()); }
      if (reason === 'weather') { const shift = r() < 0.5 ? 0.85 : 1.1; demand *= shift; chief = ai * (r() < 0.6 ? shift : 2 - shift); }
      if (reason === 'spare') { chief = ai * (1.15 + 0.1 * r()); }
      if (reason === 'gut') { chief = ai * (1 + 0.15 * normal(r)); }
      chief = Math.round(chief);
      const p = rw();
      const who = { event: p < 0.85, weather: p < 0.5, spare: p < 0.3, gut: p < 0.15 }[reason] ? 'A' : 'B';
      out.push({ reason, ai, chief, demand: Math.round(demand), who });
    }
    return out;
  }
  function scorecard(seed) {
    const rows = {};
    for (const o of overrideHistory(seed)) {
      const row = rows[o.reason] || (rows[o.reason] = { reason: o.reason, n: 0, chiefCloser: 0, chiefErr: 0, aiErr: 0 });
      row.n++;
      const ce = Math.abs(o.chief - o.demand), ae = Math.abs(o.ai - o.demand);
      if (ce < ae) row.chiefCloser++;
      row.chiefErr += ce; row.aiErr += ae;
    }
    return REASONS.filter(x => rows[x.id]).map(x => {
      const row = rows[x.id];
      return { ...x, n: row.n, chiefCloser: row.chiefCloser, chiefShare: row.chiefCloser / row.n,
               chiefErr: row.chiefErr / row.n, aiErr: row.aiErr / row.n };
    });
  }

  // ---------- 4b. Same check, by person (simulated example) ----------
  // Plan changes: chief A and sub-chief B. Price changes at 18:30: part-timers C and D.
  // Staff C changes the price when they see the store is busy or quiet (a real signal);
  // staff D always goes one step deeper "to be safe". We score each change against what really sold.
  const PEOPLE = [
    { id: 'A', name: 'Chief A', role: 'Head chief · plans weekdays', kind: 'plan' },
    { id: 'B', name: 'Sub-chief B', role: 'Plans weekends', kind: 'plan' },
    { id: 'C', name: 'Staff C', role: 'Part-time · evenings', kind: 'price' },
    { id: 'D', name: 'Staff D', role: 'Part-time · evenings', kind: 'price' },
  ];
  function people(seed) {
    const res = Object.fromEntries(PEOPLE.map(p => [p.id, { ...p, n: 0, better: 0, dir: 0, yen: 0, reasons: {} }]));
    for (const o of overrideHistory(seed)) {
      const x = res[o.who];
      x.n++;
      if (Math.abs(o.chief - o.demand) < Math.abs(o.ai - o.demand)) x.better++;
      x.dir += (o.chief - o.ai) / o.ai;
      x.reasons[o.reason] = (x.reasons[o.reason] || 0) + 1;
    }
    const r = rng(seed * 71 + 5);
    for (let night = 0; night < 84; night++) {
      const who = night % 2 ? 'D' : 'C';
      const it = ITEMS[Math.floor(r() * ITEMS.length)];
      const forecast = it.base * (0.9 + 0.2 * r());
      const expected = forecast * A.lateShare['18:30'];
      const left = Math.max(1, Math.round(expected * (0.8 + 1.4 * r())));
      const truth = logn(r, 0.35);                 // how busy the evening really is
      const seen = truth * logn(r, 0.25);          // what staff C notices on the floor
      const sugg = markdown(it.id, { left, forecast, time: '18:30' }).best.d;
      const steps = [0, 0.2, 0.3];
      let pick, reason;
      if (who === 'C') {
        if (seen > 0.8 && seen < 1.25) continue;   // looks normal: C keeps the suggestion
        pick = markdown(it.id, { left, forecast: forecast * seen, time: '18:30' }).best.d;
        reason = seen >= 1.25 ? 'Store is busy' : 'Store is quiet';
      } else {
        if (r() < 0.55) continue;                  // D accepts about half the time
        pick = steps[Math.min(2, steps.indexOf(sugg) + 1)];
        reason = 'Store is quiet';
      }
      if (pick === sugg) continue;
      const real = markdown(it.id, { left, forecast: forecast * truth, time: '18:30' }).options;
      const v = d => real.find(o => o.d === d).value;
      const x = res[who];
      x.n++;
      if (v(pick) > v(sugg)) x.better++;
      x.dir += pick - sugg;
      x.yen += v(pick) - v(sugg);
      x.reasons[reason] = (x.reasons[reason] || 0) + 1;
    }
    return PEOPLE.map(p => {
      const x = res[p.id];
      const top = Object.entries(x.reasons).sort((a, b) => b[1] - a[1])[0];
      return { ...x, share: x.n ? x.better / x.n : 0, avgDir: x.n ? x.dir / x.n : 0,
               topReason: top ? top[0] : null };
    });
  }

  // ---------- 5. 12-week replay: today's way vs FreshFlow on the same demand ----------
  function replay(seed, weeks = 12) {
    const r = rng(seed * 977 + 13);
    const days = weeks * 7;
    const WARM = 56; // 8 weeks of warm-up so both ways settle before we count
    // Same random world for both ways.
    const world = [];
    for (let d = 0; d < days + WARM; d++) {
      const rain = r() < 0.3;
      const event = r() < 0.06;
      const forecastRain = r() < 0.85 ? rain : !rain;
      const eventKnown = event && r() < 0.7; // calendar or the chief's one tap
      const noise = Object.fromEntries(ITEMS.map(it => [it.id, logn(r, A.replayNoise)]));
      const gut = Object.fromEntries(ITEMS.map(it => [it.id, logn(r, 0.12)]));
      world.push({ rain, event, forecastRain, eventKnown, noise, gut });
    }
    const demandOf = (it, d) => {
      const w = world[d];
      return it.base * WEEKDAY_FACTOR[d % 7] * (w.rain ? A.rainForecast : 1) * (w.event ? 1.25 : 1) * w.noise[it.id];
    };

    function run(way) {
      const total = { sales: 0, foodCost: 0, binnedCost: 0, disposalFee: 0, markdownYen: 0, binnedKg: 0,
                      discountedPacks: 0, soldOutEarly: 0, itemDays: 0 };
      const weekly = Array.from({ length: weeks }, () => ({ binnedKg: 0, markdownYen: 0 }));
      const hist = Object.fromEntries(ITEMS.map(it => [it.id, []])); // per item: demand estimate per day
      for (let d = 0; d < days + WARM; d++) {
        const counted = d >= WARM; // warm-up days only build history
        for (const it of ITEMS) {
          const D = demandOf(it, d);
          const w = world[d];
          const h = hist[it.id];
          const sameWd = h.filter((_, i) => i % 7 === d % 7).slice(-4);
          let cook;
          if (d < 28 || sameWd.length === 0) { // first 4 weeks: no history yet
            cook = Math.round(D * (1.12 + 0.1 * normal(r)));
          } else if (way === 'old') {
            // Spreadsheet habit: recent same-weekday sales, half-price sales included, times gut feeling.
            // Ignores the weather forecast and local events.
            cook = Math.round(mean(sameWd) * w.gut[it.id] * A.oldBuffer);
          } else {
            const usual = mean(sameWd);
            const f = usual * (w.forecastRain ? A.rainForecast : 1) * (w.eventKnown ? 1.25 : 1);
            cook = Math.round(f * A.ffBuffer); // small buffer so shelves are not empty at 6 p.m.
          }
          const P = it.price;
          const sold1 = Math.min(cook, D * 0.75);   // full price until 18:30
          let left = cook - sold1;
          let sold2, sold3, d1, d2;
          if (way === 'old') {
            d1 = 0;
            sold2 = Math.min(left, D * 0.15);          // full price until 20:00
            left -= sold2;
            d2 = left > 0 ? 0.5 : 0;                   // half-price stickers on everything at 20:00
            sold3 = Math.min(left, D * 0.10 * A.lift[d2]);
            left -= sold3;
          } else {
            const fc = mean(sameWd.length ? sameWd : [D]) * (w.forecastRain ? A.rainForecast : 1) * (w.eventKnown ? 1.25 : 1);
            d1 = left > 0 ? markdown(it.id, { left, forecast: fc, time: '18:30' }).best.d : 0;
            sold2 = Math.min(left, D * 0.15 * A.lift[d1]);
            left -= sold2;
            d2 = left > 0 ? markdown(it.id, { left, forecast: fc, time: '20:00', minDiscount: d1 }).best.d : d1;
            sold3 = Math.min(left, D * 0.10 * A.lift[d2]);
            left -= sold3;
          }
          // What the store learns about demand: way "old" counts every sale, FreshFlow only full-price demand.
          if (way === 'old') h.push(sold1 + sold2 + sold3);
          else h.push(cook <= D * 0.75 ? cook / 0.75 : sold1 / 0.75);

          if (!counted) continue;
          const sales = (sold1 + (d1 === 0 ? sold2 : 0)) * P + (d1 > 0 ? sold2 * P * (1 - d1) : 0) + sold3 * P * (1 - d2);
          const mdYen = (d1 > 0 ? sold2 * P * d1 : 0) + sold3 * P * d2;
          total.sales += sales;
          total.markdownYen += mdYen;
          total.foodCost += cook * P * A.foodCostShare;
          total.binnedCost += left * P * A.foodCostShare;
          total.binnedKg += left * it.kg;
          total.disposalFee += left * it.kg * A.disposalYenPerKg;
          total.discountedPacks += (d1 > 0 ? sold2 : 0) + (d2 > 0 ? sold3 : 0) + (d2 > 0 ? left : 0);
          total.soldOutEarly += cook <= D * 0.75 ? 1 : 0;
          total.itemDays += 1;
          const wk = Math.floor((d - WARM) / 7);
          weekly[wk].binnedKg += left * it.kg;
          weekly[wk].markdownYen += mdYen;
        }
      }
      total.profit = total.sales - total.foodCost - total.disposalFee;
      total.wasteRate = total.binnedCost / total.sales;
      total.markdownRate = total.markdownYen / total.sales;
      total.soldOutRate = total.soldOutEarly / total.itemDays;
      return { total, weekly };
    }

    const old = run('old');
    const ff = run('ff');
    // Sticker minutes: the case says 50–70 a night today (Exh. 5); we take 60 and scale by packs to sticker.
    const oldStickerMin = 60;
    const ffStickerMin = oldStickerMin * (ff.total.discountedPacks / Math.max(1, old.total.discountedPacks));
    const ffTaskMin = 14; // plan check, two counts, closing weigh-in (assumption, PR #11)
    return {
      weeks, old, ff,
      gain: ff.total.profit - old.total.profit,
      wasteCut: 1 - ff.total.binnedKg / old.total.binnedKg,
      markdownCut: 1 - ff.total.markdownYen / old.total.markdownYen,
      minutes: { old: oldStickerMin, ffStickers: ffStickerMin, ffTasks: ffTaskMin },
    };
  }

  const FF = { A, ITEMS, byId, WEEKDAYS, REASONS, PEOPLE, pastSameWeekdays, suggest, needsReason, markdown, scorecard, people, replay };
  if (typeof module !== 'undefined' && module.exports) module.exports = FF;
  else root.FF = FF;
})(typeof window !== 'undefined' ? window : globalThis);
