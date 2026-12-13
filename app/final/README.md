# FreshFlow — final demo / 最終版デモ

**Live (GitHub Pages):** [入口 / Start](https://tetroid256.github.io/NextGenHackacase/app/final/) · [店のアプリ / Store app](https://tetroid256.github.io/NextGenHackacase/app/final/store/) ([English](https://tetroid256.github.io/NextGenHackacase/app/final/store/?lang=en)) · [発表用 / Pitch](https://tetroid256.github.io/NextGenHackacase/app/final/pitch/) ([English](https://tetroid256.github.io/NextGenHackacase/app/final/pitch/?lang=en)) · [テスト / Tests](https://tetroid256.github.io/NextGenHackacase/app/final/tests/)

| 明日の計画 / Tomorrow's plan | 18:30の値引き / 18:30 markdowns |
|---|---|
| ![plan](pitch/deck/plan.gif) | ![markdowns](pitch/deck/count.gif) |

`app/final/` has two parts that share the same calculations and data (`js/`):
`app/final/` は、同じ計算とデータ（`js/`）を使う2つの部分に分かれています。

| | 店のアプリ `store/` | 発表用 `pitch/` |
|---|---|---|
| だれのため | 惣菜チーフと夜の担当（実際に使う道具） | 審査員（発表で見せる資料） |
| 中身 | 明日の計画（理由の1タップ、製造指示書の印刷）、18:30と20:00の値引き（シールの印刷）、閉店の記録 | 課題、解決の流れ、店のアプリの実演（端末の枠の中に本物を表示）、同じ夜を2回、12週、学んだルール、価値とビジネスモデル、前提と出典 |
| 入っていないもの | 台本、1日目の質問の札、比較、価値の計算 | 店の操作そのもの（枠の中の店のアプリで行う） |
| 保存 | この端末に保存（localStorage）。「データを初期状態に戻す」で消える | 保存しない |

- 入口：`index.html`（2つへのリンク）。どちらもファイルを開くだけで動き、通信は要りません。英語は `?lang=en`。
- 発表用ページの操作：→ / ← で進む・戻る、R で最初から、▶ で自動再生。アプリの手順では、店のアプリを `#/plan?embed=1&preset=s1` のように開いています（`embed=1` のときは保存しない）。
- テスト：`tests/index.html`（22件）。

The store app is a plain working tool (no script, no judge notes); the pitch pages show it inside device frames and add the problem, comparisons, value, business model and assumptions.

---

## 中身 / What is in it

| 部品 | 出どころ | 状態 |
|---|---|---|
| 画面A〜B、同じ夜を2回、ルール帳、価値、日英、→キーの台本、計算のレシート | tetroid | そのまま |
| ±5 ボタン（足していく形：+5を2回で+10） | cheukman-yang の案を PR #25 で直したもの | 「提案に戻す」と、テストを追加 |
| ▶ 80秒デモ、12週の証明（ケースに合わせた再現とグラフ） | shun-meme（PR #25 経由） | 台本の位置を「同じ夜」の直後に移動 |
| 73,000行の重回帰、学習に使っていない週での外れ方（27.9% → 19.5% → 13.5%）、学習曲線 | jasonpats（`data.js`、`model.js`） | ルール帳に追加。レシートの「過去◯回の雨の日から学習」も回帰の数字 |
| 理由のチップの目安（例：地域の行事 目安 +10個） | cheukman-yang の案 | 成績表から計算 |
| 昨日の売上を取り消し線で並べる表示 | cheukman-yang の案 | レシートに追加 |

## 発表用ページの台本 / Pitch script (13 steps)

1 課題 → 2 解決の流れ → 3 店のアプリ：明日の計画 → 4 チーフが運動会で48に → 5 予報より強い雨で20%引き（S1） → 6 予報どおりなら値引きなし（S2） → 7〜9 同じ夜を2回（12パック → 0） → 10 12週・5店 → 11 学んだルール → 12 価値とビジネスモデル → 13 前提と出典。3〜6 は店のアプリそのものを端末の枠の中に表示します。

## 監査の直し / Audit fixes done

- 言語の切り替えが、ファイルとして開いたとき（`file://`）でも止まらない
- 過去の夜で実際の天気を二重に掛けていたのを直した
- 「最初に戻す」で、スライダーと「1日目の質問」の表示も初期化する

## 次にやること / Next

- 料理名を押すと根拠が開く画面の拡張（jasonpats の `item.js` の8週グラフ）
- 回帰が学んだ行事の効き方（弁当 ×1.27）と、作る数の式の行事の倍率（`params.eventFactor` 1.15）をそろえる
- 店のアプリの「閉店の記録」を、次の日の提案と理由の成績に実際につなぐ（今は記録と表示まで）
- スクリーンショットを撮り直す（`screenshots/` は PR #25 のもの）

## ファイル / Files

```text
index.html          入口（店のアプリ／発表用）
store/              店のアプリ：index.html, app.js, strings.js, store.css
pitch/              発表用：index.html, app.js, strings.js, pitch.css
js/                 共通：params.js（数字）, engine.js（計算）, mock.js（模擬データ）, ff-items.js・data.js・model.js・rules.js（回帰）, replay.js（12週）, i18n.js（日英）
css/style.css       共通の見た目
tests/              計算のテスト（22件）
```
