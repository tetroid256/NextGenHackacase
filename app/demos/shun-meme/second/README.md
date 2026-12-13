# FreshFlow second — dashboard UI on tetroid's base (ID: `shun-meme`, entry 2)

**Branch:** `shun-meme/second` · Base: **tetroid's UI** (team take: easiest to present as a real dashboard) · **Grafts:** meme's one-button demo + 12-week proof, add-semantics steppers.

Zero-build, zero-dependency, bilingual (JA/EN one tap), runs from `file://` with Wi-Fi off.

| Plan: +5 steppers (43 → 48) | Reason at 48 (scene S1) | 12-week proof (new view) |
|---|---|---|
| ![plan](screenshots/1-plan-plus5.png) | ![reason](screenshots/2-reason-48.png) | ![replay](screenshots/3-12-week-replay.png) |

## 1. スタンスと見せどころ

チームの決定どおり、**提示しやすいダッシュボードUI（tetroid）を土台**に、**memeの1ボタン デモと12週の証明**を載せた共用ビルド。見せどころは「同じ夜を2回」の分かりやすさ＋「12週でいくら得か」の数字です。

## 2. 構想 (3 lines)

惣菜チーフは勘で作りすぎ、夜に慌てて値引きし、廃棄が出る。このタブレットは夜に**定価販売だけから**翌日の数を提案し、18:30に残りを期待値で値引きする。12週間の同じ需要で「今のやり方 vs FreshFlow」を並べ、金額まで証明する。

## 3. 機能 (built / not built)

**From the base (tetroid):** calculation receipt · reason chips on any change (required at ±15%) · S1/S2 weather scenes · same-night replay · rule book · value calculator with sliders · JA/EN toggle · arrow-key script · 17 tests (`tests/index.html`).

**Grafted in this entry:**

- **+5 / −5 steppers with ADD semantics** — `+5` adds 5 to the current number (43 → 48 → 53). Want 11 from 0: +5, +5, +1. (cheukman's idea, fixed behavior) — on **every** item, and on the 18:30 counts too
- **Tap an item's name to focus it** — the big receipt row follows whichever item you tap; each item keeps its own value and reason
- **▶ 80-sec demo button** — auto-steps the whole script (10 steps × 7 s); any tap stops it. From meme's first entry.
- **"12週の証明" view** — case-calibrated 12-week replay on identical demand (waste 4.64%→1.60%, markdown 7.96%→3.00%, staff 60→15 min, sell-outs −78%), floor ¥270万 / ceiling ¥4.6億, weekly chart. From meme's first entry, isolated in the `FFR` namespace so it cannot collide with the base engine.

**Deliberately not built:** customer QR page (out of scope per `agent-brief.md` §2), live LLM (team decision: optional — this entry runs rules learned from history, fully offline), electronic shelf labels, server, real POS/weather API.

## 4. 構造 (structure)

```
js/params.js  js/engine.js  js/mock.js   tetroid base (FF namespace, untouched)
js/replay.js  meme's params+engine+mock ported to the FFR namespace (isolated; no shared state)
js/i18n.js    every on-screen string, JA + EN (replay strings added)
js/app.js     screens, script, events (replay view + autoplay + +5 handlers added)
tests/        tetroid's 17 checks (browser page, unchanged — base engine untouched)
```

Scaling: 5 stores → 85 stores is the deck formula (`valueCalc`) and the replay's `annual85`; other chains are input changes, not code changes.

## 5. 特徴 (three things we win on)

1. **Presentation-safe** — keyboard script *and* a one-button auto demo; a stray tap stops the demo instead of breaking it.
2. **Complete money argument in one app** — same-night receipt *and* the 12-week calibrated proof, from two isolated engines that never share state.
3. **Bilingual + auditable** — every string in JA/EN; base engine covered by 17 tests, replay calibrated to the case (R1: 4.64% / 7.96% vs the case's 4.6% / 7.9%).

## 6. 1日目の質問への答え

| Question | Where |
|---|---|
| Q1 天気は今日？明日？ | Twice: plan uses tomorrow's forecast; markdown uses today's actual vs forecast (weather buttons) |
| Q2 10年データとの違い | Receipt card: half-price sales excluded (×0 line); 4-week same weekday; chief reasons captured — a chain BI can't do the last one |
| Q3 チーフの作りすぎ | Rule book + scorecard; "same night twice" shows the waste before/after |

## 7. デモの流れ (guided, ~70 s)

Press **▶ 80秒デモ** (or step with → / ←):

plan & receipt → chief sets **48**, reason「地域の行事」→ 18:30 heavier rain → **20% off** → S2 no discount → same night twice (18:30 → 2nd check → closing) → rule book → value ¥270万/¥4.6億 → **12週の証明**.

## 8. 起動・テスト・できなかったこと

**Run:** open `index.html` (file:// works) or `python3 -m http.server` here. **Test:** open `tests/index.html` — 17 checks pass (base engine unchanged); replay verified headlessly (0 console errors) and its calibration is asserted in the first entry's runner (`node ../../first/…` → R1 PASS inside `test/run.cjs`).

**できなかったこと:** in-app learning (factors calibrated offline in `replay.js` params); customer page and live LLM intentionally omitted (brief + team decision); replay is seeded mock data, not field data.
