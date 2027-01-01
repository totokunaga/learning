import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "What does the dot product of two vectors tell you, and where does a neural network use it?",
      ja: "2つのベクトルの内積から何がわかりますか？また、ニューラルネットワークではどこで使われますか？",
    },
    short: {
      en: "It tells you how much two vectors point the same way, scaled by their lengths. A network uses it in every layer, because each output number is the dot product of the input with one row of weights.",
      ja: "2つのベクトルがどれだけ同じ向きを向いているかが、長さも加味した値としてわかります。各層の出力は、入力と重みの1行との内積なので、ネットワークのすべての層で使われます。",
    },
    answer: {
      en: "You multiply matching numbers and add the results. The value is positive when the arrows agree, 0 at a right angle, and negative when they point in opposite directions.\n\nBecause length matters too, a long vector can win over a better aligned short one. Divide by both lengths to compare direction only. That gives cosine similarity, which search systems use to compare embeddings, the vectors that stand for words or documents.",
      ja: "同じ位置にある数どうしを掛けて、結果を足し合わせます。矢印の向きがそろっていればプラス、直角なら0、反対向きならマイナスになります。\n\nただし長さも影響するので、向きがよく合った短いベクトルより、長いだけのベクトルのほうが大きな値になることもあります。向きだけを比べたいときは、両方の長さで割ります。これがコサイン類似度で、検索システムで埋め込み（単語や文書を表すベクトル）を比べるときに使われています。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Can you multiply a 3 × 2 matrix by a 4 × 3 matrix, in that order? How do you check?",
      ja: "3 × 2 の行列に、4 × 3 の行列をこの順番で掛けられますか？どのように確かめますか？",
    },
    short: {
      en: "No, because the inner sizes, 2 and 3, do not match. In the other order it works and gives a 4 × 2 matrix.",
      ja: "内側のサイズが2と3で一致しないので、掛けられません。逆の順番なら計算でき、結果は 4 × 2 の行列になります。",
    },
    answer: {
      en: "Each result cell is the dot product of a row from the left matrix and a column from the right one. Those two must have the same length. So write the sizes side by side, check that the two inner numbers are equal, and read the size of the result from the two outer numbers.\n\nShape errors are among the most common bugs in model code, so engineers write the shape of each tensor, a grid of numbers with any number of dimensions, in a comment.",
      ja: "結果の1マスは、左の行列の1行と右の行列の1列との内積なので、この2つは同じ長さでなければなりません。そこで、両方のサイズを横に並べて書き、内側の2つの数が等しいかを確かめます。結果のサイズは、外側の2つの数になります。\n\n形の不一致は、モデルのコードでとてもよく起きるバグです。そのため、エンジニアは各テンソル（次元がいくつでもよい、数を並べた格子）の形をコメントに書いておきます。",
    },
  },
  {
    tracks: ["scientist"],
    question: { en: "Why does a low-rank matrix lose information?", ja: "ランクの低い行列を掛けると、なぜ情報が失われるのですか？" },
    short: {
      en: "Because it squashes some directions to nothing, so different inputs land on the same output.",
      ja: "一部の方向が完全につぶれて、違う入力が同じ出力に重なってしまうからです。",
    },
    answer: {
      en: "The rank counts the independent directions that survive. A 2 × 2 matrix with rank 1 sends the whole plane onto a line, and no other matrix can undo that.\n\nThe same fact is useful when you want to save space. A large matrix with rank r can be stored as the product of a tall thin matrix and a short wide one. For any matrix, the singular value decomposition gives the best such pair of rank r: keep its r largest singular values. LoRA, in phase 6, stores its update as two thin matrices of this shape, and learns them by training.",
      ja: "ランクは、つぶれずに残る独立な方向の数です。たとえばランク1の2 × 2行列は、平面全体を1本の直線に移すので、どんな行列を掛けても元には戻せません。\n\n一方、この性質は、保存に必要な容量を減らしたいときに役立ちます。ランクがrの大きな行列は、縦長の細い行列と横長の細い行列の積として保存できます。どんな行列でも、特異値分解で大きいほうからr個の特異値を保持すれば、ランクrの組として最良のものが得られます。フェーズ6で学ぶLoRAは、重みの更新をこの形の細い2つの行列で表し、その中身を学習で求めます。",
    },
  },
];
