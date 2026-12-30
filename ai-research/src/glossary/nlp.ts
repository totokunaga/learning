import type { Terms } from "./types";

export const terms = {
  token: {
    home: "nlp/tokenization",
    term: { en: "token", ja: "トークン" },
    def: { en: "A piece of text that a model treats as one unit, such as a word, part of a word, or a mark.", ja: "単語、単語の一部、記号など、モデルが1つの単位として扱う文字のまとまりです。" },
  },
  embedding: {
    home: "nlp/embeddings",
    term: { en: "embedding", ja: "埋め込み" },
    def: { en: "A vector that stands for a token or another item. Similar items get nearby vectors.", ja: "トークンなどを表すベクトルです。似たものどうしは、近いベクトルになります。" },
  },
  llm: {
    home: "nlp/language-models",
    term: { en: "large language model (LLM)", ja: "大規模言語モデル（LLM）" },
    def: { en: "A very large neural network trained on text to predict the next token.", ja: "大量の文章を使い、次のトークンを予測するように学習した、とても大きなニューラルネットワークです。" },
  },
  logit: {
    home: "nlp/language-models",
    term: { en: "logit", ja: "ロジット" },
    def: { en: "A raw score a model gives to one option, before softmax turns the scores into probabilities.", ja: "ソフトマックスで確率に変える前の、モデルが1つの選択肢につけた生のスコアです。" },
  },
  attention: {
    home: "nlp/attention",
    term: { en: "attention", ja: "アテンション" },
    def: { en: "A step where each token takes a weighted mix of information from other tokens.", ja: "各トークンが、ほかのトークンの情報を重みつきで混ぜ合わせて受け取る計算です。" },
  },
  transformerModel: {
    home: "nlp/transformer",
    term: { en: "Transformer", ja: "Transformer" },
    def: { en: "A neural network built from repeated attention and MLP blocks. Most LLMs are Transformers.", ja: "アテンションとMLPのブロックを繰り返して作るニューラルネットワークです。ほとんどのLLMはTransformerです。" },
  },
} as const satisfies Terms;
