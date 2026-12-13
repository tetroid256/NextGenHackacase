# Day-2 demo peer review — feedback for all four entries

**From:** meme (`shun-meme`) · **13 Dec 2026, ~15:00** · **Status:** freeze passed (bug fixes only) · **Submission: 16:30**

All four demos are merged into `main` under `app/demos/`, three of them run from a double-click with zero console errors (verified headlessly today), and each one takes a genuinely different, defensible angle. This is peer feedback per entry — strengths first, then the one or two things I'd fix **before 16:30**, then anything that can wait for `app/final/`.

Full comparative analysis: `app/demos/shun-meme/REPORT.md` (+ PDF). Live URLs listed per entry below.

---

## @tetroid256 — A ·「同じ夜をやり直す」

**一言（日本語）：** 計算レシートは4デモ中いちばん「なぜ43か」が伝わる画面です。これを軸に、数字の校正だけ直せば完璧です。

**What's great**

- The calculation receipt is the clearest single screen in the competition — "why 43" is fully explained on stage without the presenter saying a word.
- The only JA/EN toggle in the whole set; the keyboard presenter script (→/←, R) is the most stage-safe control we have.
- 17 self-tests, smallest codebase — the easiest to audit under pressure.

**Fix before 16:30 (pick one, it's small)**

1. **Baseline numbers:** "today's way" runs 5.8% waste / 5.3% markdown vs the case's 4.6% / 7.9%. Either borrow the calibration values from `app/demos/shun-meme/src/params.js` (`todayForecastError`, `todayOverCook` — proven by an R1 check) or add one sentence on the screen: *"baseline not yet tuned to case levels."* Judges check this.
2. Your demo is already live on team Pages — add the URL to your README so it's discoverable:
   `https://tetroid256.github.io/NextGenHackacase/app/demos/tetroid/`

**For `final/` (not today):** a 12-week replay tab — yours is the only story missing the money arc.

---

## @jasonpats — B · "Show your working"

**一言（日本語）：** 73,000行の回帰と検証データは、4デモ中唯一の「本物の機械学習の証拠」です。ただし画面間の数字の食い違いだけは、公開前に直しましょう。

**What's great**

- The strongest AI evidence by far: a real regression on 73,000 rows, tested on weeks it never saw (27.9% → 13.5% miss), plus a learning curve. Nobody else can *show* machine learning — you can.
- Tap-a-food data panel answers the organizer's explicit request.
- Biggest, most varied test suite (calc / AI / note / monkey tests).

**Fix before 16:30 (the important one)**

- **Your two simulations disagree:** Manager view says markdowns 6.7%, Data & AI says 8.1%. A judge *will* open both screens. Cheapest fix: make the Data & AI numbers read from the same simulation the Manager view uses, or add a one-line footnote explaining the difference (e.g., different data window). One engine, one set of numbers.

**Can wait for `final/`**

- Customer phone view is out of scope per the brief (the same note applies to C) — consider parking it behind a flag.
- No ¥2.7M value calculator and no sticker preview — D has both; in a combined `final/` these merge naturally.

---

## @cheukman-yang — C · production build

**一言（日本語）：** Next.js + Vercel + Live AI の構成は「本番感」があり、LLMのサーバー側キー管理と3秒フォールバックは正しい設計です。テストとREADME、コスト下限ガードレールだけ見直しましょう。

**What's great**

- The most production-like artifact: Next.js + TypeScript, deployed on Vercel, mobile-ready, Japanese-first UI for the staff constraint.
- The LLM integration is done *correctly*: server-side key, token tracking, and a deterministic Japanese fallback if the API is missing or slow (>3 s). That's the pattern to copy into `final/`.
- CFO simulator matches the slide-5 math (¥2.7M / ¥200M / ~4× ROI).

**Fix before 16:30 (30 min, no code)**

1. **Record a backup video today.** Your demo depends on Vercel + an external API staying up during judging — a screen recording is your insurance.
2. **Replace the README** — it's still the default `create-next-app` text. Judges will open it first; list your features (QR pre-order, CFO sim, Live AI + fallback) and the Vercel link.

**Reconsider (when you can)**

- **Cost-floor guardrail:** `price × (1−discount) ≥ cost` bans your own last-hour 50% rule — 50% off a ¥398 item (¥199) is below the 52% cost line (≈¥207). The team's decision allows 50% because selling below cost once beats 100% waste + disposal fees. Either scope the guardrail to 0–30% or document the exception.
- No test suite in the repo yet — even 5 checks like A's or D's would change how the entry reads.
- Default `npm run dev` start means judges can't try it from a double-click — a static export or a deployed preview link in the README helps.

---

## @shun-meme — D · "prove the money" (my own entry, bias declared)

**一言（日本語）：** 12週の再現と校正済みベースラインで、お金の話を最初から最後まで証明できます。当日は日本語ナレーションでカバーします。

**What's great**

- Only demo with the complete money arc: calibrated baseline (R1: 4.64% / 7.96% vs case 4.6 / 7.9) → 12-week same-demand replay → slide-5 calculator → stickers.
- Every number provable on stage: 11 spec known-answers in the Self-test tab, also runnable in Node.
- Zero dependencies, two live URLs (own + team Pages), Reset button, 80-second guided demo.

**Fix before 16:30**

- Narrate in Japanese over the English UI — the language gap is the one flagged weakness, and voice covers it without code changes.
- Record the backup video of the 80-second demo (the schedule reserves this window).

**For `final/`**: JA/EN toggle, per-item drill-down (B's panel), and a ready answer for "why no LLM?" (team decision logged: LLM optional per entry; rules are the AI).

---

## Team-level recommendations

1. **Main 3-minute demo: A or D** (the independent review reached the same conclusion — both are the clearest to watch). **"Here's the AI" evidence slide: B's Data & AI screen.** This split plays to everyone's strength; nobody's work gets hidden.
2. **`app/final/` (after the vote):** build on D's base; graft A's i18n + keyboard script + receipt + Day-1-questions button; graft B's Data & AI tab + tap-a-food panel; reuse C's LLM-with-fallback pattern server-side. Full recipe with effort estimates: `app/demos/shun-meme/REPORT.md` §7.
3. **Unified "why no LLM?" answer** if judges push: *"LLM was each entry's choice per the logged team decision. Our AI is domain rules learned from history and run deterministically — auditable, offline, and no store data leaves the device. B's screen shows the ML path with real POS data."*
4. **Submission checklist (all):** backup recording ✅ · live URL in README ✅ · numbers consistent across screens ✅ · submit by **16:30**.

Thanks all — four real, working, different demos in one day is the actual headline of this team today.
