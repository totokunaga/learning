import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "What is the gradient of a loss, and why do we move the parameters against it?",
      ja: "損失の勾配とは何ですか？また、パラメータをその反対向きに動かすのはなぜですか？",
    },
    short: {
      en: "It is the vector of partial derivatives of the loss, one per parameter, and it points in the direction where the loss rises fastest. We want the loss to fall, so we go the opposite way.",
      ja: "損失をパラメータごとに偏微分して並べたベクトルで、損失がもっとも急に増える向きを指しています。損失を減らしたいので、その反対向きに動かします。",
    },
    answer: {
      en: "The slope in any direction is the dot product of the gradient with a unit arrow in that direction. It is most negative when the arrow points exactly against the gradient, so no other small step of the same length lowers the loss more.\n\nThis is only true close to where you stand. After a large step the slopes have changed, so the gradient must be computed again.",
      ja: "ある向きの傾きは、その向きを指す長さ1の矢印と、勾配との内積です。この値がもっとも小さく（マイナスに）なるのは、矢印が勾配のちょうど反対を向いたときです。そのため、同じ長さの小さなステップのうちで、損失をいちばん減らすのはこの向きです。\n\nただし、これが成り立つのは、いまの場所のすぐ近くだけです。大きく動くと傾きも変わってしまうので、勾配を計算し直す必要があります。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Explain the chain rule, and say why training a deep network depends on it.",
      ja: "連鎖律を説明してください。また、深いネットワークの学習に連鎖律が欠かせない理由も述べてください。",
    },
    short: {
      en: "When functions are linked, the derivative of the whole is the product of the derivatives of the links. A deep network is a chain of layers, so this product gives the gradient for every layer.",
      ja: "関数がつながっているとき、全体の微分は、各段階の微分の積になります。深いネットワークは層の鎖なので、この積によって、すべての層の勾配を求められます。",
    },
    answer: {
      en: "Backpropagation starts at the loss and multiplies backward. The product for a later layer is reused for the layers before it, so one backward pass gives the gradient for all parameters.\n\nThe product also explains a common problem. If most factors are smaller than 1, the result shrinks toward 0 in the early layers, and they stop learning. If most are larger than 1, it blows up.",
      ja: "逆伝播では、損失から出発して後ろ向きに掛け算を進めます。後ろの層で求めた積は、その手前の層の計算にもそのまま使えます。そのため、1回のバックワードパスで、すべてのパラメータの勾配がそろいます。\n\nまた、積の形からは、よくある問題の原因もわかります。掛け合わせる割合の多くが1より小さいと、入力に近い層では積がほとんど0になり、学習が進まなくなります。逆に、多くが1より大きいと、積は爆発的に大きくなります。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "You wrote code that computes a gradient. How can you test that it is right?",
      ja: "勾配を計算するコードを書きました。正しいかどうかを、どのように確かめますか？",
    },
    short: {
      en: "Nudge one parameter up and down by a small amount, measure how the loss changes, and compare that slope with the number from your code.",
      ja: "パラメータを1つだけ少し増やしたり減らしたりして損失の変化を測り、そこから求めた傾きを、コードの出した値と比べます。",
    },
    answer: {
      en: "Compute (loss at w + h minus loss at w - h) divided by 2h, with a small h such as 0.00001 in 64-bit numbers. Do it for a few parameters picked at random. The two values should agree in several digits.\n\nThis check needs two loss computations per parameter, so it is far too slow for training. It is a test, and backpropagation does the real work. If h is too small, rounding errors take over and the check fails for the wrong reason.",
      ja: "「w + h での損失」から「w - h での損失」を引き、2h で割ります。64ビットの数で計算し、h は 0.00001 のような小さな値にします。これをランダムに選んだいくつかのパラメータで行い、コードの値と数桁まで一致するかを見ます。\n\nこの方法は、パラメータ1つにつき損失を2回計算するので、学習に使うには遅すぎます。あくまでテスト用で、本番の計算は逆伝播が担います。また、h を小さくしすぎると丸め誤差が目立ち、コードが正しくても値が合わなくなります。",
    },
  },
];
