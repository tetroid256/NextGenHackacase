# Day 2: data flow, sequences, modules and screens (draft) / 2日目：データの流れ、シーケンス、部品、画面（たたき台）

Status: **draft for the team to change** (12 Dec 2026). Types and formulas are in `data-and-calc.md`; scope and owners in `README.md`. The app runs in the browser only (no server), so the "back end" is a set of calculation modules.
状態：**チームで変えてよいたたき台**（2026年12月12日）。型と式は `data-and-calc.md`、範囲と担当は `README.md` にあります。アプリはブラウザだけで動く（サーバーなし）ので、「バック」は計算の部品の集まりです。

## 1. データの流れ / Data flow

```mermaid
flowchart LR
  subgraph Mock["模擬データ / mock data (seeded)"]
    POS["POSの日別売上<br/>DailySales"]
    WX["天気（予報・実際）<br/>WeatherDay"]
    EV["地域の行事・特売<br/>LocalEvent"]
    PO["予約<br/>PreOrder"]
  end
  POS --> DEM["需要の見込み<br/>DemandModel"]
  WX --> DEM
  EV --> DEM
  DEM --> COOK["作る数の提案<br/>CookingPlanner"]
  PO --> COOK
  COOK --> A["画面A：チーフの計画<br/>Screen A"]
  A -->|"数を変えたら理由<br/>CookingDecision"| LOG["理由の記録と成績<br/>ReasonLog"]
  LOG -->|"行事・特売"| EV
  A --> DAY["当日の販売（模擬）<br/>day simulation"]
  DAY --> B["画面B：18:30の数え<br/>Screen B"]
  B -->|"Count"| MD["値引き率の計算<br/>MarkdownEngine"]
  WX --> MD
  DEM --> MD
  MD --> B
  B --> CLOSE["閉店時の記録<br/>ClosingLog"]
  CLOSE --> POS
  CLOSE --> LOG
  POS --> REP["12週の再現<br/>Replay"]
  REP --> C["画面C：今のやり方 対 FreshFlow<br/>Screen C"]
  PARAMS["params（数字は1か所）"] -.-> DEM & COOK & MD & REP
```

閉店時の記録が翌日の売上の履歴と理由の成績に戻り、次の提案が良くなる、というループです。
The closing log feeds tomorrow's history and the reason scorecard, so the next suggestion improves.

## 2. シーケンス図 / Sequence diagrams

### 2.1 夕方：明日の計画 / Evening: tomorrow's plan

```mermaid
sequenceDiagram
  actor Chief as チーフ / Chief
  participant A as 画面A / Screen A
  participant Cook as CookingPlanner
  participant Dem as DemandModel
  participant Log as ReasonLog
  Chief->>A: 画面を開く / open
  A->>Cook: suggest(date, storeId)
  Cook->>Dem: usualEstimate(item, date) ×10
  Dem-->>Cook: usual, reasonText
  Cook-->>A: CookingSuggestion[] (10品目)
  A-->>Chief: 提案の数と理由1行 / numbers + one-line reasons
  Chief->>A: 唐揚げを43→48に変更 / change
  A-->>Chief: 理由のチップ（5つ。変えたら必ず出す）/ reason chips (always on change)
  A->>A: 変更幅 ≥ overrideThreshold なら理由は必須 / required at 15%+
  Chief->>A: 「地域の行事」をタップ / tap
  A->>Log: record(CookingDecision)
  Log-->>A: 近くの店にも共有 / shared to area calendar
```

### 2.2 18:30：残りの値引き / 18:30: pricing what's left

```mermaid
sequenceDiagram
  actor Staff as 夜の担当 / Evening worker
  participant B as 画面B / Screen B
  participant MD as MarkdownEngine
  participant Dem as DemandModel
  Staff->>B: 上位10品目の残りを＋−で入力 / enter counts
  Staff->>B: 今日の実際の天気（予報と並べて表示）/ actual weather vs forecast
  B->>MD: suggest(Count[], slot="18:30", forecast, actual)
  MD->>Dem: expectedFull(item, slot, w = actual ÷ forecast)
  Dem-->>MD: D
  MD->>MD: V(d) for d in {0,0.2,0.3}（0.5は閉店前60分だけ）
  MD-->>B: MarkdownSuggestion[]（選んだ率と理由）
  B-->>Staff: 唐揚げ20%、寿司なし / suggestions
  Staff->>B: 「シールを印刷」/ print
  B-->>Staff: 印刷プレビュー / print preview
```

## 3. 部品（クラス）設計 / Modules

```mermaid
classDiagram
  class MockData {
    +generate(seed, params) Dataset
  }
  class DemandModel {
    +observedDemand(sales: DailySales) number
    +usualEstimate(storeId, itemId, date) Estimate
    +expectedFull(storeId, itemId, date, slot, actualWeather) number
  }
  class CookingPlanner {
    +suggest(storeId, date) CookingSuggestion[]
    +needsReason(s: CookingSuggestion, final: number) boolean
  }
  class MarkdownEngine {
    +options(remaining, expected, item, slot, prevRate) MarkdownOption[]
    +suggest(counts: Count[], slot, weather) MarkdownSuggestion[]
  }
  class ReasonLog {
    +record(d: CookingDecision) void
    +scorecard(storeId) ReasonScore[]
    +areaHints(areaId, date) LocalEvent[]
  }
  class Replay {
    +run(dataset, strategy, weeks) ReplayResult
    +compare() ReplayResult[]
  }
  class Params {
    +values
    +set(name, value) void
  }
  DemandModel --> Params
  CookingPlanner --> DemandModel
  MarkdownEngine --> DemandModel
  Replay --> CookingPlanner
  Replay --> MarkdownEngine
  Replay --> MockData
  CookingPlanner ..> ReasonLog : CookingDecision
```

- 計算の部品は画面を知らない（純粋な関数にして、正解例でテストする）。/ Modules know nothing about screens: pure functions, tested with the known answers.
- 状態は localStorage に保存（リロードしても消えない）。/ State lives in localStorage.
- AIの文章（できれば④）は `reasonText` を作る部分だけを差し替える。失敗したら決まった文。/ AI text (stretch 4) only replaces how `reasonText` is written; template fallback.

**1つのデモのフォルダ内の構成の例（`app/demos/<ID>/` の中。決まりは `app/README.md`）/ Example layout inside one demo folder (rules: `app/README.md`)**

```text
app/
  src/
    types.ts          // data-and-calc.md §1
    params.ts         // data-and-calc.md §2
    mock/generate.ts  // MockData
    engine/demand.ts  // DemandModel
    engine/cooking.ts // CookingPlanner
    engine/markdown.ts// MarkdownEngine
    engine/replay.ts  // Replay
    engine/reasons.ts // ReasonLog
    ui/ScreenA.tsx  ui/ScreenB.tsx  ui/ScreenC.tsx  ui/PrintPreview.tsx
  test/known-answers.test.ts   // C1–C4, M1–M4, R1
```

## 4. 画面 / Screens

```mermaid
flowchart LR
  H["ホーム：店と日付を選ぶ<br/>Home"] --> A["A：明日の計画<br/>Plan"]
  H --> B["B：18:30の値引き<br/>Pricing"]
  H --> C["C：12週の再現<br/>Replay"]
  A --> B --> C
  B --> P["シールの印刷プレビュー<br/>Print preview"]
```

| 画面 | 部品 | 使いやすさの工夫 |
|---|---|---|
| A：明日の計画 | 品目ごとの行：品名、提案の数、理由1行、＋−ボタン。数を変えたら理由のチップ5つ（15%以上なら必須）。「明日の予報」を表示。下に「予約3（うち新しい客1）」 | 1行1品目、文字は大きく、入力は＋−だけ |
| B：18:30の値引き | 品目ごとの行：残り数の＋−、提案の値引き率（色分け）、理由1行。「今日の予報／今日の実際」を並べて表示し、実際の天気を切り替えられる。「シールを印刷」ボタン | 2分のタイマー、値引きなしは灰色 |
| C：12週の再現 | 2列で比べる（今のやり方／FreshFlow）：廃棄、値引き、正味の金額、作業の分。週ごとのグラフ。（できれば）スライダー、成績表、地域カレンダー | 大きな数字を1つ（85店・1年に換算した額） |

## 5. デモの流れ（約80秒）/ Demo (≈80 s)

| 秒 | 操作 | 画面に出るべきもの |
|---|---|---|
| 0–10 | 「昨日の夜8時半を、画面でやり直します」 | 豊中店、38kgの夜（p.2）の1行 |
| 10–30 | 画面A：唐揚げの提案を見る → 運動会で48に変える → 「地域の行事」をタップ | 提案43、理由「明日は雨の予報で−15%」、理由のチップ（変えたので出る） |
| 30–50 | 画面B：唐揚げの残り10を入力 → 実際の天気を「大雨」に切り替え | 予報どおりの雨では値引きなし（正解例S2）→ 予報より強い雨で20%（S1）。寿司残り3で値引きなし（M2） |
| 50–70 | 画面C：12週の再現 | 廃棄・値引き・正味の金額・作業の分が、今のやり方より良くなる |
| 70–80 | 85店・1年に換算した額と、月5万円の比較 | 大きな数字1つ |

## 6. 用語（画面の言葉とコードの名前）/ Glossary

| 画面の言葉 | コードの名前 |
|---|---|
| いつもの見込み | `usual` / `usualEstimate` |
| 提案する作る数 | `suggested` |
| 新しい客の割合 | `newShopperShare` |
| 閉店までに定価で売れる見込み | `expectedFull` (D) |
| 残り数 | `remaining` (R) |
| 値引き率 | `rate` (d) |
| 見込みの手取り | `value` (V) |
| その時刻以降に売れる割合 | `shareAfter` (s(t)) |
| 値引きでの売れ方の伸び | `lift` |
| 待つ客を育てるコスト | `lambda` |
| 変えた理由 | `OverrideReason` |
| 近くの特売・地域の行事・人手不足・材料の余り・その他 | `nearbySale` / `localEvent` / `shortStaffed` / `spareIngredients` / `other` |
