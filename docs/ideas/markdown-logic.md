# Proposal: how the tablet chooses the markdown rate / 提案：タブレットが値引き率を決める式

Status: **proposal for team discussion** (12 Dec 2026). Case numbers cite the exhibit; every parameter value is our **assumption** until the pilot measures it.
状態：**チームへの提案**（2026年12月12日）。ケースの数字にはExhibit番号を付けています。パラメーターの値は、パイロットで測るまですべて**仮定**です。

- [日本語](#日本語)
- [English](#english)

---

## 日本語

### 結論

今の資料には、値引き率を**計算する式**がありません。書かれているのは入力（残りの数・売れ行き・天気）、範囲（定価〜50%引き、定価より上げない）、例（`SIMPLE.md` の唐揚げ・寿司）だけです。FreshFlow v2 のシミュレーターも、8通りの場面ごとに価格を手で書いた表です。

そこで、次の式を提案します。**値引き率の候補（0／20／30／50%）ごとに「閉店までの見込みの手取り」を計算し、一番大きいものを選びます。**

### 使うデータ（すべてパイロットで手に入る）

| 記号 | 意味 | どこから |
|---|---|---|
| R | 今の残り数 | 18:30（と閉店60分前）に上位10品目を手で数える |
| F | 今日の定価での需要予測（1日分） | 製造数の式（`SIMPLE.md`）の需要部分。日別データで作れる（Exh. 9） |
| s(t) | 1日の売上のうち、時刻 t 以降に売れる割合 | 最初は仮定（18:30以降は25%、20:00以降は10%）。パイロット中の数えと廃棄の記録で学習 |
| w | 今日の実際の天気による補正 | 予報と違って雨が降ったら下げる（例：0.6） |
| P | 定価 | 店のマスター |
| L(d) | 値引き率 d で、売れる数が何倍になるか | 最初は仮定（20%引きで1.4倍、30%で1.7倍、50%で2.3倍）。価格テストで学習 |
| λ | 値引きが「待つ客」を育てるコスト（共食い） | 最初は仮定 0.25（チームの共食い25%に合わせた）。対照店で測る |
| 処分費 | 売れ残り1個を捨てる費用 | 約95円/kg（Exh. 8）×重さ（例：唐揚げ0.3kgで約29円） |

### 式

閉店までに定価で売れる見込み：

```latex
D = F \times s(t) \times w
```

値引き率 d で売れる数と、見込みの手取り：

```latex
\mathrm{sold}(d) = \min\left(R,\ D \times L(d)\right)
```

```latex
V(d) = \mathrm{sold}(d) \times P \times (1-d) \;-\; \left(R-\mathrm{sold}(d)\right) \times \text{処分費} \;-\; \lambda \times d \times P \times \min(R,\ D)
```

- 1項目：値引き後の価格で売れる分の売上。同じバッチの全パックが値引きされるので、定価でも買う客への値引き（その場の共食い）は、ここに入っています。
- 2項目：売れ残りを捨てる費用。
- 3項目：値引きが「待てば安くなる」を客に教えるコスト（先々の共食い）。
- 作った原価はもう戻らないので、式には入れません。

**選び方：** V(d) が一番大きい d を選びます。R ≤ D（残りが見込み以下）のときは、計算すると必ず d = 0 になります。これが「残りが少なければ値引きしない」の中身です。

### 守るルール（ガードレール）

- 候補は0／20／30／50%の4つだけ。定価より上げない（上限0%、チームの決定）。
- 50%引きは閉店前60分だけ（`counter-review.md` §5の2段階ルール）。
- 値引きは2回まで。2回目は1回目より浅くしない。
- 値引きを始める時刻の枠は客に公開する（`counter-review.md` #5）。深さは残り数で決める。
- 担当者は提案を変えてよい。変えたら理由を1タップで記録する（製造数と同じ仕組み、`frameworks.md` §10）。

### 計算例（数字は仮定。唐揚げ1パック398円、0.3kg）

**例1：18:30の唐揚げ**（`SIMPLE.md` と同じ場面）。残り R = 8、F = 40、s = 0.25、夕方から雨で w = 0.6 → D = 6

| 値引き | 売れる数 | 売れ残り | 見込みの手取り |
|---|---|---|---|
| 0% | 6 | 2 | 2,331円 |
| **20%** | **8** | **0** | **2,428円（選ばれる）** |
| 30% | 8 | 0 | 2,050円 |

20%で売り切れるので、30%にすると値引きを配りすぎになります。`SIMPLE.md` の例（20%引き）と一致します。

**例2：18:30の寿司。** 残り R = 3、D = 5 → 残りが見込み以下なので **値引きなし**（0%が1,194円で最大）。

**例3：別の日、20:00に唐揚げが5パック残っている**（18:30に20%引き済み）。D = 40 × 0.10 × 0.6 = 2.4

| 値引き | 売れる数 | 売れ残り | 見込みの手取り |
|---|---|---|---|
| 20%（そのまま） | 3.4 | 1.6 | 975円 |
| **30%** | **4.1** | **0.9** | **1,039円（選ばれる）** |
| 50% | 5 | 0 | 876円 |

50%なら売り切れますが、1個あたりの売値が199円まで下がるので、30%の方が手取りは多くなります。λ を0にしても30%のままです。

**この仮定では、50%引きはほとんど選ばれません。** 今の「最後は半額」は、手取りで見ると値引きしすぎ、ということです。一方で、廃棄を減らすこと自体を重く見るなら（廃棄はKPIの中心）、処分費に「廃棄1個あたりの追加の重み」を足します。例3では、売れ残り1個の重みを200円にし、λ = 0 にすると、50%が選ばれます。この重みをいくらにするかは、チームで決めます。

### 学習のしかた（パイロット中）

- **s(t)：** 値引きしなかった日の「18:30の残り − 閉店時の廃棄」から、18:30以降に売れた数がわかります。
- **L(d)：** 値引き率ごとに、その後に売れた数を記録します。品目を半分に分けて、値引き率を計画的に変えます（価格テスト）。
- **λ：** 対照店と比べて、導入店の夕方の定価売上が減っていないかを見ます。
- 担当者が提案を変えた理由も、学習に使います。

### 2日目の実装

v2 のシミュレーターの「手で書いた表」を、この計算に置き換えます。

```text
for d in [0, 0.2, 0.3, 0.5]:            # 0.5 は閉店前60分だけ
    sold = min(R, D * L[d])
    V[d] = sold * P * (1 - d) - (R - sold) * fee - lam * d * P * min(R, D)
choose d with the largest V[d]           # 2回目は1回目以上、定価より上げない
```

画面には、選んだ値引き率と一緒に、根拠を1行で出します（例：「雨で客が少なく、このままだと2パック残る見込み」）。スライダーで L(d) と λ を動かすと、選ばれる値引き率が変わる様子を見せられます。

### チームで決めてほしいこと

- [ ] この式を2日目のシミュレーターとチーフの画面に使うか
- [ ] 最初の仮定（s(t)、L(d)、λ）をこの値で始めるか
- [ ] 値引きの候補を0／20／30／50%の4つにするか
- [ ] 廃棄1個あたりに、処分費とは別の重みを足すか（足すなら何円か）

---

## English

### Summary

Our docs have no **formula** for the markdown rate. They list inputs (what's left, sales pace, weather), limits (normal price to 50% off, never above normal) and examples (karaage and sushi in `SIMPLE.md`). The FreshFlow v2 simulator is a hand-written price table for 8 scenarios.

Proposal: **for each candidate rate (0 / 20 / 30 / 50%), compute the expected take until closing, and pick the largest.**

### Inputs (all available in the pilot)

| Symbol | Meaning | Source |
|---|---|---|
| R | Units left now | Hand count of the top 10 items at 18:30 (and 60 minutes before closing) |
| F | Today's full-price demand forecast (whole day) | The demand part of the cooking formula (`SIMPLE.md`); built from daily data (Exh. 9) |
| s(t) | Share of a day's sales made after time t | Assumed at first (25% after 18:30, 10% after 20:00); learned from pilot counts and waste logs |
| w | Adjustment for today's actual weather | Lower if it rains against the forecast (e.g. 0.6) |
| P | Normal price | Store master data |
| L(d) | How many times more units sell at markdown d | Assumed at first (×1.4 at 20%, ×1.7 at 30%, ×2.3 at 50%); learned through price tests |
| λ | Cost of teaching shoppers to wait (cannibalisation) | Assumed 0.25 at first (matches the team's 25%); measured with control stores |
| Fee | Cost to bin one unsold unit | About ¥95/kg (Exh. 8) × weight (e.g. 0.3 kg karaage ≈ ¥29) |

### Formula

Expected full-price sales until closing:

```latex
D = F \times s(t) \times w
```

Units sold at markdown d, and the expected take:

```latex
\mathrm{sold}(d) = \min\left(R,\ D \times L(d)\right)
```

```latex
V(d) = \mathrm{sold}(d) \times P \times (1-d) \;-\; \left(R-\mathrm{sold}(d)\right) \times \text{fee} \;-\; \lambda \times d \times P \times \min(R,\ D)
```

- Term 1: revenue from units sold at the marked-down price. Every pack in the batch is marked down, so the discount given to shoppers who would have paid full price (cannibalisation today) is already here.
- Term 2: the cost of binning what doesn't sell.
- Term 3: the cost of teaching shoppers that waiting pays (cannibalisation later).
- The cost of cooking is already spent, so it isn't in the formula.

**Rule:** pick the d with the largest V(d). When R ≤ D (no more left than expected sales), the math always gives d = 0. That is what "no discount when stock is low" means.

### Guardrails

- Only 0 / 20 / 30 / 50%. Never above the normal price (cap 0%, team decision).
- 50% off only in the last 60 minutes (two-stage rule, `counter-review.md` §5).
- At most two rounds; the second is never shallower than the first.
- Publish the time window when markdowns may start (`counter-review.md` #5); depth follows what's left.
- Staff may change the suggestion; one tap records why (same as the cooking plan, `frameworks.md` §10).

### Worked examples (assumed numbers; karaage ¥398 a pack, 0.3 kg)

**Example 1: karaage at 18:30** (the `SIMPLE.md` scene). R = 8, F = 40, s = 0.25, rain since late afternoon so w = 0.6 → D = 6

| Markdown | Sold | Left over | Expected take |
|---|---|---|---|
| 0% | 6 | 2 | ¥2,331 |
| **20%** | **8** | **0** | **¥2,428 (chosen)** |
| 30% | 8 | 0 | ¥2,050 |

20% clears the shelf, so 30% would give money away. This matches the `SIMPLE.md` example (20% off).

**Example 2: sushi at 18:30.** R = 3, D = 5 → no more left than expected, so **no discount** (0% gives the largest take, ¥1,194).

**Example 3: another day, 5 karaage left at 20:00** (already 20% off since 18:30). D = 40 × 0.10 × 0.6 = 2.4

| Markdown | Sold | Left over | Expected take |
|---|---|---|---|
| 20% (keep) | 3.4 | 1.6 | ¥975 |
| **30%** | **4.1** | **0.9** | **¥1,039 (chosen)** |
| 50% | 5 | 0 | ¥876 |

50% would clear the shelf, but each unit then sells for only ¥199, so 30% brings in more. Even with λ = 0, 30% still wins.

**Under these assumptions, 50% off is almost never chosen.** Today's "half price at the end" gives too much away when judged by take. But if cutting waste matters in itself (waste is the main KPI), add an extra weight per binned unit on top of the fee. In example 3, a weight of ¥200 per unsold unit with λ = 0 makes 50% the choice. The team decides that weight.

### How it learns during the pilot

- **s(t):** on days without a markdown, "left at 18:30 − binned at closing" gives units sold after 18:30.
- **L(d):** log units sold after each markdown. Split items in half and vary the rate on purpose (price tests).
- **λ:** compare evening full-price sales in pilot stores with control stores.
- The reasons staff give when they change a suggestion also feed the model.

### Day 2 build

Replace the hand-written table in the v2 simulator with this calculation.

```text
for d in [0, 0.2, 0.3, 0.5]:            # 0.5 only in the last 60 minutes
    sold = min(R, D * L[d])
    V[d] = sold * P * (1 - d) - (R - sold) * fee - lam * d * P * min(R, D)
choose d with the largest V[d]           # round 2 >= round 1; never above normal price
```

Show the chosen rate with a one-line reason (e.g. "Rain means fewer shoppers; 2 packs would be left over"). Sliders for L(d) and λ show how the chosen rate changes.

### Decide as a team

- [ ] Use this formula in the Day 2 simulator and the chief's screen?
- [ ] Start with these assumptions for s(t), L(d) and λ?
- [ ] Limit the candidates to 0 / 20 / 30 / 50%?
- [ ] Add a weight per binned unit beyond the disposal fee? If so, how many yen?
