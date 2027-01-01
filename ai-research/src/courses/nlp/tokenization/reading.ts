import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Neural Machine Translation of Rare Words with Subword Units",
    by: { en: "Sennrich, Haddow, and Birch", ja: "Sennrich、Haddow、Birch" },
    year: 2015,
    url: "https://arxiv.org/abs/1508.07909",
    why: {
      en: "Algorithm 1 is the whole of BPE as a short Python program. Figure 1 applies it to four words, and the unseen word \"lower\" falls into pieces it already knows.",
      ja: "アルゴリズム1は、BPEのすべてを短いPythonのプログラムで書いたものです。図1ではそれを4つの単語に当てはめていて、見たことのない単語「lower」も、すでに知っているかけらに分かれます。",
    },
  },
  {
    work: "Language Model Tokenizers Introduce Unfairness Between Languages",
    by: { en: "Petrov and others", ja: "Petrovほか" },
    year: 2023,
    url: "https://arxiv.org/abs/2305.15425",
    why: {
      en: "Table 1 gives the extra cost of many languages compared with English. Find Japanese: the tokenizer of GPT-4 needs 2.3 times as many tokens.",
      ja: "表1には、英語と比べて、それぞれの言語で何倍のトークンが必要になるかが並んでいます。日本語を探してみましょう。GPT-4のトークナイザーでは2.3倍です。",
    },
  },
  {
    work: "Tokenization counts: the impact of tokenization on arithmetic in frontier LLMs",
    by: { en: "Singh and Strouse", ja: "Singh、Strouse" },
    year: 2024,
    url: "https://arxiv.org/abs/2402.14903",
    why: {
      en: "Figure 1 is the last stage with real models: the same addition, with commas that force the cut from the right. Table 1 lists how popular models cut numbers.",
      ja: "図1は、最後の実験を本物のモデルで試したものです。同じ足し算に、右から区切るようにコンマを入れています。表1には、よく使われるモデルが数をどう区切るかがまとめてあります。",
    },
  },
];
