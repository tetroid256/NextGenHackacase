/* FreshFlow demo dataset: 12 months of daily item-level deli sales for 5 pilot stores.
 * This is the shape of data Next Table gives a pilot startup (Case 2, Exh. 9:
 * "12 months of anonymized pilot-store data: daily item-level sales"), plus weather,
 * the public-holiday calendar and local events. The case says simulated data is fine
 * (last page), so every number here is SIMULATED: same seed, same rows, every time.
 *
 * The simulation hides a "true world" (TRUTH below). The regression in model.js never
 * sees TRUTH; it has to find those effects from the rows, like it would with real data.
 * Works in the browser (window.FFData) and in Node (module.exports).
 */
(function (root) {
  'use strict';
  const FF = root.FF || (typeof require !== 'undefined' ? require('./engine.js') : null);

  function rng(seed) { // mulberry32, same as engine.js
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function normal(r) {
    let u = 0, v = 0;
    while (u === 0) u = r();
    while (v === 0) v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  // ---------- Calendar ----------
  const DAY_MS = 86400000;
  const START = Date.UTC(2025, 11, 14);      // Sunday 14 Dec 2025
  const DAYS = 365;                          // ... to Sunday 13 Dec 2026 = 12 months (Exh. 9)
  const TODAY = DAYS;                        // the example Monday: not in the data until the weigh-in
  const TOMORROW = DAYS + 1;                 // the Tuesday the chief plans for
  const dateOf = d => new Date(START + d * DAY_MS);
  const iso = d => dateOf(d).toISOString().slice(0, 10);
  const weekdayOf = d => (dateOf(d).getUTCDay() + 6) % 7; // Mon = 0 ... Sun = 6
  // Japanese public holidays in the window (plus 2–3 Jan, when most offices are closed)
  const HOLIDAYS = new Set(['2025-12-31', '2026-01-01', '2026-01-02', '2026-01-03', '2026-01-12', '2026-02-11', '2026-02-23',
    '2026-03-20', '2026-04-29', '2026-05-04', '2026-05-05', '2026-05-06', '2026-07-20', '2026-08-11',
    '2026-09-21', '2026-09-22', '2026-09-23', '2026-10-12', '2026-11-03', '2026-11-23']);
  function isPayday(d) { // salaries are usually paid on the 25th (the Friday before if it falls on a weekend)
    const dt = dateOf(d), day = dt.getUTCDate(), wd = weekdayOf(d);
    if (day === 25 && wd < 5) return true;
    return wd === 4 && (day === 23 || day === 24) && weekdayOf(d + (25 - day)) >= 5;
  }

  // ---------- Stores and items ----------
  const STORES = [
    { id: 'S1', name: 'Toyonaka', pref: 'Osaka', size: 1.00, demo: true },
    { id: 'S2', name: 'Sakai', pref: 'Osaka', size: 1.15 },
    { id: 'S3', name: 'Amagasaki', pref: 'Hyogo', size: 0.90 },
    { id: 'S4', name: 'Fushimi', pref: 'Kyoto', size: 0.85 },
    { id: 'S5', name: 'Ikoma', pref: 'Nara', size: 0.75 },
  ];
  const CATS = [
    { id: 'bento', label: 'Bento & rice', emoji: '🍱' },
    { id: 'sushi', label: 'Sushi', emoji: '🍣' },
    { id: 'fried', label: 'Fried food', emoji: '🍗' },
    { id: 'salad', label: 'Salads & sides', emoji: '🥗' },
    { id: 'noodle', label: 'Noodles & hot dishes', emoji: '🍜' },
  ];
  const FEATURED_CAT = { karaage: 'bento', makunouchi: 'bento', sushi: 'sushi', croquette: 'fried',
    potsalad: 'salad', yakisoba: 'noodle', onigiri: 'bento', gyoza: 'fried' };
  // 32 more deli items, so each store has 40 (an assumption: the case gives no item count)
  const MORE = [
    ['tonkatsu', 'Tonkatsu bento', 'とんかつ弁当', 'bento', 498], ['nori', 'Nori bento', 'のり弁当', 'bento', 348],
    ['hamburg', 'Hamburg steak bento', 'ハンバーグ弁当', 'bento', 458], ['nanban', 'Chicken nanban bento', 'チキン南蛮弁当', 'bento', 458],
    ['saba', 'Grilled mackerel bento', '鯖塩焼き弁当', 'bento', 448], ['gyudon', 'Beef bowl', '牛丼', 'bento', 398],
    ['oyakodon', 'Chicken & egg bowl', '親子丼', 'bento', 398],
    ['inari', 'Inari sushi', 'いなり寿司', 'sushi', 298], ['futomaki', 'Futomaki roll', '太巻き', 'sushi', 398],
    ['chirashi', 'Chirashi sushi', 'ちらし寿司', 'sushi', 498], ['maguro', 'Tuna sushi', 'まぐろ寿司', 'sushi', 698],
    ['temaki', 'Hand-roll set', '手巻きセット', 'sushi', 448],
    ['ebifry', 'Fried prawns', 'エビフライ', 'fried', 398], ['menchi', 'Menchi katsu', 'メンチカツ', 'fried', 158],
    ['tempura', 'Tempura platter', '天ぷら盛り合わせ', 'fried', 398], ['harumaki', 'Spring rolls', '春巻き', 'fried', 258],
    ['chickenkatsu', 'Chicken katsu', 'チキンカツ', 'fried', 298], ['kushikatsu', 'Kushikatsu', '串カツ', 'fried', 298],
    ['takoyaki', 'Takoyaki', 'たこ焼き', 'fried', 398],
    ['hijiki', 'Hijiki', 'ひじき煮', 'salad', 198], ['kinpira', 'Kinpira gobo', 'きんぴらごぼう', 'salad', 198],
    ['macaroni', 'Macaroni salad', 'マカロニサラダ', 'salad', 198], ['coleslaw', 'Coleslaw', 'コールスロー', 'salad', 198],
    ['gomaae', 'Spinach goma-ae', 'ほうれん草胡麻和え', 'salad', 198], ['tofusalad', 'Tofu salad', '豆腐サラダ', 'salad', 298],
    ['udon', 'Udon', 'うどん', 'noodle', 298], ['soba', 'Zaru soba', 'ざるそば', 'noodle', 298],
    ['chahan', 'Fried rice', '炒飯', 'noodle', 348], ['napolitan', 'Napolitan pasta', 'ナポリタン', 'noodle', 348],
    ['okonomiyaki', 'Okonomiyaki', 'お好み焼き', 'noodle', 398], ['hiyashi', 'Cold ramen', '冷やし中華', 'noodle', 398],
    ['mabo', 'Mapo tofu', '麻婆豆腐', 'noodle', 348],
  ];
  const r0 = rng(20261213);
  const ITEMS = FF.ITEMS.map(it => ({ ...it, cat: FEATURED_CAT[it.id], featured: true }))
    .concat(MORE.map(([id, name, ja, cat, price]) => ({ id, name, ja, cat, price, kg: 0.3, base: Math.round(6 + r0() * 16), featured: false })));
  const CAT_INDEX = Object.fromEntries(CATS.map((c, i) => [c.id, i]));
  const ITEM_INDEX = Object.fromEntries(ITEMS.map((it, i) => [it.id, i]));
  const S = STORES.length, I = ITEMS.length;

  // ---------- The hidden "true world" (log effects; exp(x) − 1 is the % change) ----------
  const TRUTH = {
    weekday: FF ? [1.00, 0.95, 0.97, 1.00, 1.15, 1.20, 1.05].map(Math.log) : [],
    rain:  { bento: -0.13, sushi: -0.08, fried: -0.16, salad: -0.10, noodle: -0.12 },
    temp5: { bento: -0.02, sushi: 0.03, fried: -0.06, salad: 0.07, noodle: -0.05 }, // per +5 °C above 18 °C
    event: { bento: 0.24, sushi: 0.10, fried: 0.20, salad: 0.04, noodle: 0.15 },
    holiday: 0.08, payday: 0.05,
    noise: 0.16,         // day-to-day swing nobody can predict
  };
  // How the chief plans today: last year's sales, the forecast and instinct (case p.5).
  // Tuned so the data looks like the case: deli waste ≈4.6% of sales and markdowns ≈7.9% (Exh. 7), plan miss ≈27% (Exh. 5).
  const CHIEF = { gut: 0.16, buffer: 1.22, rainSeen: 0.5, eventSeen: 0.5 };
  const DAY_CURVE = [[600, 0], [720, 0.2], [840, 0.35], [1020, 0.55], [1110, 0.75], [1200, 0.9], [1260, 1]]; // share of demand by time

  // ---------- Build ----------
  // opts.scene === 'S1': the team's shared demo scene (docs/day2/agent-brief.md §3, data-and-calc.md §4).
  // Karaage at Toyonaka: last 4 Tuesdays and last 4 Mondays average exactly 50 (dry, no event, not sold out),
  // bento sells 15% less in rain and does not react to temperature, and today's forecast is rain.
  // So the learned rule gives 50 × 0.85 = 42.5 → 43 (S1). Only index.html (v2) uses it; v1.html keeps the default data.
  function build(seed = 1, opts = {}) {
    const r = rng(seed * 7919 + 17);
    const scene = opts.scene === 'S1';
    const T = scene ? { ...TRUTH, rain: { ...TRUTH.rain, bento: Math.log(0.85) }, temp5: { ...TRUTH.temp5, bento: 0 } } : TRUTH;
    const KI = ITEMS.findIndex(it => it.id === 'karaage');
    const forced = {};
    if (scene) {
      [51, 48, 52, 49].forEach((v, k) => { forced[TOMORROW - 7 * (k + 1)] = v; }); // last 4 Tuesdays: average 50
      [50, 49, 52, 49].forEach((v, k) => { forced[TODAY - 7 * (k + 1)] = v; });    // last 4 Mondays: average 50
    }
    const SD = S * (DAYS + 2); // store-days, incl. today and tomorrow
    const rain = new Uint8Array(SD), fRain = new Uint8Array(SD), temp = new Float32Array(SD), fTemp = new Float32Array(SD);
    const event = new Uint8Array(SD), eventKnown = new Uint8Array(SD);
    const sd = (s, d) => s * (DAYS + 2) + d;
    // Weather: one Kansai pattern, small differences per store
    let tNoise = 0;
    for (let d = 0; d < DAYS + 2; d++) {
      const doy = (Date.UTC(dateOf(d).getUTCFullYear(), dateOf(d).getUTCMonth(), dateOf(d).getUTCDate()) - Date.UTC(dateOf(d).getUTCFullYear(), 0, 1)) / DAY_MS;
      tNoise = 0.6 * tNoise + 2.2 * normal(r);
      const tBase = 17.0 - 11.5 * Math.cos(2 * Math.PI * (doy - 22) / 365) + tNoise;
      const pRain = 0.26 + (doy > 155 && doy < 200 ? 0.22 : 0) + (doy > 245 && doy < 275 ? 0.08 : 0);
      const regionRain = r() < pRain;
      for (let s = 0; s < S; s++) {
        const k = sd(s, d);
        rain[k] = (r() < 0.9 ? regionRain : r() < pRain) ? 1 : 0;
        fRain[k] = r() < 0.85 ? rain[k] : 1 - rain[k];
        temp[k] = tBase + 0.8 * normal(r);
        fTemp[k] = temp[k] + 1.5 * normal(r);
        const wd = weekdayOf(d), m = dateOf(d).getUTCMonth();
        const weekend = wd >= 5;
        let pEv = 0.025;
        if (weekend && (m === 4 || m === 9)) pEv = 0.22;       // school sports days (May, October)
        if (weekend && (m === 6 || m === 7)) pEv = 0.14;       // summer festivals
        event[k] = r() < pEv ? 1 : 0;
        eventKnown[k] = event[k] && r() < 0.6 ? 1 : 0;         // the calendar knows about 60%; the rest only the chief knows
      }
    }
    if (scene) for (const d of Object.keys(forced).map(Number)) { const k = sd(0, d); rain[k] = fRain[k] = event[k] = eventKnown[k] = 0; }
    // Today and tomorrow are the demo scenario: dry Monday 10 °C, Tuesday 9 °C, no event in the calendar
    for (let s = 0; s < S; s++) {
      for (const d of [TODAY, TOMORROW]) { const k = sd(s, d); rain[k] = fRain[k] = event[k] = eventKnown[k] = 0; }
      temp[sd(s, TODAY)] = fTemp[sd(s, TODAY)] = 10;
      temp[sd(s, TOMORROW)] = fTemp[sd(s, TOMORROW)] = 9;
      if (scene) rain[sd(s, TODAY)] = fRain[sd(s, TODAY)] = 1; // S1: today's forecast is rain
    }

    // Store-item base level
    const base = new Float32Array(S * I);
    for (let s = 0; s < S; s++) for (let i = 0; i < I; i++) {
      const taste = STORES[s].demo && ITEMS[i].featured ? 1 : Math.exp(0.15 * normal(r));
      base[s * I + i] = ITEMS[i].base * STORES[s].size * taste;
      if (scene && STORES[s].demo && i === KI) base[s * I + i] = 52; // S1: karaage sells about 50 a day at Toyonaka
    }

    // Rows: one per store, item and day
    const N = DAYS * S * I;
    const cooked = new Uint16Array(N), demand = new Uint16Array(N), fullSold = new Uint16Array(N);
    const halfSold = new Uint16Array(N), binned = new Uint16Array(N), soldOut = new Uint8Array(N), soldOutMin = new Uint16Array(N);
    const expected = new Float32Array(N); // true expected demand (only for checking the model, never for training)
    let n = 0;
    for (let d = 0; d < DAYS; d++) {
      const wd = weekdayOf(d), hol = HOLIDAYS.has(iso(d)) ? 1 : 0, pay = isPayday(d) ? 1 : 0;
      for (let s = 0; s < S; s++) {
        const k = sd(s, d);
        for (let i = 0; i < I; i++, n++) {
          const c = ITEMS[i].cat;
          const logE = Math.log(base[s * I + i]) + T.weekday[wd] + rain[k] * T.rain[c] + ((temp[k] - 18) / 5) * T.temp5[c] +
            event[k] * T.event[c] + hol * T.holiday + pay * T.payday;
          const E = Math.exp(logE);
          let D = Math.max(0, Math.round(E * Math.exp(T.noise * normal(r) - T.noise * T.noise / 2)));
          // Today's way: usual level for the weekday, half-trusts the rain forecast, misses many events, gut feeling, cooks extra
          const chiefE = base[s * I + i] * Math.exp(T.weekday[wd] + fRain[k] * T.rain[c] * CHIEF.rainSeen +
            (eventKnown[k] && r() < CHIEF.eventSeen ? T.event[c] : 0));
          let C = Math.max(1, Math.round(chiefE * Math.exp(CHIEF.gut * normal(r)) * CHIEF.buffer));
          if (scene && s === 0 && i === KI && forced[d] != null) { D = forced[d]; C = Math.max(C, D + 3); } // S1 scene rows
          cooked[n] = C; demand[n] = D; expected[n] = E;
          if (C >= D) {
            const L = C - D;
            fullSold[n] = D;
            halfSold[n] = Math.round(L * (0.50 + 0.30 * r()));  // half-price stickers at 20:00
            binned[n] = L - halfSold[n];
            soldOutMin[n] = 1260;
          } else {
            fullSold[n] = C; soldOut[n] = 1;
            const f = C / D;
            let m = 1260;
            for (let j = 1; j < DAY_CURVE.length; j++) {
              const [t0, s0] = DAY_CURVE[j - 1], [t1, s1] = DAY_CURVE[j];
              if (f <= s1) { m = Math.round(t0 + (t1 - t0) * (f - s0) / (s1 - s0)); break; }
            }
            soldOutMin[n] = Math.max(600, Math.min(1259, m + Math.round(12 * normal(r)))); // the POS shows the last sale, give or take
          }
        }
      }
    }
    const rowIndex = (d, s, i) => (d * S + s) * I + i;
    return {
      DAY_CURVE, seed, scene: scene ? 'S1' : null, N, S, I, DAYS, TODAY, TOMORROW, STORES, ITEMS, CATS, CAT_INDEX, ITEM_INDEX, TRUTH: T,
      cooked, demand, fullSold, halfSold, binned, soldOut, soldOutMin, expected,
      rain, fRain, temp, fTemp, event, eventKnown, sd, rowIndex,
      weekdayOf, iso, dateOf, isHoliday: d => HOLIDAYS.has(iso(d)), isPayday,
    };
  }

  function curveShare(min) { // share of a day's demand that has come in by this minute
    for (let j = 1; j < DAY_CURVE.length; j++) {
      const [t0, s0] = DAY_CURVE[j - 1], [t1, s1] = DAY_CURVE[j];
      if (min <= t1) return s0 + (s1 - s0) * Math.max(0, min - t0) / (t1 - t0);
    }
    return 1;
  }

  const FFData = { build, curveShare, DAY_CURVE, STORES, CATS, ITEMS, ITEM_INDEX, CAT_INDEX, DAYS, TODAY, TOMORROW, TRUTH, iso, weekdayOf, dateOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = FFData;
  else root.FFData = FFData;
})(typeof window !== 'undefined' ? window : globalThis);
