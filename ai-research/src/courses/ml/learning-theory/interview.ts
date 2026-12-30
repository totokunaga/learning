import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist"],
    question: {
      en: "What is the bias-variance tradeoff, and does it still hold for large neural networks?",
      ja: "バイアスとバリアンスのトレードオフとは何ですか？大きなニューラルネットワークでも成り立ちますか？",
    },
    short: {
      en: "The error on new data splits into bias, from a model that is too simple, and variance, from one that follows the noise in its own sample. For large networks the simple U-shaped curve breaks, because the variance can fall again once there are far more parameters than examples.",
      ja: "新しいデータでの誤差は、単純すぎるモデルから生じるバイアスと、サンプルのノイズを追いかけるモデルから生じるバリアンスに分けられます。大きなネットワークでは、パラメータが例よりずっと多くなるとバリアンスがふたたび下がることがあり、単純なU字形の曲線にはなりません。",
    },
    answer: {
      en: "For squared error the split is exact: bias squared, plus variance, plus noise that no model can remove. That identity always holds. What fails is the rule of thumb that more parameters always mean more variance.\n\nThe worst point is where the model can only just fit the training data. Beyond it, many settings fit, and gradient descent tends to find smooth ones. The same thing can happen with training time or, more surprisingly, when you add data. Good regularization can remove the peak entirely.",
      ja: "2乗誤差の場合、この分け方は厳密で、バイアスの2乗、バリアンス、どんなモデルでも消せないノイズの3つの和になります。この等式はいつでも成り立ちます。成り立たなくなるのは、「パラメータが増えれば必ずバリアンスも増える」という経験則のほうです。\n\nもっとも悪いのは、モデルが学習データにぎりぎり合わせられる大きさのときです。それを超えると、学習データに合う設定がたくさんあり、勾配降下法はその中からなめらかなものを見つける傾向があります。同じことは、学習時間を延ばしたときや、意外なことに、データを増やしたときにも起こりえます。適切な正則化を使えば、この山を完全になくせることもあります。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "You compared 200 variants of a model on a test of 500 questions, and the best one beats the baseline by 2 points. Do you believe it?",
      ja: "あるモデルの変種を200通り、500問のテストで比べたところ、もっともよいものが基準のモデルを2ポイント上回りました。この結果を信じますか？",
    },
    short: {
      en: "Not yet. With 500 questions, one score is uncertain by about 4 points either way, and the best of 200 will look good by luck alone.",
      ja: "まだ信じません。500問では1つの点数だけでも上下に約4ポイントの不確かさがあり、200個のうちの最高点は、運だけでもよく見えるからです。",
    },
    answer: {
      en: "The standard error of an accuracy near 50% on 500 questions is about 2.2 points, so a 95% interval is about 4 points wide on each side. A gain of 2 points is inside that range even before you count the 200 tries.\n\nTest the winner once on fresh questions that played no part in the choice. If there are none, compare the two models question by question, which removes much of the noise, and correct for the number of variants. And report that you tried 200.",
      ja: "500問で正解率が50%に近いとき、標準誤差は約2.2ポイントなので、95%の信頼区間は上下に約4ポイントずつあります。つまり、200回試したことを考えに入れなくても、2ポイントの差はその範囲に収まってしまいます。\n\nそこで、選ぶときに使わなかった新しい問題で、もっともよかったモデルを一度だけ試します。新しい問題がない場合は、2つのモデルを問題ごとに比べると、ノイズの多くを取り除けます。さらに、試した数に応じた補正も行います。そして、200通り試したことも必ず報告します。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why do classical generalization bounds say so little about deep networks?",
      ja: "古典的な汎化の上限の式が、深いネットワークについてほとんど何も教えてくれないのはなぜですか？",
    },
    short: {
      en: "Because they hold for every rule the network could represent, and that set is flexible enough to memorize random labels. A limit that covers the worst rule in such a set is larger than 100% error.",
      ja: "上限の式は、ネットワークが表せるすべての規則について成り立つ必要があり、その中には、でたらめなラベルを丸暗記できるほど柔軟な規則も含まれるからです。最悪の規則まで含めると、上限は誤り率100%を超えてしまい、意味を持ちません。",
    },
    answer: {
      en: "The union bound and the VC dimension look only at the hypothesis class. They ignore the data, the training algorithm, and the solution it found. Networks with the same architecture can learn real labels and generalize, or learn random labels and fail, so no limit that depends on the architecture alone can tell the two cases apart.\n\nNewer work tries to use what training actually does. Examples are margins, the size of the weights, how flat the loss is around the solution, and PAC-Bayes bounds that compare the learned weights with a starting guess. Some of these give meaningful numbers for small networks, but none fully explains large ones.",
      ja: "和集合上界もVC次元も、見ているのは仮説クラスだけです。データも、学習のアルゴリズムも、見つかった解も考えに入れていません。同じ構造のネットワークが、本物のラベルを学んで汎化することもあれば、でたらめなラベルを覚えて失敗することもあります。そのため、構造だけで決まる上限では、この2つを区別できません。\n\nもっと新しい研究では、学習で実際に起きていることを使おうとしています。たとえば、マージン、重みの大きさ、解のまわりでの損失の平らさ、学習した重みを出発点の予想と比べるPAC-Bayesの上限などです。小さなネットワークに対して意味のある数を出せるものもありますが、大きなネットワークを完全に説明できるものは、まだありません。",
    },
  },
];
