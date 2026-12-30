import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Walk through one Transformer block. What goes in, what comes out, and what are the shapes?",
      ja: "Transformerのブロックを1つ、順に説明してください。何が入り、何が出て、それぞれの形はどうなりますか？",
    },
    short: {
      en: "A block takes one vector of size d for each of n tokens and returns the same shape, n × d. Attention first mixes information between tokens, then an MLP works on each token alone, and both add their result to the input.",
      ja: "ブロックは、n個のトークンのそれぞれについてd次元のベクトルを受け取り、同じn × dの形で返します。まずアテンションがトークンの間で情報を混ぜ、次にMLPがトークンごとに計算し、どちらも結果を入力に足します。",
    },
    answer: {
      en: "In detail, with h heads. Normalize the input, multiply by three matrices to get queries, keys, and values, each n × d, and cut them into h slices of size d/h. Each head makes an n × n table of weights and mixes its values. Join the slices back into n × d, multiply by the output matrix, and add the result to the input.\n\nThen normalize again, widen to n × 4d, apply the activation, shrink to n × d, and add. Since the shape never changes, you can stack as many blocks as you like. Mention the causal mask and dropout if the question is about training a decoder.",
      ja: "ヘッドがh個あるとして、詳しく説明します。まず入力を正規化し、3つの行列を掛けて、クエリ、キー、バリューを作ります。どれもn × dの形で、これをd/h次元ずつ、h個に切り分けます。それぞれのヘッドは、n × nの重みの表を作り、バリューを混ぜます。結果をつなげてn × dに戻し、出力の行列を掛けて、入力に足します。\n\n次に、もう一度正規化し、n × 4dに広げて活性化関数に通し、n × dに戻して足します。形が変わらないので、ブロックはいくつでも積み重ねられます。デコーダの学習について聞かれているなら、因果マスクとドロップアウトにも触れましょう。",
    },
  },
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "Estimate the number of parameters of a decoder with 32 blocks, a vector size of 4,096, and a vocabulary of 32,000. How much memory do the weights need?",
      ja: "ブロックが32個、ベクトルの次元数が4,096、語彙が32,000のデコーダがあります。パラメータの数を見積もってください。重みには、どれだけのメモリが必要ですか？",
    },
    short: {
      en: "About 12d² per block gives 12 × 32 × 4,096², or 6.4 billion, and two token tables add 0.26 billion. That is about 6.7 billion parameters, or 13.4 GB at 2 bytes each.",
      ja: "1ブロックあたり約12d²個なので、12 × 32 × 4,096²で約64億個、トークンの表が2つで2.6億個です。合わせて約67億個で、1個2バイトなら約13.4 GBになります。",
    },
    answer: {
      en: "These are the sizes of the smallest LLaMA from 2023, and its paper says 6.7B. The estimate works even though LLaMA's MLP is different. It has three matrices instead of two, each narrower, chosen so that the total stays close to 8d².\n\nPrepare for these follow-ups. Training needs far more memory than the weights, because Adam keeps two extra numbers for each parameter and backpropagation keeps activations. Serving needs a cache of keys and values. And with 4-bit weights the same model fits in about 3.4 GB.",
      ja: "これは、2023年に発表された、いちばん小さいLLaMAの大きさです。論文にも6.7Bと書かれています。LLaMAのMLPは形が違いますが、この見積もりで合います。行列が2つではなく3つあり、その分だけ幅を狭くして、合計が8d²に近くなるようにしているからです。\n\n続けて聞かれそうなことも準備しておきましょう。学習では、重みよりはるかに多くのメモリが必要です。Adamがパラメータごとに2つの数を余分に保持し、誤差逆伝播のために途中の値も保持するからです。推論では、キーとバリューのキャッシュが必要です。また、重みを4ビットにすれば、同じモデルが約3.4 GBに収まります。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why do most modern Transformers use pre-norm instead of the post-norm of the 2017 paper?",
      ja: "最近のほとんどのTransformerが、2017年の論文のPost-NormではなくPre-Normを使うのは、なぜですか？",
    },
    short: {
      en: "Because pre-norm leaves the residual path free of any operation, so gradients reach every block at a healthy size from the first step. Post-norm needs a careful warm-up and becomes hard to train when it is deep.",
      ja: "Pre-Normでは残差の通り道に何の計算もはさまらず、最初のステップから、どのブロックにもほどよい大きさの勾配が届くからです。一方、Post-Normでは学習率を慎重に上げる必要があり、層が深くなると学習が難しくなります。",
    },
    answer: {
      en: "In post-norm every addition is followed by a normalization, so a signal through 48 blocks is rescaled 96 times. Xiong and others showed in 2020 that the gradients near the output are then large at the start of training, which is why the original recipe raises the learning rate slowly.\n\nPre-norm is not free of problems. The residual stream grows with depth, because nothing on the path shrinks it, so models add one more norm before the unembedding. Some newer models put extra norms after each part, or normalize queries and keys, to keep very large runs stable. So treat this as a trade-off, not as settled.",
      ja: "Post-Normでは、足し算のたびに正規化するので、48個のブロックを通るあいだに、信号の大きさは96回もそろえ直されます。Xiongらは2020年に、この場合、学習の始めに出力に近い部分の勾配が大きくなることを示しました。元の論文が学習率を少しずつ上げていたのは、このためです。\n\nPre-Normにも問題はあります。通り道に大きさを抑えるものがないので、残差ストリームは深くなるほど大きくなります。そこで、逆埋め込みの前に正規化をもう1つ加えます。とても大きなモデルの学習を安定させるために、それぞれの部品のあとにも正規化を加えたり、クエリとキーを正規化したりする新しいモデルもあります。どれがよいかは決着しておらず、一長一短があると考えましょう。",
    },
  },
];
