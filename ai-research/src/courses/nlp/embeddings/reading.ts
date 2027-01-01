import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Distributed Representations of Words and Phrases and their Compositionality",
    by: { en: "Mikolov and others", ja: "Mikolovほか" },
    year: 2013,
    url: "https://arxiv.org/abs/1310.4546",
    why: {
      en: "Equation 4 in section 2.2 is the loss on this page. Figure 2 shows countries and their capitals, where the step from each country to its capital points nearly the same way.",
      ja: "2.2節の式4は、このページの損失と同じものです。図2には国とその首都が並んでいて、国から首都への向きが、どれもほぼそろっています。",
    },
  },
  {
    work: "Man is to Computer Programmer as Woman is to Homemaker? Debiasing Word Embeddings",
    by: { en: "Bolukbasi and others", ja: "Bolukbasiほか" },
    year: 2016,
    url: "https://arxiv.org/abs/1607.06520",
    why: {
      en: "Figure 1 is the job stage measured on Google News vectors: the occupations that lean furthest toward she and toward he.",
      ja: "図1は、職業の実験と同じことを、Google Newsのベクトルで測ったものです。sheの側とheの側に、もっとも大きく傾いた職業が並んでいます。",
    },
  },
];
