# FreshFlow: "Show your working" / FreshFlow「根拠が見えるAI」

**Entry ID:** `jasonpats` · **Main page:** `index.html` (open it in Chrome or Edge; no install, works offline)
**エントリーID:** `jasonpats` · **メインのページ:** `index.html`（Chrome か Edge で開くだけ。インストール不要、オフラインで動く）

**Live demo / 公開デモ:** https://tetroid256.github.io/NextGenHackacase/app/demos/jasonpats/
(On the public site the AI note box uses its offline backup, because the ai& key never goes on a website. 公開サイトではAIのメモ読みはオフライン予備を使います。ai&のキーはウェブに置かないため。)

Every number on screen is calculated by the app from simulated data tuned to the case. It is a demo, not a result: the pilot measures the real numbers.
画面の数字はすべて、ケースに合わせたシミュレーションデータからアプリが計算したものです。結果ではなくデモです。本当の数字はパイロットで測ります。

| Plan (S1: 43 → 48, local event) | Price at 18:30 (S1: heavier rain → 20% off) |
|---|---|
| ![plan](screenshots/1-plan-s1.png) | ![price](screenshots/3-price-s1-heavier-rain.png) |
| **Tap a food name: its data** | **Data & AI: the regression on 73,000 rows** |
| ![item](screenshots/2-item-panel.png) | ![data](screenshots/5-data-and-ai.png) |

More: `screenshots/4-price-s2-rain-as-forecast.png` (S2: rain as forecast → no discount).

---

## English

### 0. Stance

**Stance ② Learning loop + "show your working".** On Day 1 the judges asked how the AI is used, whether older staff will trust it, and why a chain with ten years of data could not do this itself. Other teams on this case pitched a surplus marketplace and a shopper AR price-tag app, which both act *after* the food is cooked.

So this demo must show three things, in the store, before and after cooking:
1. **There is a real model**, learned from a year of data, and it beats today's way **on weeks it never saw**.
2. **Every number explains itself.** Tap any food name and see each step and each data source. The chief still decides, and one tap records why.
3. **The loop.** Each night's count and weigh-in add data that a POS history doesn't have (sold-out times, half-price sales kept apart, the chief's reasons), and the model re-fits.

How it lands in 50 seconds: see §6. The organizer's Day 2 feedback is built in: food names open their data, and the confusing clock bar became five named steps. To keep screens light, the page opens in a **simple view**: numbers and buttons only. **ⓘ Details** (key I) shows the explanations.

### 1. Concept in three lines

- A regression learns how weather, weekday, events and paydays move each food type, from 12 months of daily item sales.
- The store runs the result as simple rules a chief can check: last 4 same weekdays × rain factor × event factor (+ pre-orders).
- At 18:30 a worker counts what's left; FreshFlow picks the price that leaves the most money, using the gap between today's actual weather and the forecast.

### 2. Features built, and not built

**Built:**
- **5 steps:** pre-orders, plan tomorrow, price leftovers, last hour, closing weigh-in. Plus a Manager view and a Data & AI view.
- **Plan:** a suggestion with a one-line why. A small change offers an optional reason (one quiet link); a change of 15% or more asks for a reason, and 30% or more also needs the store manager's OK.
- **Food data panel:** a step-by-step number, 10 data sources, an 8-week forecast-vs-real chart, and 12 months of binned / half-price / sold-out counts.
- **Markdowns:** all options with "money left by closing"; 50% only in the last hour; never above normal price.
- **Data & AI:** the 73,000-row dataset, a held-out test, the learning curve, and the learned effects with 95% ranges. A "show the hidden values" switch proves the method finds the truth.
- **AI note reader (optional):** the chief types "sports day tomorrow" in English or Japanese, and a language model (ai&) turns it into yes/no flags. Only learned factors change the number. Anything else stays a hint. If the AI isn't reachable, a keyword backup takes over, labelled "not AI".
- **Closing weigh-in:** feeds tonight's rows back in, and the model re-fits.

**Not built, on purpose:**
- Login, server, database, real POS or weather APIs, digital shelf labels, voice. These are out of scope per the team rules.
- The recurring pre-order and shelf-QR ideas. They are still waiting for a team decision.

**Kept although out of scope:** a small mock "customer's phone" for pre-orders. Pre-orders are an input to the plan (S1: +0.6), and the phone shows where they come from. It is one screen and easy to drop.

**LLM choice:** we use one because judges asked "how is AI used"; reading free-text notes is the part a formula can't do. The rules:
- no key in the page, only a small local relay (`server.js`);
- numbers never come from the LLM;
- the page works without it;
- S1/S2 answers don't change.

### 3. Structure

| File | Job |
|---|---|
| `data.js` | Builds the simulated 12 months: 5 stores × 40 items × 365 days. `scene: 'S1'` fixes the team's demo scene. |
| `model.js` | Multiple linear regression on log(demand): store-item levels + 23 shared effects. Plus a held-out test, the learning curve and a case check. |
| `ai.js` | Turns the model into rules (factors, last-4 usual, S1 steps); the note reader; the nightly re-fit; the Data & AI screen. |
| `engine.js` | Markdown maths (D = F × s(t) × w, V(d), pick the max), the 12-week replay, and the shared parameters. |
| `app-v2.js`, `item.js` | Screens and buttons; the food data panel. No maths in the screens. |
| `server.js` | Optional: static files + a relay to ai& that keeps the key on the PC. Not needed to run the demo. |

**Data flow:**
1. The POS history goes into `data.js` (simulated here).
2. `model.js` fits the regression.
3. `ai.js` rounds the effects into factors, e.g. bento in rain ×0.85, learned from 473 rainy store-days.
4. The plan screen applies them: 50.0 × 0.85 = 42.5 → 43.
5. At 18:30, `engine.js` prices what's left.
6. The weigh-in adds rows back.
7. The model re-fits.

**Scaling from 5 to 85 stores:** 85 × 40 × 365 ≈ 1.24 million rows. The fit grows in step with the number of rows (73,000 rows take about 33 ms in the browser), so this is roughly a second, estimated. In the pilot the fit runs once a night at head office per region, and each store's tablet only gets the factor table and its last 4 weeks.

**Other chains:** it needs only what Exh. 9 allows: daily item sales (with the time of the last sale), the weather, and a calendar.

### 4. Three ways it wins

1. **Accuracy you can see.** On 8 held-out weeks:
   - today's way misses by **27.9%** (cooks 22% too much);
   - a last-4-weekdays spreadsheet misses by 19.5%;
   - the regression misses by **13.5%**. On event days: 22.6% → 14.0%.
2. **Trust by design.** Every number opens into its steps and sources. AI notes become flags, never numbers. The chief decides, and the reasons are kept.
3. **Weather done right.** Cooking uses tomorrow's forecast. Prices use only the gap between today's actual weather and the forecast, so forecast rain is never discounted twice. This was the 2023 device's failure, which the case text describes.

### 5. Answers to the three Day 1 questions

1. **Today's or tomorrow's weather, and what if the forecast misses?** Step 2 uses tomorrow's forecast (rain ×0.85). At step 3, the bar "Today's forecast: rain · Weather now: dry / as forecast / heavier" gives S2 (no discount) and S1 (20% off).
2. **A chain with ten years of data could do this itself.** Ten years of POS counts half-price sales as demand and can't see sold-out demand. The spreadsheet line on the Data & AI screen shows the cost: 19.5% miss vs 13.5%. The learning curve shows a few weeks of clean data pin most effects: the event effect goes from ±16% after 1 week to ±2% after 44 weeks. FreshFlow's value is the data it collects every night, not the formula.
3. **Chiefs over-cook for fear of lost sales.** The food panel shows real demand on sold-out days (corrected from the time of the last sale) next to binned and half-price counts. Today's way cooks 22% too much on average. Over-cooking stays possible, but it needs a reason, and big changes need the manager's OK.

### 6. The 50-second demo path

1. **(10 s) Step 2 Plan.** "Karaage 43: last 4 Tuesdays 50, rain ×0.85, learned from 473 rainy days." Tap **Karaage** → the steps, 10 data sources, the miss 28% → 11%. Esc.
2. **(10 s)** The chief knows about a sports day: **+** five times to 48 → **＋ add a reason** → **🏫 Local event** → **Confirm plan**. (A small change only offers a reason; 15% or more asks for one.)
3. **(15 s) Step 3 Price.** 10 left. "Rain as forecast → no discount." Tap **⛈️ heavier rain than forecast** → **20% off ¥318** (money left by closing ¥3,035 vs ¥2,914). **Apply all**.
4. **(15 s) Data & AI.** 73,000 rows, 12 months. On weeks the model never saw: 27.9% → 13.5%. The learning curve: "more stores, better forecasts".

Shortcuts: keys 1–5 jump to steps, R cycles the weather, D opens Data & AI, I shows or hides the explanations. URL presets: `index.html?fresh&clock=18:30&wx=heavier` (add `&details=1` for the explanations).

### 7. Run, test, and what's missing

- **Run:** double-click `index.html`, or `npm run dev` → http://localhost:8000/. `npm run dev` needs Node, but no packages.
- **With the AI note reader:**
  1. Put `AIAND_API_KEY=<key>` in `.env`. It is git-ignored and never committed.
  2. Run `npm run dev:ai` (Node 20.6+).
  3. Without a key, the keyword backup is used.
- **Test the calculations:** `npm test` (= `node tests/calc.test.js`): S1, S2, the learned factors, the held-out accuracy and the case check. 14 checks.
- **Test the screens:**
  1. Run `npm run dev`.
  2. Open `tests/v2.html?fresh` (48 checks, S1/S2 through the screens) and `tests/v2-note.html?fresh` (9 checks).
  3. The rest are listed in `tests/README.md`.
- **What's missing:**
  - The data is simulated, so the effects are assumptions that the pilot replaces with real ones.
  - Discount lift (20% off sells 1.4×) and the 30% "new shopper" share of pre-orders are assumptions.
  - There is one demo store, and the regression learns the same effects for every store.
  - The old page `v1.html` is last night's version, kept for comparison (see `GUIDE.md`).

---

## 日本語

### 0. スタンス

**② 学習ループ ＋「根拠を見せる」。** 1日目、審査員から「AIをどう使うのか」「年配のスタッフは信用するか」「10年分のデータがあるチェーンなら自分でできるのでは」と聞かれました。同じケースの他チームは余剰品マーケットや買い物客向けARの値札アプリで、どちらも「作った後」の話です。

そこで、このデモは店の中で、作る前と後について次の3つを見せます。
1. **本物のモデルがある。** 1年分のデータから学び、**学習に使っていない週**で今のやり方より当たる。
2. **数字が自分で説明する。** 料理名をタップすると、計算の一歩一歩と使ったデータが見える。決めるのはチーフで、理由はワンタップで残る。
3. **ループ。** 毎晩の残数カウントと計量が、POSの履歴にないデータ（売り切れ時刻、半額販売を分けた売上、チーフの理由）を足し、モデルを学び直す。

50秒での見せ方は §6。2日目の運営者からの意見（料理名でデータを表示、分かりにくい時刻バーを5つの名前付きステップに変更）も反映済み。画面を軽くするため、最初は**シンプル表示**（数字とボタンだけ）。**ⓘ Details**（Iキー）で説明を表示。

### 1. コンセプト（3行）

- 回帰モデルが、12か月分の日別・品目別の売上から、天気・曜日・イベント・給料日が料理の種類ごとにどう効くかを学ぶ。
- 店ではそれを、チーフが確かめられる簡単なルールとして使う：直近4回の同じ曜日 × 雨の係数 × イベントの係数（＋予約）。
- 18:30に残りを数えると、今日の実際の天気と予報の差を使って、閉店時に一番お金が残る値段を選ぶ。

### 2. 作った機能・作らなかった機能

**作った：**
- **5ステップ：** 予約、翌日の計画、残りの値付け、最後の1時間、閉店時の計量。ほかに店長画面とデータ＆AI画面。
- **計画：** 提案に1行の理由が付く。小さな変更は理由を任意で追加できる（目立たないリンク1つ）。15%以上の変更は理由が必要、30%以上は店長のOKも必要。
- **料理ごとのデータ画面：** 数字の一歩一歩、10種類のデータ、8週間の予測と実際のグラフ、12か月分の廃棄・半額・売り切れの数。
- **値引き：** 全ての選択肢と「閉店時に残るお金」を表示。50%引きは最後の1時間だけ。定価より高くはしない。
- **データ＆AI：** 73,000行のデータ、学習に使っていない週でのテスト、学習曲線、学んだ効果（95%の幅付き）。「隠れた正解を表示」で、方法が正解を見つけることを示す。
- **AIのメモ読み（任意）：** チーフが「明日は運動会」と英語か日本語で書くと、言語モデル（ai&）が「はい／いいえ」の印に変える。数字を変えるのは学んだ係数だけで、それ以外はヒントのまま。AIにつながらない時は、キーワードの予備（「AIではない」と表示）を使う。
- **閉店時の計量：** 今夜のデータを戻し、モデルを学び直す。

**わざと作らなかった：**
- ログイン、サーバー、データベース、本物のPOS・天気API、電子棚札、音声入力。チームのルールで対象外。
- 定期予約と棚のQRのアイデア。チームの判断待ち。

**対象外だが残したもの：** 予約用の小さな「お客さんのスマホ」の模型。予約は計画の入力で（S1では＋0.6）、スマホはその出どころを見せる。1画面だけで、外すのも簡単。

**LLMを使う理由：** 審査員に「AIをどう使うか」と聞かれたから。自由に書かれたメモを読むのは、式にはできない部分です。ルール：
- キーはページに入れず、PC上の小さな中継（`server.js`）だけが持つ。
- 数字は決してLLMから来ない。
- LLMなしでも動く。
- S1/S2の答えは変わらない。

### 3. 構成

| ファイル | 役割 |
|---|---|
| `data.js` | シミュレーションの12か月（5店 × 40品 × 365日）を作る。`scene: 'S1'` でチームのデモ場面に固定。 |
| `model.js` | log(需要)の重回帰：店×品目の水準 ＋ 共通の23の効果。学習に使っていない週でのテスト、学習曲線、ケースとの照合。 |
| `ai.js` | モデルをルールに変える（係数、直近4回の平均、S1の手順）。メモ読み、夜の学び直し、データ＆AI画面。 |
| `engine.js` | 値引きの計算（D = F × s(t) × w、V(d)、最大を選ぶ）、12週間の再現、共通のパラメーター。 |
| `app-v2.js`、`item.js` | 画面とボタン、料理のデータ画面。画面の中に計算はない。 |
| `server.js` | 任意：ファイルの配信と、キーをPCに置いたままにするai&への中継。デモを動かすのには不要。 |

**データの流れ：**
1. POSの履歴が `data.js` に入る（ここではシミュレーション）。
2. `model.js` が回帰を学ぶ。
3. `ai.js` が効果を係数に丸める（例：雨の日の弁当 ×0.85、雨の473店日から学習）。
4. 計画画面がそれを使う：50.0 × 0.85 = 42.5 → 43。
5. 18:30に `engine.js` が残りに値段を付ける。
6. 計量のデータが戻る。
7. モデルが学び直す。

**5店から85店へ：** 85 × 40 × 365 ≈ 124万行。学習の時間は行数に比例し（73,000行でブラウザ約33ミリ秒）、約1秒の見込み（推定）。パイロットでは本部で地域ごとに毎晩1回学び、各店のタブレットには係数の表と直近4週間だけを送る。

**他のチェーン：** 必要なのは Exh. 9 の範囲だけ：日別・品目別の売上（最後に売れた時刻付き）、天気、カレンダー。

### 4. 勝てる3つの理由

1. **見える精度。** 学習に使っていない8週間で：
   - 今のやり方は **27.9%** 外れる（22%作りすぎ）。
   - 直近4回の同じ曜日の表計算は19.5%。
   - 回帰は **13.5%**。イベントの日は22.6% → 14.0%。
2. **信頼される設計。** どの数字も手順と出どころを開ける。AIのメモは印になるだけで、数字にはならない。決めるのはチーフで、理由が残る。
3. **天気の扱いが正しい。** 作る量は明日の予報。値段は今日の実際と予報の差だけを使うので、予報どおりの雨で二重に値引きしない（ケース本文にある2023年の機器の失敗点）。

### 5. 1日目の3つの質問への答え

1. **今日の天気か明日の天気か、予報が外れたら？** ステップ2は明日の予報（雨 ×0.85）。ステップ3のバー「今日の予報：雨・今の天気：晴れ／予報どおり／予報より強い」で、S2（値引きなし）とS1（20%引き）になる。
2. **10年分のデータがあるチェーンなら自分でできる。** 10年分のPOSは半額販売を需要に数え、売り切れの日の需要が見えない。データ＆AI画面の表計算の行がその差（19.5%と13.5%）。学習曲線のとおり、きれいなデータが数週間あればほとんどの効果が決まる（イベントの効果は1週間で±16%、44週間で±2%）。FreshFlowの価値は式ではなく、毎晩集めるデータ。
3. **チーフは売り逃しが怖くて作りすぎる。** 料理のデータ画面で、売り切れの日の本当の需要（最後に売れた時刻から補正）を、廃棄・半額の数と並べて見せる。今のやり方は平均22%作りすぎ。多く作ることはできるが理由が必要で、大きな変更には店長のOKが要る。

### 6. 50秒のデモ

1. **（10秒）ステップ2 計画。**「唐揚げ43：直近4回の火曜が50、雨 ×0.85（雨の473日から学習）」。**唐揚げ**をタップ → 手順、10種類のデータ、外れ28% → 11%。Escで閉じる。
2. **（10秒）** チーフは運動会を知っている：**＋**を5回で48 → **＋ add a reason** → **🏫 地域のイベント** → **計画を確定**。（小さな変更は理由を任意で追加、15%以上は理由が必要。）
3. **（15秒）ステップ3 値付け。** 残り10。「予報どおりの雨 → 値引きなし」。**⛈️ 予報より強い雨**をタップ → **20%引き ¥318**（閉店時に残るお金 ¥3,035 と ¥2,914）。**全部適用**。
4. **（15秒）データ＆AI。** 73,000行、12か月。学習に使っていない週で 27.9% → 13.5%。学習曲線：「店が増えるほど予測が良くなる」。

ショートカット：1〜5キーでステップ、Rで天気、Dでデータ＆AI、Iで説明の表示／非表示。URLで場面を指定：`index.html?fresh&clock=18:30&wx=heavier`（説明も出すなら `&details=1`）。

### 7. 動かし方・テスト・足りないもの

- **動かす：** `index.html` をダブルクリック、または `npm run dev` → http://localhost:8000/。`npm run dev` にはNodeが必要だが、パッケージは不要。
- **AIのメモ読みも使う：**
  1. `.env` に `AIAND_API_KEY=<キー>` を書く（gitに入らない、コミットしない）。
  2. `npm run dev:ai` を実行（Node 20.6以上）。
  3. キーがなければキーワードの予備を使う。
- **計算のテスト：** `npm test`（= `node tests/calc.test.js`）。S1、S2、学んだ係数、学習に使っていない週の精度、ケースとの照合。14項目。
- **画面のテスト：**
  1. `npm run dev` を実行。
  2. `tests/v2.html?fresh`（48項目、画面を通したS1/S2）と `tests/v2-note.html?fresh`（9項目）を開く。
  3. ほかは `tests/README.md` に一覧。
- **足りないもの：**
  - データはシミュレーションなので、効果は仮定。パイロットで本物に置き換える。
  - 値引きの効果（20%引きで1.4倍売れる）と、予約のうち30%が「新しいお客さん」という数字は仮定。
  - デモの店は1つで、回帰はどの店にも同じ効果を学ぶ。
  - 古いページ `v1.html` は昨夜の版で、比べるために残している（`GUIDE.md` を参照）。
