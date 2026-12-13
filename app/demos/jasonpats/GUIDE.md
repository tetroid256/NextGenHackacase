# FreshFlow demo: guide to both pages / 2つのページの説明

A clickable prototype for Day 2. No server and no install: open `index.html` (main page, v2) or `v1.html` (last night's page) in Chrome or Edge.
2日目用のクリックできる試作です。サーバーもインストールも不要。`index.html`（メイン、v2）か `v1.html`（昨夜の版）を Chrome か Edge で開くだけ。

Everything runs in the browser with **sample data tuned to the case**. It is a demo, not a result: the pilot would measure the real numbers.
すべてブラウザの中で、**ケースの数字に合わせたサンプルデータ**で動きます。結果ではなくデモです。本当の数字はパイロットで測ります。

---

## ✨ v2 page (organizer feedback, Day 2) / v2ページ（運営者のフィードバック）

**EN.** Open `index.html` (or http://localhost:8000/). Last night's page is kept as `v1.html`.
- **No clock bar at the top:** 5 named steps instead (1 Pre-orders · 2 Plan tomorrow · 3 Price leftovers · 4 Last hour · 5 Closing), a **Next →** button under each screen, keys 1–5. The time is still shown inside each screen.
- **Tap any food name** on the tablet → that item's data: how tomorrow's number is built step by step, the 10 kinds of data we use (and how much), the last 8 weeks forecast vs real, and what today's way cost in 12 months. ‹ › for the next item, Esc to close. `index.html?clock=18:00&item=karaage` opens it directly.
- The weather switches moved into the screens that use them (plan: tomorrow's forecast; 18:30: weather now).
- Files: `index.html`, `app-v2.js` (copy of app.js with these changes), `item.js`, `v2.css`. Tests: `tests/v2.html?fresh` (48 checks), `tests/v2-monkey.html?fresh&key=freshflow-demo-v2`.

**JA.** `index.html` を開く（または http://localhost:8000/）。昨夜のページは `v1.html` として残しています。
- **上の時刻バーをなくしました：** 代わりに5つの手順（1 予約 · 2 明日の計画 · 3 残りの値付け · 4 最後の1時間 · 5 閉店）。各画面の下に **Next →** ボタン、キー1〜5。時刻は各画面の中に表示。
- タブレットの**料理名をタップ** → その品目のデータ：明日の数の作り方（一歩ずつ）、使っている10種類のデータと量、直近8週の予測と実際、今のやり方の12か月のロス。‹ › で次の品目、Escで閉じる。
- 天気の切り替えは、それを使う画面の中に移動（計画：明日の予報、18:30：今の天気）。

## 🧠 AI parts (added Day 2) / AIの部分（2日目に追加）

**EN.** The forecast is now a **multiple linear regression** trained on **73,000 rows**: 5 pilot stores × 40 deli items × 365 days of daily item-level sales, the data Next Table gives a pilot (Exh. 9). The rows are **simulated** (the case allows it) and tuned to the case: waste ≈4.4% of sales (case 4.6%), markdowns ≈8.1% (case 7.9%), today's plan misses ≈28% (case ±27%).
- **18:00 note box:** the chief types a note ("sports day tomorrow", Japanese works too). The **ai& language model** turns it into model inputs (event yes/no, which items, rain, other effects); the regression supplies the size of the effect. Nothing changes until the chief taps **Use in plan**.
- **🧠 Data & AI screen (key D):** the data, a test on 8 weeks the model never saw (miss: today's way 27.6% → spreadsheet 19.1% → FreshFlow 13.6%), what the model learned (it finds the effects hidden in the simulation), and "more data → better" (the flywheel).
- **Close → Save weigh-in:** tonight's rows are added and the regression is fitted again.
- **To connect ai&:** put one line `AIAND_API_KEY=<key>` in `.env` in this folder (never commit it: the repo's root `.gitignore` already lists `.env`), then in this folder run `node --env-file=.env server.js` and open http://localhost:8000. Tested 2026-12-13: model `openai/gpt-oss-120b`, about 1.3–1.9 s per note, English and Japanese notes. The key lives only in `.env`, which git ignores. Without the helper the note box uses an **offline backup** (keyword rules) and says "not AI" on screen.
- Files: `data.js` (dataset), `model.js` (regression), `ai.js` + `ai.css` (note box, Data & AI screen, learning), `server.js` (helper). `engine.js` is unchanged.

**JA.** 予測は**重回帰分析**になりました。学習データは**73,000行**（パイロット5店 × 惣菜40品 × 365日の日別・品目別売上。Next Tableが提供するデータの形、Exh. 9）。データは**シミュレーション**（ケースで許可）で、ケースの数字に合わせています：廃棄 約4.4%（ケース4.6%）、値引き 約8.1%（7.9%）、今のやり方の計画ズレ 約28%（±27%）。
- **18:00 メモ欄：** チーフがメモを書く（「明日は運動会」など、日本語OK）。**ai&の言語モデル**がそれを予測の入力（イベントの有無・対象品目・雨・その他）に変え、効果の大きさは回帰モデルが出します。チーフが **Use in plan** を押すまで何も変わりません。
- **🧠 Data & AI 画面（Dキー）：** データ、モデルが見ていない8週間でのテスト（ズレ：今のやり方27.6% → 表計算19.1% → FreshFlow 13.6%）、学習した効果（シミュレーションに隠した値を見つける）、「データが増えるほど良くなる」（フライホイール）。
- **閉店 → Save weigh-in：** 今夜の行を追加して、回帰をもう一度学習します。
- **ai&につなぐ：** このフォルダの `.env` に1行 `AIAND_API_KEY=<キー>` と書く（コミットしない：リポジトリのルートの `.gitignore` が `.env` を除外済み）。このフォルダで `node --env-file=.env server.js`、それから http://localhost:8000 を開く。キーは `.env` の中だけで、gitには入りません。ヘルパーなしの場合、メモ欄は**オフライン予備**（キーワードのルール）を使い、画面に「not AI」と表示します。

---

## English

### What's on screen
- **Left, 🛒 customer's phone:** pre-order tomorrow's bento at the normal price, locked. Orders close at 14:00 for the next day.
- **Right, 💻 deli tablet:** changes with the demo clock.
  - **11:00 / 14:00:** pre-orders arrive live. At 14:00 Tuesday closes and Wednesday opens; both are shown.
  - **18:00, chief:** tomorrow's plan per item (last 4 same weekdays at full price × weather + pre-orders). "Show last 4 Tuesdays" shows half-price sales crossed out. A change of 15% or more asks for a one-tap reason before the plan can be confirmed.
  - **18:30 / 20:00, worker:** count what's left; the price is calculated live (0/20/30%, and 50% only in the last hour). The worker taps **Apply**; changing it asks for one tap why. "How we chose" shows the maths.
  - **Close:** weigh what's binned, and the "chief vs suggestion" scorecard.
- **📊 Manager:** 12-week replay, today's way vs FreshFlow on the same random demand, plus "How FreshFlow thinks", the scorecard by reason, and **who changed the suggestion, by person** (simulated example).
- **Second OK for big changes:** a discount 25+ points deeper than suggested (e.g. 0% → 30%) waits for the chief's OK; a plan change of 30% or more waits for the store manager's OK. Small changes stay one tap, so evenings stay fast.
- **Signed in:** the tablet shows who is using it (Chief A / Staff C), so every change is saved with who, what and why.
- **Flywheel (Manager, bottom left):** the team's loop from Workshop 2 (more stores → more data → better plans and prices → bigger savings → more stores), each step labelled with the demo screen that feeds it, and "You are here: the first push" (one store gets value from day one; we onboard the 5 pilot stores by hand).

### Controls
- Top bar: demo clock, **Now** (☀️/🌧️ raining now) and **Tomorrow** (forecast), Store / Manager, Reset.
- Keys: `1`–`6` clock · `R` rain now · `F` forecast · `S` store · `M` manager.
- Jump straight to a moment: `v1.html?fresh&clock=18:30&rainNow=1` (`fresh` starts clean).
- The demo remembers where you were (browser storage). **Reset** starts over.

### The 80-second demo
1. **11:00:** on the phone, tap **Reserve** on Karaage → the tablet shows "+1 from the phone". At **14:00**, Tuesday closes; the chief sees Tuesday (closed, for tonight's plan) and Wednesday (open) side by side.
2. **18:00:** "rain forecast, so 35 karaage". The chief knows about a sports day: tap **+** to 45 → tap **🏫 Local event** → **Confirm plan**.
3. **18:30:** Karaage: 8 left → "No discount". Switch **Now: 🌧️** → "20% off → ¥318". Tap **Apply all suggestions**.
4. **Close:** tap **Save weigh-in** → it explains what FreshFlow learns (next Monday's plan, the chief's change checked tomorrow, the manager's waste record). Below: "chief vs suggestion": local events 79% chief right, gut feeling 32%.
5. **📊 Manager:** 12 weeks, same demand: about **−31% food binned**, −16% discounts, fewer sell-outs. End on the flywheel: "this demo is our first push".

### How the numbers are made (engine.js)
- Case numbers: deli margin 48% → food cost 52% (Exh. 7); waste fee ¥95/kg (Exh. 8); today's way tuned to ≈4.7% waste (case: 4.6% average, 3.2–6.3% by chief, Exh. 5, 7).
- Assumptions (all in one block at the top of `engine.js`): rain −12% (−40% in the evening if it starts raining), events +25%, discount lift (20% off sells 1.4×, 30% 1.7×, 50% 2.3×), 25% cost for teaching shoppers to wait, 15% override threshold, store closes at 21:00.
- Discount formula: `docs/ideas/markdown-logic.md` (example 1 gives the same ¥2,331 / ¥2,428).
- "Run another 12 weeks" shows the range: over 40 runs, waste falls between 20% and 46%. In a few runs FreshFlow sells out slightly more often (under 1 point); the screen says so when it happens.

### Files
`v1.html` (page) · `styles.css` (look) · `app.js` (screens and buttons) · `engine.js` (all the maths, testable with Node).

---

## 日本語

### 画面
- **左、🛒 お客のスマホ：** 明日の弁当を定価で予約（価格は固定）。翌日分は14時に締め切り。
- **右、💻 惣菜のタブレット：** デモの時計で画面が変わります。
  - **11:00 / 14:00：** 予約がその場で届く。14時に火曜は締め切り、水曜が受付開始。両方表示。
  - **18:00、チーフ：** 明日の計画（直近4週の同じ曜日の定価の売上 × 天気 + 予約）。「last 4 Tuesdays」で半額の売上が線で消されているのが見える。15%以上変えると、理由を1タップしないと確定できない。
  - **18:30 / 20:00、担当者：** 残りを数えると、値引きがその場で計算される（0/20/30%、50%は最後の1時間だけ）。担当者が **Apply** を押す。変えるときは理由を1タップ。「how we chose」で計算が見える。
  - **閉店：** 捨てた量を量る。「チーフ vs 提案」の成績表。
- **📊 Manager：** 12週間の再現。同じ需要で、今のやり方とFreshFlowを比べる。「How FreshFlow thinks」、理由ごとの成績表、**人ごとの成績表**（シミュレーションの例）。
- **大きな変更は2人目のOK：** 提案より25ポイント以上深い値引き（例：0% → 30%）はチーフのOK待ち。計画を30%以上変えるときは店長のOK待ち。小さな変更は1タップのまま、夜の作業は速いまま。
- **ログイン表示：** 誰がタブレットを使っているか表示（Chief A / Staff C）。変更はすべて「誰が・何を・なぜ」と一緒に保存。
- **フライホイール（Manager、左下）：** ワークショップ2のチームのループ（店が増える → データが増える → 計画と価格が良くなる → 節約が増える → さらに店が増える）。各ステップにデモのどの画面がつながるかを表示。「You are here: the first push」（1店でも初日から価値がある。パイロット5店は手作業で導入）。

### 操作
- 上のバー：デモの時計、**Now**（☀️/🌧️ 今の雨）、**Tomorrow**（予報）、Store / Manager、Reset。
- キー：`1`〜`6` 時計 · `R` 今の雨 · `F` 予報 · `S` 店 · `M` マネージャー。
- 特定の場面から始める：`v1.html?fresh&clock=18:30&rainNow=1`（`fresh` で最初から）。
- どこまで進んだかは保存されます。**Reset** で最初から。

### 80秒のデモ
1. **11:00：** スマホで唐揚げの **Reserve** → タブレットに「+1 from the phone」。**14:00** で火曜は締め切り。チーフの画面には火曜（締め切り、今夜の計画へ）と水曜（受付中）が並ぶ。
2. **18:00：** 「雨の予報なので唐揚げ35」。チーフは運動会を知っている：**+** で45 → **🏫 Local event** → **Confirm plan**。
3. **18:30：** 唐揚げ8個残り →「No discount」。**Now: 🌧️** にすると →「20% off → ¥318」。**Apply all suggestions**。
4. **閉店：** **Save weigh-in** を押すと、何に使われるかが出る（来週月曜の計画、チーフの変更を明日確認、マネージャーの廃棄記録）。下は「チーフ vs 提案」：地元のイベントはチーフが79%正しい、勘は32%。
5. **📊 Manager：** 12週間、同じ需要で、**捨てる量 約−31%**、値引き −16%、売り切れも減る。最後はフライホイール：「このデモが私たちの最初のひと押し」。

### 数字の作り方（engine.js）
- ケースの数字：惣菜の粗利48% → 原価52%（Exh. 7）、処分費 ¥95/kg（Exh. 8）。今のやり方は廃棄 約4.7%に合わせた（ケース：平均4.6%、チーフにより3.2〜6.3%、Exh. 5・7）。
- 仮定（`engine.js` の一番上にまとめてある）：雨 −12%（夜に降り出したら −40%）、イベント +25%、値引きで売れる倍率（20%引き1.4倍、30% 1.7倍、50% 2.3倍）、「待つ客を育てる」コスト25%、理由を聞く境目15%、閉店21時。
- 値引きの式：`docs/ideas/markdown-logic.md`（例1と同じ ¥2,331 / ¥2,428 になる）。
- 「Run another 12 weeks」で幅が見える：40回の再現で、廃棄は20%〜46%減る。いくつかの回ではFreshFlowの売り切れが少し多い（1ポイント未満）。その時は画面にそう表示される。

### ファイル
`v1.html`（ページ）· `styles.css`（見た目）· `app.js`（画面とボタン）· `engine.js`（計算すべて。Nodeでテストできる）。
