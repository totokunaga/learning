import type { Terms } from "./types";

export const terms = {
  neuralNetwork: {
    home: "dl/neural-networks",
    term: { en: "neural network", ja: "ニューラルネットワーク" },
    def: { en: "A model made of layers. Each layer multiplies by a matrix, adds a bias, and applies a simple curve.", ja: "層を重ねて作るモデルです。各層では、行列を掛け、バイアスを足し、簡単な曲線の関数を通します。" },
  },
  layer: {
    home: "dl/neural-networks",
    term: { en: "layer", ja: "層" },
    def: { en: "One step of a neural network. It turns a vector of numbers into another vector.", ja: "ニューラルネットワークの1段分の計算です。数のベクトルを、別のベクトルに変えます。" },
  },
  neuron: {
    home: "dl/neural-networks",
    term: { en: "neuron", ja: "ニューロン" },
    def: { en: "The smallest unit of a neural network. It multiplies its inputs by weights, adds them up with a bias, and applies a simple curve.", ja: "ニューラルネットワークの最小の単位です。入力に重みを掛けて、バイアスといっしょに足し合わせ、簡単な曲線の関数を通します。" },
  },
  weight: {
    home: "dl/neural-networks",
    term: { en: "weight", ja: "重み" },
    def: { en: "A number that an input is multiplied by. It sets how much, and in which direction, that input counts.", ja: "入力に掛ける数です。その入力がどれだけ、どちらの向きに影響するかを決めます。" },
  },
  neuronBias: {
    home: "dl/neural-networks",
    term: { en: "bias (of a neuron)", ja: "バイアス（ニューロンの）" },
    def: { en: "A number added to a neuron's sum, whatever the inputs are. It shifts the point where the neuron says yes.", ja: "入力が何であっても、ニューロンの合計に足される数です。ニューロンが「はい」と答え始める位置をずらします。" },
  },
  activationFunction: {
    home: "dl/neural-networks",
    term: { en: "activation function", ja: "活性化関数" },
    def: { en: "The simple curve a neuron applies to its sum. Because it is not a straight line, stacked layers can draw bent boundaries.", ja: "ニューロンが合計の値に通す、簡単な曲線の関数です。直線ではないので、層を重ねると曲がった境界を作れます。" },
  },
  hiddenLayer: {
    home: "dl/neural-networks",
    term: { en: "hidden layer", ja: "隠れ層" },
    def: { en: "A layer between the input and the output. The data never says what its numbers should be.", ja: "入力と出力の間にある層です。その値がいくつになるべきかは、データには書かれていません。" },
  },
  depthAndWidth: {
    home: "dl/neural-networks",
    term: { en: "depth and width", ja: "深さと幅" },
    def: { en: "Depth is the number of layers in a network. Width is the number of neurons in one layer.", ja: "深さはネットワークの層の数で、幅は1つの層にあるニューロンの数です。" },
  },
  universalApproximation: {
    home: "dl/neural-networks",
    term: { en: "universal approximation theorem", ja: "普遍近似定理" },
    def: { en: "The proof that a network with one wide enough hidden layer can come as close as you like to any continuous function on a limited range.", ja: "十分に幅の広い隠れ層が1つあれば、ネットワークは限られた範囲のどんな連続関数にも好きなだけ近づけるという定理です。" },
  },
  backpropagation: {
    home: "dl/backprop",
    term: { en: "backpropagation", ja: "誤差逆伝播法（バックプロパゲーション）" },
    def: { en: "Going backward through a network with the chain rule to find the gradient of the loss for every parameter.", ja: "連鎖律を使ってネットワークを後ろ向きにたどり、すべてのパラメータについて損失の勾配を求める方法です。略して逆伝播とも呼びます。" },
  },
  forwardPass: {
    home: "dl/backprop",
    term: { en: "forward pass", ja: "順伝播（フォワードパス）" },
    def: { en: "Running a network from the input to the output, one layer after another, to get a prediction and a loss.", ja: "入力から出力へ、層を1つずつ順に計算し、予測と損失を求めることです。" },
  },
  localSlope: {
    home: "dl/backprop",
    term: { en: "local slope", ja: "局所的な傾き" },
    def: { en: "The slope of a single step in a calculation. It says how much that step's output changes when its own input grows a little.", ja: "計算の1ステップだけに注目した傾きです。そのステップの入力が少し増えたとき、出力がどれだけ変わるかを表します。" },
  },
  backwardPass: {
    home: "dl/backprop",
    term: { en: "backward pass", ja: "バックワードパス（逆方向の計算）" },
    def: { en: "The trip from the loss back to the first layer that works out the gradient of every weight.", ja: "損失から最初の層まで戻りながら、すべての重みの勾配を求める計算です。" },
  },
  vanishingGradient: {
    home: "dl/backprop",
    term: { en: "vanishing gradient", ja: "勾配消失" },
    def: { en: "When the gradient shrinks at every layer on the way back, so the first layers get almost none and stop learning.", ja: "後ろへ戻るたびに勾配が小さくなり、最初のほうの層にほとんど届かず、学習が進まなくなることです。" },
  },
  numericalDifferentiation: {
    home: "dl/autodiff",
    term: { en: "numerical differentiation", ja: "数値微分" },
    def: { en: "Estimating a slope by changing an input a little and measuring how much the output moves. It is simple but not exact.", ja: "入力を少しだけ変え、出力がどれだけ動くかを測って傾きを見積もる方法です。簡単ですが、正確ではありません。" },
  },
  symbolicDifferentiation: {
    home: "dl/autodiff",
    term: { en: "symbolic differentiation", ja: "記号微分" },
    def: { en: "Turning a formula into a new formula for its slope with the rules of calculus, as you do on paper.", ja: "微分の規則を使って、式から、その傾きを表す新しい式を作る方法です。紙の上で行う微分と同じです。" },
  },
  automaticDifferentiation: {
    home: "dl/autodiff",
    term: { en: "automatic differentiation", ja: "自動微分" },
    def: { en: "Recording each small step of a calculation and combining the slopes of those steps with the chain rule. Often called autodiff.", ja: "計算の小さなステップを1つずつ記録し、それぞれの傾きを連鎖律で組み合わせる方法です。英語ではautodiffとも呼ばれます。" },
  },
  computationGraph: {
    home: "dl/autodiff",
    term: { en: "computation graph", ja: "計算グラフ" },
    def: { en: "A drawing or record of a calculation. Each step is a node, and arrows show which results it uses.", ja: "計算の手順を表した図や記録です。各ステップが1つのノード（点）になり、どの結果を使ったかを矢印で示します。" },
  },
  reverseMode: {
    home: "dl/autodiff",
    term: { en: "reverse mode", ja: "リバースモード" },
    def: { en: "Automatic differentiation that goes from one output back to the inputs. One trip gives the slope for every input.", ja: "1つの出力から入力へさかのぼる自動微分です。1回戻るだけで、すべての入力についての傾きがわかります。" },
  },
  forwardMode: {
    home: "dl/autodiff",
    term: { en: "forward mode", ja: "フォワードモード" },
    def: { en: "Automatic differentiation that goes from one input to the outputs. One trip gives the slopes for that input only.", ja: "1つの入力から出力へ進む自動微分です。1回でわかるのは、その入力についての傾きだけです。" },
  },
  jacobian: {
    home: "dl/autodiff",
    term: { en: "Jacobian", ja: "ヤコビ行列" },
    def: { en: "The table of all slopes of a function with many inputs and outputs. It has one row per output and one column per input.", ja: "入力と出力がたくさんある関数の傾きを、すべて並べた表です。出力ごとに1行、入力ごとに1列あります。" },
  },
  vectorJacobianProduct: {
    home: "dl/autodiff",
    term: { en: "vector-Jacobian product (VJP)", ja: "ベクトル・ヤコビ行列積（VJP）" },
    def: { en: "The calculation that one step does in reverse mode. It turns the gradient for its outputs into the gradient for its inputs, without building the table.", ja: "リバースモードで1つのステップが行う計算です。表そのものは作らずに、出力についての勾配を入力についての勾配に変えます。" },
  },
  mlp: {
    home: "dl/architectures",
    term: { en: "multilayer perceptron (MLP)", ja: "多層パーセプトロン（MLP）" },
    def: { en: "A network of layers where every neuron is connected to every number of the layer before it.", ja: "層を重ねたネットワークで、どのニューロンも、1つ前の層のすべての数とつながっています。" },
  },
  inductiveBias: {
    home: "dl/architectures",
    term: { en: "inductive bias", ja: "帰納バイアス" },
    def: { en: "What a model's design assumes about the data before it sees any. A good match lets it learn from fewer examples.", ja: "データを見る前から、モデルの設計に組み込まれている仮定です。データに合っていれば、少ない例からでも学べます。" },
  },
  convolution: {
    home: "dl/architectures",
    term: { en: "convolution", ja: "畳み込み" },
    def: { en: "Sliding one small filter over the input and taking a dot product at every position.", ja: "1つの小さなフィルターを入力の上で滑らせ、それぞれの位置で内積を取る計算です。" },
  },
  imageFilter: {
    home: "dl/architectures",
    term: { en: "filter (kernel)", ja: "フィルター（カーネル）" },
    def: { en: "A small table of weights that looks for one pattern, such as an upright line. Training chooses its numbers.", ja: "縦の線など、1つの模様を探すための小さな重みの表です。中の数は学習で決まります。" },
  },
  pooling: {
    home: "dl/architectures",
    term: { en: "pooling", ja: "プーリング" },
    def: { en: "Shrinking a table of numbers by keeping one number per small block, such as the largest.", ja: "小さなブロックごとに、最大値などの1つの数だけを保持して、数の表を縮める処理です。" },
  },
  cnn: {
    home: "dl/architectures",
    term: { en: "convolutional neural network (CNN)", ja: "畳み込みニューラルネットワーク（CNN）" },
    def: { en: "A network built from layers of sliding filters. It suits images.", ja: "滑らせて使うフィルターの層を重ねたネットワークです。画像に向いています。" },
  },
  rnn: {
    home: "dl/architectures",
    term: { en: "recurrent neural network (RNN)", ja: "再帰型ニューラルネットワーク（RNN）" },
    def: { en: "A network that reads a sequence one step at a time and carries a summary, the hidden state, to the next step.", ja: "系列を1つずつ順に読み、隠れ状態という要約を次のステップへ引き継いでいくネットワークです。" },
  },
  lstm: {
    home: "dl/architectures",
    term: { en: "long short-term memory (LSTM)", ja: "長・短期記憶（LSTM）" },
    def: { en: "A recurrent network with a separate memory and gates that decide what to forget, store, and show.", ja: "専用の記憶と、何を忘れ、何を書き込み、何を出すかを決めるゲートを持つ再帰型ネットワークです。" },
  },
  residualConnection: {
    home: "dl/architectures",
    term: { en: "residual connection", ja: "残差接続" },
    def: { en: "A shortcut that adds a layer's input to its output, so signals and gradients can pass the layer unchanged.", ja: "層の入力を出力にそのまま足す近道です。信号も勾配も、変わらずに層を通り抜けられます。" },
  },
  tensor: {
    home: "dl/pytorch",
    term: { en: "tensor", ja: "テンソル" },
    def: { en: "A grid of numbers with any number of dimensions. A vector has one dimension and a matrix has two.", ja: "数を並べた格子で、次元はいくつでもかまいません。ベクトルは1次元、行列は2次元のテンソルです。" },
  },
  dtype: {
    home: "dl/pytorch",
    term: { en: "dtype", ja: "データ型（dtype）" },
    def: { en: "The kind of number that a tensor stores, such as 32-bit fractions (float32) or whole numbers (int64).", ja: "テンソルに入れる数の種類です。32ビットの小数（float32）や整数（int64）などがあります。" },
  },
  broadcasting: {
    home: "dl/pytorch",
    term: { en: "broadcasting", ja: "ブロードキャスト" },
    def: { en: "Stretching sizes of 1 so that two tensors of different shapes can be combined, without copying the data.", ja: "形の違う2つのテンソルを計算できるように、大きさ1の次元を引き伸ばす仕組みです。データはコピーしません。" },
  },
  autograd: {
    home: "dl/pytorch",
    term: { en: "autograd", ja: "autograd（自動微分機能）" },
    def: { en: "The part of PyTorch that records each operation and then computes the gradients backward.", ja: "計算を1つずつ記録しておき、あとから後ろ向きに勾配を求めるPyTorchの機能です。" },
  },
  nnModule: {
    home: "dl/pytorch",
    term: { en: "nn.Module", ja: "nn.Module（モジュール）" },
    def: { en: "The PyTorch class for a layer or a whole model. It holds the weights and says how to compute the output.", ja: "層やモデル全体を表すPyTorchのクラスです。重みを持ち、出力の計算方法を決めます。" },
  },
  optimizer: {
    home: "dl/pytorch",
    term: { en: "optimizer", ja: "オプティマイザ" },
    def: { en: "The object that changes the weights from their gradients, by a rule such as SGD or Adam.", ja: "SGDやAdamなどの規則に従い、勾配をもとに重みを更新するオブジェクトです。" },
  },
  dataLoader: {
    home: "dl/pytorch",
    term: { en: "DataLoader", ja: "DataLoader（データローダー）" },
    def: { en: "The object that shuffles a dataset and hands it out one batch at a time.", ja: "データセットの順番をランダムに並べ替え、バッチを1つずつ取り出して渡すオブジェクトです。" },
  },
  epoch: {
    home: "dl/pytorch",
    term: { en: "epoch", ja: "エポック" },
    def: { en: "One pass over the whole training set.", ja: "学習データ全体を1回通して使うことです。" },
  },
  dropout: {
    home: "dl/pytorch",
    term: { en: "dropout", ja: "ドロップアウト" },
    def: { en: "Setting random neurons to 0 during training, so that the network does not rely on any single one. It is off at test time.", ja: "学習中にニューロンの出力をランダムに0にして、特定の1つに頼らせないようにする方法です。テストのときは使いません。" },
  },
  sigmoid: {
    home: "dl/activations",
    term: { en: "sigmoid", ja: "シグモイド" },
    def: { en: "An S-shaped curve that turns any number into one between 0 and 1.", ja: "どんな数も0から1の間の数に変える、S字形の曲線です。" },
  },
  saturation: {
    home: "dl/activations",
    term: { en: "saturation", ja: "飽和" },
    def: { en: "When a neuron's sum lands on a flat part of its curve. Its output barely moves, and almost no gradient gets through.", ja: "ニューロンの合計が、曲線の平らな部分に来ている状態です。出力はほとんど動かず、勾配もほとんど通りません。" },
  },
  relu: {
    home: "dl/activations",
    term: { en: "ReLU", ja: "ReLU" },
    def: { en: "Rectified linear unit. It keeps a positive number as it is and turns a negative one into 0.", ja: "正規化線形関数とも呼ばれます。プラスの数はそのまま通し、マイナスの数は0にします。" },
  },
  gelu: {
    home: "dl/activations",
    term: { en: "GELU", ja: "GELU" },
    def: { en: "Gaussian error linear unit. A smooth version of ReLU that lets small negative numbers through a little.", ja: "ガウス誤差線形ユニットのことです。ReLUをなめらかにした曲線で、0に近いマイナスの数を少しだけ通します。" },
  },
  swiglu: {
    home: "dl/activations",
    term: { en: "SwiGLU", ja: "SwiGLU" },
    def: { en: "A step that computes two versions of a layer and multiplies them, so that one controls how much of the other gets through.", ja: "層を2通り計算して掛け合わせる方法です。片方が、もう片方をどれだけ通すかを調節します。" },
  },
  explodingGradient: {
    home: "dl/activations",
    term: { en: "exploding gradient", ja: "勾配爆発" },
    def: { en: "When the gradient grows at every layer on the way back until its numbers are too large to use.", ja: "後ろへ戻るたびに勾配が大きくなり、使えないほど大きな数になってしまうことです。" },
  },
  weightInitialization: {
    home: "dl/activations",
    term: { en: "weight initialization", ja: "重みの初期化" },
    def: { en: "Choosing how large the random starting weights are, so that signals keep their size from layer to layer.", ja: "層を通っても信号の大きさが保たれるように、ランダムな重みの初期値の大きさを決めることです。" },
  },
  batchNorm: {
    home: "dl/activations",
    term: { en: "batch normalization", ja: "バッチ正規化" },
    def: { en: "Rescaling each neuron's values using their mean and spread across all the examples in the batch.", ja: "バッチの中のすべての例について平均とばらつきを求め、それを使ってニューロンごとに値の大きさを整える方法です。" },
  },
  layerNorm: {
    home: "dl/activations",
    term: { en: "layer normalization", ja: "レイヤー正規化" },
    def: { en: "Rescaling the values of one example using the mean and spread across all the neurons of the layer.", ja: "1つの例の中で、層のすべてのニューロンの平均とばらつきを求め、それを使って値の大きさを整える方法です。" },
  },
  rmsNorm: {
    home: "dl/activations",
    term: { en: "RMSNorm", ja: "RMSNorm" },
    def: { en: "Root mean square normalization. A cheaper layer normalization that only divides by the typical size and skips the mean.", ja: "二乗平均平方根（RMS）で割る正規化です。平均を引く手順を省くので、レイヤー正規化より計算が軽くなります。" },
  },
  softmax: {
    home: "dl/activations",
    term: { en: "softmax", ja: "ソフトマックス" },
    def: { en: "A function that turns any list of scores into probabilities that add up to 1. Higher scores get more.", ja: "どんなスコアの並びも、合計が1になる確率に変える関数です。スコアが高いほど、大きな確率になります。" },
  },
} as const satisfies Terms;
