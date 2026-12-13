# FreshFlow — Store Tablet Prototype (ID: `shun-meme`)

**Branch:** `shun-meme/freshflow-app` · **Merged to `main` via PR #22** · **Live:** https://tetroid256.github.io/NextGenHackacase/app/demos/shun-meme/ · https://shun-meme.github.io/freshflow/

Zero-build, zero-dependency static app. Runs from `file://` with Wi-Fi off.

| Plan (S1: 43 → 48, local event) | Price (S1: heavier rain → 20% off) |
|---|---|
| ![plan](screenshots/1-plan-s1.png) | ![price](screenshots/3-price-s1-heavier-rain-20.png) |

| S2: rain as forecast → no discount | 12-week replay | Self-test |
|---|---|---|
| ![s2](screenshots/4-price-s2-rain-no-discount.png) | ![replay](screenshots/6-12-week-replay.png) | ![test](screenshots/7-self-test.png) |

---

## 1. スタンスと見せどころ (stance & what we show)

スタンスは **④「同じ夜をやり直す」× ③「本部・CFO」**。豊中の夜を今のやり方と FreshFlow で重ね、それを**同じ需要のまま12週間に伸ばして**「いくら得か」まで証明します。1日目の議論のうち「ベースラインの数字はどこから来るのか」「AIは何をしているのか」に、**校正済みの再現（R1）と画面内セルフテスト**で答えるのが見せどころです。

審査員の質問への答えは §6 の対応表のとおり（Q1→画面A/B、Q2→レシート cards、Q3→Self-test タブ）。

## 2. 構想 (3 lines)

スーパーの惣菜担当は、翌日の仕込み数を勘で決めて売れ残り、夜に慌てて値引きし、それでも廃棄する。FreshFlow は夜に**定価販売だけから**翌日の数を提案し、18:30 に残りを**期待値で値引き**する。チーフの修正理由は1タップで記録され、近隣店に共有される。

## 3. 機能 (features — built, and deliberately not built)

**Built**

- **① Plan tomorrow** — top-10 items: 4-week same-weekday full-price average × weather × event × pool pre-orders; AI suggestion; ± steppers; **reason chips on any change** (required at ±15%, optional below — scene S1's 43→48 records "Local event"); Record & share to the 5 area stores; area-intel hint (not auto-applied — the chief decides).
- **② Price leftovers** — 18:30 / 20:00 rounds; expected value of 0/20/30/50% shown side by side (D = full-price demand till close × actual/forecast weather); one-tap override; round 2 never shallower; 50% gated to the final hour; sticker preview + print.
- **③ 12-week replay** — same seeded demand for 5 stores × 12 weeks, today's way vs FreshFlow: waste, markdown, staff minutes, pre-18:00 sell-outs; weekly chart; slide-5 value calculator with sliders (floor ¥2.71M → ¥200M/yr; replay ceiling ¥6.27M).
- **Self-test tab** — spec known answers C1–C4, M1–M4, S1–S2 + R1 calibration, run in-app and via Node (`node test/run.cjs` → ALL CHECKS PASS).
- **80-second guided demo** + one-tap **Reset data**.

**Deliberately not built (and why)**

- Customer QR pre-order page — out of scope per `agent-brief.md` §2 (作らない list).
- Live LLM — team decision logged 13 Dec: LLM optional per entry; this entry uses none and shows AI as factors learned from history, run as rules. Also keeps the demo fully offline (gate: Wi-Fi off).
- In-app learning module (F13) — factors are calibrated **offline** to the case levels and frozen in `params.js`; an in-app re-fit was cut for the freeze. Stated as a limitation (§8).
- Electronic shelf labels, login, server, real POS/weather API — brief §2.

## 4. 構造 (structure & data flow)

```
params.js      すべての数字（ケース係数・校正値・シード）— 1か所
engine.js      純粋関数のみ: 計画(Calculator A)・値引き(Calculator B)・slide-5式
knownAnswers.js 仕様の既知の答え C/M/S/R1（自己テストの正解）
mock.js        固定シードで世界を生成（5店×113日）＋12週リプレイ
app.js         画面・イベント・デモ（計算は engine に委譲、UIは再描画のみ）
```

Data flow: `mock.buildWorld()` → `mock.buildDemo()` (state) → screens read state → every click mutates state → `engine` recomputes → re-render. **Scaling:** 5 stores → 85 stores is `annualFromPilot()` (per-store net × 85/5 × 52/12); other chains are the same formula with their footfall — no code change, only inputs.

## 5. 特徴 (three things we beat others/existing systems on)

1. **Same-demand A/B proof** — the only entry replaying 12 weeks with both strategies on identical demand, so the comparison is fair by construction (others compare one night, or don't simulate).
2. **Every number is auditable on stage** — Self-test tab + Node runner + fixed seed: reload gives identical numbers; an LLM-based demo cannot promise that.
3. **Complete operations workflow** — plan → reason capture → markdown with expected values → sticker print. The chief's evening is one screen, not a slide deck.

## 6. 1日目の質問への答え (Day-1 Q&A mapping)

| Day-1 question | Where this app answers it |
|---|---|
| Q1: 天気は今日のもの？明日のもの？ | **Twice, correctly**: plan uses **tomorrow's forecast** (Screen A banner, ×0.85); markdown uses **today's actual vs today's forecast** (Screen B weather switch — S1/S2 flip) |
| Q2: 10年データがあればチェーン自身ができるのでは？ | Sales history has no "wanted count". **Half-price sales are excluded** (receipt card + `markdownDemandWeight: 0`), 4-week same-weekday average, chief reasons captured (Screen ① chips) — the chain's BI cannot do the last one |
| Q3: では AI は何をしているのか？ | Transparent formula engine (self-test proves it) + calibrated replay; per team decision, LLM optional — ours runs rules learned from history, offline |

## 7. デモの流れ (50–80 seconds, manual order)

1. Screen ①: karaage **43** (50 × 0.85 = 42.5 → 43) — receipt card explains it
2. **＋ ×5 → 48** (+12%, scene S1) → reason picker → **🎪 Local event**
3. **Record & share** → green banner (area intel was the hint)
4. Screen ②: weather **Rain (as forecast)** → **No discount** (S2)
5. Switch **Heavy rain (actual)** → **20% off** — expected ¥3,035 vs ¥2,914 (S1)
6. **Apply markdown** → 20:00 round appears (never shallower) → **Sticker preview**
7. Screen ③: 12-week replay → waste 4.64%→1.60%, markdown 7.96%→3.00% → **¥2.71M / ¥200M**
8. Self-test tab → **ALL CHECKS PASS** (11 cases)

Or press **▶ 80-sec demo** for the guided version; **↺ Reset data** restores the initial state.

## 8. 起動・テスト・できなかったこと

**Run:** open `index.html` (file:// works), or `python3 -m http.server 8000` here. **Test:** `node test/run.cjs` → `ALL CHECKS PASS`; or the in-app **Self-test** tab (11 cases). **Offline:** no network calls exist — turn Wi-Fi off and it still runs.

**できなかったこと / limitations**

- In-app F13 learning cut for the freeze; factors calibrated offline in `params.js` (documented values).
- UI is English-only today (Japanese narration covers it; JA/EN toggle is `final/` work).
- No real POS/weather API, no LLM (team decision), no customer page (brief §2) — by design.
- Simulated demand is seeded, not field data; the "today's way" baseline is a model calibrated to the case's published rates.

## Numbers locked in this build

| Item | Value | Why |
|---|---|---|
| Pre-orders | `pool` | spec default; C2: 3 pre-orders → 43 |
| Rounding | half-up | 42.5 → 43 |
| Waste weight | ¥0/pack | spec default |
| Half-price sales | not demand | the core insight |
| Cannibalisation | 25% | deck slide 5 |
| Seed | 20261213 | identical numbers on every open |
| Today's-way calibration | ±30% error, ×1.045 overcook | 12-week waste 4.64% / markdown 7.96% (R1) |
| FreshFlow safety stock | +8% | fewer sell-outs in practice |
