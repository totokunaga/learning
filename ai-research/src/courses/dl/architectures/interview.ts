import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why do residual connections make very deep networks trainable?",
      ja: "残差接続を使うと、なぜとても深いネットワークを学習できるようになるのですか？",
    },
    short: {
      en: "Because the gradient can flow through the additions unchanged, and each layer only has to learn a small change to its input. A layer that is not needed can stay close to doing nothing.",
      ja: "勾配が足し算をそのまま通り抜けられ、しかも各層は入力からの小さな変化だけを学べばよくなるからです。必要のない層は、ほとんど何もしない状態のままでいられます。",
    },
    answer: {
      en: "Write a layer as y = x + F(x). Its slope is 1 plus the slope of F. In a stack, the product of these factors always contains a path of pure 1s, so the first layers get a direct share of the gradient.\n\nThe original paper reported that the problem it fixed was not overfitting. The plain 56-layer network had a higher error on its own training data than the 20-layer one. The authors also argued that vanishing gradients were unlikely to be the cause there, because their networks used batch normalization. The common view today is that shortcuts make the loss surface easier to descend, and people still study exactly why.",
      ja: "層を y = x + F(x) と書くと、その傾きは、1にFの傾きを足したものになります。層を重ねたとき、これらを掛け合わせた中には、1だけが並ぶ道が必ず含まれます。そのため、最初の層にも勾配が直接届きます。\n\n元の論文によれば、解決された問題は過学習ではありませんでした。56層のふつうのネットワークは、学習データでの誤差が20層のものより大きかったのです。また、著者たちは、バッチ正規化を使っているので勾配消失が原因とは考えにくい、とも述べています。現在は、近道があると損失の地形が下りやすくなるという見方が一般的ですが、正確な理由はいまも研究されています。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "A convolution layer has 64 filters of size 3 × 3 and takes 32 input channels. How many weights does it have, and does the picture's size matter?",
      ja: "3 × 3のフィルターを64個持ち、入力が32チャンネルの畳み込み層があります。重みはいくつですか？また、画像の大きさは関係しますか？",
    },
    short: {
      en: "It has 3 × 3 × 32 × 64 = 18,432 weights, plus 64 biases. The picture's size does not change this, but it changes the amount of computation and memory.",
      ja: "3 × 3 × 32 × 64 = 18,432個の重みと、64個のバイアスがあります。画像の大きさが変わってもこの数は同じですが、計算量とメモリの量は変わります。",
    },
    answer: {
      en: "A channel is one table of values per pixel, such as the red part of a photo, or what one filter of the last layer found. Each filter must look at all 32 of them, so it is really 3 × 3 × 32 numbers.\n\nThe filter visits every position with the same weights. A picture with twice the width and height has four times as many positions, so it costs four times the multiplications and four times the memory for the outputs.",
      ja: "チャンネルとは、画素ごとに値が1つ入った表のことです。たとえば、写真の赤の成分や、前の層のフィルター1つが見つけたものがそれにあたります。フィルターは32チャンネルすべてを見る必要があるので、実際には3 × 3 × 32個の数でできています。\n\nフィルターは、同じ重みですべての位置を回ります。画像の幅と高さが2倍になると位置の数は4倍になるので、掛け算の回数も、出力を入れるメモリも4倍になります。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "What is an inductive bias? Give one case where a strong one helps and one where it hurts.",
      ja: "帰納バイアスとは何ですか？強い帰納バイアスが役に立つ場合と、逆効果になる場合を1つずつ挙げてください。",
    },
    short: {
      en: "It is what the design assumes before seeing data, such as a CNN's assumption that nearby pixels matter most. It helps when data is scarce, and it hurts when the assumption is wrong or when there is enough data to learn something better.",
      ja: "CNNが「近くの画素どうしの関係がもっとも大事だ」と考えるように、データを見る前から設計に組み込まれている仮定のことです。データが少ないときには役に立ちますが、仮定が間違っているときや、もっとよい構造を学べるだけのデータがあるときには逆効果です。",
    },
    answer: {
      en: "It helps in a project with a few thousand medical images. A CNN already knows that a shape means the same thing anywhere, so it does not spend examples on learning that.\n\nIt hurts when the important link is far away, such as a word that depends on another one 500 words earlier. A convolution with small filters needs many layers before the two can meet. The Vision Transformer paper showed the trade-off. It did worse than comparable CNNs when trained on about a million images, and matched or beat them after pre-training on 14 million to 300 million.",
      ja: "役に立つのは、たとえば医療画像が数千枚しかないような場合です。CNNは、同じ形ならどこにあっても同じ意味を持つと最初から仮定しているので、それを学ぶために例を使わずに済みます。\n\n逆効果になるのは、大事な関係が遠くにある場合です。たとえば、500語前の単語に意味が左右される単語があるとします。小さなフィルターの畳み込みでは、何層も重ねないと2つの単語が出会えません。このトレードオフは、Vision Transformerの論文にも表れています。約100万枚の画像で学習したときは同じ規模のCNNに劣りましたが、1400万枚から3億枚で事前学習すると、並ぶか上回る結果になりました。",
    },
  },
];
