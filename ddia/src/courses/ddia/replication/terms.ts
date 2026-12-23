import type { Bi } from "../../../i18n";

/** Glossary entries for terms this lesson's group uses before the lesson that explains them. */
export const terms = {
  replication_networkPartition: {
    en: "A fault in the network that splits the nodes into groups that cannot reach each other, while every node keeps running. The lesson The trouble with distributed systems covers it.",
    ja: "ネットワークの障害で、ノードが互いに通信できないグループに分かれてしまうこと。ノード自体は動き続けています。「分散システムの難しさ」のレッスンでくわしく扱います。",
  },
  replication_consensus: {
    en: "Getting several nodes to agree on one value, such as which node is the leader. The lesson Consistency and consensus covers it.",
    ja: "複数のノードを、1つの値（たとえば、どのノードがリーダーか）について一致させること。「一貫性と合意」のレッスンでくわしく扱います。",
  },
} satisfies Record<string, Bi>;
