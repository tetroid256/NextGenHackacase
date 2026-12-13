# FreshFlow — Simple User Guide

A plain-English walkthrough of the prototype. Everything happens in the browser; nothing is saved or sent anywhere.

---

## What this app is

FreshFlow is a tablet app for a supermarket deli chief (the Case 02 scenario). It does two jobs every day:

1. **At night:** decide how much of each item to cook tomorrow.
2. **At 18:30:** decide what discount (if any) to put on what's left.

And one extra job for the pitch: **prove on screen** that doing both properly makes money over 12 weeks.

The core rule behind everything: **a half-price sale is not demand.** Counting discounted sales as demand is what makes stores cook too much, discount more, and cook too much again.

---

## Start here (30 seconds)

1. Open `index.html` in a browser.
2. Click the red **▶ 80-sec demo** button, top right.
3. Watch the bottom bar narrate the whole story. That's the pitch.

Everything the demo does, you can also do by hand — that's the rest of this guide.

---

## How the program works (the machinery)

Think of it as **a flight simulator with two calculators bolted on**: a fake world plays the role of reality, calculators do the math, and the screens are views that re-run the calculators whenever you touch anything. No server, no database, no internet — everything is computed inside the browser page, on every click.

**The four parts**

1. **The fake world** (`src/params.js` + `src/mock.js`) — on page load, the app invents 5 stores × 113 days: daily weather, local events, how many people *wanted* each item (true demand), and pre-orders. All from one fixed seed, so it's identical everywhere, every time. You never see this world directly — screens only show what a chief would know.
2. **The two calculators** (`src/engine.js`) — pure math, same input → same output:
   - *Calculator A (plan):* last 4 same-weekdays × weather × event → usual estimate → add pre-orders → round → packs to cook
   - *Calculator B (markdown):* for each rate 0/20/30/50%, value = packs sold × price × (1−rate) − disposal fees on leftovers − small discount penalty → pick the max
3. **The screens** (`src/app.js`) — pull numbers from the world → run a calculator → draw. Every click changes an input and redraws.
4. **The referee** (`src/knownAnswers.js`) — the spec's fixed input→output pairs; Self-test runs the calculators and compares.

**Trace 1 — where "43" comes from (screen ①)**

1. World diary: karaage sold 50 packs (full price) on each of the last 4 Fridays → average 50
2. Rain forecast → ×0.85 → 42.5 ("usual estimate")
3. 3 pre-orders, pool: max(3, 42.5 + 3×0.3) = 43.4
4. Half-up → **43**. Pressing ＋ five times changes "your call" to **48** (+12%) — the reason chips appear for **any** change (required at ±15% or more, optional below). Scene S1 records "Local event" at 48.

**Trace 2 — where "20% off" comes from (screen ②)**

Inputs: 10 packs left · 25% of daily demand still to come · usual estimate 42.5 · heavy rain vs rain forecast (0.6 ÷ 0.85).

1. D (full-price buyers by close) = 42.5 × 0.25 × (0.6 ÷ 0.85) = **7.5**
2. No discount: sell 7.5, 2.5 rot → **¥2,914**
3. 20% off: buyers ×1.4 → all 10 sell → **¥3,035**
4. 30% off: same 10 sold, cheaper → worse → **20% wins**
5. Toggle "as forecast": factor 1 → D = 10.6 → all sell anyway → **no discount**

**Trace 3 — what the 12-week replay does (screen ③)**

It replays 84 days of the world **twice**:

- **Today's way:** cook = last-4-average × random error × 1.045 → 50% stickers on leftovers → **writes every sale, including half-price ones, into its history book**
- **FreshFlow:** cook = Calculator A (+8% safety) → leftovers priced by Calculator B → **writes only full-price-equivalent sales into its history book**

Next week's "4-week average" reads that history book. Today's way keeps feeding its own discounts back into its forecast → doom loop. FreshFlow's book stays clean. The KPI cards are the sums of both runs.

**Every click, decoded**

| You click | The program does |
|---|---|
| ＋ on a row | your call +1 → "change ≥15%?" → maybe show reason chips → redraw |
| a reason chip | store the reason on that row → redraw |
| Record & share | check every changed row has a reason → green banner |
| weather toggle | change 1 input → recompute D for all items → new recommendation → redraw |
| an option card | mark that rate as your override (or revert) → redraw |
| Apply markdown | save chosen rates → unlock the 20:00 button → redraw |
| 20:00 tab | recompute leftovers ("left − what round 1 should sell") → re-run Calculator B with 50% allowed |
| sliders (screen ③) | recompute the slide-5 formula → update the two money figures |
| ▶ 80-sec demo | a timer walks through pre-scripted clicks and screen changes |

---

## Screen ① — Plan tomorrow

**What it's for:** deciding tomorrow's cook for the top 10 items.

**What you see**

| Column | Meaning |
|---|---|
| Item | Product name and normal price |
| Usual estimate | The 4-week average adjusted for tomorrow's weather (shown small: "4-wk avg 50.0") |
| Pre-orders | Packs already reserved at full price |
| AI suggests | The app's recommendation |
| Your call | − / ＋ buttons to change it |
| Reason | Why you changed it (required for big changes) |

**Try this**

1. Find **Karaage (fried chicken)**. The AI suggests **43** (50 × 0.85 rain = 42.5 → round → 43).
2. Press **＋** five times → your call becomes **48** (+12%), matching scene S1. A reason picker appears for any change; tap **🎪 Local event**.
3. A reason picker appears automatically: tap **🎪 Local event** (tomorrow is the school sports day).
4. Click **Record & share** (top right). A green banner confirms the note went to the 5 area stores.
5. Click **Reset** to put everything back to the AI's suggestion.

**The rule:** any change of **±15% or more** needs a reason. Small tweaks don't. The reason is the product's differentiator — it gets shared with nearby stores.

**The green banner at the top** shows tomorrow's date, forecast, pre-order count, and the *area intel* (an event another store's chief logged). Note: the intel is a hint — the AI deliberately does **not** auto-apply it; the chief decides.

**Collapsed card:** "How the AI gets to 43 — worked example" shows the full arithmetic if a judge asks.

---

## Screen ② — Price leftovers

**What it's for:** the 18:30 markdown decision.

**Try this**

1. Each card is one item: how many packs are **left** (editable), how many it expects to sell at full price by close, and four options: **No discount / 20% / 30% / 50% off**.
2. Find **Karaage**. With 10 left and the actual weather at heavy rain, the card says **20% off — best expected value**.
3. Click **Rain (as forecast)** in the weather switch at the top → the recommendation flips to **No discount**. Click **Heavy rain (actual)** → back to **20% off**. That flip is the demo's key scene.
4. The small text under each option is the expected value in yen: no discount ¥2,914 vs 20% off ¥3,035 → 20% wins.
5. You can override: click any enabled option (the AI's pick is marked *recommended*). Click the recommended one again to revert.
6. Click **Apply markdown** → green confirmation banner, and the **20:00** button unlocks.
7. Click **Go to the 20:00 round** → items that will sell out disappear from the list; remaining items get a second markdown that is **never shallower** than round 1.
8. Click **Sticker preview** → printable labels with the new prices. **Print** opens the browser print dialog.

**The rules baked in:** never above the normal price; 50% only in the final hour; at most 2 rounds; round 2 never shallower than round 1.

**How the expected value works (one line):**
revenue from packs sold − disposal fees on unsold packs − a small "markdown cost" (λ = 0.25). All four options are scored on the same scale, so 20% beating 0% is a real calculation, not a rule of thumb.

---

## Screen ③ — 12-week proof

**What it's for:** showing the money, fairly.

**What you see**

- **Two big cards:**
  - **¥2.71M** — the pitch formula (slide 5): waste −20%, markdown −15%, conservative. *Lead with this on stage.*
  - **¥6.27M** — the same-demand replay: the ceiling if every store executes 100%.
- **Four KPI cards:** waste rate, markdown rate, staff minutes/day, and pre-18:00 sell-outs — today's way vs FreshFlow.
- **Weekly chart:** orange = today's way, green = FreshFlow, waste loss per week.
- **Sliders:** "The slide-5 formula, live". Move *Cut waste / Cut markdowns / Cannibalisation* and the two money figures update. Defaults give ¥2.71M → ¥200M a year at 85 stores.

**Why two different numbers?** The replay assumes perfect execution everywhere (ceiling); the pitch formula only counts conservative cuts (floor). The note cards on the right explain this — use the floor when presenting.

---

## Self-test

**What it's for:** proving the math is real, in front of anyone.

Click the **Self-test** tab. It runs 11 checks with the same engine the app uses:

- **C1–C4** — cooking suggestions (e.g., avg 50, rain, 3 pre-orders → 43)
- **M1–M4** — markdown choices (e.g., 8 left, heavy rain → 20%)
- **S1–S2** — the two demo scenes (10 left: heavy rain → 20%, as forecast → 0%)
- **R1** — the 12-week "today's way" replay matches the case's real levels (waste 4.6%, markdown 7.9%)

Expected result: **ALL CHECKS PASS**. If a check ever fails, the exact row turns red with expected vs actual.

---

## Cheat sheet (numbers to remember)

| Number | Where | Meaning |
|---|---|---|
| **43** | Screen ① | Tomorrow's karaage: 50 × 0.85 = 42.5, half-up → 43 |
| **48** | Screen ① | Chief adjusts for the sports day (+5, +12%) — reason recorded, per scene S1 |
| **0% → 20%** | Screen ② | Same 10 packs: no discount if rain as forecast; 20% if actually heavy rain |
| **¥2,914 vs ¥3,035** | Screen ② | Expected value: no discount vs 20% off |
| **¥2.71M / ¥200M** | Screen ③ | Pitch floor: 5 stores/12 weeks → 85 stores/year |
| **¥6.27M / ¥462M** | Screen ③ | Replay ceiling (100% execution) |
| **4.64% → 1.60%** | Screen ③ | Waste rate, today vs FreshFlow |
| **7.96% → 3.00%** | Screen ③ | Markdown rate, today vs FreshFlow |
| **60 → 14.6 min** | Screen ③ | Staff time per day |

---

## Glossary (plain words)

- **Usual estimate** — last 4 same-weekdays' full-price sales, adjusted for weather and events.
- **Pool (pre-orders)** — pre-orders are added as "30% extra shoppers" on top of the estimate, with the pre-order count as a floor.
- **Half-up rounding** — 42.5 becomes 43 (not 42).
- **D** — how many packs should sell at full price between now and closing.
- **λ (lambda)** — a small penalty (0.25) for discounting deeper, so the app doesn't slash prices just to empty the shelf.
- **Cannibalisation (25%)** — some markdown sales would have happened anyway; 25% of the gain is subtracted to stay honest.
- **Seed (20261213)** — the fixed random world. Every reload shows the same numbers.
- **Safety stock (+8%)** — FreshFlow cooks slightly over the suggestion so shelves don't empty early.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Page looks blank or half-styled | Make sure all files stayed together (`index.html`, `styles.css`, `src/`) and hard-refresh (Ctrl+Shift+R). |
| The 20:00 button is grey | Apply the 18:30 markdown first ("Apply markdown"). |
| "Record & share" shows a warning | Some change over ±15% still has no reason — the app jumps to the row. |
| Numbers differ from a teammate's screen | They should not — the seed is fixed. Check both runs use the same `src/params.js`. |
| Want different assumptions | Edit `src/params.js` (one file), then re-run the self-test. It tells you which known answer broke. |
