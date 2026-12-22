import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "first-web-server",
    file: "File:First-server-cern-computer-center.jpg",
    alt: {
      en: "A black NeXT computer in a glass case with a handwritten paper label on its front",
      ja: "ガラスケースの中の黒いNeXTのコンピュータ。前面に手書きの紙が貼ってある",
    },
    caption: {
      en: 'The NeXT computer that Tim Berners-Lee used at CERN in 1990 as the first web server. The label says "This machine is a server. DO NOT POWER IT DOWN!!" If someone switched it off, nobody could reach the pages it served.',
      ja: "1990年にCERNでティム・バーナーズ＝リーが最初のウェブサーバーとして使ったNeXTのコンピュータです。紙には「このマシンはサーバーです。電源を切らないで！！」と書かれています。だれかが電源を切ると、このコンピュータが送っていたページは、だれにも見られなくなってしまいます。",
    },
  },
  {
    id: "cern-www-racks",
    file: "File:Cern datacenter.jpg",
    alt: {
      en: "Rows of tall metal server racks in a large hall, with signs hanging over the rows",
      ja: "広い部屋に並ぶ背の高い金属のサーバーラック。列の上に看板がある",
    },
    caption: {
      en: "Server racks in the CERN computer centre. The signs over the rows name the services that run on them, such as mail and the World Wide Web.",
      ja: "CERNの計算機センターにあるサーバーのラックです。列の上の看板には、メールやウェブ（WWW）など、そこで動いているサービスの名前が書かれています。",
    },
  },
  {
    id: "backup-batteries",
    file: "File:Datacenter Backup Batteries.jpg",
    alt: {
      en: "A long metal rack holding two rows of large numbered batteries",
      ja: "番号のついた大きな電池が2段に並ぶ、長い金属の棚",
    },
    caption: {
      en: "Backup batteries in a large data center. When the power from the grid fails, they keep the servers running until the diesel generators start.",
      ja: "大きなデータセンターの予備の電池です。電力会社からの電気が止まったとき、ディーゼル発電機が動き出すまでサーバーを動かし続けます。",
    },
  },
  {
    id: "backup-generator",
    file: "File:Power generator of a hospital data center.jpg",
    alt: {
      en: "A large green diesel engine and generator in a concrete room, labeled Generator B",
      ja: "コンクリートの部屋にある、緑色の大きなディーゼルエンジンと発電機。「Generator B」と書かれている",
    },
    caption: {
      en: "A diesel generator for a hospital data center in Minnesota, kept for power cuts. Its label says Generator B.",
      ja: "アメリカのミネソタ州にある病院のデータセンターのディーゼル発電機で、停電にそなえて置かれています。「Generator B（発電機B）」と書かれています。",
    },
  },
  {
    id: "noc-screens",
    file: "File:Azaleos NOC.jpg",
    alt: {
      en: "Desks with many computer monitors facing a wall of large screens showing charts and lists",
      ja: "グラフや一覧を映す大きな画面の壁と、それに向かう、たくさんのモニターが並んだ机",
    },
    caption: {
      en: "The network operations center of the company Azaleos. Staff watch screens of live measurements from the systems they run. Numbers like these become SLIs.",
      ja: "Azaleosという会社のネットワーク運用センターです。スタッフは、自分たちが動かしているシステムの測定値を、画面でリアルタイムに見ています。こうした数字がSLIになります。",
    },
  },
  {
    id: "noc-desk",
    file: "File:NOC-Architel.jpg",
    alt: {
      en: "Technicians working at a long curved desk full of computer monitors",
      ja: "モニターが並ぶ長い曲がった机で働く技術者たち",
    },
    caption: {
      en: "Technicians in the network operations center of Architel. When a measurement goes bad, people like these get the alert and start the repair, and every minute they save lowers MTTR.",
      ja: "Architelのネットワーク運用センターで働く技術者たちです。測定値が悪くなると、こうした人たちがアラートを受け取り、修理を始めます。修理を始めるまでの時間を短くするほど、MTTRは小さくなります。",
    },
  },
] as const satisfies readonly PhotoSpec[];
