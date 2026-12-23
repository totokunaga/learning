import type { PhotoSpec } from "../../../photos/types";

export const photos = [
  {
    id: "batch-hollerith-tabulator",
    file: "File:Tabulatrice, selezionarice e perforatrice hollerith - Museo scienza tecnologia Milano D0779.jpg",
    alt: {
      en: "A wooden desk with four rows of round counting dials above a card reader, and a wooden sorting box with brass lids beside it",
      ja: "木の机。カードの読み取り機の上に、丸い計数ダイヤルが4段並んでいます。横には、真ちゅうのふたがついた木の仕分け箱があります",
    },
    caption: {
      en: "A rebuilt model of Hollerith's first tabulating system, at the Museo Scienza e Tecnologia in Milan. A needle press read one card at a time, and each of the 40 dials counted one category. The sorter on the right opened one of its 11 lids for each card.",
      ja: "ミラノの国立科学技術博物館にある、ホレリスの最初の集計システムを復元した模型です。針のプレスがカードを1枚ずつ読み、40個のダイヤルがそれぞれ1つの分類を数えました。右の仕分け箱は、カードごとに11個のふたのうち1つを開けました。",
    },
  },
  {
    id: "batch-hollerith-card",
    file: "File:Hollerith Punched Card.jpg",
    alt: {
      en: "A punched card with rows of small round holes, made for Hollerith's tabulating machine",
      ja: "小さな丸い穴が並んだパンチカード。ホレリスの集計機のためのものです",
    },
    caption: {
      en: "A punched card for Hollerith's tabulating machine, from about 1895. The position of each hole carries one piece of data.",
      ja: "1895年ごろの、ホレリスの集計機のためのパンチカード。穴の位置1つ1つが、データ1つを表します。",
    },
  },
  {
    id: "batch-card-sorter",
    file: "File:Card sorter for tabulating machine LCCN2016877177.jpg",
    alt: {
      en: "A man feeds punched cards into a long sorting machine with a row of pockets labeled 0 to 9",
      ja: "男性が、0から9の番号がついたポケットが並ぶ長い仕分け機に、パンチカードを入れています",
    },
    caption: {
      en: "A card sorter for a tabulating machine, about 1940. It read one column of each card and dropped the card into the pocket for that digit. A shuffle sends each key to one reducer in the same way.",
      ja: "1940年ごろの、集計機用のカード仕分け機。カードの1つの列を読み、その数字のポケットにカードを落とします。シャッフルも同じように、キーごとに1つのreducerへ送ります。",
    },
  },
  {
    id: "batch-google-dc",
    file: "File:Google Datacenter - The Dalles, Oregon (17832143871).jpg",
    alt: {
      en: "Long low buildings and cooling towers of a Google data center, with dry hills behind",
      ja: "Googleのデータセンターの、低く長い建物と冷却塔。うしろに乾いた丘が見えます",
    },
    caption: {
      en: "Google's data center in The Dalles, Oregon. Google runs batch jobs on the same machines as its online services, at a lower priority.",
      ja: "オレゴン州ザ・ダルズにあるGoogleのデータセンター。Googleは、オンラインのサービスと同じマシンで、優先度を下げてバッチジョブを動かしています。",
    },
  },
] as const satisfies readonly PhotoSpec[];
