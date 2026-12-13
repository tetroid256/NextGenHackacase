// FreshFlow — UI layer. Classic script, no build step, no dependencies.
(function () {
  'use strict';

  var FF = globalThis.FF;
  var E = FF.engine;
  var P = FF.params;
  var ITEMS = FF.ITEMS;
  var REASONS = FF.REASONS;
  var WL = FF.WEATHER_LABEL;
  var WI = FF.WEATHER_ICON;

  var world = FF.mock.buildWorld(P.seed);
  var demoData = FF.mock.buildDemo(world);
  var replay = FF.mock.runReplay(world, P);

  var itemById = {};
  ITEMS.forEach(function (it) { itemById[it.id] = it; });

  var state = {
    screen: 'A',
    plan: [],
    counts: {},
    reasonPicker: null,
    shared: false,
    actualWeather: demoData.actualToday,
    round: 1,
    applied: null,
    appliedRound: null,
    firstRates: null,
    mdOverrides: {},
    highlight: null,
    demo: null,
  };

  var demoTimer = null;
  var toastTimer = null;

  // ---------------------------------------------------------------- helpers

  function $(sel) { return document.querySelector(sel); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function planRow(id) {
    for (var i = 0; i < state.plan.length; i++) {
      if (state.plan[i].itemId === id) return state.plan[i];
    }
    return null;
  }

  function sum(arr, f) {
    var t = 0;
    arr.forEach(function (x) { t += f(x); });
    return t;
  }

  function pct(x, d) { return (x * 100).toFixed(d === undefined ? 1 : d) + '%'; }

  function toast(msg, kind) {
    var el = $('#toast');
    el.textContent = msg;
    el.className = 'toast show' + (kind ? ' ' + kind : '');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = 'toast'; }, 3400);
  }

  function openModal(html) {
    var m = $('#modal');
    m.innerHTML = '<div class="modal-card">' + html + '</div>';
    m.classList.remove('hidden');
  }

  function closeModal() {
    var m = $('#modal');
    m.classList.add('hidden');
    m.innerHTML = '';
  }

  function weatherPill(w) {
    return '<span class="weather-pill">' + WI[w] + ' ' + WL[w] + '</span>';
  }

  // ---------------------------------------------------------------- state

  function resetPlanState() {
    state.plan = demoData.plan.map(function (r) {
      return {
        itemId: r.itemId,
        avg4: r.avg4,
        preorders: r.preorders,
        usual: r.usual,
        suggested: r.suggested,
        final: r.suggested,
        reason: null,
        changed: false,
      };
    });
    state.reasonPicker = null;
    state.shared = false;
  }

  function resetAll() {
    resetPlanState();
    state.counts = Object.assign({}, demoData.counts);
    state.round = 1;
    state.actualWeather = demoData.actualToday;
    state.applied = null;
    state.appliedRound = null;
    state.firstRates = null;
    state.mdOverrides = {};
    state.highlight = null;
    state.screen = 'A';
  }

  // ---------------------------------------------------------------- screen A

  function screenA() {
    var d = demoData;
    var rows = state.plan.map(function (row) {
      var item = itemById[row.itemId];
      var delta = row.final - row.suggested;
      var ratio = row.suggested ? delta / row.suggested : 0;
      var need = E.needsReason(row.suggested, row.final);
      var deltaTxt = delta === 0
        ? 'as suggested'
        : (delta > 0 ? '+' : '') + delta + ' (' + (ratio > 0 ? '+' : '') + Math.round(ratio * 100) + '%)';
      var deltaCls = delta > 0 ? 'up' : delta < 0 ? 'down' : '';
      var reason;
      if (row.reason) {
        var r = REASONS.filter(function (x) { return x.id === row.reason; })[0];
        reason = '<span class="chip mini active">' + (r ? r.emoji + ' ' + esc(r.label) : esc(row.reason)) + '</span>';
      } else if (row.final !== row.suggested) {
        reason = '<button class="chip mini' + (need ? ' req' : '') + '" data-act="openReason" data-item="' + row.itemId + '">' + (need ? 'Reason required' : 'Add reason') + '</button>';
      } else {
        reason = '<span class="muted">—</span>';
      }

      var html = ''
        + '<tr class="' + (state.highlight === row.itemId ? 'hl' : '') + '">'
        + '<td class="name">' + esc(item.name) + '<span class="item-price">' + item.price + ' yen</span></td>'
        + '<td><b>' + row.usual.toFixed(1) + '</b><span class="avg-note">4-wk avg ' + row.avg4.toFixed(1) + '</span></td>'
        + '<td>' + row.preorders + '</td>'
        + '<td class="suggest">' + row.suggested + '</td>'
        + '<td><div class="stepper">'
        + '<button data-act="planDec" data-item="' + row.itemId + '" aria-label="' + esc(item.name) + ': one pack fewer">−</button>'
        + '<span class="num">' + row.final + '</span>'
        + '<button data-act="planInc" data-item="' + row.itemId + '" aria-label="' + esc(item.name) + ': one pack more">＋</button>'
        + '</div><span class="delta ' + deltaCls + '">' + deltaTxt + '</span></td>'
        + '<td>' + reason + '</td>'
        + '</tr>';

      if (state.reasonPicker === row.itemId) {
        html += '<tr class="reason-row"><td colspan="6"><div class="reason-picker">'
          + '<div class="reason-q">Why the change? <span class="muted">One tap records it — required at ±15% or more, optional below.</span></div>'
          + '<div class="chips">'
          + REASONS.map(function (r2) {
            return '<button class="chip' + (row.reason === r2.id ? ' active' : '') + '" data-act="pickReason" data-item="' + row.itemId + '" data-reason="' + r2.id + '">' + r2.emoji + ' ' + esc(r2.label) + '</button>';
          }).join('')
          + '</div></div></td></tr>';
      }
      return html;
    }).join('');

    var totalFinal = sum(state.plan, function (r) { return r.final; });
    var totalSuggested = sum(state.plan, function (r) { return r.suggested; });
    var changes = state.plan.filter(function (r) { return r.final !== r.suggested; }).length;
    var missing = state.plan.filter(function (r) { return E.needsReason(r.suggested, r.final) && !r.reason; }).length;
    var withReason = state.plan.filter(function (r) { return !!r.reason; }).length;

    return ''
      + '<div class="screen-head">'
      + '<div><div class="eyebrow">Tomorrow&rsquo;s plan</div>'
      + '<h1 class="screen-title">Cook the right amount tomorrow.</h1>'
      + '<p class="screen-sub">Last 4 weeks of <b>full-price</b> sales &times; weather &times; events &times; pre-orders. Half-price sales never count as demand.</p></div>'
      + '<div class="head-actions">'
      + '<button class="btn" data-act="resetPlan">Reset</button>'
      + '<button class="btn primary" data-act="sharePlan">Record &amp; share</button>'
      + '</div></div>'

      + '<div class="banner">'
      + '<div><div class="eyebrow">Case 02 · Tomorrow</div>'
      + '<div class="banner-date">' + esc(d.tomorrowLabel) + '</div>'
      + '<div class="banner-meta"><span>' + WI[d.forecastTomorrow] + ' Forecast <b>' + WL[d.forecastTomorrow] + '</b></span>'
      + '<span>Pre-orders <b>' + sum(state.plan, function (r) { return r.preorders; }) + '</b> packs</span>'
      + '<span>' + esc(d.areaName) + '</span></div></div>'
      + '<div class="event-hint"><div class="event-icon">🎪</div><div>'
      + '<b>Area intel: ' + esc(d.eventTomorrow ? d.eventTomorrow.label : 'no events') + '</b>'
      + '<div class="hint-note">Logged yesterday by the Sakai store chief. Not in the AI&rsquo;s suggestion yet — the chief decides.</div>'
      + '</div></div></div>'

      + (state.shared
        ? '<div class="banner ok"><b>Shared.</b> Your note reached the 5 stores in the ' + esc(d.areaName) + '. <span class="badge ok">' + withReason + ' note' + (withReason === 1 ? '' : 's') + '</span></div>'
        : '')

      + '<div class="summary-row">'
      + '<div class="summary-item">AI total<b>' + totalSuggested + ' packs</b></div>'
      + '<div class="summary-item">Your total<b>' + totalFinal + ' packs</b></div>'
      + '<div class="summary-item">Changed<b>' + changes + ' items</b></div>'
      + '<div class="summary-item">Reasons<b>' + withReason + '</b></div>'
      + (missing ? '<div class="summary-item" style="color:var(--warn)">Waiting for reason<b style="color:var(--warn)">' + missing + '</b></div>' : '')
      + '</div>'

      + '<details class="explain"><summary>How the AI gets to 43 — worked example (karaage)</summary>'
      + '<div class="explain-body">'
      + '<div class="formula-line">'
      + '<span class="f-num">50.0</span><span class="f-op">&times;</span><span class="f-num">0.85</span><span class="f-tag">rain</span>'
      + '<span class="f-op">=</span><span class="f-num">42.5</span>'
      + '<span class="f-op">&rarr;</span><span class="f-note">pre-orders 3, pool: max(3, 42.5 + 3&times;0.3) = 43.4</span>'
      + '<span class="f-op">&rarr;</span><span class="f-final">43</span>'
      + '</div>'
      + '<p class="card-sub" style="margin-top:8px">Rounding is half-up (42.5 &rarr; 43). A local event would add &times;1.15. Half-price sales never enter the 4-week average.</p>'
      + '</div></details>'

      + '<div class="card"><div class="card-head">'
      + '<h2 class="card-title">Top 10 items — cooking plan</h2>'
      + '<p class="card-sub">The top 10 items are about 40% of deli sales. Rounding: half-up.</p>'
      + '</div><div class="table-wrap"><table class="plan-table">'
      + '<thead><tr><th>Item</th><th>Usual estimate</th><th>Pre-orders</th><th>AI suggests</th><th>Your call</th><th>Reason</th></tr></thead>'
      + '<tbody>' + rows + '</tbody></table></div></div>';
  }

  // ---------------------------------------------------------------- screen B

  function weatherNow() { return state.actualWeather || demoData.forecastToday; }

  function eveningModel() {
    var share = state.round === 1 ? P.shareAfter['18:30'] : P.shareAfter['20:00'];
    var wr = E.weatherRatio(demoData.forecastToday, weatherNow(), P);

    return ITEMS.map(function (item) {
      var count = state.counts[item.id] || 0;
      var remaining = count;
      var minRate = 0;
      var allowHalf = state.round === 2;
      var firstRate = 0;

      if (state.firstRates && state.firstRates[item.id] !== undefined) {
        firstRate = state.firstRates[item.id];
        minRate = firstRate;
        var D1 = demoData.usualToday[item.id] * P.shareAfter['18:30'] * wr;
        var sold1 = Math.min(count, D1 * P.lift[firstRate]);
        remaining = Math.max(0, count - sold1);
      }

      var D = demoData.usualToday[item.id] * share * wr;
      var res = E.suggestMarkdown({
        remaining: remaining,
        expectedFull: D,
        price: item.price,
        weightKg: item.weightKg,
        forecast: demoData.forecastToday,
        actual: weatherNow(),
        minRate: minRate,
        allowHalf: allowHalf,
        p: P,
      });

      var override = state.mdOverrides[item.id];
      var hasOverride = override !== undefined && override !== null;
      var chosen = hasOverride ? override : res.chosenRate;
      var chosenOpt = null;
      res.options.forEach(function (o) { if (o.rate === chosen) chosenOpt = o; });
      if (!chosenOpt) chosenOpt = res.options[0] || null;

      return {
        item: item,
        count: count,
        remaining: remaining,
        expectedFull: D,
        res: res,
        chosen: chosen,
        chosenOpt: chosenOpt,
        override: hasOverride,
        minRate: minRate,
        allowHalf: allowHalf,
        empty: remaining < 0.5,
      };
    });
  }

  function valueAt(model, rate) {
    var v = null;
    model.res.options.forEach(function (o) { if (o.rate === rate) v = o.value; });
    return v;
  }

  function screenB() {
    var model = eveningModel();
    var targets = model.filter(function (m) { return !m.empty && m.chosen > 0; });
    var expected = sum(model, function (m) { return m.empty ? 0 : (m.chosenOpt ? m.chosenOpt.value : 0); });
    var totalLeft = sum(model, function (m) { return m.remaining; });
    var appliedHere = state.applied && state.appliedRound === state.round;
    var isRound1 = state.round === 1;
    var visible = model.filter(function (m) { return isRound1 || !m.empty; });
    var skipped = model.length - visible.length;

    var cards = visible.map(function (m) {
      if (m.empty) {
        return '<div class="md-card ' + (state.highlight === m.item.id ? 'hl' : '') + '">'
          + '<div class="md-top"><div class="md-name">' + esc(m.item.name) + '</div>'
          + '<div class="md-best zero">Sold out expected<span>nothing left</span></div></div>'
          + '<div class="md-empty">No markdown needed for this item.</div></div>';
      }

      var chosenLabel = m.chosen === 0 ? 'No discount'
        : m.chosen === 0.5 ? 'Half price' : Math.round(m.chosen * 100) + '% off';
      var bestSub = m.override ? 'chief&rsquo;s call' : (m.chosen > 0 ? 'best expected value' : 'sells as-is');
      var zeroVal = valueAt(m, 0);
      var reason = m.res.reasonText;
      if (m.override) reason = 'Chief overrode the suggestion. ' + reason;

      var opts = m.res.options.map(function (o) {
        var cls = 'opt';
        if (o.rate === m.chosen) cls += ' chosen';
        if (!o.allowed) cls += ' disabled';
        if (o.rate === m.res.chosenRate) cls += ' recommended';
        var label = o.rate === 0 ? 'No discount' : (o.rate === 0.5 ? 'Half price' : Math.round(o.rate * 100) + '% off');
        var note;
        if (!o.allowed) note = isRound1 ? 'final 60 min only' : 'shallower than round 1';
        else if (o.rate === m.res.chosenRate) note = 'recommended · sell ' + Math.round(o.sold) + ' / left ' + Math.round(o.unsold);
        else note = 'sell ' + Math.round(o.sold) + ' / left ' + Math.round(o.unsold);
        return '<button class="' + cls + '" data-act="pickRate" data-item="' + m.item.id + '" data-rate="' + o.rate + '"'
          + (o.allowed ? '' : ' disabled') + ' aria-pressed="' + (o.rate === m.chosen) + '">'
          + '<span class="opt-rate">' + label + '</span>'
          + '<span class="opt-val">' + E.yen(o.value) + '</span>'
          + '<span class="opt-note">' + note + '</span>'
          + '</button>';
      }).join('');

      return ''
        + '<div class="md-card ' + (state.highlight === m.item.id ? 'hl' : '') + '">'
        + '<div class="md-top">'
        + '<div class="md-name">' + esc(m.item.name) + '<span class="muted">' + m.item.price + ' yen</span></div>'
        + '<div class="md-left">Left <div class="stepper small">'
        + '<button data-act="countDec" data-item="' + m.item.id + '" aria-label="' + esc(m.item.name) + ': one pack fewer left">−</button>'
        + '<span class="num">' + m.count + '</span>'
        + '<button data-act="countInc" data-item="' + m.item.id + '" aria-label="' + esc(m.item.name) + ': one pack more left">＋</button>'
        + '</div></div>'
        + '<div class="md-best ' + (m.chosen === 0 ? 'zero' : '') + '">' + chosenLabel + '<span>' + bestSub + '</span></div>'
        + '</div>'
        + '<div class="md-facts">'
        + '<span>Sells at full price by close <b>' + m.expectedFull.toFixed(1) + '</b> packs</span>'
        + (zeroVal !== null ? '<span>No-discount value <b>' + E.yen(zeroVal) + '</b></span>' : '')
        + '<span class="md-reason">' + esc(reason) + '</span>'
        + '</div>'
        + '<div class="md-opts">' + opts + '</div>'
        + '</div>';
    }).join('');

    return ''
      + '<div class="screen-head">'
      + '<div><div class="eyebrow">Tonight&rsquo;s markdown</div>'
      + '<h1 class="screen-title">Price what&rsquo;s left.</h1>'
      + '<p class="screen-sub">Count the leftovers at 18:30. The app compares 0 / 20 / 30 / 50% off and picks the best expected value. 50% only in the final hour; round 2 never shallower.</p></div>'
      + '<div class="head-actions">'
      + '<button class="btn" data-act="showStickers">Sticker preview</button>'
      + '<button class="btn primary" data-act="applyMarkdown">Apply markdown</button>'
      + '</div></div>'

      + (appliedHere
        ? '<div class="banner ok"><div><b>' + (state.round === 1 ? '18:30' : '20:00') + ' markdown confirmed.</b> '
          + (state.round === 1 ? 'You can review once more at 20:00.' : 'At close, log what&rsquo;s left — tomorrow learns from it.') + '</div>'
          + (state.round === 1 ? '<button class="btn" data-act="goRound2">Go to the 20:00 round</button>' : '') + '</div>'
        : '')

      + '<div class="controls">'
      + '<span class="control-label">Time</span>'
      + '<div class="seg" aria-label="Time">'
      + '<button data-act="setRound" data-round="1" class="' + (state.round === 1 ? 'active' : '') + '">18:30</button>'
      + '<button data-act="setRound" data-round="2" class="' + (state.round === 2 ? 'active' : '') + '"'
      + (!state.applied ? ' disabled title="Available after round 1 is confirmed"' : '') + '>20:00</button>'
      + '</div>'
      + '<span class="control-label">Weather (forecast: ' + WL[demoData.forecastToday] + ')</span>'
      + '<div class="seg warnseg" aria-label="Actual weather">'
      + '<button data-act="setWeather" data-weather="rain" class="' + (weatherNow() === 'rain' ? 'active' : '') + '">Rain (as forecast)</button>'
      + '<button data-act="setWeather" data-weather="heavyRain" class="' + (weatherNow() === 'heavyRain' ? 'active' : '') + '">Heavy rain (actual)</button>'
      + '</div>'
      + '<span class="weather-note">' + weatherPill(weatherNow()) + ' now ' + (state.round === 1 ? '18:30' : '20:00') + '</span>'
      + '</div>'

      + '<div class="summary-row">'
      + '<div class="summary-item">Left<b>' + Math.round(totalLeft) + ' packs</b></div>'
      + '<div class="summary-item">Discounted<b>' + targets.length + ' items</b></div>'
      + '<div class="summary-item">Expected value (incl. waste &amp; fees)<b>' + E.yen(expected) + '</b></div>'
      + '<div class="summary-item">Round<b>' + (isRound1 ? '1 · 18:30' : '2 · 20:00') + '</b></div>'
      + '</div>'

      + '<div class="note" style="margin-bottom:16px"><b>How to read it:</b> expected value = revenue from packs sold &minus; disposal &amp; fees for unsold packs &minus; a small markdown cost (&lambda;=0.25). All four options on the same scale.</div>'

      + '<div class="md-list">' + (cards || '<div class="card"><p class="muted" style="margin:0">No further markdown needed — the 18:30 pricing should sell most of it.</p></div>') + '</div>'
      + (skipped
        ? '<div class="card" style="margin-top:12px"><p class="muted" style="margin:0">' + skipped + ' items will sell out with the 18:30 markdown — no further discount needed.</p></div>'
        : '');
  }

  // ---------------------------------------------------------------- screen C

  function shortYen(v) {
    if (v >= 1e6) {
      var s = (v / 1e6).toFixed(1);
      if (s.indexOf('.') >= 0) s = s.replace(/\.0$/, '');
      return s + 'M';
    }
    if (v >= 1e3) return Math.round(v / 1e3) + 'K';
    return String(Math.round(v));
  }

  function weeklyChart() {
    var wks = replay.weeks;
    var max = 1;
    wks.forEach(function (w) { max = Math.max(max, w.todayWaste, w.ffWaste); });
    max = Math.max(10000, Math.ceil(max / 10000) * 10000);

    var W = 780, H = 280, L = 64, R = 12, T = 18, B = 40;
    var pw = W - L - R, ph = H - T - B;
    var gw = pw / wks.length;
    var bw = Math.min(18, gw * 0.28);
    var s = '';

    for (var g = 0; g <= 4; g++) {
      var val = max * g / 4;
      var y = T + ph - (val / max) * ph;
      s += '<line x1="' + L + '" y1="' + y + '" x2="' + (W - R) + '" y2="' + y + '" stroke="#e4ebe6" stroke-width="1"/>';
      s += '<text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#7b8a82">' + shortYen(val) + '</text>';
    }

    wks.forEach(function (w, i) {
      var cx = L + gw * i + gw / 2;
      var h1 = (w.todayWaste / max) * ph;
      var h2 = (w.ffWaste / max) * ph;
      s += '<rect x="' + (cx - bw - 1) + '" y="' + (T + ph - h1) + '" width="' + bw + '" height="' + h1 + '" rx="2" fill="#e2532d" opacity="0.8"/>';
      s += '<rect x="' + (cx + 1) + '" y="' + (T + ph - h2) + '" width="' + bw + '" height="' + h2 + '" rx="2" fill="#17694f"/>';
      if (i % 2 === 0) {
        s += '<text x="' + cx + '" y="' + (H - 16) + '" text-anchor="middle" font-size="11" fill="#7b8a82">W' + w.week + '</text>';
      }
    });

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Weekly waste loss, today vs FreshFlow">' + s + '</svg>';
  }

  function screenC() {
    var t = replay.today;
    var f = replay.freshflow;
    var deck = E.deckValue(P);
    var deckAnnual = E.annualFromPilot(deck, P);

    function reduce(a, b) {
      if (!a) return 0;
      return Math.round((1 - b / a) * 100);
    }

    function stat(label, a, b, note) {
      return '<div class="stat"><div class="stat-label">' + label + '</div>'
        + '<div class="stat-row"><span class="stat-today">' + a + '</span><span class="stat-arrow">→</span><span class="stat-ff">' + b + '</span></div>'
        + '<div class="stat-note good">' + note + '</div></div>';
    }

    return ''
      + '<div class="screen-head">'
      + '<div><div class="eyebrow">12-week replay</div>'
      + '<h1 class="screen-title">Same demand, two ways of running the counter.</h1>'
      + '<p class="screen-sub">The Toyonaka night from Case 02 (38 kg of waste), stretched into 12 weeks on identical demand. Every number is computed in your browser.</p></div>'
      + '<div class="head-actions"><span class="badge ok">seed ' + P.seed + '</span><span class="badge grey">5 stores · ' + replay.days + ' days</span></div>'
      + '</div>'

      + '<div class="hero-grid">'
      + '<div class="hero-card ' + (state.highlight === 'headline' ? 'hl' : '') + '">'
      + '<span class="hero-tag">Pitch formula · slide 5</span>'
      + '<div class="eyebrow">Net gain · 5 stores · 12 weeks</div>'
      + '<div class="hero-value">' + E.yen(deck) + '</div>'
      + '<div class="hero-sub">85 stores &asymp; <b>' + E.yen(deckAnnual) + ' a year</b>. Waste &minus;20%, markdown &minus;15%, half of markdowns counted, 25% cannibalisation.</div>'
      + '</div>'
      + '<div class="hero-card alt ' + (state.highlight === 'headline' ? 'hl' : '') + '">'
      + '<span class="hero-tag">Same-demand replay</span>'
      + '<div class="eyebrow">Net gain · 5 stores · 12 weeks</div>'
      + '<div class="hero-value">' + E.yen(replay.netYen) + '</div>'
      + '<div class="hero-sub">85 stores &asymp; <b>' + E.yen(replay.annual85) + ' a year</b> — the ceiling if every store executes 100%.</div>'
      + '</div></div>'

      + '<div class="grid grid-4">'
      + stat('Waste (share of sales)', E.pct(t.wasteRate, 2), E.pct(f.wasteRate, 2), '−' + reduce(t.wasteRate, f.wasteRate) + '%')
      + stat('Markdown (share of sales)', E.pct(t.markdownRate, 2), E.pct(f.markdownRate, 2), '−' + reduce(t.markdownRate, f.markdownRate) + '%')
      + stat('Staff time / day', t.staffMinutesPerDay.toFixed(1) + ' min', f.staffMinutesPerDay.toFixed(1) + ' min', '−' + reduce(t.staffMinutesPerDay, f.staffMinutesPerDay) + '%')
      + stat('Sell-outs before 18:00', String(t.soldOutBefore18Days), String(f.soldOutBefore18Days), '−' + reduce(t.soldOutBefore18Days, f.soldOutBefore18Days) + '%')
      + '</div>'

      + '<div class="card" style="margin-top:16px"><div class="card-head">'
      + '<h2 class="card-title">Weekly waste loss (5 stores total)</h2>'
      + '<p class="card-sub">Orange = today&rsquo;s way · green = FreshFlow</p></div>'
      + '<div class="chart-legend"><span><i class="legend-dot" style="background:#e2532d"></i>Today&rsquo;s way</span><span><i class="legend-dot" style="background:#17694f"></i>FreshFlow</span></div>'
      + '<div class="chart-wrap">' + weeklyChart() + '</div></div>'

      + '<div class="card"><div class="card-head">'
      + '<h2 class="card-title">The slide-5 formula, live</h2>'
      + '<p class="card-sub">The numbers from the pitch — move the sliders.</p></div>'
      + '<div class="calc-grid"><div class="calc-panel">'
      + '<div class="calc-row"><label for="calcWaste">Cut waste</label><input id="calcWaste" type="range" min="0" max="40" step="1" value="20" data-calc="1"><output id="calcWasteOut">20%</output></div>'
      + '<div class="calc-row"><label for="calcMd">Cut markdowns</label><input id="calcMd" type="range" min="0" max="40" step="1" value="15" data-calc="1"><output id="calcMdOut">15%</output></div>'
      + '<div class="calc-row"><label for="calcCann">Cannibalisation</label><input id="calcCann" type="range" min="0" max="50" step="1" value="25" data-calc="1"><output id="calcCannOut">25%</output></div>'
      + '<div class="calc-result"><span>5 stores · 12 weeks</span><b id="calcValue">—</b></div>'
      + '<div class="calc-result"><span>85 stores · 1 year</span><b id="calcAnnual">—</b></div>'
      + '<div class="calc-formula" id="calcFormula"></div>'
      + '</div><div><div class="note"><b>Why is the replay bigger?</b><br>'
      + 'The replay assumes every store and every item runs FreshFlow 100% — that&rsquo;s the ceiling. The pitch formula only counts &ldquo;waste &minus;20%, markdown &minus;15%&rdquo; — that&rsquo;s the floor. '
      + 'On stage, lead with the floor (<b>≈¥2.71M</b>) and show the replay as upside.</div>'
      + '<div class="note" style="margin-top:12px"><b>Today&rsquo;s-way baseline</b><br>'
      + 'Waste ' + E.pct(t.wasteRate, 2) + ' and markdown ' + E.pct(t.markdownRate, 2) + ' are calibrated to the case&rsquo;s levels (4.6% / 7.9%). '
      + 'FreshFlow cooks exactly as suggested, plus an 8% safety stock.</div>'
      + '<div class="note" style="margin-top:12px"><b>Go / No-go</b><br>'
      + 'The pilot expands to 25 stores only if waste falls 15%+ and all 5 stores keep using it. This replay shows waste &minus;'
      + reduce(t.wasteRate, f.wasteRate) + '% (ceiling) — the floor already clears the bar.</div>'
      + '</div></div></div>';
  }

  function updateCalc() {
    var wasteEl = $('#calcWaste');
    if (!wasteEl) return;
    var wc = Number(wasteEl.value) / 100;
    var mc = Number($('#calcMd').value) / 100;
    var cann = Number($('#calcCann').value) / 100;

    $('#calcWasteOut').textContent = Math.round(wc * 100) + '%';
    $('#calcMdOut').textContent = Math.round(mc * 100) + '%';
    $('#calcCannOut').textContent = Math.round(cann * 100) + '%';

    var waste = P.pilotWasteCost * wc;
    var md = P.pilotMarkdownYen * mc * P.markdownCountedAtHalf;
    var value = (waste + P.disposalFeeSaving + md) * (1 - cann);
    var annual = E.annualFromPilot(value, Object.assign({}, P, { cannibalisation: cann }));

    $('#calcValue').textContent = E.yen(value);
    $('#calcAnnual').textContent = E.yen(annual);
    $('#calcFormula').innerHTML = 'Waste ' + E.yen(P.pilotWasteCost) + ' × ' + pct(wc, 0)
      + ' = ' + E.yen(waste) + ' · fees ' + E.yen(P.disposalFeeSaving)
      + ' · markdown ' + E.yen(P.pilotMarkdownYen) + ' × ' + pct(mc, 0) + ' × ½ = ' + E.yen(md)
      + ' → × (1 − ' + pct(cann, 0) + ')';
  }

  // ---------------------------------------------------------------- screen T

  function fmtCheck(c) {
    if (c.actual === undefined) return '—';
    if (c.asPct) return (c.actual * 100).toFixed(2) + '%';
    if (c.yen) return '¥' + Math.round(c.actual).toLocaleString('en-US');
    return typeof c.actual === 'number' ? c.actual.toFixed(2) : String(c.actual);
  }

  function fmtExpected(c) {
    if (c.expected === undefined) return '—';
    if (c.asPct) return (c.expected * 100).toFixed(2) + '%';
    if (c.yen) return '¥' + Math.round(c.expected).toLocaleString('en-US');
    return typeof c.expected === 'number' ? c.expected.toFixed(2) : String(c.expected);
  }

  function screenT() {
    var cases = FF.knownAnswers.runAll(P);
    var r1 = FF.knownAnswers.checkR1(replay);
    var all = cases.every(function (c) { return c.pass; }) && r1.pass;

    function caseCard(c) {
      var checks = c.checks.map(function (ch) {
        return '<div class="test-check"><span class="' + (ch.pass ? 'ok' : 'bad') + '">' + (ch.pass ? '✓' : '✕') + '</span>'
          + '<span>' + esc(ch.label) + ' <span class="muted">(expected ' + esc(fmtExpected(ch)) + ')</span></span>'
          + '<b>' + esc(fmtCheck(ch)) + '</b></div>';
      }).join('');
      return '<div class="test-case"><div class="test-case-head">'
        + '<span class="test-id">' + esc(c.id) + '</span>'
        + '<span class="test-title">' + esc(c.title) + '</span>'
        + '<span class="badge ' + (c.pass ? 'ok' : 'warn') + '">' + (c.pass ? 'PASS' : 'FAIL') + '</span>'
        + '</div>' + checks + '</div>';
    }

    var groups = ['Cooking plan', 'Markdown', 'Replay'];
    var blocks = groups.map(function (g) {
      var list = cases.filter(function (c) { return c.group === g; });
      if (g === 'Replay') list = list.concat([r1]);
      if (!list.length) return '';
      return '<div class="test-group"><h2 class="card-title" style="margin-bottom:8px">' + g + '</h2>'
        + list.map(caseCard).join('') + '</div>';
    }).join('');

    return ''
      + '<div class="screen-head">'
      + '<div><div class="eyebrow">Self-test</div>'
      + '<h1 class="screen-title">Does the math check out?</h1>'
      + '<p class="screen-sub">The spec&rsquo;s known answers — C1&ndash;C4 cooking, M1&ndash;M4 markdown, S1&ndash;S2 demo scenes — plus R1, the 12-week calibration.</p></div>'
      + '<div class="head-actions"><button class="btn primary" data-act="runTests">Run again</button></div></div>'

      + '<div class="test-banner ' + (all ? 'pass' : 'fail') + '">'
      + '<div class="big">' + (all ? 'ALL CHECKS PASS' : 'CHECK FAILED') + '</div>'
      + '<div class="sub">' + (all ? 'The engine, the replay, and the demo numbers all agree.' : 'See the red rows below.') + '</div>'
      + '<span class="badge" style="margin-left:auto">' + (cases.length + 1) + ' cases</span>'
      + '</div>'

      + blocks

      + '<div class="card" style="margin-top:18px"><div class="card-head">'
      + '<h2 class="card-title">Values locked in this build</h2>'
      + '<p class="card-sub">Team-undecided items use the spec defaults (params.js)</p></div>'
      + '<table class="param-table"><tbody>'
      + '<tr><td>Pre-orders</td><td>pool (3 pre-orders → suggestion 43)</td></tr>'
      + '<tr><td>Rounding</td><td>half-up (42.5 → 43)</td></tr>'
      + '<tr><td>Waste weight</td><td>¥0 / pack</td></tr>'
      + '<tr><td>Half-price sales</td><td>not counted as demand (weight 0)</td></tr>'
      + '<tr><td>Cannibalisation</td><td>25%</td></tr>'
      + '<tr><td>Seed</td><td>' + P.seed + '</td></tr>'
      + '<tr><td>Today&rsquo;s-way calibration</td><td>error ±' + Math.round(P.todayForecastError * 100) + '% · overcook ×' + P.todayOverCook.toFixed(3) + '</td></tr>'
      + '<tr><td>FreshFlow safety stock</td><td>+' + Math.round(P.serviceBuffer * 100) + '%</td></tr>'
      + '</tbody></table></div>';
  }

  // ---------------------------------------------------------------- stickers

  function effectiveRate(m) {
    if (state.applied && state.appliedRound === state.round && state.applied[m.item.id] !== undefined) {
      return state.applied[m.item.id];
    }
    return m.chosen;
  }

  function stickerHTML() {
    var model = eveningModel();
    var rows = [];
    model.forEach(function (m) {
      var rate = effectiveRate(m);
      if (!m.empty && rate > 0) rows.push({ m: m, rate: rate });
    });

    var time = state.round === 1 ? '18:30' : '20:00';
    var body = rows.length
      ? '<div class="sticker-sheet">' + rows.map(function (r) {
        var off = r.rate === 0.5 ? 'HALF PRICE' : Math.round(r.rate * 100) + '% OFF';
        var price = Math.round(r.m.item.price * (1 - r.rate));
        return '<div class="sticker"><div class="sticker-main">'
          + '<div class="sticker-name">' + esc(r.m.item.name) + '</div>'
          + '<div class="sticker-time">' + time + ' markdown · Yamabuki Toyonaka</div>'
          + '<span class="sticker-off">' + off + '</span></div>'
          + '<div class="sticker-price"><div class="new">¥' + price + '</div><div class="old">¥' + r.m.item.price + '</div></div>'
          + '</div>';
      }).join('') + '</div>'
      : '<p class="muted">Nothing to mark down this round.</p>';

    return '<div class="modal-head"><h2 class="modal-title">Sticker preview</h2>'
      + '<span class="badge ok">' + time + ' · ' + rows.length + ' stickers</span></div>'
      + body
      + '<p class="card-sub" style="margin-top:12px">50% is for the final 60 minutes only. Round 2 is never shallower. In real use, this prints straight to the label printer.</p>'
      + '<div class="modal-actions"><button class="btn primary" data-act="print">Print</button>'
      + '<button class="btn" data-act="closeModal">Close</button></div>';
  }

  // ---------------------------------------------------------------- demo

  var DEMO_STEPS = [
    {
      screen: 'A', ms: 8000,
      title: '① Last night, 9pm · Toyonaka store',
      text: 'Tomorrow: rain. Karaage 4-week average is 50, the usual estimate is 42.5. The AI suggests 43.',
      apply: function () { state.highlight = 'karaage'; },
    },
    {
      screen: 'A', ms: 8000,
      title: '② The chief knows something',
      text: 'Tomorrow is the elementary school sports day. The chief sets 48 (+5) — one tap records why.',
      apply: function () {
        var r = planRow('karaage');
        r.final = 48;
        r.changed = true;
        state.reasonPicker = 'karaage';
        state.shared = false;
        state.highlight = 'karaage';
      },
    },
    {
      screen: 'A', ms: 6500,
      title: '③ One-tap reason',
      text: 'Just tap "Local event". That one note reaches all 5 stores in the area tomorrow.',
      apply: function () {
        pickReasonSilent('karaage', 'localEvent');
        state.highlight = 'karaage';
      },
    },
    {
      screen: 'A', ms: 5500,
      title: '④ Record & share',
      text: 'Sharing is one tap. Nearby stores get ahead of the same event.',
      apply: function () {
        state.shared = true;
        state.highlight = null;
      },
    },
    {
      screen: 'B', ms: 8500,
      title: '⑤ Next day, 18:30 · markdown time',
      text: '10 packs of karaage left. Forecast: rain. As forecast, they still sell at full price — no markdown.',
      apply: function () {
        state.round = 1;
        state.actualWeather = 'rain';
        state.applied = null;
        state.appliedRound = null;
        state.firstRates = null;
        state.mdOverrides = {};
        state.highlight = 'karaage';
      },
    },
    {
      screen: 'B', ms: 10000,
      title: '⑥ Actual: heavy rain',
      text: 'Fewer customers than forecast. 20% off is worth ¥3,035 vs ¥2,914 with no discount — 20% wins.',
      apply: function () {
        state.actualWeather = 'heavyRain';
        state.mdOverrides = {};
        state.highlight = 'karaage';
      },
    },
    {
      screen: 'B', ms: 6000,
      title: '⑦ One tap to confirm',
      text: 'Stickers preview automatically. At close, log what\'s left — tomorrow learns from it.',
      apply: function () { applyMarkdownSilent(); },
    },
    {
      screen: 'C', ms: 10000,
      title: '⑧ The 12-week replay',
      text: 'Same demand, both strategies side by side. Waste 4.6% → 1.6%, markdown 8.0% → 3.0%.',
      apply: function () { state.highlight = 'compare'; },
    },
    {
      screen: 'C', ms: 9000,
      title: '⑨ ¥200M a year at 85 stores',
      text: 'The pitch formula: ¥2.71M per 5 stores over 12 weeks — ¥200M a year across all 85. The replay is the ceiling.',
      apply: function () { state.highlight = 'headline'; },
    },
  ];

  function renderDemoBar() {
    var bar = $('#demoBar');
    var s = state.demo;
    if (!s) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    bar.classList.remove('hidden');

    if (s.done) {
      bar.innerHTML = '<div class="demo-body">'
        + '<div class="demo-step">DEMO</div>'
        + '<div class="demo-title">Demo finished</div>'
        + '<div class="demo-text">Plan → markdown → 12-week proof. Every number comes from the same fixed seed.</div>'
        + '</div><div class="demo-actions"><button data-act="startDemo">Replay</button>'
        + '<button class="ghost" data-act="stopDemo">Close</button></div>';
      return;
    }

    var step = DEMO_STEPS[s.i];
    if (!step) return;
    bar.innerHTML = '<div class="demo-progress"><span></span></div>'
      + '<div class="demo-body">'
      + '<div class="demo-step">DEMO ' + (s.i + 1) + ' / ' + DEMO_STEPS.length
      + ' <span class="demo-time">' + Math.ceil(step.ms / 1000) + 's</span></div>'
      + '<div class="demo-title">' + esc(step.title) + '</div>'
      + '<div class="demo-text">' + esc(step.text) + '</div>'
      + '</div><div class="demo-actions"><button data-act="demoNext">Next</button>'
      + '<button class="ghost" data-act="stopDemo">Stop</button></div>';
  }

  function applyDemoStep() {
    var s = state.demo;
    if (!s || s.done) return;
    var step = DEMO_STEPS[s.i];
    if (!step) { finishDemo(); return; }
    state.screen = step.screen;
    if (step.apply) step.apply();
    renderApp();
    renderDemoBar();
    window.scrollTo(0, 0);
  }

  function tickDemo() {
    var s = state.demo;
    if (!s || s.done) return;
    var step = DEMO_STEPS[s.i];
    if (!step) { finishDemo(); return; }
    var elapsed = Date.now() - s.start;
    if (elapsed >= step.ms) {
      s.i += 1;
      s.start = Date.now();
      applyDemoStep();
      return;
    }
    var bar = document.querySelector('#demoBar .demo-progress > span');
    if (bar) bar.style.width = Math.min(100, (elapsed / step.ms) * 100) + '%';
    var time = document.querySelector('#demoBar .demo-time');
    if (time) time.textContent = Math.max(0, Math.ceil((step.ms - elapsed) / 1000)) + 's';
  }

  function startDemo() {
    resetAll();
    if (demoTimer) clearInterval(demoTimer);
    state.demo = { i: 0, start: Date.now(), done: false };
    applyDemoStep();
    demoTimer = setInterval(tickDemo, 100);
  }

  function demoNext() {
    var s = state.demo;
    if (!s || s.done) return;
    s.i += 1;
    s.start = Date.now();
    if (s.i >= DEMO_STEPS.length) finishDemo();
    else applyDemoStep();
  }

  function finishDemo() {
    if (demoTimer) { clearInterval(demoTimer); demoTimer = null; }
    state.demo = { done: true };
    renderDemoBar();
  }

  function stopDemo() {
    if (demoTimer) { clearInterval(demoTimer); demoTimer = null; }
    state.demo = null;
    state.highlight = null;
    renderDemoBar();
    renderApp();
  }

  function resetAllData() {
    if (demoTimer) { clearInterval(demoTimer); demoTimer = null; }
    state.demo = null;
    resetAll();
    renderDemoBar();
    renderApp();
    toast('Demo data reset to the initial state.', 'ok');
  }

  // ---------------------------------------------------------------- actions

  function changePlan(itemId, delta) {
    var row = planRow(itemId);
    if (!row) return;
    var next = Math.max(0, row.final + delta);
    if (next === row.final) return;
    row.final = next;
    row.changed = next !== row.suggested;

    if (E.needsReason(row.suggested, next)) {
      if (!row.reason) state.reasonPicker = itemId;
    } else if (next !== row.suggested) {
      // Any change can record a reason (scene S1: 43 → 48 with a reason).
      if (!row.reason) state.reasonPicker = itemId;
    } else {
      row.reason = null;
      if (state.reasonPicker === itemId) state.reasonPicker = null;
    }
    state.shared = false;
    renderApp();
  }

  function pickReasonSilent(itemId, reasonId) {
    var row = planRow(itemId);
    if (!row) return;
    row.reason = reasonId;
    state.reasonPicker = null;
    state.shared = false;
  }

  function sharePlan() {
    var missing = state.plan.filter(function (r) {
      return E.needsReason(r.suggested, r.final) && !r.reason;
    });
    if (missing.length) {
      state.reasonPicker = missing[0].itemId;
      renderApp();
      toast(missing.length + ' change' + (missing.length === 1 ? '' : 's') + ' still need' + (missing.length === 1 ? 's' : '') + ' a reason', 'warn');
      return;
    }
    state.shared = true;
    renderApp();
    toast('Shared with the 5 stores in the ' + demoData.areaName + '.', 'ok');
  }

  function applyMarkdownSilent() {
    var model = eveningModel();
    var applied = {};
    model.forEach(function (m) { applied[m.item.id] = m.empty ? 0 : m.chosen; });
    state.applied = applied;
    state.appliedRound = state.round;
    if (state.round === 1) state.firstRates = Object.assign({}, applied);
  }

  function applyMarkdown() {
    var model = eveningModel();
    var n = model.filter(function (m) { return !m.empty && m.chosen > 0; }).length;
    applyMarkdownSilent();
    renderApp();
    toast((state.round === 1 ? '18:30' : '20:00') + ' markdown confirmed (' + n + ' items)', 'ok');
  }

  // ---------------------------------------------------------------- render

  function syncTabs() {
    var tabs = document.querySelectorAll('.tabs [data-screen]');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-screen') === state.screen;
      tabs[i].classList.toggle('active', on);
      tabs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function renderApp() {
    var html;
    if (state.screen === 'A') html = screenA();
    else if (state.screen === 'B') html = screenB();
    else if (state.screen === 'C') html = screenC();
    else html = screenT();

    $('#app').innerHTML = html;
    syncTabs();
    if (state.screen === 'C') updateCalc();
  }

  // ---------------------------------------------------------------- events

  document.addEventListener('click', function (ev) {
    var nav = ev.target.closest('[data-screen]');
    if (nav) {
      var scr = nav.getAttribute('data-screen');
      if (state.demo && !state.demo.done) stopDemo();
      state.screen = scr;
      state.highlight = null;
      renderApp();
      return;
    }

    var el = ev.target.closest('[data-act]');
    if (!el) {
      if (ev.target.id === 'modal') closeModal();
      return;
    }

    var act = el.getAttribute('data-act');
    var itemId = el.getAttribute('data-item');
    var reasonId = el.getAttribute('data-reason');

    if (act === 'startDemo') { startDemo(); return; }
    if (act === 'demoNext') { demoNext(); return; }
    if (act === 'stopDemo') { stopDemo(); return; }
    if (act === 'resetAll') { resetAllData(); return; }
    if (act === 'closeModal') { closeModal(); return; }
    if (act === 'print') { window.print(); return; }

    if (act === 'planInc') { changePlan(itemId, 1); return; }
    if (act === 'planDec') { changePlan(itemId, -1); return; }
    if (act === 'openReason') { state.reasonPicker = itemId; renderApp(); return; }
    if (act === 'pickReason') {
      pickReasonSilent(itemId, reasonId);
      renderApp();
      var r = REASONS.filter(function (x) { return x.id === reasonId; })[0];
      toast('Reason recorded: "' + (r ? r.label : reasonId) + '".', 'ok');
      return;
    }
    if (act === 'resetPlan') {
      resetPlanState();
      renderApp();
      toast('Plan reset to the AI suggestion.');
      return;
    }
    if (act === 'sharePlan') { sharePlan(); return; }

    if (act === 'countInc') {
      state.counts[itemId] = (state.counts[itemId] || 0) + 1;
      state.mdOverrides = {};
      renderApp();
      return;
    }
    if (act === 'countDec') {
      state.counts[itemId] = Math.max(0, (state.counts[itemId] || 0) - 1);
      state.mdOverrides = {};
      renderApp();
      return;
    }
    if (act === 'setWeather') {
      state.actualWeather = el.getAttribute('data-weather');
      state.mdOverrides = {};
      renderApp();
      return;
    }
    if (act === 'setRound') {
      var round = Number(el.getAttribute('data-round'));
      if (round === 2 && !state.applied) {
        toast('Confirm the 18:30 markdown first.', 'warn');
        return;
      }
      state.round = round;
      state.mdOverrides = {};
      renderApp();
      return;
    }
    if (act === 'goRound2') {
      if (!state.applied) applyMarkdownSilent();
      state.round = 2;
      state.mdOverrides = {};
      renderApp();
      return;
    }
    if (act === 'pickRate') {
      var rate = Number(el.getAttribute('data-rate'));
      var model = eveningModel();
      var m = null;
      model.forEach(function (x) { if (x.item.id === itemId) m = x; });
      if (!m) return;
      if (rate === m.res.chosenRate) delete state.mdOverrides[itemId];
      else state.mdOverrides[itemId] = rate;
      renderApp();
      return;
    }
    if (act === 'applyMarkdown') { applyMarkdown(); return; }
    if (act === 'showStickers') { openModal(stickerHTML()); return; }
    if (act === 'runTests') { renderApp(); toast('Known answers re-run.', 'ok'); return; }
  });

  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.getAttribute && ev.target.getAttribute('data-calc')) {
      updateCalc();
    }
  });

  // ---------------------------------------------------------------- boot

  resetAll();
  renderApp();
  renderDemoBar();
})();
