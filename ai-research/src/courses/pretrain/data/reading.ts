import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "The FineWeb Datasets: Decanting the Web for the Finest Text Data at Scale",
    by: { en: "Penedo and others", ja: "Penedoほか" },
    year: 2024,
    url: "https://arxiv.org/abs/2406.17557",
    why: {
      en: "Section 3.4 explains why FineWeb deduplicated each crawl on its own. Figure 4 holds the surprise: in one old crawl, the pages that deduplicating everything together kept trained a worse model than the pages it threw away.",
      ja: "3.4節では、FineWebがクロールごとに別々に重複除去した理由を説明しています。図4には意外な結果があります。ある古いクロールでは、全体をまとめて重複除去したときに残ったページのほうが、捨てたページよりも悪いモデルになったのです。",
    },
  },
  {
    work: "Deduplicating Training Data Makes Language Models Better",
    by: { en: "Lee and others", ja: "Leeほか" },
    year: 2021,
    url: "https://arxiv.org/abs/2107.06499",
    why: {
      en: "Table 1 lists near copies found in C4 and other datasets, with their small differences marked, and Table 4 is where this page's \"ten times less often\" comes from.",
      ja: "表1には、C4などのデータセットで見つかったほぼ同じ写しが、小さな違いに印をつけて並んでいます。このページの「10分の1」という数は、表4から来ています。",
    },
  },
];
