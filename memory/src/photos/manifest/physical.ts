import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "ddr5-stick",
    file: "File:SK hynix 16GB DDR5-5600 UDIMM HMCG78AGBUA084N BA.jpg",
    alt: {
      en: "Both sides of a green RAM stick. One side has a white label. The other has eight black chips in two groups of four. Both have a row of gold contacts along the bottom edge.",
      ja: "緑色のRAMスティックの両面。片面には白いラベルがあり、もう片面には黒いチップが4個ずつ2組並んでいる。どちらの面にも、下のふちに金の端子が並んでいる。",
    },
    caption: {
      en: "Both sides of a 16 GB DDR5 stick, the same kind as in the model. All eight black chips are on one side, 2 GB each. The small parts in the middle are the stick's power circuit.",
      ja: "16 GBのDDR5スティックの両面で、上の3Dモデルと同じ種類です。8個の黒いチップはすべて片面にあり、1個あたり2 GBです。真ん中の小さな部品は、スティックの電源回路です。",
    },
  },
  {
    id: "gold-contacts",
    file: "File:RAM - closeup of connector.jpg",
    alt: {
      en: "Close-up of the edge of a green circuit board with a row of gold strips, a U-shaped notch, and a small black chip with eight legs",
      ja: "緑色の基板のふちを大きく写した写真。金色の細長い端子が並び、U字形の切り欠きと、8本の足がある小さな黒いチップが見える",
    },
    caption: {
      en: "The edge of an older DDR2 stick up close. Each gold strip is one contact, and the gap is the notch. The small chip with eight legs may be the SPD chip.",
      ja: "少し古いDDR2スティックのふちを近くから見たところです。金色の細長い部分1本1本が端子で、すき間が切り欠きです。8本の足がある小さなチップは、SPDチップかもしれません。",
    },
  },
  {
    id: "dram-package-inside",
    file: "File:SAMSUNG@QDDR3-SDRAM@256MBit@K5J55323QF-GC16 Stack-DSC01340-DSC01367 - ZS-retouched.jpg",
    alt: {
      en: "A dark square chip package seen from above with its top removed. Inside is a shiny, rainbow-colored silicon die covered in a grid of rectangles.",
      ja: "上の部分を取り除いた黒い正方形のチップを上から見た写真。中には、虹色に光るシリコンのダイがあり、長方形が格子状に並んでいる。",
    },
    caption: {
      en: "A Samsung graphics memory chip with the plastic on top taken off. The silicon die fills most of the package. The blocks in a grid on the die are its cell arrays.",
      ja: "サムスンのグラフィックス用メモリチップから、上のプラスチックを取り除いたところです。シリコンのダイが、パッケージの大部分をしめています。ダイの上に格子状に並ぶブロックが、セルの並んだ区画です。",
    },
  },
  {
    id: "dram-die",
    file: "File:SAMSUNG@DDR-SDRAM@64MBit@K4D62323HA-QC60 Stack-DSC03539-DSC03556 - ZS-DMap.jpg",
    alt: {
      en: "A rectangular silicon die with four large areas covered in a fine grid and a busy strip of circuits across the middle",
      ja: "長方形のシリコンのダイ。細かい格子におおわれた4つの大きな区画があり、真ん中を細かい回路の帯が横切っている",
    },
    caption: {
      en: "The die of a Samsung DDR memory chip that holds 64 Mbit. The four large grids are cell arrays. The strip across the middle holds the circuits that connect them to the outside. The die in the zoom above has the same layout.",
      ja: "64 Mbitを記憶するサムスンのDDRメモリチップのダイです。4つの大きな格子がセルの並んだ区画です。真ん中を横切る帯には、それらを外部とつなぐ回路があります。ズームで見たダイと同じつくりです。",
    },
  },
  {
    id: "dram-wafer",
    file: "File:Fale - Monaco - 76.jpg",
    alt: {
      en: "A museum case with three round wafers on a glass panel, each covered in small squares, next to printed labels",
      ja: "博物館の展示ケース。ガラス板に3枚の丸いウェハが並び、どれも小さな四角でおおわれている。横には説明の札がある",
    },
    caption: {
      en: "DRAM wafers in a museum in Munich. From the top, they hold 64 Kbit chips from 1978, 288 Kbit chips from 1984, and 1 Mbit chips from 1987. Each small square is one die.",
      ja: "ミュンヘンの博物館にあるDRAMのウェハです。上から、1978年の64 Kbitのチップ、1984年の288 Kbitのチップ、1987年の1 Mbitのチップが並んでいます。小さな四角の1つ1つがダイです。",
    },
  },
  {
    id: "dram-die-early",
    file: "File:TMS4116 die 02.jpg",
    alt: {
      en: "A small rectangular silicon die in a package with two large finely textured areas, a striped band between them, and thin wires running out to the edges",
      ja: "パッケージに入った小さな長方形のシリコンのダイ。細かい模様の大きな区画が2つあり、その間にしま模様の帯がある。細い線がふちまで伸びている",
    },
    caption: {
      en: "The die of an early DRAM chip, the TMS4116, which holds 16,384 bits. The two large textured areas are the cell arrays. The band between them holds the sense amplifiers. Thin wires connect the die to the package.",
      ja: "初期のDRAMチップ、TMS4116のダイです。16,384ビットを記憶します。細かい模様の大きな2つの区画にセルが並んでいます。その間の帯にはセンスアンプがあります。細い線が、ダイとパッケージをつないでいます。",
    },
  },
  {
    id: "dram-die-1mbit",
    file: "File:MT4C1024-HD.jpg",
    alt: {
      en: "A long rectangular silicon die covered in rows of dark rectangular blocks, with a bright strip of circuits across the middle and pads along both ends",
      ja: "細長い長方形のシリコンのダイ。暗い色の長方形のブロックが何列も並び、真ん中を明るい回路の帯が横切り、両端にパッドが並んでいる",
    },
    caption: {
      en: "A 1 Mbit DRAM die made by Micron around 1989, about 8.7 mm by 4 mm. Each dark block is a grid of cells. While the chip had power, it had to refresh every row in them again and again.",
      ja: "1989年ごろにマイクロンが作った1 MbitのDRAMのダイで、大きさは約8.7 mm × 4 mmです。暗いブロックの1つ1つが、セルの格子です。電源が入っている間、このチップはすべての行をリフレッシュし続けなければなりませんでした。",
    },
  },
  {
    id: "cpu-die-cache",
    file: "File:AMD@5nmCCD(6nmIOD)@Zen4@Raphael@Ryzen 5 7600@100-000001015 BQ 2246SUY 9LS4795W20142 DSCx14 CCD poly@5xBF.jpg",
    alt: {
      en: "Microscope photo of a rectangular blue silicon die with busy circuit blocks at the left and right sides and even stripes in the middle",
      ja: "長方形の青いシリコンダイの顕微鏡写真。左右には細かい回路のブロックがあり、真ん中には均一なしま模様が並んでいる",
    },
    caption: {
      en: "The core chip of an AMD Ryzen 5 7600 under a microscope. The cores sit along the left and right sides. The evenly striped columns in the middle are its 32 MB L3 cache, made of SRAM.",
      ja: "AMD Ryzen 5 7600のコアが入ったチップを顕微鏡で見たところです。コアは左右に並んでいます。真ん中の均一なしま模様の列は32 MBのL3キャッシュで、SRAMでできています。",
    },
  },
  {
    id: "sram-probes",
    file: "File:Eight nanoprobes in a vacuum-based SEM nanoprober tool.jpg",
    alt: {
      en: "Eight bright needle-shaped probes point to one spot over a gray grid of small rounded shapes",
      ja: "8本の明るい針のような探針が、灰色の小さな丸い形の並びの上で1点に向かっている",
    },
    caption: {
      en: "Eight tungsten needles above an SRAM array, seen in an electron microscope. Engineers touch single transistors with probes like these to test them.",
      ja: "電子顕微鏡で見た、SRAMの上にある8本のタングステンの針です。技術者は、このような探針を1個のトランジスタに当てて、その働きを調べます。",
    },
  },
] as const satisfies readonly PhotoSpec[];
