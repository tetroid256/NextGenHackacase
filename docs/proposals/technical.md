# Proposal (Technical): Day 2 prototype and a 14-minute store workflow / 提案（Technical）：2日目のプロトタイプと、14分の店の作業

Status: **proposal** for the two Technical members (12 Dec 2026). From the operations/Day 2 and differentiation reviews. Minutes and simulation settings are **assumptions** unless an exhibit is cited.
状態：Technical担当2人への**提案**（2026年12月12日）。運用と2日目、差別化の改善レビューから。分数とシミュレーションの設定は、Exhibitを書いたもの以外は**仮定**です。

## 日本語

### 1. 2日目は3画面にしてはどうか

手で書いた表ではなく、実際に計算する画面にします（2日目の審査：ケースへの適合25、技術20、UX15）。

| 画面 | 中身 | 担当の案 |
|---|---|---|
| **A：チーフの計画画面** | 上位10品目の明日の数を提案し、理由を1行で出す。チーフが数を変えたら、理由を1タップ（近くの特売・地域の行事・人手不足・材料の余り・その他）。AIの数から±15%以上変えたときだけボタンを出す（仮定） | 1人目 |
| **B：18:30の数え入力と値引き** | 上位10品目の残りを＋−ボタンで入力。値引き率を `docs/ideas/markdown-logic.md` の式でその場で計算（0／20／30／50%から選ぶ）。「実際に雨」スイッチで提案が変わる | 2人目 |
| **C：12週の再現** | 今のやり方とFreshFlowを**同じ需要の乱数**で動かし、廃棄・値引き・共食い25%を引いた正味の円・作業の分を比べる。「チーフ対AIの成績表」と「近くの店の地域カレンダー」もここで見せる | 2人目（Aと共通の計算を使う） |

**作らないもの：** QR予約ページ。予約の方式（受取棚か普通の棚か）がまだ決まっておらず、作業も増えるため。予約は画面Aの入力1行（「予約3、うち新しい客1」）で見せる。

### 2. 計算を1つのループにつなげてはどうか

- **作る数：** いつもの見込み ＝ 直近4週の同じ曜日の平均（定価で売れた分だけ）× 天気 × イベント。明日の数 ＝ max（予約数、いつもの見込み ＋ 予約数 × 新しい客の割合）（PR #6）。
- **値引き：** 値引きの式の F に、作る数の「いつもの見込み」をそのまま使う。D ＝ F × s(t) × 当日の天気。
- **s(t)（時刻 t 以降に売れる割合）を2回使う：** 18時前に売り切れた品は、本当の需要が売上より多い。そこで「売上 ÷（1 − s(売り切れた時刻)）」で需要を補正する。値引きと売り切れの補正を、同じ曲線で学習できる。
- **変えた理由：** 作る数と値引きで同じ選択肢を使い、理由ごとに「AIとチーフのどちらが近かったか」を貯める。

### 3. 模擬データ（ケースの数字から作る）

| 設定 | 値 | 出どころ |
|---|---|---|
| 1店1日の惣菜売上 | 約52万円 | 16,198百万円 ÷ 85店 ÷ 365日（Exh. 7） |
| 予測誤差 | 品目・日ごとに±27% | Exh. 5 |
| 今のやり方の廃棄率 | 約4.6%（745 ÷ 16,198） | Exh. 7 |
| 今のやり方の値引き率 | 約7.9%（1,280 ÷ 16,198） | Exh. 7 |
| チーフの差 | 3.2%対6.3% | Exh. 5 |
| 乱数 | seed付きで、毎回同じ結果を再現 | 仮定 |

今のやり方（勘で作る数と、20時に半額）は、廃棄4.6%・値引き7.9%になるように調整します。そのうえで同じ需要でFreshFlowを動かします。

### 4. 技術

ブラウザだけで動かします。Vite＋React（または HTML＋JS）、計算はTypeScript、seed付きの乱数、localStorage、Chart.js、GitHub Pagesで公開。サーバーは使いません。

### 5. デモの流れ（約80秒）

1. 38kgの夜（p.2）を1行で見せる
2. 画面A：唐揚げは50 → 雨で42。チーフが運動会で45に変え、「イベント」をタップ
3. 画面B：18:30に10品目を数える（タイマー2分）。唐揚げ残り8 → 20%引き、寿司残り3 → 値引きなし。雨スイッチで提案が変わる
4. 画面C：12週の再現で、廃棄・値引き・分・正味の円が変わる。成績表と地域カレンダーを見せる
5. 月5万円と比べて、どれだけ得か

### 6. パイロットの作業を14分にする案（Q&Aと Marketing への材料）

| 作業 | 今の設計 | 削った後 |
|---|---|---|
| 17:00 チーフの計画確認（上位10品目） | 4分 | 4分 |
| バッチラベル | 6分 | **0分**（惣菜は当日売り切りなので品目単位で足りる。バッチバーコードがある惣菜は9%、Exh. 5） |
| 予約（受取棚の作業） | 8分 | **0分**（個食は普通の棚、PR #6） |
| 18:30 上位10品目を数える | 4分 | 4分 |
| 提案の確認と印刷 | 2分 | 2分 |
| 閉店60分前の数え直し | 2分 | 2分 |
| 閉店時の廃棄記録 | 計量5分 | **パック数の入力2分**（商品マスターの標準重量で換算） |
| **合計** | **31分** | **14分** |

シール貼りは今でも50〜70分（Exh. 5）なので、30分（Exh. 9）は「FreshFlowで増える作業」の上限として扱います（PR #8 の#1）。

### 7. 対照の取り方

パイロットは最大5店（Exh. 9）なので、対照店で計量する人を別に用意するのは難しいです。案：同じ店の上位10品目と11位以下を比べ、同じ店の前年同週（12か月の日別データ、Exh. 9）とも比べる。

### チームで決めてほしいこと

- [ ] 2日目は画面A・B・Cの3つにするか（QR予約ページは作らない）
- [ ] 担当を「1人目：画面A」「2人目：画面BとC、共通の計算」にするか
- [ ] バッチラベルをやめ、廃棄はパック数で記録するか（TEAM-AGREEMENT はバッチラベルをパイロットに入れている）
- [ ] 対照を「同じ店の11位以下と前年同週」にするか

## English

### 1. Three screens on Day 2

Screens that compute, not hand-written tables (Day 2 judging: case fit 25, tech 20, UX 15).

- **A, the chief's plan (member 1):** tomorrow's number for the top 10 items with a one-line reason; if the chief changes it by ±15% or more (assumption), one tap records why (nearby sale, local event, short-staffed, spare ingredients, other).
- **B, the 18:30 count and markdowns (member 2):** +/− buttons for what's left; the markdown rate is computed live with the formula in `docs/ideas/markdown-logic.md` (0/20/30/50%); a "it's actually raining" switch changes the suggestion.
- **C, a 12-week replay (member 2, sharing A's maths):** today's way vs FreshFlow on **the same random demand**, comparing waste, markdowns, net yen after 25% cannibalisation, and staff minutes; plus a "chief vs AI" scorecard and a nearby-store event calendar.

**Don't build** the QR pre-order page: the pre-order design isn't settled and it adds work. Show pre-orders as one input line on screen A ("3 pre-orders, 1 from new shoppers").

### 2. One loop

- **Cooking:** usual = last 4 same weekdays (full-price sales only) × weather × event; tomorrow = max(pre-orders, usual + pre-orders × new-shopper share) (PR #6).
- **Markdowns:** use the same "usual" as F; D = F × s(t) × today's weather.
- **Use s(t) twice:** items that sold out before 18:00 had more demand than sales; correct with sales ÷ (1 − s(sell-out time)). One curve serves both markdowns and sell-out correction.
- **Reasons:** the same choices for cooking and markdowns; track whether the AI or the chief was closer, per reason.

### 3. Mock data from the case

Daily deli sales ≈¥522k a store (Exh. 7); forecast error ±27% (Exh. 5); today's waste ≈4.6% and markdowns ≈7.9% of deli sales (Exh. 7); chiefs 3.2% vs 6.3% (Exh. 5); seeded random numbers (assumption). Calibrate "today's way" (gut-feel cooking, half price at 8 p.m.) to 4.6% / 7.9%, then run FreshFlow on the same demand.

### 4. Stack

Browser only: Vite + React (or HTML + JS), TypeScript maths, seeded RNG, localStorage, Chart.js, GitHub Pages. No server.

### 5. Demo (≈80 seconds)

38 kg night (p.2) → screen A: karaage 50 → 42 with rain, chief changes to 45 for a sports day and taps "event" → screen B: count 10 items (2-minute timer), karaage 8 left → 20% off, sushi 3 → no discount, rain switch → screen C: 12-week replay, scorecard, local calendar → compare with ¥50k a month.

### 6. A 14-minute pilot workflow (input for Q&A and Marketing)

Cut batch labels (same-day items can be managed per item; only 9% have batch barcodes, Exh. 5), pickup-shelf work (normal shelf, PR #6) and weighing (enter pack counts, converted with standard weights): 31 → 14 minutes (assumption). Stickers already take 50–70 minutes (Exh. 5), so treat 30 minutes (Exh. 9) as the limit on work FreshFlow adds (PR #8 #1).

### 7. Comparison group

With at most 5 pilot stores (Exh. 9), separate control stores with their own weigh-ins are hard. Option: compare the top 10 items with items ranked 11+ in the same store, and with the same week last year (12 months of daily data, Exh. 9).

### Decide as a team

- [ ] Build screens A, B and C on Day 2 (no QR page)?
- [ ] Split: member 1 screen A; member 2 screens B and C and the shared maths?
- [ ] Drop batch labels and log waste as pack counts? (TEAM-AGREEMENT currently has batch labels in the pilot)
- [ ] Use "items 11+ in the same store and last year's same week" as the comparison?
