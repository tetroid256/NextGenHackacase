# Demo tests / デモのテスト

Open a page in Chrome or Edge and scroll to the bottom: the result is printed there. Serve the folder with `node server.js` and open `http://localhost:8000/tests/...` (the AI test needs it for the note box).
Chrome か Edge でページを開いて一番下までスクロール。結果がそこに出ます。

| Page | What it checks |
|---|---|
| `story.html?fresh` | The 80-second demo story, step by step (37 checks: every line should say PASS) |
| `decline.html?fresh` | 20:00: a big discount waits for the chief; "keep suggestion" and undo work |
| `monkey.html?fresh&fz=1&n=2500` | Presses 2,500 random buttons and keys; should say NO PROBLEMS (change `fz` for a different random order) |
| `old-state.html?n=800` | Starts from an older saved demo state; should say NO PROBLEMS |
| `v2.html?fresh` | v2 page: 5 steps, food-name data panel, team scene S1/S2 through the screens (43 → 48, 10 left, heavier rain → 20%, as forecast → 0%), S1 still 43 after the weigh-in, the ⓘ Details switch (48 checks) |
| `v2-note.html?fresh` | v2 note box: a rival-sale note stays a hint (karaage stays 43); a sports-day note uses the learned event factor; Japanese example labelled (9 checks) |
| `node tests/calc.test.js` (or `npm test`) | No browser: S1/S2 numbers, learned rain factor ×0.85, held-out accuracy, case check (14 checks) |
| `v2-monkey.html?fresh&key=freshflow-demo-v2&keys=1,2,3,4,5,r,f,m,s,d,Escape` | 2,500 random clicks on v2; should say NO PROBLEMS |
| `ai.html?fresh` | AI parts: note box (offline backup), event/competitor effects, escaping, Data & AI screen, re-fit after the weigh-in (23 checks) |

Maths only (needs Node): from this folder, run `node -e "const FF=require('./engine.js'); console.log(FF.markdown('karaage',{left:8,forecast:40,time:'18:30',rainNow:true}).options.map(o=>Math.round(o.value)))"` → `[2331, 2428, 2050]` (same as `docs/ideas/markdown-logic.md`).

Note: the tests share the browser's saved demo state. After running them, press **Reset** on the demo (or open `index.html?fresh`).
注意：テストはデモの保存状態を上書きします。テスト後はデモで **Reset** を押す（または `index.html?fresh` を開く）。
