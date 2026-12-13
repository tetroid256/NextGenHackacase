# Pitch deck / 発表スライド

`FreshFlow-pitch.pptx`: the pitch pages (`app/final/pitch/`) as a 3-minute, all-English deck. 9 slides plus an appendix (assumptions and sources). Speaker notes carry the script with timings (about 175 seconds in total).
発表用ページを、3分・全文英語のスライドにしたものです。本編9枚と付録（前提と出典）。話す台本と秒数は、各スライドのノートにあります（合計約175秒）。

| # | Slide | Time |
|---|---|---|
| 1 | Title | 10 s |
| 2 | Problem (case figures with exhibits) | 25 s |
| 3 | How it works (one loop) | 15 s |
| 4 | Store app: tomorrow's plan (video) | 25 s |
| 5 | Store app: 18:30 markdowns (video) | 25 s |
| 6 | Same demand, two ways (one night + 12 weeks, native chart) | 25 s |
| 7 | Learned rules (native chart) and the chiefs' know-how | 20 s |
| 8 | Value and business model | 20 s |
| 9 | Close | 10 s |
| A | Appendix: assumptions and sources | Q&A |

## Videos / 動画

`plan.mp4` (about 20 s) and `count.mp4` (about 25 s) are recordings of the real store app (`app/final/store/`) with simulated data. Each tap shows a red ring, the cursor is drawn large, a yellow box marks the result, and a caption says what happens. Both are embedded in slides 4 and 5: **click the video to play** it during the talk.
店のアプリを実際に操作して録画したものです（模擬データ）。タップした場所に赤い輪、大きめのカーソル、結果を黄色の枠で囲み、何が起きたかを字幕で出しています。スライド4・5に埋め込み済みで、発表中は**動画をクリックすると再生**されます。

GIF versions for READMEs and chat: `plan.gif` and `count.gif` (800 × 500, 8 fps, loop).
README やチャットに貼る用の GIF：`plan.gif`・`count.gif`（800×500、8コマ/秒、くり返し）。

| plan.gif | count.gif |
|---|---|
| ![plan](plan.gif) | ![count](count.gif) |

## Rebuild / 作り直す

1. Serve `app/final/` (for example `python -m http.server 8768 --directory app/final`).
2. `python record.py http://localhost:8768 out` records the videos and writes `out/data.json` (every number on the slides, read from the running app).
3. `python build_deck.py out FreshFlow-pitch.pptx` builds the deck.

Needs `python-pptx`, `Pillow`, `playwright` (uses the installed Chrome) and `imageio-ffmpeg`. The posters are the frame at 2.5 s of each video (`ffmpeg -ss 2.5 -i plan.mp4 -frames:v 1 out/plan-start.png`).
