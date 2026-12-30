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
    def: { en: "Multiply two vectors number by number and add the results. It is large when both point the same way.", ja: "2つのベクトルの数どうしを掛けて、足し合わせた値です。同じ向きを向いているほど大きくなります。" },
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
    def: { en: "The number of independent directions a matrix keeps. A low rank means it squashes space.", ja: "行列を掛けたあとに残る、独立な方向の数です。ランクが低い行列は、空間をつぶします。" },
  },
  derivative: {
    home: "math/calculus",
    term: { en: "derivative", ja: "導関数（微分）" },
    def: { en: "The slope of a function at one point. It says how fast the output changes when the input grows a little.", ja: "ある点での関数の傾きです。入力を少し増やしたとき、出力がどれだけの速さで変わるかを表します。" },
  },
  gradient: {
    home: "math/calculus",
    term: { en: "gradient", ja: "勾配" },
    def: { en: "All the slopes of a function with many inputs, one per input, put in a vector. It points in the direction of steepest increase.", ja: "入力がたくさんある関数の傾きを、入力ごとに1つずつ並べたベクトルです。値がもっとも急に増える向きを指します。" },
  },
  probabilityDistribution: {
    home: "math/probability",
    term: { en: "probability distribution", ja: "確率分布" },
    def: { en: "A list of the possible outcomes and how likely each one is. The probabilities add up to 1.", ja: "起こりうる結果と、それぞれの起こりやすさをまとめたものです。確率をすべて足すと1になります。" },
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
  gradientDescent: {
    home: "math/optimization",
    term: { en: "gradient descent", ja: "勾配降下法" },
    def: { en: "Repeat one step: move the parameters a little against the gradient, so the loss goes down.", ja: "損失が下がるように、パラメータを勾配と反対の向きへ少しずつ動かす手順を繰り返す方法です。" },
  },
  learningRate: {
    home: "math/optimization",
    term: { en: "learning rate", ja: "学習率" },
    def: { en: "The number that sets how big each step of gradient descent is.", ja: "勾配降下法の1歩の大きさを決める数です。" },
  },
} as const satisfies Terms;
