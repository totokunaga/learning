import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why does backpropagation start at the loss and work toward the input?",
      ja: "逆伝播は、なぜ損失から始めて入力のほうへ進むのですか？",
    },
    short: {
      en: "Because every weight's gradient contains the slopes that lie between it and the loss. Starting at the loss lets you compute those shared slopes once and reuse them.",
      ja: "どの重みの勾配にも、その重みから損失までの傾きが含まれているからです。損失から始めれば、共通する傾きを1回だけ計算して使い回せます。",
    },
    answer: {
      en: "Take a network with one loss and many weights. By the chain rule, the gradient of a first-layer weight is a product that runs through every later layer. The weights next to it in the same layer share nearly all of that product.\n\nGoing backward, each layer receives one vector: the gradient of the loss for its outputs. That vector already sums up everything that happens later. The layer uses it to get the gradients of its own weights, then turns it into the vector for the layer before. Going forward, you would have to repeat the whole trip for each weight.",
      ja: "損失が1つで、重みがたくさんあるネットワークを考えます。連鎖律によれば、最初の層の重みの勾配は、それより後ろの層をすべて通る掛け算になります。同じ層のとなりの重みも、その掛け算のほとんどが共通しています。\n\n後ろへ進む場合、各層が受け取るのは、その層の出力についての損失の勾配というベクトル1つだけです。このベクトルには、後ろで起こることがすべてまとめられています。層はこのベクトルを使って自分の重みの勾配を求め、さらに1つ手前の層のためのベクトルに変えて渡します。一方、前へ進む方法だと、重み1つごとに最初から最後までの計算を繰り返すことになります。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Why does training a model take more memory than running it?",
      ja: "モデルの学習には、なぜ実行するだけの場合より多くのメモリが必要なのですか？",
    },
    short: {
      en: "Because the backward pass needs the values that each layer produced in the forward pass, so training has to keep them. Running the model can throw each layer's values away as soon as the next layer has used them.",
      ja: "バックワードパスでは、順伝播で各層が出した値が必要になり、学習中はそれらを保持しておかなければならないからです。実行するだけなら、次の層が使い終わった値はすぐに捨てられます。",
    },
    answer: {
      en: "The gradient of a weight is the gradient at its neuron times the value that came in through that weight. So the inputs of every layer must still be there when the backward pass arrives. This memory grows with the depth, the batch size, and the length of the input.\n\nTraining also stores one gradient per weight, and many optimizers, which update the weights from their gradients, keep extra numbers per weight too. When memory runs out, engineers can throw away some saved values and compute them again on the way back. That method is called gradient checkpointing, and it trades extra computation for memory.",
      ja: "重みの勾配は、その先のニューロンの勾配に、その重みを通って入ってきた値を掛けたものです。そのため、バックワードパスがその層に来るまで、各層の入力を保持しておく必要があります。このためのメモリは、層の深さ、バッチサイズ、入力の長さに応じて増えます。\n\n学習では、重み1つにつき1つの勾配も保存します。さらに、勾配をもとに重みを更新するオプティマイザの中には、重みごとに追加の数を保持するものも多くあります。メモリが足りないときは、保存した値の一部を捨てておき、戻るときにもう一度計算する方法もあります。この方法を勾配チェックポインティング（gradient checkpointing）と呼び、計算が増える代わりにメモリを節約できます。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "You train a deep network that uses the sigmoid, the S-shaped curve, and its first layers barely change. What is going on, and what would you try?",
      ja: "S字形の曲線であるシグモイドを使った深いネットワークを学習させると、最初のほうの層がほとんど変化しません。何が起きていて、どうすればよいですか？",
    },
    short: {
      en: "The gradient is vanishing on its way back, because a sigmoid's slope is at most 0.25. I would log the gradient size per layer to confirm it, then change the activation function and add residual connections or normalization.",
      ja: "シグモイドの傾きは最大でも0.25なので、戻る途中で勾配が消えています。まず層ごとの勾配の大きさを記録して確かめ、そのうえで活性化関数を変え、残差接続や正規化を加えます。",
    },
    answer: {
      en: "Each sigmoid layer multiplies the gradient by its weights and by a slope of at most 0.25. After 10 layers, the slopes alone can shrink it by a factor of about a million.\n\nMeasure before you change anything. If the gradient size falls steadily from the last layer to the first, the diagnosis is right. Then use ReLU or a similar curve, whose slope is 1 for positive sums. Choose starting weights that keep the signal's size steady. Residual connections give the gradient a path that skips the multiplications.",
      ja: "シグモイドの層を1つ通るたびに、勾配には重みと、最大でも0.25の傾きが掛けられます。10層通ると、傾きの分だけでも100万分の1ほどに小さくなることがあります。\n\n何かを変える前に、まず測りましょう。勾配の大きさが最後の層から最初の層に向かって一貫して小さくなっていれば、見立ては正しいとわかります。そのうえで、合計がプラスのときに傾きが1になるReLUのような曲線を使います。また、信号の大きさが保たれるように重みの初期値を決めます。さらに、残差接続を加えると、掛け算を通らない道ができ、勾配が届きやすくなります。",
    },
  },
];
