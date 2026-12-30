import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "petabox",
    file: "File:Internet Archive Protected Petabox.jpeg",
    alt: { en: "Black and white photo of tall server racks packed with disk trays, each labeled Internet Archive", ja: "「INTERNET ARCHIVE」と書かれた、ディスクの入ったトレイがぎっしり並ぶ背の高いサーバーラックの白黒写真" },
    caption: {
      en: "PetaBox storage servers in the data center of the Internet Archive, which has saved copies of web pages since 1996. Crawls of the web, such as Common Crawl's, are kept on racks of disks like these before anyone turns them into training text.",
      ja: "インターネット・アーカイブのデータセンターにある、PetaBoxというストレージサーバーです。この団体は、1996年からウェブページの写しを保存してきました。Common Crawlのようなウェブのクロールも、学習用のテキストに加工される前は、このようなディスクの棚に保管されています。",
    },
  },
  {
    id: "summit",
    file: "File:Summit (supercomputer).jpg",
    alt: { en: "Rows of black computer cabinets with green lights, the nearest marked Summit, under yellow cable trays and hoses", ja: "緑のランプが光る黒い筐体の列。手前の筐体には「Summit」と書かれ、上には黄色いケーブルトレイと配管が通っている" },
    caption: {
      en: "Summit at Oak Ridge National Laboratory in the United States, the fastest supercomputer in the world from June 2018. Its 4,608 nodes held 27,648 NVIDIA V100 GPUs. A large training run spreads its batches over thousands of GPUs like these for weeks, so parts fail. Checkpoints keep the work that is already done.",
      ja: "アメリカのオークリッジ国立研究所にあったSummitです。2018年6月に、世界最速のスーパーコンピュータになりました。4,608台のノードに、NVIDIA V100というGPUが合わせて27,648個入っていました。大きな学習では、このような何千ものGPUにバッチを分けて何週間も計算するので、どこかの部品が故障します。それでも作業が無駄にならないのは、チェックポイントがそれまでの成果を保持しているからです。",
    },
  },
  {
    id: "ariane-501-fragment",
    file: "File:Ariane 501 Fragment.jpg",
    alt: { en: "A scorched black metal box on torn panels in a display case, with a sign that reads Support strut of the satellite structure", ja: "展示ケースの中で、裂けた板の上に置かれた焦げた黒い金属の箱。英語で「人工衛星の支持構造」と書かれた札がある" },
    caption: {
      en: "A piece of the satellite support structure recovered from Ariane 501, the first Ariane 5 rocket, which broke up about 40 seconds after launch on 4 June 1996. Its guidance software converted a 64-bit floating-point number into a 16-bit integer that could not hold it. One unhandled overflow ended the flight.",
      ja: "最初のAriane 5ロケットであるAriane 501から回収された、人工衛星を支える構造の一部です。このロケットは1996年6月4日、打ち上げから約40秒後に分解しました。誘導ソフトウェアが64ビットの浮動小数点数を、その値を収められない16ビットの整数に変換したのが原因です。処理されないオーバーフローがたった1つ起きただけで、飛行は終わってしまいました。",
    },
  },
  {
    id: "slide-rule",
    file: "File:Asliderule.jpg",
    alt: { en: "Black and white close-up of a slide rule, with a glass cursor over rows of printed scales whose marks crowd together", ja: "計算尺の白黒の接写。目盛りが何段も印刷され、その上にガラスのカーソルがのっている。目盛りの間隔はところどころで詰まっている" },
    caption: {
      en: "A slide rule. Its scales are log scales, so equal distances stand for equal factors. Sliding one scale along another adds two lengths, which multiplies two numbers, because log(x × y) = log x + log y. Engineers calculated this way until pocket calculators, starting with the HP-35 of 1972, made slide rules obsolete.",
      ja: "計算尺です。目盛りは対数目盛りなので、同じ距離が同じ倍率を表します。一方の目盛りをもう一方に沿ってずらすと、2つの長さを足すことになります。log(x × y) = log x + log y なので、これは2つの数を掛けることと同じです。技術者はこうして計算していましたが、1972年のHP-35に始まるポケット電卓が普及すると、計算尺は使われなくなりました。",
    },
  },
  {
    id: "cray-1",
    file: "File:Cray-1 (1).jpg",
    alt: { en: "A Cray-1 in a museum hallway: tall black and silver columns standing in an open ring, with a padded black bench around the base", ja: "博物館の廊下にあるCray-1。黒と銀の背の高い柱が開いた輪の形に並び、その根元をクッションのついた黒いベンチが囲んでいる" },
    caption: {
      en: "A Cray-1 at the Computer History Museum. The first one went to Los Alamos National Laboratory in 1976, and its peak speed was 160 million FLOPs per second. One H100 reaches 989 trillion in bf16, about six million times more, though with numbers a quarter as long. Llama 3 405B trained on up to 16,384 of them.",
      ja: "コンピュータ歴史博物館にあるCray-1です。最初の1台は1976年にロスアラモス国立研究所に納められ、ピーク性能は毎秒1億6000万FLOPでした。H100は1個でbf16なら毎秒989兆FLOPに達し、その約600万倍です。ただし、扱う数の長さ（ビット数）は4分の1です。Llama 3 405Bは、このGPUを最大16,384個使って学習しました。",
    },
  },
  {
    id: "astragaloi",
    file: "File:Lead and bronze astragaloi and dice, Kanellopoulos Museum, 225060.jpg",
    alt: {
      en: "Four dark lumpy metal pieces shaped like small ankle bones, a cube with dots for numbers, and a round dotted piece, in a museum case with labels 37 and 38",
      ja: "博物館のケースに並ぶ、小さなくるぶしの骨の形をした4つの黒っぽい金属片と、目の数を点で表した立方体、点の模様のある丸いもの。37と38の札がある",
    },
    caption: {
      en: "Knucklebones cast in lead and bronze, next to a bronze die, in the Kanellopoulos Museum in Athens. They copy the ankle bone of a hoofed animal, which ancient players threw like dice. The bone can land on four sides, but it is not symmetric, so its broad sides come up far more often than its narrow ones. Sampling from a language model is a throw of an uneven die with one side per token.",
      ja: "アテネのカネロプロス博物館にある、鉛と青銅で作った距骨（アストラガロス）と、青銅のサイコロです。距骨は、ひづめのある動物のくるぶしの骨をまねたもので、古代の人々はこれをサイコロのように投げました。この骨は4つの面で止まりますが、形が対称ではないので、幅の広い面は狭い面よりずっと多く出ます。言語モデルからのサンプリングは、トークンの数だけ面があり、面ごとに出やすさが違うサイコロを振るようなものです。",
    },
  },
] as const satisfies readonly PhotoSpec[];
