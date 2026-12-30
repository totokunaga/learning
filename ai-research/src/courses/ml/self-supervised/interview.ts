import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "How does self-supervised learning differ from supervised and unsupervised learning?",
      ja: "自己教師あり学習は、教師あり学習や教師なし学習とどう違いますか？",
    },
    short: {
      en: "It trains like supervised learning, with an input, a target, and a loss, but the targets come from the data itself, so nobody has to write labels. Like unsupervised learning, it can therefore use raw data.",
      ja: "入力、正解、損失を使って学習する点は教師あり学習と同じですが、正解をデータそのものから作るので、人がラベルを書く必要はありません。そのため、教師なし学習と同じように、生のデータをそのまま使えます。",
    },
    answer: {
      en: "Next-token prediction is the clearest example. A text of 1,000 tokens gives about 1,000 training examples, and each one has a definite right answer: the token that really came next. The loss is cross-entropy, just as in classification.\n\nThe prediction task is usually not the goal. It forces the model to build representations that are useful for other tasks. Some authors count self-supervised learning as a kind of unsupervised learning, so say what you mean when you use either word.",
      ja: "いちばんわかりやすい例は、次トークン予測です。1,000トークンの文章からは、約1,000個の学習用の例ができます。どの例にも、実際に次に来たトークンという、はっきりした正解があります。損失は、分類と同じ交差エントロピーです。\n\nふつう、この予測そのものは目的ではありません。予測させることで、ほかの課題にも役立つ表現をモデルに作らせることが目的です。なお、自己教師あり学習を教師なし学習の一種とする研究者もいるので、どちらの言葉を使うときも、何を指しているのかを説明しましょう。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why does contrastive learning need negative examples, the ones that are not part of the pair?",
      ja: "対照学習に、ペアではない例（負例）が必要なのはなぜですか？",
    },
    short: {
      en: "Because without them the model can win by giving every input the same representation. Every pair would then match perfectly, and the representation would be useless.",
      ja: "負例がないと、すべての入力に同じ表現を与えるだけで、損失を最小にできてしまうからです。その場合、どのペアも完全に一致しますが、表現は何の役にも立ちません。",
    },
    answer: {
      en: "This failure is called collapse. Pushing other examples away makes it expensive, because the partner must be closer than all the rivals, not just close.\n\nMore negatives make the question harder and usually help, which is one reason SimCLR gained from large batches. Negatives are not the only cure, though. Methods such as BYOL and SimSiam use none, and avoid collapse by blocking the gradient through one of the two branches.",
      ja: "この失敗は「崩壊」と呼ばれます。ほかの例を遠ざけるようにすると、崩壊した状態の損失は大きくなります。相手は、ただ近いだけでは足りず、どの競争相手よりも近くなければならないからです。\n\n負例が多いほど問題は難しくなり、ふつうは結果もよくなります。SimCLRが大きなバッチで性能を上げた理由の1つは、これです。ただし、防ぐ方法は負例だけではありません。BYOLやSimSiamのように、負例を使わず、2つの枝の片方で勾配を止めて崩壊を避ける方法もあります。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "You have 200 labeled medical images and a million unlabeled ones. How would you train a classifier?",
      ja: "ラベルつきの医療画像が200枚、ラベルのない画像が100万枚あります。分類器をどのように学習させますか？",
    },
    short: {
      en: "I would pre-train a model on the million images with a self-supervised task, then train a small classifier on its representations with the 200 labels. I would choose the augmentations so that they never change the diagnosis.",
      ja: "まず100万枚の画像を使って自己教師ありの課題でモデルを事前学習し、その表現の上に置いた小さな分類器を、200枚のラベルつき画像で学習させます。データ拡張には、診断を変えない加工だけを選びます。",
    },
    answer: {
      en: "The augmentation is the risky part, because it tells the model what to ignore. Color shifts are fine for photos of cats. If color is a sign of the disease, the same shift teaches the model to throw the sign away. So ask a doctor which changes are harmless.\n\nWith only 200 labels, keep the pre-trained part fixed at first and train one linear layer. Hold out some labeled images for testing, and split by patient, so two images of one person never land on both sides. Then compare with a model trained on the 200 images alone, to check that the pre-training helped.",
      ja: "注意が必要なのは、データ拡張です。何を無視するかを、モデルに教えることになるからです。猫の写真なら、色をずらしても問題ありません。しかし、色が病気の手がかりになる場合、同じ加工をすると、モデルはその手がかりを捨てることを学んでしまいます。そこで、どんな変化なら問題ないかを医師に確認します。\n\nラベルが200枚しかないので、最初は事前学習した部分を固定し、線形の層を1つだけ学習させます。評価用にラベルつきの画像を取り分けるときは、同じ患者の画像が両方に入らないように、患者ごとに分けます。最後に、200枚だけで学習したモデルと比べて、事前学習が役に立ったかを確かめます。",
    },
  },
];
