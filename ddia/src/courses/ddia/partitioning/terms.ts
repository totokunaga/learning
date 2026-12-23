import type { Bi } from "../../../i18n";

/** Glossary entries for terms this lesson's group uses before the lesson that explains them. */
export const terms = {
  partitioning_networkPartition: {
    en: 'A fault where the network between some nodes stops carrying messages, so the nodes are cut off from each other while they keep running. The lesson "The trouble with distributed systems" covers it.',
    ja: "ノードどうしをつなぐネットワークがメッセージを運ばなくなり、ノードは動き続けているのに互いに連絡できなくなる障害です。「分散システムの難しさ」のレッスンで扱います。",
  },
} satisfies Record<string, Bi>;
