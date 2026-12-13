/* FreshFlow forecast model: multiple linear regression on the dataset in data.js.
 *
 * What it predicts: log(full-price demand) for one item, in one store, on one day.
 * Using the log means every effect comes out as a percentage ("rain: −12%").
 *
 *   log(demand) = level(store, item)                 one number per item per store (200 of them)
 *               + weekday effect                     Tue ... Sun, compared with Monday
 *               + rain effect        (by food type)  e.g. fried food drops more than sushi
 *               + temperature effect (by food type)  per 5 °C warmer than 18 °C
 *               + local event effect (by food type)
 *               + public holiday + payday
 *
 * Half-price sales are not demand, so they are left out. On days an item sold out,
 * sales hide the real demand; we estimate it from the time of the last sale.
 * The 200 levels are handled by "demeaning" each store-item group (same answer as 200
 * dummy columns, much faster), then ordinary least squares for the 23 shared effects.
 * Works in the browser (window.FFModel) and in Node (module.exports).
 */
(function (root) {
  'use strict';
  const FFData = root.FFData || (typeof require !== 'undefined' ? require('./data.js') : null);

  const CAT_IDS = ['bento', 'sushi', 'fried', 'salad', 'noodle'];
  const WD = ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const FEATURES = [
    ...WD.map(w => ({ key: 'wd', label: w, group: 'Weekday (vs Monday)' })),
    ...CAT_IDS.map(c => ({ key: 'rain', cat: c, group: 'Rain' })),
    ...CAT_IDS.map(c => ({ key: 'temp5', cat: c, group: '+5 °C warmer' })),
    ...CAT_IDS.map(c => ({ key: 'event', cat: c, group: 'Local event' })),
    { key: 'holiday', label: 'Public holiday', group: 'Calendar' },
    { key: 'payday', label: 'Payday (25th)', group: 'Calendar' },
  ];
  const P = FEATURES.length; // 23
  const F = { wd: 0, rain: 6, temp5: 11, event: 16, holiday: 21, payday: 22 };

  // Fill x (length P) for one item on one day. w = { wd, rain, temp, event, holiday, payday }
  function features(x, cat, w) {
    x.fill(0);
    if (w.wd > 0) x[F.wd + w.wd - 1] = 1;
    const c = CAT_IDS.indexOf(cat);
    x[F.rain + c] = w.rain ? 1 : 0;
    x[F.temp5 + c] = (w.temp - 18) / 5;
    x[F.event + c] = w.event ? 1 : 0;
    x[F.holiday] = w.holiday ? 1 : 0;
    x[F.payday] = w.payday ? 1 : 0;
    return x;
  }
  // The day as the data recorded it (actual weather) or as it was known the day before (forecast)
  function dayInfo(D, d, s, useForecast) {
    const k = D.sd(s, d);
    return {
      wd: D.weekdayOf(d),
      rain: useForecast ? D.fRain[k] : D.rain[k],
      temp: useForecast ? D.fTemp[k] : D.temp[k],
      event: useForecast ? D.eventKnown[k] : D.event[k],
      holiday: D.isHoliday(d), payday: D.isPayday(d),
    };
  }
  // What the row tells us about full-price demand
  function demandSeen(D, n) {
    if (!D.soldOut[n]) return D.fullSold[n];
    return D.fullSold[n] / Math.max(0.2, FFData.curveShare(D.soldOutMin[n]));
  }

  // ---------- Fit ----------
  // opts: from / to (days, to is not included), extra: [{ s, i, units, w }] rows added later (weigh-ins)
  function fit(D, opts = {}) {
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
    const from = opts.from || 0, to = opts.to || D.DAYS, extra = opts.extra || [];
    const G = D.S * D.I;
    const cnt = new Float64Array(G), sy = new Float64Array(G), sx = new Float64Array(G * P);
    const x = new Float64Array(P);
    const wCache = [];
    const info = (d, s) => (wCache[d * D.S + s] || (wCache[d * D.S + s] = dayInfo(D, d, s, false)));
    const eachRow = fn => {
      for (let d = from; d < to; d++) for (let s = 0; s < D.S; s++) {
        const w = info(d, s);
        for (let i = 0; i < D.I; i++) {
          const n = D.rowIndex(d, s, i);
          fn(s * D.I + i, Math.log(Math.max(0.5, demandSeen(D, n))), features(x, D.ITEMS[i].cat, w), D.soldOut[n]);
        }
      }
      for (const e of extra) fn(e.s * D.I + e.i, Math.log(Math.max(0.5, e.units)), features(x, D.ITEMS[e.i].cat, e.w), 0);
    };
    let rows = 0, soldOutRows = 0;
    eachRow((g, y, xv, so) => {
      cnt[g]++; sy[g] += y; rows++; soldOutRows += so;
      for (let j = 0; j < P; j++) sx[g * P + j] += xv[j];
    });
    const XtX = new Float64Array(P * P), Xty = new Float64Array(P);
    let yy = 0;
    const xd = new Float64Array(P);
    eachRow((g, y, xv) => {
      const c = cnt[g], yd = y - sy[g] / c;
      for (let j = 0; j < P; j++) xd[j] = xv[j] - sx[g * P + j] / c;
      for (let a = 0; a < P; a++) {
        const v = xd[a];
        if (v === 0) continue;
        Xty[a] += v * yd;
        for (let b = a; b < P; b++) XtX[a * P + b] += v * xd[b];
      }
      yy += yd * yd;
    });
    for (let a = 0; a < P; a++) for (let b = 0; b < a; b++) XtX[a * P + b] = XtX[b * P + a];
    for (let a = 0; a < P; a++) XtX[a * P + a] += 1e-6; // tiny ridge so short windows still solve
    const inv = invertSPD(XtX, P);
    const beta = new Float64Array(P);
    for (let a = 0; a < P; a++) { let v = 0; for (let b = 0; b < P; b++) v += inv[a * P + b] * Xty[b]; beta[a] = v; }
    let rss = yy;
    for (let a = 0; a < P; a++) rss -= beta[a] * Xty[a];
    const groups = Array.from(cnt).filter(c => c > 0).length;
    const dof = Math.max(1, rows - P - groups);
    const sigma2 = Math.max(1e-9, rss / dof);
    const se = Array.from({ length: P }, (_, a) => Math.sqrt(sigma2 * inv[a * P + a]));
    const level = new Float64Array(G).fill(NaN);
    for (let g = 0; g < G; g++) if (cnt[g]) {
      let v = sy[g] / cnt[g];
      for (let j = 0; j < P; j++) v -= (sx[g * P + j] / cnt[g]) * beta[j];
      level[g] = v;
    }
    const ms = (typeof performance !== 'undefined' ? performance : Date).now() - t0;
    return { from, to, rows, soldOutRows, extraRows: extra.length, beta, se, sigma2, level, r2: 1 - rss / yy, ms };
  }

  // Inverse of a symmetric positive-definite matrix (Cholesky)
  function invertSPD(A, n) {
    const L = new Float64Array(n * n);
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = A[i * n + j];
      for (let k = 0; k < j; k++) s -= L[i * n + k] * L[j * n + k];
      L[i * n + j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j * n + j];
    }
    const Li = new Float64Array(n * n); // inverse of L
    for (let i = 0; i < n; i++) {
      Li[i * n + i] = 1 / L[i * n + i];
      for (let j = 0; j < i; j++) {
        let s = 0;
        for (let k = j; k < i; k++) s -= L[i * n + k] * Li[k * n + j];
        Li[i * n + j] = s / L[i * n + i];
      }
    }
    const inv = new Float64Array(n * n); // inv = Li^T Li
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = 0;
      for (let k = i; k < n; k++) s += Li[k * n + i] * Li[k * n + j];
      inv[i * n + j] = inv[j * n + i] = s;
    }
    return inv;
  }

  // ---------- Predict and explain ----------
  function predict(M, D, s, i, w) {
    const lv = M.level[s * D.I + i];
    if (Number.isNaN(lv)) return null;
    const x = features(new Float64Array(P), D.ITEMS[i].cat, w);
    let v = lv;
    for (let j = 0; j < P; j++) v += x[j] * M.beta[j];
    return Math.exp(v + M.sigma2 / 2);
  }
  // Same prediction, split into steps a person can read: base level, then each effect as a %
  function explain(M, D, s, i, w) {
    const cat = D.ITEMS[i].cat, c = CAT_IDS.indexOf(cat);
    const base = Math.exp(M.level[s * D.I + i] + M.sigma2 / 2);
    const parts = [];
    const add = (label, logEff, key) => { if (logEff) parts.push({ label, pct: Math.exp(logEff) - 1, key }); };
    if (w.wd > 0) add(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][w.wd], M.beta[F.wd + w.wd - 1], 'wd');
    if (w.rain) add('rain', M.beta[F.rain + c], 'rain');
    add(`${Math.round(w.temp)}°C`, M.beta[F.temp5 + c] * (w.temp - 18) / 5, 'temp');
    if (w.event) add('event', M.beta[F.event + c], 'event');
    if (w.holiday) add('holiday', M.beta[F.holiday], 'holiday');
    if (w.payday) add('payday', M.beta[F.payday], 'payday');
    return { base, parts, value: predict(M, D, s, i, w) };
  }
  // Learned effects as a table: % change and a 95% range
  function effects(M, D) {
    const TR = (D && D.TRUTH) || FFData.TRUTH;
    return FEATURES.map((f, j) => ({
      ...f, pct: Math.exp(M.beta[j]) - 1,
      lo: Math.exp(M.beta[j] - 1.96 * M.se[j]) - 1, hi: Math.exp(M.beta[j] + 1.96 * M.se[j]) - 1,
      truth: f.key === 'wd' ? Math.exp(TR.weekday[WD.indexOf(f.label) + 1]) - 1
        : f.cat ? Math.exp(TR[f.key][f.cat]) - 1 : Math.exp(TR[f.key]) - 1,
    }));
  }

  // ---------- Test on weeks the model never saw ----------
  // Train on the first 44 weeks, then forecast the last 8 weeks using only what was known
  // the evening before (weather forecast, events in the calendar). Compare three ways.
  const HOLDOUT_FROM = 308; // day 308 = week 45
  function last4(D, d, s, i) { // spreadsheet habit: average of all sales (half price included) on the last 4 same weekdays
    let t = 0, k = 0;
    for (let w = 1; w <= 4; w++) {
      const dd = d - 7 * w;
      if (dd < 0) break;
      const n = D.rowIndex(dd, s, i);
      t += D.fullSold[n] + D.halfSold[n]; k++;
    }
    return k ? t / k : null;
  }
  function evaluate(D, M, from = HOLDOUT_FROM, to = D.DAYS) {
    const err = { today: 0, last4: 0, model: 0 }, bias = { today: 0, last4: 0, model: 0 }, evErr = { today: 0, last4: 0, model: 0 };
    let truth = 0, rows = 0, evTruth = 0, evRows = 0;
    for (let d = from; d < to; d++) for (let s = 0; s < D.S; s++) {
      const w = dayInfo(D, d, s, true);
      for (let i = 0; i < D.I; i++) {
        const n = D.rowIndex(d, s, i), y = D.demand[n];
        const p = { today: D.cooked[n], last4: last4(D, d, s, i), model: predict(M, D, s, i, w) };
        if (p.model == null) p.model = p.last4;
        for (const k in err) { err[k] += Math.abs(p[k] - y); bias[k] += p[k] - y; if (w.event) evErr[k] += Math.abs(p[k] - y); }
        truth += y; rows++;
        if (w.event) { evTruth += y; evRows++; }
      }
    }
    const out = { rows, days: to - from, eventRows: evRows };
    for (const k in err) out[k] = { miss: err[k] / truth, bias: bias[k] / truth, eventMiss: evTruth ? evErr[k] / evTruth : null };
    return out;
  }
  // More data → smaller miss: fit on the last k weeks before the test window, test on the same 8 weeks
  function learningCurve(D, weeks = [1, 2, 4, 8, 16, 26, 44]) {
    return weeks.map(k => {
      const M = fit(D, { from: Math.max(0, HOLDOUT_FROM - 7 * k), to: HOLDOUT_FROM });
      const ev = evaluate(D, M).model;
      const j = FEATURES.findIndex(f => f.key === 'event' && f.cat === 'bento');
      return { weeks: k, rows: M.rows, miss: ev.miss, eventMiss: ev.eventMiss,
        eventPct: Math.exp(M.beta[j]) - 1, eventPm: (Math.exp(M.beta[j] + 1.96 * M.se[j]) - Math.exp(M.beta[j] - 1.96 * M.se[j])) / 2 };
    });
  }
  // Day-by-day view for one store and item over the test weeks
  function series(D, M, s, i, from = HOLDOUT_FROM, to = D.DAYS) {
    const out = [];
    for (let d = from; d < to; d++) {
      const n = D.rowIndex(d, s, i);
      out.push({ d, date: D.iso(d), actual: D.demand[n], today: D.cooked[n], model: predict(M, D, s, i, dayInfo(D, d, s, true)) });
    }
    return out;
  }

  // Checks that the simulated data looks like the case (Exh. 5 and 7)
  function caseCheck(D) {
    let sales = 0, md = 0, binCost = 0, err = 0, dem = 0, so = 0;
    for (let n = 0; n < D.N; n++) {
      const it = D.ITEMS[n % D.I], P = it.price;
      sales += D.fullSold[n] * P + D.halfSold[n] * P * 0.5;
      md += D.halfSold[n] * P * 0.5;
      binCost += D.binned[n] * P * 0.52;
      err += Math.abs(D.cooked[n] - D.demand[n]); dem += D.demand[n];
      so += D.soldOut[n];
    }
    return { wasteRate: binCost / sales, markdownRate: md / sales, planMiss: err / dem, soldOutShare: so / D.N, salesYen: sales };
  }

  const FFModel = { FEATURES, CAT_IDS, P, fit, predict, explain, effects, evaluate, learningCurve, series, caseCheck,
    dayInfo, demandSeen, last4, HOLDOUT_FROM };
  if (typeof module !== 'undefined' && module.exports) module.exports = FFModel;
  else root.FFModel = FFModel;
})(typeof window !== 'undefined' ? window : globalThis);
