import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why do deep learning libraries use reverse mode and not forward mode for training?",
      ja: "ディープラーニングのライブラリは、学習になぜフォワードモードではなくリバースモードを使うのですか？",
    },
    short: {
      en: "Because training has one output, the loss, and a huge number of inputs, the parameters. Reverse mode needs one backward pass for each output, and forward mode needs one pass for each input.",
      ja: "学習では、出力は損失1つだけなのに、入力にあたるパラメータは膨大な数になるからです。リバースモードに必要な回数は出力の数で決まり、フォワードモードに必要な回数は入力の数で決まります。",
    },
    answer: {
      en: "The Jacobian of a loss with n parameters is a single row with n cells. Reverse mode fills a row in one pass. Forward mode fills a column per pass, so it needs n passes. With 7 billion parameters at 1 ms per pass, that is about 81 days for one training step.\n\nReverse mode pays with memory, because it keeps the values of the forward pass. Forward mode is still useful for functions with few inputs, and for multiplying a gradient's own slopes by a vector when it is combined with reverse mode.",
      ja: "パラメータがn個ある損失のヤコビ行列は、マスがn個並んだ1行の表です。リバースモードは1回で1行を埋めますが、フォワードモードは1回で1列しか埋めないので、n回必要です。パラメータが70億個で、1回に1ミリ秒かかるとすると、学習の1ステップだけで約81日かかる計算になります。\n\nその代わり、リバースモードは順伝播の値を保持するので、メモリを多く使います。フォワードモードも、入力が少ない関数では役に立ちます。また、リバースモードと組み合わせて、2階微分（勾配の傾き）にベクトルを掛けた積を求めるときにも使われます。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "You wrote the backward function of a new operation by hand. How do you check that it is right?",
      ja: "新しい演算について、逆方向の計算をする関数を手で書きました。それが正しいかどうかを、どのように確かめますか？",
    },
    short: {
      en: "Compare it with numerical differentiation on small random inputs, using 64-bit numbers. PyTorch has torch.autograd.gradcheck for this.",
      ja: "小さなランダムの入力を使い、64ビットの数で、数値微分の結果と比べます。PyTorchには、そのための torch.autograd.gradcheck があります。",
    },
    answer: {
      en: "Nudge each input up and down by a small amount such as 1e-6, measure the slope, and compare it with what your function returns. They should agree within a small tolerance.\n\nUse 64-bit numbers, because with 32-bit ones rounding hides the answer. The PyTorch documentation warns that the check will likely fail with less precision. Also avoid inputs that sit exactly on a corner, such as 0 for ReLU. There is no single slope there, so the two methods can disagree even when your code is right.",
      ja: "それぞれの入力を 1e-6 のようにわずかに増減させて傾きを測り、自分の関数が返す値と比べます。両者は、小さな許容誤差の範囲で一致するはずです。\n\nこのとき、必ず64ビットの数を使います。32ビットでは、丸め誤差に答えが埋もれてしまうからです。PyTorchのドキュメントにも、精度の低い数ではこの確認が失敗しやすいと書かれています。また、ReLUの0のように、ちょうど角にあたる入力は避けましょう。そこでは傾きが1つに決まらないので、コードが正しくても2つの方法の結果がずれることがあります。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "How is automatic differentiation different from symbolic differentiation?",
      ja: "自動微分と記号微分は、どう違いますか？",
    },
    short: {
      en: "Symbolic differentiation turns a formula into another formula. Automatic differentiation computes the slope as a number, at one point, along the steps that the program really ran.",
      ja: "記号微分は、式を別の式に変えます。一方、自動微分は、プログラムが実際に通ったステップに沿って、ある1点での傾きを数として計算します。",
    },
    answer: {
      en: "Both use the same exact rules of calculus, so neither has the error of a nudge. The difference is what they pass around. A symbolic system can repeat the same part of a formula many times, and the result may grow very fast. Automatic differentiation stores each intermediate value once and reuses it.\n\nIt also handles loops and if statements, because it only sees the path that ran. That path can be different for the next input, and then the record is different too.",
      ja: "どちらも同じ正確な微分の規則を使うので、入力をずらすことによる誤差はありません。違うのは、途中で受け渡すものです。記号微分では、式の同じ部分が何度も繰り返し現れ、結果の式が急激に長くなることがあります。一方、自動微分は、途中の値をそれぞれ1回だけ保存して使い回します。\n\nまた、自動微分はループやif文も扱えます。実際に通った道だけを見るからです。次の入力で通る道が変われば、記録もそれに合わせて変わります。",
    },
  },
];
