import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "ddr5-stick",
    file: "File:SK hynix 16GB DDR5-5600 UDIMM HMCG78AGBUA084N BA.jpg",
    alt: {
      en: "Both sides of a green RAM stick. One side has a white label. The other has eight black chips in two groups of four. Both have a row of gold contacts along the bottom edge.",
      ja: "緑色のRAMスティックの両面。片面には白いラベルがあり、もう片面には黒いチップが4個ずつ2組並んでいる。どちらの面にも、下のふちに金の端子が並んでいる。",
      fr: "Les deux faces d’une barrette de RAM verte. Une face porte une étiquette blanche. L’autre porte huit puces noires en deux groupes de quatre. Les deux ont une rangée de contacts dorés le long du bord inférieur.",
    },
    caption: {
      en: "Both sides of a 16 GB DDR5 stick, the same kind as in the model. All eight black chips are on one side, 2 GB each. The small parts in the middle are the stick's power circuit.",
      ja: "16 GBのDDR5スティックの両面で、上の3Dモデルと同じ種類です。8個の黒いチップはすべて片面にあり、1個あたり2 GBです。真ん中の小さな部品は、スティックの電源回路です。",
      fr: "Les deux faces d’une barrette DDR5 de 16 GB, du même type que dans le modèle. Les huit puces noires sont toutes sur une face, 2 GB chacune. Les petits composants au milieu forment le circuit d’alimentation de la barrette.",
    },
  },
  {
    id: "gold-contacts",
    file: "File:RAM - closeup of connector.jpg",
    alt: {
      en: "Close-up of the edge of a green circuit board with a row of gold strips, a U-shaped notch, and a small black chip with eight legs",
      ja: "緑色の基板のふちを大きく写した写真。金色の細長い端子が並び、U字形の切り欠きと、8本の足がある小さな黒いチップが見える",
      fr: "Gros plan sur le bord d’un circuit imprimé vert, avec une rangée de bandes dorées, une encoche en U et une petite puce noire à huit pattes",
    },
    caption: {
      en: "The edge of an older DDR2 stick up close. Each gold strip is one contact, and the gap is the notch. The small chip with eight legs may be the SPD chip.",
      ja: "少し古いDDR2スティックのふちを近くから見たところです。金色の細長い部分1本1本が端子で、すき間が切り欠きです。8本の足がある小さなチップは、SPDチップかもしれません。",
      fr: "Le bord d’une ancienne barrette DDR2, de près. Chaque bande dorée est un contact, et l’espace vide est l’encoche. La petite puce à huit pattes est peut-être la puce SPD.",
    },
  },
  {
    id: "dram-package-inside",
    file: "File:SAMSUNG@QDDR3-SDRAM@256MBit@K5J55323QF-GC16 Stack-DSC01340-DSC01367 - ZS-retouched.jpg",
    alt: {
      en: "A dark square chip package seen from above with its top removed. Inside is a shiny, rainbow-colored silicon die covered in a grid of rectangles.",
      ja: "上の部分を取り除いた黒い正方形のチップを上から見た写真。中には、虹色に光るシリコンのダイがあり、長方形が格子状に並んでいる。",
      fr: "Un boîtier de puce carré et sombre vu du dessus, sans son couvercle. À l’intérieur, une puce de silicium brillante aux reflets irisés, couverte d’une grille de rectangles.",
    },
    caption: {
      en: "A Samsung graphics memory chip with the plastic on top taken off. The silicon die fills most of the package. The blocks in a grid on the die are its cell arrays.",
      ja: "サムスンのグラフィックス用メモリチップから、上のプラスチックを取り除いたところです。シリコンのダイが、パッケージの大部分をしめています。ダイの上に格子状に並ぶブロックが、セルの並んだ区画です。",
      fr: "Une puce de mémoire graphique Samsung dont le plastique du dessus a été retiré. La puce de silicium occupe presque tout le boîtier. Les blocs disposés en grille sur la puce sont ses matrices de cellules.",
    },
  },
  {
    id: "dram-die",
    file: "File:SAMSUNG@DDR-SDRAM@64MBit@K4D62323HA-QC60 Stack-DSC03539-DSC03556 - ZS-DMap.jpg",
    alt: {
      en: "A rectangular silicon die with four large areas covered in a fine grid and a busy strip of circuits across the middle",
      ja: "長方形のシリコンのダイ。細かい格子におおわれた4つの大きな区画があり、真ん中を細かい回路の帯が横切っている",
      fr: "Une puce de silicium rectangulaire avec quatre grandes zones couvertes d’une grille fine et une bande de circuits chargée en travers du milieu",
    },
    caption: {
      en: "The die of a Samsung DDR memory chip that holds 64 Mbit. The four large grids are cell arrays. The strip across the middle holds the circuits that connect them to the outside. The die in the zoom above has the same layout.",
      ja: "64 Mbitを記憶するサムスンのDDRメモリチップのダイです。4つの大きな格子がセルの並んだ区画です。真ん中を横切る帯には、それらを外部とつなぐ回路があります。ズームで見たダイと同じつくりです。",
      fr: "La puce d’une mémoire DDR Samsung qui contient 64 Mbit. Les quatre grandes grilles sont des matrices de cellules. La bande du milieu contient les circuits qui les relient à l’extérieur. La puce du zoom ci-dessus a la même disposition.",
    },
  },
  {
    id: "dram-wafer",
    file: "File:Fale - Monaco - 76.jpg",
    alt: {
      en: "A museum case with three round wafers on a glass panel, each covered in small squares, next to printed labels",
      ja: "博物館の展示ケース。ガラス板に3枚の丸いウェハが並び、どれも小さな四角でおおわれている。横には説明の札がある",
      fr: "Une vitrine de musée avec trois wafers ronds sur un panneau de verre, chacun couvert de petits carrés, à côté d’étiquettes imprimées",
    },
    caption: {
      en: "DRAM wafers in a museum in Munich. From the top, they hold 64 Kbit chips from 1978, 288 Kbit chips from 1984, and 1 Mbit chips from 1987. Each small square is one die.",
      ja: "ミュンヘンの博物館にあるDRAMのウェハです。上から、1978年の64 Kbitのチップ、1984年の288 Kbitのチップ、1987年の1 Mbitのチップが並んでいます。小さな四角の1つ1つがダイです。",
      fr: "Des wafers de DRAM dans un musée de Munich. De haut en bas, ils portent des puces de 64 Kbit de 1978, de 288 Kbit de 1984 et de 1 Mbit de 1987. Chaque petit carré est une puce.",
    },
  },
  {
    id: "dram-die-early",
    file: "File:TMS4116 die 02.jpg",
    alt: {
      en: "A small rectangular silicon die in a package with two large finely textured areas, a striped band between them, and thin wires running out to the edges",
      ja: "パッケージに入った小さな長方形のシリコンのダイ。細かい模様の大きな区画が2つあり、その間にしま模様の帯がある。細い線がふちまで伸びている",
      fr: "Une petite puce de silicium rectangulaire dans un boîtier, avec deux grandes zones finement texturées, une bande rayée entre elles et des fils fins qui partent vers les bords",
    },
    caption: {
      en: "The die of an early DRAM chip, the TMS4116, which holds 16,384 bits. The two large textured areas are the cell arrays. The band between them holds the sense amplifiers. Thin wires connect the die to the package.",
      ja: "初期のDRAMチップ、TMS4116のダイです。16,384ビットを記憶します。細かい模様の大きな2つの区画にセルが並んでいます。その間の帯にはセンスアンプがあります。細い線が、ダイとパッケージをつないでいます。",
      fr: "La puce d’une des premières DRAM, la TMS4116, qui contient 16 384 bits. Les deux grandes zones texturées sont les matrices de cellules. La bande entre elles contient les amplificateurs de lecture. Des fils fins relient la puce au boîtier.",
    },
  },
  {
    id: "dram-die-1mbit",
    file: "File:MT4C1024-HD.jpg",
    alt: {
      en: "A long rectangular silicon die covered in rows of dark rectangular blocks, with a bright strip of circuits across the middle and pads along both ends",
      ja: "細長い長方形のシリコンのダイ。暗い色の長方形のブロックが何列も並び、真ん中を明るい回路の帯が横切り、両端にパッドが並んでいる",
      fr: "Une longue puce de silicium rectangulaire couverte de rangées de blocs rectangulaires sombres, avec une bande claire de circuits au milieu et des plots aux deux extrémités",
    },
    caption: {
      en: "A 1 Mbit DRAM die made by Micron around 1989, about 8.7 mm by 4 mm. Each dark block is a grid of cells. While the chip had power, it had to refresh every row in them again and again.",
      ja: "1989年ごろにマイクロンが作った1 MbitのDRAMのダイで、大きさは約8.7 mm × 4 mmです。暗いブロックの1つ1つが、セルの格子です。電源が入っている間、このチップはすべての行をリフレッシュし続けなければなりませんでした。",
      fr: "Une puce de DRAM de 1 Mbit fabriquée par Micron vers 1989, d’environ 8,7 mm sur 4 mm. Chaque bloc sombre est une grille de cellules. Tant que la puce était alimentée, elle devait rafraîchir chacune de leurs rangées, encore et encore.",
    },
  },
  {
    id: "sram-probes",
    file: "File:Eight nanoprobes in a vacuum-based SEM nanoprober tool.jpg",
    alt: {
      en: "Eight bright needle-shaped probes point to one spot over a gray grid of small rounded shapes",
      ja: "8本の明るい針のような探針が、灰色の小さな丸い形の並びの上で1点に向かっている",
      fr: "Huit sondes brillantes en forme d’aiguilles pointent vers un même endroit, au-dessus d’une grille grise de petites formes arrondies",
    },
    caption: {
      en: "Eight tungsten needles above an SRAM array, seen in an electron microscope. Engineers touch single transistors with probes like these to test them.",
      ja: "電子顕微鏡で見た、SRAMの上にある8本のタングステンの針です。技術者は、このような探針を1個のトランジスタに当てて、その働きを調べます。",
      fr: "Huit aiguilles de tungstène au-dessus d’une matrice de SRAM, vues au microscope électronique. Les ingénieurs touchent un seul transistor avec des sondes comme celles-ci pour le tester.",
    },
  },
] as const satisfies readonly PhotoSpec[];
