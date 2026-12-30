import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why is cross-entropy used as the loss for language models?",
      ja: "言語モデルの損失に交差エントロピーが使われるのはなぜですか？",
    },
    short: {
      en: "Because it measures how surprised the model is by real text, and lowering it is the same as making the real text more likely.",
      ja: "モデルが実際の文章にどれだけ驚いたかを測る値で、これを下げることは、実際の文章の確率を高めることと同じだからです。",
    },
    answer: {
      en: "Cross-entropy equals the entropy of the text plus the KL divergence from the text's distribution to the model's. The first part is fixed, so training can only shrink the second.\n\nIt also needs no list of true probabilities. The token that came next is enough, so any text works as training data. And it punishes confident mistakes hard. When the model gives the real token a probability near 0, the loss grows without limit.",
      ja: "交差エントロピーは、文章のエントロピーに、文章の分布とモデルの分布との間のKLダイバージェンスを足したものです。前者は固定されているので、学習で減らせるのは後者だけです。\n\nまた、本当の確率の一覧を用意する必要もありません。次に来たトークンさえわかればよいので、どんな文章でも学習データになります。さらに、交差エントロピーは自信を持った間違いを厳しく罰します。実際のトークンに0に近い確率しか割り当てていないと、損失は限りなく大きくなるからです。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "You start training a language model with 50,000 tokens in its vocabulary. What loss do you expect at step 0, and what does a much higher value tell you?",
      ja: "語彙が50,000トークンの言語モデルの学習を始めます。最初のステップでの損失は、どれくらいになるはずですか？それよりずっと大きい場合は、何が考えられますか？",
    },
    short: {
      en: "About ln(50,000), which is 10.8 nats, because an untrained model should spread its probability evenly. A much higher value points to bad initial weights or a bug.",
      ja: "約10.8ナット、つまり ln(50,000) です。学習前のモデルは確率を均等に割り当てるはずなので、これよりずっと大きければ、重みの初期値かコードに問題があると考えられます。",
    },
    answer: {
      en: "With an even spread, each token has probability 1/50,000, and its surprise is ln(50,000), about 10.8 nats or 15.6 bits. The perplexity is then 50,000.\n\nA loss of 30 at step 0 means the model is confident and wrong before it has seen anything, often because its last layer starts with weights that are too large. A loss far below 10.8 is suspicious too. The model may be able to see the answer in its input.",
      ja: "均等に割り当てた場合、どのトークンの確率も1/50,000なので、驚きは ln(50,000)、つまり約10.8ナット（15.6ビット）になります。このとき、パープレキシティは50,000です。\n\n最初から損失が30もあるなら、モデルはまだ何も見ていないのに、自信を持って間違えていることになります。よくある原因は、最後の層の重みの初期値が大きすぎることです。逆に、10.8よりずっと小さい場合も疑うべきです。入力の中に答えが見えてしまっている可能性があります。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "KL divergence is sometimes called a distance between distributions. What is wrong with that?",
      ja: "KLダイバージェンスは、分布どうしの距離と呼ばれることがあります。この言い方のどこに問題がありますか？",
    },
    short: {
      en: "It is not symmetric, so swapping the two distributions usually gives a different value. A distance must be the same in both directions.",
      ja: "2つの分布を入れ替えると、ふつうは値が変わってしまう点です。距離なら、どちらの向きから測っても同じ値でなければなりません。",
    },
    answer: {
      en: "KL(p || q) averages over outcomes that p produces. So it is very large when q gives almost no probability to something p does often, and q learns to cover everything p does. That is the direction used in pre-training.\n\nKL(q || p) averages over what q produces. It punishes q for doing things p never does, so q may settle on only a part of p. Both are 0 exactly when p and q are equal.",
      ja: "KL(p || q) は、pから出てくる結果について平均します。そのため、pでよく起こることにqがほとんど確率を割り当てていないと、非常に大きくなります。その結果、qはpのすることをすべてカバーするように学習します。事前学習で使うのは、この向きです。\n\n一方、KL(q || p) は、qから出てくる結果について平均します。こちらは、pが決してしないことをqがしたときに罰を与えるので、qはpの一部だけに落ち着くことがあります。どちらの向きでも、値が0になるのは、pとqが等しいときだけです。",
    },
  },
];
