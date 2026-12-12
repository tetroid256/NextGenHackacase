# Pitch deck: full text / ピッチデッキの全文

Copied from the live deck so teammates and any Claude can read it without opening claude.ai. **The live deck is the master copy**: https://claude.ai/artifact/4GAUgAWvWLCnLfjYuwqUnQ (download PDF/PowerPoint there). Last copied: 12 Dec 2026, ~15:00 JST.
ライブのデッキを、claude.aiを開かなくても読めるように写したものです。**正本はライブのデッキ**です（上のリンク。PDF・PowerPointでダウンロード可）。最終コピー：2026年12月12日 15:00ごろ。

## 日本語の要約（1枚ずつ、話す時間の目安つき）

| # | スライド | 言うこと | 時間 |
|---|---|---|---|
| 1 | 表紙 | Team FreshFlow。「作る量を正しく。残りに値段を。」 | 10秒 |
| 2 | 課題 | 惣菜は勘で作りすぎ、夜に勘で値引き。値引き＋廃棄は年20億円で営業利益の2.3倍。まず減らすのは原価7.45億円の廃棄 | 25秒 |
| 3 | 根本原因と市場 | 「半額で売れた＝需要」と誤解して、また作りすぎるループ。関西2,900店・全国22,000店、市場は年130億円 | 15秒 |
| 4 | ビジネスモデル | 1店月5万円のサブスク。店の価値は年約260万円で約4倍。3年目からマーケット手数料15% | 25秒 |
| 5 | プロダクト | 夕方に製造計画（直近4週の同じ曜日の平均×天気×イベント＋予約。半額で売れた分は需要に数えない） → 14時までにQR予約（定価） → 18〜21時に残りの価格（定価〜50%引き、定価より上げない） → 閉店時に記録して学習 | 30秒 |
| 6 | 事業戦略 | 廃棄が出る前に動く。競合（ホシノ、ForecastLab、MottaiNow）との違い。Next Table → 山吹 → 他チェーン → マーケット | 20秒 |
| 7 | パイロット | 5店・12週間・30分以内。KPI6つ。正味270万円、85店で年約2億円 | 25秒 |
| 8 | 財務 | 売上＝店舗数×5万円×12か月。1年目は山吹25店（契約上限1,500万円）。約110店で黒字化（2年目）。LTV÷CAC≈7.5倍。シード4,000万円 | 20秒 |
| 9 | 実行計画 | ロードマップ、KPI、リスクと答え、2日目に作るもの | 15秒 |

合計：約3分05秒 → 3分以内に収めるため、2・5枚目を少し短く話してください。

> **12月12日 16:55：スライドの順番を変えました**（表紙・問題・原因・プロダクト・5店での証拠・ビジネスモデル・戦略・財務・実行）。下の日本語の要約は古い順番です。新しい順番と話す内容は `SIMPLE.md` 第11章。

## English: full slide text and speaker notes

### Slide 1: FreshFlow

- NextGen Hackacase 2026 · Case 02 · Yamabuki Next Table
- Cook the right amount. Price what’s left.
- Next Table offers up to 5 pilot stores. We make them more profitable.
- Team FreshFlow

> **Speaker notes:** About 10 seconds. “We’re Team FreshFlow, a startup. Through Next Table, Yamabuki offers up to 5 pilot stores to see if we can make them more profitable. We’ll show what those stores lose today, why, our fix, the proof in the 5 stores, and the business behind it.”

### Slide 2: Cooked by guesswork, cleared by sticker gun: ¥2.0bn a year

- Problem
- Each evening a deli chief plans tomorrow’s cooking in a spreadsheet, with forecasts off by ±27%. After 7 p.m., one worker clears the surplus with “50% off” stickers by instinct, 50–70 minutes a night. A 2023 markdown device was dropped because it ignored the weather and local events. Food still ends up in the bin: 38 kg in one store on one October night.
- ¥2.0bn
- Discounts ¥1,280m + food binned ¥745m = ¥2,025m a year Per store (85 stores): about ¥24m Yamabuki’s operating profit (what’s left after all costs) is ¥870m: this loss is 2.3× bigger
- ¥745m
- of deli food binned, at cost: the part we cut first
- 3.2% vs 6.3%
- deli disposal, experienced chiefs vs the rest
- Sources (Case 02): ±27% forecast error, 50–70 min, 3.2% vs 6.3%: Exh. 5 · one person on deli after 7 p.m.: p.7 · 2023 device, 38 kg: p.2. Markdowns, disposal: Exh. 7 · operating profit: Exh. 6 · 85 stores: p.1.

> **Speaker notes:** About 25 seconds. Start with the stores Yamabuki lends us: each one loses about ¥24m a year this way. Tell it as a story about two moments: the plan made by guesswork, and the sticker gun at night. Land the number: deli alone loses more than twice what the whole company earns. Then point at the money we go after first: ¥745m of food cooked and thrown away. The gap between experienced chiefs and the rest shows the know-how exists; it just isn’t shared.

### Slide 3: Stores make too much, then read late discounts as demand

- Root cause and market
- 1
- Make too much: forecasts off by ±27%
- →
- 2
- Leftovers at night: same-day food can’t wait
- →
- 3
- Stickers and the bin: 50–70 minutes; 119 kg of food waste per store a day (all food)
- →
- 4
- “Sold out” at half price looks like demand, so they make too much again ↺
- ~2,900 / ~22,000
- supermarkets in Kansai / in Japan
- ¥13bn a year
- 22,000 supermarkets, each paying ¥50k a month for 12 months (our calculation)
- Target
- Regional chains with in-store deli, too small to build their own AI. Hoshino built one and won’t sell it.
- Sources (Case 02): ±27%, 50–70 min, 119 kg: Exh. 5 · ~2,900 / ~22,000 supermarkets and the −60% food-waste target: Exh. 2 · Hoshino: Exh. 10.

> **Speaker notes:** About 15 seconds. The root cause is a loop, not one bad decision. Then size it: 22,000 supermarkets × ¥50k × 12 months ≈ ¥13bn a year. Our first customers are regional chains like Yamabuki.

### Slide 4: Cook the right amount. Price what’s left.

- Product
- **Users:** the deli chief and deli worker (tablet), shoppers (pre-order web app, nothing to install), the store manager and head office (dashboard)
- Evening · plan
- Tomorrow’s number per item: the last 4 same weekdays, adjusted for weather, events and pre-orders. Half-price sales don’t count as demand. The chief decides; one tap records why they changed it.
- By 2 p.m. · pre-order
- Shoppers open our web app (shelf QR code or link) and reserve tomorrow’s bento at the normal price, locked. Tonight’s plan includes them.
- 6–9 p.m. · price what’s left
- Batch labels; the tablet suggests a price from the 6:30 p.m. count of what’s left and today’s weather. Never above the normal price or below 50% off; when stock runs low, no discount.
- Close · learn
- One-tap weigh of what’s binned and when items sold out. The dashboard compares with control stores; tomorrow’s plan improves.
- **Commercial value:** every store moves toward its experienced chiefs’ 3.2% disposal (from up to 6.3%), and FreshFlow adds 30 staff minutes a day or less.
- Sources (Case 02): 3.2% vs 6.3%: Exh. 5 · 12 months of daily item-level sales: Exh. 9 · 30-minute limit: p.8. The weekday average, weather and event factors are our method; the pilot measures them.

> **Speaker notes:** About 30 seconds. “Here is our fix for those stores.” Four beats, and the first one matters most: planning. How the number is made: average of the last 4 same weekdays, times weather and events, plus pre-orders. Example: 50 karaage on recent Saturdays, rain forecast (×0.85) gives 42, and the chief, who knows about a school sports day, changes it to 45. Food that only sold at half price counts as overcooking, not demand. Bonus if asked: because the plan is set the evening before, ingredient orders can follow it too; we don’t count that saving. Food not cooked can’t be wasted, and this happens in the calm of the evening with the chief, not with one tired worker at 8 p.m., which is why the 2023 device failed. Pre-orders add demand we know for sure. Prices only handle what’s left, and never above the normal price, which matters while food prices are rising. This is what we build tomorrow.

### Slide 5: 5 stores, 12 weeks: ≈¥2.7m more profit

- Proof in the 5 stores
- 1. What 5 stores lose in 12 weeks: ≈¥10.1m of food binned, ≈¥17.4m of discounts
- 2. Bin 20% less food: ≈¥2.0m, plus ¥0.3m less in burning fees
- 3. Discount 15% less: ≈¥2.6m; we count only half to be safe: ≈¥1.3m
- 4. Total ¥3.6m, minus 25% for sales lost by cooking less: ≈¥2.7m
- All 85 stores for a year: ≈¥200m, about 23% of operating profit
- Sources (Case 02): disposal ¥745m, markdowns ¥1,280m, deli sales ¥16,198m (7.9% = 1,280 ÷ 16,198): Exh. 7 · ¥350m fees, ¥870m profit: Exh. 6 · 3 of 12: Exh. 5. Step 1 = Yamabuki’s yearly totals shrunk to 5 of 85 stores and 12 of 52 weeks. ¥200m = the same result for 85 stores and a full year; ÷ ¥870m ≈ 23%. Cuts and 25% are our assumptions.

| KPI | Baseline | Target |
|---|---|---|
| Deli disposal rate | 3.2–6.3% | −20%, toward 3.2% |
| Deli markdowns, % of deli sales | 7.9% | −15% |
| Staff minutes FreshFlow adds (evening stickers today: 50–70) | Pilot limit 30 | 30 or less; stickers fall as we cook less |
| Full-price sales and 6 p.m. sell-outs | Control stores | No worse |
| Stores still using it each week | 3 of 12 (2023 device) | 5 of 5 |
| Deli sales from pre-orders | 0% (none today) | 2% |

> **Speaker notes:** About 25 seconds. “Now the proof in the 5 stores.” This is the case requirement: within Next Table’s limits, KPIs against the case baselines, and a net value that already subtracts lost full-price sales. Be ready for the margin question: most of the value is food we no longer cook and throw away, not smaller discounts. Control stores answer the CFO’s ¥398 bento question with data, and the weekly-use KPI answers the 2023 failure.

### Slide 6: A monthly fee per store that pays back about 4×

- Business model
- Concept
- Deli software for supermarkets. It plans how much to cook from sales, weather, events and pre-orders, then prices what’s left, between the normal price and 50% off.
- **Model type:** Replace (AI instead of gut and spreadsheets) × Subscription. Stores get dynamic pricing; two-sided platform from year 3.
- Value to a store
- ≈¥2.6m a year
- Bin 20% less of ¥8.8m: +¥1.75m Discount 15% less of ¥15.1m, half counted: +¥1.13m Lower burning fees: +¥0.28m Minus 25% for lost sales: ≈¥2.4m Staff save 30 min a day: +¥0.26m **≈¥2.6m a year, about 4× our ¥600k fee**
- Revenue and price
- ¥50,000
- per store per month (¥600k a year). Benchmark ¥40–80k; ForecastLab charges ¥60k. Year one: the Next Table contract, up to ¥15m. From year 3: a 15% take rate on marketplace orders (MottaiNow takes 35%).
- **Willingness to pay:** stores already pay ¥40–80k a month for forecasting software (Exh. 8), and each store gets back about 4× our fee. **Price test:** after the pilot, the first outside chains get ¥40k or ¥60k; we keep the price where value stays at least 3×. **Growth:** more stores → more categories (in-store bakery: ¥553m shrink, Exh. 7) → more revenue streams (supplier forecasts in year 2, marketplace in year 3).
- Per store: ¥745m ÷ 85 = ¥8.8m binned; ¥1,280m ÷ 85 = ¥15.1m markdowns (Exh. 7). Benchmarks ¥40–80k, ¥15m: Exh. 8 · ForecastLab, MottaiNow: Exh. 10. The 20%, 15%, ½ and 25% are our cautious assumptions.

> **Speaker notes:** About 25 seconds. “That value is why stores pay us.” One price, easy to understand: ¥50k per store per month. The store gets back about ¥2.6m a year, about four times what it pays, even after we subtract the full-price sales it loses. Later, the marketplace adds a second revenue stream.

### Slide 7: Before the waste, not after it

- Commercial strategy
- **Go to market:** Next Table pilot → Yamabuki contract → other regional chains (year 2) → marketplace with convenience stores, delivery through partners (year 3). Partners: label-printer and POS vendors, suppliers such as Naniwa Shokuhin.
- **Flywheel (data):** more stores → more cooking and waste data → better plans → bigger savings → more stores, at a lower CAC. **First push:** we onboard the 5 pilot stores by hand; the tablet helps one store on day one, before any marketplace.
- Sources (Case 02): competitors and prices: Exh. 10 · 50–70 min: Exh. 5 · Naniwa Shokuhin and Next Table terms: Exh. 9.

| Alternative | What it does | Gap we fill |
|---|---|---|
| Hand stickers (today) | 50–70 minutes a night, by gut | Data-led, 30 minutes or less |
| Hoshino in-house AI | 60 stores; not for sale to rivals | Sold to every regional chain |
| ForecastLab, ¥60k per store | Strong on packaged goods; long setup | Deli and fresh; pre-orders give real demand |
| MottaiNow app, 35% commission | Sells leftovers after the fact, under a separate brand | Acts before cooking; sales stay in the store’s own brand |

> **Speaker notes:** About 20 seconds. Rescue apps act after the waste exists. We act before cooking, with pre-orders, and price what’s left inside the store’s own brand. We grow from one proven chain to the next, then open the marketplace.

### Slide 8: Break-even at about 110 stores, in year 2

- Financial viability
- **Sales formula:** paying stores × ¥50,000 × 12 months. FY2028: 200 × ¥50k × 12 = ¥120m. From year 3, plus marketplace orders × average order × 15% (not included).
- *Year one: Yamabuki’s Next Table contract, up to ¥15m (the same as 25 stores at ¥600k a year; stores run from H2). FY2028: all 85 Yamabuki stores plus 115 at other chains. Costs: 4 → 7 → 10 staff, cloud, sales and onboarding, plus ≈¥100k a year to serve each store.
- **Key assumption, store growth:** with half the stores in FY2028 (100), we lose ¥5m and break even in FY2029; the ¥40m seed still covers it. Even if every new store cost the full ¥200k to win (¥35m in FY2028), FY2028 still makes +¥10m.
- Unit economics, per store
- LTV = ¥500k gross profit a year (¥600k − ¥100k to serve) × 3 years = ¥1.5m. CAC up to ¥200k. **LTV ÷ CAC ≈ 7.5×**, above the 3× rule; payback in about 5 months.
- **Break-even:** each store pays ¥600k a year and costs ¥100k to serve, so it leaves ¥500k. Fixed costs ¥55m ÷ ¥500k = **110 stores**.
- Raise ¥40m seed
- Product and data 55% · pilot and onboarding 15% · sales 20% · buffer 10%
- Sources (Case 02): ¥15m contract, ¥60–200k CAC, staff ¥5–10m a year: Exh. 8. Projections and the 3-year lifetime are our assumptions.

|  | FY2027 | FY2028 | FY2029 |
|---|---|---|---|
| Paying stores (average) | 25* | 200 | 400 |
| Revenue | ¥15m | ¥120m | ¥240m |
| Costs | ¥40m | ¥75m | ¥115m |
| Operating result | −¥25m | +¥45m | +¥125m |

> **Speaker notes:** About 20 seconds. Year one is a loss while we prove it at Yamabuki. Revenue is simple: stores × ¥50k × 12. Fixed costs in year two are about ¥55m, and each store adds ¥500k of gross profit, so we break even around 110 stores. Each store is worth about 7.5 times what it costs to win, well above the 3× rule investors use. ¥40m covers the first year with a buffer.

### Slide 9: From 5 Yamabuki stores to a marketplace

- Implementation
- Mar 2027
- Apply to Next Table
- Apr–Jun 2027
- 12-week pilot in 5 stores: cooking plans, pre-orders and prices
- FY2027 H2
- Up to 25 Yamabuki stores (¥15m contract); all 85 in year 2
- Year 2
- Other regional chains; demand data to suppliers; surplus on return trucks
- Year 3
- Marketplace with convenience stores; delivery through partners
- KPIs
- **Commercial:** deli disposal −20%, toward experienced chiefs’ 3.2%
- **Environmental:** tonnes of edible food kept out of the incinerator (Yamabuki burns 2,876 t a year)
- **How we measure:** closing weigh-in vs control stores. **Go/no-go:** grow to 25 stores only if disposal falls 15%+ and 5 of 5 stores still use it.
- Risks and answers
- **Cannibalisation:** floor at 50% off, control stores
- **Price trust (food prices +6.8% in 2025):** never above the normal price; pre-orders lock it
- **Staff don’t use it (2023: 3 of 12 kept it):** the chief plans in the evening and decides; 30 minutes or less; weekly use is a KPI
- **Delivery losses (¥640m before):** no own fleet; partners from year 3
- **Food safety:** nothing is priced past its use-by or best-before date
- Day 2: the chief’s cooking-plan screen and a net-value simulator (+ the pre-order web app if time allows). Sources (Case 02): 2,876 t, 3 of 12: Exh. 5 · +6.8%, ¥640m: p.2 · ¥15m: Exh. 8.

> **Speaker notes:** About 15 seconds. Growth beyond Yamabuki is built in from year two, and the marketplace comes once we have proof. Close with what we build tomorrow. Note: Yamabuki asks for a 6-month first right to negotiate in Kansai, so early outside customers may come from outside Kansai.
