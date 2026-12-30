import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why does a neural network need a nonlinear activation function?",
      ja: "ニューラルネットワークには、なぜ非線形の活性化関数が必要なのですか？",
    },
    short: {
      en: "Because without one, any number of layers does the same work as a single layer. So the network could only draw straight boundaries.",
      ja: "活性化関数がないと、何層重ねても1つの層と同じ計算しかできないからです。その場合、まっすぐな境界しか引けません。",
    },
    answer: {
      en: "A layer without a curve computes Wx + b. Feed that into a second one and you get W2(W1x + b1) + b2, which is one matrix W2W1 times x, plus one constant vector. So depth adds nothing.\n\nA curve such as ReLU between the layers breaks this. Each hidden neuron adds one place where the function can bend, and the next layer combines the bends. XOR shows the difference: one neuron cannot solve it, but two hidden ReLU neurons and an output neuron can.",
      ja: "曲線のない層が計算するのは Wx + b です。その出力をもう1つの層に入れると W2(W1x + b1) + b2 になります。これは、x に1つの行列 W2W1 を掛け、定数のベクトルを1つ足したものと同じです。そのため、層を深くしても何も増えません。\n\nしかし、間にReLUのような曲線をはさむと、1つにまとめられなくなります。隠れニューロンが1個増えるごとに関数が折れ曲がれる場所が1つ増え、次の層がその折れ目を組み合わせます。違いがよくわかる例がXORで、ニューロン1個では解けませんが、ReLUの隠れニューロン2個と出力のニューロン1個があれば解けます。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "A layer takes 512 numbers and gives 2,048. How many parameters does it have?",
      ja: "512個の数を受け取り、2,048個の数を返す層には、パラメータがいくつありますか？",
    },
    short: {
      en: "1,050,624. That is 512 × 2,048 weights plus 2,048 biases.",
      ja: "1,050,624個です。512 × 2,048個の重みと、2,048個のバイアスを足した数になります。",
    },
    answer: {
      en: "Each of the 2,048 neurons has one weight per input, so 512 weights, and one bias. The weights form a matrix with 1,048,576 entries, and the biases add 2,048 more.\n\nThis shows why width costs so much. If you double the width of every layer, the number of weights between two hidden layers grows four times. If you double the depth, it only doubles.",
      ja: "2,048個のニューロンは、それぞれ入力1つにつき1個、合わせて512個の重みと、1個のバイアスを持っています。重みは1,048,576個の数が入った行列になり、そこにバイアスの2,048個が加わります。\n\nこの計算から、幅を広げると負担が大きいこともわかります。すべての層の幅を2倍にすると、隠れ層どうしの間の重みは4倍に増えます。一方、深さを2倍にした場合は、およそ2倍で済みます。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "The universal approximation theorem says one hidden layer is enough. So why do researchers use deep networks?",
      ja: "普遍近似定理によれば、隠れ層は1つで十分です。それなのに、研究者はなぜ深いネットワークを使うのですか？",
    },
    short: {
      en: "The theorem says that good weights exist, not that the layer can be small or that training will find them. Deep networks can express many useful functions with far fewer neurons.",
      ja: "定理が示すのは、よい重みが存在することだけで、層が小さくて済むことや、学習でその重みが見つかることまでは示しません。深いネットワークなら、役に立つ関数の多くを、ずっと少ないニューロンで表せます。",
    },
    answer: {
      en: "One hidden layer may need a huge number of neurons. Some functions that a deep network writes with few neurons need exponentially many in a shallow one, because each layer can reuse and combine what the layer before it built.\n\nDepth has a price. Gradients pass through many layers and can shrink or grow on the way. Residual connections and normalization, later in this phase, keep deep networks trainable.",
      ja: "隠れ層が1つだけだと、膨大な数のニューロンが必要になることがあります。深いネットワークなら少ないニューロンで書ける関数でも、浅いネットワークでは指数関数的に多くのニューロンが必要になる例が知られています。深いネットワークでは、前の層が作ったものを次の層が再利用し、組み合わせられるからです。\n\nただし、深さには代償もあります。勾配はたくさんの層を通るうちに、小さくなりすぎたり大きくなりすぎたりすることがあります。このフェーズの後半で学ぶ残差接続と正規化は、深いネットワークを学習できる状態に保つための工夫です。",
    },
  },
];
