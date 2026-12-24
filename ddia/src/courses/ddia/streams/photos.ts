import type { PhotoSpec } from "../../../photos/types";

export const photos = [
  {
    id: "streams-stock-printer",
    file: "File:Börsendrucker Siemens-Halske 1880.jpg",
    alt: {
      en: "A brass stock printer with a lettered type wheel and a paper tape running through it",
      ja: "文字の書かれた活字の輪があり、紙テープが通っている、真ちゅう製の株価印字機",
    },
    caption: {
      en: "A stock printer made by Siemens & Halske in Berlin around 1880, now in the Technisches Museum Wien. Machines like this printed each new price onto a paper tape as it arrived over a telegraph line, one event after another.",
      ja: "1880年ごろにベルリンのシーメンス・ハルスケ社が作った株価印字機で、いまはウィーン技術博物館にあります。こうした機械は、電信線で新しい値段が届くたびに、それを紙テープに印字しました。イベントが1つずつ、届いた順に並んでいきます。",
    },
  },
  {
    id: "streams-narkhede",
    file: "File:Neha Narkhede at dotScale 2017.jpg",
    alt: { en: "Neha Narkhede speaking on a stage", ja: "壇上で話すネハ・ナルケデ" },
    caption: {
      en: "Neha Narkhede speaking at the dotScale conference in Paris on April 24, 2017. She built Kafka at LinkedIn with Jay Kreps and Jun Rao. Her post on Confluent's blog of June 30, 2017 explained how Kafka 0.11 delivers messages exactly once.",
      ja: "2017年4月24日、パリのdotScaleで話すネハ・ナルケデ。LinkedInで、ジェイ・クレプス、ジュン・ラオとともにKafkaを作りました。2017年6月30日のConfluentのブログ記事では、Kafka 0.11がメッセージをexactly-onceで届けるしくみを説明しています。",
    },
  },
  {
    id: "streams-ledger",
    file: "File:Hauptbuch Hochstetter vor 1828.jpg",
    alt: { en: "An open handwritten ledger with columns of amounts", ja: "金額の列が手書きで並ぶ、開いた帳簿" },
    caption: {
      en: "The general ledger of the Hochstetter general store, from before 1828, now in the Landesmuseum Württemberg in Germany. A bookkeeper only adds lines. A mistake is fixed by adding another line, never by erasing one. Event sourcing keeps an app's data the same way.",
      ja: "雑貨店ホッホシュテッターの元帳で、1828年より前のものです。いまはドイツのヴュルテンベルク州立博物館にあります。帳簿をつける人は、行を書き足すだけです。まちがいは、消して直すのではなく、別の行を足して直します。イベントソーシングは、アプリのデータをこれと同じやり方で残します。",
    },
  },
] as const satisfies readonly PhotoSpec[];
