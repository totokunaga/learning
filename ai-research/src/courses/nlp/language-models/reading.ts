import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "A Mathematical Theory of Communication",
    by: { en: "Claude Shannon", ja: "シャノン" },
    year: 1948,
    url: "https://archive.org/details/bstj27-3-379",
    why: {
      en: "Section 3 holds Shannon's own samples, from random letters up to pairs of words. Compare his sample 6 with a text you wrote at n = 2 in the first stage.",
      ja: "3節には、でたらめな文字から単語の組まで、シャノン自身が作った文の例が並んでいます。その6番目の例と、1つ目の実験でn = 2にして書いた文章を比べてみましょう。",
    },
  },
  {
    work: "A Neural Probabilistic Language Model",
    by: { en: "Bengio and others", ja: "Bengioほか" },
    year: 2003,
    url: "https://www.jmlr.org/papers/v3/bengio03a.html",
    why: {
      en: "Figure 1 is the network of the last stage: a table of word vectors, a tanh layer, and softmax. Table 1 compares it with smoothed counts on the Brown corpus.",
      ja: "図1は、最後の実験のネットワークと同じ形です。単語ベクトルの表、tanhの層、ソフトマックスが並んでいます。表1では、Brownコーパスを使って、スムージングしたカウントと比べています。",
    },
  },
];
