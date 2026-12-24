import type { PhotoSpec } from "../../../photos/types";

export const photos = [
  {
    id: "consensus-paxos-island",
    file: "File:2018-06-19 Gaios 01.jpg",
    alt: { en: "The harbor town of Gaios on the Greek island of Paxos", ja: "ギリシャのパクソス島にある港町ガイオス" },
    caption: {
      en: "Gaios, the main town of Paxos, a small Greek island. Leslie Lamport's 1998 paper explained his consensus algorithm as the rules of a made-up parliament on this island, so the algorithm is called Paxos.",
      ja: "ギリシャの小さな島、パクソス島の中心の町ガイオス。レスリー・ランポートは1998年の論文で、自分の合意アルゴリズムを、この島にあったことにした架空の議会のルールとして説明しました。そのため、このアルゴリズムはPaxosと呼ばれます。",
    },
  },
  {
    id: "consensus-lamport",
    file: "File:Leslie Lamport September 2006.jpg",
    alt: { en: "Portrait of the computer scientist Leslie Lamport", ja: "計算機科学者レスリー・ランポートの肖像" },
    caption: {
      en: "Leslie Lamport in 2006. In 1978 he showed that counters that only go up, now called Lamport timestamps, can put events in order without synchronized clocks. He published the Paxos consensus algorithm in 1998 and received the Turing Award for 2013.",
      ja: "2006年のレスリー・ランポート。1978年に、増えるだけのカウンターを使えば、時計をそろえなくてもイベントに順番をつけられることを示しました。これをランポートタイムスタンプといいます。1998年には合意アルゴリズムPaxosを発表し、2013年度のチューリング賞を受けました。",
    },
  },
] as const satisfies readonly PhotoSpec[];
