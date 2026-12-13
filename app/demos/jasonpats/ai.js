/* FreshFlow demo: the AI parts on screen.
 *  1. The regression forecast (model.js, trained on data.js) feeds the chief's plan and the evening prices.
 *  2. The chief's note box: the ai& language model (through server.js) turns words into model inputs.
 *     Offline, a simple keyword backup does it and says so.
 *  3. The "Data & AI" screen for judges: the data, the test, what the model learned, the learning curve.
 *  4. Learning: the closing weigh-in adds tonight's rows and the model is fitted again.
 * app.js calls window.FFAI; if this file is missing, app.js falls back to engine.js.
 */
(function () {
  'use strict';
  const FF = window.FF, FFData = window.FFData, FFModel = window.FFModel;
  if (!FF || !FFData || !FFModel) return;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const pct = (x, d = 0) => (x >= 0 ? '+' : '−') + Math.abs(x * 100).toFixed(d) + '%';
  const pct0 = (x, d = 1) => (x * 100).toFixed(d) + '%';
  const num = n => Math.round(n).toLocaleString('en-US');
  const DEMO = 0; // store index of the demo store (Toyonaka)
  const TUE_TEMP = 9, MON_TEMP = 10;

  // ---------- Build the data and fit once on load ----------
  const t0 = performance.now();
  const SCENE = window.FF_SCENE || null; // 'S1' on index.html (v2): the team's shared demo scene
  const D = FFData.build(1, { scene: SCENE });
  const buildMs = performance.now() - t0;
  const M0 = FFModel.fit(D);           // the model as of last night (12 months)
  let M = M0;                          // after tonight's weigh-in it is fitted again
  let ctx = null;                      // { getS, render } from app.js
  let helper = { checked: false, ai: false, model: null };
  const featured = FF.ITEMS.map(it => it.id);
  const idx = id => FFData.ITEM_INDEX[id];

  function refit(S) {
    const extra = (S && Array.isArray(S.extra)) ? S.extra.filter(e => e && Number.isFinite(e.units) && e.units > 0) : [];
    M = extra.length ? FFModel.fit(D, { extra }) : M0;
  }

  // ---------- Forecasts used by the tablet ----------
  function usedNote(S) { return S && S.note && S.note.used && S.note.result ? S.note.result : null; }
  function tueInfo(S, id) {
    const n = usedNote(S);
    return { wd: 1, rain: S.rainTomorrow ? 1 : 0, temp: TUE_TEMP, event: n && n.event && n.event_items.includes(id) ? 1 : 0, holiday: false, payday: false };
  }
  function suggestTue(id, S, preorders) {
    const i = idx(id);
    const ex = FFModel.explain(M, D, DEMO, i, tueInfo(S, id));
    const n = usedNote(S);
    const extra = n ? n.extra.filter(x => x.item === id) : [];
    let value = ex.value;
    for (const x of extra) value *= 1 + x.pct / 100;
    const raw = value + preorders * FF.A.newShopperShare;
    const suggestion = Math.max(preorders, Math.round(raw));
    const why = [`🧮 usual ${Math.round(ex.base)}`]
      .concat(ex.parts.filter(p => Math.abs(p.pct) >= 0.005).map(p => `${p.key === 'event' ? '🏫 ' : p.key === 'rain' ? '🌧️ ' : ''}${p.label} ${pct(p.pct)}`))
      .concat(extra.map(x => `🤖 ${esc(x.why || 'note')} ${x.pct > 0 ? '+' : '−'}${Math.abs(x.pct)}% (AI guess)`))
      .concat(preorders ? [`📱 ${preorders} pre-order${preorders > 1 ? 's' : ''}`] : []);
    // The last 4 Tuesdays, straight from the dataset
    const past = [];
    for (let w = 4; w >= 1; w--) {
      const d = D.TOMORROW - 7 * w, row = D.rowIndex(d, DEMO, i);
      const so = D.soldOut[row] === 1, m = D.soldOutMin[row];
      past.push({ weeksAgo: w, rain: D.rain[D.sd(DEMO, d)] === 1, cooked: D.cooked[row], fullSold: D.fullSold[row], halfSold: D.halfSold[row],
        soldOut: so, soldOutAt: so ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` : null, demandEst: Math.round(FFModel.demandSeen(D, row)) });
    }
    const oldWay = FFModel.last4(D, D.TOMORROW, DEMO, i);
    return { past, usual: value, oldWay: Math.round(oldWay), suggestion, why: why.join(' · ') + ' <span class="muted">(regression, 12 months)</span>' };
  }
  // ---------- Learned rules (v2; team spec data-and-calc §3.4) ----------
  // The regression learns the factors from 12 months; the store runs them as simple rules a chief can check:
  //   usual = last 4 same weekdays (full price, sold-out corrected, as if dry and no event)
  //   suggestion = usual × rain factor × event factor (+ pre-orders × new-shopper share), rounded half-up
  const roundHalfUp = x => Math.floor(x + 0.5 + 1e-9);
  const r2 = x => Math.round(x * 100) / 100;
  function factors(Mx = M) {
    const eff = FFModel.effects(Mx, D), out = {};
    for (const c of FFModel.CAT_IDS) {
      const rain = eff.find(e => e.key === 'rain' && e.cat === c), ev = eff.find(e => e.key === 'event' && e.cat === c);
      out[c] = { rain: r2(1 + rain.pct), event: r2(1 + ev.pct) };
    }
    return out;
  }
  let rainDaysCache = null;
  function rainDays() { // store-days with rain in the 12 months (what the rain factor is learned from)
    if (rainDaysCache != null) return rainDaysCache;
    let c = 0;
    for (let d = 0; d < D.DAYS; d++) for (let s = 0; s < D.S; s++) c += D.rain[D.sd(s, d)];
    return (rainDaysCache = c);
  }
  function usualFor(id, day, f) {
    const i = idx(id), cat = FFData.ITEMS[i].cat, rows = [];
    for (let w = 1; w <= 4; w++) {
      const d = day - 7 * w, n = D.rowIndex(d, DEMO, i), k = D.sd(DEMO, d);
      const seen = FFModel.demandSeen(D, n);
      rows.push({ d, seen, asDry: seen / (D.rain[k] ? f[cat].rain : 1) / (D.event[k] ? f[cat].event : 1) });
    }
    return { usual: rows.reduce((a, x) => a + x.asDry, 0) / rows.length, rows };
  }
  // Tomorrow, as steps: [{ key, label, factor | add, value }]
  function ruleSteps(id, S, preorders, Mx = M) {
    const f = factors(Mx), i = idx(id), cat = FFData.ITEMS[i].cat, info = tueInfo(S, id);
    const u = usualFor(id, D.TOMORROW, f).usual;
    const st = [{ key: 'usual', label: 'Last 4 Tuesdays (full price, as if dry)', value: u }];
    let v = u;
    if (info.rain) { v *= f[cat].rain; st.push({ key: 'rain', label: 'Rain forecast', factor: f[cat].rain, value: v, note: `learned from ${num(rainDays())} rainy store-days` }); }
    if (info.event) { v *= f[cat].event; st.push({ key: 'event', label: 'Local event (chief\'s note)', factor: f[cat].event, value: v, note: `learned from ${num(eventRowCount())} event rows` }); }
    const n = usedNote(S);
    // Team rule: numbers come from calculations, never from the LLM. The AI's read becomes a hint, not a factor.
    for (const x of (n ? n.extra.filter(e => e.item === id) : [])) st.push({ key: 'hint', label: `AI hint: ${esc(x.why || 'note')} (${x.pct > 0 ? 'may sell more' : 'may sell less'})`, value: v, note: 'no learned number for this yet, so the chief decides' });
    if (preorders) { v += preorders * FF.A.newShopperShare; st.push({ key: 'pre', label: `${preorders} pre-order${preorders > 1 ? 's' : ''}`, add: preorders * FF.A.newShopperShare, value: v, note: `about ${Math.round(FF.A.newShopperShare * 100)}% are extra shoppers (assumption)` }); }
    return { steps: st, raw: v, suggestion: Math.max(preorders, roundHalfUp(v)) };
  }
  function ruleTue(id, S, preorders) {
    const r = ruleSteps(id, S, preorders);
    const fx = x => '×' + x.toFixed(2);
    const why = r.steps.map(p => p.key === 'usual' ? `🧮 last 4 Tuesdays ${p.value.toFixed(1)}`
      : p.key === 'rain' ? `🌧️ rain ${fx(p.factor)}` : p.key === 'event' ? `🏫 event ${fx(p.factor)}`
      : p.key === 'hint' ? `🤖 ${p.label.replace('AI hint: ', '')}: your call` : `📱 ${p.label}`);
    const base = suggestTue(id, S, preorders); // for the last-4-Tuesdays table and the spreadsheet comparison
    return { past: base.past, usual: r.raw, oldWay: base.oldWay, suggestion: r.suggestion, steps: r.steps,
      why: why.join(' · ') + ' <span class="muted">(factors learned by the regression)</span>' };
  }
  function ruleToday(id) { // today's full-price forecast F, as the plan made last night saw it
    const f = factors(), i = idx(id), cat = FFData.ITEMS[i].cat;
    return usualFor(id, D.TODAY, f).usual * (D.fRain[D.sd(DEMO, D.TODAY)] ? f[cat].rain : 1);
  }
  function todayRain() { return D.fRain[D.sd(DEMO, D.TODAY)] === 1; }

  function forecastToday(id) {
    return FFModel.predict(M, D, DEMO, idx(id), { wd: 0, rain: 0, temp: MON_TEMP, event: 0, holiday: false, payday: false });
  }

  // ---------- 2. Chief's note → model inputs ----------
  const EXAMPLES = [
    { emoji: '🏫', text: 'Sports day at Toyonaka elementary school tomorrow, lots of families.' },
    { emoji: '🏷️', text: 'The discount store across the road has a big bento sale tomorrow.' },
    { emoji: '🇯🇵', text: '明日は近くの神社で秋祭り。夕方から人が多い。', en: 'Shrine festival tomorrow, busy from evening' }, // chiefs write in Japanese; the AI reads it
  ];
  function clean(r) {
    const set = new Set(featured);
    const arr = a => (Array.isArray(a) ? a : []);
    const out = {
      summary: String(r.summary || '').slice(0, 220), summary_ja: String(r.summary_ja || '').slice(0, 220),
      event: r.event === true,
      event_items: arr(r.event_items).map(String).filter(id => set.has(id)),
      rain: r.rain === true ? true : r.rain === false ? false : null,
      extra: arr(r.extra).filter(x => x && set.has(String(x.item))).map(x => ({
        item: String(x.item), pct: Math.max(-50, Math.min(50, Math.round(Number(x.pct) || 0))), why: String(x.why || '').slice(0, 90),
      })).filter(x => x.pct !== 0),
      confidence: ['high', 'medium', 'low'].includes(r.confidence) ? r.confidence : 'medium',
    };
    if (out.event && !out.event_items.length) out.event_items = featured.filter(id => ['bento', 'fried'].includes(FFData.ITEMS[idx(id)].cat));
    return out;
  }
  // Offline backup: keyword rules. Not AI, and the screen says so.
  function offlineRead(note) {
    const t = note.toLowerCase();
    const r = { summary: '', summary_ja: '', event: false, event_items: [], rain: null, extra: [], confidence: 'low' };
    if (/sports day|運動会|school|学校/.test(t)) {
      r.event = true; r.event_items = ['karaage', 'makunouchi', 'onigiri', 'croquette'];
      r.summary = 'School event nearby: families buy bento and onigiri.'; r.summary_ja = '近くで学校行事：家族連れが弁当・おにぎりを買う。';
    } else if (/festival|matsuri|祭|event|イベント|concert|game/.test(t)) {
      r.event = true; r.event_items = ['karaage', 'croquette', 'gyoza', 'yakisoba'];
      r.summary = 'Local event nearby: more people, more fried food and noodles.'; r.summary_ja = '近くでイベント：揚げ物と麺が増える。';
    }
    if (/sale|特売|discount store|competitor|競合|安売り/.test(t)) {
      r.extra = ['karaage', 'makunouchi', 'onigiri'].map(item => ({ item, pct: -10, why: 'competitor sale' }));
      r.summary = (r.summary ? r.summary + ' ' : '') + 'A competitor sale may take some bento shoppers.';
      r.summary_ja = (r.summary_ja ? r.summary_ja + ' ' : '') + '競合の特売で弁当客が減るかも。';
    }
    if (/rain|雨/.test(t)) r.rain = true;
    if (/sunny|晴/.test(t)) r.rain = false;
    if (!r.summary) r.summary = 'No event or sale found in the note.', r.summary_ja = 'イベントや特売は見つかりませんでした。';
    return r;
  }
  // Ask the helper once; every caller waits for the same answer (a note sent right after
  // the page loads must not fall back to offline just because the answer is still on its way)
  let helperAsk = null;
  function checkHelper() {
    if (!helperAsk) helperAsk = (async () => {
      helper.checked = true;
      if (!/^https?:/.test(location.protocol)) return helper;
      try {
        const res = await fetch('/api/status', { cache: 'no-store' });
        if (res.ok) { const j = await res.json(); helper = { checked: true, ai: !!j.ai, model: j.model || null }; }
      } catch (e) { /* no helper: offline backup */ }
      if (ctx) ctx.render();
      return helper;
    })();
    return helperAsk;
  }
  async function readNote(text) {
    await checkHelper();
    if (helper.ai) {
      try {
        const items = featured.map(id => ({ id, name: FF.byId[id].name, cat: FFData.ITEMS[idx(id)].cat }));
        const res = await fetch('/api/note', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note: text, items }) });
        const j = await res.json();
        if (res.ok && j.result) return { result: clean(j.result), source: 'ai', model: j.model || helper.model };
        return { result: clean(offlineRead(text)), source: 'offline', error: j.error || `HTTP ${res.status}` };
      } catch (e) {
        return { result: clean(offlineRead(text)), source: 'offline', error: e.message };
      }
    }
    return { result: clean(offlineRead(text)), source: 'offline' };
  }

  function noteHTML(S) {
    const n = S.note || {};
    const draft = S.noteDraft != null ? S.noteDraft : (n.text || '');
    let h = `<div class="note-box">
      <div class="note-head"><b>📝 Anything special tomorrow?</b> <span class="small muted">Type it like a message. The AI reads it and tells the forecast.</span></div>
      <div class="note-input"><textarea id="note-text" rows="2" maxlength="500" placeholder="e.g. sports day at the school (English or Japanese)">${esc(draft)}</textarea>
        <button class="btn green" data-act="noteAsk" ${n.status === 'loading' ? 'disabled' : ''}>${n.status === 'loading' ? '🤖 Reading…' : '🤖 Read note'}</button></div>
      <div class="note-examples"><span class="small muted">Examples:</span>${EXAMPLES.map((e, k) =>
        `<button class="chip" data-act="noteExample" data-v="${k}" title="${esc(e.en ? 'Japanese note: ' + e.en : e.text)}">${e.emoji} ${esc(e.en ? e.text.slice(0, 12) + '…' : e.text.length > 38 ? e.text.slice(0, 36) + '…' : e.text)}${e.en ? ` <span class="muted">(Japanese: "${esc(e.en)}")</span>` : ''}</button>`).join('')}</div>`;
    if (n.status === 'done' && n.result) {
      const r = n.result;
      const names = ids => ids.map(id => FF.byId[id].emoji + ' ' + FF.byId[id].name).join(', ');
      const evRows = r.event ? FFModel.effects(M, D).filter(e => e.key === 'event') : [];
      const evCats = [...new Set(r.event_items.map(id => FFData.ITEMS[idx(id)].cat))];
      const src = n.source === 'ai'
        ? `<span class="tag green">🤖 read by AI · ${esc(n.model || 'ai&')} via ai&</span>`
        : `<span class="tag yellow">⚙️ offline backup: keyword rules, not AI${n.error ? ' (' + esc(n.error).slice(0, 60) + ')' : ''}</span>`;
      h += `<div class="note-result ${n.used ? 'used' : ''}">
        <div>${src} <span class="small muted">confidence: ${esc(r.confidence)}</span></div>
        <div class="note-summary">“${esc(r.summary)}”${r.summary_ja ? `<span class="ja">${esc(r.summary_ja)}</span>` : ''}</div>
        <ul>
          ${r.event ? `<li><b>Local event → ${esc(names(r.event_items))}</b><br><span class="small muted">The regression already learned what an event does, from ${num(eventRowCount())} event rows: ${evCats.map(c => {
            const e = evRows.find(x => x.cat === c); return `${esc(FFData.CATS[FFData.CAT_INDEX[c]].label)} ${pct(e.pct)}`; }).join(' · ')}</span></li>` : ''}
          ${r.rain !== null ? `<li><b>Weather:</b> the note says ${r.rain ? '🌧️ rain' : '☀️ dry'}${(r.rain ? 1 : 0) !== (S.rainTomorrow ? 1 : 0) ? ' (different from the forecast: using the note)' : ''}</li>` : ''}
          ${r.extra.map(x => SCENE
            ? `<li><b>${esc(FF.byId[x.item].name)} ${x.pct > 0 ? '↑ may sell more' : '↓ may sell less'}</b>: ${esc(x.why)} <span class="tag grey">hint only: no learned number yet, so the chief decides</span></li>`
            : `<li><b>${esc(FF.byId[x.item].name)} ${x.pct > 0 ? '+' : '−'}${Math.abs(x.pct)}%</b>: ${esc(x.why)} <span class="tag grey">AI guess: not in the data yet, checked after the weigh-in</span></li>`).join('')}
          ${!r.event && r.rain === null && !r.extra.length ? '<li>Nothing that changes the forecast.</li>' : ''}
        </ul>
        <div class="note-actions">${n.used
          ? `<span class="tag green">✓ The chief used this note. The numbers below include it.</span> <button class="linkish" data-act="noteIgnore">undo</button>`
          : `<button class="btn green small-btn" data-act="noteUse">✓ Use in plan</button> <button class="btn light small-btn" data-act="noteIgnore">✗ Ignore</button>
             <span class="small muted">A person decides: nothing changes until the chief taps.</span>`}</div></div>`;
    }
    return h + '</div>';
  }
  let evCount = null;
  function eventRowCount() {
    if (evCount != null) return evCount;
    let c = 0;
    for (let d = 0; d < D.DAYS; d++) for (let s = 0; s < D.S; s++) if (D.event[D.sd(s, d)]) c += D.I;
    return (evCount = c);
  }

  const actions = {
    noteExample: (_, v) => {
      const S = ctx.getS(), text = EXAMPLES[Number(v)].text, el = document.getElementById('note-text');
      S.noteDraft = text;
      if (el) el.value = text;
      actions.noteAsk();
    },
    noteAsk: () => {
      const S = ctx.getS();
      const el = document.getElementById('note-text');
      const text = String((el && el.value) || S.noteDraft || '').trim().slice(0, 500);
      if (!text) return;
      S.noteDraft = text;
      const ticket = Date.now();
      S.note = { text, status: 'loading', ticket };
      readNote(text).then(out => {
        const S2 = ctx.getS();
        if (!S2.note || S2.note.ticket !== ticket) return; // a newer note replaced this one
        S2.note = { text, status: 'done', ticket, used: false, ...out };
        ctx.render();
      });
    },
    noteUse: () => {
      const S = ctx.getS();
      if (!S.note || !S.note.result) return;
      S.note.used = true;
      if (S.note.result.rain !== null) S.rainTomorrow = S.note.result.rain;
      S.planConfirmed = false;
    },
    noteIgnore: () => { const S = ctx.getS(); if (S.note) S.note.used = false; S.planConfirmed = false; },
  };
  document.addEventListener('input', e => { if (e.target && e.target.id === 'note-text' && ctx) ctx.getS().noteDraft = e.target.value; });
  document.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'note-text' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); actions.noteAsk(); ctx.render(); }
  });

  // ---------- 4. Learning from tonight ----------
  // Tonight's full-price demand = (what was cooked − what was left at 18:30) ÷ the share that usually sells by 18:30.
  function learnFromNight(S) {
    if (!S.c1) return null;
    const tueVal = (Mx, id) => (SCENE ? ruleSteps(id, S, 0, Mx).raw : FFModel.predict(Mx, D, DEMO, idx(id), tueInfo(S, id)));
    const todayVal = id => (SCENE ? ruleToday(id) : FFModel.predict(M0, D, DEMO, idx(id), { wd: 0, rain: 0, temp: MON_TEMP, event: 0, holiday: false, payday: false }));
    const before = Object.fromEntries(featured.map(id => [id, tueVal(M0, id)]));
    const share = FFData.curveShare(18 * 60 + 30);
    const rows = [], items = [];
    for (const id of featured) {
      const cooked = Math.round(todayVal(id));
      const left = S.c1[id];
      const sold = cooked - left;
      if (left <= 0 || sold <= 0) { items.push({ id, cooked, left, skipped: true }); continue; }
      const units = sold / share;
      rows.push({ s: DEMO, i: idx(id), units, w: { wd: 0, rain: S.rainNow ? 1 : 0, temp: MON_TEMP, event: 0, holiday: false, payday: false } });
      items.push({ id, cooked, left, sold, units, vsForecast: units / cooked - 1 });
    }
    S.extra = rows;  // tonight replaces tonight: saving twice does not add the night twice
    refit(S);
    for (const it of items) { it.before = before[it.id]; it.after = tueVal(M, it.id); }
    S.learnLog = { rows: rows.length, totalRows: M.rows, ms: Math.round(M.ms), items };
    return S.learnLog;
  }
  function learnHTML(S) {
    const L = S.learnLog;
    if (!L) return '';
    const moved = L.items.filter(x => !x.skipped).sort((a, b) => Math.abs(b.vsForecast) - Math.abs(a.vsForecast)).slice(0, 3);
    return `<li><b>🧮 The regression was fitted again:</b> ${L.rows} new rows (now ${num(L.totalRows)}), in ${L.ms} ms. ${moved.map(x =>
      `${FF.byId[x.id].name}: tonight sold ${pct(x.vsForecast)} vs forecast → Tuesday ${x.before.toFixed(1)} → ${x.after.toFixed(1)}`).join('; ')}.
      <span class="muted">One night moves a year of data only a little, on purpose: one odd night shouldn't swing tomorrow's plan.</span></li>`;
  }

  // ---------- 3. The Data & AI screen ----------
  let cache = null;
  function getCache() {
    if (cache) return cache;
    const Mtr = FFModel.fit(D, { to: FFModel.HOLDOUT_FROM });
    cache = {
      check: FFModel.caseCheck(D),
      test: FFModel.evaluate(D, Mtr),
      Mtr,
      series: FFModel.series(D, Mtr, DEMO, idx('karaage')),
      curve: FFModel.learningCurve(D),
    };
    return cache;
  }
  const COL = { actual: '#2f6fb0', today: '#d08a1e', model: '#1f7a52', grid: '#e3e0d6', axis: '#6f7d76' }; // validated: CVD ΔE ≥ 13

  function lineChart(series, opts) {
    const W = 860, H = 240, pad = { l: 40, r: 96, t: 12, b: 26 };
    const xs = series[0].values.length;
    const all = series.flatMap(s => s.values.filter(v => v != null));
    const max = Math.ceil(Math.max(...all) * 1.08 / 20) * 20, min = 0; // 4 grid steps of a round number
    const X = k => pad.l + (k / (xs - 1)) * (W - pad.l - pad.r);
    const Y = v => H - pad.b - ((v - min) / (max - min)) * (H - pad.t - pad.b);
    let g = '';
    for (let k = 0; k <= 4; k++) {
      const v = min + (max - min) * k / 4, y = Y(v);
      g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}" stroke="${COL.grid}"/><text x="${pad.l - 6}" y="${y + 4}" text-anchor="end" class="ax">${opts.yFmt ? opts.yFmt(v) : Math.round(v)}</text>`;
    }
    (opts.xTicks || []).forEach(([k, label]) => { g += `<text x="${X(k)}" y="${H - 8}" text-anchor="middle" class="ax">${esc(label)}</text>`; });
    let lines = '', labels = [];
    for (const s of series) {
      const pts = s.values.map((v, k) => (v == null ? null : `${X(k).toFixed(1)},${Y(v).toFixed(1)}`)).filter(Boolean).join(' ');
      lines += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2" ${s.dash ? 'stroke-dasharray="5 4"' : ''} stroke-linejoin="round"/>`;
      if (s.markers) s.values.forEach((v, k) => { if (v != null) lines += `<circle cx="${X(k)}" cy="${Y(v)}" r="4" fill="${s.color}" stroke="#fffdf8" stroke-width="2"/>`; });
      const lastK = s.values.length - 1 - [...s.values].reverse().findIndex(v => v != null);
      labels.push({ y: Y(s.values[lastK]), x: X(lastK) + 8, text: s.label, color: s.color });
    }
    labels.sort((a, b) => a.y - b.y);
    for (let k = 1; k < labels.length; k++) if (labels[k].y - labels[k - 1].y < 14) labels[k].y = labels[k - 1].y + 14; // keep end labels apart
    const lab = labels.map(l => `<line x1="${l.x - 6}" x2="${l.x - 1}" y1="${l.y}" y2="${l.y}" stroke="${l.color}" stroke-width="2"/><text x="${l.x + 2}" y="${l.y + 4}" class="lbl">${esc(l.text)}</text>`).join('');
    // Hover: one invisible column per point, with a tooltip listing every series
    const colW = (W - pad.l - pad.r) / Math.max(1, xs - 1);
    let hov = '';
    for (let k = 0; k < xs; k++) {
      const tip = (opts.tipTitle ? opts.tipTitle(k) + '\n' : '') + series.map(s => `${s.label}: ${s.values[k] == null ? '–' : (opts.yFmt ? opts.yFmt(s.values[k]) : s.values[k].toFixed(1))}`).join('\n');
      hov += `<rect x="${X(k) - colW / 2}" y="${pad.t}" width="${colW}" height="${H - pad.t - pad.b}" class="hov"><title>${esc(tip)}</title></rect>`;
    }
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.aria || '')}">${g}${lines}${lab}${hov}</svg>`;
  }

  function renderData(el, S) {
    const C = getCache();
    const t = C.test;
    const effects = FFModel.effects(M, D);
    const showTruth = !!S.showTruth;
    const sample = [];
    const lastDay = D.DAYS - 1;
    for (const id of ['karaage', 'sushi', 'potsalad', 'croquette']) for (const s of [0, 2]) {
      const i = idx(id), n = D.rowIndex(lastDay - (s ? 1 : 0), s, i), d = lastDay - (s ? 1 : 0), k = D.sd(s, d);
      sample.push({ date: D.iso(d), store: D.STORES[s].name, item: FF.byId[id].name, rain: D.rain[k], temp: D.temp[k], event: D.event[k],
        cooked: D.cooked[n], full: D.fullSold[n], half: D.halfSold[n], binned: D.binned[n], so: D.soldOut[n] ? `${Math.floor(D.soldOutMin[n] / 60)}:${String(D.soldOutMin[n] % 60).padStart(2, '0')}` : '–' });
    }
    const cell = (e, inTable) => `<td class="eff ${e.pct < 0 ? 'neg' : 'pos'}"><b>${pct(e.pct, 1)}</b><span class="pm">±${((e.hi - e.lo) * 50).toFixed(1)}</span>${showTruth && inTable ? `<span class="truth">hidden: ${pct(e.truth, 1)}</span>` : ''}</td>`;
    const byKeyCat = (key, cat) => effects.find(e => e.key === key && e.cat === cat);
    const bars = [
      { k: 'today', label: "Today's way", sub: "the chief's plan: last year's sales + instinct (case: ±27%)", color: COL.today },
      { k: 'last4', label: 'Spreadsheet: last 4 same weekdays', sub: 'half-price sales counted as demand', color: '#8a948f' },
      { k: 'model', label: 'FreshFlow regression', sub: 'weekday, weather, temperature, events, calendar', color: COL.model },
    ];
    const maxMiss = Math.max(...bars.map(b => t[b.k].miss));
    const ser = C.series;
    const weekTicks = ser.map((p, k) => [k, p.date.slice(5)]).filter((_, k) => k % 7 === 0);
    const curve = C.curve;

    el.innerHTML = `
      <div class="panel">
        <h2>🧠 Data &amp; AI · how the forecast is made</h2>
        <p class="lead">Two kinds of AI work together: a <b>regression model</b> learns numbers from a year of sales, and a <b>language model</b> (ai&amp;) reads the chief's notes. A person still decides.</p>
        <div class="kpis">
          <div class="kpi"><div class="k">Rows of sales data</div><div class="v">${num(D.N + (M.extraRows || 0))}</div><div class="d">5 stores × 40 deli items × 365 days</div></div>
          <div class="kpi"><div class="k">Period</div><div class="v">12 months</div><div class="d">${D.iso(0)} → ${D.iso(D.DAYS - 1)} (Exh. 9)</div></div>
          <div class="kpi"><div class="k">Learned</div><div class="v">${FFModel.P} + ${D.S * D.I}</div><div class="d">effects + store-item levels</div></div>
          <div class="kpi"><div class="k">Fitted in</div><div class="v">${Math.round(M.ms)} ms</div><div class="d">in this browser · data built in ${Math.round(buildMs)} ms</div></div>
        </div>
        <div class="banner yellow">⚠️ <b>Simulated data</b>, shaped like the "12 months of daily item-level sales" Yamabuki's Next Table program gives a pilot (Exh. 9); the case allows simulated data. It is tuned to look like Yamabuki: waste <b>${pct0(C.check.wasteRate)}</b> of sales (case 4.6%), markdowns <b>${pct0(C.check.markdownRate)}</b> (case 7.9%), plan miss <b>${pct0(C.check.planMiss, 0)}</b> (case ±27%). The pilot replaces it with real rows.</div>

        <h3>1 · Test on weeks the model never saw</h3>
        <p class="small muted">Trained on weeks 1–44 only. Then it forecast weeks 45–52 (${num(t.rows)} item-days) using only what was known the evening before: the weather <i>forecast</i> and events in the calendar. "Miss" = how far the forecast was from real demand, on average.</p>
        <div class="miss-bars">${bars.map(b => `<div class="mb-row"><div class="mb-label"><b>${b.label}</b><span class="small muted">${b.sub}</span></div>
          <div class="mb-track"><i style="width:${(t[b.k].miss / maxMiss * 100).toFixed(1)}%;background:${b.color}"></i></div>
          <div class="mb-val"><b>${pct0(t[b.k].miss)}</b><span class="small muted">${t[b.k].bias > 0.02 ? `cooks ${pct(t[b.k].bias)} too much` : t[b.k].bias < -0.02 ? `${pct(t[b.k].bias)} short` : 'no lean'}</span></div></div>`).join('')}</div>
        <p class="small">On ${num(t.eventRows)} event days in those weeks: today's way missed ${pct0(t.today.eventMiss)}, FreshFlow ${pct0(t.model.eventMiss)}.</p>

        <h3>2 · One item, day by day: Karaage bento in Toyonaka (test weeks)</h3>
        ${lineChart([
          { label: 'Real demand', values: ser.map(p => p.actual), color: COL.actual },
          { label: "Today's way", values: ser.map(p => p.today), color: COL.today, dash: true },
          { label: 'FreshFlow', values: ser.map(p => p.model), color: COL.model },
        ], { xTicks: weekTicks, tipTitle: k => ser[k].date, aria: 'Karaage bento: real demand, today\'s plan and FreshFlow forecast per day' })}
        <div class="legend"><span><i style="background:${COL.actual}"></i>Real demand (simulated)</span><span><i style="background:${COL.today}"></i>Today's way (dashed)</span><span><i style="background:${COL.model}"></i>FreshFlow forecast</span><span class="muted">Hover a day to see the numbers.</span></div>

        <h3>3 · More data → better forecasts (our flywheel)</h3>
        ${lineChart([
          { label: 'FreshFlow miss', values: curve.map(c => c.miss * 100), color: COL.model, markers: true },
          { label: "Today's way", values: curve.map(() => t.today.miss * 100), color: COL.today, dash: true },
        ], { xTicks: curve.map((c, k) => [k, `${c.weeks} wk`]), yFmt: v => v.toFixed(0) + '%', tipTitle: k => `${curve[k].weeks} week(s) of data · ${num(curve[k].rows)} rows`, aria: 'Forecast miss by weeks of training data' })}
        <table class="curve"><tr><th>Weeks of data</th>${curve.map(c => `<td>${c.weeks}</td>`).join('')}</tr>
          <tr><th>Forecast miss</th>${curve.map(c => `<td>${pct0(c.miss)}</td>`).join('')}</tr>
          <tr><th>Event effect on bento (how sure)</th>${curve.map(c => `<td>${pct(c.eventPct)} <span class="muted">±${(c.eventPm * 100).toFixed(0)}</span></td>`).join('')}</tr></table>
        <p class="small muted">Everyday demand is learned in a few weeks. Rare things like events and holidays need months, and more stores: with one week the event effect could be anywhere in ±${(curve[0].eventPm * 100).toFixed(0)}%; with 44 weeks it is pinned to ±${(curve[curve.length - 1].eventPm * 100).toFixed(0)}%.</p>
      </div>

      <div class="panel">
        <h2>What the regression learned</h2>
        <p class="lead">log(demand) = store-item level + weekday + rain + temperature + event + holiday + payday. Effects by food type, with a 95% range.</p>
        <div class="actions" style="margin-top:0"><button class="btn light small-btn" data-act="aiTruth">${showTruth ? 'Hide' : 'Show'} the values hidden in the simulation</button>
          <span class="small muted">The model never sees them. If it finds them, the method works.</span></div>
        <div class="score"><table class="effects"><tr><th>Food type</th><th>🌧️ Rain</th><th>🌡️ +5 °C</th><th>🏫 Local event</th></tr>
          ${FFData.CATS.map(c => `<tr><td>${c.emoji} ${esc(c.label)}</td>${cell(byKeyCat('rain', c.id), true)}${cell(byKeyCat('temp5', c.id), true)}${cell(byKeyCat('event', c.id), true)}</tr>`).join('')}
        </table>
        <table class="effects" style="margin-top:10px"><tr>${effects.filter(e => e.key === 'wd').map(e => `<th>${e.label}</th>`).join('')}<th>Holiday</th><th>Payday</th></tr>
          <tr>${effects.filter(e => e.key === 'wd' || e.key === 'holiday' || e.key === 'payday').map(e => cell(e, true)).join('')}</tr></table>
        <p class="small muted">Weekdays are compared with Monday. R² ${M.r2.toFixed(2)} on log demand: the rest is day-to-day noise nobody can predict (a ±${Math.round(Math.sqrt(M.sigma2) * 100)}% swing), which is why the 18:30 count and prices still matter.</p></div>

        <h3>The data, row by row (sample)</h3>
        <div class="score"><table class="sample"><tr><th>Date</th><th>Store</th><th>Item</th><th>Weather</th><th>Cooked</th><th>Full price</th><th>Half price</th><th>Binned</th><th>Sold out</th></tr>
          ${sample.map(r => `<tr><td>${r.date}</td><td>${esc(r.store)}</td><td>${esc(r.item)}</td><td>${r.rain ? '🌧️' : '☀️'} ${r.temp.toFixed(0)}°C${r.event ? ' 🏫' : ''}</td><td>${r.cooked}</td><td>${r.full}</td><td class="x">${r.half}</td><td>${r.binned}</td><td>${r.so}</td></tr>`).join('')}</table>
        <p class="small muted">Sources in a real pilot: POS sales with time of last sale (Exh. 5), kitchen spreadsheets (cooked), weather service history, holiday calendar, the chief's notes. Half-price sales are crossed out: they are not demand. Sold-out days are corrected from the time of the last sale.</p></div>

        <h3>The AI note reader</h3>
        <div class="rows">
          <div class="row board-row"><div class="item">🤖 Language model</div><div class="why">${helper.ai ? `<span class="tag green">connected · ${esc(helper.model)} via ai&amp;</span>` : `<span class="tag yellow">offline backup</span> start <code>node server.js</code> with an ai&amp; key to connect`}<br>Reads the chief's note (Japanese or English) → event yes/no, which items, rain, other effects. ${SCENE ? 'It turns words into yes/no flags; it never makes a number.' : 'It turns words into numbers the regression can use.'}</div></div>
          <div class="row board-row"><div class="item">🧮 Regression</div><div class="why">Supplies the size of the effect from data (e.g. event +${Math.round(byKeyCat('event', 'bento').pct * 100)}% on bento). ${SCENE ? 'Anything it has not learned (e.g. a rival store\'s sale) stays a hint, and the chief decides.' : 'Effects it has not learned yet are shown as "AI guess" and checked after the weigh-in.'}</div></div>
          <div class="row board-row"><div class="item">👩‍🍳 Person</div><div class="why">Nothing changes until the chief taps "Use in plan". Every change keeps its one-tap reason.</div></div>
        </div>
        ${S.learnLog ? `<h3>Tonight's learning</h3><ul class="small">${learnHTML(S)}</ul>` : ''}
      </div>`;
  }

  const FFAI = {
    ready: true, D, get M() { return M; },
    init(c) { ctx = c; refit(c.getS()); checkHelper(); },
    suggestTue, forecastToday, noteHTML, learnFromNight, learnHTML, renderData,
    // shared with item.js (v2 page): chart, colours, Tuesday inputs, test-week model
    lineChart, COL, DEMO, esc, tueInfo, getCache,
    SCENE, ruleTue, ruleToday, ruleSteps, factors, todayRain,
    actions: { ...actions, aiTruth: () => { const S = ctx.getS(); S.showTruth = !S.showTruth; } },
  };
  window.FFAI = FFAI;
})();
