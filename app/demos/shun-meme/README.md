# FreshFlow — Store Tablet Prototype

Case 02 "Beyond the Shelf" Day-2 demo app.
**No build step, zero dependencies, works offline** — a plain static folder.

> New here? Read **[GUIDE.md](GUIDE.md)** — a simple, step-by-step user guide.

- Tomorrow's cooking plan (weather × events × pre-orders; half-price sales never count as demand)
- 18:30 markdown pricing (0 / 20 / 30 / 50%, 50% only in the final hour)
- A 12-week replay: today's way vs FreshFlow on identical demand
- Self-test: the spec's known answers (C1–C4 / M1–M4 / S1–S2 / R1)
- An 80-second guided demo

## Open it

Simplest:

```bash
# open index.html in a browser — file:// works
xdg-open index.html
```

Or serve it:

```bash
cd app/demos/shun-meme
python3 -m http.server 8000
# → http://localhost:8000
```

On an iPad/tablet, open `http://<PC-IP>:8000` from the same network.
No CDN, no API, no login, no server.

## The 80-second demo (read-along script)

Press the red **▶ 80-sec demo** button. It walks through this automatically; "Next" steps manually.

| # | Screen | What it shows | Number |
|---|---|---|---|
| ① | Plan | Tomorrow: rain. Karaage 4-week avg 50, usual estimate 42.5, AI suggests 43 | 43 |
| ② | Plan | Tomorrow is the school sports day. +7 → 50. Over 15%, so a reason is required | 50 |
| ③ | Plan | Reason "Local event" — one tap | 1 tap |
| ④ | Plan | Shared with the 5 stores in the Toyonaka area | 5 stores |
| ⑤ | Markdown | Next day 18:30, 10 karaage left. Forecast: rain → no markdown | 0% |
| ⑥ | Markdown | Actual: heavy rain → 20% off has the best expected value | 20% |
| ⑦ | Markdown | Confirm in one tap; stickers preview automatically | 1 tap |
| ⑧ | Replay | 12 weeks, same demand: waste 4.6% → 1.6%, markdown 8.0% → 3.0% | — |
| ⑨ | Replay | ¥2.71M per 5 stores / 12 weeks — ¥200M a year at 85 stores | ¥2.71M / ¥200M |

**The demo's correct scene (S1)**: 10 left · rain forecast · actual heavier rain → **20%**.
If the weather is as forecast → **0%** (S2). The old script's "8 left → 20%" doesn't compute, so this app doesn't use it.

## The four screens

### ① Plan tomorrow
For each of the top 10 items: 4-week average → weather-adjusted "usual estimate" → pre-orders → AI suggestion → your final call → reason.
Changing a suggestion by **±15% or more requires a one-tap reason** (nearby sale / local event / short-staffed / leftover ingredients / other).
"Record & share" sends the notes to nearby stores. The area event hint is shown, but deliberately *not* auto-applied — the chief decides.

### ② Price leftovers
Enter remaining counts. The app shows the **expected value of 0 / 20 / 30 / 50% off** side by side and recommends one; one tap overrides it.
- 50% is not available at 18:30 (final 60 minutes only)
- The 20:00 second round can never be shallower than round 1
- Switch "as forecast / heavy rain (actual)" and the recommendation flips — that's the S1/S2 scene
- "Sticker preview" shows the printable label sheet (with a print button)

### ③ 12-week proof
A fixed seed generates demand for 5 stores × 12 weeks; both strategies see the same demand.
- Waste, markdown, staff minutes, and pre-18:00 sell-outs, side by side
- Weekly waste chart
- The slide-5 formula with sliders — defaults to **¥2.71M / 5 stores / 12 weeks → ¥200M a year at 85 stores**

The replay's ¥6.27M is the *ceiling* (100% execution). The pitch's ¥2.71M is the *floor* — lead with the floor on stage.

### Self-test
Runs `C1–C4` (cooking), `M1–M4` (markdown), `S1–S2` (demo scenes) and `R1` (12-week calibration) with the same engine.
All green → `ALL CHECKS PASS`.

## Numbers & locked decisions

All in `src/params.js`.

| Item | Value | Why |
|---|---|---|
| Pre-orders | `pool` | spec default; 3 pre-orders → suggestion 43 (C2) |
| Rounding | half-up | 42.5 → 43 |
| Waste weight | ¥0/pack | spec default |
| Half-price sales | not demand | the core insight |
| Cannibalisation | 25% | deck slide 5 |
| Seed | 20261213 | same numbers on every open |
| Today's-way calibration | error ±30% / overcook ×1.045 | 12-week waste 4.64%, markdown 7.96% (R1) |
| FreshFlow safety stock | +8% | fewer sell-outs in practice |

## Files

```
app/demos/shun-meme/
├── index.html            shell (tabs, demo bar, modal)
├── styles.css            tablet-first UI
├── src/
│   ├── params.js         numbers, items, stores, reason chips
│   ├── engine.js         pure calculations (plan, markdown, slide-5 formula)
│   ├── knownAnswers.js   the spec's known answers (self-test)
│   ├── mock.js           seeded demand + 12-week replay
│   └── app.js            the four screens, demo, stickers, events
├── test/run.cjs          verify the same math in Node
├── GUIDE.md              simple step-by-step user guide
└── README.md
```

## Tests

```bash
cd app/demos/shun-meme
node test/run.cjs
```

Last line should be `ALL CHECKS PASS`.

## GitHub Pages

The folder is a ready-made static site. If the team picks this app:

1. Copy `app/demos/shun-meme/` to `docs/app/demos/shun-meme/` (don't mix it with the existing markdown in `docs/`)
2. GitHub → Settings → Pages → Source: `Deploy from a branch`, `main` / `/docs`
3. Published at `https://<org>.github.io/<repo>/app/demos/shun-meme/`

For a root URL, put the contents of `app/demos/shun-meme/` on a `gh-pages` branch or publish `app/demos/shun-meme/` as a GitHub Actions artifact.
(Pages is not enabled in this repo yet.)

## Constraints & notes

- Demand, weather, events, and pre-orders are **seeded mocks**. No real POS or weather API.
- "Today's way" is a model calibrated to the case's levels (waste 4.6% / markdown 7.9%), not field data.
- The 12-week replay is the 100%-execution ceiling; the pitch's ¥2.71M is the conservative floor.
- The case PDF is not included in this folder (public-repo handling is a team decision).
- To change any number, edit `src/params.js` — one place. If a known answer breaks, the self-test shows exactly which one.
