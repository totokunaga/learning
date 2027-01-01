import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "The training loss falls for 1,000 steps, then suddenly shoots up and becomes NaN. What do you check first?",
      ja: "学習の損失が1,000ステップまで順調に下がったあと、急に跳ね上がってNaNになりました。最初に何を確認しますか？",
    },
    short: {
      en: "Check the learning rate first, because steps that are too long make the loss diverge. Lower it by about 3 times and see if the jump goes away.",
      ja: "まず学習率を確認します。ステップ幅が大きすぎると損失は発散するので、3分の1ほどに下げて、跳ね上がりが消えるかを見ます。",
    },
    answer: {
      en: "NaN means \"not a number\". It appears when values grow past what the number format can hold. A rate that was safe early can be too large later. In experiments with full-batch gradient descent, Cohen and others (2021) found that the largest eigenvalue of the Hessian keeps rising during training, and that once it passes 2 divided by the learning rate, the steps start to swing wider along that direction.\n\nLook at the size of the gradient just before the jump. If it grew over many steps, a lower rate, a slow start for the rate, or a cap on the gradient size will help. If it jumped in a single step, look at that batch for broken data.",
      ja: "NaNは「数ではない」という意味で、値が数の形式で表せる範囲を超えたときなどに現れます。序盤では安全だった学習率も、あとで大きすぎる値になることがあります。Cohenらは2021年に、すべてのデータで勾配を計算する勾配降下法の実験から、ヘッセ行列の最大の固有値が学習中に上がり続けること、そしてそれが「2 ÷ 学習率」を超えると、その向きにステップが大きく振れ始めることを報告しました。\n\n次に、跳ね上がる直前の勾配の大きさを調べます。何ステップもかけて大きくなっていたなら、学習率を下げる、最初は小さな学習率から始める、勾配の大きさに上限を設ける、といった対策が有効です。1ステップで急に大きくなったなら、そのバッチに壊れたデータがないかを調べます。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why does stochastic gradient descent work, even though each gradient is wrong?",
      ja: "毎回の勾配が正確ではないのに、確率的勾配降下法がうまくいくのはなぜですか？",
    },
    short: {
      en: "Because the batch gradient is right on average, so the errors cancel over many steps. And each step is so cheap that you can take far more of them.",
      ja: "バッチの勾配は平均すれば正しく、多くのステップを重ねると誤差が打ち消し合うからです。そのうえ1ステップの計算が軽いので、はるかに多くのステップを進められます。",
    },
    answer: {
      en: "The expected value of the gradient on a random batch is the full gradient. Its noise shrinks with the square root of the batch size, so 100 times more data per step gives only 10 times less noise.\n\nNear the bottom the noise starts to matter, because the steps no longer shrink to 0. That is why training usually lowers the learning rate toward the end.",
      ja: "ランダムなバッチで計算した勾配の期待値は、全データの勾配と一致します。ノイズはバッチサイズの平方根に反比例するので、1ステップに使うデータを100倍にしても、ノイズは10分の1にしかなりません。\n\nただし、底に近づくと、このノイズが問題になってきます。正確な勾配と違って、ステップ幅が0に近づいていかないからです。そのため、学習の終盤では、ふつう学習率を下げていきます。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "What does Adam add to plain gradient descent, and when does that help?",
      ja: "Adamは、ふつうの勾配降下法に何を加えたものですか？また、それはどのようなときに役立ちますか？",
    },
    short: {
      en: "It adds momentum and a separate step size for each parameter, scaled by that parameter's recent gradients. This helps when some directions are much steeper than others.",
      ja: "モメンタムに加えて、最近の勾配の大きさに合わせてパラメータごとに調整するステップ幅を取り入れたものです。向きによって傾きの急さが大きく違うときに役立ちます。",
    },
    answer: {
      en: "Plain gradient descent has one learning rate for all parameters, so the steepest direction limits it and the flat ones crawl. Adam divides each average gradient by its usual size, so all parameters move at a similar pace, roughly the learning rate per step at first.\n\nThe cost is memory. Adam stores two extra numbers per parameter, the average gradient and the average squared gradient. For a model with billions of parameters, that is a large share of the memory used in training.",
      ja: "ふつうの勾配降下法では、すべてのパラメータが1つの学習率を共有します。そのため、いちばん急な向きに合わせて学習率を抑えると、平らな向きではほとんど進めません。Adamは、勾配の平均を、そのふだんの大きさで割ります。すると、どのパラメータも同じくらいの速さで動くようになり、最初のうちはどのステップ幅もほぼ学習率と同じになります。\n\nその代わり、メモリを余分に使います。Adamは、勾配の平均と、勾配の2乗の平均という2つの数を、パラメータごとに保存するからです。数十億個のパラメータを持つモデルでは、これが学習に使うメモリの大きな部分を占めます。",
    },
  },
];
