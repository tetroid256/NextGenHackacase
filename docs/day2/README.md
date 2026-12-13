# Day 2 build plan (draft) / 2日目の作る計画（たたき台）

Status: **draft for the team to change** (12 Dec 2026). Nothing here is decided until the team agrees; edit freely. Case numbers cite the exhibit; everything else is an **assumption**.
状態：**チームで変えてよいたたき台**（2026年12月12日）。チームが合意するまで何も決まっていません。自由に直してください。ケースの数字にはExhibit番号を付けています。それ以外は**仮定**です。

| File / ファイル | What it holds / 中身 |
|---|---|
| `README.md` (this file) | Scope, definition of done, requirements, schedule, rules, decisions / 範囲、完成の基準、機能要件、時間割、ルール、決めること |
| `data-and-calc.md` | Data types (the contract between the two builders), parameters, calculations with known answers, mock data / データの型（2人の境目）、パラメーター、正解つきの計算仕様、模擬データ |
| `design.md` | Data flow, sequence diagrams, modules/classes, screens, glossary / データの流れ、シーケンス図、部品（クラス）設計、画面、用語 |
| `agent-brief.md` | In-team demo competition brief: each AI agent picks a stance and shows what Day 1 says the demo must show / デモ・コンペ要項：各AIエージェントがスタンスを決め、1日目を踏まえた見せ方で競う |

Diagrams use Mermaid, which GitHub renders. / 図は Mermaid で書いています（GitHub で表示されます）。

---

## 日本語

### 1. 目標と評価基準

**目標：** チーフが画面を操作すると、実際に計算が動き、結果が変わるところを見せる。手で書いた表は使わない。

| 2日目の評価基準 | 配点 | 何で点を取るか |
|---|---|---|
| ケースへの適合 | 25% | 豊中の夜（p.2）を画面で再現し、廃棄・値引き・作業時間・正味の金額の変化を、ケースの数字から作った模擬データで見せる |
| 新しさ・独自性 | 20% | チーフが数を変えた理由を1タップで集め、近くの店の提案に返す（成績表、地域カレンダー） |
| 技術 | 20% | 作る数と値引き率の式が実際に動く。同じ需要の乱数で12週を再現する |
| 使いやすさ | 15% | タブレットで1画面1作業、大きなボタン、数字を押すだけ |
| プレゼン | 15% | 「昨日の夜8時半を画面でやり直す」流れ。審査員にチーフ役を頼む |
| 審査員の好み | 5% | 客として使う画面（明日の予約）があれば点になる可能性（できれば） |

### 2. 完成の基準（これが動けば提出できる）

- [ ] 画面A・B・Cが、公開URLでタブレット幅で動く
- [ ] 計算の正解例（`data-and-calc.md` §4）が全部合う
- [ ] 80秒のデモ（`design.md` §5）を、つまずかずに通せる
- [ ] 録画の予備がある

### 3. 機能要件（必要度つき）

必要度：**必須**＝これがないと提出できない／**できれば**＝時間が余れば、この順で／**やらない**

| ID | 機能 | 必要度 | 担当（案） | 効く評価基準 | 完成の確かめ方 |
|---|---|---|---|---|---|
| F1 | 模擬データの生成（seed付き、ケースの数字に合わせる） | 必須 | Tech 2 | 適合、技術 | 今のやり方の廃棄率が約4.6%、値引き率が約7.9%になる |
| F2 | 作る数の計算 | 必須 | Tech 2 | 技術 | 正解例C1・C2が合う |
| F3 | 値引き率の計算 | 必須 | Tech 2 | 技術 | 正解例M1〜M4と、デモの場面S1・S2が合う |
| F4 | 画面A：チーフの計画（上位10品目、提案と理由1行、変えたら理由を1タップ） | 必須 | Tech 1 | 新しさ、使いやすさ | 数を変えると理由のチップが必ず出る。15%以上なら理由が必須 |
| F5 | 画面B：18:30の数えと値引きの提案。「今日の予報／実際」の表示と、実際の天気の切り替え | 必須 | Tech 1 | 使いやすさ、適合 | 正解例S1・S2が画面で再現できる（唐揚げ残り10：予報どおりの雨で0%、予報より強い雨で20%） |
| F6 | 画面C：12週の再現（今のやり方とFreshFlowを同じ需要で比べる） | 必須 | Tech 2（画面はTech 1） | 適合、技術 | 廃棄・値引き・正味の金額・分が並ぶ |
| F7 | シールの印刷プレビュー | 必須 | Tech 1 | 使いやすさ | 品目・値引き後の価格・時刻が出る |
| F8 | パラメーターのスライダー（共食い、廃棄の削減など） | できれば① | Tech 1 | プレゼン、技術 | 動かすと画面Cの結果が変わる |
| F9 | チーフ対AIの成績表（理由ごとにどちらが近かったか） | できれば② | Tech 2 | 新しさ | 理由ごとの勝ち数が出る |
| F10 | 近くの店の地域カレンダー（「運動会で唐揚げ+5？」） | できれば③ | Tech 1 | 新しさ | 店を切り替えると提案が出る |
| F13 | 学んだルール：模擬の履歴から天気・曜日・行事の倍率を推定し、画面に「過去52回の雨の日から推定：×0.86」と出す | 必須 | Tech 2 | 技術、新しさ | 推定した倍率が `params` の値に近く、使った日数が出る |
| F12 | 客向けの予約画面 | できれば⑤（予約の方式が決まったら） | Tech 1 | 審査員の好み | 予約数が画面Aの入力に入る |
| — | 実在のPOS・天気APIへの本当の接続、ログイン、サーバー、電子棚札、原価の下限 | やらない | — | — | — |

### 4. 時間割（案、提出は12月13日17:00〜17:15）

| 時間 | Technical 1 | Technical 2 | Business | Marketing |
|---|---|---|---|---|
| 〜10:00 | 画面の骨組み、タブレットのレイアウト | 型、模擬データ（F1） | 模擬データの前提をケースの数字で確認 | デモの台本の下書き |
| 10:00〜13:00 | 画面A・B（F4・F5・F7） | 計算（F2・F3）と12週の再現（F6） | 画面Cの金額がデッキ5枚目の約270万円と合うか検算 | 2日目の発表スライドの構成 |
| 13:00〜15:00 | 画面C、つなぎ込み、F8 | F9、F11 | Q&Aの数字の準備 | 画面の文言、使いやすさの確認 |
| **15:00** | **機能の締め切り**（以後はバグ直しだけ） | | | |
| 15:00〜16:30 | 不具合の修正、公開 | 同左 | リハーサルで時間を計る | 録画の予備、リハーサル |
| 16:30〜17:15 | 提出 | | | |

### 5. 作業のルール（案）

- **フォルダとブランチは `app/README.md` の決まりに従う**（12月13日、メンバーそれぞれがデモを作ることに決定）：デモは `app/demos/<ID>/`、ブランチは `<ID>/demo` がおすすめ（ID は各自が決める。おすすめは GitHub のユーザー名。強制はしない）。自分のフォルダの中だけの変更は自分でマージしてよい。外に触れる変更は、もう1人が見てからマージする。
- 公開は GitHub Pages など（各デモが自分で決める）。
- 型（`data-and-calc.md` §1）を変えるときは、2人で合意してから。
- 15:00以降は新しい機能を入れない。
- 数字は `params` の1か所にまとめ、画面に直接書かない。

### 6. 決まったこと（12月13日）

- **LLM（ai& を含む）を使うかは、コンペのエントリーごとに自由**（旧F11はエントリーの判断に任せる）。チーム全体の決まりにはしない。このセッションの案では使わず、「AI」は過去のデータから倍率を学び、店ではルールベースの式で動かす形で見せる（F13）。本物では10年分のデータで一度学習し、その結果を式にする
- **原価の下限は置かない**。作った原価はもう戻らないので、原価より安くても売れれば捨てるより得
- **デモの天気の場面は正解例S1**（雨の予報で43、18:30に10個残り、予報より強い雨で20%引き）。台本も合わせた
- **デモアプリは、AIエージェントに作らせて社内でコンペにする**。各エージェントが自分のスタンスで、1日目の議論を踏まえて「デモで何を、どう見せるか」を決め、構造・機能・計算・画面まで作る。全員がそろえるのはデモの場面S1・S2とチームの決まりだけ。要項は `agent-brief.md`

### 7. 決めること

- [ ] この範囲と完成の基準でよいか
- [ ] 予約の扱い：受取棚か、普通の棚か（PR #6）。型の `preorderMode` と画面Aが変わる
- [ ] 客向け画面（F12）を作るか
- [ ] 技術：React（Vite）か、HTML＋JS か
- [ ] 提出物：URL、録画、発表スライドのうち何が必要か（2日目のフォームで確認）
- [ ] 録画の予備を、誰がいつ撮るか
- [ ] 作る数の丸め：四捨五入の43か、デッキの42か（`data-and-calc.md` の `rounding`）
- [ ] 今のやり方の調整の2つの値（`todayForecastError`、`todayOverCook`）を、今夜外で計算して決める（Tech 2）
- [ ] コンペのスタンス（`agent-brief.md` §5）を、どのエージェントに割り当てるか

---

## English

### 1. Goal and judging

**Goal:** show the chief operating the screens while real calculations run and the results change. No hand-written tables.

Judging (Day 2): case adherence 25%, innovation 20%, technical 20%, UX 15%, presentation 15%, personal preference 5%. How we score: replay the Toyonaka night (p.2) on mock data built from case numbers (adherence); one tap records why a chief changes a number and feeds nearby stores (innovation); live formulas and a 12-week replay on the same random demand (technical); tablet-first, one task per screen, big buttons (UX); "replay last night's 8:30 p.m." with a judge as the chief (presentation); a shopper pre-order screen could help personal preference (stretch).

### 2. Definition of done

- [ ] Screens A, B and C work at a public URL at tablet width
- [ ] All known-answer examples (`data-and-calc.md` §4) pass
- [ ] The 80-second demo (`design.md` §5) runs without a hitch
- [ ] A backup recording exists

### 3. Functional requirements

| ID | Feature | Priority | Owner (draft) | Check |
|---|---|---|---|---|
| F1 | Seeded mock data matched to case numbers | Must | Tech 2 | Today's way gives ≈4.6% waste, ≈7.9% markdowns |
| F2 | Cooking calculation | Must | Tech 2 | C1, C2 pass |
| F3 | Markdown calculation | Must | Tech 2 | M1–M4 and the demo scene S1–S2 pass |
| F4 | Screen A: chief's plan, one-line reasons, one-tap override reason | Must | Tech 1 | Reason chips always appear on a change; a reason is required at 15%+ |
| F5 | Screen B: 18:30 count, markdown suggestion, today's forecast vs actual weather with a switch | Must | Tech 1 | S1/S2 on screen: karaage 10 left, rain as forecast → 0%, heavier rain → 20% |
| F6 | Screen C: 12-week replay, today's way vs FreshFlow on the same demand | Must | Tech 2 (UI Tech 1) | Waste, markdowns, net yen, minutes shown |
| F7 | Sticker print preview | Must | Tech 1 | Item, price, time shown |
| F8 | Parameter sliders | Stretch 1 | Tech 1 | Moving them changes screen C |
| F9 | Chief-vs-AI scorecard | Stretch 2 | Tech 2 | Wins per reason shown |
| F10 | Nearby-store event calendar | Stretch 3 | Tech 1 | Switching store shows the suggestion |
| F13 | Learned rules: estimate weather, weekday and event factors from the mock history and show "from 52 past rain days: ×0.86" | Must | Tech 2 | Estimates close to `params`, days used shown |
| F12 | Shopper pre-order screen | Stretch 5 (after the pre-order decision) | Tech 1 | Counts flow into screen A |
| — | Real POS/weather integration, login, server, digital labels, cost floor | Won't | — | — |

### 4. Schedule, 5. Rules, 6. Decisions

See the Japanese sections: feature freeze at 15:00; folders and branches follow `app/README.md` (each member builds a demo in `app/demos/<ID>/`, suggested branch `<ID>/demo`, ID chosen by each member; self-merge inside your own folder, review for anything outside); agree before changing types; all numbers in one `params` object. Decisions tonight: scope, pre-order mode (PR #6), shopper screen, AI text, React vs plain JS, required submission items, who records the backup video. Decided (13 Dec): using an LLM (including ai&) is each competition entry's choice, not a team rule (old F11 left to entries; this session's entry uses none and shows "AI" as factors learned from history and run as rules, F13); no cost floor; the demo weather scene is known answer S1 (script updated); the demo app comes from an in-team competition: each AI agent picks a stance and decides what to show and how, matching only scene S1/S2 and the team rules (`agent-brief.md`). Still open: rounding (43 half-up vs the deck's 42); the two calibration values, computed tonight offline; and changing the script's 18:30 scene to known answer S1 ("10 left, heavier rain than forecast → 20%").
