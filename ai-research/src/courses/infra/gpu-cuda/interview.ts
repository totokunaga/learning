import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer"],
    question: {
      en: "In CUDA, what are a thread, a warp, and a thread block, and how do they map onto the hardware?",
      ja: "CUDAのスレッド、ワープ、スレッドブロックとは何ですか？それぞれハードウェアのどこに対応しますか？",
    },
    short: {
      en: "A thread is one running copy of the kernel, a warp is 32 threads that execute each instruction together, and a block is a group of up to 1,024 threads that runs on one SM.",
      ja: "スレッドはカーネルを実行する1つの流れ、ワープは各命令を一緒に実行する32スレッド、ブロックは1つのSMで動く最大1,024スレッドの集まりです。",
    },
    answer: {
      en: "The grid is all the blocks of one launch. The GPU hands blocks to SMs in any order, so a kernel cannot rely on one block finishing before another. The threads of one block can share the SM's fast memory and wait for each other.\n\nInside the SM, a warp is the unit that is scheduled. When the threads of a warp take different branches, the threads on the other branch are masked off and wait. While one warp waits for memory, the SM runs another, which is how a GPU hides slow memory.",
      ja: "グリッドは、1回の起動で作られるブロック全体です。GPUはブロックを任意の順番でSMに割り当てるので、カーネルは、あるブロックが別のブロックより先に終わることを前提にできません。一方、同じブロックのスレッドは、SMの高速なメモリを共有でき、互いに待ち合わせることもできます。\n\nSMの中でスケジュールされる単位はワープです。ワープの中でスレッドの分岐先が分かれると、もう一方に進んだスレッドは止められて待ちます。また、あるワープがメモリを待っている間、SMは別のワープを動かします。GPUは、こうして遅いメモリの待ち時間を隠しています。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why does a matrix multiplication with a batch of one token use only a small part of a GPU's arithmetic?",
      ja: "トークン1つだけのバッチで行列の積を計算すると、GPUの演算能力のごく一部しか使えないのはなぜですか？",
    },
    short: {
      en: "Because each weight is read from memory and then used for only one multiply-add, so memory bandwidth, not arithmetic, sets the speed.",
      ja: "重みをメモリから読んでも、それを1回の掛け算と足し算にしか使わないので、速さを決めるのが演算ではなくメモリの帯域幅になるからです。",
    },
    answer: {
      en: "A d × d layer in bf16 reads 2d² bytes of weights and does 2d² FLOPs for one token, about 1 FLOP per byte. An H100 needs about 295 FLOPs per byte to keep its Tensor Cores busy, so it runs at roughly 0.3% of its peak.\n\nWith b tokens, the same bytes of weights serve b times as many FLOPs. The intensity grows almost in proportion to b until the layer reaches the roof, at a few hundred tokens on an H100. That is why training uses large batches, and why generating text for a single user is slow.",
      ja: "bf16で d × d の層は、1トークンあたり 2d² バイトの重みを読み、2d² 回のFLOPを行うので、1バイトあたり約1FLOPです。H100のTensorコアを休みなく働かせるには1バイトあたり約295FLOPが必要なので、ピーク性能の0.3%ほどしか出ません。\n\nトークンがb個あれば、同じバイト数の重みでb倍のFLOPをこなせます。そのため演算強度はほぼbに比例して上がり、H100では数百トークンで屋根に届きます。学習で大きなバッチを使う理由も、1人のユーザーのための文章生成が遅い理由も、ここにあります。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "A profiler shows that an element-wise operation, such as adding a bias, reaches less than 1% of the GPU's peak FLOP/s. Is that a bug?",
      ja: "プロファイラを見ると、バイアスを足すような要素ごとの演算が、GPUのピーク性能の1%未満しか出ていません。これはバグでしょうか？",
    },
    short: {
      en: "Usually not, because an element-wise operation does about one FLOP for every few bytes, so it is limited by memory bandwidth and should be judged by bytes per second instead.",
      ja: "たいていはバグではありません。要素ごとの演算は数バイトにつき1回ほどしかFLOPを行わず、速さはメモリの帯域幅で決まるので、1秒あたりのバイト数で評価すべきだからです。",
    },
    answer: {
      en: "Compare its bytes per second with the memory bandwidth instead. If it moves close to 3 TB/s on an H100, the kernel is as fast as it can be.\n\nThe fix for such operations is to avoid the memory trips: fuse them with each other, or into the matrix multiplication before them, so the numbers are changed while they are still on the chip. As the FlashAttention paper notes, compilers can fuse many element-wise operations automatically.",
      ja: "かわりに、1秒あたりに動かしたバイト数をメモリの帯域幅と比べます。H100で3TB/s近くを動かせていれば、そのカーネルはこれ以上速くなりません。\n\nこうした演算を速くするには、メモリとの往復をなくします。具体的には、演算どうしを1つにまとめたり、直前の行列の積に組み込んだりして、数がまだチップの上にあるうちに書き換えます。FlashAttentionの論文にもあるように、要素ごとの演算の多くは、コンパイラが自動でまとめられます。",
    },
  },
];
