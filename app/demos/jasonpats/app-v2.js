/* FreshFlow demo v2: screens. Copy of app.js with organizer feedback (Day 2):
 *  - no clock bar at the top: 5 named steps instead (the time is shown inside each screen)
 *  - tap any food name on the tablet to see that item's data (item.js)
 *  - the rain switches sit inside the screens that use them
 * v1.html + app.js stay as they were (v1.html was index.html on Day 1). The maths lives in engine.js, data.js, model.js, ai.js. */
(function () {
  'use strict';
  const FF = window.FF;
  const AI = window.FFAI && window.FFAI.ready ? window.FFAI : null; // ai.js: regression + AI notes (optional)
  const $ = s => document.querySelector(s);
  const TIMES = ['11:00', '14:00', '18:00', '18:30', '20:00', 'Close'];
  const idx = t => TIMES.indexOf(t);
  const yen = n => '¥' + Math.round(n).toLocaleString('en-US');
  const pct = (x, digits = 0) => (x * 100).toFixed(digits) + '%';
  const cut = x => (x >= 0 ? '−' : '+') + pct(Math.abs(x));          // a fall shows as −31%, a rise as +5%
  const signedYen = n => (n >= 0 ? '+' : '−') + yen(Math.abs(n));
  const KEY = 'freshflow-demo-v2';
  const IT = window.FFItem || null; // item.js: the per-food data panel
  // The 5 steps of an evening, named by what people do (the clock values stay inside)
  const STEPS = [
    { label: 'Pre-orders', emoji: '📱', clocks: ['11:00', '14:00'] },
    { label: 'Plan tomorrow', emoji: '👨‍🍳', clocks: ['18:00'] },
    { label: 'Price leftovers', emoji: '🏷️', clocks: ['18:30'] },
    { label: 'Last hour', emoji: '⏰', clocks: ['20:00'] },
    { label: 'Closing', emoji: '⚖️', clocks: ['Close'] },
  ];
  const stepOf = c => STEPS.findIndex(st => st.clocks.includes(c));

  // Demo scenario (assumptions for the story; change freely)
  const OTHER_PREORDERS = { karaage: 2, makunouchi: 1, sushi: 1, croquette: 0, potsalad: 1, yakisoba: 0, onigiri: 1, gyoza: 0 };
  const TODAY_RESERVED = { karaage: 2, makunouchi: 1 };
  const LEFT_AT_1830 = { karaage: 10, makunouchi: 6, sushi: 3, croquette: 10, potsalad: 4, yakisoba: 7, onigiri: 2, gyoza: 5 };
  const MD_REASONS = ['Store is busy', 'Store is quiet', 'Quality check', 'Other'];

  function fresh() {
    return {
      v: 1, clock: '11:00', view: 'store', rainNow: true, wxNow: 'asForecast', rainTomorrow: true, seed: 1, replaySeed: 1,
      cart: {}, orders: [], lastOrder: null,
      plan: {}, planReason: {}, planOpen: null, planConfirmed: false,
      c1: null, c2: null, a1: {}, a2: {}, pend: null, mdOpen: null,
      binned: null, closeConfirmed: false,
      w1: {}, w2: {}, planOk: {},
      note: null, noteDraft: null, extra: [], learnLog: null, showTruth: false, itemOpen: null,
      details: false, reasonOpen: null, // simple view by default; the ⓘ Details switch shows the explanations
    };
  }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(fresh(), s); } catch (e) { /* ignore */ }
    return fresh();
  }
  let S = load();
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));

  // Optional URL settings, e.g. index.html?fresh&clock=18:30&rainNow=1 (for presenters and screenshots)
  const qp = new URLSearchParams(location.search);
  if (qp.has('fresh')) S = fresh();
  if (TIMES.includes(qp.get('clock'))) S.clock = qp.get('clock');
  if (['manager', 'store', 'data'].includes(qp.get('view'))) S.view = qp.get('view');
  if (qp.has('rainNow')) { S.rainNow = qp.get('rainNow') === '1'; S.wxNow = S.rainNow ? 'heavier' : 'dry'; }
  if (['dry', 'asForecast', 'heavier'].includes(qp.get('wx'))) { S.wxNow = qp.get('wx'); S.rainNow = S.wxNow !== 'dry'; } // e.g. index.html?clock=18:30&wx=heavier (scene S1)
  if (qp.has('order')) { S.orders.push({ id: qp.get('order'), qty: 1, day: 'Tue', code: 12 }); S.lastOrder = 0; }
  if (qp.has('planEdit')) { const [id, n, why] = qp.get('planEdit').split(':'); S.plan[id] = Number(n); if (why) S.planReason[id] = why; }
  if (qp.has('open')) { S.planOpen = qp.get('open'); S.mdOpen = qp.get('open'); }
  if (qp.has('details')) S.details = qp.get('details') !== '0'; // e.g. index.html?details=1
  if (qp.has('item')) S.itemOpen = qp.get('item'); // e.g. index.html?clock=18:00&item=karaage (for screenshots)

  // ---------- Data helpers ----------
  const preordersTue = id => (OTHER_PREORDERS[id] || 0) +
    S.orders.filter(o => o.day === 'Tue' && o.id === id).reduce((a, o) => a + o.qty, 0);
  const myPreordersTue = id => S.orders.filter(o => o.day === 'Tue' && o.id === id).reduce((a, o) => a + o.qty, 0);
  const RULES = !!(AI && AI.SCENE); // v2: learned factors run as rules, so the team's scene S1/S2 plays exactly
  const todayForecast = id => (RULES ? AI.ruleToday(id) : AI ? AI.forecastToday(id) : FF.suggest(id, { weekday: 0, seed: S.seed }).usual);
  const sugTue = id => (RULES ? AI.ruleTue(id, S, preordersTue(id)) : AI ? AI.suggestTue(id, S, preordersTue(id))
    : FF.suggest(id, { weekday: 1, seed: S.seed, rainForecast: S.rainTomorrow, preorders: preordersTue(id) }));
  // Weather factors for "now vs today's forecast" (team params: clear 1, rain 0.85, heavy rain 0.6; assumptions)
  const WX = { dry: { f: 1, label: '☀️ dry' }, asForecast: { f: 0.85, label: '🌧️ rain, as forecast' }, heavier: { f: 0.6, label: '⛈️ heavier rain than forecast' } };
  const todayRainForecast = () => (RULES ? AI.todayRain() : false);
  const wxNow = () => (WX[S.wxNow] ? S.wxNow : (S.rainNow ? 'heavier' : 'dry'));
  // forecast rain already lowered today's plan, so only the gap between actual and forecast moves the price
  const wNow = () => WX[wxNow()].f / (todayRainForecast() ? WX.asForecast.f : 1);
  const lostYen = (it, packs) => packs * (it.price * FF.A.foodCostShare + it.kg * FF.A.disposalYenPerKg);

  const SIGNED_IN = { chief: 'Chief A', worker: 'Staff C (part-time)' };
  const bigPlan = (sg, n) => (sg ? Math.abs(n - sg) / sg : n > 0 ? 1 : 0) >= FF.A.planOkThreshold;
  const bigPrice = (d, best) => d - best >= FF.A.priceOkStep - 1e-9;
  function mdFor(id, t) {
    const last = t === '20:00';
    const c = last ? S.c2 : S.c1;
    const minD = last && S.a1[id] ? S.a1[id].d : 0;
    return FF.markdown(id, { left: c[id], forecast: todayForecast(id) * wNow(), time: t, minDiscount: minD });
  }
  function ensureC1() { if (!S.c1) S.c1 = { ...LEFT_AT_1830 }; }
  function ensureC2() {
    ensureC1();
    if (S.c2) return;
    S.c2 = {};
    for (const it of FF.ITEMS) {
      const left = S.c1[it.id];
      const d = S.a1[it.id] ? S.a1[it.id].d : 0;
      const sold = Math.min(left, todayForecast(it.id) * 0.15 * wNow() * FF.A.lift[d]);
      S.c2[it.id] = Math.max(0, Math.round(left - sold));
    }
  }
  function ensureBinned() {
    ensureC2();
    if (S.binned) return;
    S.closeConfirmed = false;
    S.binned = {};
    for (const it of FF.ITEMS) {
      const left = S.c2[it.id];
      const d = S.a2[it.id] ? S.a2[it.id].d : (S.a1[it.id] ? S.a1[it.id].d : 0);
      const sold = Math.min(left, todayForecast(it.id) * 0.10 * wNow() * FF.A.lift[d]);
      S.binned[it.id] = Math.max(0, Math.round(left - sold));
    }
  }
  let replayCache = { seed: null, data: null };
  function getReplay() {
    if (replayCache.seed !== S.replaySeed) replayCache = { seed: S.replaySeed, data: FF.replay(S.replaySeed) };
    return replayCache.data;
  }

  // ---------- Header ----------
  function renderHeader() {
    const cur = S.view === 'store' ? stepOf(S.clock) : -1;
    $('#clock').innerHTML = STEPS.map((st, i) =>
      `<button data-act="step" data-v="${i}" class="${cur === i ? 'on' : i < cur ? 'past' : ''}" title="Key ${i + 1}"><span class="n">${i + 1}</span>${st.emoji} ${st.label}</button>`).join('');
    $('#toggles').innerHTML = '';
    $('#views').innerHTML =
      `<button class="pill ${S.view === 'manager' ? 'on' : ''}" data-act="view" data-v="manager" title="Key M">📊 Manager</button>` +
      (AI ? `<button class="pill ${S.view === 'data' ? 'on' : ''}" data-act="view" data-v="data" title="Key D">🧠 Data &amp; AI</button>` : '') +
      `<button class="pill ${S.details ? 'on' : ''}" data-act="details" title="Key I: show or hide the explanations" aria-pressed="${S.details}">ⓘ Details ${S.details ? 'on' : 'off'}</button>` +
      `<button class="pill ghost" data-act="reset">↺ Reset</button>`;
  }

  // ---------- Phone: customer pre-order ----------
  function renderPhone() {
    const closed = idx(S.clock) >= 1;
    const day = closed ? 'Wed' : 'Tue';
    const dayLong = closed ? 'Wednesday' : 'Tuesday';
    let h = `<div class="shop-head"><div class="store-name">Yamabuki Deli · pre-order</div>
      <div class="when">For <b>${dayLong}</b> · pick up 17:00–20:00<br>${closed
        ? 'Tuesday closed at 14:00, so this is for Wednesday.'
        : 'Order by <b>14:00 today</b> for tomorrow.'} Normal price, locked.</div></div>`;
    if (S.lastOrder != null && S.orders[S.lastOrder]) {
      const o = S.orders[S.lastOrder], it = FF.byId[o.id];
      h += `<div class="order-ok">✅ <b>Reserved!</b><br>${o.qty} × ${it.name} for ${o.day === 'Tue' ? 'Tuesday' : 'Wednesday'} · ${yen(it.price * o.qty)}
        <br><span class="small">Pickup shelf no. <b>${o.code}</b> · price locked: never discounted, never higher</span></div>`;
    }
    h += '<div class="menu">' + FF.ITEMS.map(it => {
      const q = S.cart[it.id] || 1;
      return `<div class="menu-item"><div class="emo">${it.emoji}</div>
        <div><div class="nm">${it.name}</div><div class="pr">${yen(it.price)} <span class="ja">${it.ja}</span></div></div>
        <div class="act"><span class="stepper"><button data-act="cart" data-id="${it.id}" data-v="-1" aria-label="less">−</button><span>${q}</span><button data-act="cart" data-id="${it.id}" data-v="1" aria-label="more">+</button></span>
        <button class="btn green" data-act="reserve" data-id="${it.id}" data-v="${day}">Reserve</button></div></div>`;
    }).join('') + '</div>';
    if (S.orders.length) {
      h += '<div class="my-orders"><b>My orders</b><ul>' + S.orders.map(o =>
        `<li>${o.qty} × ${FF.byId[o.id].name} · ${o.day} · shelf ${o.code}</li>`).join('') + '</ul></div>';
    }
    $('#phone').innerHTML = h;
  }

  // ---------- Tablet ----------
  const LABELS = {
    '11:00': '👨‍🍳 Deli chief · pre-orders', '14:00': '👨‍🍳 Deli chief · pre-orders',
    '18:00': "👨‍🍳 Deli chief · tomorrow's plan", '18:30': "🧑‍🍳 Deli worker · price what's left",
    '20:00': "🧑‍🍳 Deli worker · last hour", 'Close': '🧑‍🍳 Deli worker · closing',
  };
  function renderTablet() {
    $('#tablet-label').textContent = LABELS[S.clock] + ' · signed in: ' + (['18:30', '20:00', 'Close'].includes(S.clock) ? SIGNED_IN.worker : SIGNED_IN.chief);
    const t = S.clock;
    $('#tablet').innerHTML = (t === '11:00' || t === '14:00') ? boardHTML()
      : t === '18:00' ? planHTML()
      : (t === '18:30' || t === '20:00') ? countHTML(t)
      : closeHTML();
    const i = stepOf(t);
    $('#tablet').insertAdjacentHTML('beforeend', i < STEPS.length - 1
      ? `<div class="next-step"><button class="btn" data-act="step" data-v="${i + 1}">Next: ${i + 2} ${STEPS[i + 1].emoji} ${STEPS[i + 1].label} →</button></div>`
      : `<div class="next-step"><button class="btn" data-act="view" data-v="manager">Next: 📊 Manager →</button></div>`);
  }

  function itemCell(it) {
    return IT
      ? `<div class="item"><span class="emo">${it.emoji}</span><button class="item-link" data-act="itemOpen" data-id="${it.id}" title="See the data for this item">${it.name}<span class="ja">${it.ja}</span> <span class="i">ⓘ</span></button></div>`
      : `<div class="item"><span class="emo">${it.emoji}</span><span>${it.name}<span class="ja">${it.ja}</span></span></div>`;
  }

  function boardHTML() {
    const closed = S.clock === '14:00';
    const mine = (id, day) => S.orders.filter(o => o.day === day && o.id === id).reduce((a, o) => a + o.qty, 0);
    const totalTue = FF.ITEMS.reduce((a, it) => a + preordersTue(it.id), 0);
    const totalWed = FF.ITEMS.reduce((a, it) => a + mine(it.id, 'Wed'), 0);
    let h = closed
      ? `<h2>Pre-orders</h2><p class="lead"><b>Tuesday: closed at 14:00 ✅ ${totalTue} pre-orders.</b> They go into tonight's plan.<br>
         <b>Wednesday: open.</b> New orders from now on land here and go into tomorrow night's plan.</p>`
      : `<h2>Pre-orders for tomorrow (Tuesday)</h2><p class="lead">Shoppers can reserve until 14:00. New orders appear here at once.</p>`;
    h += closed
      ? `<div class="actions" style="margin:0 0 12px"><span class="tag grey">🔒 It's after 14:00</span><button class="linkish" data-act="clock" data-v="11:00">↺ back to the morning (orders open)</button></div>`
      : `<div class="actions" style="margin:0 0 12px"><button class="btn light" data-act="clock" data-v="14:00">🔒 It's 14:00: close Tuesday's orders</button></div>`;
    h += `<div class="rows"><div class="row board-row head"><div></div><div class="cols ${closed ? 'two' : ''}">
      <span>Tuesday ${closed ? '<span class="tag grey">closed</span>' : '<span class="tag green">open until 14:00</span>'}</span>
      ${closed ? '<span>Wednesday <span class="tag green">open</span></span>' : ''}</div></div>` + FF.ITEMS.map(it => {
      const tue = preordersTue(it.id), mTue = mine(it.id, 'Tue'), mWed = mine(it.id, 'Wed');
      const cell = (n, m) => `<span><span class="big">${n}</span> <span class="muted">reserved</span> ${m ? `<span class="tag green">+${m} from the phone</span>` : ''}</span>`;
      return `<div class="row board-row ${(closed ? mWed : mTue) ? 'done' : ''}">${itemCell(it)}
        <div class="cols ${closed ? 'two' : ''}">${cell(tue, mTue)}${closed ? cell(mWed, mWed) : ''}</div></div>`;
    }).join('') + '</div>';
    if (closed) h += `<div class="small muted detail" style="margin-top:8px">Wednesday so far: ${totalWed} from the phone (other shoppers' orders arrive during the day).</div>`;
    h += `<div class="banner grey" style="margin-top:14px">Today's pre-orders wait on the pickup shelf: ${Object.entries(TODAY_RESERVED)
      .map(([id, n]) => `${n} × ${FF.byId[id].name}`).join(', ')}. They are never discounted.</div>`;
    return h;
  }

  function planHTML() {
    let h = `<h2>Tomorrow's cooking plan · Tuesday</h2>
      <p class="lead">Weather forecast for Tuesday: <button class="pill-in ${S.rainTomorrow ? 'on' : ''}" data-act="rainTomorrow" title="Key F">${S.rainTomorrow ? '🌧️ rain' : '☀️ sunny'} ⇄</button> · Local events in the calendar: none · FreshFlow suggests, <b>the chief decides</b>. <span class="muted">Tap a food name to see its data.</span></p>`;
    if (AI) h += AI.noteHTML(S);
    let missing = 0, waiting = 0;
    h += '<div class="rows">' + FF.ITEMS.map(it => {
      const sg = sugTue(it.id);
      if (S.plan[it.id] === sg.suggestion) { delete S.plan[it.id]; delete S.planReason[it.id]; delete S.planOk[it.id]; }
      const edited = S.plan[it.id] != null;
      const chosen = edited ? S.plan[it.id] : sg.suggestion;
      const need = FF.needsReason(sg.suggestion, chosen);
      const reason = S.planReason[it.id];
      if (need && !reason) missing++;
      const big = edited && bigPlan(sg.suggestion, chosen);
      if (big && !S.planOk[it.id]) waiting++;
      const cls = (need && !reason) || (big && !S.planOk[it.id]) ? 'need' : edited && reason ? 'done' : '';
      let r = `<div class="row plan-row ${cls}">${itemCell(it)}
        <div><div class="big">${sg.suggestion}</div><div class="small muted">suggested</div></div>
        <div class="why">${sg.why}<span class="detail"><br><span class="muted">Spreadsheet habit would say ${sg.oldWay} (counts half-price sales)</span>
          · <button class="linkish" data-act="planOpen" data-id="${it.id}">${S.planOpen === it.id ? 'hide' : 'show'} last 4 Tuesdays</button></span></div>
        <div><span class="stepper"><button data-act="plan" data-id="${it.id}" data-v="-1" aria-label="less">−</button><span>${chosen}</span><button data-act="plan" data-id="${it.id}" data-v="1" aria-label="more">+</button></span>
          ${edited ? `<button class="linkish" data-act="planUndo" data-id="${it.id}">↺</button>` : ''}</div>`;
      // A big change (15%+) asks for a reason. A small one only offers it: one quiet link, so ±1 never feels like an interrogation.
      if (need || (edited && (reason || S.reasonOpen === it.id))) {
        r += `<div class="reasons"><span class="q">${reason ? '✓ Recorded:' : need ? 'Big change. Why? (one tap)' : 'Why? (optional, one tap)'}</span>` +
          FF.REASONS.map(x => `<button class="chip ${reason === x.id ? 'on' : ''}" data-act="planReason" data-id="${it.id}" data-v="${x.id}">${x.emoji} ${x.label}</button>`).join('') + '</div>';
      } else if (edited) {
        r += `<div class="reasons"><button class="linkish" data-act="reasonOpen" data-id="${it.id}">＋ add a reason (optional)</button></div>`;
      }
      if (big) {
        r += S.planOk[it.id]
          ? `<div class="reasons"><span class="tag green">✓ Store manager OK'd this change</span></div>`
          : `<div class="reasons"><span class="q">⏳ Change of 30% or more: needs the store manager's OK (sent to their phone).</span>
              <button class="btn green small-btn" data-act="planOk" data-id="${it.id}">✓ Store manager approves</button></div>`;
      }
      if (S.planOpen === it.id) {
        r += `<div class="past"><table><tr><th>Tuesday</th><th>Weather</th><th>Cooked</th><th>Sold at full price</th><th>Sold at half price</th><th>Counted as demand</th></tr>` +
          sg.past.map(p => `<tr><td>${p.weeksAgo} week${p.weeksAgo > 1 ? 's' : ''} ago</td><td>${p.rain ? '🌧️' : '☀️'}</td><td>${p.cooked}</td>
            <td>${p.fullSold}${p.soldOut ? ` <span class="tag yellow">sold out ${p.soldOutAt}</span>` : ''}</td>
            <td class="x">${p.halfSold}</td><td><b>${p.demandEst}</b>${p.soldOut ? ' <span class="small muted">(corrected for selling out)</span>' : ''}</td></tr>`).join('') +
          `</table><div class="small muted" style="margin-top:4px">Half-price sales are crossed out: they don't count as demand. That breaks the "make too much" loop.</div></div>`;
      }
      return r + '</div>';
    }).join('') + '</div>';
    if (missing || waiting) S.planConfirmed = false;
    if (S.planConfirmed) {
      const changes = FF.ITEMS.filter(it => S.plan[it.id] != null);
      h += `<div class="banner green" style="margin-top:14px">✅ Plan saved for Tuesday. ${changes.length
        ? 'Changes recorded for learning: ' + changes.map(it => `${it.name} ${sugTue(it.id).suggestion} → ${S.plan[it.id]}${S.planReason[it.id] ? ' (' + FF.REASONS.find(x => x.id === S.planReason[it.id]).label + ')' : ''}`).join('; ')
        : 'No changes: the chief accepted every suggestion.'}</div>`;
    }
    const todo = [missing ? `tap a reason for ${missing} big change${missing > 1 ? 's' : ''}` : '', waiting ? `wait for the store manager's OK on ${waiting}` : ''].filter(Boolean).join(', and ');
    h += `<div class="actions"><button class="btn green" data-act="planConfirm" ${todo ? 'disabled' : ''}>Confirm plan</button>
      ${todo ? `<span class="small muted">First ${todo}.</span>` : '<span class="small muted">About 2 minutes for the chief.</span>'}</div>`;
    return h;
  }

  function discLabel(d, it) { return d === 0 ? 'No discount' : `${d * 100}% off → ${yen(it.price * (1 - d))}`; }

  function countHTML(t) {
    const last = t === '20:00';
    if (last) ensureC2(); else ensureC1();
    const counts = last ? S.c2 : S.c1;
    const applied = last ? S.a2 : S.a1;
    const wait = last ? S.w2 : S.w1;
    let h = `<h2>${last ? 'Last hour · 20:00' : "Count what's left · 18:30"}</h2>
      <p class="lead detail">Count the packs on the shelf (the app can't see them). FreshFlow suggests a price; you tap <b>Apply</b>. Never above the normal price, never below 50% off${last ? ' (50% only in the last hour)' : ''}. </p>
      <div class="wx-bar"><span>Today's forecast: <b>${todayRainForecast() ? '🌧️ rain' : '☀️ dry'}</b><span class="detail"> (tonight's numbers were planned for it)</span></span>
        <span>Weather now:</span>${Object.keys(WX).filter(k => todayRainForecast() || k !== 'asForecast').map(k =>
          `<button class="pill-in ${wxNow() === k ? 'on' : ''}" data-act="wxNow" data-v="${k}" title="Key R">${WX[k].label}</button>`).join('')}</div>`;
    h += '<div class="rows">' + FF.ITEMS.map(it => {
      const left = counts[it.id];
      const minD = last && S.a1[it.id] ? S.a1[it.id].d : 0;
      const m = FF.markdown(it.id, { left, forecast: todayForecast(it.id) * wNow(), time: t, minDiscount: minD });
      const a = applied[it.id];
      const w = !a && wait[it.id];
      const res = TODAY_RESERVED[it.id];
      let r = `<div class="row count-row ${a ? 'done' : w ? 'need' : ''}">${itemCell(it)}
        <div><div class="small" style="font-weight:700;margin-bottom:3px">You counted:</div><span class="stepper"><button data-act="count" data-id="${it.id}" data-v="-1" aria-label="less">−</button><span>${left}</span><button data-act="count" data-id="${it.id}" data-v="1" aria-label="more">+</button></span>
          <div class="small muted" style="white-space:nowrap">tap +/− to fix</div></div>
        <div class="why">Will still sell at full price by 21:00: about <b>${Math.round(m.expected)}</b>${left <= Math.round(m.expected) ? ', enough buyers.' : `, so ${left - Math.round(m.expected)} would be left over.`}
          · <button class="linkish" data-act="mdOpen" data-id="${it.id}">${S.mdOpen === it.id ? 'hide' : 'how we chose'}</button>
          ${res ? `<br><span class="muted">+${res} reserved on the pickup shelf (not counted, never discounted)</span>` : ''}</div>
        <div>`;
      if (a) {
        r += `<div class="sugg">${a.d === 0 ? 'No discount' : `${a.d * 100}% off`}</div>
          <div class="small">${a.by === 'changed' ? `<span class="tag yellow">changed · ${a.reason}${a.ok ? ' · chief OK' : ''}</span>` : a.declined ? '<span class="tag green">suggestion kept (chief said no)</span>' : '<span class="tag green">applied</span>'}
          <button class="linkish" data-act="mdUndo" data-id="${it.id}">undo</button></div>`;
      } else if (w) {
        r += `<div class="sugg" style="font-size:16px">⏳ ${w.d * 100}% off asked</div>
          <div class="small muted">${SIGNED_IN.worker.split(' (')[0]}: “${w.reason}”. Much deeper than suggested, so the chief must OK it (sent to the chief's phone).</div>
          <div style="display:flex;gap:6px;margin-top:4px"><button class="btn green" data-act="mdApprove" data-id="${it.id}">✓ Chief approves</button>
          <button class="btn light" data-act="mdDecline" data-id="${it.id}">✗ Keep suggestion</button></div>`;
      } else {
        r += `<div class="sugg">${discLabel(m.best.d, it)}</div>
          <div style="display:flex;gap:6px;margin-top:4px"><button class="btn green" data-act="mdApply" data-id="${it.id}" data-v="${m.best.d}">Apply</button>
          <button class="btn light" data-act="mdChange" data-id="${it.id}">Change</button></div>`;
      }
      r += '</div>';
      if (S.mdOpen === it.id) {
        const pend = S.pend && S.pend.id === it.id ? S.pend.d : null;
        r += `<div class="disc-opts"><span class="small"><b>Pick a price:</b></span>` + m.options.map(o =>
          `<button class="chip ${pend === o.d ? 'on' : ''}" data-act="mdPick" data-id="${it.id}" data-v="${o.d}">${discLabel(o.d, it)}${o.d === m.best.d ? ' ★' : ''}</button>`).join('');
        if (pend != null && pend !== m.best.d) {
          r += `<span class="small" style="margin-left:8px;color:#8a5c00;font-weight:700">Why? (one tap)${bigPrice(pend, m.best.d) ? ' · much deeper than suggested, so the chief will be asked to OK it' : ''}</span>` +
            MD_REASONS.map(x => `<button class="chip" data-act="mdReason" data-id="${it.id}" data-v="${x}">${x}</button>`).join('');
        }
        r += `</div><div class="vtable"><table><tr><th>Price</th><th>Sold by 21:00</th><th>Binned</th><th>Money left by closing*</th></tr>` +
          m.options.map(o => `<tr class="${o.d === m.best.d ? 'best' : ''}"><td>${discLabel(o.d, it)}</td><td>${o.sold.toFixed(1)}</td><td>${o.binned.toFixed(1)}</td><td>${yen(o.value)}</td></tr>`).join('') +
          `</table><div class="small muted" style="margin-top:4px">*Sales − cost of binning (¥95/kg) − a cost for teaching shoppers to wait. The highest wins.<br>
            "Sold by 21:00" uses a guess: 20% off sells 1.4× more, 30% 1.7×, 50% (last hour only) 2.3×. Every store's prices and weigh-ins measure the real number, so this gets better as more stores join.</div></div>`;
      }
      return r + '</div>';
    }).join('') + '</div>';
    const waiting = FF.ITEMS.filter(it => !applied[it.id] && wait[it.id]).length;
    const pending = FF.ITEMS.filter(it => !applied[it.id] && !wait[it.id]).length;
    const changed = FF.ITEMS.filter(it => applied[it.id] && applied[it.id].by === 'changed').length;
    const note = [pending ? `${pending} item${pending > 1 ? 's' : ''} to price` : '', waiting ? `${waiting} waiting for the chief's OK` : ''].filter(Boolean).join(' · ');
    h += `<div class="actions"><button class="btn green" data-act="mdApplyAll" ${pending ? '' : 'disabled'}>Apply all suggestions</button>
      <span class="small muted">${note || (changed ? `✅ All priced. ${changed} change${changed > 1 ? 's' : ''} recorded with a reason.` : '✅ All priced. The worker only followed the screen.')}</span></div>`;
    return h;
  }

  function scoreHTML(compact) {
    const sc = FF.scorecard(S.seed);
    return `<div class="score"><h3>Chief vs suggestion: who was closer? (last 12 weeks, ${sc.reduce((a, x) => a + x.n, 0)} changes)</h3>
      <table><tr><th>Reason the chief gave</th><th>Changes</th><th>Chief closer</th>${compact ? '' : '<th>What FreshFlow does</th>'}</tr>` +
      sc.map(x => `<tr><td>${x.emoji} ${x.label}</td><td>${x.n}</td>
        <td><span class="bar ${x.chiefShare < 0.5 ? 'low' : ''}"><i style="width:${pct(x.chiefShare)}"></i></span>${pct(x.chiefShare)}</td>
        ${compact ? '' : `<td class="small">${x.chiefShare >= 0.5 ? 'Learns from the chief: adds this to the forecast' : 'Shows the chief: the suggestion is usually closer'}</td>`}</tr>`).join('') +
      `</table></div>`;
  }

  function closeHTML() {
    ensureBinned();
    const R = getReplay();
    const kgTonight = FF.ITEMS.reduce((a, it) => a + S.binned[it.id] * it.kg, 0);
    const yenTonight = FF.ITEMS.reduce((a, it) => a + lostYen(it, S.binned[it.id]), 0);
    const days = R.weeks * 7;
    let h = `<h2>Closing · weigh what's binned</h2>
      <p class="lead">One tap per item. Tomorrow's plan learns from it.</p>`;
    h += '<div class="rows">' + FF.ITEMS.map(it => `<div class="row close-row">${itemCell(it)}
      <div><span class="stepper"><button data-act="bin" data-id="${it.id}" data-v="-1" aria-label="less">−</button><span>${S.binned[it.id]}</span><button data-act="bin" data-id="${it.id}" data-v="1" aria-label="more">+</button></span></div>
      <div class="why">${(S.binned[it.id] * it.kg).toFixed(1)} kg${S.binned[it.id] ? ` · ${yen(lostYen(it, S.binned[it.id]))} lost (food cost + waste fee)` : ''}</div></div>`).join('') + '</div>';
    h += `<div class="summary">
      <div class="stat"><div class="k">Tonight (these 8 items)</div><div class="v">${kgTonight.toFixed(1)} kg</div><div class="d">${yen(yenTonight)} lost · example night</div></div>
      <div class="stat"><div class="k">Average night, today's way</div><div class="v">${(R.old.total.binnedKg / days).toFixed(1)} kg</div><div class="d">simulated, same 8 items</div></div>
      <div class="stat"><div class="k">Average night, FreshFlow</div><div class="v">${(R.ff.total.binnedKg / days).toFixed(1)} kg</div><div class="d">simulated, ${cut(R.wasteCut)}</div></div></div>`;
    if (S.closeConfirmed) {
      const binnedItems = FF.ITEMS.filter(it => S.binned[it.id] > 0);
      const changes = FF.ITEMS.filter(it => S.plan[it.id] != null);
      h += `<div class="banner green">✅ <b>Weigh-in saved.</b> What happens with it:<ul style="margin:6px 0 0;padding-left:20px;line-height:1.6">
        ${AI ? AI.learnHTML(S) : ''}
        <li><b>Tomorrow's plans learn:</b> tonight's full-price sales join the "last 4 Mondays". ${binnedItems.length
          ? binnedItems.map(it => `${it.name} (${S.binned[it.id]} binned)`).join(', ') + ' were over-cooked, so next Monday FreshFlow suggests a little less.'
          : 'Nothing was binned, so next Monday keeps the same level.'}</li>
        <li><b>Chief vs suggestion:</b> ${changes.length
          ? changes.map(it => `tomorrow night we check ${it.name}: chief ${S.plan[it.id]} vs suggestion ${sugTue(it.id).suggestion}`).join('; ') + '. The result joins the scorecard below.'
          : 'the chief accepted every suggestion today, so there is nothing to check.'}</li>
        <li><b>Every FreshFlow store:</b> tonight's prices and what sold after them help measure how much a discount or rain really changes sales.</li>
        <li><b>Manager dashboard:</b> tonight adds ${kgTonight.toFixed(1)} kg and ${yen(yenTonight)} to the store's waste record, compared with control stores.</li></ul></div>`;
    } else {
      h += `<div class="actions" style="margin-top:0;margin-bottom:14px"><button class="btn green" data-act="closeSave">Save weigh-in</button>
        <span class="small muted">About 2 minutes. This is what lets tomorrow's plan learn.</span></div>`;
    }
    h += `<div class="detail">${scoreHTML(true)}</div>`;
    return h;
  }

  function flywheelHTML() {
    const box = (pos, title, body, demo) => `<div class="fw-box fw-${pos}"><b>${title}</b><span>${body}</span>${demo ? `<em>In this demo: ${demo}</em>` : ''}</div>`;
    return `<h3 style="margin-top:22px">Our flywheel · power source: data</h3>
      <div class="fw">
        ${box('top', '🏪 More stores', 'Each store that joins adds its data', '')}
        <div class="fw-arrow tr">↘</div>
        ${box('right', '📥 More data', 'Pre-orders, 18:30 counts, weigh-ins, one-tap reasons', '11:00 → Close screens')}
        <div class="fw-arrow br">↙</div>
        ${box('bottom', '🧮 Better plans and prices', RULES ? 'Today\'s guesses (20% off sells 1.4×, 30% of pre-orders are new shoppers) get measured; rain and event factors re-learn each night' : 'Today\'s guesses (20% off sells 1.4×, rain −12%, events +25%) get measured instead', '"how we chose", scorecards')}
        <div class="fw-arrow bl">↖</div>
        ${box('left', '💴 Bigger savings', 'Less food binned, fewer discounts. Proof that sells the next store (lower CAC)', 'the replay above')}
        <div class="fw-arrow tl">↗</div>
        <div class="fw-center">FreshFlow</div>
      </div>
      <div class="banner yellow" style="margin-top:10px">📍 <b>You are here: the first push.</b> One store gets value from day one, alone: no other store or marketplace needed. We onboard the 5 pilot stores by hand. Each new store then starts with numbers the others already measured.</div>`;
  }

  function peopleHTML() {
    const ppl = FF.people(S.seed);
    const label = x => (FF.REASONS.find(r => r.id === x) || { label: x }).label;
    return `<div class="score detail" style="margin-top:18px"><h3>Who changed the suggestion? (last 12 weeks, by person)</h3>
      <table><tr><th>Person</th><th>Changes</th><th>Turned out better</th><th>Pattern</th><th>Next step</th></tr>` +
      ppl.map(p => {
        const bad = p.share < 0.4;
        const pattern = p.kind === 'plan'
          ? `cooks ${p.avgDir >= 0 ? '+' : ''}${Math.round(p.avgDir * 100)}% · mostly “${label(p.topReason)}”`
          : `${p.avgDir >= 0 ? '+' : ''}${Math.round(p.avgDir * 100)} pts deeper · ${signedYen(p.yen)}`;
        return `<tr><td><b>${p.name}</b><div class="small muted">${p.kind === 'plan' ? 'changes the plan' : 'changes the price'}</div></td><td>${p.n}</td>
          <td><span class="bar ${p.share < 0.5 ? 'low' : ''}"><i style="width:${pct(p.share)}"></i></span>${pct(p.share)}</td>
          <td class="small">${pattern}</td>
          <td class="small">${bad ? '⚠️ Coaching chat' : p.share >= 0.6 ? '👍 FreshFlow learns from it' : 'Keep watching'}</td></tr>`;
      }).join('') +
      `</table><div class="small muted" style="margin-top:4px">Simulated example. Chief A plans weekdays, Sub-chief B weekends; Staff C and D are part-time evening staff. Every change is saved with who, what, why and what really sold. Used for coaching and for teaching FreshFlow, not for blame. Big changes already need a second person's OK.</div></div>`;
  }

  // ---------- Manager ----------
  function renderManager() {
    const R = getReplay();
    const o = R.old.total, f = R.ff.total;
    $('#manager').innerHTML = `
      <div class="panel">
        <h2>12 weeks: today's way vs FreshFlow</h2>
        <p class="lead">One store, its top 8 deli items, the <b>same random demand</b> for both. Only the way of working changes.</p>
        <div class="kpis">
          <div class="kpi"><div class="k">Food binned</div><div class="v">${cut(R.wasteCut)}</div><div class="d">${o.binnedKg.toFixed(0)} kg → ${f.binnedKg.toFixed(0)} kg</div></div>
          <div class="kpi"><div class="k">Discounts given</div><div class="v">${cut(R.markdownCut)}</div><div class="d">${yen(o.markdownYen)} → ${yen(f.markdownYen)}</div></div>
          <div class="kpi"><div class="k">Sold out before 18:30</div><div class="v">${pct(f.soldOutRate)}</div><div class="d">today's way: ${pct(o.soldOutRate)} ${f.soldOutRate <= o.soldOutRate ? '(no worse ✅)' : '(worse ⚠️: raise the safety buffer)'}</div></div>
          <div class="kpi"><div class="k">Extra profit</div><div class="v">${signedYen(R.gain)}</div><div class="d">sales − food cost − waste fees</div></div>
        </div>
        <h3>Food binned each week (kg)</h3>
        <canvas id="chart" width="900" height="260"></canvas>
        <div class="legend"><span><i style="background:#c9c4b5"></i>Today's way (spreadsheet + gut, half price at 20:00)</span><span><i style="background:#1f7a52"></i>FreshFlow</span></div>
        <div class="actions"><button class="btn light" data-act="reseed">Run another 12 weeks (new random demand)</button>
          <span class="small muted">Waste today's way: ${pct(o.wasteRate, 1)} of sales (case: 4.6% average, 3.2–6.3% by chief) · discounts ${pct(o.markdownRate, 1)} (case: 7.9%)</span></div>
        <div class="foot">Simulation for the demo, not a result. Demand is random but tuned to the case (Exh. 5, 7). Assumptions: ${RULES ? 'this 12-week replay uses its own simple demand model (rain −12%, events +25%), separate from the plan screen\'s learned factors; ' : 'rain −12%, events +25%, '}food cost 52% of price (48% margin, Exh. 7), waste fee ¥95/kg (Exh. 8). Lost sales from cooking less are already inside "extra profit". The pilot measures the real numbers against control stores.</div>
        ${flywheelHTML()}
      </div>
      <div class="panel">
        <h2>How FreshFlow thinks</h2>
        <p class="lead">Data in → suggestion → <b>a person decides</b> → we learn who was right.</p>
        <div class="rows" style="margin-bottom:16px">
          <div class="row board-row"><div class="item">📥 Data in</div><div class="why">12 months of daily item sales (Exh. 9) · weekday · weather forecast · local events · pre-orders · 18:30 count · closing weigh-in · the chief's one-tap reasons</div></div>
          <div class="row board-row"><div class="item">🧮 Suggestion</div><div class="why">${AI
            ? 'Tomorrow: a multiple linear regression trained on 12 months of sales (weekday, weather, temperature, events, holidays) + pre-orders; the AI reads the chief\'s notes. See 🧠 Data &amp; AI.'
            : 'Tomorrow: last 4 same weekdays at full price × weather × events + pre-orders.'} Tonight: the price that leaves the most money by closing.</div></div>
          <div class="row board-row"><div class="item">👩‍🍳 Person decides</div><div class="why">The chief sets tomorrow's number; the worker taps Apply. A change asks for one tap: why. A very big change also needs a second person's OK.</div></div>
          <div class="row board-row"><div class="item">📈 Learn</div><div class="why">Each night we check who was closer. Good local knowledge goes into the forecast; habits that add waste are shown to the chief.</div></div>
        </div>
        ${scoreHTML(false)}
        ${peopleHTML()}
      </div>`;
    drawChart(R);
  }

  function drawChart(R) {
    const c = $('#chart');
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const W = c.clientWidth, H = c.clientHeight;
    c.width = W * dpr; c.height = H * dpr;
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    const pad = { l: 36, r: 8, t: 10, b: 26 };
    const max = Math.max(...R.old.weekly.map(w => w.binnedKg), ...R.ff.weekly.map(w => w.binnedKg)) * 1.1;
    const n = R.weeks, slot = (W - pad.l - pad.r) / n, bw = slot * 0.34;
    g.font = '12px Segoe UI, sans-serif';
    g.fillStyle = '#6f7d76'; g.strokeStyle = '#e3e0d6';
    for (let k = 0; k <= 4; k++) {
      const v = (max / 4) * k, y = H - pad.b - (v / max) * (H - pad.t - pad.b);
      g.beginPath(); g.moveTo(pad.l, y); g.lineTo(W - pad.r, y); g.stroke();
      g.fillText(v.toFixed(0), 4, y + 4);
    }
    for (let i = 0; i < n; i++) {
      const x = pad.l + i * slot + slot * 0.14;
      const ho = (R.old.weekly[i].binnedKg / max) * (H - pad.t - pad.b);
      const hf = (R.ff.weekly[i].binnedKg / max) * (H - pad.t - pad.b);
      g.fillStyle = '#c9c4b5'; g.fillRect(x, H - pad.b - ho, bw, ho);
      g.fillStyle = '#1f7a52'; g.fillRect(x + bw + 3, H - pad.b - hf, bw, hf);
      g.fillStyle = '#6f7d76'; g.fillText('W' + (i + 1), x + 2, H - 8);
    }
  }

  // ---------- Caption (for the presenter) ----------
  const CAPTIONS = {
    '11:00': ['A shopper pre-orders tomorrow\'s bento on their phone. The chief\'s tablet sees it at once.', 'Tap Reserve on the phone'],
    '14:00': ['Pre-orders for tomorrow close. The chief knows real demand before planning.', 'New orders now go to Wednesday'],
    '18:00': ['The chief plans tomorrow. FreshFlow suggests; the chief decides.', RULES ? 'Scene S1: Karaage 43 → tap + five times (48) → ＋ add a reason → 🏫 Local event' : AI ? 'Try: tap the 🏫 sports-day example → 🤖 the AI reads it → ✓ Use in plan' : 'Try: Karaage +10 for a sports day → tap 🏫 Local event'],
    '18:30': ['One worker counts what\'s left. The tablet suggests a price; the worker taps Apply.', 'Scene S1: tap "⛈️ heavier rain than forecast" → Karaage 20% off (S2: as forecast → no discount)'],
    '20:00': ['Last hour: a deeper discount is allowed, never below 50% off.', 'Apply all suggestions'],
    'Close': ['Weigh what\'s binned. Tomorrow\'s plan learns, and the chief sees who was right.', 'Tap a food name to see its 12 months of data'],
  };
  function renderCaption() {
    if (S.view === 'data') {
      $('#caption').innerHTML = `<span class="t">🧠</span><span>12 months of (simulated) sales → a regression the judges can check → tested on weeks it never saw.</span><span class="tip">Keys: 1–5 steps · M manager · D data · I details</span>`;
      return;
    }
    if (S.view === 'manager') {
      $('#caption').innerHTML = `<span class="t">📊</span><span>Same demand, two ways of working: what changes over 12 weeks.</span><span class="tip">Keys: 1–5 steps · D data &amp; AI</span>`;
      return;
    }
    const [text, tip] = CAPTIONS[S.clock];
    $('#caption').innerHTML = `<span class="t">Step ${stepOf(S.clock) + 1}/5</span><span>${text}</span><span class="tip">👉 ${tip} · keys 1–5 · I details</span>`;
  }

  function render() {
    document.body.classList.toggle('simple', !S.details);
    renderHeader();
    if (S.view === 'data' && !AI) S.view = 'store';
    const store = S.view === 'store';
    $('#store').hidden = !store;
    $('#manager').hidden = S.view !== 'manager';
    if ($('#data')) $('#data').hidden = S.view !== 'data';
    if (store) { renderPhone(); renderTablet(); } else if (S.view === 'data') AI.renderData($('#data'), S); else renderManager();
    renderCaption();
    renderItemPanel();
    save();
  }

  function renderItemPanel() {
    const el = $('#item-panel');
    if (!el) return;
    if (!IT || !S.itemOpen || !FF.byId[S.itemOpen]) { S.itemOpen = null; el.hidden = true; el.innerHTML = ''; return; }
    const id = S.itemOpen;
    el.innerHTML = IT.render(id, S, { sug: sugTue(id), preorders: preordersTue(id), chosen: S.plan[id], reason: S.planReason[id],
      todayForecast: todayForecast(id), step: stepOf(S.clock), view: S.view });
    el.hidden = false;
  }

  // ---------- Actions ----------
  const act = {
    clock: (_, v) => { S.clock = v; S.lastOrder = null; S.mdOpen = null; S.pend = null; },
    step: (_, v) => {
      const st = STEPS[Number(v)];
      if (!st) return;
      if (!st.clocks.includes(S.clock)) act.clock(null, st.clocks[0]);
      S.view = 'store'; S.itemOpen = null;
    },
    itemOpen: id => { S.itemOpen = id; },
    itemClose: () => { S.itemOpen = null; },
    rainNow: () => { const ks = Object.keys(WX).filter(k => todayRainForecast() || k !== 'asForecast'); act.wxNow(null, ks[(ks.indexOf(wxNow()) + 1) % ks.length]); },
    wxNow: (_, v) => { if (!WX[v]) return; S.wxNow = v; S.rainNow = v !== 'dry'; },
    rainTomorrow: () => { S.rainTomorrow = !S.rainTomorrow; S.planConfirmed = false; },
    view: (_, v) => { S.view = v; },
    details: () => { S.details = !S.details; },
    reset: () => { if (confirm('Reset the demo to the start?')) { localStorage.removeItem(KEY); S = fresh(); if (AI) AI.init(aiCtx); } },
    cart: (id, v) => { S.cart[id] = Math.max(1, Math.min(9, (S.cart[id] || 1) + Number(v))); },
    reserve: (id, v) => {
      const qty = S.cart[id] || 1;
      S.orders.push({ id, qty, day: v, code: 12 + S.orders.length });
      S.lastOrder = S.orders.length - 1;
      S.cart[id] = 1;
      if (v === 'Tue') S.planConfirmed = false;
    },
    plan: (id, v) => {
      const sg = sugTue(id).suggestion;
      const cur = S.plan[id] != null ? S.plan[id] : sg;
      const next = Math.max(0, cur + Number(v));
      if (next === sg) { delete S.plan[id]; delete S.planReason[id]; } else S.plan[id] = next;
      delete S.planOk[id];
      if (next === sg) delete S.planReason[id]; // a small change keeps its optional reason
      S.planConfirmed = false;
    },
    planUndo: id => { delete S.plan[id]; delete S.planReason[id]; delete S.planOk[id]; S.planConfirmed = false; },
    planOk: id => { S.planOk[id] = true; },
    planReason: (id, v) => { S.planReason[id] = v; S.planConfirmed = false; },
    planOpen: id => { S.planOpen = S.planOpen === id ? null : id; },
    reasonOpen: id => { S.reasonOpen = id; },
    planConfirm: () => { S.planConfirmed = true; },
    count: (id, v) => {
      const last = S.clock === '20:00';
      const c = last ? S.c2 : S.c1;
      c[id] = Math.max(0, c[id] + Number(v));
      delete (last ? S.a2 : S.a1)[id];
      delete (last ? S.w2 : S.w1)[id];
      if (S.pend && S.pend.id === id) S.pend = null;
      if (!last) { S.c2 = null; S.a2 = {}; S.w2 = {}; }
      S.binned = null;
    },
    mdOpen: id => { S.mdOpen = S.mdOpen === id ? null : id; S.pend = null; },
    mdChange: id => { S.mdOpen = id; S.pend = null; },
    mdApply: (id, v) => { applyMd(id, Number(v), 'suggested'); },
    mdPick: (id, v) => {
      const d = Number(v);
      if (d === mdFor(id, S.clock).best.d) applyMd(id, d, 'suggested'); else S.pend = { id, d };
    },
    mdReason: (id, v) => {
      if (!S.pend || S.pend.id !== id) return;
      const d = S.pend.d;
      if (bigPrice(d, mdFor(id, S.clock).best.d)) {
        const last = S.clock === '20:00';
        delete (last ? S.a2 : S.a1)[id];        // a new request replaces the price applied before
        (last ? S.w2 : S.w1)[id] = { d, reason: v };
        S.pend = null; S.mdOpen = null;
        if (!last) { S.c2 = null; S.a2 = {}; S.w2 = {}; }
        S.binned = null;
      } else applyMd(id, d, 'changed', v);
    },
    mdApprove: id => { const w = (S.clock === '20:00' ? S.w2 : S.w1)[id]; if (w) applyMd(id, w.d, 'changed', w.reason, { ok: true }); },
    mdDecline: id => { applyMd(id, mdFor(id, S.clock).best.d, 'suggested', undefined, { declined: true }); },
    mdUndo: id => { delete (S.clock === '20:00' ? S.a2 : S.a1)[id]; if (S.clock === '18:30') { S.c2 = null; S.a2 = {}; S.w2 = {}; } S.binned = null; },
    mdApplyAll: () => {
      const t = S.clock, last = t === '20:00';
      const a = last ? S.a2 : S.a1, w = last ? S.w2 : S.w1;
      for (const it of FF.ITEMS) {
        if (a[it.id] || w[it.id]) continue;   // items waiting for the chief keep waiting
        a[it.id] = { d: mdFor(it.id, t).best.d, by: 'suggested' };
      }
      if (S.pend && a[S.pend.id]) S.pend = null;
      if (!last) { S.c2 = null; S.a2 = {}; S.w2 = {}; }
      S.binned = null;
    },
    bin: (id, v) => { S.binned[id] = Math.max(0, S.binned[id] + Number(v)); S.closeConfirmed = false; },
    closeSave: () => { S.closeConfirmed = true; if (AI) AI.learnFromNight(S); },
    reseed: () => { S.replaySeed += 1; },
  };
  const aiCtx = { getS: () => S, render: () => render() };
  if (AI) { Object.assign(act, AI.actions); AI.init(aiCtx); }
  function applyMd(id, d, by, reason, extra) {
    const last = S.clock === '20:00';
    (last ? S.a2 : S.a1)[id] = { d, by, reason, ...(extra || {}) };
    delete (last ? S.w2 : S.w1)[id];
    S.pend = null; S.mdOpen = null;
    if (!last) { S.c2 = null; S.a2 = {}; S.w2 = {}; }
    S.binned = null;
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = act[el.dataset.act];
    if (!fn) return;
    fn(el.dataset.id, el.dataset.v);
    render();
  });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && /^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)) return; // typing a note is not a shortcut
    const k = e.key.toLowerCase();
    if (k === 'escape') { if (!S.itemOpen) return; act.itemClose(); }
    else if (k >= '1' && k <= '5') act.step(null, Number(k) - 1);
    else if (k === 'r') act.rainNow();
    else if (k === 'f') act.rainTomorrow();
    else if (k === 'i') act.details();
    else if (k === 'm') act.view(null, 'manager');
    else if (k === 's') act.view(null, 'store');
    else if (k === 'd' && AI) act.view(null, 'data');
    else return;
    render();
  });
  window.addEventListener('resize', () => { if (S.view === 'manager') drawChart(getReplay()); });

  render();
})();
