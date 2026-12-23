import type { PhotoSpec } from "../../../photos/types";

export const photos = [
  {
    id: "transactions-atm",
    file: "File:Koh Chang, Thailand, ATM.jpg",
    alt: { en: "A person at a red ATM, holding banknotes", ja: "赤いATMの前で紙幣を持つ人" },
    caption: {
      en: "Withdrawing cash at an ATM in Koh Chang, Thailand. The bank's records must show the withdrawal if and only if the cash came out, the same all-or-nothing rule as the transfer above.",
      ja: "タイのチャーン島のATMで現金を引き出すところ。銀行の記録に引き出しが残るのは、現金が実際に出たときだけでなければなりません。上の振り込みと同じ「全部か、何もなしか」のルールです。",
    },
  },
  {
    id: "transactions-pager",
    file: "File:P2000 Pager.JPG",
    alt: { en: "A small black pager with a text display", ja: "文字の表示がある小さな黒いポケットベル" },
    caption: {
      en: "A pager for the Dutch P2000 network, which sends alerts to police, fire and ambulance crews. Its screen shows a car fire in Groningen. People on call carry one so that they can be reached at any moment, which is why an on-call list must never become empty.",
      ja: "オランダのP2000網のポケットベル。警察、消防、救急の隊員に呼び出しを届けます。画面には、フローニンゲンでの車両火災の知らせが出ています。当番の人はこれを持ち歩き、いつでも呼び出せるようにしています。だから当番の名簿は、決して空になってはいけないのです。",
    },
  },
  {
    id: "transactions-kleppmann",
    file: "File:Berlin Buzzwords 2014 - Day 2 - Martin Kleppmann.jpg",
    alt: { en: "Martin Kleppmann giving a talk on stage", ja: "ステージで講演するマーティン・クレップマン" },
    caption: {
      en: "Martin Kleppmann, the author of Designing Data-Intensive Applications, speaking at the Berlin Buzzwords conference in 2014, the year he published Hermitage.",
      ja: "『データ指向アプリケーションデザイン』の著者マーティン・クレップマン。2014年、カンファレンスBerlin Buzzwordsでの講演です。Hermitageを公開したのも同じ年でした。",
    },
  },
] as const satisfies readonly PhotoSpec[];
