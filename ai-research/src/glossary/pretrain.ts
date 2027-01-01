import type { Terms } from "./types";

export const terms = {
  pretraining: {
    home: "pretrain/data",
    term: { en: "pre-training", ja: "事前学習" },
    def: { en: "The first and longest training stage, where a model learns to predict the next token on a huge amount of text.", ja: "最初に行う、もっとも長い学習の段階です。モデルは大量の文章を使って、次のトークンを予測することを学びます。" },
  },
  languageIdentification: {
    home: "pretrain/data",
    term: { en: "language identification", ja: "言語判定" },
    def: { en: "Guessing which language a text is written in, usually with a small trained classifier.", ja: "文章が何語で書かれているかを推定することです。ふつうは、学習済みの小さな分類器を使います。" },
  },
  qualityFilter: {
    home: "pretrain/data",
    term: { en: "quality filter", ja: "品質フィルタ" },
    def: { en: "A rule or a model that decides which documents are good enough to train on.", ja: "どの文書が学習に使えるほど質がよいかを決める、ルールやモデルです。" },
  },
  deduplication: {
    home: "pretrain/data",
    term: { en: "deduplication", ja: "重複除去" },
    def: { en: "Removing copies and near copies of the same document from a dataset.", ja: "データセットから、同じ文書の写しや、ほぼ同じ文書を取り除くことです。" },
  },
  jaccardSimilarity: {
    home: "pretrain/data",
    term: { en: "Jaccard similarity", ja: "Jaccard係数" },
    def: { en: "The number of items two sets share, divided by the number of items in either set. 1 means the same set, 0 means nothing shared.", ja: "2つの集合に共通する要素の数を、どちらかに含まれる要素の数で割った値です。1なら同じ集合、0なら共通する要素がありません。" },
  },
  minHash: {
    home: "pretrain/data",
    term: { en: "MinHash", ja: "MinHash" },
    def: { en: "A fast estimate of the Jaccard similarity of two texts. It compares only the smallest hash of their pieces, under many different hash functions.", ja: "2つの文章のJaccard係数を、すばやく推定する方法です。たくさんのハッシュ関数それぞれで、断片のハッシュ値の最小値だけを比べます。" },
  },
  decontamination: {
    home: "pretrain/data",
    term: { en: "decontamination", ja: "汚染除去" },
    def: { en: "Removing test questions, and text copied from them, from the training data, so that the test still measures something new.", ja: "テストの問題や、それを写した文章を学習データから取り除くことです。こうしておけば、テストで本当に新しい問題を解く力を測れます。" },
  },
  benchmark: {
    home: "pretrain/data",
    term: { en: "benchmark", ja: "ベンチマーク" },
    def: { en: "A fixed, public set of test questions that everyone scores their models on, so that results from different teams can be compared.", ja: "問題が決まっていて公開されているテストで、だれもが同じ問題で自分のモデルを採点します。こうすることで、違うチームの結果を比べられます。" },
  },
  dataMixture: {
    home: "pretrain/data",
    term: { en: "data mixture", ja: "データの混合比" },
    def: { en: "The share of training tokens taken from each source, such as web pages, books, and code.", ja: "学習に使うトークンを、ウェブページ、本、コードなどの各ソースから、どんな割合で取るかを決めたものです。" },
  },
  sequencePacking: {
    home: "pretrain/data",
    term: { en: "sequence packing", ja: "シーケンスパッキング" },
    def: { en: "Joining documents end to end, with a special token between them, and cutting the stream into rows of the same length.", ja: "文書を特殊トークンで区切りながらつなげ、同じ長さの行に切り分けることです。" },
  },
  batch: {
    home: "pretrain/training",
    term: { en: "batch", ja: "バッチ" },
    def: { en: "The group of examples a model processes together in one training step.", ja: "1回の学習ステップで、モデルがまとめて処理する例の集まりです。" },
  },
  trainingStep: {
    home: "pretrain/training",
    term: { en: "training step", ja: "学習ステップ" },
    def: { en: "One update of the weights: run a batch through the model, measure the loss, compute the gradient, and change the weights once.", ja: "重みを1回更新することです。バッチをモデルに通して損失を測り、勾配を求めて、重みを1回変えます。" },
  },
  gradientAccumulation: {
    home: "pretrain/training",
    term: { en: "gradient accumulation", ja: "勾配累積" },
    def: { en: "Adding up the gradients of several small batches before one update, so a batch too big for memory can still be used.", ja: "いくつかの小さなバッチの勾配を足し合わせてから、1回だけ更新することです。これで、メモリに入りきらない大きなバッチも使えます。" },
  },
  weightDecay: {
    home: "pretrain/training",
    term: { en: "weight decay", ja: "重み減衰" },
    def: { en: "Shrinking every weight by a small fraction at each step, so a weight stays small unless the gradients keep pushing it away from 0.", ja: "ステップごとに、すべての重みをわずかな割合だけ小さくすることです。そのため、勾配が重みを0から遠ざけ続けない限り、重みは小さいままです。" },
  },
  adamW: {
    home: "pretrain/training",
    term: { en: "AdamW", ja: "AdamW" },
    def: { en: "Adam with weight decay applied directly to the weights, apart from the gradient step. Most LLMs are trained with it.", ja: "勾配による更新とは別に、重み減衰を重みに直接かけるようにしたAdamです。ほとんどのLLMはAdamWで学習します。" },
  },
  muon: {
    home: "pretrain/training",
    term: { en: "Muon", ja: "Muon" },
    def: { en: "An optimizer from 2024 for the weight matrices inside a network. It keeps the directions of each momentum update and makes every one of its stretches equal to 1.", ja: "2024年に提案された、ネットワーク内部の重み行列のためのオプティマイザです。モメンタムによる更新の向きは保持したまま、その伸び縮みの倍率をすべて1にそろえます。" },
  },
  warmup: {
    home: "pretrain/training",
    term: { en: "warmup", ja: "ウォームアップ" },
    def: { en: "Raising the learning rate from near 0 to its peak over the first steps of training.", ja: "学習の最初のステップのあいだに、学習率を0近くから最大値まで上げていくことです。" },
  },
  cosineDecay: {
    home: "pretrain/training",
    term: { en: "cosine decay", ja: "コサイン減衰" },
    def: { en: "Lowering the learning rate along half a cosine wave, slowly at first, then faster, then slowly again near the end.", ja: "学習率を、コサイン曲線の半分に沿って下げていくことです。最初はゆっくり、途中で速く、最後にまたゆっくり下がります。" },
  },
  checkpoint: {
    home: "pretrain/training",
    term: { en: "checkpoint", ja: "チェックポイント" },
    def: { en: "A saved copy of everything a run needs to continue: the weights, the optimizer's state, and the step number.", ja: "学習の続きに必要なものを、すべて保存したものです。中身は、重み、オプティマイザの状態、ステップ数です。" },
  },
  lossSpike: {
    home: "pretrain/stability",
    term: { en: "loss spike", ja: "損失スパイク" },
    def: { en: "A sudden jump of the training loss in the middle of a run. Some recover by themselves, some do not.", ja: "学習の途中で、損失が急に跳ね上がることです。自然に戻る場合もあれば、戻らない場合もあります。" },
  },
  divergence: {
    home: "pretrain/stability",
    term: { en: "divergence", ja: "発散" },
    def: { en: "When training breaks for good: the loss climbs and stays high, or becomes NaN (not a number).", ja: "学習が壊れて元に戻らなくなることです。損失が上がったまま下がらなくなったり、NaN（非数）になったりします。" },
  },
  gradientNorm: {
    home: "pretrain/stability",
    term: { en: "gradient norm", ja: "勾配ノルム" },
    def: { en: "The length of the whole gradient as one vector: the square root of the sum of the squares of all its numbers.", ja: "勾配全体を1本のベクトルとみなしたときの長さで、すべての成分の2乗の和の平方根です。" },
  },
  gradientClipping: {
    home: "pretrain/stability",
    term: { en: "gradient clipping", ja: "勾配クリッピング" },
    def: { en: "Shrinking the gradient to a maximum length before the update, whenever it is longer, without changing its direction.", ja: "勾配が上限より長いときに、向きを変えずに上限の長さまで縮めてから更新することです。" },
  },
  nan: {
    home: "pretrain/stability",
    term: { en: "NaN (not a number)", ja: "NaN（非数）" },
    def: { en: "The value a computer gives for a result that is not a number, such as 0 divided by 0. Any arithmetic with NaN gives NaN again.", ja: "0を0で割ったときのように、数にならない結果に対してコンピュータが返す値です。NaNを使った計算の結果は、またNaNになります。" },
  },
  fp16: {
    home: "pretrain/stability",
    term: { en: "float16 (fp16)", ja: "float16（fp16）" },
    def: { en: "The standard 16-bit floating-point format. It keeps about 3 decimal digits, and its largest number is 65,504.", ja: "標準的な16ビットの浮動小数点数の形式です。10進数で約3桁を保持し、表せる最大の数は65,504です。" },
  },
  overflow: {
    home: "pretrain/stability",
    term: { en: "overflow", ja: "オーバーフロー" },
    def: { en: "When a result is too large for its number format. A floating-point number then becomes infinity, which later steps often turn into NaN.", ja: "計算の結果が、その数の形式で表せる範囲より大きくなることです。浮動小数点数では無限大になり、その後の計算でNaNになることがよくあります。" },
  },
  qkNorm: {
    home: "pretrain/stability",
    term: { en: "QK-norm", ja: "QK正規化" },
    def: { en: "Applying layer normalization to the queries and the keys before attention compares them, so that attention logits cannot grow without limit.", ja: "アテンションでクエリとキーを比べる前に、それぞれにレイヤー正規化をかけることです。これで、アテンションのロジットが際限なく大きくなるのを防ぎます。" },
  },
  scalingLaw: {
    home: "pretrain/scaling-laws",
    term: { en: "scaling law", ja: "スケーリング則" },
    def: { en: "A formula that predicts a model's loss from the scale of its training: its number of parameters, its amount of data, or its compute.", ja: "学習の規模、つまりパラメータの数、データの量、計算量から、モデルの損失を予測する式です。" },
  },
  powerLaw: {
    home: "pretrain/scaling-laws",
    term: { en: "power law", ja: "べき乗則" },
    def: { en: "A relation y = a · x^(−α), in which multiplying x by a fixed factor always multiplies y by one fixed factor too.", ja: "y = a · x^(−α) という関係です。xを一定の倍率で増やすと、yもいつも決まった倍率で変わります。" },
  },
  logScale: {
    home: "pretrain/scaling-laws",
    term: { en: "log scale", ja: "対数目盛り" },
    def: { en: "An axis on which equal distances stand for equal factors, as in 1, 10, 100, 1,000, instead of equal differences.", ja: "1、10、100、1,000のように、同じ間隔が、同じ差ではなく同じ倍率を表す軸の目盛りです。" },
  },
  extrapolation: {
    home: "pretrain/scaling-laws",
    term: { en: "extrapolation", ja: "外挿" },
    def: { en: "Using a trend measured over some range to predict values outside it, such as the loss of a model larger than any you have trained.", ja: "ある範囲で測った傾向を使って、その範囲の外の値を予測することです。たとえば、これまで学習させたどのモデルよりも大きなモデルの損失を予測します。" },
  },
  irreducibleLoss: {
    home: "pretrain/scaling-laws",
    term: { en: "irreducible loss", ja: "削減できない損失" },
    def: { en: "The part of the loss that no model, however large, can remove, because what comes next in real text is partly random.", ja: "どれほど大きなモデルでも取り除けない損失の部分です。実際の文章で次に何が来るかは、一部がランダムに決まるからです。" },
  },
  emergentAbility: {
    home: "pretrain/scaling-laws",
    term: { en: "emergent ability", ja: "創発的能力" },
    def: { en: "An ability that is absent in smaller models and present in larger ones, as Jason Wei and colleagues defined it in 2022.", ja: "小さなモデルにはなく、大きなモデルにはある能力です。2022年に、Jason Weiらがこう定義しました。" },
  },
  exactMatch: {
    home: "pretrain/scaling-laws",
    term: { en: "exact match", ja: "完全一致" },
    def: { en: "A score that counts an answer as right only if every token of it is right, and gives no credit for being close.", ja: "答えのトークンがすべて正しいときだけ正解とし、惜しい答えには点を与えない採点のしかたです。" },
  },
  muP: {
    home: "pretrain/scaling-laws",
    term: { en: "μP (Maximal Update Parametrization)", ja: "μP（Maximal Update Parametrization）" },
    def: { en: "A way to scale each layer's starting weights and learning rate with the width of the model, so that the best settings found on a narrow model also work on a wide one.", ja: "各層の重みの初期値と学習率を、モデルの幅に合わせて変える方法です。こうすると、幅の狭いモデルで見つけた最適な設定が、幅の広いモデルでもそのまま使えます。" },
  },
  flop: {
    home: "pretrain/compute-optimal",
    term: { en: "FLOP", ja: "FLOP" },
    def: { en: "Short for floating-point operation. One FLOP is one addition or multiplication of decimal numbers, and training cost is counted in FLOPs.", ja: "浮動小数点演算（floating-point operation）の略で、小数の足し算か掛け算を1回行うことです。学習にかかる計算量は、FLOPの数で数えます。" },
  },
  computeOptimal: {
    home: "pretrain/compute-optimal",
    term: { en: "compute-optimal", ja: "計算量最適" },
    def: { en: "Splitting a fixed compute budget between model size and training tokens so that the final loss is as low as possible.", ja: "決まった計算量の予算を、モデルの大きさと学習トークン数に、最後の損失がいちばん低くなるように振り分けることです。" },
  },
  isoFlop: {
    home: "pretrain/compute-optimal",
    term: { en: "IsoFLOP curve", ja: "IsoFLOP曲線" },
    def: { en: "The loss of models of different sizes, all trained with the same number of FLOPs, drawn against size. Its lowest point is the compute-optimal size.", ja: "同じFLOP数で学習させた、大きさの違うモデルの損失を、大きさに対して描いた曲線です。いちばん低い点が、計算量最適な大きさです。" },
  },
  inference: {
    home: "pretrain/compute-optimal",
    term: { en: "inference", ja: "推論" },
    def: { en: "Running a trained model to produce outputs, such as answers to prompts, without changing its weights.", ja: "学習を終えたモデルを動かして、プロンプトへの答えなどの出力を作ることです。重みは変えません。" },
  },
  overtraining: {
    home: "pretrain/compute-optimal",
    term: { en: "overtraining", ja: "オーバートレーニング" },
    def: { en: "Training a model on more tokens than is compute-optimal. For the same training budget it ends with a higher loss, but it gives a smaller model that is cheaper to run.", ja: "計算量最適より多くのトークンでモデルを学習させることです。同じ学習の予算で比べると損失は高くなりますが、その代わりに、動かす費用の安い小さなモデルが手に入ります。" },
  },
  decoding: {
    home: "pretrain/decoding",
    term: { en: "decoding", ja: "デコード" },
    def: { en: "The rule that turns a language model's next-token probabilities into text, one token at a time.", ja: "言語モデルが出す次のトークンの確率を、1トークンずつ文章に変えていく規則です。" },
  },
  greedyDecoding: {
    home: "pretrain/decoding",
    term: { en: "greedy decoding", ja: "貪欲デコード" },
    def: { en: "Always taking the single most likely next token. The same prompt always gives the same text.", ja: "毎回、次に来る確率がいちばん高いトークンを1つ選ぶ方法です。同じプロンプトからは、いつも同じ文章が出ます。" },
  },
  sampling: {
    home: "pretrain/decoding",
    term: { en: "sampling", ja: "サンプリング" },
    def: { en: "Drawing the next token at random, each with its own probability, like rolling a loaded die.", ja: "次のトークンを、それぞれの確率に従ってランダムに引くことです。目の出やすさに偏りのあるサイコロを振るのに似ています。" },
  },
  topKSampling: {
    home: "pretrain/decoding",
    term: { en: "top-k sampling", ja: "top-kサンプリング" },
    def: { en: "Sampling only from the k most likely tokens, after scaling their probabilities up to add to 1.", ja: "確率の高い順にk個のトークンだけを残し、その確率を合計1になるように大きくしてから引くことです。" },
  },
  nucleusSampling: {
    home: "pretrain/decoding",
    term: { en: "top-p (nucleus) sampling", ja: "top-p（nucleus）サンプリング" },
    def: { en: "Sampling from the smallest set of top tokens whose probabilities add up to at least p. The set is small when the model is sure and large when it is not.", ja: "確率の高い順にトークンを足していき、合計がp以上になった最小の集まりから引くことです。モデルが確信しているときは集まりが小さく、迷っているときは大きくなります。" },
  },
  minP: {
    home: "pretrain/decoding",
    term: { en: "min-p sampling", ja: "min-pサンプリング" },
    def: { en: "Sampling only from tokens whose probability is at least a fraction p of the top token's.", ja: "確率がいちばん高いトークンの確率のp倍以上あるトークンだけから引くことです。" },
  },
  beamSearch: {
    home: "pretrain/decoding",
    term: { en: "beam search", ja: "ビームサーチ" },
    def: { en: "Keeping the B most likely partial texts at every step, extending each by every token, and keeping the best B again. B is the beam width.", ja: "各ステップで、確率の高い途中の文章をB個保持し、それぞれをあらゆるトークンで1つ延ばして、また上位B個を保持する方法です。Bをビーム幅と呼びます。" },
  },
  repetitionPenalty: {
    home: "pretrain/decoding",
    term: { en: "repetition penalty", ja: "繰り返しペナルティ" },
    def: { en: "Lowering the logit of every token that is already in the text, so the model is less likely to say it again.", ja: "すでに文章に出たトークンのロジットを下げて、同じものをまた言いにくくすることです。" },
  },
  stopToken: {
    home: "pretrain/decoding",
    term: { en: "stop token", ja: "停止トークン" },
    def: { en: "A token that ends generation when the model writes it, usually the special token for the end of a text.", ja: "モデルが書いた時点で生成を終わらせるトークンです。ふつうは、文章の終わりを表す特殊トークンを使います。" },
  },
  softmaxTemperature: {
    home: "pretrain/decoding",
    term: { en: "softmax temperature", ja: "ソフトマックスの温度" },
    def: { en: "A number T that divides every logit before the softmax. T above 1 spreads the probabilities out, T below 1 sharpens them, and the order never changes.", ja: "ソフトマックスの前に、すべてのロジットを割る数Tです。Tが1より大きいと確率が広がり、1より小さいと鋭くなります。順番は変わりません。" },
  },
  logProbability: {
    home: "pretrain/decoding",
    term: { en: "log-probability", ja: "対数確率" },
    def: { en: "The logarithm of a probability. The log-probability of a whole answer is the sum of its tokens' log-probabilities.", ja: "確率の対数です。答え全体の対数確率は、そのトークンそれぞれの対数確率の和になります。" },
  },
} as const satisfies Terms;
