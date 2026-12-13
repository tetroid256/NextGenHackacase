# Final demo plan: tetroid as the base / 最終版デモの設計（tetroid を土台に）

Status: **proposal for the team to change**. It sets out what goes into `app/final/`, how it is built, and the order of work. Case numbers cite the exhibit; the rest is an assumption.
状態：**チームで変えてよい提案**。`app/final/` に何を入れ、どう組み立て、どの順で作るかをまとめました。ケースの数字には出典を付け、それ以外は仮定です。

`app/demos/shun-meme/REPORT.md` §7 は、shun-meme を土台にする案を出しています。ここでは、チームの判断に従って tetroid を土台にし、shun-meme からは12週の再現など一番強い部分を取り込みます。

---

## 日本語

### 1. 方針

- **土台は tetroid。**依存もビルドも無く、ファイルを開くだけで動きます。日英の切り替え（`i18n.js`）と、→キーの台本（`SCRIPT`）もそろっています。計算（`engine.js`）は画面から切り離した純粋な関数なので、ほかのデモの計算を差し込みやすい形です。
- **ほかの3つから、一番強い部分だけを取り込む。**技術と「AIはどこか」の説得力は jasonpats、お金の証拠と発表の安全さは shun-meme、現場の操作感は cheukman-yang から取ります。
- **チームの決まりは変えない。**定価より上げない、50%は閉店前60分だけ、原価の下限は置かない、半額で売れた分は需要に数えない、天気は「予報」と「実際との差」の2段階、決めるのは人。この案では LLM は使いません。客向けの画面は作りません。
- **デモの場面はS1・S2のまま。**雨の予報で43個作り、運動会で48に変え、18:30に10個残り、予報より強い雨なら20%引き、予報どおりなら値引きなし。

### 2. 取り入れる部品

| 元のデモ | 取り入れる部品 | 最終版での形 | 効く評価基準 |
|---|---|---|---|
| **jasonpats** | 73,000行の重回帰（`data.js`、`model.js`） | tetroid の「学んだルール」の推定を、この回帰に置き換える。倍率（雨×0.85など）と、学習に使った日数を回帰から出す | 技術、新しさ |
| jasonpats | 学習に使っていない週での当たり方の比較（今のやり方 27.9% → 回帰 13.5%）と学習曲線 | ルール帳に「当たり方」の欄を足す。1日目Q2（10年分のデータとの違い）への答えになる | 技術、ケースへの適合 |
| jasonpats | 料理名を押すと根拠が開く画面（`item.js`） | 画面Aの品名を押すと、計算の手順、使ったデータ、8週分の「見込みと実際」が横から開く | UX、技術 |
| jasonpats | 売り切れた日の本当の需要の補正 | 4週平均を出すときに使う（`data-and-calc.md` §3.1 の2） | ケースへの適合 |
| **shun-meme** | 12週の再現（今のやり方をケースの廃棄4.6%・値引き7.9%に合わせたもの）と週ごとのグラフ | 「同じ夜を2回」のあとに「これを12週・5店で」の画面を足す。上限（全員が提案に従う場合）と、控えめな見積もり（デッキの式、約270万円）を並べる | ケースへの適合、技術 |
| shun-meme | ▶ デモ再生ボタン（自動で進む台本） | tetroid の `SCRIPT` を、ボタン1つで決まった間隔で進める。途中で→キーでも操作できる。録画の予備にも使える | 発表 |
| shun-meme | シールの印刷プレビュー（ラベルの一覧と印刷ボタン） | 画面Bの「シールを印刷」から開く | UX、ケースへの適合 |
| shun-meme | アプリの中の自己テスト | ルール帳から開ける「計算チェック」。正解例（C1〜C4、M1〜M4、S1・S2、R1）を、その場で審査員に見せられる | 技術 |
| **cheukman-yang** | 数を変えるボタン（±N） | 下の §4 の「足していく」形に変えて取り入れる | UX |
| cheukman-yang | 理由のボタンに「目安」を添える | 理由のチップに、成績表から出した目安（例：地域の行事 +23%→+10個）を小さく出す | UX、新しさ |
| cheukman-yang | 「昨日の売上は使わない」を並べて見せる表示 | 計算のレシートに、昨日の売上を取り消し線つきで並べ、4週の同じ曜日の平均を使うことを見せる | ケースへの適合（1日目の誤解への答え） |
| cheukman-yang | お金の内訳の図（廃棄＋値引き−共食い）と、1店あたりの回収（月5万円で約4倍） | 価値の画面に棒グラフ1本と、1店あたりのカードを足す | 発表、ケースへの適合 |

**取り入れないもの**：LLM とその中継（この案では使わない）、客のスマホ画面と予約の受取番号（要項で作らないと決めたもの）、原価の下限（チームの決定と食い違う）、Next.js とサーバーの API（会場で通信が無くても動かすため）、v1 の古い画面。

### 3. 全体の構成

```text
app/final/
  index.html
  css/style.css            tetroid の見た目（伝票と値札）を土台に
  js/
    params.js              数字はすべてここ（出典つき）
    data.js                jasonpats：模擬の12か月（5店×40品目×365日）を作る
    model.js               jasonpats：重回帰、当たり方の比較、学習曲線
    rules.js               回帰の結果を店のルール（倍率と日数）に丸める
    engine.js              tetroid：作る数、理由のルール、値引き、1晩の比較、価値の計算
    replay.js              shun-meme：12週の再現（今のやり方の調整つき）
    scene.js               デモの場面（S1・S2）を固定する
    i18n.js                画面の言葉（日本語・英語）
    screens/               plan.js / count.js / night.js / replay.js / rules.js / value.js / item.js
    demo.js                →キーの台本と、▶ デモ再生
    app.js                 画面の切り替えと状態
  tests/
    index.html             ブラウザでのテスト（アプリの「計算チェック」も同じものを使う）
    run.cjs                Node でのテスト（Node がある人向け）
  screenshots/
  README.md                要項の8項目
```

**データの流れ**

1. `data.js` が模擬の履歴を作る（本物では、パイロットで出る品目別の日別売上、Exh. 9）。
2. `model.js` が回帰で、天気・曜日・行事などの効き方を学ぶ。
3. `rules.js` が、それを店で使う倍率に丸める（例：雨 ×0.85、473日分から）。
4. 画面Aが、4週の同じ曜日の定価分 × 明日の予報 × 行事で、作る数を出す。チーフが変えたら理由を記録する。
5. 画面Bが、18:30の残りと「今日の実際÷予報」で、値引きを選ぶ。
6. 同じ夜の比較と12週の再現が、今のやり方とFreshFlowを同じ需要で比べる。
7. 閉店の記録と理由が履歴に足され、ルールを見直す（デモでは成績表で見せる）。

### 4. 数を変えるボタン（±N）の仕様

cheukman-yang のボタンは、押した数に「置き換わる」形です（+5 を2回押しても +5 のまま）。最終版では、**押すたびに足していく**形にします。

- **ボタン**：`−5` `−1` `+1` `+5`（大きさ60px以上）と、「提案に戻す」
- **動き**：押すたびに、今の数に足し引きする。+5 を2回押すと +10 になる。0 より下にはならない。
- **表示**：大きな数字（例：53）と、その下に「提案 43 → 53（+10）」。押すたびに数字が一瞬ふくらむ。
- **理由のチップ**：数が提案と違えば必ず出す。提案から15%以上離れたら理由を必須にする。メッセージは割合ではなく個数で出す（「提案より10個多いので」）。
- **目安**：チップに、成績表から出した目安を小さく添える（例：地域の行事 目安 +10個）。押しても数は自動では変わらない（決めるのはチーフ）。
- **デモでの操作**：+5 を1回で 43 → 48。S1 の場面がボタン1回で出せる。
- **テスト**：「+5 を2回 → +10」「−5 で 0 より下にならない」「43 → 48 でチップが出て、必須ではない」「43 → 50 で必須になる」。

### 5. 画面とデモの流れ

| 手順 | 画面 | 見せるもの |
|---|---|---|
| 1 | A 明日の計画 | 唐揚げ43。計算のレシート（4週の同じ曜日、昨日の売上は使わない、半額22個を除外、雨×0.85は473日分から学習） |
| 2 | A | 品名を押して根拠を開く → 閉じる |
| 3 | A | +5 を1回で48、理由「地域の行事」、決定 → 厨房への表示と、近くの3店への共有 |
| 4 | B 18:30 | 10個残り、予報より強い雨 → 20%引きシール10枚・¥318（S1） |
| 5 | B | 同じ数で、雨が予報どおりなら値引きなし（S2） |
| 6〜8 | 同じ夜を2回 | 18:30 → 2回目 → 閉店。捨てる唐揚げ 12パック → 0 |
| 9 | 12週・5店 | 同じ需要で、今のやり方（廃棄約4.6%・値引き約7.9%）とFreshFlow |
| 10 | ルール帳 | 学んだルール、当たり方の比較（27.9% → 13.5%）、チーフ対提案の成績 |
| 11 | 価値 | 5店・12週 約270万円、85店・1年 約2億円（目標）、1店あたり約4倍 |

- **▶ デモ再生**：上の11手順を、1手順4〜6秒で自動で進める（合計約60秒）。
- **→キー**：手で1手順ずつ進める。発表ではこちらを使い、録画の予備には自動再生を使う。

### 6. 直すもの（監査で見つかったもの）

| 対象 | 直すこと |
|---|---|
| tetroid | `history.replaceState` を、ファイルとして開いたとき（`file://`）でも止まらないようにする（失敗しても描き直す） |
| tetroid | 過去の夜で、実際の天気を二重に掛けている（需要に実際の天気を入れたあと、値引きでもう一度掛けている） |
| tetroid | 成績表の偏り（売り切れた日の数字が低く記録される分）。jasonpats の売り切れの補正で直る |
| tetroid | リセットでスライダーと「1日目の質問」の表示も初期化する（台本を進めたときは残す） |
| tetroid | 画面Bで手入力した残り数を、同じ夜の比較にも使う |
| tetroid | スクリーンショットを入れる |
| shun-meme の再現 | 取り込むときに、作業時間の換算とチーム仕様（`data-and-calc.md`）との違いを確かめる。20:00のラウンドの不具合は、shun-meme 側で直し済み（4fa5341） |
| jasonpats の再現 | 回帰の結果と12週の再現で、今のやり方の数字がずれていた（REPORT.md の指摘）。最終版では、再現は shun-meme のものに1本化する |

### 7. 進め方（次のステップ）

| 順 | やること | 担当（案） | 目安 |
|---|---|---|---|
| 1 | この設計をチームで決める（土台、取り入れる部品、取り入れないもの） | 全員 | 10分 |
| 2 | `app/final/` に tetroid をコピーし、§6 の tetroid の直しを入れる | Technical 1 | 30分 |
| 3 | ±N ボタンと、理由の目安を入れる | Technical 1 | 30分 |
| 4 | jasonpats の `data.js`・`model.js` を移し、`rules.js` で倍率を出す。正解例が変わらないことをテストで確かめる | Technical 2 | 60分 |
| 5 | 料理名を押すと根拠が開く画面と、ルール帳の「当たり方」を足す | Technical 2 | 45分 |
| 6 | shun-meme の12週の再現とグラフを移す | Technical 1 | 45分 |
| 7 | ▶ デモ再生、シールの印刷プレビュー、計算チェック | Technical 1 | 30分 |
| 8 | 価値の画面にお金の内訳の図と、1店あたりのカード | Technical 2 | 20分 |
| 9 | 日英の文言、README の8項目、スクリーンショット | Marketing | 並行 |
| 10 | 数字の検算（S1・S2、約270万円、12週の再現）と、通しのリハーサル | Business | 並行 |

**危ないところと備え**

- **jasonpats の模擬データは40品目、tetroid は10品目。**画面に出すのは上位10品目だけにし、回帰は40品目で回す。デモの場面（唐揚げ）は `scene.js` で固定し、回帰の結果に左右されないようにする。
- **計算の差し替えで、正解例が崩れる。**手順4のあと、テスト（C1〜C4、M1〜M4、S1・S2）が全部通るまで次へ進まない。
- **時間が足りない。**削る順：お金の内訳の図 → シールの印刷プレビュー → 学習曲線 → 料理名の根拠の画面。12週の再現と ±N ボタンは残す。

### 8. 決めてほしいこと

- この設計でよいか（特に、土台を tetroid にすること）
- 発表は英語で、画面も英語表示で見せるか
- 予約の扱い（普通の棚か受取棚か、PR #6）。最終版の画面Aには予約の行（0）だけを残す
- 作る数の丸め（四捨五入の43か、デッキの42か）

---

## English

### 1. Approach

- **Base: tetroid.** No build or dependencies, opens from a file, already has a JA/EN dictionary and the arrow-key script, and a pure `engine.js` that other entries' calculations can plug into.
- **Take only the strongest parts** of the other three: jasonpats for the model and "where is the AI", shun-meme for the money proof and safe presenting, cheukman-yang for hands-on controls.
- **Team rules stay:** never above normal price, 50% only in the last hour, no cost floor, half-price sales are not demand, weather forecast vs actual, people decide. No LLM and no shopper screen in this entry.
- **Demo scene stays S1/S2.**

`app/demos/shun-meme/REPORT.md` §7 proposes shun-meme as the base; this plan follows the team's choice of tetroid and grafts shun-meme's 12-week replay in.

### 2. Parts to take

- **jasonpats:** the 73,000-row regression (`data.js`, `model.js`) replaces tetroid's learned-rule estimate; the held-out accuracy (27.9% → 13.5%) and learning curve join the rule book; tapping a food name opens its steps, sources and an 8-week forecast-vs-actual chart; the sold-out demand correction feeds the 4-week average.
- **shun-meme:** the 12-week replay calibrated to the case (waste 4.6%, markdowns 7.9%) with its chart, as a new screen after "same night twice", showing the ceiling next to the deck-formula floor (≈¥2.7M); a ▶ play-demo button driving tetroid's script; the sticker print preview; the in-app self-test.
- **cheukman-yang:** the ±N buttons, reworked to add up (below); a typical-effect hint on each reason chip; yesterday's sales shown struck through next to the 4-week same-weekday average; the value bridge (waste + markdowns − cannibalisation) and the per-store payback (≈4×).
- **Not taken:** the LLM and its relay, the shopper phone and pickup numbers, the cost floor, Next.js and its server API, the old v1 pages.

### 3. Structure

`app/final/` with `params.js`, `data.js` and `model.js` (jasonpats), `rules.js` (rounds the regression into store rules), `engine.js` (tetroid), `replay.js` (shun-meme), `scene.js` (pins S1/S2), `i18n.js`, `screens/*.js`, `demo.js` (arrow keys and ▶ play), `app.js`; `tests/index.html` and `tests/run.cjs`; `screenshots/`; README with the eight items. Data flows from mock history → regression → store rules → plan → 18:30 pricing → same-night comparison and 12-week replay → closing log and reasons back into the rules.

### 4. ±N buttons

`−5 −1 +1 +5` and "back to suggestion". Each tap adds to the current number, so +5 twice is +10; never below 0. Show the big number and "suggested 43 → 53 (+10)", with a short pop per tap. Reason chips appear on any change, a reason is required at 15%+, and the message counts packs ("10 more than suggested"). Each chip shows a hint from the scorecard (e.g. local event, typical +10) without changing the number. In the demo, one tap of +5 takes 43 to 48 (S1). Tests: +5 twice → +10; −5 floors at 0; 43 → 48 shows chips, not required; 43 → 50 requires a reason.

### 5. Demo flow

Eleven steps: plan and receipt, open the food's evidence, +5 to 48 with "local event" and confirm, 18:30 heavier rain → 20% (S1), rain as forecast → no discount (S2), same night twice (three steps, 12 → 0 packs), 12 weeks × 5 stores, rule book (learned rules, accuracy, scorecard), value (≈¥2.7M, ≈¥200M target, ≈4× per store). ▶ plays them at 4–6 s each (≈60 s); arrow keys step by hand.

### 6. Fixes from the audits

tetroid: language toggle must not stop on `file://`; past nights apply actual weather twice; scorecard bias (fixed by the sold-out correction); reset clears sliders and question tags; screen B's manual counts feed the night comparison; add screenshots. shun-meme's replay: check staff-minute conversion and spec differences on import (its 20:00 round bug is already fixed, 4fa5341). One replay only (shun-meme's), since jasonpats' two simulations disagree.

### 7. Next steps

Agree the plan → copy tetroid to `app/final/` with its fixes → ±N buttons → port the regression and rules (tests must still pass) → food evidence panel and accuracy → 12-week replay → ▶ play, sticker preview, self-test → value bridge; Marketing on copy, README and screenshots, Business on number checks and rehearsal, in parallel. Cut order if late: value bridge → sticker preview → learning curve → evidence panel; keep the replay and ±N buttons.

### 8. Decisions needed

This plan (tetroid as base); presenting in English with the English UI; pre-order mode (PR #6); rounding (43 or the deck's 42).
