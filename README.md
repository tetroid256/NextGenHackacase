# NextGen Hackacase 2026 — Case 02 "Beyond the Shelf"

関西のスーパー「山吹リテールHD」（架空）の食品ロス問題に取り組むスタートアップ提案と、2日目のプロトタイプの置き場です。

> **全部のまとめは [SIMPLE.md](SIMPLE.md)（日本語）。** Everything in one file: [SIMPLE.en.md](SIMPLE.en.md) (English).
>
> **まず [TEAM-AGREEMENT.md](TEAM-AGREEMENT.md) を読んでください（1枚・日英）。** 追いつくには [docs/progress.md](docs/progress.md)、スライド全文は [docs/pitch-deck.md](docs/pitch-deck.md)。
> Read [TEAM-AGREEMENT.md](TEAM-AGREEMENT.md) first. To catch up: [docs/progress.md](docs/progress.md). Full slide text: [docs/pitch-deck.md](docs/pitch-deck.md).

## ▶ デモを開く / Open the demo (GitHub Pages)

| | 日本語 | English |
|---|---|---|
| 入口 / Start | [app/final](https://tetroid256.github.io/NextGenHackacase/app/final/) | [app/final](https://tetroid256.github.io/NextGenHackacase/app/final/) |
| 店のアプリ / Store app | [明日の計画](https://tetroid256.github.io/NextGenHackacase/app/final/store/#/plan) ・ [値引き](https://tetroid256.github.io/NextGenHackacase/app/final/store/#/count) ・ [閉店の記録](https://tetroid256.github.io/NextGenHackacase/app/final/store/#/close) | [Plan](https://tetroid256.github.io/NextGenHackacase/app/final/store/?lang=en#/plan) · [Markdowns](https://tetroid256.github.io/NextGenHackacase/app/final/store/?lang=en#/count) · [Closing log](https://tetroid256.github.io/NextGenHackacase/app/final/store/?lang=en#/close) |
| デモの場面 S1 / Demo scene S1 | [チーフが48に](https://tetroid256.github.io/NextGenHackacase/app/final/store/#/plan?embed=1&preset=s1) ・ [予報より強い雨で20%引き](https://tetroid256.github.io/NextGenHackacase/app/final/store/#/count?embed=1&preset=count-s1) | [Chief sets 48](https://tetroid256.github.io/NextGenHackacase/app/final/store/?lang=en#/plan?embed=1&preset=s1) · [Heavier rain → 20% off](https://tetroid256.github.io/NextGenHackacase/app/final/store/?lang=en#/count?embed=1&preset=count-s1) |
| 発表用 / Pitch | [発表用ページ](https://tetroid256.github.io/NextGenHackacase/app/final/pitch/) | [Pitch pages](https://tetroid256.github.io/NextGenHackacase/app/final/pitch/?lang=en) |
| テスト / Tests | [計算のテスト（22件）](https://tetroid256.github.io/NextGenHackacase/app/final/tests/) | [Known-answer tests](https://tetroid256.github.io/NextGenHackacase/app/final/tests/) |

| 明日の計画（チーフ） / Tomorrow's plan | 18:30の値引き（夜の担当） / 18:30 markdowns |
|---|---|
| ![plan](app/final/pitch/deck/plan.gif) | ![markdowns](app/final/pitch/deck/count.gif) |

デモの場面のリンクは保存しない表示です。店のアプリは、自分で操作した内容をその端末に保存します。

発表スライド（3分・英語）：[`app/final/pitch/deck/FreshFlow-pitch.pptx`](app/final/pitch/deck/FreshFlow-pitch.pptx)。データはすべて模擬です。 / Pitch deck (3 min, English) in the same folder. All data is simulated.

## 方針（12月12日にチームで合意。詳しくは TEAM-AGREEMENT.md）

- 対象：惣菜売場。勘で作りすぎ、19時以降に1人の担当が勘で値引きしている（惣菜の値引き＋廃棄は年20億円）
- コア：夕方の製造計画（何個作るか）。残った分に値段をつける（通常価格〜50%引き。通常価格より上げない）＋ 定価での事前予約
- パイロット：山吹5店舗・12週間・店舗作業1日30分以内、対照店舗で定価売上への影響を測定
- 2年目以降：卸・農協の余剰、帰り便の活用、他チェーン展開。3年目：マルチチェーンのマーケットプレイス

## 構成

```
docs/
  case/          ケースPDF
  proposal/      提案デッキ（FreshFlow v1・v2 HTML。v2が最新）
  brainstorm/    付箋ブレストの写真
  brainstorm.md  チームのブレスト・まとめ（Docからの転記）
  context.md     全体の文脈まとめ（英語。ケース数値はPDFで確認済み）
  context.ja.md  同じ内容の日本語版
  pitch-deck.md  ピッチデッキの全文（日本語の要約つき）
  progress.md    進捗ログ：いつ何をなぜ決めたか（日英）
  open-issues.md 残っている課題のチェックリスト（日英）
  ideas/        検討中のアイデア（日英。例：電子棚札、値引き率を決める式、ピッチで話す導入後の姿）
  day2/         2日目の設計のたたき台（範囲・機能要件・型・計算・図。日英）
  review-notes.md ケースPDFとの照合メモ
  alternatives.md 別アプローチの敵対的検討と統合案
  problem-analysis.md / .ja.md 問題の洗い出しと本質（英語・日本語）
  counter-review.md / .ja.md 問題分析と解決策への敵対的検討（英語・日本語）
  frameworks.md / .ja.md 思考法（問題の見つけ方、4P/4C・STP・価格設定）での点検（英語・日本語）
app/             2日目のデモ。決まりは app/README.md
  demos/<ID>/   メンバーそれぞれのデモ（ID は各自が決める。おすすめは GitHub のユーザー名。ブランチは <ID>/demo がおすすめ）
  final/        コンペの後に仕上げる1つのデモ
```

## 関連リンク

- ケース02 日本語まとめ（Claude Docs）：https://claude.ai/artifact/1cVaYCfYiwfD6UeRery6Gc
- チームのブレスト・統合案（Claude Docs、英語・日本語タブ、常に最新）：https://claude.ai/artifact/WEfNto4W84hmb4DDVaqpHa
- 1日目ピッチデッキ（PowerPoint・PDFでダウンロード可）：https://claude.ai/artifact/4GAUgAWvWLCnLfjYuwqUnQ
