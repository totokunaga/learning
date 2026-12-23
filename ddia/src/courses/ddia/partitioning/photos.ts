import type { PhotoSpec } from "../../../photos/types";

export const photos = [
  {
    id: "partitioning-micropaedia",
    file: "File:Britannica Micropedia 1.jpg",
    alt: {
      en: "A shelf of Encyclopaedia Britannica volumes with letter ranges printed on their spines",
      ja: "背表紙に見出し語の範囲が印刷された、ブリタニカ百科事典の巻が並ぶ棚",
    },
    caption: {
      en: "The Britannica on a shelf in the Deutsches Museum library, 2023. The 12 Micropaedia volumes of short articles, with red labels, split the alphabet into key ranges. Volume 1 runs from A-ak to Bayes, and volume 12 from Trudeau to Zywiec. The two index volumes split it into A–K and L–Z.",
      ja: "ドイツ博物館の図書館の棚にあるブリタニカ百科事典（2023年）。赤いラベルの小項目編12巻は、アルファベットをキーの範囲で分けています。第1巻は「A-ak」から「Bayes」まで、第12巻は「Trudeau」から「Zywiec」までです。2巻の索引は「A–K」と「L–Z」に分かれています。",
    },
  },
  {
    id: "partitioning-servers-16",
    file: "File:Wikimedia Foundation Servers 2015-16.jpg",
    alt: {
      en: "The back of a rack of servers with blue network cables and black power cables",
      ja: "青いネットワークケーブルと黒い電源ケーブルがつながった、サーバーラックの背面",
    },
    caption: {
      en: "The back of a rack of Wikimedia servers in Carrollton, Texas, in July 2015, seen through a fisheye lens. Each flat box is one machine, so each one can be a node. Adding a node means installing a machine like these and moving partitions onto it.",
      ja: "テキサス州キャロルトンにあるウィキメディアのサーバーラックの背面（2015年7月、魚眼レンズで撮影）。平たい箱の1つ1つが1台のマシンで、それぞれがノードになれます。ノードを増やすとは、このようなマシンを1台設置して、そこへパーティションを移すことです。",
    },
  },
  {
    id: "partitioning-bieber",
    file: "File:Justin Bieber 2010 2 (cropped).jpg",
    alt: { en: "Justin Bieber in 2010", ja: "2010年のジャスティン・ビーバー" },
    caption: {
      en: "Justin Bieber at the White House Easter Egg Roll in April 2010. In September of that year, the news site Mashable reported that 3% of Twitter's servers were set aside for him.",
      ja: "2010年4月、ホワイトハウスのイースターエッグロールでのジャスティン・ビーバー。同じ年の9月、ニュースサイトのMashableは、Twitterのサーバーの3%が彼のために使われていると報じました。",
    },
  },
] as const satisfies readonly PhotoSpec[];
