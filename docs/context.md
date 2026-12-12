# Team context: Case 02 (NextGen Hackacase 2026)

Full context for teammates and for any Claude chat that joins the project.
Last updated 12 Dec 2026, around 13:00 JST (Day 1).

## 1. Team rules

- **The case PDF is the official source.** Check every number against `docs/case/`, cite the exhibit, and label anything else as an assumption.
- **No personal names in team documents.** Write "the team", not who said what.
- **Readable by everyone.** Keep a Japanese and an English version, in plain words. Japanese version: `context.ja.md`.

## 2. Schedule, deliverables and judging

**Day 1 (Sat 12 Dec): startup ideathon**
- **Deliverable:** an investor-style pitch deck. It must cover the six areas on the last page of the case PDF and state our product.
  1. Problem and market
  2. Business model
  3. Product
  4. Commercial strategy, including the pilot and partners
  5. Financials (3 years, unit economics, break-even, funding)
  6. Implementation (roadmap, one commercial and one social KPI, risks, growth beyond Yamabuki)
- **Pitch:** 3 minutes.
- **Submission:** Google Form, 16:00–17:15 JST.
  - [Day 1 form](https://docs.google.com/forms/d/e/1FAIpQLSe_aSm2srjra8AA1xob8y-3wpJ5HY4dT0R-XaBYKt4LOTOGGw/viewform)
- **Judging:** Problem framing 30%, Solution fit and value 30%, Business feasibility 25%, Clarity and Day 2 readiness 15%.

**Day 2 (Sun 13 Dec): product hackathon**
- **Task:** a working prototype of the Day 1 product. Simulated data and mock integrations are fine; static mock-ups are not.
- **Submission:** 17:00–17:15 JST.
  - [Day 2 form](https://docs.google.com/forms/d/e/1FAIpQLSfme4oz2Py1X__9eRF5GT-HKG2eYA-OxMqXoLRT6dObKRolqw/viewform)
- **Judging:** Case adherence 25, Innovation 20, Technical 20, UX 15, Presentation 15, Personal preference 5.

**API credits (ai&):** OpenAI-compatible at https://api.aiand.com/v1. Open models only, not Claude.

## 3. Case 02 facts (all checked against Case2.pdf)

Fictional company and data.

- **Company:** Yamabuki Retail Holdings, 85 supermarkets in Osaka, Hyogo, Kyoto and Nara.
  - FY2025 sales ¥124.6bn; operating profit ¥870m (0.7%, down from 1.9% in FY2023).
- **Waste:** FY2025 markdowns ¥3,763m + disposal ¥2,164m = ¥5.93bn, about 7× operating profit (Exh. 1).
  - Deli is the biggest: ¥2,025m (markdown ¥1,280m + disposal ¥745m) on ¥16,198m deli sales = 12.5%.
- **Story:** in October 2026, in the Toyonaka store, staff put "50% off" stickers on karaage and sushi, and 38 kg of food was binned by closing.
- **Operations (Exh. 5):**
  - deli forecast error ±27% per item per day
  - deli markdown rate 3.1% at the best store vs 13.4% at the worst
  - disposal 3.2% (experienced chiefs) vs 6.3% (others)
  - evening markdowns 50–70 min per store per day
  - batch barcodes on only 9% of deli items
  - app push notifications opened 6%
  - deli production planned the evening before
  - stock counted by hand once a day
  - 119 kg of food waste per store per day; 2,876 t a year incinerated
- **Past failures:**
  - online grocery lost ¥640m on delivery costs
  - 2023 markdown device: 9 of 12 stores stopped using it within 6 weeks because it ignored weather and events
  - food-bank pilot moves only 14 t a year
- **People:**
  - CFO: a ¥398 bento sold for ¥200 = ¥198 lost
  - Head of Store Ops: one person on deli after 7 p.m.
  - part-timers' average age is 56
- **Survey, consumers (Exh. 3, n=500, quota sample):**

  | Group | Minimum discount | Safety worry | Would reserve by app | Would shift from full price |
  |---|---|---|---|---|
  | Families | 30% | 22% | 49% | 29% |
  | Over-65s | 20% | 38% | 18% | 15% |
  | Young workers | 30% | 19% | 58% | 27% |
  | Students | 40% | 15% | 66% | 31% |
  | All | — | 24% | — | 25% |

  27% (39% of over-65s) say a separate surplus brand makes the store seem less fresh.
  Quote: "I come at 8 for half-price sushi. If I could reserve it at 6, I'd come every day."
- **Survey, business buyers (Exh. 4, n=180):**

  | Group | Interested | Main condition |
  |---|---|---|
  | Restaurants | 63% | Notice by 2 p.m. |
  | Small retail | 44% | Liability clarity |
  | Processors | 77% | Volume and traceability |
  | Non-profits | 95% | Chilled transport |

- **Market:** ~2,900 supermarkets in Kansai and ~22,000 in Japan; ~95,000 restaurants in Kansai. Government target: business food waste −60% vs FY2000 by FY2030.
- **Competitors:**
  - Hoshino: in-house AI markdowns in 60 stores, not for sale
  - MottaiNow: surplus bags, 35% commission, ~900,000 users
  - ForecastLab: ¥60k per store per month, weak on deli
  - Sairai Foods: upcycling
  - food banks and recyclers
- **Benchmarks (Exh. 8):**
  - forecasting software ¥40–80k per store per month
  - electronic shelf labels ¥6–10m per store
  - B2B client acquisition ¥60–200k
  - engineer ¥7–10m a year
  - incineration ~¥95/kg
- **Next Table:**
  - up to 5 pilot stores for 12 weeks; unpaid; staff tasks ≤30 min per store per day
  - 12 months of anonymised daily item-level sales and markdowns; no live stock
  - no sales after use-by or best-before; HACCP applies
  - our IP stays ours; Yamabuki wants 6 months' first right in Kansai
  - meeting KPIs makes us eligible for a year-one contract of up to ¥15m (not guaranteed)
- **Case requirement:** a pilot with KPIs against the Exh. 5–7 baselines, net value **after lost full-price sales**, and customers beyond Yamabuki.

## 4. Where the team is now

**Merged plan:** every team idea has a place, phased.
- **Pilot, 12 weeks, 5 Yamabuki stores:**
  - floating prices on a tablet (freshness, sell-through, weather, events; never below 50% off)
  - batch labels at production
  - QR pre-orders (no app) with a pickup shelf
  - pre-orders set cooking amounts
  - simulator and HQ dashboard
  - control stores to measure lost full-price sales
- **Year 2:** other regional chains, a demand feed to suppliers, surplus on return trucks, restaurant alerts by 2 p.m.
- **Year 3:** FreshFlow marketplace across chains and convenience stores, delivery through partners, electronic shelf labels, take rate on app orders.
- **Dropped:** own delivery fleet (the ¥640m lesson), live stock as a price input (not in pilot data), launching near offices first (the case requires a Yamabuki pilot).

**Pitch line:** "Pre-orders tell the store what to cook; floating prices clear what's left."

**Deck** (https://claude.ai/artifact/4GAUgAWvWLCnLfjYuwqUnQ, 9 slides, about 3 minutes) already follows the merged plan:
1. Cover
2. Problem
3. Loop and market
4. Business model (¥50k per store per month, about 5× payback; take rate from year 3)
5. Product (pre-order → cook → price → pickup)
6. Strategy
7. Pilot: KPIs, net value ¥3.1m over 12 weeks and ≈¥228m a year across 85 stores, after 25% lost full-price sales
8. Financials: break-even about 110 stores; ¥40m seed
9. Roadmap

**FreshFlow v2** (`docs/proposal/freshflow_deck_v2.html`) is a teammate's richer proposal.
- It adds 5 guardrails, an 18:30 shelf photo to log surplus, and a net-value simulator.
- Its numbers differ from the deck: 20–30% shrink cut vs 15%; a 20% fee from year 1 even though pilots are unpaid; ≤15 vs ≤30 min; ¥30m vs ¥40m seed; 4 screens on Day 2.
- **Suggestion:** use v2's product and guardrails, the deck's cautious numbers, and 2–3 screens on Day 2.

**Live team doc** (https://claude.ai/artifact/WEfNto4W84hmb4DDVaqpHa, English + 日本語 tabs) has all of this, with diagrams and the open decisions.

## 5. Open decisions

- Product name: FreshFlow or Yūgata; team name for the cover.
- One set of numbers (deck vs FreshFlow v2); take rate %; pre-order target %.
- Decided: a floating price may go above the normal price at peak demand. The AI tunes the rise within a cap ([+__%], still to set) so price-sensitive shoppers don't leave: cheap basics stay fixed, pre-orders lock the normal price, and the AI lowers the price if units sold or returning loyalty members drop.
- **Conflicts with `docs/alternatives.md`:**
  - It recommends dropping above-normal prices; the team decision above allows them.
  - It recommends making production planning the core product.
  - It notes that cutting markdowns adds little profit at a 48% deli gross margin (Exh. 7), so most of the value comes from cutting disposal.
  - Pick one answer for each before the pitch.
- **Proposal in `docs/problem-analysis.md` (problems and their root causes):**
  - Most of the loss comes from poor markdowns rather than from binning, but that is a symptom. The root causes: nobody can see stock or sell-through, the real cost of a markdown (lost full-price sales) is invisible, and stickers plus one worker can't act on a better price.
  - Only two parts of the ¥1,280m markdown are a real loss: lost full-price sales and discounts deeper than needed.
  - Treat production and markdowns as one problem: "how much to make and how much to mark down are decided by gut feel, without seeing the real costs."
- Day 2 scope: suggested QR pre-order page + pricing simulator, plus the store tablet if time allows.

## 6. Folder map

See `README.md` for the repo layout.
