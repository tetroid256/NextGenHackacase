# 🍱 FreshFlow: everything in one file

**日本語版: [SIMPLE.md](SIMPLE.md)** (same content)

One file so everyone on the team knows what we're doing, what we're proposing, where every number comes from, and what's left. Up to date as of 12 Dec, 16:30. You've got this! 💪

**How to read it:** short on time? Read **Chapter 1 (1 minute)** only. Before the pitch, read **Chapter 11 (slide by slide)** and **Chapter 13 (Q&A)**. For what to do next, see **Chapters 14 and 15**.

---

## Contents
1. [FreshFlow in 1 minute](#1-freshflow-in-1-minute)
2. [What are we doing right now?](#2-what-are-we-doing-right-now)
3. [The problem](#3-the-problem)
4. [The solution: FreshFlow](#4-the-solution-freshflow)
5. [The pilot (first test)](#5-the-pilot-first-test)
6. [Business model (who pays, how much)](#6-business-model-who-pays-how-much)
7. [Competitors and strategy](#7-competitors-and-strategy)
8. [Finance (3 years of money)](#8-finance-3-years-of-money)
9. [Implementation plan and risks](#9-implementation-plan-and-risks)
10. [Every number and where it comes from](#10-every-number-and-where-it-comes-from)
11. [Slide by slide: what each one says](#11-slide-by-slide-what-each-one-says)
12. [How we score on the judging card](#12-how-we-score-on-the-judging-card)
13. [Q&A: likely questions and answers](#13-qa-likely-questions-and-answers)
14. [Problems left, and how to solve them](#14-problems-left-and-how-to-solve-them)
15. [To-do list for today and tomorrow](#15-to-do-list-for-today-and-tomorrow)
16. [Glossary](#16-glossary)
17. [File map](#17-file-map)

---

## 1. FreshFlow in 1 minute

| | |
|---|---|
| 😱 **Problem** | Yamabuki's supermarket delis **guess how much to cook, so they cook too much**. At night, leftovers get "50% off" stickers, and what still doesn't sell is **thrown away**. Discounts + waste cost **¥2bn a year**, more than twice the company's profit (¥870m). |
| 💡 **Answer** | **FreshFlow is software that tells the deli how much to cook tomorrow** (on a tablet in the store). It suggests discounts for leftovers. **It never charges more than the normal price.** |
| ✅ **Why it works** | **Food that isn't cooked can't be thrown away.** |
| 🧪 **First step** | A test (the pilot) in **5 Yamabuki stores for 12 weeks**, with **30 minutes of work a day** or less. |
| 💰 **Money** | Each store pays **¥50,000 a month** and saves about **¥2.6m a year** (about 4×). |

**In one sentence: "We help the deli cook the right amount, so less food gets thrown away."**

**Remember just 3 numbers:**
1. **¥2bn**: what deli discounts plus waste cost every year
2. **3.2% vs 6.3%**: experienced chiefs throw away half as much as others. We spread their know-how to every store
3. **¥50,000 a month**: what a store pays. It saves about 4× that

---

## 2. What are we doing right now?

- **The event:** NextGen Hackacase 2026 (12–13 Dec). We chose **Case 02 "Beyond the Shelf"** (food waste at Yamabuki Retail Holdings, a fictional supermarket chain).
- **Our role:** the founding team of a **new startup** applying to Yamabuki's "Next Table" program.
- **Case rules:** the pilot can use **up to 5 stores, 12 weeks and 30 staff minutes per store per day**. KPIs must use the case's numbers (Exh. 5–7) as baselines. We must also show customers and revenue beyond Yamabuki.
- **Day 1 (today):** submit the slides as a PDF on a **Google Form by 17:15**. A **3-minute pitch** + Q&A. Scored on 6 criteria × 5 points = 30 (Chapter 12).
- **Day 2 (tomorrow):** build and show a prototype. Submit by 17:00.

**Where we are now:** the solution is decided, and the slides are finished and checked (9 pages). What's left is **rehearsing, submitting and preparing for tomorrow** (Chapter 14).

---

## 3. The problem

### 3.1 What happens (from the case)
- The deli chief decides **the evening before** how much to cook tomorrow, in a **spreadsheet**, using last year's sales, the weather forecast and gut feel. Forecasts are off by **±27%** (Exh. 5).
- After 7 p.m., **one worker** puts "50% off" stickers on by instinct, **50–70 minutes every night** (Exh. 5), (a 2023 markdown device was dropped because its suggestions ignored the weather and local events, p.2)
- Food is still thrown away: **38 kg** at the Toyonaka store on one October night (p.2). On average **119 kg** of food waste per store per day (Exh. 5).
- Head office sees waste only **monthly, by department**. At 6 p.m. nobody knows which store has too much of what (p.5).

### 3.2 Root cause: a loop (slide 3)
1. **Cook too much** (forecasts off by ±27%)
2. **Leftovers at night** (bento must sell the same day)
3. **Stickers and the bin** (50–70 minutes, 119 kg per store per day)
4. **Selling out at half price looks like demand** → cook too much again ↺

> 🍱 Bento are **cooked and sold on the same day**. Only the plan (how many to cook) is made the evening before. That's why **getting the plan right before cooking** works best.

### 3.3 Problem statement (Workshop 1's 6 parts)
> **A Yamabuki deli chief**, planning tomorrow's cooking **the evening before**, **cooks too much**. Today they use **last year's sales, the weather and gut feel in a spreadsheet**, but it isn't enough because **at 6 p.m. nobody knows which store has too much of what**. As a result, Yamabuki loses **¥2bn a year to markdowns and waste**, and less experienced chiefs throw away **about twice as much (6.3% vs 3.2%)**.

### 3.4 Proof the problem is real
- Workshop 1: "**People already coping in their own way** is the proof of a real problem." Yamabuki already copes with spreadsheets and hand-applied stickers.
- Evidence from **actions**, not words: 50–70 minutes of stickers every night, 38 kg binned, 9 of 12 stores dropped the 2023 device, ¥640m lost on online grocery (p.2, Exh. 5).

### 3.5 Who has the problem (users and payer are different people)
| Person | Pain | Role |
|---|---|---|
| Evening deli worker | 50–70 minutes of stickers every night | **User** |
| Deli chief | Plans by gut feel and spreadsheet; forecasts miss | **User** |
| Head office / CFO | ¥2bn loss; waste visible only monthly | **Payer** |
| Shoppers | Wait until night for half price | Weak pain (so pre-orders aren't the star) |

---

## 4. The solution: FreshFlow

### 4.1 What it is
**Software for supermarket delis.** It runs on a tablet in the store kitchen. Shoppers need no app (a QR code opens a web page).

| Who | Uses | What they can do |
|---|---|---|
| Deli chief | Tablet | **Main part:** a suggestion for how much to cook tomorrow; one tap records why if they change it |
| Evening worker | Same tablet | Discount suggestions for leftovers; prints stickers |
| Shoppers | QR code → web page | Reserve tomorrow's bento at the normal price |
| Store manager / head office | Dashboard | See waste and savings, compared with control stores |

### 4.2 Four steps (slide 4)
1. **Evening · plan:** suggests tomorrow's number per item. The chief decides; one tap records why if they change it.
2. **By 2 p.m. · pre-order:** shoppers reserve tomorrow's bento by QR at the normal price. It goes into tonight's plan.
3. **6–9 p.m. · price what's left:** suggests discounts from what's left, sales pace and today's weather. Never above the normal price or below 50% off; no discount when little is left.
4. **Close · learn:** one tap records what was thrown away. Tomorrow's plan improves.

### 4.3 One real day at the Toyonaka store (numbers are examples)
- **The evening before, 5:00 p.m. (about 10 min):** the tablet says "Karaage tomorrow: **40 packs** (usually 55). Why: rain forecast · last rainy day 12 packs were left · 6 pre-ordered." The chief knows a nearby school has a sports day, changes it to **45** and taps "event". The AI remembers that reason. **The chief always makes the final call.**
- **The day itself, by 2:00 p.m.:** shoppers scan a QR code on receipts or shelves and reserve tomorrow's bento **at the normal price**.
- **6:30 p.m. (about 5 min):** a worker types in what's left of the top 10 items.
- **7:00–9:00 p.m. (about 10 min):** "Karaage, 8 left → **20% off** (rain since late afternoon, so a bit earlier)"; "Sushi, 3 left → **no discount** (selling out anyway)". One button prints the stickers.
- **Closing (about 5 min):** one tap records what was thrown away.
- **Next morning:** the dashboard shows "Yesterday: −2.1 kg waste, −¥4,800 in discounts", compared with **control stores** that don't use FreshFlow.
- About **30 minutes** in total, as the pilot promises.

### 4.4 How the AI decides how much to cook
1. **Base: the average of the last 4 same weekdays.** A Saturday looks like other Saturdays. Using "the day before" would let a quiet Friday make us cook too little on a busy Saturday.
2. **Adjust:** ☔ weather (rain → less) · 🎉 events (the chief adds them) · 📈 recent trend · 📅 last year, same date (Obon, New Year) · 📱 pre-orders (added for sure)
3. **The key trick: half-price sales don't count as demand.** If 15 sold but 10 were half price at night, the store really needed only about 5–10 at full price. Food that only sold because it was discounted is **a sign of overcooking**.

> **Tomorrow = (average of the last 4 same weekdays, counting full-price sales more) × weather × event + pre-orders → the chief adjusts**
> Example: 50 karaage on recent Saturdays, rain (× 0.85) → about 42, plus 3 pre-orders → **45**.

Data: the pilot gives **12 months** of daily item-level sales and markdowns (Exh. 9). The only thing missing is live stock during the day, so leftovers are counted by hand at 6:30 p.m.

### 4.5 How the discount is chosen (team proposal)
- For each option, **0 / 20 / 30 / 50%**, compute how much money comes in by closing, and pick the largest.
- If less is left than we expect to sell, the math automatically says **no discount**.
- 50% off **only in the last 60 minutes**. At most 2 rounds, and the second is never smaller than the first.
- Full formula and examples: `docs/ideas/markdown-logic.md`

☔ **Weather is used twice:** the forecast sets how much to cook the evening before, and the real weather adjusts prices that evening. If the forecast was wrong, evening pricing catches it.

### 4.6 Item master (the "original price" database)
The AI always starts from the normal price. Yamabuki's tills already know every item's normal price. Cost is about 52%, from the 48% deli margin (Exh. 7).

| Item (example) | Normal price | Cost | Sells until |
|---|---|---|---|
| Karaage bento | ¥398 | ¥207 | Same day |
| Sushi pack | ¥598 | ¥311 | Same day |

### 4.7 Pre-order pickup (no searching, even with 100)
Pre-ordered packs are made in the morning, labelled with **a number and a pickup time**, and placed on a **pickup shelf in number order**. Shoppers check the number on their phone, take their pack, and scan the QR at the till. At our 2% target it's about **26 per store per day**, spread over pickup times.

### 4.8 ⭐ Our highlight: collecting why chiefs change the plan
Big players already do AI forecasting and discounts (e.g. Valor × SoftBank). Our difference: **every time a chief changes the AI's suggestion, one tap records why** (choices: a nearby sale, a local event, a cook off sick, spare ingredients, other).
That spreads experienced chiefs' judgement (3.2%) to other stores (6.3%). **Others show the AI's reasons; we collect people's reasons.** That's the asset that's hard to copy. More: `docs/frameworks.md` §10

### 4.9 Before and after
| | 😩 Today | 😊 With FreshFlow |
|---|---|---|
| 📋 How much to cook | Gut feel + spreadsheet | AI suggests → the chief decides |
| 🏷️ Evening discounts | One worker, "50% off" by instinct | Per-item suggestion, one button |
| ⏱️ Staff time | 50–70 min on discounts alone | 30 min or less for everything |
| 🗑️ Waste | Known only monthly, by department | Known daily, item by item |
| 🛒 Shoppers | Wait until 8 p.m. for half price | Pre-order at 6 p.m. at the normal price |
| 💴 Money | ¥2bn lost a year | About ¥2.6m saved per store a year |
| 🌍 Planet | Edible food burned | Less overcooking and waste |

### 4.10 What we don't do (decided)
- **Never above the normal price** (price-rise cap 0%). Why: food prices rose 6.8% in 2025 and customer numbers are falling (p.2, Exh. 6).
- **No digital shelf labels, delivery or marketplace in the pilot** (years 2–3).
- Ingredient orders (chicken, rice…) can follow the plan too, but the case has no numbers for it, so it's **not counted in the money** (a bonus).

---

## 5. The pilot (first test)

- **Scope:** **5 Yamabuki stores, 12 weeks, 30 minutes a day or less**. Start with the top 10 items. Compare with control stores.
- **Before starting (week 0):** time the work in 2 stores and confirm it's 30 minutes or less.

### KPIs (how we measure success)
| KPI | Today | Target |
|---|---|---|
| Deli waste rate | 3.2–6.3% | −20% (toward 3.2%) |
| Deli markdowns (% of sales) | 7.9% | −15% |
| Staff minutes on planning and pricing | 50–70 (markdowns alone) | 30 or less |
| Full-price sales and 6 p.m. sell-outs | Control stores | No worse |
| Stores still using it each week | 3 of 12 (2023 device) | 5 of 5 |
| Deli sales from pre-orders | 0% | 2% |

### Pilot value (slide 5)
1. In 5 stores over 12 weeks: about ¥10.1m of deli food binned (at cost), about ¥17.4m of markdowns
2. Bin 20% less: about ¥2.0m, plus about ¥0.3m in disposal fees
3. Markdowns −15%, counted at half: about ¥1.3m
4. Minus 25% lost full-price sales: **about ¥2.7m**
5. All 85 stores for a year: **about ¥200m** (about 23% of operating profit)

### Go/no-go rule
Grow to 25 stores **only if waste falls 15% or more and all 5 stores still use it**. Measured with closing weigh-ins vs control stores.

---

## 6. Business model (who pays, how much)

- **Payer:** Yamabuki head office (users: the chief and workers).
- **Price:** **¥50,000 per store a month** (¥600k a year). Market range ¥40–80k (Exh. 8); ForecastLab charges ¥60k (Exh. 10).
- **Year 1:** the Next Table contract (up to ¥15m = 25 stores × ¥600k).
- **From year 3:** a **15% take rate** on marketplace orders (MottaiNow takes 35%).
- **Willingness to pay:** stores already pay ¥40–80k a month for forecasting software, and FreshFlow returns about 4×.
- **Price test:** after the pilot, offer the first outside chains **¥40k or ¥60k**, and keep the price where value stays at least 3×.
- **3 growth paths:** more stores → more categories (in-store bakery: ¥553m of markdowns + waste, Exh. 7) → more revenue streams (year 2: demand forecasts for suppliers; year 3: marketplace).
- **Workshop 2's 17 types:** **Replace (gut → AI) × Subscription (B-1)**. Stores use Dynamic pricing (B-9). Selling your capability (A-5) in year 2; Two-sided platform (A-2) in year 3. Comparison: `docs/ideas/business-model-types.md`

### How we get ≈ ¥2.6m per store a year (slide 6)
1. Food binned, at cost: ¥745m ÷ 85 stores ≈ ¥8.8m → **−20% ≈ ¥1.75m**
2. Markdowns: ¥1,280m ÷ 85 ≈ ¥15.1m → −15% ≈ ¥2.26m → **counted at half ≈ ¥1.13m**
3. Lower disposal fees: **≈ ¥0.28m**
4. Subtotal ≈ ¥3.16m → **minus 25% cannibalisation ≈ ¥2.4m**
5. Staff time: 30 min × 365 days × ¥1,400 an hour ≈ **¥0.26m**
6. **Total ≈ ¥2.6m.** The fee is ¥600k a year, so **about 4×**

---

## 7. Competitors and strategy

| Alternative | What it does | Gap we fill |
|---|---|---|
| Hand stickers (today) | 50–70 minutes a night, by gut | Data-led, 30 minutes or less |
| Hoshino in-house AI | 60 stores; not sold to rivals | Sold to every regional chain |
| ForecastLab (¥60k/month) | Strong on packaged goods; long setup | Deli and fresh; pre-orders show real demand |
| MottaiNow (35% commission) | Sells leftovers after the fact, under a separate brand | Acts before cooking; stays in the store's brand |

- **Go to market:** Next Table pilot → Yamabuki contract → other regional chains (year 2) → marketplace with convenience stores, delivery by partners (year 3). Partners: label-printer and POS vendors, suppliers such as Naniwa Shokuhin.
- **Flywheel (power source: data):** more stores → more cooking and waste data → better plans → bigger savings → more stores (and a lower CAC).
- **First push:** we onboard the 5 pilot stores by hand. The tablet helps one store from day one.
- **Market size:** ~2,900 supermarkets in Kansai, ~22,000 in Japan (Exh. 2). 22,000 × ¥50k × 12 months ≈ **¥13bn a year** (our calculation).
- **Note:** Yamabuki asks for a 6-month first right to negotiate in Kansai, so early outside customers may come from outside Kansai (Exh. 9).

---

## 8. Finance (3 years of money)

| | FY2027 | FY2028 | FY2029 |
|---|---|---|---|
| Paying stores (average) | 25 | 200 | 400 |
| Revenue | ¥15m | ¥120m | ¥240m |
| Costs | ¥40m | ¥75m | ¥115m |
| Operating result | −¥25m | **+¥45m** | **+¥125m** |

- **Sales formula:** stores × ¥50k × 12 months. Example: 200 × ¥50k × 12 = ¥120m. From year 3, plus marketplace orders × average order × 15% (not in the table).
- **How store counts were set:** 25 = ¥15m ÷ ¥600k. 200 = Yamabuki's 85 + 115 at other chains. 400 = double.
- **Costs:** 4 → 7 → 10 staff, cloud, sales and onboarding, plus ¥100k a year to serve each store.
- **Break-even:** fixed costs ¥55m ÷ (¥600k − ¥100k) = **110 stores**.
- **LTV ÷ CAC:** LTV = ¥500k a year × 3 years = ¥1.5m. CAC up to ¥200k. **7.5×** (the rule is at least 3×). Paid back in about 5 months.
- **Half the stores?** 100 stores in year 2 → −¥5m, profit in year 3. The seed money covers it.
- **Full CAC added?** 175 new stores × ¥200k = ¥35m, and year 2 still makes **+¥10m**.
- **Funding:** a **¥40m seed** (product and data 55% · pilot and onboarding 15% · sales 20% · buffer 10%).

---

## 9. Implementation plan and risks

| When | What |
|---|---|
| Mar 2027 | Apply to Next Table |
| Apr–Jun 2027 | 12-week pilot in 5 stores |
| FY2027 H2 | Up to 25 Yamabuki stores (¥15m contract); all 85 in year 2 |
| Year 2 | Other regional chains; demand data for suppliers; surplus on return trucks |
| Year 3 | Marketplace with convenience stores; delivery by partners |

**KPIs:** commercial = deli waste −20%. Environmental = tonnes of edible food kept out of the incinerator (Yamabuki burns 2,876 t a year).

| Risk | Answer |
|---|---|
| Cannibalisation (full-price buyers wait for discounts) | Floor at 50% off; measured with control stores |
| Price trust (food +6.8%) | Never above the normal price; pre-orders lock the price |
| Staff don't use it (2023: 3 of 12 kept it) | The chief plans in the evening and decides; 30 min or less; weekly use is a KPI |
| Delivery losses (¥640m before) | No own fleet; partners from year 3 |
| Food safety | Nothing is priced past its use-by date |

---

## 10. Every number and where it comes from

Only 3 kinds: **📄 case PDF (official)** · **🎓 workshops** · **🧮 our assumptions (set cautiously)**.

### 📄 Case PDF
| Number | Meaning | Source |
|---|---|---|
| 85 stores | Yamabuki's store count | p.1 |
| ¥16,198m | Deli sales a year (≈ ¥522k per store per day) | Exh. 7 |
| 48% | Deli gross margin (cost ≈ 52%) | Exh. 7 |
| ¥1,280m | Deli markdowns | Exh. 7 |
| ¥745m | Deli food binned (at cost) | Exh. 7 |
| **≈ ¥2bn** | ¥1,280m + ¥745m | Calculated from Exh. 7 |
| ¥870m | Operating profit (the loss is ≈ 2.3×) | Exh. 6 |
| ¥350m | Waste disposal fees (whole company) | Exh. 6 |
| **3.2% vs 6.3%** | Waste rate, experienced chiefs vs others | Exh. 5 |
| ±27% | Forecast error | Exh. 5 |
| 50–70 min | Evening markdown work | Exh. 5 |
| 3 of 12 stores | Kept the 2023 device | Exh. 5 |
| 119 kg / 38 kg | Waste per store per day / Toyonaka one night | Exh. 5 / p.2 |
| 2,876 t | Incinerated a year | Exh. 5 |
| ~2,900 / ~22,000 | Supermarkets in Kansai / Japan | Exh. 2 |
| ¥40–80k a month | Forecasting software range | Exh. 8 |
| ¥60–200k | Cost to win one business client | Exh. 8 |
| ¥1,200–1,600 an hour | Part-time wage | Exh. 8 |
| 3.2–3.6% | Payment fees | Exh. 8 |
| Up to ¥15m | Next Table year-one contract | Exh. 8 |
| 5 stores, 12 weeks, 30 min | Pilot limits | p.8 |
| 12 months | Daily item-level sales data | Exh. 9 |
| ¥60k / 35% / 60 stores | ForecastLab / MottaiNow / Hoshino | Exh. 10 |
| ¥553m | In-store bakery markdowns + waste | Exh. 7 |
| ¥640m | Online grocery loss | p.2 |
| +6.8% | Food prices in 2025 | p.2 |

### 🎓 Workshops
| Rule | Our answer | Source |
|---|---|---|
| Sales = customers × price × frequency | stores × ¥50k × 12 months | WS2 |
| LTV ≥ CAC × 3 | 7.5× | WS2 |
| Break-even = fixed costs ÷ (price − variable cost) | 110 stores | WS2 |
| Still works with half the customers? | −¥5m in year 2, profit in year 3 | WS2 |
| 17 types, flywheel | Replace × Subscription; power source: data | WS2 |
| 6-part problem statement; a workaround proves the problem | Spreadsheets and hand stickers | WS1 |

### 🧮 Our assumptions, and how we chose them
| Assumption | How we chose it |
|---|---|
| ¥50k a month | Inside the ¥40–80k range; cheaper than ForecastLab |
| Waste −20% | Experienced chiefs already waste half. This doesn't close even half the gap: cautious |
| Markdowns −15%, counted at half | Some food may still go unsold, so only half counts |
| 25% cannibalisation | Some full-price buyers switch to discounted food. Control stores measure it |
| ¥1,400 an hour | Middle of the case's ¥1,200–1,600 |
| Pre-orders 2% | About 26 per store per day |
| 15% take rate | Far below MottaiNow's 35% |
| ¥100k a year to serve a store; 3-year lifetime | Cloud + support estimate; a cautious lifetime |
| Stores 25 → 200 → 400 | See Chapter 8 |
| ¥40m seed | Year-one loss of ¥25m plus a buffer |
| Rain × 0.85 | An example; the real system learns it from data |

---

## 11. Slide by slide: what each one says

**Full script (serifu):** `docs/pitch-script.md`

The slides are detailed because judges read the PDF afterwards. **You only need to say the one line.** Total time is about 2:55 (full script: `docs/pitch-script.md`).

**The story:** Yamabuki offers up to 5 pilot stores → what those stores lose today (2) → why (3) → our solution (4) → proof and numbers in the 5 stores (5) → how it becomes a business (6–8) → the plan (9).

| Page | Title | One line (what to say) | Sec |
|---|---|---|---|
| 1 | FreshFlow | "We're Team FreshFlow, a startup. Through Next Table, Yamabuki offers up to 5 pilot stores. We make them more profitable." | 10 |
| 2 | Problem | "Delis cook by guesswork and discount by gut feel. That costs ¥2bn a year, about ¥24m per store. Experienced chiefs waste half as much." | 20 |
| 3 | Root cause & market | "The cause is a loop: cook too much → leftovers → bin → half-price sell-outs look like demand → cook too much again. 22,000 supermarkets in Japan have the same problem." | 15 |
| 4 | Product (solution) | "Here's our fix for those stores. The tablet suggests tomorrow's numbers and the chief decides. One tap records why they changed it. Leftovers get a suggested discount." | 25 |
| 5 | Proof in the 5 stores | "In 5 stores over 12 weeks: about ¥2.7m more profit vs control stores, about ¥200m a year at 85 stores. KPIs are measured against today's numbers." | 25 |
| 6 | Business model | "That value is why stores pay us ¥50k a month. They save about ¥2.6m a year, about 4×." | 25 |
| 7 | Strategy | "Others sell leftovers after the fact. We act before cooking. After Yamabuki, other supermarkets." | 20 |
| 8 | Finance | "Profitable in year 2 at about 110 stores. Still works with half the stores." | 20 |
| 9 | Implementation | "Test → all Yamabuki stores → other supermarkets. Tomorrow we build the chief's screen and a simulator." | 15 |

---

## 12. How we score on the judging card

| Criterion | 5 points means (short) | Our answer |
|---|---|---|
| 01 Problem & market | Market size from case evidence; why this segment is underserved | ¥2bn, 3.2% vs 6.3%, ~2,900 stores ≈ ¥13bn, big-chain tools don't fit regional chains (pages 2–3) |
| 02 Product & user value | Functions work together; value for both user and payer | Plan → pre-order → price → learn. ≤30 min for the chief, ¥2.6m per store for the company (page 4) |
| 03 Business model & pricing | Evidence of willingness to pay; tests a pricing assumption | ¥50k, market ¥40–80k, ≈4×. Test ¥40k vs ¥60k (page 6) |
| 04 Commercial strategy | Acquisition, delivery, expansion from case evidence, incl. partners | Next Table → 85 Yamabuki stores → other chains; delivery by partners (page 7) |
| 05 Financial viability | Numbers reconcile; how a key assumption affects viability | Break-even 110 stores, 7.5×, OK with half the stores or full CAC (page 8) |
| 06 Implementation & impact | Milestones, risk fixes, KPIs that guide decisions | How we measure + go/no-go rule (page 9) |

---

## 13. Q&A: likely questions and answers

**If stuck, say: "Good question. Our pilot measures exactly that, using control stores."** Measuring what we don't know yet is the whole point of the pilot, so it's the right answer, not a weak one. Passing to a teammate is fine too.

| Question | Answer |
|---|---|
| ⭐ (asked by judges on Day 1) Why not let head office do the forecasting? What's different? | ① Waste is decided in each store, per item, every evening, by the chief and one worker at night (p.7). We put the forecast in their hands (the kitchen tablet), not on an office screen. ② Head office can't see a nearby sports day; the chief's one tap collects local knowledge and we learn from it. ③ Yamabuki already tried: the 2023 device was dropped by 9 of 12 stores because it ignored weather and events (p.2, Exh. 5). Planning is still spreadsheets and stock is counted by hand once a day (Exh. 5). ④ A forecast from sales data alone counts half-price sell-outs as demand; we separate them. ⑤ Building in-house needs engineers (¥7–10m a year each, Exh. 8) and time; we learn from many chains. |
| How does the AI decide how much to cook? | The average of the last 4 same weekdays, adjusted for weather, events and pre-orders. Half-price sales don't count as demand. The chief makes the final call. |
| How is the discount chosen? | Of 0 / 20 / 30 / 50%, the one that brings in the most money by closing. No discount when little is left. |
| How are you different from big players (Valor, SoftBank…)? | They show the AI's reasons. We collect the chief's reasons with one tap and spread them to other stores. |
| How are you different from others? | Others sell leftovers after the fact. We act before cooking. |
| Why not raise prices? | Food prices went up and customer numbers are falling. We never charge more than the normal price. |
| The 2023 device failed. Why will this work? | The chief uses it for planning in the evening, not one tired worker at night. The chief decides, and weekly use is a KPI. |
| Is it really ≤30 minutes? | The pilot covers the top 10 items only, and we time it in 2 stores before starting. |
| Are 25% and 48% reliable? | Both are rough guides (a survey and an indicative margin). That's why we measure with control stores. |
| With 100 pre-orders, won't pickup be slow? | Nobody searches: a pickup shelf in number order. At 2% it's about 26 per store per day. |
| What else does it improve? | Ingredient orders can follow the plan. No numbers in the case, so we don't count it. |
| Can you sell beyond Yamabuki? | About 2,900 supermarkets in Kansai and 22,000 in Japan. Other chains from year 2. |
| What if you get half the customers? | −¥5m in year 2, profit in year 3. The seed covers it. |
| Why can't others copy you? | We hold data nobody records: how much was cooked, why chiefs changed the plan, item-level waste. |

---

## 14. Problems left, and how to solve them

### ✅ Decided (no more debate)
Names FreshFlow / Team FreshFlow · never above the normal price (cap 0%) · 15% take rate (year 3) · 2% pre-order target · business model type · the slide numbers (the numbers in this file are the single source of truth).

### ⏳ Still open
| # | Problem | How to solve it | Who | By when |
|---|---|---|---|---|
| 1 | Who presents which slides isn't decided | 2–3 slides each. Just say the one line from Chapter 11 | Team | Now |
| 2 | ~~The pitch runs 3:05~~ ✅ the script (`docs/pitch-script.md`) is about 2:55 | Time one full run | Presenters | Around submission |
| 3 | The slide PDF isn't submitted yet | Reopen the deck → Download → PDF → check all 9 pages for cut-off text → submit on the Google Form | Pick one person | **By 17:15** |
| 4 | The case PDF is in a public repo (anyone can download it) | Make the repo private (Settings → Danger Zone → Change visibility). Ask the organisers whether public is OK | Repo owner | Today |
| 5 | Team decisions on the discount formula (4: use it? starting assumptions? options 0/20/30/50%? extra weight per binned unit?) | Read `docs/ideas/markdown-logic.md` and decide. Suggestion: use it in tomorrow's simulator; start the extra weight at 0 | Team | Tonight |
| 6 | Is "≤30 minutes" true? (a review says tasks could add up to 38–63 min) | Pilot covers the top 10 items only; measure in 2 stores in week 0. Answer that way in Q&A | Q&A lead | Before the pitch |
| 7 | What to build on Day 2, and who builds it | Pick from Chapter 15 | Team | Tonight |

---

## 15. To-do list for today and tomorrow

### Today (12 Dec)
1. 🎤 Decide who presents which slides (Chapter 11)
2. ⏱️ One full practice run, under 3 minutes
3. 📄 Download and check the PDF → **submit by 17:15**
4. 🎤 Pitch and Q&A (if stuck, use the line in Chapter 13)
5. 🔒 Make the repo private
6. 🌙 Tonight: decide what to build on Day 2 and who builds it

### Tomorrow (13 Dec, submit by 17:00): what to build (proposal)
1. **The chief's planning screen:** tomorrow's numbers with a one-line reason, plus "why I changed it" buttons (shows our highlight)
2. **Value simulator:** move the waste, markdown and cannibalisation numbers and watch the value change; a "rain" switch; the discount formula
3. **If time allows:** the QR pre-order page with pickup numbers
- Use simulated data built from the case numbers. Cooking formula: section 4.4. Discount formula: `docs/ideas/markdown-logic.md`.

---

## 16. Glossary
| Word | Meaning |
|---|---|
| Pilot | A small test (5 stores, 12 weeks) |
| Control store | A store without FreshFlow, used for comparison to see the real effect |
| KPI | A number that measures success (e.g. waste rate) |
| Cannibalisation | Full-price buyers start waiting for discounts |
| Markdown | An evening discount like "20% off" or "half price" |
| CAC | The cost of winning one customer |
| LTV | The total profit a customer brings while they use us |
| Break-even | Where losses turn into profit (for us, about 110 stores) |
| Take rate | The share of each order we keep (15%) |
| Seed | The first round of funding (¥40m) |
| Flywheel | A loop that gets stronger as it turns (ours: data) |
| Item master | The list of every item's normal price and cost |

### 16.2 Business words (for reading the number tables)
| Word | Meaning | Example (case) |
|---|---|---|
| ¥m | Million yen. 1,280 = ¥1.28bn | Markdowns ¥1,280m |
| FY | The company's year. FY2025 = fiscal 2025 | |
| Sales (revenue) | Everything customers paid at the tills | ≈ ¥124,600m |
| Cost of goods | What it cost to buy or make the products | Deli: about 52% of sales |
| Gross profit | Sales − cost of goods | ¥33,517m |
| Gross margin | Gross profit ÷ sales: what's left from ¥100 of sales | Company 26.9%; deli 48% |
| Personnel / rent / energy | Wages / store rent / electricity and gas | ¥16,900m / ¥5,340m / ¥2,990m |
| Logistics / waste disposal / technology | Trucks and delivery / paying to have rubbish taken away and burned / IT systems | ¥2,640m / **¥350m** / ¥540m |
| Depreciation | Spreading the cost of big purchases (like fridges) over the years they're used | Inside "other costs" |
| Operating profit | What's left from running the business after all operating costs | **¥870m** |
| Operating margin | Operating profit ÷ sales | **0.7%** (70 sen per ¥100) |
| Net profit | What's left after interest and taxes too | ¥458m |
| Customer transactions | How many times people paid at a till | 55.2m → 54.2m (falling) |
| Average basket | Average spend per visit | ¥2,145 → ¥2,300 (up with prices) |
| Markdown | Sales lost by selling cheaper | Deli ¥1,280m |
| Disposal | The cost of food thrown away | Deli ¥745m |
| Shrink | Money lost to markdowns + disposal etc. | Deli ≈ ¥2bn |
| Fixed / variable costs | Costs that don't change with customers / costs that grow with them | Ours: ≈ ¥55m fixed; ¥100k per store |
| Payback | Time to earn back what it cost to win a customer | About 5 months |
| B2B | A business selling to businesses | We sell to Yamabuki (a company) |

### 16.3 How to read Yamabuki's income statement (Exh. 6)
An income statement is a **waterfall of money**: read it **top to bottom**, starting from money coming in and subtracting costs.

1. **Sales** ≈ ¥124,600m (what customers paid)
2. − cost of goods → **gross profit** ¥33,517m (26.9%)
3. − wages, rent, energy, logistics, waste disposal, IT, other → **operating profit ¥870m (0.7%)**
4. − interest and taxes → **net profit** ¥458m

**The 4 things that matter for us:**
1. Operating profit fell fast: **¥2,250m → ¥1,460m → ¥870m**. That's why the deli's **¥2bn of losses, 2.3× the company's profit,** is such a big deal.
2. Waste disposal rose **¥300m → ¥350m**. Our "lower disposal fees" saving comes from this ¥350m.
3. Customer visits fell **55.2m → 54.2m**. That's one reason we **never raise prices**.
4. Average basket rose **¥2,145 → ¥2,300**, mostly because food prices went up (+6.8% in 2025).

**If a judge asks:** "Yamabuki's operating profit fell to ¥870m, a 0.7% margin. The deli alone loses ¥2bn a year to discounts and waste, so cutting waste is the fastest way to make the company more profitable."

---

## 17. File map
| File | Contents |
|---|---|
| `SIMPLE.md` / `SIMPLE.en.md` (this) | Everything in one place (Japanese / English) |
| `TEAM-AGREEMENT.md` | The team's one-page agreement |
| `docs/pitch-deck.md` | Full slide text and speaker notes |
| `docs/progress.md` | What was decided, when |
| `docs/open-issues.md` | Checklist of open items |
| `docs/frameworks.md` | Framework check (why our highlight matters) |
| `docs/ideas/markdown-logic.md` | The discount formula |
| `docs/ideas/business-model-types.md` | Comparison with the 17 types |
| `docs/counter-review.md` | Check from opposing views |
| The deck (slides) | https://claude.ai/artifact/4GAUgAWvWLCnLfjYuwqUnQ |
