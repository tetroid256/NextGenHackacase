# Adversarial review of the problem analysis and solutions (12 Dec 2026)

Four subagents argued against the problem analysis in PR #2 (`docs/problem-analysis.md`) and the solutions and verdicts that followed in chat. This note sums up what they found. The Japanese version is `counter-review.ja.md`, with the same content.

- **Critic angles:** ① numbers and economics ② store operations and data ③ shopper behaviour, trust and market ④ startup strategy, business model and judging
- **Checking:** the key numbers behind each objection were checked again against the case PDF (Exh. 3, 6, 9; p.2, p.5). Numbers not in the case are marked as **assumptions**.
- **Use:** this respects today's team rule (only the 5 blanks change). It is not a request to change the deck. Use it for Q&A, speaker notes, the Day 2 list and the pilot design.

## 1. Summary

**Fell:** the headline "the main loss is poor markdowns"; computing the remaining count during the day; a flat 30% markdown cap; hiding markdown times; till-side discounts (POS integration); peak price rises in the pilot.

**Survived:** making and marking down are one decision about the same item; the real cost of a markdown (lost full-price sales) is invisible; the early-and-shallow direction; measuring with control stores; chief overrides; no digital labels or delivery in the pilot.

**New direction:** put most of the value on **cutting waste** (matches TEAM-AGREEMENT.md §4). Don't count better markdowns as a separate profit line; show them as a hypothesis to test in the pilot, with a sensitivity table.

## 2. Objections and what we decided

Strength: ◎ fatal · ○ important · △ minor

| # | Target | Objection | Strength | Decision |
|---|---|---|---|---|
| 1 | "The main loss is poor markdowns" (A1) | Waste is cash out: ¥745m cost plus disposal fees ≈ ¥865m (fee split is an assumption). The real loss inside markdowns (lost full-price sales + discounts deeper than needed) is unmeasured, with no evidence it is bigger than waste. At an assumed 40% average discount, markdown sales as a whole are profitable (≈ +¥260m, assumption). | ◎ | **Accept.** New headline: "The main loss is waste. The causes are wrong quantities and late markdowns. The real cost of markdowns is unmeasured." |
| 2 | ¥80 gain from 30% instead of 50%; ¥279 from binned → 30% off (A8) | Assumes the same item still sells at 30% off. 30% only wins if **over 75%** of half-price buyers would still buy at 30% (binned item includes a ≈¥38 fee; 0.4 kg bento is an assumption). What is binned today didn't sell even at half price (p.2). | ○ | **Accept.** Don't add it as a separate profit line. |
| 3 | Remaining count = produced − POS sold, during the day (B3) | The pilot gives past **daily** item sales (Exh. 9); the case shows no route to intraday POS. The kitchen spreadsheet is the **plan** made the evening before, not actual output (p.5). Repacking, tasting and transfers add errors (assumption). | ◎ | **Accept.** Don't use it for same-day decisions; use it only for next-morning reconciliation (data checks and forecast learning). Drop it from the pitch line. |
| 4 | Flat 30% markdown cap (B5) | "Minimum discount that makes it worthwhile" is a stated threshold, not price elasticity. Students say 40%. Few shoppers at night; even half price didn't clear (p.2). A shallow cap could raise waste. | ◎ (if flat) | **Accept.** Replace with the two-stage rule below. |
| 5 | Don't announce markdown times (C1) | 49% buy marked-down food at least weekly (Exh. 3). Unannounced changes hurt trust. Shoppers learn patterns like "rainy days leave food", so hiding times doesn't stop waiting. Over-65s may suit an early, shallow, announced discount. | ○ | **Accept.** "Publish the time window; set the depth by what's left." |
| 6 | Batch label + till-side discount (B2 alternative) | The 2017 POS needs changes (cost and time are assumptions), paid by the startup (Exh. 9). If the pack still shows full price, shoppers can't see the discount, so stickers or signs are still needed. | ○ | **Accept.** In the pilot keep stickers, at most two rounds, with a suggested depth. Keep printing a batch ID on labels as a hook for year-3 integration. |
| 7 | Store work ≤30 minutes (D2) | Production input, labels, the 18:30 count, markdowns and waste logging add up to 38–63 minutes (all assumptions). If stickers don't go away, we can't claim it beats 50–70 minutes. | ◎ (if stickers count toward 30) | **Accept.** Limit to the top 10 items. Time the work in 2 stores in week 0 and show ≤30 minutes before starting. |
| 8 | Full-price pre-orders (B1) | "If I could reserve it at 6" came in a half-price sushi context (Exh. 4). The 46% would-reserve figure ignores price. A target of 5% of deli sales is ≈¥26k a store a day, ≈65 bento (estimate): too high without marketing. | ○ | **Accept.** The value of pre-orders is demand data and avoiding stockouts, not volume. Target 1–2%. Perk: guaranteed hold, not a discount. |
| 9 | Peak price rise in the pilot | ¥398 and ¥438 side by side: shoppers take the cheaper one. With food prices up 6.8%, it looks like price gouging. A raise turns full-price pre-orders into a discount. | ○ | **Accept.** Re-propose dropping it from the pilot as a team decision (`alternatives.md` and `review-notes.md` agree). |
| 10 | Digital labels are "uneconomic" (B2) | ¥6–10m is per store; a deli-only setup would cost less. Payback could be 2–4 years (assumption). Yamabuki buys them, not the startup. | ○ | **Accept.** Reject them only for pilot funding and pack price labels. Conclusion (year 3) unchanged. |
| 11 | Delivery comparison (B1) | Comparing one order's delivery fee with one bento is unfair. Compared properly, a ¥2,300 basket × 26.9% margin ≈ ¥620 is still mostly eaten by ¥550–900 delivery (Exh. 6, 8). | △ | Fix the comparison; conclusion (not in the pilot) unchanged. |
| 12 | Customers beyond Yamabuki are only retailers (D1) | The case also names producers, restaurants and consumers (p.7–8). Exh. 9 offers introductions to 10 suppliers (Naniwa Shokuhin, a Nara farm co-op) that we don't use. | ○ | **Accept.** Add a year-2 revenue candidate: next-day deli demand forecasts for suppliers and producers (team to confirm). |
| 13 | Contract cap and Kansai first right (D1, D4) | Yamabuki's year one is capped at ¥15m, about 25 stores. Break-even at ~110 stores needs 85+ stores outside Yamabuki. Yamabuki asks for a 6-month first right to negotiate in Kansai (Exh. 9). | ○ | **Partly accept.** It is a 6-month first right to negotiate, not exclusivity. We still need a path to stores beyond Yamabuki. |
| 14 | Small market (D3) | ¥50k/month × ~22,000 stores nationwide ≈ ¥13.2bn a year (assumption). | ○ | **Accept.** Be ready to say we can expand to the in-store bakery (50% margin, 1–2 day shelf life, markdowns ¥299m + disposal ¥254m, Exh. 7) to raise revenue per store. |
| 15 | Learning data across stores as the moat (D4) | ForecastLab (400 stores) and Hoshino (60) win on volume (Exh. 10). | ○ | **Accept.** The moat is the kind of data, not the amount: production counts, why chiefs changed a suggestion, and item-level waste, which nobody records. |
| 16 | Outcome-linked pricing (D4) | Waste data is monthly by department only (Exh. 9); measuring outcomes invites disputes; revenue becomes unpredictable. | ○ | **Accept.** Drop it; mention it in Q&A at most. |
| 17 | "One engine" positioning (A7, B9) | It describes how it's built, not what the customer gets. Looks like "ForecastLab plus a markdown app". | ○ | **Accept.** Keep the current line: "Cook the right amount. Price what's left." |
| 18 | Proposing changes today (C1, C2, D5) | Clashes with "only the 5 blanks change today" and eats rehearsal time. | ○ | **Accept.** Route this note to Q&A, speaker notes, Day 2 and pilot design. |

## 3. Factual corrections

- **3.2% waste rate** is the average of experienced chiefs, not the single best chief (Exh. 5).
- **27% (39% of over-65s)** is about a separate surplus brand, not markdowns in the same store (Exh. 3).
- **48% deli margin** is indicative, before shrink, and doesn't reconcile to company totals (Exh. 7 note). Test cost from 48% to 60%.
- **25%** is shoppers who would shift some full-price buying to a cheaper surplus channel. It doesn't measure how much in-store markdowns cut full-price sales (Exh. 3).

## 4. Where we push back on the critics (after checking)

- **Cannibalisation of ≈¥320m:** it multiplies the ¥1,280m markdown by 25%, but as corrected above, 25% can't be used that way. The size of cannibalisation is **unmeasured**, not known to be large or small.
- **Kansai first right:** it is a 6-month first right to negotiate, not exclusivity (Exh. 9). The clash only covers the first 6 months.
- **"Misreading" the 50% limit:** the original point was that the deepest discount equals today's half-price sticker, not that every markdown is half price. Now replaced by the two-stage rule, so it no longer matters.

## 5. Revised rules (draft)

**Markdowns (pilot)**
- Stage 1: publish a time window (e.g. 18:30–19:00); 20–30% off only for items with a lot left.
- Stage 2: only in the last 60 minutes before closing, up to 50% off, only for the quantity forecast to be binned.
- One worker counts the top 10 items at 18:30; that count drives same-day decisions.
- Keep stickers, at most two rounds, with a suggested depth.
- No peak price rises (pending team decision).
- Compare sales at each stage with control stores to measure real price elasticity.

**Net value**
- Most of the value is cutting waste (as in the agreement's ¥2.7m).
- Add one sensitivity table: share that still sells at 30% off (50–100%) × cannibalisation rate (10–30%). Show where early-and-shallow pays, and make both values pilot KPIs.

## 6. Where to use this

| When | What |
|---|---|
| Today (deck unchanged) | Q&A answers: "Markdown times sit in a published window; depth follows what's left." "Digital labels: the issue isn't payback, it's pilot funding and pack price labels." "Why not ForecastLab: deli decision logs, data nobody else has." |
| Day 2 | Add the sensitivity table and the two-stage rule to the simulator |
| Pilot design | Top 10 items, 18:30 count, week-0 timing of staff work, pre-order target 1–2%, no price rises |
| Rework PR #2 | Change the problem analysis headline to "the main loss is waste"; fix the A8 amounts and how B3 is used |
