import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "aws-ashburn",
    file: "File:AWS servers in Ashburn, group 1, 2020-10-09 1.jpg",
    alt: { en: "Low gray data center buildings behind a fence along a road", ja: "道路ぞいのフェンスの向こうに並ぶ、低い灰色のデータセンターの建物" },
    caption: {
      en: "AWS data center buildings in Ashburn, Virginia, in 2020. From the road, a data center looks like a plain warehouse.",
      ja: "2020年、バージニア州アッシュバーンにあるAWSのデータセンターの建物。道路から見たデータセンターは、ただの倉庫のようです。",
    },
  },
  {
    id: "google-the-dalles",
    file: "File:Google Datacenter - The Dalles, Oregon (17832143871).jpg",
    alt: { en: "A large data center building in front of brown hills", ja: "茶色い丘の手前に建つ大きなデータセンターの建物" },
    caption: {
      en: "Google's data center in The Dalles, Oregon, in 2015.",
      ja: "2015年、オレゴン州ザ・ダレスにあるGoogleのデータセンター。",
    },
  },
  {
    id: "breaker-box",
    file: "File:Circuit Breaker.jpg",
    alt: { en: "A Japanese home breaker box with a yellow main breaker and three small switches", ja: "黄色い主ブレーカーと3つの小さなスイッチが並ぶ、日本の家庭の分電盤" },
    caption: {
      en: "The breaker box of a Japanese apartment. Each switch turns itself off when too much current flows through its circuit. The circuit breaker in this lesson is named after these switches.",
      ja: "日本のアパートの分電盤。どのスイッチも、回路に電流が流れすぎると自動で切れます。このレッスンのサーキットブレーカーは、このスイッチにちなんだ名前です。",
    },
  },
  {
    id: "canary-coal-mine",
    file: "File:Canary coal mine.jpg",
    alt: { en: "A miner wearing a cap lamp holds up a small cage with a canary in it", ja: "キャップランプをつけた鉱員が、カナリアの入った小さなかごを持ち上げている" },
    caption: {
      en: "In 1928, mining foreman R. Thornburg shows a small cage with a canary used to test for carbon monoxide gas. Photo from the U.S. Bureau of Mines.",
      ja: "1928年、一酸化炭素ガスの検知に使うカナリアのかごを見せる、炭鉱の現場監督R. Thornburg。アメリカ鉱山局の写真。",
    },
  },
  {
    id: "canary-bird",
    file: "File:Canary (Serinus canaria).jpg",
    alt: { en: "A yellow canary on a perch", ja: "止まり木にとまる黄色いカナリア" },
    caption: {
      en: "A canary at the Wagga Wagga Botanic Gardens Zoo in Australia.",
      ja: "オーストラリアのワガワガ植物園の動物園にいるカナリア。",
    },
  },
  {
    id: "noc-iupui",
    file: "File:NOC-IUPUI.jpg",
    alt: { en: "Desks with many monitors in front of a wall of large screens showing network maps", ja: "ネットワークの地図を映す大画面の壁と、たくさんのモニターが並ぶ机" },
    caption: {
      en: "A network operations center at IUPUI in Indianapolis, in 2006. The large screens show maps of the networks the staff watch.",
      ja: "2006年、インディアナポリスのIUPUIにあるネットワーク運用センター。大きな画面には、スタッフが見守るネットワークの地図が映っています。",
    },
  },
] as const satisfies readonly PhotoSpec[];
