import type { Terms } from "./types";

export const terms = {
  supervisedLearning: {
    home: "ml/supervised",
    term: { en: "supervised learning", ja: "教師あり学習" },
    def: { en: "Learning a rule from examples that come with the right answers.", ja: "正しい答えのついた例から、規則を学ぶ方法です。" },
  },
  feature: {
    home: "ml/supervised",
    term: { en: "feature", ja: "特徴量" },
    def: { en: "One input number that describes an example, such as the length of a petal.", ja: "例の性質を表す入力の数です。花びらの長さなどがこれにあたります。" },
  },
  label: {
    home: "ml/supervised",
    term: { en: "label", ja: "ラベル" },
    def: { en: "The right answer that comes with an example. The model learns to predict it.", ja: "例についている正しい答えです。モデルは、これを予測できるように学習します。" },
  },
  model: {
    home: "ml/supervised",
    term: { en: "model", ja: "モデル" },
    def: { en: "A function with adjustable numbers inside. It takes an input and gives a prediction.", ja: "中に調整できる数を持つ関数です。入力を受け取り、予測を返します。" },
  },
  parameter: {
    home: "ml/supervised",
    term: { en: "parameter", ja: "パラメータ" },
    def: { en: "One of the adjustable numbers inside a model. Training changes them. Weights are parameters.", ja: "モデルの中にある、調整できる数の1つです。学習によって変わります。重みもパラメータの一種です。" },
  },
  loss: {
    home: "ml/supervised",
    term: { en: "loss", ja: "損失" },
    def: { en: "One number that says how wrong the model's predictions are. Training tries to make it small.", ja: "モデルの予測がどれだけ間違っているかを表す1つの数です。学習では、これを小さくしようとします。" },
  },
  regression: {
    home: "ml/supervised",
    term: { en: "regression", ja: "回帰" },
    def: { en: "Predicting an amount, such as minutes or a price. Linear regression does it with a straight line.", ja: "時間や値段のような量を予測することです。直線を使う場合は、線形回帰と呼びます。" },
  },
  classification: {
    home: "ml/supervised",
    term: { en: "classification", ja: "分類" },
    def: { en: "Predicting a category, such as spam or not spam. Logistic regression does it by turning a weighted sum into a probability.", ja: "迷惑メールかどうかのような、種類を予測することです。ロジスティック回帰では、重みを掛けて足した値を確率に変えて分類します。" },
  },
  decisionBoundary: {
    home: "ml/supervised",
    term: { en: "decision boundary", ja: "決定境界" },
    def: { en: "The place where a model switches from one answer to another.", ja: "モデルの答えが、ある種類から別の種類に切り替わる場所です。" },
  },
  decisionTree: {
    home: "ml/supervised",
    term: { en: "decision tree", ja: "決定木" },
    def: { en: "A model that asks one yes-or-no question about one feature at a time, such as \"Is the petal longer than 4.8 cm?\", and predicts from where the answers lead.", ja: "「花びらは4.8 cmより長いか」のように、1つの特徴量について「はい」か「いいえ」で答える質問を1つずつ重ね、答えの行き着いた先で予測するモデルです。" },
  },
  ensemble: {
    home: "ml/supervised",
    term: { en: "ensemble", ja: "アンサンブル" },
    def: { en: "Many models whose predictions are combined, by a vote or a sum. Random forests and gradient boosting are ensembles of decision trees.", ja: "複数のモデルの予測を、多数決や足し算でまとめたものです。ランダムフォレストや勾配ブースティングは、決定木のアンサンブルです。" },
  },
  unsupervisedLearning: {
    home: "ml/unsupervised",
    term: { en: "unsupervised learning", ja: "教師なし学習" },
    def: { en: "Looking for structure in examples that have no answers attached.", ja: "答えのついていない例から、データの構造を見つける方法です。" },
  },
  clustering: {
    home: "ml/unsupervised",
    term: { en: "clustering", ja: "クラスタリング" },
    def: { en: "Splitting examples into groups, so that those in one group are alike. Each group is a cluster.", ja: "例を、似たものどうしのグループに分けることです。それぞれのグループをクラスタと呼びます。" },
  },
  kMeans: {
    home: "ml/unsupervised",
    term: { en: "k-means", ja: "k平均法" },
    def: { en: "A clustering method. Give each point to the nearest of k centers, move each center to the average of its points, and repeat.", ja: "クラスタリングの方法の1つです。各点をk個の中心のうちもっとも近いものに割り当て、中心を自分の点の平均へ動かすことを繰り返します。" },
  },
  centroid: {
    home: "ml/unsupervised",
    term: { en: "centroid", ja: "重心" },
    def: { en: "The average position of a group of points.", ja: "点の集まりの、平均の位置です。" },
  },
  dimensionalityReduction: {
    home: "ml/unsupervised",
    term: { en: "dimensionality reduction", ja: "次元削減" },
    def: { en: "Describing each example with fewer numbers while keeping most of what matters.", ja: "大事な情報をできるだけ保持しながら、1つの例を表す数の個数を減らすことです。" },
  },
  pca: {
    home: "ml/unsupervised",
    term: { en: "principal component analysis (PCA)", ja: "主成分分析（PCA）" },
    def: { en: "A way to reduce dimensions. It finds the directions in which the data is most spread out and keeps only those.", ja: "次元削減の方法の1つです。データがいちばん大きく散らばる方向を見つけ、その方向だけを保持します。" },
  },
  densityEstimation: {
    home: "ml/unsupervised",
    term: { en: "density estimation", ja: "密度推定" },
    def: { en: "Working out from a sample how likely every possible value is.", ja: "手元のサンプルから、あらゆる値の起こりやすさを推定することです。" },
  },
  generativeModel: {
    home: "ml/unsupervised",
    term: { en: "generative model", ja: "生成モデル" },
    def: { en: "A model that has learned how likely data is and can produce new examples like it.", ja: "データの起こりやすさを学び、それに似た新しい例を作り出せるモデルです。" },
  },
  selfSupervisedLearning: {
    home: "ml/self-supervised",
    term: { en: "self-supervised learning", ja: "自己教師あり学習" },
    def: { en: "Hiding part of the data and training a model to predict it from the rest. No person writes labels.", ja: "データの一部を隠し、残りから当てるようにモデルを学習させる方法です。人がラベルを書く必要はありません。" },
  },
  nextTokenPrediction: {
    home: "ml/self-supervised",
    term: { en: "next-token prediction", ja: "次トークン予測" },
    def: { en: "Predicting the next piece of a text from everything before it.", ja: "文章のそれまでの部分だけを見て、次に来るひとかけらを予測することです。" },
  },
  maskedPrediction: {
    home: "ml/self-supervised",
    term: { en: "masked prediction", ja: "マスク予測" },
    def: { en: "Hiding some pieces in the middle of the data and predicting them from both sides.", ja: "データの途中をいくつか隠し、その両側を見て当てることです。" },
  },
  dataAugmentation: {
    home: "ml/self-supervised",
    term: { en: "data augmentation", ja: "データ拡張" },
    def: { en: "Making new versions of an example with changes that keep its meaning, such as cropping a photo.", ja: "写真の切り抜きのように、意味を変えない加工をして、例の別バージョンを作ることです。" },
  },
  contrastiveLearning: {
    home: "ml/self-supervised",
    term: { en: "contrastive learning", ja: "対照学習" },
    def: { en: "Training a model so that two versions of the same thing get similar vectors and different things get different ones.", ja: "同じものの2つのバージョンには似たベクトルを、違うものには離れたベクトルを与えるように、モデルを学習させる方法です。" },
  },
  representation: {
    home: "ml/self-supervised",
    term: { en: "representation", ja: "表現" },
    def: { en: "The list of numbers a model computes to describe an input. A good one keeps what matters for later tasks.", ja: "モデルが入力の特徴を表すために計算する、数の並びです。よい表現は、あとの課題に必要な情報を保持しています。" },
  },
  transferLearning: {
    home: "ml/self-supervised",
    term: { en: "transfer learning", ja: "転移学習" },
    def: { en: "Using what a model learned on one task for another task.", ja: "ある課題でモデルが学んだことを、別の課題に使うことです。" },
  },
  overfitting: {
    home: "ml/evaluation",
    term: { en: "overfitting", ja: "過学習" },
    def: { en: "When a model memorizes its training examples, noise included, and does worse on new data.", ja: "モデルが学習用の例をノイズまで丸暗記してしまい、新しいデータではかえって成績が悪くなることです。" },
  },
  generalization: {
    home: "ml/evaluation",
    term: { en: "generalization", ja: "汎化" },
    def: { en: "How well a model does on data it did not see in training.", ja: "学習で見ていないデータに対して、モデルがどれだけうまく働くかを表します。" },
  },
  policy: {
    home: "ml/rl-basics",
    term: { en: "policy", ja: "方策" },
    def: { en: "The rule an agent uses to choose its next action, usually a probability for each action.", ja: "エージェントが次の行動を選ぶための規則です。ふつうは、行動ごとの確率で表します。" },
  },
  reward: {
    home: "ml/rl-basics",
    term: { en: "reward", ja: "報酬" },
    def: { en: "A number that tells the agent how good the result of its action was.", ja: "行動の結果がどれだけよかったかを、エージェントに伝える数です。" },
  },
  agent: {
    home: "ml/rl-basics",
    term: { en: "agent", ja: "エージェント" },
    def: { en: "The program that learns by choosing actions, such as a move in a game or the next word of an answer.", ja: "ゲームの手や、答えの次の単語のような行動を、自分で選びながら学ぶプログラムです。" },
  },
  environment: {
    home: "ml/rl-basics",
    term: { en: "environment", ja: "環境" },
    def: { en: "Everything the agent acts on. It answers each action with a new state and a reward.", ja: "エージェントが働きかける相手のすべてです。行動を受け取り、新しい状態と報酬を返します。" },
  },
  state: {
    home: "ml/rl-basics",
    term: { en: "state", ja: "状態" },
    def: { en: "What the agent knows about its situation when it chooses an action.", ja: "行動を選ぶときに、エージェントが知っている状況のことです。" },
  },
  exploration: {
    home: "ml/rl-basics",
    term: { en: "exploration and exploitation", ja: "探索と活用" },
    def: { en: "Exploration tries actions you know little about. Exploitation uses the one that looks best so far.", ja: "探索は、まだよく知らない行動を試すことです。活用は、これまででいちばんよさそうな行動を使うことです。" },
  },
  return: {
    home: "ml/rl-basics",
    term: { en: "return", ja: "収益" },
    def: { en: "The sum of all rewards from now on. Later ones are multiplied by a discount below 1, so they count less.", ja: "今から先のすべての報酬の合計です。遠い先の報酬ほど、1より小さい割引率を多く掛けて、小さく数えます。" },
  },
  valueFunction: {
    home: "ml/rl-basics",
    term: { en: "value function", ja: "価値関数" },
    def: { en: "A function that says how much return to expect from a state or an action.", ja: "ある状態や行動から、どれだけの収益を期待できるかを返す関数です。" },
  },
  qLearning: {
    home: "ml/rl-basics",
    term: { en: "Q-learning", ja: "Q学習" },
    def: { en: "A method that learns the value of each action in each state from single moves, by using the value of the next state.", ja: "次の状態の価値を使って、それぞれの状態での各行動の価値を、1回動くたびに学ぶ方法です。" },
  },
  bellmanEquation: {
    home: "ml/rl-basics",
    term: { en: "Bellman equation", ja: "ベルマン方程式" },
    def: { en: "The rule that the value of an action equals the reward you expect from it, plus the discounted value of the best action that follows.", ja: "ある行動の価値は、その行動から期待できる報酬に、次の最良の行動の価値を割り引いて足したものに等しい、という関係です。" },
  },
  onPolicy: {
    home: "ml/rl-basics",
    term: { en: "on-policy", ja: "オンポリシー" },
    def: { en: "Learning only from actions that the current policy chose. When the policy changes, older data no longer fits.", ja: "いまの方策が選んだ行動だけから学ぶことです。方策が変わると、それより前のデータは使えなくなります。" },
  },
  offPolicy: {
    home: "ml/rl-basics",
    term: { en: "off-policy", ja: "オフポリシー" },
    def: { en: "Learning about one policy from actions that another one chose, such as old data, random tries, or another model.", ja: "ある方策について、別の方策が選んだ行動から学ぶことです。古いデータや、ランダムに試した行動、別のモデルの出力なども使えます。" },
  },
  empiricalRisk: {
    home: "ml/learning-theory",
    term: { en: "empirical risk", ja: "経験リスク" },
    def: { en: "The average loss on the examples you have.", ja: "手元にある例での、損失の平均です。" },
  },
  trueRisk: {
    home: "ml/learning-theory",
    term: { en: "true risk", ja: "真のリスク" },
    def: { en: "The average loss over every case the model could ever meet. It can only be estimated.", ja: "モデルが出会いうるすべての場面での、損失の平均です。推定することしかできません。" },
  },
  generalizationGap: {
    home: "ml/learning-theory",
    term: { en: "generalization gap", ja: "汎化ギャップ" },
    def: { en: "How much worse a model does on new data than on the examples it learned from.", ja: "学習に使った例と比べて、新しいデータでの成績がどれだけ悪くなるかを表す差です。" },
  },
  hypothesisClass: {
    home: "ml/learning-theory",
    term: { en: "hypothesis class", ja: "仮説クラス" },
    def: { en: "All the rules a learning method can choose from, such as all straight lines.", ja: "学習の方法が選べる規則の全体です。たとえば、すべての直線がこれにあたります。" },
  },
  unionBound: {
    home: "ml/learning-theory",
    term: { en: "union bound", ja: "和集合上界（ユニオンバウンド）" },
    def: { en: "The chance that at least one of several things happens is at most the sum of their chances.", ja: "いくつかの出来事のうち少なくとも1つが起こる確率は、それぞれの確率の合計を超えない、という不等式です。" },
  },
  vcDimension: {
    home: "ml/learning-theory",
    term: { en: "VC dimension", ja: "VC次元" },
    def: { en: "The largest number of points that a set of rules can label in every possible way. It measures flexibility.", ja: "規則の集まりが、ありうるすべてのラベルのつけ方を実現できる点の数の、最大値です。柔軟さを表します。" },
  },
  biasVarianceTradeoff: {
    home: "ml/learning-theory",
    term: { en: "bias-variance tradeoff", ja: "バイアスとバリアンスのトレードオフ" },
    def: { en: "A simple model misses the truth in the same way every time (bias). A flexible one changes with every sample (variance). Lowering one often raises the other.", ja: "単純なモデルは毎回同じように外れ（バイアス）、柔軟なモデルはサンプルごとに答えが変わります（バリアンス）。片方を下げると、もう片方が上がりやすくなります。" },
  },
  doubleDescent: {
    home: "ml/learning-theory",
    term: { en: "double descent", ja: "二重降下" },
    def: { en: "As a model grows, its error on new data falls, rises, and then falls a second time.", ja: "モデルを大きくしていくと、新しいデータでの誤差が、下がり、上がり、もう一度下がる現象です。" },
  },
  validationSet: {
    home: "ml/evaluation",
    term: { en: "validation set", ja: "検証データ" },
    def: { en: "Examples kept out of training and used to compare settings, such as the size of the model.", ja: "学習には使わず、モデルの大きさなどの設定を比べるために使う例です。" },
  },
  testSet: {
    home: "ml/evaluation",
    term: { en: "test set", ja: "テストデータ" },
    def: { en: "Examples that stay sealed until the end and are used once, to measure the finished model.", ja: "最後まで見ずに取っておき、完成したモデルを測るために一度だけ使う例です。" },
  },
  regularization: {
    home: "ml/evaluation",
    term: { en: "regularization", ja: "正則化" },
    def: { en: "Anything that keeps a model from fitting noise. The most common form adds a penalty for large weights to the loss.", ja: "モデルがノイズにまで合わせてしまうのを防ぐ工夫です。よく使われるのは、大きな重みに対する罰を損失に加える方法です。" },
  },
  crossValidation: {
    home: "ml/evaluation",
    term: { en: "cross-validation", ja: "交差検証" },
    def: { en: "Splitting the data into parts, holding out each part in turn, and averaging the scores.", ja: "データをいくつかの組に分け、1組ずつ順番に検証に回して、点数を平均する方法です。" },
  },
  precision: {
    home: "ml/evaluation",
    term: { en: "precision", ja: "適合率" },
    def: { en: "Of everything the model flagged, the share that was right.", ja: "モデルが「当てはまる」と判定したもののうち、本当に当てはまっていたものの割合です。" },
  },
  recall: {
    home: "ml/evaluation",
    term: { en: "recall", ja: "再現率" },
    def: { en: "Of everything the model should have flagged, the share it did flag.", ja: "本当に当てはまるもののうち、モデルが見つけられたものの割合です。" },
  },
  f1Score: {
    home: "ml/evaluation",
    term: { en: "F1 score", ja: "F1スコア" },
    def: { en: "One score made from precision P and recall R, 2PR / (P + R). Unlike their plain average, it is high only when both are high.", ja: "適合率Pと再現率Rから作る1つの点数で、2PR / (P + R) です。単純な平均と違い、両方が高いときだけ高くなります。" },
  },
  rocCurve: {
    home: "ml/evaluation",
    term: { en: "ROC curve", ja: "ROC曲線" },
    def: { en: "One point per threshold, with the share of negatives wrongly flagged across and recall up. The area under it, the AUC, is the chance that a random positive scores above a random negative.", ja: "しきい値ごとに、誤って判定された陰性の割合を横に、再現率を縦にとって点を打った曲線です。その下の面積AUCは、ランダムに選んだ陽性が、ランダムに選んだ陰性より高いスコアを得る確率です。" },
  },
  ablation: {
    home: "ml/evaluation",
    term: { en: "ablation", ja: "アブレーション" },
    def: { en: "An experiment that removes or changes one part of a method and keeps everything else the same, to measure what that part adds.", ja: "手法の一部だけを取り除いたり変えたりし、ほかはすべて同じにして、その部分がどれだけ役に立っているかを測る実験です。" },
  },
  dataLeakage: {
    home: "ml/evaluation",
    term: { en: "data leakage", ja: "データリーケージ" },
    def: { en: "When training uses information that would not be there in real use, such as the answers to the test.", ja: "テストの答えのように、実際に使うときには手に入らない情報が、学習に使われてしまうことです。" },
  },
} as const satisfies Terms;
