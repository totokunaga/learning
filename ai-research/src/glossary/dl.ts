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
  backpropagation: {
    home: "dl/backprop",
    term: { en: "backpropagation", ja: "逆伝播（バックプロパゲーション）" },
    def: { en: "Going backward through a network with the chain rule to find the gradient of the loss for every parameter.", ja: "連鎖律を使ってネットワークを後ろ向きにたどり、すべてのパラメータについて損失の勾配を求める方法です。" },
  },
  tensor: {
    home: "dl/pytorch",
    term: { en: "tensor", ja: "テンソル" },
    def: { en: "A grid of numbers with any number of dimensions. A vector has one dimension and a matrix has two.", ja: "数を並べた格子で、次元はいくつでもかまいません。ベクトルは1次元、行列は2次元のテンソルです。" },
  },
  softmax: {
    home: "dl/activations",
    term: { en: "softmax", ja: "ソフトマックス" },
    def: { en: "A function that turns any list of scores into probabilities that add up to 1. Higher scores get more.", ja: "どんなスコアの並びも、合計が1になる確率に変える関数です。スコアが高いほど、大きな確率になります。" },
  },
} as const satisfies Terms;
