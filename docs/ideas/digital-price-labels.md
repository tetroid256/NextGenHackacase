# Idea: digital price labels that update every few minutes / アイデア：数分ごとに更新される電子棚札

Status: **for team discussion** (12 Dec 2026). Case numbers are from `docs/case/` and cite the exhibit; everything else is our assumption.
状態：**チームで検討中**（2026年12月12日）。ケースの数字は `docs/case/` から引用し、Exhibit番号を書いています。それ以外は私たちの仮定です。

- [English](#english)
- [日本語](#日本語)

---

## English

### Short answer

Good idea, but for **year 3, not the pilot**. In the pilot, keep the tablet and printed batch labels, and change prices at 2–3 fixed times. On Day 2, **show** a digital label on screen in the prototype.

### What is good about it

- No more sticker work, which helps us stay under the 30-minute limit.
- It looks great in a demo, because the judges can see the price change.
- It suits peak prices: a price can go up without anyone printing new labels.

### Why it is risky in the pilot

1. **Cost.** Electronic shelf labels cost **¥6–10m per store** (Exh. 8). Five pilot stores would cost **¥30–50m**. The pilot is unpaid, and the best possible contract afterwards is **¥15m** (Exh. 8).
2. **The data isn't there.** Yamabuki's tills (2017) record **sales only, with no live stock** (Exh. 5). Every shelf price has to match the till, and IT says the data doesn't exist yet.
3. **Labels and batches don't line up.** A digital label belongs to a shelf spot, not a batch. Karaage cooked at 3 p.m. and karaage cooked at 6 p.m. share one spot but should get different prices. Printed batch labels handle that; one digital label can't.
4. **Trust.** A price that changes every few minutes, and sometimes goes up, can feel like surge pricing. 27% of shoppers (39% of over-65s) already say a separate surplus brand would make the store seem less fresh (Exh. 3), so frequent changes are a risk too.

### Suggested plan

| When | What |
|---|---|
| Pilot (12 weeks, 5 stores) | Tablet plus printed batch labels. Prices change at **2–3 fixed times** (for example 6, 7 and 8 p.m.), not continuously. Shoppers can learn a schedule like that, and we can measure it. |
| Year 3 | Works with digital labels in stores that already have them or that the chain pays for. **We sell the software, not the hardware**: our system sends prices to the label maker's system. |
| Day 2 prototype | A digital label **on screen** that updates as the simulator runs. We get the "wow" for the UX score without the hardware cost. |

### If a judge asks "Why not digital labels now?"

> "They cost ¥6–10 million per store, more than the whole pilot contract, and one label can't tell a 3 p.m. batch from a 6 p.m. batch. So we start with printed batch labels and connect to digital labels in year 3, when the chain already has them. We sell the software, not the hardware."

### Decide as a team

- [ ] Agree: digital labels in year 3, not in the pilot?
- [ ] Price changes at fixed times in the pilot: which times?
- [ ] Show a digital label on screen in the Day 2 prototype?

---

## 日本語

### 結論

良いアイデアですが、**パイロットではなく3年目**に入れるのがおすすめです。パイロットではタブレットと印刷のバッチラベルを使い、価格は決まった時刻に2〜3回だけ変えます。2日目のプロトタイプでは、電子棚札を**画面上で見せます**。

### 良い点

- シール貼りの作業がなくなり、1日30分以内の条件を守りやすくなる。
- デモで映える。審査員が価格の変化を目で見られる。
- ピーク時の値上げに合っている。ラベルを印刷し直さなくても価格を上げられる。

### パイロットでは危ない理由

1. **費用。** 電子棚札は**1店600〜1,000万円**（Exh. 8）。パイロット5店で**3,000〜5,000万円**になります。パイロットは無償で、その後の契約も最大**1,500万円**です（Exh. 8）。
2. **データがない。** 山吹のレジ（2017年）は**売上だけで、リアルタイム在庫がありません**（Exh. 5）。棚の価格はレジと一致させる必要がありますが、IT部門はそのデータがまだないと言っています。
3. **ラベルとバッチが合わない。** 電子棚札は棚の場所ごとに1枚で、バッチごとではありません。15時に作った唐揚げと18時に作った唐揚げは同じ場所に並びますが、本来は違う価格にすべきです。印刷のバッチラベルならできますが、1枚の電子棚札ではできません。
4. **信頼。** 数分ごとに変わり、ときには上がる価格は「便乗値上げ」に見えるおそれがあります。すでに27%（65歳以上では39%）が「余剰品の別ブランドがあると、店の鮮度が落ちて見える」と答えています（Exh. 3）。頻繁な価格変更も同じリスクがあります。

### 提案

| 時期 | 内容 |
|---|---|
| パイロット（12週間・5店） | タブレット＋印刷のバッチラベル。価格は**決まった時刻に2〜3回**（例：18時・19時・20時）だけ変え、常に変え続けることはしない。客が覚えやすく、効果も測りやすい。 |
| 3年目 | すでに電子棚札がある店や、チェーンが費用を出す店で連携する。**売るのはソフトで、機械は売らない**。私たちのシステムが、棚札メーカーのシステムに価格を送る。 |
| 2日目のプロトタイプ | シミュレーターに合わせて変わる電子棚札を**画面上に**表示する。機械の費用なしで、UXの評価で「おっ」と思わせる。 |

### 審査員に「なぜ今すぐ電子棚札にしないのか」と聞かれたら

> 「電子棚札は1店600〜1,000万円で、パイロットの契約全体より高く、1枚の棚札では15時のバッチと18時のバッチを区別できません。だから印刷のバッチラベルから始め、チェーンが棚札を導入している3年目に連携します。売るのはソフトで、機械は売りません。」

### チームで決めること

- [ ] 電子棚札はパイロットではなく3年目にする、でよいか
- [ ] パイロットで価格を変える時刻はいつにするか
- [ ] 2日目のプロトタイプで電子棚札を画面上に見せるか
