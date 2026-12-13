# Day 2: data types, parameters and calculations (draft) / 2日目：データの型、パラメーター、計算（たたき台）

Status: **draft for the team to change** (12 Dec 2026). The types in §1 are the contract between Tech 1 (screens) and Tech 2 (calculations): change them only when both agree. Values not from the case are **assumptions**.
状態：**チームで変えてよいたたき台**（2026年12月12日）。§1の型は、Tech 1（画面）とTech 2（計算）の境目です。変えるときは2人で合意してください。ケースにない値は**仮定**です。

## 日本語

### 1. データの型（2人の境目）

コードの名前は英語、画面の言葉は日本語です（対応は `design.md` §6）。

```ts
// ---- マスターと入力 ----
type ItemId = string;
type StoreId = string;
type Slot = "18:30" | "20:00";               // 値引きを判断する2回の時刻（20:00＝閉店60分前。閉店は `closingTime`）
type Weather = "sunny" | "cloudy" | "rain" | "heavyRain";
type OverrideReason = "nearbySale" | "localEvent" | "shortStaffed" | "spareIngredients" | "other";

interface Item {            // 商品マスター（上位10品目）
  id: ItemId; name: string;
  price: number;            // 定価（円）
  costRate: number;         // 原価率（初期値0.52）
  weightKg: number;         // 1パックの重さ（処分費と、パック数→kgの換算に使う）
  rank: number;             // 廃棄の多さの順位（1〜10）
}

interface Store {
  id: StoreId; name: string;
  chief: "experienced" | "other";   // 経験のあるチーフ（廃棄3.2%）か、それ以外（6.3%）か、Exh. 5
  areaId: string;                   // 地域カレンダーを共有する「近くの店」のまとまり
}

interface DailySales {      // POSの日別売上（パイロットで手に入るのは日別だけ、Exh. 9）
  date: string; storeId: StoreId; itemId: ItemId;
  cooked: number;           // 作った数
  soldFull: number;         // 定価で売れた数
  soldMarkdown: number;     // 値引きで売れた数
  markdownRevenue: number;  // 値引きで売れた分の売上（円）
  binned: number;           // 捨てた数
  soldOutTime: string | null; // 売り切れた時刻（閉店時の記録で入力。なければ null）
}

interface WeatherDay { date: string; storeId: StoreId; forecast: Weather; actual: Weather; }

interface LocalEvent {      // 地域の行事・特売
  date: string; areaId: string;
  kind: "localEvent" | "nearbySale"; label: string;
  recurring: boolean;       // 毎年あるか
  source: "seed" | "chief"; // 模擬データか、チーフの入力か
}

interface PreOrder { date: string; storeId: StoreId; itemId: ItemId; count: number; }

// ---- 計算の出力と、チーフの操作 ----
interface CookingSuggestion {
  date: string; storeId: StoreId; itemId: ItemId;
  usual: number;            // いつもの見込み
  preorders: number;
  suggested: number;        // 提案する作る数
  reasonText: string;       // 理由1行（例：「雨の予報で−15%」）
}

interface CookingDecision {
  suggestion: CookingSuggestion;
  final: number;            // チーフが決めた数
  reason: OverrideReason | null;  // ±しきい値以上変えたときだけ必須
  note?: string;            // 「その他」のときの自由記述
}

interface Count { date: string; storeId: StoreId; itemId: ItemId; slot: Slot; remaining: number; }

interface MarkdownOption { rate: number; sold: number; unsold: number; value: number; }

interface MarkdownSuggestion {
  date: string; storeId: StoreId; itemId: ItemId; slot: Slot;
  remaining: number;        // R
  expectedFull: number;     // D（閉店までに定価で売れる見込み）
  options: MarkdownOption[];
  chosenRate: number;       // 選ばれた値引き率
  reasonText: string;       // 例：「雨で客が少なく、このままだと2パック残る見込み」
}

interface ClosingLog { date: string; storeId: StoreId; itemId: ItemId; binnedPacks: number; soldOutTime: string | null; }

interface ReplayResult {    // 12週の再現の結果
  strategy: "today" | "freshflow";
  wasteCostYen: number;     // 捨てた分の原価（4.6%と比べるのはこれ。Exh. 7は原価）
  disposalFeeYen: number;   // 処分費（粗利から引く）
  markdownYen: number;      // 値引きで失った売上
  grossProfitYen: number;   // 売上 − 作った分の原価 − 処分費
  wasteRate: number;        // 捨てた原価 ÷ 惣菜の売上
  soldOutBefore18Days: number; // 18時前に売り切れた品目・日の数（作りすぎを減らしても棚が空にならないかを見る）
  markdownRate: number;     // 値引き額 ÷ 惣菜の売上
  staffMinutesPerDay: number;
  weekly: { week: number; wasteCostYen: number; markdownYen: number; grossProfitYen: number }[];
}
```

### 2. パラメーター（数字はすべてここに置く）

| 名前 | 初期値 | 意味 | 出どころ |
|---|---|---|---|
| `costRate` | 0.52 | 原価率 | 粗利率48%（Exh. 7） |
| `disposalFeePerKg` | 95 | 処分費（円/kg） | Exh. 8 |
| `demandNoise` | 0.15 | 本当の需要の日ごとのばらつき（標準偏差） | 仮定 |
| `todayForecastError` | 0.20〜0.27 | **今のやり方の**予測の誤差（標準偏差）。調整のつまみ1 | ±27%（Exh. 5）を目安に、調整で決める |
| `todayOverCook` | 約1.05〜1.12 | 今のやり方の作りすぎの係数 k。調整のつまみ2 | 調整で決める |
| `targetTodayWasteRate` | 0.046 | 今のやり方の廃棄率（調整の目標） | 745 ÷ 16,198（Exh. 7） |
| `targetTodayMarkdownRate` | 0.079 | 今のやり方の値引き率（調整の目標） | 1,280 ÷ 16,198（Exh. 7） |
| `dailyDeliSalesPerStore` | 522,000 | 1店1日の惣菜売上（円） | 16,198百万円 ÷ 85 ÷ 365（Exh. 7） |
| `top10Share` | 0.4 | 上位10品目が惣菜売上に占める割合 | 仮定 |
| `weatherFactor` | {sunny: 1, cloudy: 1, rain: 0.85, heavyRain: 0.6} | 天気ごとの需要の倍率。作る数は**明日の予報**、値引きは**今日の実際÷今日の予報**に使う | 仮定（0.85は `SIMPLE.md` の例） |
| `eventFactor` | 1.15 | 行事の日の倍率 | 仮定 |
| `markdownDemandWeight` | 0 | 値引きで売れた数を需要に数える重み（半額で売れた分は需要に数えない） | `SIMPLE.md` の方針 |
| `newShopperShare` | 0.3 | 予約した客のうち、ふだん買わない客の割合 | 仮定（PR #6） |
| `preorderMode` | "pool" | 予約の扱い（"pool"＝普通の棚、"pickup"＝受取棚） | **チームの決定待ち** |
| `overrideThreshold` | 0.15 | この幅以上変えたら理由が**必須**（変えたら理由のチップは必ず出す） | 仮定 |
| `rounding` | "halfUp" | 作る数の丸め（42.5→43。JavaScript の `Math.round` と同じ。Python の `round` は42になるので使わない） | チームの決定待ち（デッキのノートは42） |
| `closingTime` | "21:00" | 閉店の時刻（20:00＝閉店60分前） | 仮定 |
| `shareAfter` | {"18:30": 0.25, "20:00": 0.10} | 1日の売上のうち、その時刻以降に売れる割合 s(t) | 仮定 |
| `lift` | {0: 1.0, 0.2: 1.4, 0.3: 1.7, 0.5: 2.3} | 値引き率ごとに売れる数が何倍になるか | 仮定 |
| `lambda` | 0.25 | 値引きが待つ客を育てるコスト | 仮定（`markdown-logic.md`） |
| `wastePenaltyPerUnit` | 0 | 廃棄1個あたりの追加の重み（円） | **チームの決定待ち** |
| `markdownRates` | [0, 0.2, 0.3, 0.5] | 値引き率の候補。0.5は閉店前60分だけ。2回まで | 仮定 |
| `cannibalisation` | 0.25 | 正味の金額で引く共食いの割合 | デッキ5枚目 |
| `hourlyWage` | 1,400 | パートの時給（円） | デッキ6枚目 |
| `todayStickerMinutes` | 60 | 今の夜の値引き作業（分） | 50〜70分の中央（Exh. 5） |
| `secondsPerSticker` | 10 | シール1枚の時間（秒） | 仮定 |
| `freshflowFixedMinutes` | 14 | FreshFlowで増える作業（分） | 仮定（`docs/proposals/technical.md`） |
| `seed` | 20261212 | 乱数の種 | — |

### 3. 計算の仕様

**3.1 作る数**

1. 観測した需要 ＝ 定価で売れた数 ＋ `markdownDemandWeight` × 値引きで売れた数
2. 18時前に売り切れた日は、需要を補正：観測した需要 ÷（1 − s(売り切れた時刻)）
3. 平均 ＝ 直近4週の同じ曜日の、観測した需要の平均
4. いつもの見込み ＝ 平均 × `weatherFactor`[明日の予報] × 行事の倍率（行事があれば `eventFactor`）
5. 提案する作る数（round は `rounding` の関数を1つだけ使う）
   - `pool`：round（max（予約数、いつもの見込み ＋ 予約数 × `newShopperShare`））
   - `pickup`：round（いつもの見込み ＋ 予約数）
6. チーフが提案から数を変えたら、理由のチップを必ず出す（押すかは任意）。`overrideThreshold` 以上変えたときだけ、理由が必須

**3.2 値引き率**（`docs/ideas/markdown-logic.md` と同じ）

1. F ＝ その日のいつもの見込み（3.1の4）
2. D ＝ F × s(時刻) × w。w ＝ `weatherFactor`[今日の実際] ÷ `weatherFactor`[今日の予報]
   - 予報どおりなら w＝1（雨の分は、前の日にもう少なく作っている）。予報より悪いときだけ値引きが深くなる
   - 画面Aには「明日の予報」、画面Bには「今日の予報と実際」を分けて表示する
3. 候補 d ごとに：売れる数 ＝ min（R、D × lift[d]）、売れ残り ＝ R − 売れる数
4. V(d) ＝ 売れる数 × 定価 ×（1 − d）− 売れ残り ×（重さ × `disposalFeePerKg` ＋ `wastePenaltyPerUnit`）− `lambda` × d × 定価 × min（R、D）
5. V が最大の d を選ぶ。ただし、0.5は閉店前60分だけ、2回目は1回目より浅くしない、定価より上げない

**3.3 12週の再現**

1. 同じ seed で、84日×5店×10品目の「本当の需要」を作る：基準 × 曜日 × 天気 × 行事 ×（1＋`demandNoise` のばらつき）。日付は「0〜83日目」の整数で持つ
2. **今のやり方**：作る数 ＝ 直近4週の同じ曜日の売上（値引き分も含む）×（1＋`todayForecastError` の誤差）× `todayOverCook`。20時に残りを全部50%引き。売れ残りは廃棄
   - 誤差は「本当の需要」ではなく、今のやり方の予測の側に入れる（FreshFlow がその誤差に縛られないように）
   - 「前年同日」は使わない（15か月分の履歴が要り、前年の作った数で頭打ちになった数字でもあるため）
   - **調整は今夜、外で1回だけ行い、決まった2つの値を `params` に書く。**つまみ1つでは2つの目標に届かない。簡略化した確認では、誤差0.27だと廃棄4.5%のとき値引き約7.0%（R1の範囲外）、誤差0.20・k≈1.12で廃棄約4.6%・値引き約8.1%だった（目安）
3. **FreshFlow**：作る数 ＝ 3.1の提案。18:30と閉店60分前に3.2で値引き。売れ残りは廃棄
4. 両方とも同じ「本当の需要」を使う（比べるのは作り方と値引きだけ）
5. 正味の金額 ＝（FreshFlowの粗利 − 今のやり方の粗利）×（1 − `cannibalisation`）（デッキ5枚目と同じ考え方）
   - 再現は「全員が提案に従う」前提なので、デッキの約270万円（5店・12週）より大きく出る可能性がある（レビューの簡略版では約400万〜500万円、未確認）。画面Cの主な数字は、デッキの式（廃棄−20%、値引き−15%を半分で計上、共食い25%）の計算機にし、既定値で約270万円にする。再現の結果を出すときは差を説明する
6. 作業時間 ＝ 今のやり方：`todayStickerMinutes`。FreshFlow：`freshflowFixedMinutes` ＋ シールの枚数 × `secondsPerSticker` ÷ 60
7. 売り切れ：18時前に売り切れた品目・日の数を、両方のやり方で数える（`soldOutBefore18Days`）

**3.4 学んだルール（倍率の推定）**

1. 模擬の12か月の履歴から、倍率を推定する：天気の倍率 ＝ 同じ曜日・行事なしで、その天気の日の平均 ÷ 晴れ・くもりの日の平均。曜日と行事も同じ考え方
2. 推定に使った日数を一緒に返す（画面に「過去52回の雨の日から推定：×0.86」と出す）
3. 推定した値は、`params` の値（0.85 など）に近くなるはず。模擬データはその値から作っているので当然で、「本物のデータでは、同じ計算で店ごとの値が出る」とだけ言う
4. 本物では、10年分のデータで重回帰などを一度回して係数を出し、店ではその係数を使ったルールベースの式で動かす。チーフの修正理由がたまったら、係数を見直す（例：運動会の前日は+10%）
5. この計算は LLM なしで動く（LLM を使うかはエントリーごとの判断。`agent-brief.md` §2）

### 4. 正解例（テストにする）

1パック398円、0.3kg（処分費は約28.5円）、`lambda` 0.25、`wastePenaltyPerUnit` 0、lift は §2 の初期値。

| ID | 入力 | 期待する答え |
|---|---|---|
| C1 | 平均50、雨の予報、行事なし、予約0 | いつもの見込み42.5、提案43 |
| C2 | C1に予約3（`pool`） | 42.5 ＋ 3 × 0.3 ＝ 43.4 → 提案43 |
| C3 | C1に予約3（`pickup`） | 42.5 ＋ 3 ＝ 45.5 → 提案46 |
| C4 | 平均20、晴れ、予約30（`pool`） | max（30、20 ＋ 9）＝ 30 → 提案30 |
| M1 | 18:30、残り8、F 40、s 0.25、予報くもり・実際は大雨（w＝0.6）→ D 6 | 20%を選ぶ（V：0%＝2,331円、20%＝2,428円、30%＝2,050円） |
| M2 | 18:30、残り3、F 20、s 0.25、晴れ → D 5 | 0%（V＝1,194円） |
| M3 | 20:00、残り5、F 40、s 0.10、予報くもり・実際は大雨（w＝0.6）→ D 2.4、1回目は20% | 30%を選ぶ（20%＝975円、30%＝1,039円、50%＝876円） |
| M4 | 18:30、残り10、D 4.5、`lambda` 0、`wastePenaltyPerUnit` 200 | 50%のVが最大（1,990円）でも、18:30なので選べず30%（1,594円）を選ぶ |
| S1 | **デモの場面**：平均50、明日は雨の予報 → 提案43。当日18:30、残り10、予報は雨・実際は大雨（w＝0.6÷0.85≈0.706）→ D 7.5 | 20%を選ぶ（V：0%＝2,914円、20%＝3,035円、30%＝2,562円） |
| S2 | S1と同じだが、実際の天気が予報どおりの雨（w＝1）→ D 10.6 | 0%（V：0%＝3,980円、20%＝2,985円）。雨の分は前の日に少なく作っているので、値引きしない |
| R1 | 今のやり方の12週の再現（今夜決めた2つの値で） | 廃棄率（原価） 4.6%±0.5%、値引き率 7.9%±0.8% |

注：デッキのノートは「42」と書いていますが、この仕様では四捨五入で43です。どちらに合わせるかはチームで決めます。

注：台本（`docs/pitch-script-day2.md` §4）の「8個残り、雨が降ってきた → 20%引き」は、この計算では「値引きなし」になります。台本はS1（「10個残り、予報より強い雨」）に合わせて直す必要があります。

### 5. 模擬データ

| データ | 中身 | 決め方 |
|---|---|---|
| 店 | 5店。豊中店（それ以外のチーフ）、経験のあるチーフの店2つ、それ以外の店2つ。areaId は2つ | Exh. 5、p.2。店名は豊中以外は仮名 |
| 商品 | 上位10品目：唐揚げ、寿司盛り合わせ、幕の内弁当、のり弁、コロッケ、ポテトサラダ、焼き鳥、天ぷら盛り合わせ、海鮮丼、おにぎりセット。定価298〜598円 | 仮定 |
| 売上の履歴 | 12か月の日別。上位10品目の売上が1店1日 約52.2万円 × 0.4 になるように基準を決める | Exh. 7、`top10Share`（仮定） |
| 天気 | 雨の予報の日は3割。予報が外れる日は1割（そのうち半分は予報より悪い） | 仮定 |
| 行事 | 地域ごとに月2回。うち半分は毎年ある行事 | 仮定 |
| 予約 | 品目ごとに1日0〜5件 | 仮定 |

---

## English

### 1. Types

The TypeScript block above is the contract: master data (`Item`, `Store`), inputs (`DailySales` daily only per Exh. 9, `WeatherDay`, `LocalEvent`, `PreOrder`, `Count`, `ClosingLog`), outputs (`CookingSuggestion`, `MarkdownSuggestion` with all options, `ReplayResult`) and the chief's action (`CookingDecision` with an `OverrideReason`). Change it only when both builders agree.

### 2. Parameters

All numbers live in one `params` object (table above): case-based values (cost rate 0.52 from the 48% margin, Exh. 7; ¥95/kg, Exh. 8; ±27%, Exh. 5; today's 4.6% waste and 7.9% markdowns, Exh. 7; ≈¥522k deli sales a store a day) and assumptions (weather factors, event factor, s(t), lift, λ, new-shopper share, override threshold, minutes, closing time 21:00). Calibration knobs: `todayForecastError` (0.20–0.27, guided by ±27%) and `todayOverCook`; set both tonight offline. `preorderMode`, `wastePenaltyPerUnit` and `rounding` (half-up gives 43; the deck says 42) await team decisions.

### 3. Calculations

- **Cooking:** observed demand = full-price sales (+ weight × markdown sales, default 0), corrected for sell-outs before 18:00 by ÷(1 − s(sell-out time)); usual = last-4-same-weekday average × weatherFactor[tomorrow's forecast] × event; suggestion = round(max(pre-orders, usual + pre-orders × new-shopper share)) in pool mode, or round(usual + pre-orders) in pickup mode. Any change shows the reason chips; a change beyond the threshold makes a reason required.
- **Markdowns:** as in `docs/ideas/markdown-logic.md` (D = F × s(t) × w, where w = weatherFactor[actual today] ÷ weatherFactor[forecast today], so rain that was forecast gives w = 1; V(d); pick the max; 50% only in the last 60 minutes; never shallower in round 2; never above normal price).
- **12-week replay:** one seeded "true demand" for 84 days (integer day index) × 5 stores × 10 items; today's way (last-4-same-weekday sales including markdowns × today's forecast error × over-cook factor, half price at 20:00) vs FreshFlow (suggested amounts, checks at 18:30 and 20:00) on the same demand. The forecast error belongs to today's way, not to true demand; no last-year data. One knob cannot hit both 4.6% waste and 7.9% markdowns (a simplified check: error 0.27 gives ≈7.0% markdowns at 4.5% waste; error 0.20 with k ≈ 1.12 gives ≈4.6% / 8.1%), so calibrate two knobs tonight. Waste rate uses cost only (as Exh. 7). Net = gross-profit difference × (1 − 25%); full adherence may exceed the deck's ≈¥2.7m, so screen C leads with the deck-formula calculator (default ≈¥2.7m). Also count sell-outs before 18:00. Minutes = 60 today vs 14 + stickers × 10 s.
- **Learned rules (§3.4):** estimate the weather, weekday and event factors from the 12-month mock history (e.g. mean on rain days ÷ mean on clear days, same weekday, no event) and return the days used, for "from 52 past rain days: ×0.86". The estimates land near `params` because the mock data is built from them; say only that real data gives store-specific values by the same calculation. In the pilot, regression runs once on years of history and stores run on the resulting rule; chiefs' reasons later revise the factors. The calculation needs no LLM (whether to use one is each entry's choice; `agent-brief.md` §2).

### 4. Known answers (tests)

C1–C4 (cooking), M1–M4 (markdowns), S1–S2 (the demo scene: forecast rain, 10 left at 18:30, heavier rain than forecast → 20%; rain as forecast → 0%) and R1 (calibration) in the table above. The script's "8 left, it started raining → 20%" gives 0% under this spec, so the script should follow S1. Note: the deck says "42" for 50 × 0.85; this spec rounds to 43 — the team picks one.

### 5. Mock data

5 stores (Toyonaka with a less experienced chief, two experienced, two other; two areas), 10 items priced ¥298–598, 12 months of daily history scaled to ≈¥522k × 0.4 per store a day for the top 10, rain forecast 30% of days (10% wrong), two local events per area a month. All assumptions except the cited case numbers.
