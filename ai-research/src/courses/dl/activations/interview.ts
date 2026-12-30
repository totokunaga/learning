import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why do Transformers use layer normalization rather than batch normalization?",
      ja: "Transformerでは、なぜバッチ正規化ではなくレイヤー正規化が使われるのですか？",
    },
    short: {
      en: "Because layer normalization uses only the numbers of one example, so it works the same for any batch size, both in training and in use. Batch normalization depends on which other examples are in the batch.",
      ja: "レイヤー正規化は1つの例の中の数だけを使うので、バッチの大きさに関係なく、学習中もそのあとも同じように働くからです。バッチ正規化の結果は、同じバッチにどんな例があるかによって変わります。",
    },
    answer: {
      en: "Text comes in different lengths, and a model that generates text often handles one sequence at a time. The mean over a batch is then noisy, or has only one value in it. Batches spread over many GPUs make it worse, because the GPUs would have to share their averages at every layer.\n\nLayer normalization avoids all of this. Many recent models go one step further and use RMSNorm, which leaves out the mean. Its authors measured similar quality with less running time.",
      ja: "文章の長さはまちまちで、文章を生成するモデルは一度に1つの系列だけを扱うこともよくあります。そうなると、バッチについての平均は不安定になるか、値が1つしかない状態になります。バッチを多くのGPUに分けると、層ごとにGPUどうしで平均を共有する必要があり、さらに面倒です。\n\nレイヤー正規化なら、こうした問題は起こりません。最近のモデルの多くは、さらに平均を引く手順も省いたRMSNormを使っています。RMSNormの論文では、同じくらいの性能のまま、実行時間が短くなったと報告されています。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "You build a 30-layer ReLU network and draw its weights with standard deviation 1/√n. What happens to the signal, and how do you fix it?",
      ja: "ReLUを使った30層のネットワークを作り、重みを標準偏差 1/√n で初期化しました。信号はどうなりますか？また、どう直しますか？",
    },
    short: {
      en: "The signal shrinks by about √2 at each layer, so after 30 layers it is around 30,000 times smaller. Use √2/√n instead, or add normalization or residual connections.",
      ja: "信号は1層ごとに約√2分の1になり、30層を通ると約3万分の1まで小さくなります。√2/√n を使うか、正規化や残差接続を加えます。",
    },
    answer: {
      en: "ReLU sets about half of the sums to zero, so it halves the average squared value of the signal. The weights must make up for that factor of 2, which gives a standard deviation of √2/√n. This is called He or Kaiming initialization. √2 to the power of 30 is 2 to the power of 15, or 32,768.\n\nIn practice, log the spread of each layer's output for one batch before a long run. It takes a minute, and it also shows neurons that never switch on.",
      ja: "ReLUは合計の約半分を0にするので、信号の2乗の平均が半分になります。この半分になる分を重みで補うには、標準偏差を √2/√n にします。これは「Heの初期値」、または「Kaimingの初期値」と呼ばれます。なお、√2の30乗は2の15乗、つまり32,768です。\n\n実際には、長い学習を始める前に、バッチ1つを流して各層の出力のばらつきを記録しましょう。1分ほどで終わり、一度も働かないニューロンが見つかることもあります。",
    },
  },
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "What happens if you add 100 to every score before softmax? Why does code subtract the largest score first?",
      ja: "ソフトマックスの前に、すべてのスコアに100を足すとどうなりますか？また、コードで最大のスコアを先に引くのはなぜですか？",
    },
    short: {
      en: "The probabilities do not change, because only the differences between scores matter. Code uses this freedom to keep the powers of e from overflowing.",
      ja: "結果を決めるのはスコアの差だけなので、確率は変わりません。コードではこの性質を利用して、eの累乗が大きくなりすぎてあふれるのを防いでいます。",
    },
    answer: {
      en: "Adding 100 multiplies the top and the bottom of the fraction by the same number, e to the power of 100, and it cancels out.\n\nA score of 1,000 would be a problem, because e to the power of 1,000 does not fit in a 64-bit number. The result becomes infinity divided by infinity. If you subtract the largest score first, the largest power is e to the power of 0, which is 1, and nothing overflows. Libraries do this for you. That is one reason to pass raw scores to a loss function such as PyTorch's cross_entropy, instead of applying softmax yourself.",
      ja: "100を足すと、分数の上と下の両方に同じ数（eの100乗）が掛かり、打ち消し合います。\n\nしかし、たとえばスコアが1,000になると問題が起こります。eの1,000乗は64ビットの数にも収まらず、無限大を無限大で割る計算になってしまうのです。そこで最大のスコアを先に引いておくと、いちばん大きい値でもeの0乗、つまり1なので、あふれることはありません。ライブラリは、これを自動で行ってくれます。PyTorchの cross_entropy のような損失関数に、自分でソフトマックスをかけずに生のスコアを渡すのは、これが理由の1つです。",
    },
  },
];
