# FreshFlow — Cook the right amount. Price what's left.

**NextGen Hackacase 2026 · Case 02 "Beyond the Shelf"** (Yamabuki Retail HD, a fictional Kansai supermarket chain)

FreshFlow is a store app for supermarket deli teams. The evening before, it suggests how much to cook and lets the chief record why they change a number. At 18:30 it tells the evening worker what to discount, and by how much. Each night's log improves the rules. Head office pays per store; the chief and the evening worker use it.

[日本語は下にあります / Japanese below](#日本語)

---

## For evaluators: start here

| What | Link |
|---|---|
| **Pitch slides** (3 min, English) | [Google Slides](https://docs.google.com/presentation/d/12vifiHVTWkOjkR4mQ_QScyMfnibGOQDf/edit?usp=sharing) · backup: [`FreshFlow-pitch.pptx`](app/final/pitch/deck/FreshFlow-pitch.pptx) |
| **Live prototype: store app** | [Tomorrow's plan](https://tetroid256.github.io/NextGenHackacase/app/final/store/?lang=en#/plan) · [Markdowns](https://tetroid256.github.io/NextGenHackacase/app/final/store/?lang=en#/count) · [Closing log](https://tetroid256.github.io/NextGenHackacase/app/final/store/?lang=en#/close) |
| **The demo scene, ready to view** | [Chief changes 43 → 48 for a sports day](https://tetroid256.github.io/NextGenHackacase/app/final/store/?lang=en#/plan?embed=1&preset=s1) · [Heavier rain than forecast → 20% off](https://tetroid256.github.io/NextGenHackacase/app/final/store/?lang=en#/count?embed=1&preset=count-s1) |
| **Pitch pages** (problem, the app in frames, results, business model, assumptions) | [Open](https://tetroid256.github.io/NextGenHackacase/app/final/pitch/?lang=en) |
| **Tests** (22 known-answer checks, in the browser) | [Open](https://tetroid256.github.io/NextGenHackacase/app/final/tests/) |
| Walkthrough videos | [`plan.mp4`](app/final/pitch/deck/plan.mp4) · [`count.mp4`](app/final/pitch/deck/count.mp4) (GIFs below) |

All data in the prototype is simulated and labelled "Mock data" on screen.

| Tomorrow's plan (chief, 16:30) | 18:30 markdowns (evening worker) |
|---|---|
| ![Tomorrow's plan walkthrough](app/final/pitch/deck/plan.gif) | ![18:30 markdowns walkthrough](app/final/pitch/deck/count.gif) |

### A 2-minute path through the prototype

1. **Tomorrow's plan.** Tap *Karaage*: the receipt shows the last 4 same weekdays at full price (average 50), half-price sales left out, and the rain forecast ×0.85, so FreshFlow suggests **43**. Press **+5** (the chief knows about a school sports day): **48**. The reason chips appear; tap **Local event** and **Confirm plan**.
2. **Markdowns at 18:30.** Karaage has **10 left**. Rain was forecast, and the weather data says *heavy rain*: **20% off, 10 stickers at ¥318** (not half price). Switch the weather to *rain* (as forecast): **no discount**, because the chief already cooked less. Print the sticker sheet.
3. **Closing log.** Record what was thrown away and when items sold out; this is the data a POS history does not have.
4. **Pitch pages → Same night twice / 12 weeks.** On the same simulated demand: one night goes from **12 packs thrown away to 0**; over 12 weeks in 5 stores, waste falls **4.6% → 1.6%** of sales and markdowns **8.0% → 3.0%** (upper bound: every suggestion followed).
5. **Pitch pages → Learned rules.** A regression on 73,000 mock sales rows misses by **13.5%** on 8 weeks it never saw, against **27.9%** for today's way and 19.5% for a 4-week spreadsheet.

---

## The problem

- Deli markdowns and waste cost Yamabuki **≈¥2.0bn a year** (¥1.28bn markdowns + ¥745m waste, Exh. 1), over twice its ¥870m operating profit (Exh. 6).
- Cooking is planned the evening before from last year's sales and gut feel; forecasts miss by **±27%** (Exh. 5). After 19:00 one worker spends **50–70 minutes** putting half-price stickers on (Exh. 5).
- Experienced chiefs' stores waste **3.2%**, others **6.3%** (Exh. 5): the know-how exists but stays in a few heads. One October night at the Toyonaka store, 38 kg went in the bin (case p.2).

## What FreshFlow does

| When | Who | What the app does |
|---|---|---|
| 16:30, day before | Deli chief | Suggests tomorrow's amount per item from the last 4 same weekdays at full price × tomorrow's weather × local events (+ pre-orders). The chief decides; any change shows one-tap reasons. |
| 18:30 and 20:00 | Evening worker | After a count, picks 0 / 20 / 30% (50% only in the last hour) to leave the most money by closing. It discounts only when today's weather is worse than forecast. Never above normal price. Prints the stickers. |
| Closing | Evening worker | Logs what was thrown away and sell-out times. |
| Next day | Head office | Logs and reasons revise the learned rules; "local event" reasons are shared with nearby stores. |

*In the prototype the closing log is recorded and shown; feeding it back into the next day's rules is the next step. The learned rules shown come from the regression on mock history.*

**Business model:** ¥50,000 per store per month, paid by head office. Pilot: up to 5 stores for 12 weeks, unpaid, against control stores (Exh. 9). Target value ≈¥2.7M in the pilot and **≈¥200M a year across 85 stores** (≈23% of operating profit), ≈¥2.4M back to each store a year (≈4× the fee). These are targets from the deck formula, measured in the pilot.

## How the prototype meets the Day 2 brief

| Brief | Where to see it |
|---|---|
| A clear customer problem | Pitch pages → Problem; slides 2–3 |
| Meaningful working functionality | Store app: plan, markdowns, printing, closing log; every number calculated live |
| Primary user journey tied to the business model | Chief → evening worker → closing → rules; pitch pages → Value & business model |
| AI where it adds value | A regression learned once from history and run as rules a chief can check (Learned rules page); no language model |
| Cite research, label assumptions | Pitch pages → Assumptions & sources; slide appendix. No outside research is used. |
| Respect the case constraints | Daily item-level sales only, no live stock (Exh. 9); new work within 30 min a day (Exh. 9); no new hardware |
| Simulated data, working core journey | Seeded mock data, labelled on every screen |

## How it is built

- **Static web app.** No server, no build, no libraries. It opens from a file and works offline. GitHub Pages hosts it from `main`.
- **Calculations** (`app/final/js/engine.js`, pure functions):
  - Cooking: `suggestion = round( avg(last 4 same weekdays, full price) × weather(forecast) × event + pre-orders × 0.3 )`. Half-price sales never count as demand.
  - Markdown: for each option `d`, `V(d) = sold × price × (1 − d) − unsold × disposal fee − λ × d × price × min(left, D)`, where `D = expected full-price sales × share after now × (actual weather ÷ forecast weather)`. Pick the largest allowed `V(d)`.
- **Learned rules** (`data.js`, `model.js`, `rules.js`): a multiple regression on log demand over 12 mock months (5 stores × 40 items), tested on 8 held-out weeks.
- **12-week replay** (`replay.js`): both ways run on the same demand; today's way is calibrated to the case (waste 4.6%, markdowns 7.9%, Exh. 7).
- **Tests:** `app/final/tests/index.html` (22 checks: the spec's known answers, the demo scene, the ±N buttons, the regression).
- **Run locally:** open `app/final/index.html`, or `python -m http.server --directory app/final` and visit http://localhost:8000.

## Repository map

```text
app/final/            The prototype (live on GitHub Pages)
  store/              Store app: tomorrow's plan, markdowns, closing log
  pitch/              Pitch pages; pitch/deck/ has the PPTX, videos and GIFs
  js/                 Shared calculations, mock data, regression, replay, JA/EN strings
  tests/              Known-answer tests
app/demos/<name>/     Four team members' Day 2 demos (an in-team competition; the best parts went into app/final)
docs/                 Day 1 and planning documents (JA/EN)
  case/               The case PDF
  pitch-deck.md       Day 1 deck, full text
  day2/               Day 2 design, competition brief, final plan
  context.md          Team context and verified case figures
TEAM-AGREEMENT.md     The team's one-page agreement from Day 1
SIMPLE.en.md          Everything in one file (English); SIMPLE.md in Japanese
```

---

## 日本語

**FreshFlow：作る量を正しく。残りに値段を。** NextGen Hackacase 2026・ケース02「Beyond the Shelf」（架空の関西のスーパー、山吹リテールHD）。

スーパーの惣菜売場のための、店で使うアプリです。前の日の夕方に作る数を提案し、チーフが数を変えた理由を1タップで記録します。18:30には、夜の担当に何をどれだけ値引きするかを示します。毎晩の記録でルールが良くなります。料金は本部が店ごとに払い、使うのはチーフと夜の担当です。

### 評価する方へ

| 内容 | リンク |
|---|---|
| **発表スライド**（3分・英語） | [Google スライド](https://docs.google.com/presentation/d/12vifiHVTWkOjkR4mQ_QScyMfnibGOQDf/edit?usp=sharing)・予備：[`FreshFlow-pitch.pptx`](app/final/pitch/deck/FreshFlow-pitch.pptx) |
| **動くプロトタイプ：店のアプリ** | [明日の計画](https://tetroid256.github.io/NextGenHackacase/app/final/store/#/plan)・[値引き](https://tetroid256.github.io/NextGenHackacase/app/final/store/#/count)・[閉店の記録](https://tetroid256.github.io/NextGenHackacase/app/final/store/#/close) |
| **デモの場面** | [チーフが運動会で 43→48 に](https://tetroid256.github.io/NextGenHackacase/app/final/store/#/plan?embed=1&preset=s1)・[予報より強い雨で20%引き](https://tetroid256.github.io/NextGenHackacase/app/final/store/#/count?embed=1&preset=count-s1) |
| **発表用ページ**（課題、枠の中のアプリ、結果、ビジネスモデル、前提） | [開く](https://tetroid256.github.io/NextGenHackacase/app/final/pitch/) |
| **テスト**（22件） | [開く](https://tetroid256.github.io/NextGenHackacase/app/final/tests/) |

データはすべて模擬で、画面に「模擬データ」と表示しています。

### 2分で見る流れ

1. **明日の計画**：「唐揚げ」を押すと、直近4週の同じ曜日の定価分（平均50）、半額分を除くこと、雨の予報×0.85 から **43** と出ます。**+5** で **48**（運動会）。理由「地域の行事」を押して決定します。
2. **18:30の値引き**：残り **10個**。予報は雨、実際は大雨なので **20%引き・シール10枚・¥318**。予報どおりの雨なら **値引きなし**（前の日に少なく作っているため）。
3. **閉店の記録**：捨てた数と売り切れの時刻を記録します。売上のデータには無い情報です。
4. **発表用ページ → 同じ夜を2回／12週**：同じ需要で、1晩の廃棄は **12パック → 0**。5店・12週で廃棄率 **4.6% → 1.6%**、値引き率 **8.0% → 3.0%**（全員が提案に従った場合の上限）。
5. **発表用ページ → 学んだルール**：73,000行の模擬データの回帰。学習に使っていない8週での外れ方は **13.5%**（今のやり方は27.9%、4週平均の表計算は19.5%）。

### 課題・仕組み・ビジネスモデル

- 惣菜の値引きと廃棄は **年約20億円**（Exh. 1）で、営業利益8.7億円（Exh. 6）の2倍以上。予測は **±27%** 外れ、19時以降は1人が **50〜70分** シールを貼る（Exh. 5）。経験のあるチーフの店は廃棄 **3.2%**、それ以外は **6.3%**（Exh. 5）。
- 前日16:30にチーフが計画 → 18:30・20:00に夜の担当が値引き（予報より天気が悪いときだけ、定価より上げない、50%は最後の1時間だけ）→ 閉店の記録 → ルールの見直し。
- プロトタイプでは、閉店の記録は記録と表示までで、次の日のルールに反映する部分はこれからです。
- 料金は1店 月5万円（本部が払う）。パイロットは最大5店・12週・無償（Exh. 9）。目標はパイロットで約270万円、85店で年約2億円（営業利益の約23%）、1店に年約240万円（料金の約4倍）。

### 作り

サーバーもビルドもライブラリも使わない静的なウェブアプリで、ファイルを開くだけで、通信なしでも動きます。計算は `app/final/js/engine.js`、回帰は `data.js`・`model.js`・`rules.js`、12週の再現は `replay.js`、テストは `app/final/tests/`。前提と出典は、発表用ページの「前提と出典」とスライドの付録にあります。外部の調査は使っていません。

### フォルダ

`app/final/`（プロトタイプ：`store/` 店のアプリ、`pitch/` 発表用、`js/` 共通の計算）、`app/demos/<名前>/`（メンバー4人のデモ。チーム内コンペの結果を `app/final` にまとめた）、`docs/`（1日目と設計の資料、ケースPDF）、[`TEAM-AGREEMENT.md`](TEAM-AGREEMENT.md)、[`SIMPLE.md`](SIMPLE.md)（全部のまとめ）。
