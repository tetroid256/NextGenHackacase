# app/ — Day 2 demos / 2日目のデモ

Each team member builds their own demo for the in-team competition (`docs/day2/agent-brief.md`). This file sets the folder and branch rules so the four demos never collide.
メンバーそれぞれが、チーム内のデモ・コンペ（`docs/day2/agent-brief.md`）に出すデモを1つずつ作ります。4つのデモがぶつからないように、フォルダとブランチの決まりをここに置きます。

---

## 日本語

### 1. エントリーの名前（ID）

ID は各自が決めます。**おすすめは自分の GitHub のユーザー名**です（今までのブランチ名 `<ユーザー名>/...` とそろうため）。強制はしません。条件は次の2つだけです。

- 英小文字・数字・`-` だけを使う
- ほかの人と重ならない（決めたら変えない）

デモの表示名（アプリの名前）は自由です。各デモの README に書きます。

### 2. フォルダ

```text
app/
  README.md            このファイル（決まり）
  demos/
    <ID>/              各自のデモ（中身はすべてここ。例：tetroid/）
  final/               コンペの後、仕上げる1つのデモ（審査が終わってから作る）
```

- 自分のデモに関するものは、**すべて自分のフォルダの中**に置く：コード、`package.json`、テスト、模擬データ、画像、`README.md`、スクリーンショット（`screenshots/`）。
- **ほかの人のフォルダは書き換えない。**良い部品は、自分のフォルダにコピーして使う（どこから持ってきたかを README に書く）。
- 共通のフォルダ（`app/shared/` など）は作らない。デモどうしが互いに依存しないようにする。
- 各デモは単独で動く：`app/demos/<ID>/` で `npm install` → `npm run dev`。ビルドの出力（`dist/`）と `node_modules/` はコミットしない（ルートの `.gitignore` で除外済み）。
- Vite を使うなら `base: './'` と `#` の画面切り替えにする（どこに置いても、1つのHTMLファイルにしても動くように）。
- `docs/` を変えたいときは、デモとは別のブランチと PR にする。

### 3. ブランチ

おすすめの形です（強制はしません）。今までと同じく、自分の名前の下に作ります。

| ブランチ | 使い方 |
|---|---|
| `<ID>/demo` | 自分のデモの作業用（例：`tetroid/demo`） |
| `<ID>/demo-<内容>` | 試したいことを分けたいときだけ（例：`tetroid/demo-replay`）。終わったら `<ID>/demo` に入れて消す |
| `final-<内容>` | コンペの後、`app/final/` を仕上げる作業（例：`final-screen-b`） |

- **`tetroid/demo` と `tetroid/demo/replay` のように、同じ名前の下にさらにスラッシュで区切った枝は作れません**（Git の仕組み上ぶつかる）。分けるときは `-` でつなぐ。
- `main` から切る：`git switch -c <ID>/demo origin/main`。
- コミットの先頭に `[<ID>]` を付けると、だれのデモの変更か分かりやすい（任意）。

### 4. main へのマージ

- 自分のデモのブランチから `main` への PR で入れる。**変更が自分のフォルダ（`app/demos/<ID>/`）の中だけなら、自分でマージしてよい。**
- 自分のフォルダの外（`docs/`、ルートのファイル、ほかの人のフォルダ）に触れる変更は、もう1人に見てもらってからマージする。
- 審査の前に、全員のデモを `main` に入れておく（審査は `main` の状態で行う）。
- コンペの締め切りの時刻は、チームで決めて `docs/day2/README.md` に書く。

### 5. 各デモの README（`app/demos/<ID>/README.md`）

`docs/day2/agent-brief.md` §4 の8項目（スタンスと見せどころ、構想、機能、構造、特徴、1日目の質問への答え、デモの流れ、起動とテストの方法）を書く。冒頭に、デモの表示名と、公開したURL（あれば）を書く。

---

## English

### 1. Entry IDs

Each member picks their own ID; **we suggest your GitHub username**, matching existing `<username>/...` branches. Not enforced: just lowercase letters, digits and `-`, unique, and fixed once chosen. The demo's display name is free and goes in its README.

### 2. Folders

`app/demos/<ID>/` holds everything for that demo (code, `package.json`, tests, mock data, images, `README.md`, `screenshots/`). Never edit someone else's folder; copy parts into yours and credit the source in your README. No shared folder, so demos never depend on each other. Each demo runs alone (`npm install`, `npm run dev` inside its folder); `dist/` and `node_modules/` are ignored by the root `.gitignore`. With Vite, use `base: './'` and hash routing. `app/final/` is created after judging for the one demo we polish. Changes to `docs/` go on a separate branch and PR.

### 3. Branches

Suggested, not enforced: `<ID>/demo` as your working branch (e.g. `tetroid/demo`); `<ID>/demo-<topic>` for a side experiment, then fold it back and delete it. **Git cannot hold both `tetroid/demo` and `tetroid/demo/replay`**, so join with `-`. After judging, `final-<topic>` for work on `app/final/`. Branch from `origin/main`; a `[<ID>]` commit prefix helps (optional).

### 4. Merging to main

Open a PR from your demo branch to `main`. If it only touches `app/demos/<ID>/`, you may merge it yourself; anything outside your folder needs one other member's review. All demos must be on `main` before judging. The team sets the competition deadline in `docs/day2/README.md`.

### 5. Each demo's README

The eight items from `docs/day2/agent-brief.md` §4, plus the display name and a public URL if any.
