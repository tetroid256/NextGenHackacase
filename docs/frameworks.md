# Checking our plan with two thinking tools (12 Dec 2026)

This note uses the thinking tools from two decks to check our current plan (TEAM-AGREEMENT.md, `counter-review.md`). The Japanese version is `frameworks.ja.md`, with the same content.
Case numbers carry their Exhibit. Everything else is an **assumption**.

- **Deck 1:** Workshop 1 "How to Find a Problem" (NextGen Hackacase, English)
- **Deck 2:** lecture deck on internet marketing (Japanese)

The decks themselves are not in the repo. This note only summarises the ideas.

**Update (same day):** after two outside reviews (a PDF on our strategy and competitors, and a comment on how interesting the idea is), §8 positioning and §9 SWOT are revised and §10–§11 are new. Real companies are used as evidence that this approach works in practice, not as a replacement for the case's competitors (Exh. 10).

## 1. Key points of the two decks

**Deck 1: how to find a problem**
- Start from the problem, not the solution. 43% of closed startups say nobody wanted the product.
- Look for a **burning need** people must solve now, not a "nice to have".
- **5 questions** measure how strong a pain is: how often, how serious, what they do now, whether they pay money or time, how urgent. The most important: they already have their own **workaround**.
- **Look at actions, not words.** "Interesting idea!" is no proof of a real problem.
- Don't try to please everyone at first. Find a small place where it works very strongly.
- A problem statement has 6 parts: who, when, what the trouble is, what they do now, why it's not enough, what they lose.

**Deck 2: how to build a system that sells**
- Basic flow: strategic goal → environment analysis (SWOT) → STP (segmentation, targeting, positioning) → 4P/4C.
- **4P/4C:** pair the seller's 4P (product, price, place, promotion) with the buyer's 4C (customer value, customer cost, convenience, communication).
- **Pricing methods:** markup, going rate, market penetration, perceived value; online methods such as versioning (2–3 versions), bundling, time-based pricing (cut the price once it's past its best) and price customisation (a different price for each customer).

## 2. How the team's docs use them today

| Tool | Status |
|---|---|
| 6-part problem statement | **Used.** The problem table in `brainstorm.md` follows it (workaround: 50–70 minutes of stickers). |
| Blue/yellow sticky-note overlap | **Used.** Brainstorm photos (`docs/brainstorm/`). |
| 5 questions; actions over words | Not used. |
| 4P/4C, STP, SWOT, pricing methods | Not used. |

## 3. The 5 questions: whose pain is strongest?

| Person | How often | How serious | What they do now | What they pay | Urgency | Verdict |
|---|---|---|---|---|---|---|
| Evening deli worker (alone after 7 p.m.) | Daily | 50–70 minutes of work (Exh. 5) | Stickers by gut feel | Time | Every night | **Strong (user)** |
| Deli chief | Daily | Forecast error ±27%; waste 3.2% vs 6.3% (Exh. 5) | Spreadsheet from last year's sales and instinct | Time | Every evening | **Strong (user)** |
| Head office / CFO | Monthly | ¥5.9bn shrink, about 7× operating profit (Exh. 1) | Monthly department totals only | Profit (0.7%) | High (board approved a new approach) | **Strong (buyer)** |
| Shoppers | 49% buy markdowns weekly (Exh. 3) | Wanted items gone at night (assumption) | Come late and wait for half price | Time | Low | **Weak** |

**What this tells us**
- The users (worker, chief) and the buyer (head office, CFO) are different people. The product must answer both: less work than stickers for the users, net value after lost full-price sales for the CFO.
- Shoppers' pain is weak, so shopper features (pre-orders) shouldn't be the star. Treat pre-orders mainly as demand data (matches `counter-review.md` #8).

## 4. Actions over words: sorting the evidence

| Evidence | Kind | Strength |
|---|---|---|
| 50–70 minutes of stickers every night (Exh. 5) | Action | Strong |
| 38 kg at Toyonaka (p.2) | Action | Strong |
| 2023 device dropped by 9 of 12 stores (p.2, Exh. 5) | Action | Strong (proof of failure) |
| ¥640m online grocery loss (p.2) | Action | Strong (proof of failure) |
| 46% would reserve by app (Exh. 3) | Words | Weak |
| Minimum discount 20–40% (Exh. 3) | Words | Weak |
| 25% would shift from full price (Exh. 3) | Words | Weak |

**What this tells us**
- The ideas that fell in `counter-review.md` (5% pre-order target, flat 30% cap) both leaned on "words".
- The ideas that survived (cutting waste, cutting staff time) stand on "actions".
- In the pilot, set KPIs that replace words with actions: real sales at each markdown stage, actual pre-orders, full-price sales in control stores.

## 5. Start small

Deck 1's "a small place where it works very strongly" is the same idea as "limit to the top 10 items" in `counter-review.md`. Candidate targets:

- Items: the top 10 items by waste (karaage, sushi, etc.; assumption)
- Stores: high waste and few evening shoppers (paired with control stores)
- Time: 18:30 to closing

## 6. 4P/4C: checking two ways of selling

**A. Selling FreshFlow to Yamabuki (as a startup)**

| 4P (us) | Current plan | 4C (Yamabuki) | Check |
|---|---|---|---|
| Product | Production + markdown suggestions, batch labels, waste logging, simulator | Customer value | Less waste. Net value ¥2.7m (5 stores, 12 weeks); ≈¥200m a year at 85 stores (TEAM-AGREEMENT.md §4) |
| Price | ¥50k per store a month | Customer cost | **Staff time is a cost too, not just money.** Time the ≤30 minutes in week 0 (`counter-review.md` #7) |
| Place | Tablet, no app | Convenience | Setup effort (loading POS data and kitchen spreadsheets) isn't written down yet |
| Promotion | Next Table pilot | Communication | Weak path beyond Yamabuki: supplier introductions (Exh. 9) and regions outside Kansai |

**B. Yamabuki selling deli food to shoppers (the part our product supports)**

| 4P (store) | Current plan | 4C (shopper) | Check |
|---|---|---|---|
| Product | Same store, same brand | Customer value | 27% say a separate surplus brand makes the store seem less fresh (Exh. 3), so keep one brand |
| Price | Two-stage markdowns, no price rises (draft) | Customer cost | Shoppers also pay with waiting time |
| Place | Store shelf; pickup shelf for pre-orders | Convenience | No delivery in the pilot |
| Promotion | Published time window | Communication | Unannounced changes hurt trust (`counter-review.md` #5) |

## 7. Pricing methods: naming the markdown debate

| Method | Where it sits in our debate | Decision |
|---|---|---|
| Time-based pricing | Today's evening markdown itself | Change it so depth follows what's left, not the clock |
| Versioning (2–3 versions) | The two-stage markdown rule | Pilot draft (`counter-review.md` §5) |
| Perceived-value pricing | Peak price rises | Proposed to drop from the pilot (`counter-review.md` #9) |
| Price customisation | Members-only discounts | Trust issues, and app pushes are opened by only 6% (Exh. 5). Leave out |
| Bundling | Closing-time mixed bags | About a third are interested in mystery bags (Exh. 3). Consider in year 2 with MottaiNow |
| Markup | How deli list prices are set today (assumption) | Out of scope |

**FreshFlow's own price**

| Method | Where it sits |
|---|---|
| Going-rate pricing | ¥50k a month, benchmarked on ForecastLab's ¥60k (Exh. 10) and the ¥40–80k range (Exh. 8) |
| Perceived-value pricing | Outcome-linked pricing; dropped in `counter-review.md` #16 |
| Flat fee | The current plan; makes revenue easy to forecast |

## 8. STP: who we sell to and where we stand

**Segmentation**
- Shoppers: families, over-65s, young workers, students (Exh. 3)
- Customers: whether a supermarket cooks deli in store, inside or outside Kansai (Yamabuki's 6-month first right to negotiate, Exh. 9), number of stores

**Targeting (draft)**
- Year 1: Yamabuki (after the pilot, up to about 25 stores within the ¥15m cap)
- Year 2: regional chains outside Kansai that cook deli in store; demand forecasts for suppliers and producers (`counter-review.md` #12, team to confirm)

**Positioning**

The first version said "only FreshFlow is deli-specific and works on both how much to make and selling what's left". **That holds against the case's competitors (Exh. 10), but not in the real world.** Real players already run the same backbone:

- Valor × SoftBank: deli demand forecasting and markdown optimisation with weather and foot-traffic data and AI. Jan–Mar 2026, a 20-store A/B test: food waste down about 13%, staff time down about 37% ([SoftBank release](https://www.softbank.jp/business/news/2026/0819-01))
- Sinops (demand forecasting and auto-ordering, including deli) and AEON Retail's "AI Kakaku" (in-store markdowns): from the outside review PDF, not checked by us

So we change the axes from "what it helps with" to "**whose judgement it uses, and how**" (positions are assumptions).

| | AI decides or explains | Records and learns from staff judgement |
|---|---|---|
| **Large chains, heavy setup** | Big chains' in-house or SI systems; large overseas platforms | — |
| **Mid-size chains, light setup** | Forecasting and markdown cloud tools (ForecastLab in the case) | **FreshFlow** (≤30 minutes a day, no live stock) |

**FreshFlow's difference is not that the AI guesses right. It is that every time a chief changes a suggestion, one tap records why, and that record becomes the store's asset** (§10). This is also the answer to "Why not Valor or Sinops?".

## 9. SWOT (short)

| | Content |
|---|---|
| Strengths | **Records why chiefs change a suggestion** (collects expert chiefs' judgement and spreads it to other stores). One system for production and markdowns. Works without live stock. ≤30 minutes a day |
| Weaknesses | The backbone (AI forecasting + markdowns) is the standard answer, so there is little surprise. Less data than ForecastLab (400 stores). No intraday data. Small team |
| Opportunities | Government target: cut business food waste 60% from FY2000 by FY2030 (Exh. 2). Rising food prices squeeze margins. A real trial (Valor × SoftBank) shows the approach works |
| Threats | Real large players and vendors (SoftBank, Sinops, etc.) move into mid-size chains. In the case: ForecastLab enters deli, Hoshino starts selling externally. After the 2023 device, staff distrust new tools |

## 10. The most interesting part: why chiefs override

The outside comment, in short: "Strong as problem-solving, but the backbone is the standard answer and won't surprise anyone. There is one truly interesting seed, though." That seed is **one tap that records why a chief changed the AI's suggestion**.

- **Why it's interesting**
  - Retail AI often fails not because forecasts are inaccurate but because staff stop trusting and using it. The 2023 device was dropped by 9 of 12 stores within six weeks (p.2, Exh. 5).
  - Local facts such as a nearby sale, a school event or a cook calling in sick live only in a veteran's head. They never reach POS or weather data.
  - Collect the reason each time an expert chief overrides a suggestion, and the judgement behind a 3.2% waste rate can reach stores at 6.3% (Exh. 5).
- **How to say it**
  - "AI forecasting and markdown tool for mid-size supermarkets" sounds like a weaker copy of real competitors.
  - "**A system that collects expert chiefs' instinct with one tap, so every store can make the same calls**" combines real problem-solving with a startup-worthy idea.
- **Watch out**
  - Entering a reason every time is a burden (`counter-review.md` #7). Use 4–5 fixed choices (sale, local event, short of cooks, spare ingredients, other), tapped only when the chief changes the number.
  - "Nobody else records this" is true only as far as we have checked. The Valor × SoftBank trial also has the AI explain its suggestions. The difference: they **show the AI's reasons**; we **collect people's reasons**.
  - Don't change the backbone. Keep peripheral parts (QR pre-orders, the year-3 marketplace) short and spend the time on this one point.

## 11. Outside review (strategy and competitor PDF): what we checked

| Point | What we found | What to do |
|---|---|---|
| Pre-order target 5% → 2% | Correct. One store sells ≈¥522k of deli a day; 5% ≈ 65 bento. Net value doesn't depend on pre-orders | Team decision (open-issues #1) |
| Case PDF in a public repo | True. The repo is public and `docs/case/` holds the PDF | Safest to make the repo private until the organisers answer. Avoid deleting history (needs a force push) |
| Year-2 finances don't add up | **Worse than stated.** The deck's ¥75m year-2 cost is "≈¥55m fixed + ¥100k × 200 stores"; customer acquisition (¥200k × 175 stores = ¥35m) is missing | The deck needs fixing (team decision) |
| Old statements remain | README's "peak price rise" and TEAM-AGREEMENT's "2–3 fixed times" | README fixed in this PR. TEAM-AGREEMENT is the team's agreement, so the team should change it |
| Estimate what's left from "POS sales minus the cooking plan" | Rejected in `counter-review.md` #3 (pilot data is daily only, Exh. 9) | Don't use it. Count the top 10 items by hand at 18:30 |
| Benchmark chart of results | Puts loss amounts, waste weight, vendor figures and lab results on one axis | Keep it off the slides |
| Academic figures | Some papers couldn't be found by search; source 1 is "unknown_url" | Check each before using it in the pitch |

## 12. Using this today and on Day 2

| When | How |
|---|---|
| Pitch and Q&A | Besides "users and buyer are different" and "we stand on actions, not words", make "the one tap when a chief corrects the AI becomes an asset nobody can copy" the highlight. Answer "Why not Valor or Sinops?" with §8 and §10 |
| Day 2 | On the chief's cooking-plan screen, show the one-line reason for each suggestion and the "why I changed it" buttons working. In the simulator, show stated survey numbers being replaced by measured numbers |
| Pilot design | One KPI for each person with a strong pain in the 5 questions (worker, chief, CFO) |
