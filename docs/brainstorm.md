# Case 02 brainstorm まとめ

2026年12月12日 · チームDocからの転記（原本はClaude Docs）

Our team takes Case 02: Yamabuki Retail, a Kansai supermarket chain that loses money on food waste. We focus on the deli counter after 7 p.m. There, one worker marks food down by guesswork, and deli markdowns plus disposal cost ¥2.0bn a year. Our idea is floating prices that follow freshness and demand.

## Problem statement

The evening deli worker at a Yamabuki store has trouble deciding which items to mark down, and by how much, when same-day food is still on the shelf after 6 p.m. and they are the only deli staff after 7 p.m. Now they put on "half price" stickers by instinct for 50–70 minutes a night. That isn't enough, because forecasts are off by ±27% and gut feel ignores weather, local events and how fast each item is selling. As a result, the chain loses ¥2.0bn a year on deli markdowns and disposal (2.3× its operating profit), and each store throws away 119 kg of food a day.

| Template part | Our answer | Case evidence |
| --- | --- | --- |
| ① Who | The evening deli worker | "One person on deli after 7 p.m." (Head of Store Ops); part-timers, average age 56 |
| ② When | Same-day food left after 6 p.m. | Deli forecast error ±27% per item per day |
| ③ Trouble | What to mark down, and by how much | Markdown rate 3.1% at the best store vs 13.4% at the worst |
| ④ Workaround today | Stickers by instinct | 50–70 minutes per store a night |
| ⑤ Why it fails | No data on weather, events or sell-through | 2023 markdown-device pilot: only 3 of 12 stores still used it after 6 weeks, because it ignored weather and events |
| ⑥ Loss | ¥2.0bn a year; 119 kg of food a store a day | Deli markdowns ¥1,280m + disposal ¥745m; operating profit ¥870m |

## The loop

Read it from the top left. Step 7 is the one to break: when a ¥398 bento sells at ¥200 at 9 p.m., the store records a sale, not a discount, and plans the same amount tomorrow. Step 5 is our guess and needs a source before it goes on a slide.

（ループ図は原本Docを参照）

## Problems we found

The strongest overlap is staff time: our friend at Lawson loses time stocking bento in the morning and binning it at night, and the case says one deli worker is alone after 7 p.m. Notes marked "us" come from our sticky notes (handwriting, so fix anything misread); the rest come from the case.

| Who | Problem | From |
| --- | --- | --- |
| Store staff (friend at Lawson) | Moving bento to the waste box at night takes time | Us, strongest overlap |
| Store staff (friend at Lawson) | Stocking bento in the morning while the queue grows | Us |
| Evening deli worker | Alone after 7 p.m.; stickers take 50–70 minutes | Case |
| Deli chief | Plans tomorrow from last year and gut feel (±27% error) | Case |
| Store manager | Part-timers (average age 56) have no time to learn new tools | Case |
| Head office | Sees waste only as a monthly total per department | Case |
| CFO | Discounts teach loyal shoppers to wait (¥398 bento sold at ¥200 = ¥198 lost) | Case |
| Shoppers (us) | Fresh food is too expensive in the daytime | Us |
| Shoppers (us) | Can't always buy it even when it's discounted at night | Us |
| Shoppers (us) | No time to wait; we want to buy fast | Us |
| Shoppers (us) | Some convenience-store food is too expensive | Us |
| Older shoppers | 38% of over-65s worry about safety; most don't use apps | Case |
| Supermarkets | Too much food is dumped because it is no longer fresh | Us |
| Shop owner | Profit keeps falling (operating margin 1.9% → 0.7% in two years) | Us + case |
| Distributors | More bento means more trips; trucks return mostly empty | Us + case |
| Wholesaler and farm co-op | Overstock after bad weather; up to 15% of produce rejected for size or shape | Case |
| Restaurants and food banks | Would take surplus, but need notice by 2 p.m. and a fridge van | Case |

Links between the notes:

- Staff time is squeezed at both ends. Any fix must take less time than the stickers.
- Waiting shoppers and the CFO are the same problem. Our "wait for the discount" note is the CFO's ¥198 loss seen from the other side.
- Thin data feeds step 7. No live stock, batch barcodes on only 9% of deli items, waste counted monthly: so "sold out" gets misread.
- Empty return trucks could carry surplus to restaurants or food banks.

## Filters every idea must pass

Two filters knock out most ideas: lost full-price sales and the 30-minute staff limit. The other four still decide how judges score feasibility.

| Filter | Why it matters (case) | How floating prices answer it |
| --- | --- | --- |
| Lost full-price sales | 25% of shoppers would shift full-price buying to a cheaper channel; the CFO wants proof | Discount only near the end of shelf life, 50% floor, control stores measure the loss |
| 30 minutes of staff time a day | One deli worker after 7 p.m.; the 2023 device pilot kept only 3 of 12 stores | One tap per batch, label printed; must beat 50–70 minutes of stickers |
| Data gaps | No live stock; waste only monthly by department; batch barcodes on 9% of deli items | Batch label at production; the till records price, time and batch |
| Brand and safety | 27% say a separate surplus brand makes the store seem less fresh (39% of over-65s); no use-by sales; HACCP | Same store, same brand; nothing priced past its date |
| Surplus outside the store | Wholesaler overstock; up to 15% of co-op produce rejected; trucks return empty | Not covered yet: a later add-on, not the pilot |
| Growth beyond Yamabuki | Year-one contract up to ¥15m, no renewal promised; Yamabuki wants 6 months' first right in Kansai | Sell to other regional chains; start outside Kansai if needed |

Pilot limits: up to 5 stores, 12 weeks, 30 staff minutes per store a day, KPIs agreed in writing before the start, net value after lost full-price sales.

## Our idea: floating prices

Floating prices move with freshness and demand, not only down over time. Daily buying patterns show the best price for each item at each hour. A slow-selling batch gets a discount early; a batch that is selling well keeps its price.

The catch: if prices react to sales, the sales data gets harder to read. A ¥1,000 bento that sells at ¥100 tells us about the price, not about demand. Three problems follow:

1. Chicken and egg. We can't tell whether the price moved the sales or the sales moved the price, unless we test prices on purpose.
2. Trust. If prices jump around, shoppers may feel tricked or learn to wait, which is the CFO's ¥198 problem again.
3. Staff time. Every price change is a label someone must print and stick.

The idea is still strong: today's stickers are already a price that moves, just by gut feel and with no record. Ours moves by data and leaves a record.

| Rule | What it solves |
| --- | --- |
| Can rise above the normal price at peak demand, up to a cap the AI tunes | Extra margin without losing price-sensitive shoppers |
| Price from freshness and sell-through, never below 50% off | Lost full-price sales |
| Run small planned price tests | Chicken and egg |
| Record price, time and batch for every sale | Clean data for tomorrow's plan |
| One label per batch, or apply the discount at the till | 30-minute limit |
| Compare with control stores | Proves the net value to the CFO |

How the AI raises a price without driving shoppers away (team decision; numbers are our assumptions):

1. Hard cap. Never more than [+__%] above the normal price.
2. Only when demand is high and stock is low, for example the lunch rush on a day with little left.
3. Always a cheap option. Some basic items keep a fixed price, because some shoppers buy bento only when it is cheap.
4. Pre-orders lock the normal price, so regulars who plan ahead never pay the peak price.
5. Learn and back off. Planned price tests show how many units sell at each price. If units sold or returning loyalty members drop, the AI lowers the price again.

Risk to prepare for: food prices rose 6.8% in 2025 and shoppers already buy fewer items per visit (Case 02), so judges may ask whether higher prices hurt trust.

What to say in the pitch: "The price is already changing every evening. We make that change measured, recorded and fair."

## Who buys at what discount

Our 50% floor sits above what every shopper group needs (20–40% off), so deeper cuts would only give money away. Families and students are the most likely to switch away from full price, so control stores matter most where they shop.

| Shopper group | Wants | Minimum discount | Safety worry | Would leave full price |
| --- | --- | --- | --- | --- |
| Students (n=80) | Big discounts, mystery bags | 40% | 15% | 31% |
| Families (n=170) | Big discounts, reservations | 30% | 22% | 29% |
| Young workers (n=120) | Late shopping, choosing items | 30% | 19% | 27% |
| Over-65s (n=130) | Safety, small portions, delivery; no apps | 20% | 38% | 15% |

| Business buyer | Interested | Would pay a fee | Main condition |
| --- | --- | --- | --- |
| Non-profits (n=20) | 95% | 10% | Chilled transport |
| Processors (n=30) | 77% | 57% | Volume and traceability |
| Restaurants (n=80) | 63% | 38% | Notice by 2 p.m. |
| Small retailers (n=50) | 44% | 30% | Clear liability |

The survey used quotas, not random sampling, so treat it as a guide. Business buyers fit a later add-on, not the floating-price pilot.

## Team proposal: FreshFlow

FreshFlow shares our core idea, but its consumer app and delivery parts clash with the case evidence, so the team must pick one direction for the pitch. The proposal is an app that sells deli food and bento from several supermarkets and convenience stores, with AI floating prices, pre-orders, queue-free pickup and delivery.

| Part of FreshFlow | Fits the case? | Case evidence |
| --- | --- | --- |
| AI floating price from shelf life, demand and weather | Yes, same as our core | Markdowns by gut feel; the 2023 device failed because it ignored weather and events |
| Pre-orders to fix how much to make | Yes, a strong addition | Families want reservations; restaurants want notice by 2 p.m.; forecast error ±27% |
| Simulator chart: fixed price vs floating price | Yes, a good base for the Day 2 demo | Day 2 needs a working prototype, not a static mock-up |
| Dashboard for head office and suppliers | Yes | Head office sees only monthly waste totals |
| Consumer app across several chains | Risky | App push notifications opened 6%; most over-65s don't use apps; MottaiNow already has about 900,000 users |
| Delivery, Uber-style | Risky | Yamabuki's online grocery lost ¥640m on delivery costs and closed |
| Live stock and app purchase history as price inputs | Not available in the pilot | Pilot data is daily sales and markdowns with no live stock; app data arrives monthly |
| Phase 1 near offices and universities | Misses the case task | The case asks for a Next Table pilot: up to 5 Yamabuki stores, 12 weeks, 30 staff minutes a day, KPIs against Exh. 5–7, net value after lost full-price sales |
| Competitors TABETE and Too Good To Go | Swap, or cite a source | The case's competitors are MottaiNow, Hoshino and ForecastLab; real companies need a cited source |
| Simulator figures (96% sell-through, ¥545 average price) | Label as assumptions | Model numbers, not case data |

Suggested merge: keep the in-store floating-price tool as the core, add pre-orders and the simulator, and move the multi-chain app and delivery to the growth phase.

- [ ] Pick the direction: in-store tool (current deck), FreshFlow app, or the merge above
- [ ] Pick the name: FreshFlow or Yūgata

## Merged plan: every idea, by phase

The merged plan keeps every team idea and drops only three parts the case rules out. The pilot builds the in-store tool plus pre-orders. Suppliers and more chains come in year 2, and FreshFlow's marketplace comes in year 3.

| Idea | From | Where it lands |
| --- | --- | --- |
| Staff time, morning and night | Sticky notes | Pilot: pre-orders cut morning stocking; the tablet cuts night stickers |
| Daytime prices feel high; can't buy at night | Sticky notes | Pilot: slow batches get discounts earlier; a pre-order guarantees the item |
| No time to wait; buy fast | Sticky notes, FreshFlow | Pilot: pickup shelf, no queue |
| Distributors make more trips | Sticky notes | Year 2: demand feed to suppliers; fuller trucks |
| Convenience-store food is expensive | Sticky notes | Year 3: convenience stores join the marketplace |
| Floating prices | Team idea | Pilot core |
| Floating prices make the data hard to read | Team concern | Pilot: pre-orders at a known price, planned price tests, control stores |
| Filters, surplus outside the store, shopper groups | Japanese summary | Pilot rules; year 2 surplus on return trucks |
| Pre-orders, simulator, dashboard | FreshFlow | Pilot |
| Marketplace, delivery, shelf labels, take rate | FreshFlow | Year 3 |

| Dropped | Why | What replaces it |
| --- | --- | --- |
| Own delivery fleet | Yamabuki's online grocery lost ¥640m on delivery | Delivery through partners, year 3 |
| Live stock and app history as price inputs | The pilot gives daily sales only, no live stock | Batch labels and pre-orders |
| Launch near offices and universities first | The case requires a Yamabuki pilot | Offices come with convenience stores in year 3 |

Money (our assumption): a monthly fee per store from the pilot on, plus a take rate on app orders from year 3.

## FreshFlow v2: the Yamabuki proposal

FreshFlow v2 is the most complete version of the plan and already follows the merged direction, but its numbers differ from the deck, so the team must pick one set before submitting at 16:00. New in v2: five guardrails against lost full-price sales, a shelf photo or tap at 18:30 to log surplus (so no live stock is needed), a net-value simulator, and business buyers matched by 2 p.m.

| Item | Deck | FreshFlow v2 | Note |
| --- | --- | --- | --- |
| Deli shrink cut in the pilot | 15% | 20–30% | Higher is harder to defend after the failed 2023 device |
| Evening staff time | 30 min or less | 15 min or less | Both inside the limit; 15 needs a timed demo |
| When discounts start | When freshness and sell-through call for it | After 7 p.m. only, triggered by stock | A fixed 7 p.m. start can teach shoppers to wait for 7 |
| Revenue | ¥50k per store a month; take rate from year 3 | ¥50k per store a month plus a 20% take rate from year 1 | Next Table pilots are unpaid; ¥50k + 20% is about ¥147k per store a month, above the ¥40–80k benchmark |
| Business buyers by 2 p.m. | Year 2 | In the pilot | Adds staff work inside the 30 minutes |
| Pilot net value (5 stores, 12 weeks) | ¥3.1m | ¥5.9m | v2 recovers about 25% of daily deli shrink and subtracts a 20% fee |
| Seed ask | ¥40m | ¥30m | Pick one |
| Year 3 | 400 stores, ¥240m revenue | 650 stores, 1,000 business buyers, ¥540m revenue | v2 adds take-rate and business fees |
| Break-even | About 110 stores, year 2 | Month 20–24 | Close enough |
| Day 2 build | Pre-order page and simulator | Store tablet, click and collect, business alerts, CFO dashboard | Four screens in one day is a lot |

Checked against the case PDF:

- 49% of families and 58% of young workers would reserve by app for pickup (Exh. 3): true, and strong support for pre-orders.
- A shopper quote backs pre-orders too: "I come at 8 for half-price sushi. If I could reserve it at 6, I'd come every day." The risk is that they expect half price at 6, so reservations should be at full price or a small discount.
- v2 credits the guardrails to a team member by name; drop the name before submitting.

Suggestion: use v2's product and guardrails, the deck's more cautious numbers, and a Day 2 build of two or three screens.

## Open team decisions

- [ ] Decided: prices may rise above normal at peak demand, within a [+__%] cap the AI tunes so price-sensitive shoppers don't leave; set the cap
- [ ] Final product name ("Yūgata" is a placeholder) and team name for the cover
- [ ] Keep or drop step 5 of the loop ("daytime prices feel high"): it is our guess, not in the case
- [ ] Confirmed: "38 kg in one store on one October night" is in the case (Toyonaka store), so it stays on slide 2
- [ ] Agree the deck's assumptions: 15% cut in deli waste, 25% lost full-price sales, ¥50,000 per store a month
- [ ] Add surplus outside the store (wholesaler, farm co-op, return trucks) as a later phase, or leave it out
- [ ] More personal notes: have you binned food at a part-time job? Waited for a discount, or missed it? Seen a half-price item still end up in the bin?

## Sources

- Case 02 "Beyond the Shelf: The Economics of Food Waste", NextGen Hackacase 2026 (fictional company and data) — `docs/case/case02_beyond_the_shelf.pdf`
- Team sticky notes from the problem-statement session, 12 Dec 2026
- Team's Japanese summary of Case 02, 12 Dec 2026 — https://claude.ai/artifact/1cVaYCfYiwfD6UeRery6Gc
- Draft pitch deck
