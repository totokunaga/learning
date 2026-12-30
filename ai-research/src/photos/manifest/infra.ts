import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "ga102-die",
    file: "File:Nvidia@8nm@Ampere@GA102@GeForce RTX 3090@S TW 2032A1 SNNB9W.000 GA102-300-A1 DSC06025-DSC06107 (50740715646).jpg",
    alt: {
      en: "A large silver chip marked NVIDIA GA102-300-A1 on a green base, with black memory chips around it",
      ja: "緑の台座に載った、NVIDIA GA102-300-A1と書かれた大きな銀色のチップ。周りに黒いメモリチップが並んでいる",
    },
    caption: {
      en: "The GA102 chip of an NVIDIA GeForce RTX 3090 graphics card (2020), with the cooler taken off. Under the metal lid are its SMs, with 10,496 cores in all on this card. The black chips around it are its memory.",
      ja: "冷却装置を外した、NVIDIAのGeForce RTX 3090（2020年）のGA102チップです。金属のふたの下にSMが並び、このカードでは合わせて10,496個のコアが動きます。周りの黒いチップは、このカードのメモリです。",
    },
  },
  {
    id: "fiji-hbm",
    file: "File:AMD Fiji GPU package with GPU, HBM memory and interposer.jpg",
    alt: {
      en: "A square chip package: a large gray chip in the middle, with two smaller gray chips on each side of it",
      ja: "正方形のチップのパッケージ。中央に大きな灰色のチップがあり、その左右に小さな灰色のチップが2つずつある",
    },
    caption: {
      en: "The package of AMD's Fiji GPU (2015), the first GPU to use HBM. The large chip in the middle is the GPU, and the four smaller ones are stacks of memory chips. All five sit on one silicon base, which joins each stack to the GPU with a 1,024-bit connection.",
      ja: "AMDのFiji GPU（2015年）のパッケージで、HBMを使った最初のGPUです。中央の大きなチップがGPUで、4つの小さなチップは、メモリチップを積み重ねたものです。5つとも1枚のシリコンの台の上にあり、この台が、それぞれのメモリとGPUを1,024ビット幅の配線でつないでいます。",
    },
  },
  {
    id: "frontier-ornl",
    file: "File:Frontier Supercomputer (1).jpg",
    alt: {
      en: "An aisle between two rows of black computer cabinets full of cables, one end panel marked Frontier",
      ja: "ケーブルの詰まった黒い計算機の棚が2列に並ぶ通路。端の板の1つにFrontierと書かれている",
    },
    caption: {
      en: "Frontier at Oak Ridge National Laboratory, in 2022, when it became the fastest computer in the world. Its more than 9,400 servers each hold one AMD EPYC CPU and four AMD Instinct MI250X GPUs, more than 37,000 GPUs in all, and four 200 Gb/s network links.",
      ja: "オークリッジ国立研究所のFrontierで、2022年に世界でもっとも速い計算機になりました。9,400台を超えるサーバーのそれぞれに、AMDのEPYCというCPUが1つと、AMDのInstinct MI250XというGPUが4つあり、GPUは全部で3万7,000個を超えます。また、各サーバーには200Gb/sのネットワーク接続が4本あります。",
    },
  },
  {
    id: "tpu-v4",
    file: "File:TPU v4.png",
    alt: {
      en: "A green circuit board with four chips under metal plates, joined by red, blue, yellow, and green tubes",
      ja: "金属の板の下に4つのチップがある緑の回路基板。赤、青、黄、緑のチューブでつながっている",
    },
    caption: {
      en: "A board of Google's TPU v4 supercomputer, from the 2023 paper that describes it. TPUs are Google's own chips for neural networks. The board holds four TPU v4 chips, cooled by liquid through the tubes, and one pod joins 4,096 chips. PaLM was trained on 6,144 of them in two pods.",
      ja: "GoogleのTPU v4スーパーコンピュータの基板で、それを紹介した2023年の論文に載っている写真です。TPUは、Googleが自社で作ったニューラルネットワーク用のチップです。この基板には4つのTPU v4チップがあり、チューブを流れる液体で冷やします。1つのポッドは4,096チップをつなぎます。PaLMの学習には、2つのポッドにまたがる6,144チップが使われました。",
    },
  },
  {
    id: "infiniband-switch",
    file: "File:Infiniband switch & cables (2717795166).jpg",
    alt: {
      en: "Thick black cables with metal plugs pushed into the ports of a silver network switch",
      ja: "銀色のネットワークスイッチの差し込み口に、金属のプラグがついた太い黒いケーブルが挿さっている",
    },
    caption: {
      en: "An InfiniBand switch and its cables, photographed in 2008. A switch passes data between the servers plugged into it. NVIDIA's Quantum-2 switches of today have 64 ports of 400 Gb/s each.",
      ja: "2008年に撮影された、InfiniBandのスイッチとケーブルです。スイッチは、つながったサーバーの間でデータを受け渡します。現在のNVIDIAのQuantum-2スイッチは、400Gb/sのポートを64個持っています。",
    },
  },
  {
    id: "apple-m1",
    file: "File:Apple M1.jpg",
    alt: {
      en: "A silver chip with the Apple logo, and two dark memory chips right beside it on one green board",
      ja: "Appleのロゴがついた銀色のチップと、そのすぐ横にある2つの黒っぽいメモリチップ。同じ緑の基板の上にある",
    },
    caption: {
      en: "Apple's M1 chip (2020), with its two memory chips on the same package. Apple calls this unified memory: the CPU and the GPU share one pool of fast memory. When a laptop like this generates text, every decode step reads all the weights from these two chips.",
      ja: "AppleのM1チップ（2020年）で、2つのメモリチップが同じパッケージに載っています。Appleはこれをユニファイドメモリと呼び、CPUとGPUが1つの高速なメモリを共有します。このようなノートパソコンで文章を生成するときも、デコードの1ステップごとに、この2つのチップからすべての重みを読み出します。",
    },
  },
  {
    id: "william-kahan",
    file: "File:William Kahan 2008.jpg",
    alt: { en: "An older man with glasses and a blue shirt with suspenders, speaking outdoors", ja: "眼鏡をかけ、サスペンダーをつけた青いシャツの年配の男性が、屋外で話している" },
    caption: {
      en: "William Kahan in 2008. He was the main designer of the IEEE 754 standard of 1985, which fixed how computers store floating-point numbers, and he received the Turing Award in 1989. fp32 comes from that standard, and fp16 joined it in the 2008 revision. bf16 and fp8 were designed later, for machine learning.",
      ja: "2008年のWilliam Kahanです。コンピュータが浮動小数点数をどう保存するかを定めた、1985年のIEEE 754規格の中心となった設計者で、1989年にチューリング賞を受けました。fp32はこの規格で定められ、fp16は2008年の改訂で加わりました。bf16とfp8は、のちに機械学習のために作られた形式です。",
    },
  },
  {
    id: "donald-knuth",
    file: "File:2012-06-14 1974 Turing Laureate Donald Knuth.jpg",
    alt: { en: "A man with glasses and gray hair, seen from the side, raising his hand as he asks a question", ja: "眼鏡をかけた白髪の男性を横から見たところ。手を上げて質問している" },
    caption: {
      en: "Donald Knuth in 2012. In a 1974 paper he wrote that \"premature optimization is the root of all evil\". In the same passage he says that programmers' guesses about which parts of a program cost the most usually fail, and that they should use measuring tools.",
      ja: "2012年のDonald Knuthです。1974年の論文で「早すぎる最適化は諸悪の根源である」と書きました。同じ箇所で、プログラムのどこにいちばん時間がかかるかというプログラマの予想はたいてい外れるので、測る道具を使うべきだとも述べています。",
    },
  },
] as const satisfies readonly PhotoSpec[];
