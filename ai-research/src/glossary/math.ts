import type { Terms } from "./types";

export const terms = {
  vector: {
    home: "math/linear-algebra",
    term: { en: "vector", ja: "ベクトル" },
    def: { en: "An ordered list of numbers, such as (3, 1). You can draw it as an arrow or a point.", ja: "(3, 1) のように、数を順番に並べたものです。矢印や点として描けます。" },
  },
  matrix: {
    home: "math/linear-algebra",
    term: { en: "matrix", ja: "行列" },
    def: { en: "A table of numbers with rows and columns. Multiplying a vector by it gives a new vector.", ja: "数を行と列に並べた表です。ベクトルに掛けると、新しいベクトルになります。" },
  },
  dotProduct: {
    home: "math/linear-algebra",
    term: { en: "dot product", ja: "内積" },
    def: { en: "Multiply two vectors number by number and add the results. It is large when both point the same way.", ja: "2つのベクトルの同じ位置にある数どうしを掛けて、足し合わせた値です。同じ向きを向いているほど大きくなります。" },
  },
  cosineSimilarity: {
    home: "math/linear-algebra",
    term: { en: "cosine similarity", ja: "コサイン類似度" },
    def: { en: "The dot product divided by both lengths. It runs from -1 to 1 and compares direction only.", ja: "内積を両方のベクトルの長さで割った値です。-1から1までの値を取り、向きだけを比べます。" },
  },
  matrixMultiplication: {
    home: "math/linear-algebra",
    term: { en: "matrix multiplication", ja: "行列の積" },
    def: { en: "Combining two matrices into one. Each result cell is the dot product of a row of the first and a column of the second.", ja: "2つの行列から1つの行列を作る計算です。結果の各マスは、1つ目の行と2つ目の列の内積です。" },
  },
  rank: {
    home: "math/linear-algebra",
    term: { en: "rank", ja: "ランク（階数）" },
    def: { en: "The number of independent directions a matrix keeps. A low rank means it squashes space.", ja: "行列を掛けたあとに保持される、独立な方向の数です。ランクが低い行列は、空間をつぶします。" },
  },
  norm: {
    home: "math/linear-algebra",
    term: { en: "norm", ja: "ノルム" },
    def: { en: "The length of a vector. Square each of its numbers, add them, and take the square root, so (3, 4) has norm 5.", ja: "ベクトルの長さです。数をそれぞれ2乗して足し、その平方根を取ります。たとえば (3, 4) のノルムは5です。" },
  },
  transpose: {
    home: "math/linear-algebra",
    term: { en: "transpose", ja: "転置" },
    def: { en: "Turning the rows of a matrix into its columns. The transpose of a 3 × 2 matrix A is a 2 × 3 matrix, written Aᵀ.", ja: "行列の行と列を入れ替えることです。3 × 2 の行列Aを転置すると 2 × 3 の行列になり、Aᵀ と書きます。" },
  },
  eigenvector: {
    home: "math/linear-algebra",
    term: { en: "eigenvector", ja: "固有ベクトル" },
    def: { en: "An arrow whose direction a matrix does not turn. The matrix only stretches it, shrinks it, or flips it, and that factor is its eigenvalue.", ja: "行列を掛けても向きが変わらない矢印です。伸びるか、縮むか、反対向きになるだけで、その倍率を固有値と呼びます。" },
  },
  singularValue: {
    home: "math/linear-algebra",
    term: { en: "singular value", ja: "特異値" },
    def: { en: "Any matrix can be done as a turn, a stretch along the axes, and another turn. The singular values are the factors of that stretch.", ja: "どんな行列も「回す、軸に沿って伸び縮みさせる、もう一度回す」の3つに分けられます。そのときの伸び縮みの倍率が特異値です。" },
  },
  slope: {
    home: "math/calculus",
    term: { en: "slope", ja: "傾き" },
    def: { en: "How much a line rises when you move 1 to the right. A line that falls has a negative slope.", ja: "右へ1進んだときに、線がどれだけ上がるかを表す数です。下がっていく線では、マイナスになります。" },
  },
  tangentLine: {
    home: "math/calculus",
    term: { en: "tangent line", ja: "接線" },
    def: { en: "The straight line that touches a curve at one point and is just as steep as the curve there.", ja: "曲線と1つの点で触れ、その点での曲線と同じ傾きを持つ直線です。" },
  },
  derivative: {
    home: "math/calculus",
    term: { en: "derivative", ja: "微分（微分係数）" },
    def: { en: "The slope of a function at one point. It says how fast the output changes when the input grows a little.", ja: "ある点での関数の傾きです。入力を少し増やしたとき、出力がどれだけの速さで変わるかを表します。" },
  },
  gradient: {
    home: "math/calculus",
    term: { en: "gradient", ja: "勾配" },
    def: { en: "All the slopes of a function with many inputs, one per input, put in a vector. It points in the direction of steepest increase.", ja: "入力がたくさんある関数の傾きを、入力ごとに1つずつ並べたベクトルです。値がもっとも急に増える向きを指します。" },
  },
  partialDerivative: {
    home: "math/calculus",
    term: { en: "partial derivative", ja: "偏微分（偏導関数）" },
    def: { en: "The slope of a function when you change one input and keep all the others fixed.", ja: "入力が複数ある関数で、1つの入力だけを動かし、ほかは固定したときの傾きです。" },
  },
  contourLine: {
    home: "math/calculus",
    term: { en: "contour line", ja: "等高線" },
    def: { en: "A line on a map that joins places with the same height. Lines close together mean steep ground.", ja: "地図の上で、同じ高さの場所を結んだ線です。線の間隔が狭いところは、急な坂です。" },
  },
  chainRule: {
    home: "math/calculus",
    term: { en: "chain rule", ja: "連鎖律" },
    def: { en: "When one function feeds the next, the rate of change of the whole is the product of the rates of each step.", ja: "ある関数の出力が次の関数の入力になるとき、全体の変化の割合は、各段階の割合の積になるという規則です。" },
  },
  randomVariable: {
    home: "math/probability",
    term: { en: "random variable", ja: "確率変数" },
    def: { en: "A quantity whose value depends on chance, such as the number a die shows.", ja: "サイコロの目のように、偶然によって値が決まる量です。" },
  },
  probabilityDistribution: {
    home: "math/probability",
    term: { en: "probability distribution", ja: "確率分布" },
    def: { en: "A list of the possible outcomes and how likely each one is. The probabilities add up to 1.", ja: "起こりうる結果と、それぞれの起こりやすさをまとめたものです。確率をすべて足すと1になります。" },
  },
  expectedValue: {
    home: "math/probability",
    term: { en: "expected value", ja: "期待値" },
    def: { en: "The average you would get over a huge number of tries. Multiply each outcome by its probability and add.", ja: "とてもたくさん試したときに得られる平均です。それぞれの結果に確率を掛けて、足し合わせます。" },
  },
  variance: {
    home: "math/probability",
    term: { en: "variance", ja: "分散" },
    def: { en: "Take each value's distance from the average, square it, and average the squares. It says how spread out the values are. Its square root is the standard deviation.", ja: "それぞれの値と平均との差を2乗し、さらに平均した値で、ばらつきの大きさを表します。その平方根を標準偏差と呼びます。" },
  },
  confidenceInterval: {
    home: "math/probability",
    term: { en: "confidence interval", ja: "信頼区間" },
    def: { en: "A range around an estimate. A 95% interval is built so that about 95 of 100 repeats of the experiment would catch the true value.", ja: "推定値のまわりの範囲です。95%信頼区間は、同じ実験を100回繰り返すと、およそ95回はその範囲に本当の値が入るように作ります。" },
  },
  conditionalProbability: {
    home: "math/probability",
    term: { en: "conditional probability", ja: "条件付き確率" },
    def: { en: "How likely A is once you know that B happened. It is written P(A | B).", ja: "Bが起きたとわかっているときに、Aが起こる確率です。P(A | B) と書きます。" },
  },
  bayesRule: {
    home: "math/probability",
    term: { en: "Bayes' rule", ja: "ベイズの定理" },
    def: { en: "A formula that turns P(B | A) into P(A | B). It uses how common A was before you saw B.", ja: "P(B | A) から P(A | B) を求める公式です。Bを見る前に、Aがどれくらい起こりやすかったかを使います。" },
  },
  normalDistribution: {
    home: "math/probability",
    term: { en: "normal distribution", ja: "正規分布" },
    def: { en: "The bell curve. The average sets its middle, and the standard deviation, a measure of spread, sets its width.", ja: "釣り鐘型の曲線で表される分布です。平均が中央の位置を、ばらつきを表す標準偏差が幅を決めます。" },
  },
  maximumLikelihood: {
    home: "math/probability",
    term: { en: "maximum likelihood", ja: "最尤推定" },
    def: { en: "Choosing the parameters that make the data you saw as likely as possible.", ja: "実際に観測したデータがもっとも起こりやすくなるように、パラメータを選ぶ方法です。" },
  },
  surprise: {
    home: "math/information-theory",
    term: { en: "surprise", ja: "驚き（情報量）" },
    def: { en: "How unexpected an outcome is, in bits. It is the base-2 logarithm of 1 divided by the probability, so rare outcomes score high.", ja: "ある結果がどれだけ意外かを、ビットで表した値です。確率の逆数の、2を底とする対数なので、めったに起きないことほど大きくなります。" },
  },
  bit: {
    home: "math/information-theory",
    term: { en: "bit", ja: "ビット" },
    def: { en: "The information in the answer to a yes-or-no question when both answers are equally likely.", ja: "「はい」と「いいえ」が同じ確率で起こる質問の、答え1つ分の情報量です。" },
  },
  entropy: {
    home: "math/information-theory",
    term: { en: "entropy", ja: "エントロピー" },
    def: { en: "The average surprise of a random outcome, often measured in bits. A fair coin has 1 bit.", ja: "ランダムな結果に対する驚きの平均で、よくビットで測ります。公平なコインなら1ビットです。" },
  },
  crossEntropy: {
    home: "math/information-theory",
    term: { en: "cross-entropy", ja: "交差エントロピー" },
    def: { en: "The average surprise when the truth follows one distribution but you predicted another. Language models are trained to lower it.", ja: "実際の分布とは別の分布を予測していたときの、驚きの平均です。言語モデルは、これを下げるように学習します。" },
  },
  klDivergence: {
    home: "math/information-theory",
    term: { en: "KL divergence", ja: "KLダイバージェンス" },
    def: { en: "The extra surprise you pay for predicting the wrong distribution. It is 0 only when the two distributions are equal.", ja: "間違った分布を予測したために余分に生じる驚きです。2つの分布が等しいときだけ0になります。" },
  },
  perplexity: {
    home: "math/information-theory",
    term: { en: "perplexity", ja: "パープレキシティ" },
    def: { en: "A language model's average surprise, turned into a number of choices. A value of 8 means it is as unsure as if it picked among 8 equally likely options.", ja: "言語モデルの驚きの平均を、選択肢の数に直した値です。8なら、同じ確率の選択肢8個から選ぶのと同じくらい迷っていることを表します。" },
  },
  gradientDescent: {
    home: "math/optimization",
    term: { en: "gradient descent", ja: "勾配降下法" },
    def: { en: "Repeat one step: move the parameters a little against the gradient, so the loss goes down.", ja: "損失が下がるように、パラメータを勾配と反対の向きへ少しずつ動かす手順を繰り返す方法です。" },
  },
  learningRate: {
    home: "math/optimization",
    term: { en: "learning rate", ja: "学習率" },
    def: { en: "The number that sets how big each step of gradient descent is.", ja: "勾配降下法のステップ幅を決める数です。" },
  },
  convex: {
    home: "math/optimization",
    term: { en: "convex function", ja: "凸関数" },
    def: { en: "A function shaped like a bowl. Every way down leads to its lowest value.", ja: "お椀のような形の関数です。どこから下りていっても、いちばん低い値にたどり着きます。" },
  },
  localMinimum: {
    home: "math/optimization",
    term: { en: "local minimum", ja: "局所最小値" },
    def: { en: "A point that is lower than everything close to it. Another place farther away may be lower still.", ja: "すぐ近くのどこよりも低い点です。ただし、離れた場所にもっと低い点があるかもしれません。" },
  },
  stochasticGradientDescent: {
    home: "math/optimization",
    term: { en: "stochastic gradient descent (SGD)", ja: "確率的勾配降下法（SGD）" },
    def: { en: "Gradient descent that estimates each step from a few random examples instead of all of them.", ja: "すべての例ではなく、ランダムに選んだ少数の例から、1ステップごとの勾配を推定する勾配降下法です。" },
  },
  saddlePoint: {
    home: "math/optimization",
    term: { en: "saddle point", ja: "鞍点" },
    def: { en: "A flat point that is the lowest place in one direction and the highest in another, like the middle of a mountain pass.", ja: "ある向きではいちばん低く、別の向きではいちばん高い、平らな点です。峠の中央がこの形をしています。" },
  },
  hessian: {
    home: "math/optimization",
    term: { en: "Hessian", ja: "ヘッセ行列" },
    def: { en: "The matrix of second derivatives: how fast each slope changes when each input moves. It says how sharply the loss curves in every direction.", ja: "2階微分、つまり各入力を動かしたときに各傾きがどれだけ速く変わるかを並べた行列です。損失があらゆる向きにどれだけ急に曲がっているかを表します。" },
  },
  momentum: {
    home: "math/optimization",
    term: { en: "momentum", ja: "モメンタム" },
    def: { en: "Adding a fading sum of past gradients to each step, so steps grow when the direction stays the same.", ja: "過去の勾配を少しずつ薄めながら足し合わせ、各ステップに加える方法です。同じ向きが続くと、ステップ幅が大きくなります。" },
  },
  adam: {
    home: "math/optimization",
    term: { en: "Adam", ja: "Adam" },
    def: { en: "A training method that uses momentum and also gives every parameter its own step size, based on how large its recent gradients were.", ja: "モメンタムに加えて、最近の勾配の大きさをもとに、パラメータごとにステップ幅を決める学習方法です。" },
  },
} as const satisfies Terms;
