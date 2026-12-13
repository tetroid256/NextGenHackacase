# app/ — Day 2 demos / 2日目のデモ

Each team member builds their own demo for the in-team competition (`docs/day2/agent-brief.md`). This file sets the folder and branch rules so the four demos never collide.
メンバーそれぞれが、チーム内のデモ・コンペ（`docs/day2/agent-brief.md`）に出すデモを1つずつ作ります。4つのデモがぶつからないように、フォルダとブランチの決まりをここに置きます。

---

## 日本語

### 1. エントリーの名前（ID）

名前は役割で決めます（チームの資料には個人名を書かない決まりのため）。

| ID | だれのデモ |
|---|---|
| `business` | Business 担当 |
| `marketing` | Marketing 担当 |
| `tech1` | Technical 担当 1 |
| `tech2` | Technical 担当 2 |

デモの表示名（アプリの名前）は自由です。各デモの README に書きます。IDは英小文字だけで、変えません。

### 2. フォルダ

```text
app/
  README.md            このファイル（決まり）
  demos/
    business/          Business 担当のデモ（中身はすべてここ）
    marketing/
    tech1/
    tech2/
  final/               コンペの後、仕上げる1つのデモ（審査が終わってから作る）
```

- 自分のデモに関するものは、**すべて自分のフォルダの中**に置く：コード、`package.json`、テスト、模擬データ、画像、`README.md`、スクリーンショット（`screenshots/`）。
- **ほかの人のフォルダは書き換えない。**良い部品は、自分のフォルダにコピーして使う（どこから持ってきたかを README に書く）。
- 共通のフォルダ（`app/shared/` など）は作らない。デモどうしが互いに依存しないようにする。
- 各デモは単独で動く：`app/demos/<ID>/` で `npm install` → `npm run dev`。ビルドの出力（`dist/`）と `node_modules/` はコミットしない（ルートの `.gitignore` で除外済み）。
- Vite を使うなら `base: './'` と `#` の画面切り替えにする（どこに置いても、1つのHTMLファイルにしても動くように）。
- `docs/` を変えたいときは、デモとは別のブランチと PR にする。

### 3. ブランチ

| ブランチ | 使い方 |
|---|---|
| `demo/<ID>` | 自分のデモの作業用（例：`demo/tech1`）。基本はこれ1本 |
| `demo/<ID>-<内容>` | 試したいことを分けたいときだけ（例：`demo/tech1-replay`）。終わったら `demo/<ID>` に入れて消す |
| `final-<内容>` | コンペの後、`app/final/` を仕上げる作業（例：`final-screen-b`） |

- **`demo/tech1` と `demo/tech1/replay` のように、スラッシュで区切った枝は作れません**（Git の仕組み上、同じ名前の枝とぶつかる）。分けるときは `-` でつなぐ。
- `main` から切る：`git switch -c demo/<ID> origin/main`。
- コミットの先頭に `[<ID>]` を付ける（例：`[tech1] Add the 18:30 count screen`）。

### 4. main へのマージ

- `demo/<ID>` から `main` への PR で入れる。**変更が自分のフォルダ（`app/demos/<ID>/`）の中だけなら、自分でマージしてよい。**
- 自分のフォルダの外（`docs/`、ルートのファイル、ほかの人のフォルダ）に触れる変更は、もう1人に見てもらってからマージする。
- 審査の前に、全員のデモを `main` に入れておく（審査は `main` の状態で行う）。
- コンペの締め切りの時刻は、チームで決めて `docs/day2/README.md` に書く。

### 5. 各デモの README（`app/demos/<ID>/README.md`）

`docs/day2/agent-brief.md` §4 の8項目（スタンスと見せどころ、構想、機能、構造、特徴、1日目の質問への答え、デモの流れ、起動とテストの方法）を書く。冒頭に、デモの表示名と、公開したURL（あれば）を書く。

---

## English

### 1. Entry IDs

Role-based, because team docs carry no personal names: `business`, `marketing`, `tech1`, `tech2`. The demo's display name is free and goes in its README. IDs are lowercase and fixed.

### 2. Folders

`app/demos/<ID>/` holds everything for that demo (code, `package.json`, tests, mock data, images, `README.md`, `screenshots/`). Never edit someone else's folder; copy parts into yours and credit the source in your README. No shared folder, so demos never depend on each other. Each demo runs alone (`npm install`, `npm run dev` inside its folder); `dist/` and `node_modules/` are ignored by the root `.gitignore`. With Vite, use `base: './'` and hash routing. `app/final/` is created after judging for the one demo we polish. Changes to `docs/` go on a separate branch and PR.

### 3. Branches

`demo/<ID>` is your working branch (e.g. `demo/tech1`). For a side experiment use `demo/<ID>-<topic>` (e.g. `demo/tech1-replay`), then fold it back and delete it. **Git cannot hold both `demo/tech1` and `demo/tech1/replay`**, so join with `-`, not `/`. After judging, use `final-<topic>` for work on `app/final/`. Branch from `origin/main`; prefix commits with `[<ID>]`.

### 4. Merging to main

Open a PR from `demo/<ID>` to `main`. If it only touches `app/demos/<ID>/`, you may merge it yourself; anything outside your folder needs one other member's review. All demos must be on `main` before judging. The team sets the competition deadline in `docs/day2/README.md`.

### 5. Each demo's README

The eight items from `docs/day2/agent-brief.md` §4, plus the display name and a public URL if any.
