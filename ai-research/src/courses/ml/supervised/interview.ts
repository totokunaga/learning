import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "How do linear regression and logistic regression differ, and what do they share?",
      ja: "線形回帰とロジスティック回帰は、どこが違い、どこが同じですか？",
    },
    short: {
      en: "Linear regression predicts an amount and is trained with squared error. Logistic regression predicts a probability and is trained with cross-entropy, but both start from the same weighted sum of the features.",
      ja: "線形回帰は量を予測し、2乗誤差で学習します。ロジスティック回帰は確率を予測し、交差エントロピーで学習しますが、特徴量に重みを掛けて足し合わせるところはどちらも同じです。",
    },
    answer: {
      en: "Both compute w · x + b. Linear regression returns that number as it is. Logistic regression passes it through the sigmoid, so the output stays between 0 and 1.\n\nDespite its name, logistic regression is used for classification. Its decision boundary is where w · x + b = 0, which is a straight line in two dimensions and a flat plane in more. The training loop is the same for both, and even the gradient has the same form: the error times the input.",
      ja: "どちらも w · x + b を計算します。線形回帰はその値をそのまま返し、ロジスティック回帰はシグモイドに通して0から1までの値にします。\n\nロジスティック回帰は、「回帰」という名前ですが、分類に使います。決定境界は w · x + b = 0 となる場所で、2次元なら直線、それより高い次元なら平らな面になります。学習ループはどちらも同じで、勾配の形まで「誤差 × 入力」で共通しています。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why do we train a classifier with cross-entropy instead of squared error?",
      ja: "分類器の学習に、2乗誤差ではなく交差エントロピーを使うのはなぜですか？",
    },
    short: {
      en: "Because cross-entropy still gives a large gradient when the model is confident and wrong. Squared error on a sigmoid gives almost none there, so learning stalls.",
      ja: "モデルが自信を持って間違えているときにも、交差エントロピーなら大きな勾配が得られるからです。シグモイドの出力に2乗誤差を使うと、そこで勾配がほとんど0になり、学習が進まなくなります。",
    },
    answer: {
      en: "Take a spam email to which the model gives a 0.01% chance of being spam. The sigmoid is nearly flat there, so the squared error barely changes when a weight moves. With cross-entropy the flat part cancels out, and the gradient with respect to the weighted sum is just p - y, close to its largest possible size.\n\nThere is a second reason. Minimizing cross-entropy is the same as choosing the parameters that make the observed labels most probable. For logistic regression it also gives a bowl-shaped loss with no false valleys.",
      ja: "たとえば、迷惑メールなのに、モデルが「迷惑メールである確率は0.01%」と予測したとします。この付近ではシグモイドがほぼ平らなので、重みを動かしても2乗誤差はほとんど変わりません。交差エントロピーでは、この平らな部分がちょうど打ち消され、重みつきの和に対する勾配は p − y だけになります。この例では、p − y は取りうる最大の大きさに近い値になります。\n\n理由はもう1つあります。交差エントロピーを最小にすることは、観測されたラベルがもっとも起こりやすくなるパラメータを選ぶことと同じです。さらに、ロジスティック回帰では損失がお椀の形になり、途中の谷にはまることがありません。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Your logistic regression gets about half of the training examples right, but a person can separate them at a glance. What do you check?",
      ja: "ロジスティック回帰が、学習データの半分ほどしか正解しません。しかし、人が見れば一目で分けられます。何を確認しますか？",
    },
    short: {
      en: "I would plot the data to see whether any straight boundary could separate it. If none can, I add features or use a model that can bend, and if one can, I look for a bug in the training loop.",
      ja: "まずデータを図に描き、まっすぐな境界で分けられるかを確かめます。分けられないなら、特徴量を足すか、曲がった境界を持てるモデルに替え、分けられるなら、学習ループのバグを探します。",
    },
    answer: {
      en: "When one category surrounds the other, logistic regression on the raw features cannot do much better than guessing, however long you train. Adding the square of each feature fixes it. So does a decision tree, which boxes the inner kind in with a few cuts, and so does a neural network, which learns its own features.\n\nIf a straight line should work, check the usual suspects: labels that do not match their rows, a learning rate that is far too small or too large, features with very different sizes, and a gradient with the wrong sign. The loss curve tells you a lot. It should start near 0.69 for two balanced categories, because that is what guessing one half costs, and then go down.",
      ja: "片方の種類がもう片方を囲んでいる場合、元の特徴量だけを使うロジスティック回帰は、どれだけ学習しても当てずっぽうと大差ありません。それぞれの特徴量の2乗を加えれば解決します。いくつかの切れ目で内側の種類を囲む決定木や、特徴量を自分で学ぶニューラルネットワークを使っても解決します。\n\nまっすぐな境界で分けられるはずなら、よくある原因を順に調べます。行とずれたラベル、小さすぎるか大きすぎる学習率、大きさがばらばらな特徴量、符号を間違えた勾配などです。損失の曲線も大きな手がかりになります。2種類が半々なら、最初の損失は0.69くらいのはずです。どちらにも2分の1の確率を与えたときの損失が、その値だからです。そこから下がっていくかを確かめます。",
    },
  },
];
