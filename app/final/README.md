# FreshFlow — final demo / 最終版デモ（作り始め）

Status: **work in progress**, built from the plan in `docs/day2/final-plan.md` (PR #26). The starting point is PR #25 (`app/demos/shun-meme/second/`: tetroid's screens + add-up ±5 buttons + ▶ demo + 12-week proof); this folder adds the jasonpats regression and the audit fixes.
状態：**作り始め**。設計は `docs/day2/final-plan.md`（PR #26）。出発点は PR #25（`app/demos/shun-meme/second/`：tetroid の画面＋足していく±5ボタン＋▶デモ＋12週の証明）で、ここに jasonpats の回帰と監査の直しを足しています。

## 起動とテスト / Run and test

- `index.html` を開くだけ（ビルド不要、ライブラリなし、通信なしで動く）。英語は `?lang=en` か右上の「EN」。
- テスト：`tests/index.html`（22件、すべて通過を確認済み）。
- 操作：→ / ← で台本を進める・戻す。R で最初から。▶ 80秒デモで自動再生。

Open `index.html` (no build, no libraries, works offline); `?lang=en` for English; `tests/index.html` runs 22 checks (all pass). Arrow keys step the script, R resets, ▶ plays it.

## 中身 / What is in it

| 部品 | 出どころ | 状態 |
|---|---|---|
| 画面A〜B、同じ夜を2回、ルール帳、価値、日英、→キーの台本、計算のレシート | tetroid | そのまま |
| ±5 ボタン（足していく形：+5を2回で+10） | cheukman-yang の案を PR #25 で直したもの | 「提案に戻す」と、テストを追加 |
| ▶ 80秒デモ、12週の証明（ケースに合わせた再現とグラフ） | shun-meme（PR #25 経由） | 台本の位置を「同じ夜」の直後に移動 |
| 73,000行の重回帰、学習に使っていない週での外れ方（27.9% → 19.5% → 13.5%）、学習曲線 | jasonpats（`data.js`、`model.js`） | ルール帳に追加。レシートの「過去◯回の雨の日から学習」も回帰の数字 |
| 理由のチップの目安（例：地域の行事 目安 +10個） | cheukman-yang の案 | 成績表から計算 |
| 昨日の売上を取り消し線で並べる表示 | cheukman-yang の案 | レシートに追加 |

## 台本 / Script (10 steps)

1 提案とレシート → 2 チーフが運動会で48に（決定と共有） → 3 予報より強い雨で20%引き（S1） → 4 予報どおりなら値引きなし（S2） → 5〜7 同じ夜を2回（18:30・2回目・閉店：12パック → 0） → 8 12週・5店で再現 → 9 ルール帳（回帰、外れ方、成績） → 10 5店・85店の価値。

## 監査の直し / Audit fixes done

- 言語の切り替えが、ファイルとして開いたとき（`file://`）でも止まらない
- 過去の夜で実際の天気を二重に掛けていたのを直した
- 「最初に戻す」で、スライダーと「1日目の質問」の表示も初期化する

## 次にやること / Next

- 料理名を押すと根拠が開く画面（jasonpats の `item.js`）
- シールの印刷プレビュー、アプリの中の「計算チェック」
- 価値の画面に、お金の内訳の図と1店あたりの回収
- 回帰が学んだ行事の効き方（弁当 ×1.27）と、作る数の式の行事の倍率（`params.eventFactor` 1.15）がそろっていない。どちらに合わせるかを決める
- 画面Bで手入力した残り数を、同じ夜の比較にも使う
- スクリーンショットを撮り直す（`screenshots/` は PR #25 のもの）

## ファイル / Files

`js/params.js`（数字）、`js/engine.js`（計算、±Nの足し算）、`js/mock.js`（模擬データとデモの場面）、`js/ff-items.js`・`js/data.js`・`js/model.js`・`js/rules.js`（回帰）、`js/replay.js`（12週の再現）、`js/i18n.js`（日英）、`js/app.js`（画面と台本）、`tests/`。
