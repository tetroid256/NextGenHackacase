# Day 2 demo competition / 2日目 デモ・コンペ要項

Status: **draft for the team to change**. The brief for our in-team demo competition. Each AI coding agent takes its own stance, reads what came out of Day 1, decides what the demo must show and how, and builds a whole demo app (structure, features, calculations and screens) to make that case. Hand an agent this file; `docs/day2/data-and-calc.md` and `docs/day2/design.md` are references it may follow, extend or challenge.
状態：**チームで変えてよいたたき台**。チーム内のデモ・コンペの要項です。各AIコーディングエージェントが自分のスタンスを決め、1日目の議論を踏まえて「デモで何を、どう見せるべきか」を自分で判断し、それを見せるデモアプリを、構造・機能・計算・画面まで丸ごと作ります。このファイルを渡します。`docs/day2/data-and-calc.md` と `docs/day2/design.md` は参考資料で、従っても、広げても、反対してもかまいません。

---

## 日本語

### 0. 進め方（人が読む部分）

1. **各エージェントに、この要項と「スタンス」（§5 から1つ、または自由）を渡す。**エージェントは、デモで見せるべきことを自分で決め、そのための構造・機能・特徴・画面を作る。
2. **足切り（§6）を確かめる。**決まり（§2）と、デモの場面S1・S2が再現できるかだけを見る。
3. **審査する。**足切りを通った案を、2日目の評価基準に「構想」を加えて4人で採点する（§6）。
4. **仕上げる。**1位の案を土台にし、ほかの案の良い機能や構造を取り込む。Technical の2人が、選んだコードを読んで説明できるようにする。

これは指示に従う作業ではなく、コンペです。比べたいのは画面の違いだけではありません。**それぞれのスタンスで、1日目の議論のどこを受け止め、デモで何を見せるべきだと判断し、それをどう見せたか**です。その裏付けとして、何を作るか（機能）、どう組み立てるか（構造）、何で勝つか（特徴）も比べます。そのため、計算も各エージェントが自分で作ります。ただし台本の数字がそろうように、デモの場面S1・S2だけは全員に再現してもらいます。

### 1. お題（エージェントに渡す部分）

あなたは、スタートアップ FreshFlow のハッカソン用デモアプリのコンペに参加します。**自分のスタンスを決め、下の1日目の背景と審査員の反応を踏まえて、2日目のデモで何を見せるべきかを判断し、その見せ方で勝負してください。**アプリは構想から作ります。お題はケース02（架空の関西のスーパー「山吹」の惣菜の食品ロス）です。FreshFlow の一言は「作る量を正しく。残りに値段を。」です。

**知ってほしい背景**
- 惣菜の値引きと廃棄は年20億円規模。製造は前の日の夕方に、前年の売上と勘で計画され、予測は約27%外れる（Exh. 5）。夜は1人で50〜70分かけて半額シールを貼る（Exh. 5）。経験のあるチーフの店は廃棄3.2%、それ以外は6.3%（Exh. 5）。2023年の値引き端末は、天気と行事を無視したため、ほとんどの店で使われなくなった（ケース本文）。
- パイロットは最大5店・12週間、店の作業は1日0.5人時まで、使えるデータは品目別の日別売上だけで、リアルタイム在庫はない（Exh. 9）。
- 1日目に審査員から受けた質問：①天気は今日のものか明日のものか、予報が外れたらどうするか ②10年分のデータがあるチェーンなら自分でできるのでは ③チーフは売り逃しを恐れて作りすぎるのでは。ほかに「AIをどう使うのか」「年配の人が信頼して使い続けるか」「もっと新しい解決策を」と聞いていた。
- 同じケースのほかのチームは、余剰品を飲食店に売るマーケットプレイスと、客向けのARの値札アプリ＋AIの値付けを発表している。違いを出すこと。

**作るもの**
- **動くプロトタイプ**。模擬データと模擬連携はよいが、**静止画のモックアップは不可**（大会のルール）。
- 画面に出る数字は、**すべてあなたのアプリの計算から出す**。手で書いた数字を画面に置かない。
- 機能・構造・画面の数・見せ方は、あなたが決める。参考資料（`data-and-calc.md`、`design.md`）の画面A・B・Cの案に従う必要はない。従わない場合は、なぜ別の形が良いかを README に書く。
- 審査の基準：ケースへの適合25%、新しさ・独自性20%（「使い古しのアイデアではないか、新しい取り組み方か、独自のスタイルか」）、技術20%（「デモがあるか、どれだけ作り込んだか、伸ばしやすいか、AIで作ったモックではないか」）、使いやすさ15%、発表15%、審査員の好み5%。

### 2. チームで決まっていること（守る）

| 決まり | 中身 |
|---|---|
| LLM は使っても使わなくてもよい | 生成AIのAPI（ai& を含む）を使うかは、エントリーごとに決めて README に理由を書く。使う場合は：①APIキーを公開されるコードに書かない（中継を置くか、事前に生成して保存する）②数字は計算が出し、LLMには作らせない ③APIが止まっても画面が壊れない（決まった文に切り替える）④デモの場面S1・S2の答えを変えない。使わない場合の例：過去のデータから係数を学び、店ではルールベースの式で動かす |
| 値引き | 候補は 0／20／30／50%。50%は閉店前60分（20:00以降）だけ。**定価より上げない** |
| 原価の下限は置かない | 作った原価はもう戻らないので、原価より安くても、捨てるより売ったほうが得 |
| 半額で売れた分 | 需要に数えない |
| 天気 | 作る数は**明日の予報**、値引きは**今日の実際と今日の予報の差**で決める。予報どおりの雨なら、値引きを深くしない（雨の分は前の日に少なく作っている） |
| 決めるのは人 | 提案はするが、チーフや担当者がいつでも変えられる。変えた理由を記録できる |
| 作らない | 客向けの予約画面、ログイン、サーバー、データベース、実在のPOSや天気APIへの接続、画面上の電子棚札、音声入力 |

### 3. 全員が再現するデモの場面

台本の数字をそろえるため、これだけは全員の案で同じ答えにします。計算の方法は自由ですが、`data-and-calc.md` §3.2 の値引きの式を使えば、この答えになります。

- **S1**：唐揚げ（1パック398円）。直近4週の同じ曜日の平均50、明日は雨の予報 → 提案43。チーフが運動会のために48に変え、理由「地域の行事」を記録する。当日18:30に10個残り、雨は予報より強い → **20%引き**。
- **S2**：S1と同じだが、雨が予報どおり → **値引きなし**。

### 4. 技術と提出物

- 技術は自由。ただし、サーバーなしで動く静的なサイトにする（会場の通信が切れても止まらないため）。Vite＋React＋TypeScript なら `base: './'` と `#` の画面切り替えにする。PWA や Service Worker は使わない。
- 置き場所とブランチは `app/README.md` の決まりに従う：フォルダは `app/demos/<ID>/`、ブランチは `<ID>/demo` がおすすめ（ID は各自が決める。おすすめは GitHub のユーザー名）。
- `app/demos/<ID>/README.md` に、次を書く。
  1. **スタンスと見せどころ**：あなたのスタンス。1日目の議論（審査員の質問、ほかのチームとの重なり）のどこを受けて、デモで何を見せるべきだと判断したか。それをどう見せたか
  2. **構想**：誰の、どんな困りごとを、どう解くか（3行）
  3. **機能**：作った機能と、あえて作らなかった機能、その理由
  4. **構造**：計算と画面の分け方、データの流れ、伸ばし方（5店から85店、ほかのチェーンへ）
  5. **特徴**：ほかのチームや既存の仕組みと比べて、何で勝つか（3つ）
  6. **1日目の質問への答え**：3つの質問に、アプリのどこで答えているか
  7. **デモの流れ**：50秒の操作の順番
  8. 起動の方法、テストの走らせ方、できなかったこと
- 計算のテストを書く（S1・S2は必ず入れる）。
- 主な画面のスクリーンショット。

### 5. スタンスの例（1つを割り当てる。自由でもよい）

| スタンス | 中心に置くもの |
|---|---|
| ① 現場ファースト | チーフと夜の担当の作業を最短にする。56歳のパートが迷わないことを最優先 |
| ② 学習ループ | チーフの修正理由が、ルールの見直しと近くの店の提案に返る仕組みを主役にする |
| ③ 本部・CFO | 共食いの検証、店ごとの比較、5店から85店への見込みなど、お金を出す側の判断を主役にする |
| ④ 同じ夜をやり直す | ケースの冒頭の豊中の夜を、今のやり方とFreshFlowで比べて見せることを主役にする |
| ⑤ 自由 | エージェントが自分で一番勝てると思う構想を立てる |

### 6. 足切りと採点

**足切り（ここを通らない案は採点しない）**
- [ ] §2 の決まりを守っている（サーバーを使っていない、公開されるコードにAPIキーがない、定価より上げない、など）
- [ ] デモの場面S1・S2を、画面の操作で再現できる
- [ ] 画面の数字がすべて計算から出ている
- [ ] テストが通る
- [ ] Wi-Fiを切っても最後まで動く
- [ ] README の8項目がそろっている

**採点**（4人が各項目を10点満点でつけ、重みを掛けて合計）

| 項目 | 重み | 見るところ |
|---|---|---|
| **スタンスと見せ方** | 25 | 1日目の議論を正しく受け止め、デモで見せるべきことを選べているか。それが50秒で伝わる見せ方になっているか。機能の選び方（作らないものを含む）に筋が通っているか |
| ケースへの適合 | 20 | ケースの事実と制約（30分、日別データのみ、2023年の失敗など）に合っているか |
| 新しさ・独自性 | 20 | ほかのチームや既存の仕組みと違うか。見た目や体験が独自か |
| 技術・構造 | 20 | 計算の確かさ、構造の分かりやすさ、伸ばしやすさ、作りの丁寧さ |
| 使いやすさ | 10 | 初めて見た人が3秒で分かるか。現場の人が迷わないか。投影して読めるか |
| 審査員の好み | 5 | 自分が使いたいと思うか |

1位をそのまま使うだけでなく、2位以下の**機能や構造の良いところ**を取り込むことも前提にします。

### 7. 禁止すること

- APIキーや秘密の情報をコードに書くこと
- ケースPDFの文章や表をそのまま画面に貼ること（数字の引用はよい）
- 実在の会社や人の名前を、本物らしく使うこと（山吹と豊中店はケースの架空の名前なので使ってよい）
- `docs/` やほかの案のフォルダを書き換えること（意見は自分の README に書く）

---

## English

### 0. How we run it (for people)

1. **Give each agent this brief and one stance** (§5, or free). The agent decides what the demo must show, then the structure, features, edge and screens to show it.
2. **Check the gate (§6):** the team rules (§2) and the shared demo scene S1/S2.
3. **Score** the entries that pass, on the Day 2 rubric plus "concept" (§6), all four of us.
4. **Finish:** build on the winner and borrow good features or structure from the others. Both Technical members read the chosen code so they can explain it.

This is a competition, not a task list. We compare **how each stance reads Day 1, what it decides the demo must show, and how it shows it**, backed by what it builds (features), how (structure) and how it wins (edge). So each agent writes its own calculations; only the demo scene S1/S2 must match, to keep the script's numbers.

### 1. What to build (for the agent)

You are entering a competition to build, **from the concept up**, the hackathon demo for the startup FreshFlow. **Pick your stance, read the Day 1 background and judge reactions below, decide what the Day 2 demo must show, and compete on how you show it.** The case is Case 02 (deli food waste at Yamabuki, a fictional Kansai supermarket chain). Pitch line: "Cook the right amount. Price what's left."

- **Background:** deli markdowns and waste run to about ¥2bn a year; cooking is planned the evening before from last year's sales and gut feel, and forecasts miss by about 27% (Exh. 5); one worker spends 50–70 minutes on half-price stickers each night (Exh. 5); experienced chiefs bin 3.2% vs 6.3% (Exh. 5); the 2023 markdown device was dropped because it ignored weather and local events (case text). The pilot: up to 5 stores, 12 weeks, at most 0.5 staff hours a store a day, daily item-level sales only, no live stock (Exh. 9).
- **Day 1 judge questions:** (1) today's or tomorrow's weather, and what if the forecast misses; (2) a chain with ten years of data could do this itself; (3) chiefs over-cook for fear of lost sales. They also asked how AI is used, whether older staff will trust it, and asked for more novel solutions. Other teams on this case pitched a surplus marketplace for restaurants and a shopper AR price-tag app with AI pricing: be different.
- **Build** a working prototype (mock data and mock integrations are fine; static mock-ups are not). Every number on screen comes from your app's calculations. You choose the features, structure, number of screens and presentation; the references' screens A/B/C are optional, and if you depart from them, say why in your README.
- Rubric: case adherence 25%, innovation and originality 20%, technical 20% ("demo included, how well built, easily scalable or AI mockup"), UX 15%, presentation 15%, personal preference 5%.

### 2. Team decisions (follow them)

An LLM (including ai&) is optional: each entry decides and explains why in its README. If used: no API key in shipped code (use a small relay or pre-generate), numbers come from calculations never from the LLM, the screen survives an API failure (fall back to fixed text), and S1/S2 answers stay the same. Without one, an example is to learn factors from history and run them as transparent rules. Markdowns 0/20/30/50%, 50% only in the last 60 minutes, never above normal price. No cost floor (cooked food is sunk cost). Half-price sales are not demand. Weather: cooking uses tomorrow's forecast; markdowns use the gap between today's actual and forecast, so forecast rain does not deepen the discount. People decide and can record why they changed a number. Out of scope: shopper pre-order screen, login, server, database, real POS or weather APIs, on-screen digital labels, voice input.

### 3. Shared demo scene

- **S1:** karaage (¥398). Last-4-same-weekday average 50, rain forecast → suggest 43. The chief changes it to 48 for a school sports day and records "local event". At 18:30, 10 left, rain heavier than forecast → **20% off**.
- **S2:** as S1, but rain as forecast → **no discount**.
The markdown formula in `data-and-calc.md` §3.2 gives these answers; any method is fine if it does.

### 4. Tech and deliverables

Any stack, but a static site with no server (no PWA/service worker; with Vite use `base: './'` and hash routing). Folder `app/demos/<ID>/`, suggested branch `<ID>/demo` (each member picks the ID, e.g. their GitHub username; see `app/README.md`). README with: (0) your stance, which parts of Day 1 (judge questions, overlap with other teams) you responded to, what you decided the demo must show and how you show it, (1) concept in three lines, (2) features built and deliberately not built, with reasons, (3) structure: calculation/screen split, data flow, how it scales from 5 to 85 stores and to other chains, (4) three ways it wins, (5) where it answers the three Day 1 questions, (6) the 50-second demo path, (7) how to run and test, and what's missing. Tests for the calculations (S1 and S2 included). Screenshots.

### 5. Example stances (assign one, or free)

① Floor first (shortest work for the chief and evening worker). ② Learning loop (chiefs' reasons revise rules and nearby stores' suggestions). ③ Head office / CFO (cannibalisation proof, store comparison, 5 → 85 stores). ④ Replay the same night (the Toyonaka night, today's way vs FreshFlow). ⑤ Free.

### 6. Gate and scoring

- **Gate:** follows §2 (no server, no API key in shipped code, never above normal price); S1/S2 reproduce through the screens; no hand-written numbers; tests pass; works offline; README has all eight items.
- **Scoring** (0–10 per item, weighted): **stance and showing** 25 (reads Day 1 right, picks what the demo must show, lands it in 50 seconds, coherent feature choices), case adherence 20, innovation 20, technical and structure 20, UX and readability 10, personal preference 5. We expect to merge good features or structure from runners-up into the winner.

### 7. Don'ts

No API keys or secrets in code; no pasted case text or tables (citing numbers is fine); no real companies or people presented as real (Yamabuki and Toyonaka are the case's fictional names); do not edit `docs/` or other entries' folders.
