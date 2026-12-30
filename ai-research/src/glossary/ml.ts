import type { Terms } from "./types";

export const terms = {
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
} as const satisfies Terms;
