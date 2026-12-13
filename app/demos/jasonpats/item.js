/* FreshFlow demo v2: the per-food data panel (tap a food name on the tablet).
 * Shows, for one item: how tomorrow's number is built, which data we use and how much of it,
 * the last 8 weeks (forecast vs real), what moves this kind of food, and what today's way cost in 12 months.
 * Everything is computed from the simulated dataset (data.js) and the regression (model.js) via window.FFAI.
 */
(function () {
  'use strict';
  const FF = window.FF, FFData = window.FFData, FFModel = window.FFModel, AI = window.FFAI;
  if (!FF || !FFData || !FFModel || !AI || !AI.ready) return;
  const { D, DEMO, esc, COL } = AI;
  const num = n => Math.round(n).toLocaleString('en-US');
  const yen = n => '¥' + num(n);
  const pct = (x, d = 0) => (x >= 0 ? '+' : '−') + Math.abs(x * 100).toFixed(d) + '%';
  const pct0 = (x, d = 1) => (x * 100).toFixed(d) + '%';
  const hhmm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

  // 12 months for one item: at the demo store, and in all 5 stores
  const statsCache = {};
  function stats(id) {
    if (statsCache[id]) return statsCache[id];
    const i = FFData.ITEM_INDEX[id], it = FF.byId[id];
    const st = { rowsAll: 0, rowsDemo: 0, full: 0, half: 0, binned: 0, cooked: 0, demand: 0, soldOut: 0, soldOutMins: [],
      rain: 0, event: 0, holiday: 0, payday: 0 };
    for (let d = 0; d < D.DAYS; d++) {
      for (let s = 0; s < D.S; s++) {
        st.rowsAll++;
        if (s !== DEMO) continue;
        const n = D.rowIndex(d, s, i), k = D.sd(s, d);
        st.rowsDemo++;
        st.full += D.fullSold[n]; st.half += D.halfSold[n]; st.binned += D.binned[n]; st.cooked += D.cooked[n];
        if (D.soldOut[n]) { st.soldOut++; st.soldOutMins.push(D.soldOutMin[n]); }
        st.rain += D.rain[k]; st.event += D.event[k]; st.holiday += D.isHoliday(d) ? 1 : 0; st.payday += D.isPayday(d) ? 1 : 0;
      }
    }
    st.binnedKg = st.binned * it.kg;
    st.binnedYen = st.binned * (it.price * FF.A.foodCostShare + it.kg * FF.A.disposalYenPerKg);
    st.markdownYen = st.half * it.price * 0.5;
    st.salesYen = st.full * it.price + st.half * it.price * 0.5;
    st.medianSoldOut = st.soldOutMins.length ? st.soldOutMins.sort((a, b) => a - b)[Math.floor(st.soldOutMins.length / 2)] : null;
    // the 8 test weeks: forecast vs real, for this item at the demo store
    const C = AI.getCache();
    const ser = FFModel.series(D, C.Mtr, DEMO, i);
    const tot = ser.reduce((a, p) => a + p.actual, 0);
    st.series = ser;
    st.missToday = ser.reduce((a, p) => a + Math.abs(p.today - p.actual), 0) / tot;
    st.missModel = ser.reduce((a, p) => a + Math.abs(p.model - p.actual), 0) / tot;
    return (statsCache[id] = st);
  }

  // Tomorrow's number, step by step (same maths as the plan screen)
  function steps(id, S, x) {
    if (AI.SCENE) { // v2: the learned rule, same numbers as the plan screen
      const r = AI.ruleSteps(id, S, x.preorders);
      const out = r.steps.map(p => p.key === 'usual'
        ? { label: p.label, note: 'sold-out days corrected from the time of the last sale; rain days put back to "dry"', value: p.value, kind: 'start' }
        : { label: p.label, note: p.note, fac: p.factor, add: p.add, value: p.value });
      out.push({ label: 'FreshFlow suggests (rounded half-up)', value: x.sug.suggestion, kind: 'end' });
      if (x.chosen != null) out.push({ label: 'The chief chose', note: x.reason ? 'reason: ' + ((FF.REASONS.find(q => q.id === x.reason) || {}).label || x.reason) : 'no reason given', value: x.chosen, kind: 'chief' });
      return out;
    }
    const i = FFData.ITEM_INDEX[id];
    const ex = FFModel.explain(AI.M, D, DEMO, i, AI.tueInfo(S, id));
    const out = [{ label: `Usual level for this item at ${D.STORES[DEMO].name}`, note: 'learned from 12 months, all weekdays', value: ex.base, kind: 'start' }];
    let v = ex.base;
    const names = { wd: 'Tuesday', rain: 'Rain forecast', temp: 'Temperature', event: 'Local event (chief\'s note)', holiday: 'Public holiday', payday: 'Payday' };
    for (const p of ex.parts) {
      if (Math.abs(p.pct) < 0.005) continue;
      v *= 1 + p.pct;
      out.push({ label: names[p.key] || p.label, note: p.key === 'temp' ? `${p.label} forecast, compared with 18 °C` : 'learned effect', pct: p.pct, value: v });
    }
    const n = S.note && S.note.used && S.note.result ? S.note.result : null;
    for (const e of (n ? n.extra.filter(e => e.item === id) : [])) {
      v *= 1 + e.pct / 100;
      out.push({ label: `AI guess: ${esc(e.why || 'note')}`, note: 'from the chief\'s note, not learned yet', pct: e.pct / 100, value: v });
    }
    if (x.preorders) {
      v += x.preorders * FF.A.newShopperShare;
      out.push({ label: `${x.preorders} pre-order${x.preorders > 1 ? 's' : ''}`, note: `about ${Math.round(FF.A.newShopperShare * 100)}% are extra shoppers (assumption)`, add: x.preorders * FF.A.newShopperShare, value: v });
    }
    out.push({ label: 'FreshFlow suggests', value: x.sug.suggestion, kind: 'end' });
    if (x.chosen != null) out.push({ label: 'The chief chose', note: x.reason ? 'reason: ' + ((FF.REASONS.find(r => r.id === x.reason) || {}).label || x.reason) : 'no reason yet', value: x.chosen, kind: 'chief' });
    return out;
  }

  function render(id, S, x) {
    const it = FF.byId[id], i = FFData.ITEM_INDEX[id], cat = FFData.ITEMS[i].cat;
    const catLabel = FFData.CATS[FFData.CAT_INDEX[cat]].label;
    const st = stats(id);
    const eff = FFModel.effects(AI.M, D);
    const e = key => eff.find(f => f.key === key && f.cat === cat);
    const eAll = key => eff.find(f => f.key === key && !f.cat);
    const ids = FF.ITEMS.map(z => z.id), k = ids.indexOf(id);
    const prev = ids[(k + ids.length - 1) % ids.length], next = ids[(k + 1) % ids.length];
    const ser = st.series;
    const tonightLeft = S.c1 ? S.c1[id] : null;
    const tonightBinned = S.binned ? S.binned[id] : null;
    const rowsIn = (s, n2) => `<td class="n">${s}</td><td>${n2}</td>`;

    const sources = [
      ['🧾', 'Sales at full price', 'POS, every day', `${num(st.rowsAll)} rows (5 stores × 365 days)`, `avg <b>${(st.full / st.rowsDemo).toFixed(1)}</b>/day at ${esc(D.STORES[DEMO].name)}`, 'The forecast learns from this'],
      ['✂️', 'Sales at half price', 'POS', `${num(st.half)} packs at ${esc(D.STORES[DEMO].name)}`, '<s>not counted as demand</s>', 'Stops the "make too much" loop'],
      ['⏱️', 'Sold-out days', 'POS: time of last sale', `${st.soldOut} days`, st.medianSoldOut ? `usually sold out by ${hhmm(st.medianSoldOut)}` : 'never sold out', 'Real demand is estimated from the time'],
      ['🍳', 'Cooked', 'Kitchen spreadsheet', `avg ${(st.cooked / st.rowsDemo).toFixed(1)}/day`, `${pct0(st.binned / st.cooked)} binned`, 'Today\'s way, to compare'],
      ['🌦️', 'Weather + temperature', 'Weather service', `${st.rain} rainy days here (${AI.SCENE ? 'factor learned from all 5 stores' : 'all stores used'})`, `rain ${pct(e('rain').pct)} for ${esc(catLabel.toLowerCase())}`, 'Tomorrow: forecast'],
      ['🏫', 'Local events', 'Calendar + chief\'s notes', `${st.event} event days`, `event ${pct(e('event').pct)}`, 'The AI reads the notes'],
      ['📅', 'Holidays, paydays', 'Calendar', `${st.holiday} holidays, ${st.payday} paydays`, `${pct(eAll('holiday').pct)} / ${pct(eAll('payday').pct)}`, 'All items'],
      ['📱', 'Pre-orders', 'FreshFlow phone page', `${x.preorders} for Tuesday`, 'locked at full price', 'Added on top'],
      ['🔢', '18:30 count', 'Tablet (staff count by hand)', tonightLeft == null ? 'not counted yet' : `${tonightLeft} left tonight`, 'sets tonight\'s price', 'And teaches tonight\'s demand'],
      ['⚖️', 'Closing weigh-in', 'Tablet', tonightBinned == null ? 'not weighed yet' : `${tonightBinned} binned tonight`, 'what was wasted', 'Joins the data each night'],
    ];

    const chart = AI.lineChart([
      { label: 'Real demand', values: ser.map(p => p.actual), color: COL.actual },
      { label: "Today's way", values: ser.map(p => p.today), color: COL.today, dash: true },
      { label: 'FreshFlow', values: ser.map(p => p.model), color: COL.model },
    ], { xTicks: ser.map((p, j) => [j, p.date.slice(5)]).filter((_, j) => j % 14 === 0), tipTitle: j => ser[j].date, aria: `${it.name}: real demand, today's plan and FreshFlow forecast per day` });

    const stepRows = steps(id, S, x);
    return `<div class="ip-backdrop" data-act="itemClose"></div>
    <aside class="ip" role="dialog" aria-label="${esc(it.name)} data">
      <div class="ip-head">
        <span class="ip-emo">${it.emoji}</span>
        <div><h2>${esc(it.name)} <span class="ja">${esc(it.ja)}</span></h2>
          <div class="small muted">${yen(it.price)} · ${esc(catLabel)} · ${it.kg} kg a pack · binning one costs ${yen(it.price * FF.A.foodCostShare + it.kg * FF.A.disposalYenPerKg)} (food cost + waste fee)</div></div>
        <div class="ip-nav"><button class="btn light small-btn" data-act="itemOpen" data-id="${prev}" aria-label="previous item">‹</button><button class="btn light small-btn" data-act="itemOpen" data-id="${next}" aria-label="next item">›</button><button class="btn light small-btn" data-act="itemClose" aria-label="close">✕</button></div>
      </div>

      <h3>🧮 Tomorrow's number, step by step</h3>
      <table class="ip-steps">${stepRows.map(r => `<tr class="${r.kind || ''}"><td>${r.label}${r.note ? `<div class="small muted">${r.note}</div>` : ''}</td>
        <td class="d">${r.fac != null ? '×' + r.fac.toFixed(2) : r.pct != null ? pct(r.pct) : r.add != null ? '+' + r.add.toFixed(1) : ''}</td><td class="v">${r.kind === 'end' || r.kind === 'chief' ? `<b>${r.value}</b>` : r.value.toFixed(1)}</td></tr>`).join('')}</table>

      <h3>📥 The data we use for this item</h3>
      <table class="ip-data"><tr><th></th><th>Data</th><th>From</th><th>How much</th><th>What it shows</th></tr>
        ${sources.map(([emo, what, from, much, shows, use]) => `<tr><td>${emo}</td><td><b>${what}</b><div class="small muted">${use}</div></td><td class="small">${from}</td><td>${much}</td><td>${shows}</td></tr>`).join('')}</table>

      <h3>📈 Last 8 weeks at ${esc(D.STORES[DEMO].name)}: forecast vs real</h3>
      ${chart}
      <div class="legend"><span><i style="background:${COL.actual}"></i>Real demand</span><span><i style="background:${COL.today}"></i>Today's way (dashed)</span><span><i style="background:${COL.model}"></i>FreshFlow</span></div>
      <div class="ip-kpis">
        <div class="stat"><div class="k">Miss, today's way</div><div class="v">${pct0(st.missToday, 0)}</div><div class="d">the chief's plan vs real demand</div></div>
        <div class="stat"><div class="k">Miss, FreshFlow</div><div class="v" style="color:var(--green)">${pct0(st.missModel, 0)}</div><div class="d">forecast made the evening before</div></div>
      </div>

      <h3>💴 12 months at ${esc(D.STORES[DEMO].name)}, today's way</h3>
      <div class="ip-kpis three">
        <div class="stat"><div class="k">Binned</div><div class="v">${num(st.binned)}</div><div class="d">packs · ${st.binnedKg.toFixed(0)} kg · ${yen(st.binnedYen)}</div></div>
        <div class="stat"><div class="k">Sold at half price</div><div class="v">${num(st.half)}</div><div class="d">${yen(st.markdownYen)} given away</div></div>
        <div class="stat"><div class="k">Sold out early</div><div class="v">${st.soldOut}</div><div class="d">days out of ${st.rowsDemo}</div></div>
      </div>
      <p class="foot">Simulated data shaped like the 12 months Yamabuki's Next Table program gives a pilot (Exh. 9), tuned to the case. Effects are what the regression learned from all 5 stores; "usual level" is this item at this store. Food cost 52% of price (Exh. 7), waste fee ¥95/kg (Exh. 8).</p>
    </aside>`;
  }

  window.FFItem = { render, stats };
})();
