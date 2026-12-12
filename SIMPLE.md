# 🍱 FreshFlow in 2 minutes / 2分でわかるFreshFlow

The simplest explanation of our idea: what we do, what we suggest, a real-day example, and every number with its source. If you read only one file, read this. You've got this! 💪
いちばん簡単な説明です。1つだけ読むなら、これを読んでください。がんばろう！💪

[English below](#english)

---

## 日本語

### 🆕 最新の変更（12月12日 16:15時点）

- ⭐ プロダクト（5枚目）：「チーフが提案を変えた理由を1タップで記録」が一番の売り
- 🏷️ 夜の値引き：残りの量・売れ方・**当日の天気**で決める。式は `docs/ideas/markdown-logic.md`
- 💰 ビジネスモデル（4枚目）：支払い意欲の証拠、**¥4万と¥6万の価格テスト**、成長の3つの道、ワークショップの型（置き換える × サブスク）
- 🔄 戦略（6枚目）：**フライホイール（データ）と最初のひと押し**
- 📈 財務（8枚目）：店が半分でも大丈夫。**新しい店すべてにCAC20万円かかっても2年目は+1,000万円**
- ✅ 実行（9枚目）：KPIの測り方と、続ける／やめるの基準
- 🍱 予約の目標は**5%→2%**（1店1日約26件）。予約分も普通の棚に並べるので、受け渡しの作業なし

### 😱 問題
スーパー「山吹」の惣菜売場は、**勘で作るので作りすぎます。**
夜に残りを「半額」にして、それでも売れない分は**捨てています。**
値引きと廃棄で**年20億円**の損。会社の利益の2倍以上です。

### 💡 私たちの答え
**FreshFlowは、惣菜を「明日いくつ作るか」を教えます。**
それでも残った分には、値引きを提案します。**通常価格より高くはしません。**

### ✅ なぜうまくいくのか
**作らなければ、捨てることもありません。** お金はそこにあります。

### 🧪 まず何をするか（パイロット）
- 山吹の**5店**で**12週間**、作業は**1日30分以内**
- タブレット1台：作る数の提案と、残った分の値引き

### 🏪 実際の使われ方：豊中店のある1日（例）

数字はイメージのための例です。

> 🍱 **ポイント：** 弁当は**その日に作って、その日に売ります**（翌日には売れません）。前の日の夕方に決めるのは「**いくつ作るか**」という計画だけです（ケースp.5）。だから、作る前の計画を正しくするのが一番効きます。

**前の日の夕方 17:00：作る数を決める（約10分）**
惣菜チーフがキッチンのタブレットを開きます。画面にはこう出ます：
> 明日の唐揚げ：**40パック**（いつもは55）
> 理由：明日は雨の予報 ・ 先週の雨の日は12パック残った ・ 予約が6パック入っている

チーフは「明日は近くの小学校で運動会がある」と知っているので、**45**に変えて「イベント」をタップ。AIはこの理由を覚えて、次から使います。**最後に決めるのはチーフです。**

**当日 〜14:00：お客さんが予約する**
レジのレシートや棚にQRコード。お客さんはスマホで読み取り、明日の弁当を**通常価格で**予約します（アプリのインストールは不要）。予約は今夜の計画に自動で入ります。予約分も**普通の棚に普通に並べます**（専用の受取棚や受け渡しはありません）。予約は「作る数を決めるデータ」です。

**当日 18:30：残りを数える（約5分）**
担当者が、よく売れる上位10品目の残りをタブレットに入力します。

**当日 19:00〜21:00：残った分に値段をつける（約10分）**
タブレットが提案します：
> 唐揚げ 残り8パック → **20%引き**（いまの売れ方と、夕方から雨が降ってきたことを考えて。少し早めに値引き）
> 寿司 残り3パック → **値引きなし**（もうすぐ売り切れる）

☔ **天気は2回使います：** 前の日は「天気予報」で作る数を決め、当日の夜は「実際の天気」で値段を調整します。予報が外れても、夜の値付けで取り戻せます。

ボタン1つでシールを印刷して貼るだけ。50%引きより下げず、**通常価格より高くはしません。**

**閉店：捨てた分を記録する（約5分）**
捨てた量をタブレットで1タップ記録。明日の「作る数」の提案がもっと正確になります。

**次の朝：店長と本部が見る**
ダッシュボードに「昨日の廃棄 −2.1kg、値引き −¥4,800」のように表示。FreshFlowを使っていない**対照店**と比べるので、本当に効果があるかがわかります。

### 🧮 AIはどうやって「作る数」を決めるの？

**① 基本：直近4週の同じ曜日の平均。** 土曜日は他の土曜日と似ています。「前の日」だと、静かな金曜日のせいで忙しい土曜日に作る数が少なくなってしまいます。

**② 調整する：**
- ☔ 天気：雨の予報 → 客が減る → 少なめに
- 🎉 イベント：近くで運動会 → 多めに（チーフが入力）
- 📈 最近の傾向：ここ数日いつもより忙しい → 少し多めに
- 📅 去年の同じ日：お盆や正月は特別（チーフもすでに去年の売上を使っています、ケースp.5）
- 📱 予約：6個予約あり → **少なくとも6個は作る**。ただし予約した客の多くはもともと棚で買っていた客なので、全部は足さない（二重に数えない）

**③ 大事なコツ：半額で売れた分は「本当の需要」と数えない。** 15個売れても、そのうち10個が夜の半額なら、定価で必要だったのは5〜10個くらい。全部を需要と数えると、また作りすぎます（スライド3のループ）。だからFreshFlowは、**値引きでやっと売れた分を「作りすぎのサイン」**として扱います。

**式（2日目のプロトタイプでも使う）：**
> **いつもの見込み ＝（直近4週の同じ曜日の平均。定価で売れた分を重く数える）× 天気 × イベント**
> **明日の数 ＝ max（予約数、いつもの見込み ＋ 予約数 × 新しい客の割合）→ チーフが調整**

新しい客の割合は、予約した客のうち、ふだんは買っていなかった客の割合です。最初は**3割と仮定**し、パイロットで測って直します。

**例：** 直近4回の土曜日の唐揚げ平均50個、雨の予報（×0.85）→ 約42.5個。予約3個のうち新しい客の分（3割）約1個を足して**43個**。予約3個より多いので、予約分は足ります。チーフが確認して決定。

**データはある？** あります。パイロットでは品目ごと・日ごとの売上と値引きの12か月分がもらえます（Exh. 9）。ないのは日中のリアルタイム在庫だけ。だから18:30に残りを手で数えます。

### ⭐ いちばんの売り：チーフの「なぜ変えたか」を集める

AIの予測と値引きは、他社（大手）もやっています。私たちの違いは、**チーフがAIの提案を変えるたびに、1タップで理由を記録すること**（例：近くで特売、地域のイベント、調理の人が休み、材料が余っている、その他）。
経験のあるチーフ（廃棄3.2%）の判断が、他の店（6.3%）にも届きます。他社は「AIの理由を見せる」。私たちは「**人の理由を集める**」。これが真似されにくい資産です。詳しく：`docs/frameworks.md` §10

### 🏷️ 値引き率はどう決めるの？（チームの提案）

候補（0・20・30・50%）ごとに「閉店までにいくら入るか」を計算して、一番多いものを選びます。残りが売れる見込みより少なければ、自動的に**値引きなし**。50%引きは最後の60分だけ。詳しい式と例：`docs/ideas/markdown-logic.md`

### 😩➡️😊 使う前と後

**ひとことで：チーフの「勘とスプレッドシート」を、AIの提案に置き換えます。でも決めるのはチーフです。** 🧑‍🍳

| | 😩 今まで | 😊 FreshFlowを使うと |
|---|---|---|
| 📋 作る数 | チーフの勘とスプレッドシート | 売上・天気・イベント・予約からAIが提案 → チーフが決める |
| 🏷️ 夜の値引き | 1人が勘で「半額」シール | AIが品目ごとに提案、ボタン1つで印刷 |
| ⏱️ 作業時間 | 値引きだけで50〜70分 | 全部で30分以内 |
| 🗑️ 捨てる量 | わからない（月ごと・部門ごとだけ） | 品目ごとに毎日わかる |
| 🛒 お客さん | 半額を待って夜8時に来る | 夕方6時に通常価格で予約できる |
| 💴 お店のお金 | 値引き＋廃棄で毎年20億円の損 | 1店あたり年約260万円の得 |
| 🌍 地球 | 食べられる食品を焼却 | 作りすぎが減り、捨てる量も減る |

### 🗂️ 商品マスター（元の値段のデータベース）

AIは必ず「元の値段」から計算します。そのための表が**商品マスター**です（例）：

| 商品 | 通常価格 | 原価（約52%） | 売れる期限 |
|---|---|---|---|
| 唐揚げ弁当 | ¥398 | ¥207 | 当日 |
| 寿司パック | ¥598 | ¥311 | 当日 |

ゼロから作る必要はありません。山吹のレジがすでに全商品の通常価格を知っています。原価は惣菜の粗利48%（Exh. 7）から計算。値段は例です。2日目のプロトタイプでは、この表を模擬データで作り、シミュレーターに「雨」スイッチを付けます。

### 🏆 審査カードでの点の取り方（6項目×5点＝30点）

公式の1日目審査カードの「5点」の条件と、私たちのデッキのどこで答えているか：

| 項目 | 5点の条件（要約） | 私たちの答え（スライド） |
|---|---|---|
| 01 問題と市場 | ケースの証拠で市場規模を出し、なぜこの層が見過ごされているか説明 | 20億円の損、3.2%対6.3%、関西約2,900店・約130億円、大手向けツールは地方チェーンに合わない（2・3枚目） |
| 02 プロダクト | 機能がどうつながり、使う人と払う人の両方に価値があるか | 計画→予約→値付け→記録のループ。チーフは30分以内、会社は1店年約260万円（5枚目） |
| 03 ビジネスモデル | 価値と支払い意欲の証拠、**価格の仮説をテストする** | 月5万円、同類ツールは月4〜8万円、価値は約4倍。**パイロット後に¥4万と¥6万を試す**（4枚目） |
| 04 商業戦略 | 獲得・提供・拡大をケースの証拠で。パートナー依存も | Next Table→山吹85店→他の地方チェーン。配送はパートナー（6枚目） |
| 05 財務 | ユニットエコノミクス・3年計画・資金がつながり、**主要な仮定がどう影響するか** | 売上の式、LTV÷CAC約7.5倍、110店で黒字。**店舗数が半分なら？** → 2年目は500万円の赤字、3年目に黒字、シード4,000万円で足りる（8枚目） |
| 06 実行と効果 | 資源とリスク対策がマイルストーンにつながり、KPIが成長の判断に使われる | KPIの測り方（閉店時の計量を対照店と比較）。**続ける条件：廃棄15%以上減＋5店中5店が使い続ける**なら25店へ（9枚目） |

**真似されない理由（Q&A用）：** 誰も記録していないデータを持つから。作った数、チーフが計画を変えた理由、品目ごとの廃棄。

### 🎓 ワークショップの教えと、私たちの答え

**WS1：問題文の6つの部品**（だれが・いつ・何に困る・今どうしている・なぜ足りない・何を失う）
> **山吹の惣菜チーフ**は、**前の日の夕方**に明日の製造数を決めるとき、**作りすぎてしまいます**。今は**去年の売上・天気・勘をスプレッドシートで**使って決めていますが、**夕方6時にどの店に何が余っているか誰にもわからない**ので足りません。その結果、**値引きと廃棄で年20億円**、経験の浅いチーフの店は経験のあるチーフの**約2倍（6.3%対3.2%）**捨てています。

**本当に困っている証拠（WS1）：** すでに自分なりの対処（スプレッドシート、手で貼るシール）があること。講義いわく「対処法があるのが、本物の問題の証拠」。

**WS2：使う人と払う人**：使うのは惣菜チーフと担当者、払うのは山吹の本部。

**WS2：損益分岐点 ＝ 固定費 ÷（価格 − 1店あたりの変動費）**
> 5,500万円 ÷（60万円 − 10万円）＝ **110店**（8枚目のタイトルと同じ）

**WS2：「お客が半分でも続くか」** → はい。2年目の店舗数が半分（100店）なら500万円の赤字、3年目に黒字、シード4,000万円で足りる（8枚目）。

**WS2：17の型** → 置き換える × サブスク。お店はダイナミックプライシングを使い、2年目に能力を売る（需要データ）、3年目に二面プラットフォーム。全17の比較：`docs/ideas/business-model-types.md`

**WS2：フライホイールと最初のひと押し**（6枚目）→ 力は**データ**。店が増える → データが増える → 計画が良くなる → 節約が増える → 店が増える。最初のひと押しは、パイロット5店を私たちが手で導入すること。2日目のプロトタイプはこの「ひと押し」を見せます。

### 💰 お金
- 店は**月5万円**払います
- 店は年に約**260万円**得をします（払う額の約4倍）

### 🔢 覚える数字は3つだけ
1. **20億円**：惣菜の値引き＋廃棄の損（毎年）
2. **3.2%対6.3%**：経験のあるチーフは、他の人の半分しか捨てない。私たちはその技を全店に広げる
3. **月5万円**：店が払う額。得するのはその約4倍

### 📊 すべての数字と、その出どころ

数字は3種類だけです。**📄 ケースPDF（公式）**、**🎓 ワークショップ資料**、**🧮 私たちが決めた仮定**。仮定は、ケースの数字をもとに「控えめに」決めました。

#### 📄 ケースPDFの数字（公式・そのまま使う）

| 数字 | 意味 | 出典 |
|---|---|---|
| 85店 | 山吹の店舗数 | p.1 |
| 161.98億円 | 惣菜の年間売上 | Exh. 7 |
| 48% | 惣菜の粗利率（→原価は約52%） | Exh. 7 |
| 12.8億円 | 惣菜の値引き（もらえなかった売上） | Exh. 7 |
| 7.45億円 | 惣菜の廃棄（原価） | Exh. 7 |
| **約20億円** | 12.8億＋7.45億＝20.25億 | Exh. 7から計算 |
| 8.7億円 | 会社全体の営業利益（→損は利益の約2.3倍） | Exh. 6 |
| 3.5億円 | 廃棄物の処理費（会社全体） | Exh. 6 |
| **3.2%対6.3%** | 経験のあるチーフと他の人の廃棄率 | Exh. 5 |
| 50〜70分 | 夜の値引き作業の時間 | Exh. 5 |
| 12店中3店 | 2023年の値引き端末を使い続けた店 | Exh. 5 |
| 119kg | 1店1日あたりの食品廃棄 | Exh. 5 |
| 2,876トン | 年間の焼却量 | Exh. 5 |
| 約2,900店／約22,000店 | 関西／全国のスーパー | Exh. 2 |
| 月4〜8万円／店 | 需要予測ソフトの相場 | Exh. 8 |
| 6〜20万円 | 企業の顧客を1社取る費用（CAC） | Exh. 8 |
| 時給1,200〜1,600円 | パートの時給 | Exh. 8 |
| 3.2〜3.6% | 決済手数料 | Exh. 8 |
| 最大1,500万円 | Next Table 1年目の契約 | Exh. 8 |
| 5店・12週・1日30分 | パイロットの上限 | p.8 |
| 12か月分 | 品目ごと・日ごとの売上データ | Exh. 9 |
| 月6万円／35% | ForecastLabの価格／MottaiNowの手数料 | Exh. 10 |
| 5.53億円 | 店内ベーカリーの値引き＋廃棄 | Exh. 7 |
| +6.8% | 2025年の食品価格の上昇 | p.2 |

#### 🎓 ワークショップの決まり（考え方として使う）

| 決まり | 私たちの答え | 出典 |
|---|---|---|
| 売上 ＝ 客数 × 価格 × 頻度 | 店数 × 5万円 × 12か月 | WS2 |
| LTV ≥ CAC × 3 | 150万円 ÷ 20万円 ＝ 7.5倍 | WS2 |
| 損益分岐点 ＝ 固定費 ÷（価格 − 変動費） | 5,500万 ÷（60万 − 10万）＝ 110店 | WS2 |
| お客が半分でも続くか | 2年目500万円の赤字、3年目に黒字 | WS2 |
| （追加チェック）CACを全部入れても？ | 新しい175店 × 20万円 ＝ 3,500万円を足しても、2年目は+1,000万円 | WS2の考え方 |
| 17の型・フライホイール | 置き換える × サブスク、力はデータ | WS2 |
| 問題文の6つの部品、対処法＝本物の問題の証拠 | スプレッドシートと手貼りシール | WS1 |

#### 🧮 私たちが決めた仮定（と、決め方）

| 仮定 | 決め方 |
|---|---|
| **月5万円**／店 | 相場4〜8万円の中、ForecastLab（6万円）より安く。店の得は約4倍 |
| 廃棄 **−20%** | 経験のあるチーフはすでに半分（3.2%）。−20%はその差の半分にも届かない、控えめな目標 |
| 値引き **−15%、半分だけ数える** | 値引きが減っても一部は売れ残るかもしれないので、半分だけ得として数える |
| **25%** の共食い | 定価で買う人の一部が値引き品に移る分を差し引く。対照店で実際に測る |
| 時給 **1,400円** | ケースの1,200〜1,600円の真ん中 |
| 予約 **2%** | 1店1日約26個（惣菜売上は1日約52万円） |
| 手数料 **15%**（3年目） | MottaiNow（35%）よりずっと安く、店が乗り換えやすい |
| 1店あたり年 **10万円** の運営費、**3年**使い続ける | クラウドとサポートの見積もり／控えめな利用期間 |
| 店数 **25 → 200 → 400** | 25＝1,500万円 ÷ 60万円。200＝山吹85店＋他チェーン115店。400＝その倍 |
| シード **4,000万円** | 1年目の赤字2,500万円＋予備 |
| 雨 **×0.85** | 例としての数字。本番はデータから学ぶ |

#### 1店あたり年約260万円の計算（4枚目）
1. 捨てる惣菜の原価：7.45億 ÷ 85店 ＝ 約880万円 → **20%減で約175万円**
2. 値引き：12.8億 ÷ 85店 ＝ 約1,510万円 → 15%減＝約226万円 → **半分だけ数えて約113万円**
3. 処理費の削減：**約28万円**
4. 合計 約316万円 → **共食い25%を引いて約240万円**
5. 作業時間：1日30分 × 365日 × 時給1,400円 ＝ **約26万円**
6. **合計 約260万円**。料金は年60万円なので **約4倍**

### 🙋 審査員に難しいことを聞かれたら
> **「良い質問です。それはパイロットで、対照店と比べて測ります。」**

わからないことは、パイロットで測るために実験します。これは弱い答えではなく、正しい答えです。

### 💬 よくある質問と短い答え

| 質問 | 答え |
|---|---|
| AIはどうやって作る数を決めるの？ | 直近4週の同じ曜日の平均に、天気・イベント・予約を足し引き。半額で売れた分は需要と数えない。最後はチーフが決める。 |
| 他に良くなることは？ | 作る数が前の日の夕方に決まるので、材料（鶏肉・米・野菜）の発注も合わせられます。材料の無駄も減るおまけ。ケースに数字がないので、金額には入れていません。 |
| 予約が増えたら、店の作業も増えるのでは？ | 増えません。予約分も普通に作って普通の棚に並べるので、受取棚も受け渡しも、無断キャンセルの対応もありません。予約は「作る数を決めるデータ」です。売り切れていたら同じ値段の別の品を案内し、足りなかった数を記録して式を直します。オードブルや寿司桶などの大口の予約だけ、今までどおり前払いで取り置きます。 |
| 大手（バローやソフトバンクなど）と何が違う？ | 彼らはAIの理由を見せる。私たちはチーフの理由を1タップで集め、他の店に広げる。 |
| なぜ値上げしないの？ | 食品価格が上がり、客数も減っているから。通常価格より高くしません。 |
| 2023年の端末は失敗したのに、なぜうまくいく？ | 夜に1人で使うのではなく、夕方にチーフが計画で使うから。決めるのはチーフです。 |
| 本当に30分以内？ | パイロットは上位10品目だけ。始める前に2店で時間を測ります。 |
| 他の会社と何が違う？ | 他社は捨てる前の「残り」を売るだけ。私たちは「作る前」に動きます。 |
| 山吹以外にも売れる？ | 関西にスーパー約2,900店、全国に約22,000店。2年目から他のチェーンへ。 |

### 📚 もっと詳しく
1枚の計画 → `TEAM-AGREEMENT.md` ・ 思考法での点検 → `docs/frameworks.md` ・ 値引きの式 → `docs/ideas/markdown-logic.md` ・ 決めたことの記録 → `docs/progress.md` ・ スライド全文 → `docs/pitch-deck.md`

---

## English

### 🆕 Latest changes (12 Dec, 16:15)

- ⭐ Product (slide 5): "one tap records why the chief changed the suggestion" is our highlight
- 🏷️ Evening prices: based on what's left, sales pace and **today's weather**. Formula in `docs/ideas/markdown-logic.md`
- 💰 Business model (slide 4): willingness to pay, a **¥40k vs ¥60k price test**, 3 growth paths, the workshop type (Replace × Subscription)
- 🔄 Strategy (slide 6): **data flywheel and first push**
- 📈 Finance (slide 8): survives half the stores, and **FY2028 still makes +¥10m even if every new store costs the full ¥200k to win**
- ✅ Implementation (slide 9): how KPIs are measured, and a go/no-go rule
- 🍱 Pre-order target **5% → 2%** (about 26 a store a day); pre-ordered packs go on the normal shelf, so no handover work

### 😱 The problem
Yamabuki's supermarket delis **guess how much to cook, so they cook too much.**
At night, leftovers get "50% off" stickers, and what still doesn't sell is **thrown away.**
Discounts plus waste cost **¥2bn a year**. That's more than twice the company's profit.

### 💡 Our answer
**FreshFlow tells the deli how much to cook tomorrow.**
For anything still left over, it suggests a discount. **It never charges more than the normal price.**

### ✅ Why it works
**Food that isn't cooked can't be thrown away.** That's where the money is.

### 🧪 What we do first (the pilot)
- **5** Yamabuki stores, **12 weeks**, **30 minutes a day** or less
- One tablet: it suggests how much to cook, and discounts for leftovers

### 🏪 How it's really used: one day at the Toyonaka store (example)

The numbers are examples to make it concrete.

> 🍱 **Key point:** bento are **cooked and sold on the same day** (they can't be sold tomorrow). Only the **plan, how many to cook,** is made the evening before (case p.5). That's why getting the plan right, before anything is cooked, works best.

**The evening before, 5:00 p.m.: decide how much to cook (about 10 minutes)**
The deli chief opens the tablet in the kitchen. It shows:
> Karaage tomorrow: **40 packs** (usually 55)
> Why: rain is forecast · last rainy day, 12 packs were left · 6 packs are pre-ordered

The chief knows the local school has a sports day tomorrow, so they change it to **45** and tap "event". The AI remembers that reason for next time. **The chief always makes the final call.**

**The day itself, by 2:00 p.m.: shoppers pre-order**
A QR code is printed on receipts and shelves. Shoppers scan it with their phone and reserve tomorrow's bento **at the normal price** (no app to install). Pre-orders go straight into tonight's plan. Pre-ordered packs go **on the normal shelf like any other** (no pickup shelf, no handover). A pre-order is data that sets how much to cook.

**6:30 p.m.: count what's left (about 5 minutes)**
A worker types in how many of the top 10 items are left.

**7:00–9:00 p.m.: price what's left (about 10 minutes)**
The tablet suggests:
> Karaage, 8 packs left → **20% off** (today's sales pace, and it started raining at 4 p.m., so discount a little earlier)
> Sushi, 3 packs left → **no discount** (selling out soon anyway)

☔ **Weather is used twice:** the forecast decides how much to cook the evening before, and the real weather adjusts prices that evening. If the forecast was wrong, evening pricing catches it.

One button prints the stickers. Never below 50% off, and **never above the normal price.**

**Closing: record what was thrown away (about 5 minutes)**
One tap records what went in the bin. Tomorrow's cooking suggestion gets more accurate.

**Next morning: the manager and head office check**
The dashboard shows, for example, "Yesterday: −2.1 kg waste, −¥4,800 in discounts". It compares with **control stores** that don't use FreshFlow, so we know the effect is real.

### 🧮 How does the AI decide how much to cook?

**① Base: the average of the last 4 same weekdays.** A Saturday looks like other Saturdays. Using "the day before" would let a quiet Friday make us cook too little on a busy Saturday.

**② Adjust it:**
- ☔ Weather: rain forecast → fewer shoppers → cook less
- 🎉 Events: a school sports day nearby → cook more (the chief adds it)
- 📈 Recent trend: the last few days were busier than usual → a little more
- 📅 Last year, same date: holidays like Obon or New Year are different (chiefs already use last year's sales, case p.5)
- 📱 Pre-orders: 6 reserved → **cook at least 6**. But most people who pre-order used to buy from the shelf anyway, so don't add them all (no double counting)

**③ The key trick: don't count half-price sales as real demand.** If 15 sold but 10 of them were half price at night, the store really needed only about 5–10 at full price. Counting all 15 makes it cook too much again (the loop on slide 3). So FreshFlow treats food that **only sold because it was discounted as a sign of overcooking.**

**Formula (also used in the Day 2 prototype):**
> **Usual estimate = (average of the last 4 same weekdays, counting full-price sales more) × weather × event**
> **Tomorrow = max(pre-orders, usual estimate + pre-orders × share of new shoppers) → the chief adjusts**

The share of new shoppers is the share of people who pre-ordered but wouldn't normally have bought. We **assume 30%** at first and measure it in the pilot.

**Example:** the last 4 Saturdays averaged 50 karaage; rain is forecast (× 0.85) → about 42.5. Of 3 pre-orders, the new-shopper share (30%) adds about 1 → **43**. That is more than the 3 pre-orders, so they are covered. The chief checks and decides.

**Do we have the data?** Yes. The pilot gives 12 months of daily sales and markdowns per item (Exh. 9). The only thing missing is live stock during the day, which is why leftovers are counted by hand at 6:30 p.m.

### ⭐ Our highlight: collecting why chiefs change the plan

Big players already do AI forecasting and markdowns. Our difference: **every time a chief changes the AI's suggestion, one tap records why** (e.g. a nearby sale, a local event, a cook off sick, spare ingredients, other).
That spreads experienced chiefs' judgement (3.2% waste) to other stores (6.3%). Others **show the AI's reasons**; we **collect people's reasons**. That's the asset that's hard to copy. More: `docs/frameworks.md` §10

### 🏷️ How is the markdown rate chosen? (team proposal)

For each option (0 / 20 / 30 / 50%), compute how much money comes in by closing, and pick the largest. If less is left than we expect to sell, the answer is automatically **no discount**. 50% off only in the last 60 minutes. Full formula and examples: `docs/ideas/markdown-logic.md`

### 😩➡️😊 Before and after

**In one line: we replace the chief's gut feel and spreadsheet with AI suggestions. The chief still decides.** 🧑‍🍳

| | 😩 Today | 😊 With FreshFlow |
|---|---|---|
| 📋 How much to cook | The chief's gut feel and a spreadsheet | AI suggests from sales, weather, events and pre-orders → the chief decides |
| 🏷️ Evening discounts | One worker, "50% off" stickers by instinct | AI suggests per item, one button prints them |
| ⏱️ Staff time | 50–70 min on discounts alone | 30 min or less for everything |
| 🗑️ Waste | Unknown (only monthly, by department) | Known daily, item by item |
| 🛒 Shoppers | Wait until 8 p.m. for half price | Pre-order at 6 p.m. at the normal price |
| 💴 Store's money | ¥2bn lost a year on discounts + waste | About ¥2.6m saved per store a year |
| 🌍 Planet | Edible food gets burned | Less overcooking, less waste |

### 🗂️ Item master (the "original price" database)

The AI always starts from the normal price. That list is called the **item master** (example):

| Item | Normal price | Cost (≈52%) | Sells until |
|---|---|---|---|
| Karaage bento | ¥398 | ¥207 | Same day |
| Sushi pack | ¥598 | ¥311 | Same day |

We don't build it from scratch: Yamabuki's tills already know every item's normal price, and cost comes from the 48% deli margin (Exh. 7). Prices are examples. In the Day 2 prototype we fill it with simulated data and add a "rain" switch to the simulator.

### 🏆 How we score on the judging card (6 criteria × 5 points = 30)

What the official Day 1 judging card wants for 5 points, and where our deck answers it:

| Criterion | 5 points means (short) | Our answer (slide) |
|---|---|---|
| 01 Problem & market | A market estimate from case evidence, and why this segment is underserved | ¥2bn loss, 3.2% vs 6.3%, ~2,900 Kansai stores ≈ ¥13bn, big-chain tools don't fit regional chains (slides 2–3) |
| 02 Product & user value | How the functions work together, valuable to both user and customer | Plan → pre-order → price → learn loop; ≤30 min for the chief, ≈¥2.6m a year per store for the company (slide 5) |
| 03 Business model & pricing | Evidence of value and willingness to pay, and **tests a key pricing assumption** | ¥50k a month; similar tools charge ¥40–80k; value ≈4×. **After the pilot we test ¥40k vs ¥60k** (slide 4) |
| 04 Commercial strategy | Acquisition, delivery and expansion from case evidence, incl. partner dependencies | Next Table → all 85 Yamabuki stores → other regional chains; delivery through partners (slide 6) |
| 05 Financial viability | Unit economics, projections and funding reconcile, and **how a key assumption affects viability** | Sales formula, LTV ÷ CAC ≈ 7.5×, break-even at 110 stores. **Half the stores?** → −¥5m in year 2, break-even in year 3, the ¥40m seed still covers it (slide 8) |
| 06 Implementation & impact | Resources and risk fixes tied to milestones; KPI targets guide growth decisions | How KPIs are measured (closing weigh-in vs control stores). **Go/no-go: grow to 25 stores only if disposal falls 15%+ and 5 of 5 stores still use it** (slide 9) |

**Why no one can copy us (for Q&A):** we hold data nobody records today: how much was cooked, why chiefs changed the plan, and item-level waste.

### 🎓 What the workshops taught, and our answers

**WS1: a problem statement has 6 parts** (who, when, what hurts, what they do now, why it's not enough, what they lose)
> **A Yamabuki deli chief**, planning tomorrow's cooking **the evening before**, **cooks too much**. Today they use **last year's sales, the weather and gut feel in a spreadsheet**, but it isn't enough because **at 6 p.m. nobody knows which store has too much of what**. As a result, Yamabuki loses **¥2bn a year to markdowns and waste**, and less experienced chiefs throw away **about twice as much (6.3% vs 3.2%)**.

**Proof it's a burning need (WS1):** stores already cope in their own way (spreadsheets, hand-applied stickers). The lecture says a workaround is the proof of a real problem.

**WS2: user vs payer:** the deli chief and workers use it; Yamabuki head office pays.

**WS2: break-even = fixed costs ÷ (price − variable cost per store)**
> ¥55m ÷ (¥600k − ¥100k) = **110 stores** (matches slide 8's title)

**WS2: "Does it still work with half the customers?"** → Yes. With half the stores in year 2 (100), we lose ¥5m, break even in year 3, and the ¥40m seed covers it (slide 8).

**WS2: the 17 types** → Replace × Subscription. Stores use dynamic pricing; selling our capability (demand data) in year 2; two-sided platform in year 3. All 17 compared: `docs/ideas/business-model-types.md`

**WS2: flywheel and first push** (slide 6) → the power source is **data**. More stores → more data → better plans → bigger savings → more stores. The first push: we onboard the 5 pilot stores by hand. The Day 2 prototype shows this first push.

### 💰 The money
- Each store pays **¥50,000 a month**
- Each store saves about **¥2.6m a year** (about 4× what it pays)

### 🔢 Remember just 3 numbers
1. **¥2bn**: what deli discounts plus waste cost every year
2. **3.2% vs 6.3%**: experienced chiefs throw away half as much as others. We spread their know-how to every store
3. **¥50,000 a month**: what a store pays. It saves about 4× that

### 📊 Every number and where it comes from

There are only 3 kinds of numbers: **📄 the case PDF (official)**, **🎓 the workshop slides**, and **🧮 assumptions we set**. We set the assumptions cautiously, starting from the case numbers.

#### 📄 From the case PDF (official, used as is)

| Number | Meaning | Source |
|---|---|---|
| 85 stores | Yamabuki's store count | p.1 |
| ¥16,198m | Deli sales a year | Exh. 7 |
| 48% | Deli gross margin (→ cost is about 52%) | Exh. 7 |
| ¥1,280m | Deli markdowns (sales given up) | Exh. 7 |
| ¥745m | Deli food thrown away (at cost) | Exh. 7 |
| **≈ ¥2bn** | ¥1,280m + ¥745m = ¥2,025m | Calculated from Exh. 7 |
| ¥870m | Company operating profit (→ the loss is ≈ 2.3× profit) | Exh. 6 |
| ¥350m | Waste disposal fees (whole company) | Exh. 6 |
| **3.2% vs 6.3%** | Waste rate, experienced chiefs vs others | Exh. 5 |
| 50–70 min | Evening markdown work | Exh. 5 |
| 3 of 12 stores | Kept using the 2023 markdown device | Exh. 5 |
| 119 kg | Food waste per store per day | Exh. 5 |
| 2,876 t | Incinerated a year | Exh. 5 |
| ~2,900 / ~22,000 | Supermarkets in Kansai / Japan | Exh. 2 |
| ¥40–80k per store a month | Forecasting software price range | Exh. 8 |
| ¥60–200k | Cost to win one business client (CAC) | Exh. 8 |
| ¥1,200–1,600 an hour | Part-time wage | Exh. 8 |
| 3.2–3.6% | Payment fees | Exh. 8 |
| Up to ¥15m | Next Table year-one contract | Exh. 8 |
| 5 stores, 12 weeks, 30 min a day | Pilot limits | p.8 |
| 12 months | Daily item-level sales data | Exh. 9 |
| ¥60k / 35% | ForecastLab's price / MottaiNow's commission | Exh. 10 |
| ¥553m | In-store bakery markdowns + waste | Exh. 7 |
| +6.8% | Food price rise in 2025 | p.2 |

#### 🎓 Workshop rules (used as methods)

| Rule | Our answer | Source |
|---|---|---|
| Sales = customers × price × frequency | stores × ¥50k × 12 months | WS2 |
| LTV ≥ CAC × 3 | ¥1.5m ÷ ¥200k = 7.5× | WS2 |
| Break-even = fixed costs ÷ (price − variable cost) | ¥55m ÷ (¥600k − ¥100k) = 110 stores | WS2 |
| Still works with half the customers? | −¥5m in year 2, profit in year 3 | WS2 |
| (Extra check) What if we add full CAC? | 175 new stores × ¥200k = ¥35m; FY2028 still makes +¥10m | WS2 method |
| 17 types, flywheel | Replace × Subscription; power source: data | WS2 |
| 6-part problem statement; a workaround proves the problem | Spreadsheets and hand stickers | WS1 |

#### 🧮 Assumptions we set (and how)

| Assumption | How we chose it |
|---|---|
| **¥50k a month** per store | Inside the ¥40–80k range, cheaper than ForecastLab (¥60k). Stores get back about 4× |
| Waste **−20%** | Experienced chiefs already waste half (3.2%). −20% doesn't even close half that gap: a cautious target |
| Markdowns **−15%, counted at half** | Some food may still go unsold when markdowns drop, so we count only half as savings |
| **25%** cannibalisation | Some full-price buyers switch to discounted food; we subtract that. Control stores measure it |
| **¥1,400** an hour | Middle of the case's ¥1,200–1,600 |
| Pre-orders **2%** | About 26 a store a day (deli sales ≈ ¥522k a day) |
| **15%** take rate (year 3) | Far below MottaiNow's 35%, so stores have a reason to switch |
| **¥100k** a year to serve a store; stores stay **3 years** | Cloud + support estimate / a cautious lifetime |
| Stores **25 → 200 → 400** | 25 = ¥15m ÷ ¥600k. 200 = Yamabuki's 85 + 115 at other chains. 400 = double |
| **¥40m** seed | Year-one loss of ¥25m plus a buffer |
| Rain **× 0.85** | An example. The real system learns it from data |

#### How we get ≈ ¥2.6m per store a year (slide 4)
1. Food binned, at cost: ¥745m ÷ 85 stores ≈ ¥8.8m → **−20% ≈ ¥1.75m**
2. Markdowns: ¥1,280m ÷ 85 ≈ ¥15.1m → −15% ≈ ¥2.26m → **counted at half ≈ ¥1.13m**
3. Lower disposal fees: **≈ ¥0.28m**
4. Subtotal ≈ ¥3.16m → **minus 25% cannibalisation ≈ ¥2.4m**
5. Staff time: 30 min × 365 days × ¥1,400 an hour ≈ **¥0.26m**
6. **Total ≈ ¥2.6m.** The fee is ¥600k a year, so **about 4×**

### 🙋 If a judge asks something hard
> **"Good question. Our pilot measures exactly that, using control stores."**

What we don't know yet, the pilot is designed to measure. That's not a weak answer; it's the right one.

### 💬 Common questions, short answers

| Question | Answer |
|---|---|
| How does the AI decide the number? | The average of the last 4 same weekdays, adjusted for weather, events and pre-orders. Half-price sales don't count as demand. The chief makes the final call. |
| What else does it improve? | The cooking plan is set the evening before, so ingredient orders (chicken, rice, vegetables) can follow it. Less ingredient waste is a bonus. The case has no numbers for it, so we don't count it in the money. |
| Won't more pre-orders mean more work for the store? | No. Pre-ordered packs are cooked and shelved like any other, so there is no pickup shelf, no handover and no no-shows to handle. A pre-order is data that sets how much to cook. If an item has sold out, staff suggest another item at the same price, and the shortfall is logged to fix the formula. Only large orders (party platters, sushi tubs) are held for pickup and paid in advance, as stores already do. |
| How are you different from big players (e.g. Valor, SoftBank)? | They show the AI's reasons. We collect the chief's reasons with one tap and spread them to other stores. |
| Why not raise prices? | Food prices went up and customer numbers are falling. We never charge more than the normal price. |
| The 2023 device failed. Why will this work? | It's used for planning in the evening by the chief, not by one tired worker at night. The chief decides. |
| Is it really ≤30 minutes? | The pilot covers the top 10 items only, and we time the work in 2 stores before starting. |
| How are you different from others? | Others sell leftovers after the fact. We act before cooking. |
| Can you sell beyond Yamabuki? | About 2,900 supermarkets in Kansai and 22,000 in Japan. Other chains from year 2. |

### 📚 More detail
One-page plan → `TEAM-AGREEMENT.md` · Framework check → `docs/frameworks.md` · Markdown formula → `docs/ideas/markdown-logic.md` · Decision log → `docs/progress.md` · Full slide text → `docs/pitch-deck.md`
