# FreshFlow Day-2 Demo Comparison Report

**Date:** 13 Dec 2026 (post-freeze) · **Author:** meme (`shun-meme`) · **Scope:** all four member demos in `app/demos/`
**Repo state:** PR #22 (`shun-meme/freshflow-app`) **MERGED** · PR #23 (`cheukman-yang/freshflow`) **MERGED** · all four demos are in `main`

**Demo IDs:** **A** = tetroid · **B** = jasonpats · **C** = cheukman-yang · **D** = shun-meme (this report's author — bias declared)

---

## 1. Executive summary

- Four working demos exist; three run from a double-click with zero console errors (verified below); one (C) requires `npm install` + a server and depends on a live cloud LLM.
- **D is the only demo that proves the money end-to-end**: case-calibrated baseline → 12-week same-demand replay → value calculator → sticker workflow — all from one engine, all auditable via an in-app self-test.
- **B has the deepest AI evidence** (regression on 73k rows with unseen-week holdout). **A has the clearest single screen** (the calculation receipt) and the only JA/EN toggle. **C has the most production-like artifact** (Next.js + Vercel + live LLM) but the heaviest run requirements and no test suite.
- An independent team review reached the same conclusion: present **A's or D's app as the main 3-minute demo**, with **B's Data & AI screen** as the separate "here's the AI" evidence.
- **Recommendation:** build `app/final/` on **D's base**, grafting A's language control / keyboard script / receipt clarity and B's AI-evidence tab. See §7.

---

## 2. Inventory & run verification (performed today)

| Demo | Files | Code lines | Stack | Runs from file:// | Public URL |
|---|---|---|---|---|---|
| A tetroid | 10 | 1,137 | Vanilla JS, zero-build | ✅ 0 errors | team Pages ✅ |
| B jasonpats | 38 | 3,992 | Vanilla JS, zero-build | ✅ 0 errors | team Pages ✅ |
| C cheukman-yang | 26 | Next.js/TS app | Next.js 15, Tailwind, recharts, openai SDK | ❌ needs `npm install` + server | Vercel ✅ |
| D shun-meme | 10 | 2,715 | Vanilla JS, zero-build | ✅ 0 errors | own Pages ✅ + team Pages ✅ |

**URLs**

- B: `https://tetroid256.github.io/NextGenHackacase/app/demos/jasonpats/`
- C: `https://freshflow-liard.vercel.app`
- D: `https://shun-meme.github.io/freshflow/` and `https://tetroid256.github.io/NextGenHackacase/app/demos/shun-meme/`

**Verification method:** headless Chromium 1280×900, ~4 s per page, capturing `Runtime.exceptionThrown`, `Log.entryAdded (error)`, and `console.error`. A, B, D: **0 exceptions, 0 failed resources**. C: not runnable statically (by design); judged from its SPEC.md, README, and the member's deployment notes.

---

## 3. Feature matrix

Legend: ✅ full · ⚠️ partial/qualified · ❌ absent

| Feature | A | B | C | D |
|---|---|---|---|---|
| Runs from double-click, offline | ✅ | ✅ | ❌ | ✅ |
| Public URL | ✅ team Pages | ✅ | ✅ | ✅ ×2 |
| Plan screen with AI suggestion | ✅ | ✅ | ✅ | ✅ |
| One-tap override reason (±15% rule) | ✅ | ✅ | ✅ | ✅ |
| Reason shared to area stores (concept) | ✅ | ✅ | ✅ | ✅ |
| 18:30 / 20:00 two-stage markdown | ✅ | ✅ | ✅ | ✅ |
| S1/S2 demo scene (10 left → 20%) | ✅ | ✅ | ✅ | ✅ |
| **12-week replay, same demand, two strategies** | ❌ | ❌ | ❌ | ✅ |
| **Baseline calibrated to case (waste 4.6% / md 7.9%)** | ❌ (5.8/5.3) | ⚠️ two sims disagree (6.7 vs 8.1) | ⚠️ case constants, no replay | ✅ (4.64/7.96, proven) |
| Value calculator (¥2.7M → ¥200M) | ✅ | ❌ | ✅ CFO sim + ROI | ✅ with live sliders |
| Sticker preview / print | ❌ | ❌ | ⚠️ shows %, no print flow | ✅ |
| Self-test suite | ✅ 17 checks | ✅ largest (calc/AI/note/monkey) | ❌ none in repo | ✅ 11 checks + Node runner |
| Real ML evidence (regression + holdout) | ❌ | ✅ 73k rows, learning curve | ❌ | ❌ |
| LLM integration | ❌ | ⚠️ offline fallback only on public site | ✅ live glm-5.3-flash + token tracking | ❌ |
| JA/EN toggle in UI | ✅ | ❌ EN-only | ✅ | ❌ EN-only |
| Customer QR pre-order page | ❌ | ⚠️ out of scope per brief | ✅ | ❌ |
| Keyboard-driven presenter script (→/←, R) | ✅ | ❌ | ❌ | ⚠️ auto demo + Next |
| Reset-to-initial button | ❌ | ❌ | ✅ | ✅ |
| Persistent state across reload | ❌ | ❌ | ✅ localStorage | ❌ (by design: fixed seed) |

---

## 4. Individual assessments

### A — tetroid · "replay the same night"

**Strengths**

- The single clearest explanation in the competition: a calculation receipt (48·52·49·51 → 50.0; "22 sold at half price not counted"; ×0.85 learned from 478 rain days).
- JA/EN toggle — only demo a Japanese judge can read natively *and* an English speaker can follow.
- Keyboard presenter script (→ / ← to step, R to restart) — the most stage-safe control scheme.
- 17 self-tests; smallest codebase (1,137 lines) — easy to audit.

**Weaknesses**

- No 12-week replay — the financial argument stops at one night.
- "Today's way" baseline is not tuned to the case (5.8% waste / 5.3% markdown vs the case's 4.6% / 7.9%), which weakens the comparison claim.
- No public URL found.
- No LLM, answered only with learned rules (team decision says that's acceptable).

**Risk:** low. If A is chosen as main demo, borrow D's calibration + replay.

### B — jasonpats · "show your working"

**Strengths**

- The strongest AI evidence of all four: a real regression trained on 73,000 simulated rows, tested on weeks it never saw (miss rate 27.9% → 13.5%), plus a learning curve. This is the only demo that can *show* machine learning rather than claim it.
- Tap-a-food panel showing that item's data — directly answers the organizer's request.
- Largest and most varied test suite (calc, AI, note, monkey tests).
- Live on the team's GitHub Pages.

**Weaknesses**

- Two simulations inside one app disagree (Manager view: markdowns 6.7%; Data & AI view: 8.1%) — the first sharp judge will catch this.
- Keeps a customer phone view, which the Day-2 brief puts out of scope.
- No ¥2.7M value calculator, no sticker preview — the business close is missing.
- EN-only interface.

**Risk:** medium — complexity under stage pressure; the numbers inconsistency needs a fix before any public showing.

### C — cheukman-yang · "production app"

**Strengths**

- Most production-like artifact: Next.js + TypeScript + Tailwind, deployed on Vercel, mobile-ready.
- Live LLM (glm-5.3-flash via the ai& API) with server-side key, token-usage tracking, and a deterministic Japanese fallback if the API is missing or >3 s — the right way to do LLM-in-demo.
- QR customer pre-order flow, localStorage persistence, CFO simulator with the slide-5 math (¥2.7M / ¥200M / ~4× ROI).
- Clean Japanese-first UI targeted at staff constraints (≤30 min/day).

**Weaknesses**

- **Not runnable without install** — the demo depends on Vercel and an external API staying up on judging day.
- No test suite in the repo (eslint only).
- **Guardrail conflict:** SPEC enforces `price × (1−discount) ≥ cost` (52%). But 50% off a ¥398 item is ¥199 vs ≈¥207 cost — below cost. The guardrail quietly contradicts the team's "50% only in the final hour" rule.
- QR customer page is out of scope per the brief (same ding B received).

**Risk:** high for a live demo (external dependencies), low for a recorded one.

### D — shun-meme · "prove the money" (this author)

**Strengths**

- The only complete financial argument: case-calibrated "today's way" (R1: 4.64% waste / 7.96% markdown, matching the case's 4.6/7.9) vs FreshFlow on **identical seeded demand over 12 weeks** — waste 4.64%→1.60%, markdown 7.96%→3.00%, staff 60→14.6 min/day.
- Pitch-floor vs replay-ceiling honesty (¥2.71M floor → ¥200M/yr; ¥6.27M ceiling), with the slide-5 formula live on sliders.
- Sticker preview + print; 80-second guided demo; Reset button; self-test of 11 spec known-answers (C1–C4, M1–M4, S1–S2, R1) runnable in-app *and* in Node.
- Zero dependencies, two live URLs, first demo merged into `main`.
- Independently shortlisted by the team review as a main-demo candidate ("clearest to watch in 3 minutes").

**Weaknesses**

- No LLM and no ML evidence — mitigated by the logged team decision (*"using an LLM is each entry's choice; this session's entry uses none and shows AI as factors learned from history, run as rules"*), but a judge may still ask.
- EN-only interface — same ding B received; Japanese judges must be narrated.
- No per-item data drill-down (B's tap-a-food panel).

**Risk:** low. Presentation language is the main gap; solvable by narration, not code.

---

## 5. Analyst scoring (pre-vote, subjective)

Criteria weights per the judging brief. Scores 0–5 per criterion; contribution = score ÷ 5 × weight.

| Criterion (weight) | A | B | C | D |
|---|---|---|---|---|
| Case fit (25) | 4 → 20 | 4 → 20 | 4 → 20 | 5 → 25 |
| Novelty (20) | 3 → 12 | 5 → 20 | 4 → 16 | 4 → 16 |
| Technical (20) | 4 → 16 | 5 → 20 | 3 → 12 | 5 → 20 |
| UX (15) | 4 → 12 | 3 → 9 | 4 → 12 | 4 → 12 |
| Presentation (15) | 5 → 15 | 3 → 9 | 4 → 12 | 5 → 15 |
| Judge preference (5) | 3 → 3 | 4 → 4 | 4 → 4 | 4 → 4 |
| **Total (100)** | **78** | **82** | **76** | **92** |

Reading: **D leads on completeness and provability; B leads on novelty/AI depth; A on clarity and language; C on artifact polish but carries run risk.** These are one analyst's numbers — the team vote decides.

---

## 6. Answering the "where is the AI?" question (all entries)

- Team decision (logged 13 Dec): *LLM use is each entry's choice; this session's entry uses none, showing "AI" as factors learned from history and run as rules.*
- A and D follow that stance; B adds genuine ML evidence; C adds a live LLM.
- **Recommended unified answer on stage:** *"The forecast and pricing are deterministic operations-research math — every number is auditable and no store data leaves the device. B's screen shows the ML path we'd take with real POS data; the rule 'half-price sales are not demand' is the insight any model would have to learn."*

---

## 7. The best version — build recipe for `app/final/`

**Base: D.** It is the only entry with the complete, self-consistent money story and the strongest verification story.

**Grafts (in priority order):**

| # | Take from | Feature | Effort | Why |
|---|---|---|---|---|
| 1 | A | JA/EN toggle (reuse its `i18n.js` pattern) | ~0.5 day | Fixes the one flagged weakness; Japanese judges |
| 2 | B | "Data & AI" tab: 73k-row regression, holdout weeks, learning curve | ~1 day | The "here's the AI" evidence; answers the novelty criterion |
| 3 | B | Tap-a-food data panel | ~0.5 day | Organizer's explicit request |
| 4 | A | Keyboard presenter script (→/←, R) alongside the 80-s auto demo | ~2 h | Stage safety |
| 5 | A | Calculation-receipt styling for the worked example | ~2 h | Clearest "why 43" explanation |
| 6 | A | "Day 1 questions" button mapping Q→screen | ~2 h | Directly answers the 4 judge questions |
| 7 | C | Reset button (already in D) + consider localStorage persistence behind a flag | ~2 h | Demo continuity vs fixed-seed purity — team call |

**Explicitly exclude**

- C's customer QR page — out of scope per the brief (the brief's ding of B applies equally).
- Live LLM keys / Vercel dependency in the judged demo path — the demo must not depend on someone's API quota or a third-party uptime.
- B's second, disagreeing simulation — one engine, one set of numbers.
- C's below-cost guardrail — it contradicts the team's 50%-last-hour rule (50% off IS below cost at a 48% margin; the case accepts that vs 100% waste + disposal fees).

**Governance (per `app/README.md`)**

- Build in `app/final/` only **after** the team vote.
- One `params` object; zero-build constraint preserved; no `node_modules`/`dist` committed.
- Merge the three test suites (A's 17 + B's calc/AI tests + D's 11) into one runner page.
- Deploy: the team repo's GitHub Pages already serves `app/**`, so `app/final/` gets a URL for free.

---

## 8. Recommended demo-day split (today, before `final/` exists)

1. **Main 3-minute demo: D** (or A — reviewer's other candidate). Narrate in Japanese over the English UI.
2. **"Here's the AI" slide: B's Data & AI screen**, with the live link for judges who want depth.
3. **Backup:** screen-record the 80-second demo of D (schedule reserves 15:00–16:30 for this).
4. Keep C's Vercel link as a "we also built a production-grade variant" footnote, presented last — after the audience has already seen a self-contained demo work.

---

## 9. Next steps

- [ ] Team vote on the main demo (D recommended as base)
- [ ] Fix B's two-simulation inconsistency (6.7% vs 8.1%) before any public link is shared
- [ ] Decide `app/final/` scope from §7 (suggest grafts 1–4 today, 5–7 post-submission)
- [ ] Record backup video of D's 80-second demo
- [ ] Submit by 16:30

---

## Appendix — verification log (13 Dec 2026)

- Headless Chromium loads: A, B, D — 0 exceptions, 0 failed resources (file://, 1280×900, ~4 s each).
- HTTP checks: D own Pages 200; D team Pages 200; A team Pages 200; B team Pages 200 (per README; title verified for A/D).
- Node known-answer run (D): `node app/demos/shun-meme/test/run.cjs` → **ALL CHECKS PASS** (C1–C4, M1–M4, S1–S2, R1).
- Reset-button functional test (D): corrupt state → restore → initial state confirmed, 0 exceptions.
- Sources: each demo's README/SPEC, code inspection, team review notes, `docs/day2/README.md` schedule and decision log.
