# Pre-orders as a cooking signal, on the normal shelf / 予約は「作る数のデータ」、置き場所は普通の棚

Status: **reflected in `SIMPLE.md`** (12 Dec 2026); the live deck still needs the same change. Case numbers cite the exhibit; everything else is our **assumption**.
状態：**`SIMPLE.md` に反映済み**（2026年12月12日）。ライブのデッキには、まだ同じ変更が必要です。ケースの数字にはExhibit番号を付けています。それ以外は**仮定**です。

- [日本語](#日本語)
- [English](#english)

---

## 日本語

### 結論

個食（弁当、唐揚げパックなど）の予約は、**専用の受取棚を作らず、普通の棚と同じ在庫として扱います。** 予約の役割は「確実な需要データ」として作る数を決めることで、受け渡しのサービスではありません。オードブルや寿司桶などの大口の予約だけ、今までどおり前払いで取り置きます。

### なぜ変えるか

受取棚方式には、どの資料にも書かれていない店の負担がありました。

| 負担 | 受取棚方式 | 普通の棚方式 |
|---|---|---|
| 予約分のラベル貼り・棚出し | 必要 | 不要 |
| 受け渡しの対応（19時以降は1人、Exh. 5） | 必要 | 不要 |
| 無断キャンセル | 定価の商品が残り、夜の値引きか廃棄に回る | 問題にならない（誰が買ってもよい） |
| 温度管理（冷蔵の惣菜は温度の範囲内に保つ、p.5） | 受取棚の冷蔵が必要 | 今の売場の冷蔵ケースのまま |
| 1日30分の作業枠 | 予約の作業が枠に入っていなかった | ほぼ影響なし |

予約の一番の価値は需要データでした（`counter-review.md` #8）。この方式なら、その価値を残したまま作業をなくせます。

### 作る数の式（二重に数えない）

今までの式「平均 × 天気 × イベント ＋ 予約」には、予約を二重に数えるおそれがありました。予約する客の多くは、もともと棚で買っていた客で、その分はすでに平均に入っているからです。受取棚方式でも同じ問題があります。

- いつもの見込み ＝（直近4週の同じ曜日の平均。定価で売れた分を重く数える）× 天気 × イベント
- **明日の数 ＝ max（予約数、いつもの見込み ＋ 予約数 × 新しい客の割合）→ チーフが調整**
- 新しい客の割合：予約した客のうち、ふだんは買っていなかった客の割合。最初は3割と仮定し、パイロットで測ります（予約した客のレシートの履歴、または予約時の1問「ふだんこの品を買いますか」）。
- 例：唐揚げの平均50個 × 雨0.85 ＝ 42.5個。予約3個のうち新しい客の分約1個を足して43個。

### 手当て

- **予約したのに売り切れていた：** 作る数は予約数以上なので、普通は足ります。売り切れていたら、同じ値段の別の品を案内します。足りなかった数を記録し、式を直します。
- **予約する理由が弱くなる：** 取り置きの保証はなくなります。予約は「来店前に、作る数に自分の分を入れてもらう」ものと位置づけます。客への特典を付けるかどうかは、チームで決めます（値引きは付けない）。
- **値引きとの関係：** 予約分も普通の棚にあるので、夜に値引きされることがあります。予約した客が夜に来れば、値引き後の価格で買えます。

### 品目ごとの扱い

| 品目 | 予約の扱い |
|---|---|
| 弁当、唐揚げパックなどの個食 | 普通の棚と同じ在庫。予約は作る数のデータ |
| オードブル、寿司桶、行事の注文 | 今までどおりの取り置き。前払いで、件数は少ない |

### まだ直していないところ

- **ライブのデッキ（5枚目）** は「＋予約」の式のままです。`docs/pitch-deck.md` は写しなので、デッキを直してから写しを更新してください。
- **予約目標2%** の意味が、「売上の量」から「作る数の精度を上げるデータ」に変わります。KPIの説明を合わせる必要があります。

### チームで決めてほしいこと

- [ ] 個食の予約を、普通の棚と同じ在庫として扱うか
- [ ] 新しい客の割合を3割と仮定して始めるか
- [ ] 予約した客に、値引き以外の特典を付けるか
- [ ] デッキ5枚目の式を直すか

---

## English

### Summary

Pre-orders for single meals (bento, karaage packs) **get no pickup shelf: they are part of the normal shelf stock.** A pre-order's job is to be sure demand data that sets how much to cook, not a handover service. Only large orders (party platters, sushi tubs) are held for pickup and paid in advance, as stores already do.

### Why change

The pickup-shelf design had store work that no doc counted.

| Work | Pickup shelf | Normal shelf |
|---|---|---|
| Labelling and shelving pre-ordered packs | Needed | None |
| Handing them over (one deli worker after 7 p.m., Exh. 5) | Needed | None |
| No-shows | A full-price pack is left over and ends up marked down or binned | No issue (anyone can buy it) |
| Temperature (chilled deli must stay within limits, p.5) | The pickup shelf must be chilled | The existing chilled cases |
| 30 staff minutes a day | Pre-order work was never in the budget | Almost no effect |

The main value of pre-orders was demand data (`counter-review.md` #8). This keeps that value and drops the work.

### Cooking formula (no double counting)

The old formula "average × weather × event + pre-orders" risked counting pre-orders twice: most people who pre-order used to buy from the shelf, and they are already in the average. The pickup-shelf design had the same problem.

- Usual estimate = (average of the last 4 same weekdays, counting full-price sales more) × weather × event
- **Tomorrow = max(pre-orders, usual estimate + pre-orders × share of new shoppers) → the chief adjusts**
- Share of new shoppers: the share of people who pre-ordered but wouldn't normally have bought. Assume 30% at first and measure it in the pilot (from pre-orderers' receipt history, or one question when they order: "Do you usually buy this?").
- Example: karaage average 50 × rain 0.85 = 42.5. Of 3 pre-orders, the new-shopper share adds about 1 → 43.

### Safeguards

- **Pre-ordered but sold out:** the amount cooked is never below the pre-orders, so this is rare. If it happens, staff suggest another item at the same price, and the shortfall is logged to fix the formula.
- **Less reason to pre-order:** there is no guaranteed hold. Position a pre-order as "put my portion into tomorrow's cooking plan". Whether to offer a perk is a team decision (no discounts).
- **Markdowns:** pre-ordered packs sit on the normal shelf, so they may be marked down at night. A pre-orderer who comes late pays the marked-down price.

### By item

| Item | How pre-orders work |
|---|---|
| Single meals (bento, karaage packs) | Part of normal shelf stock; a pre-order is data for how much to cook |
| Party platters, sushi tubs, event orders | Held for pickup as today; paid in advance; few a day |

### Not yet changed

- **The live deck (slide 5)** still says "+ pre-orders". `docs/pitch-deck.md` is a copy: fix the deck first, then update the copy.
- The **2% pre-order target** now means "data that makes cooking amounts more accurate", not "sales volume". The KPI wording should match.

### Decide as a team

- [ ] Treat single-meal pre-orders as normal shelf stock?
- [ ] Start with a 30% share of new shoppers?
- [ ] Offer pre-orderers a non-discount perk?
- [ ] Fix the formula on deck slide 5?
