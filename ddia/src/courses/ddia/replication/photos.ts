import type { PhotoSpec } from "../../../photos/types";

export const photos = [
  {
    id: "replication-server-room",
    file: "File:CERN Server 03.jpg",
    alt: { en: "Rows of server racks in a server room at CERN", ja: "CERNのサーバールームに並ぶサーバーラック" },
    caption: {
      en: "Server racks at CERN, the particle physics laboratory near Geneva. Each server is a node. A replicated database keeps a copy of its data on several of them.",
      ja: "ジュネーブ近くにある素粒子物理学の研究所、CERNのサーバーラック。サーバー1台1台がノードです。レプリケーションするデータベースは、そのうちの何台かにデータのコピーを置きます。",
    },
  },
  {
    id: "replication-datacenter",
    file: "File:Google Data Center, Council Bluffs Iowa (49062863796).jpg",
    alt: { en: "Aerial view of a large, low data center building surrounded by fields", ja: "畑に囲まれた、大きく平たいデータセンターの建物を空から見たところ" },
    caption: {
      en: "Google's data center in Council Bluffs, Iowa, from the air. A replica in a second building far away survives a fire or a power cut that takes out this one.",
      ja: "アイオワ州カウンシルブラフスにあるGoogleのデータセンターを空から見たところ。遠く離れた別の建物にもレプリカを置けば、この建物が火事や停電で止まっても、データは残ります。",
    },
  },
  {
    id: "replication-vogels",
    file: "File:WernerVogels.JPG",
    alt: { en: "Portrait of Werner Vogels wearing a conference lanyard", ja: "会議用のストラップを首にかけたヴァーナー・ボーガスの肖像" },
    caption: {
      en: "Werner Vogels, Amazon's chief technology officer (CTO), at AWS Summit 2013. He is one of the authors of the 2007 Dynamo paper, and he made the term eventual consistency widely known.",
      ja: "Amazonの最高技術責任者（CTO）、ヴァーナー・ボーガス（AWS Summit 2013）。2007年に発表されたDynamo論文の著者の1人で、「結果整合性」という言葉を広めた人でもあります。",
    },
  },
] as const satisfies readonly PhotoSpec[];
