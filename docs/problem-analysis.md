# Problems and their root causes (12 Dec 2026)

This note breaks deli shrink into its parts and names the root cause behind each problem. The Japanese version is `problem-analysis.ja.md`, with the same content.
Case numbers carry their Exhibit. The per-bento example is an **assumption**.

## Summary

- Most of the deli loss comes less from throwing food away than from **marking it down badly**. That view fits the case.
- But bad markdowns are a symptom. The root causes are three:
  1. **Can't see**: nobody knows how many are left, how fast each item sells, or what was binned per item
  2. **Wrong cost of a markdown**: lost full-price sales don't show up, so both markdowns and production are decided with the wrong costs
  3. **Can't act**: stickers and one worker can't make fine, early price changes
- **How much to make and how much to mark down are decisions about the same item, made at different times** (the production plan the evening before, the markdown that night). Fixing only one of them won't stop the loss.

## 1. What the loss is made of

In the case, the ¥1,280m deli markdown is "revenue forgone" and the ¥745m disposal is "the cost of food thrown away" (Exh. 1, Exh. 7). They are in different units, so their sizes can't be compared as they are.

Take a ¥398 bento (**assumption**: cost is about 52% of price, from the 48% margin in Exh. 7, so about ¥207).

| Outcome | Profit per item | Meaning |
|---|---|---|
| Sold at full price | +¥191 | — |
| Sold at 30% off (¥279) | +¥72 | — |
| Sold at half price (¥199) | −¥8 | ¥207 better than binning it, so in effect a **recovery** |
| Binned | −¥207 plus disposal fee (about ¥95/kg, Exh. 8) | A real loss |

Only two parts of the ¥1,280m markdown are a real loss:

- **(a) Lost full-price sales**: discounts given to shoppers who would have paid full price
- **(b) Discounts deeper than needed**: 50% off where 30% off would have sold

A markdown on food that would otherwise be binned is a recovery, not a loss.

The Toyonaka story ("50% off" stickers on karaage and sushi, yet 38 kg binned by closing, p.2) shows **a discount that was too deep (b) and food left unsold because it came too late, on the same night**. It is the clearest sign of poor markdown decisions.

## 2. Each problem and its root cause

| Problem | Evidence (case) | Root cause |
|---|---|---|
| ① Markdowns come late and deep | Half-price stickers before closing; 38 kg at Toyonaka (p.2) | **No information to decide with.** At 6 p.m. nobody knows what is left or how fast it sells (stock counted by hand once a day; batch barcodes on 9% of deli items, Exh. 5). So gut feel settles on "half price at the end". |
| ② Markdown rates differ fourfold between stores | Best store 3.1%, worst 13.4% (Exh. 5) | **Decisions depend on the person and nothing is learned.** Head office sees waste only monthly by department, so good practice doesn't spread. Location and shopper mix also play a part, so not all of the gap is skill. |
| ③ Shoppers wait for markdowns | CFO: "a ¥398 bento sold at ¥200 is ¥198 lost"; "I come at 8 for half-price sushi" (Exh. 4) | **The real cost of a markdown (lost full-price sales) doesn't appear in the data.** Half price comes at the same time every night, so shoppers learn to wait. The best markdown is a repeated game with shoppers, not a one-off calculation. **This is the hardest part of "better markdowns".** |
| ④ Overproduction | Forecast error ±27%; production planned the evening before (Exh. 5) | **The demand data is polluted.** Half-price sales are recorded as sales, so the same amount is made tomorrow (step 7 of the brainstorm loop). And if half price loses only ¥8 an item, overproduction looks rational. The hidden cost in ③ distorts how much gets made. |
| ⑤ Even a known best price can't be applied | One deli worker after 7 p.m.; 50–70 minutes (Exh. 5); part-timers average 56 | **The tools are coarse.** Stickers go on one by one, so there are about two markdown steps and they come late. Staff time caps how fine prices can be. |
| ⑥ Results can't be judged | Waste only monthly by department (Exh. 9); the 2023 device was dropped by 9 of 12 stores (Exh. 5) | **No improvement loop.** Nobody can tell which markdown worked, item by item. The 2023 device ignored weather and events, and lost staff trust, so it was dropped. |

## 3. Better markdowns alone hit a ceiling

- Once a bento is made, its cost is gone. Markdowns can only turn waste into cheaper sales.
- The earlier and more often prices drop, the more shoppers wait (③). Markdowns alone can recover only so much.
- So **how much to make (upstream) and how much to mark down (downstream) need to be handled by one system**.

## 4. How this relates to `alternatives.md`

- `alternatives.md` says most of the value comes from cutting disposal, and that cutting markdowns adds little profit. That is the math for **making less** (not making an item saves its 52% cost but loses the 50% half-price sale, so the difference is close to zero).
- **Better markdowns** add value of their own (per item, using the assumption above):
  - Binned item sold at 30% off instead: about ¥279 better (plus the disposal fee saved)
  - Half-price sale made at 30% off instead: about ¥80 better
- One problem statement that covers both: **"How much to make and how much to mark down are decided by gut feel, without seeing the real costs."**

## 5. Decisions for the team

- [ ] Move the problem statement toward "how much to make and how much to mark down are decided by gut feel, without seeing the real costs"?
- [ ] In the pitch, explain the ¥1,280m markdown as a loss only in parts (a) and (b), not in full?
- [ ] In the net-value math, count markdown improvement (binned → shallow discount, deep → shallow discount) as its own line?
