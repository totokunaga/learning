import type { Terms } from "./types";

export const terms = {
  // gpu-cuda
  gpu: {
    home: "infra/gpu-cuda",
    term: { en: "GPU", ja: "GPU" },
    def: { en: "A processor with thousands of small units that do the same operation on many numbers at once.", ja: "何千もの小さな演算ユニットが、たくさんの数に同じ計算を一度に行うプロセッサです。" },
  },
  streamingMultiprocessor: {
    home: "infra/gpu-cuda",
    term: { en: "streaming multiprocessor (SM)", ja: "ストリーミングマルチプロセッサ（SM）" },
    def: {
      en: "One of the many identical blocks of an NVIDIA GPU. Each has its own arithmetic units and a small fast memory, and runs many threads at the same time.",
      ja: "NVIDIAのGPUにたくさん並んでいる、同じ作りの処理ブロックの1つです。それぞれが演算ユニットと小さな高速メモリを持ち、多くのスレッドを同時に動かします。",
    },
  },
  cuda: {
    home: "infra/gpu-cuda",
    term: { en: "CUDA", ja: "CUDA" },
    def: {
      en: "NVIDIA's platform for programming its GPUs: an extension of C++ plus libraries. The name first stood for Compute Unified Device Architecture.",
      ja: "NVIDIAのGPUをプログラムするための仕組みで、C++を拡張した言語とライブラリからなります。名前はもともと、計算のための統一デバイスアーキテクチャ（Compute Unified Device Architecture）の略でした。",
    },
  },
  kernel: {
    home: "infra/gpu-cuda",
    term: { en: "kernel", ja: "カーネル" },
    def: { en: "A function that runs on the GPU. One launch runs it once in each of many threads.", ja: "GPUの上で動く関数です。1回起動すると、たくさんのスレッドがそれぞれ1回ずつ実行します。" },
  },
  thread: {
    home: "infra/gpu-cuda",
    term: { en: "thread", ja: "スレッド" },
    def: {
      en: "One running copy of a kernel. Each thread has its own number and uses it to pick the data it works on.",
      ja: "カーネルを実行する1つ1つの流れです。スレッドはそれぞれ自分の番号を持ち、その番号で担当するデータを選びます。",
    },
  },
  threadBlock: {
    home: "infra/gpu-cuda",
    term: { en: "thread block", ja: "スレッドブロック" },
    def: {
      en: "A group of threads that runs on one SM and can share its fast memory. All the blocks of one launch together form the grid.",
      ja: "1つのSMの上で一緒に動き、そのSMの高速なメモリを共有できるスレッドの集まりです。1回の起動で作られるブロック全体を、グリッドと呼びます。",
    },
  },
  warp: {
    home: "infra/gpu-cuda",
    term: { en: "warp", ja: "ワープ" },
    def: {
      en: "32 threads of a block that an NVIDIA GPU runs together. All 32 carry out the same instruction at the same time.",
      ja: "NVIDIAのGPUがまとめて動かす、ブロック内の32個のスレッドです。32個すべてが、同じ命令を同時に実行します。",
    },
  },
  arithmeticIntensity: {
    home: "infra/gpu-cuda",
    term: { en: "arithmetic intensity", ja: "演算強度" },
    def: {
      en: "How many FLOPs a computation does for each byte it reads from or writes to memory.",
      ja: "計算が、メモリと読み書きする1バイトあたりに、何回のFLOPを行うかを表す値です。",
    },
  },
  tensorCore: {
    home: "infra/gpu-cuda",
    term: { en: "Tensor Core", ja: "Tensorコア" },
    def: {
      en: "A unit inside each SM of an NVIDIA GPU that multiplies small matrices in one step. Most of the arithmetic of AI runs on these.",
      ja: "NVIDIAのGPUのSMの中にある、小さな行列の掛け算を一度に行うユニットです。AIの計算の大部分は、ここで行われます。",
    },
  },

  // gpu-memory
  hbm: {
    home: "infra/gpu-memory",
    term: { en: "high-bandwidth memory (HBM)", ja: "広帯域メモリ（HBM）" },
    def: {
      en: "The main memory of a data center GPU: stacks of memory chips right next to the GPU chip, which it can read at several terabytes per second.",
      ja: "データセンター向けGPUのメインメモリです。メモリチップを積み重ねてGPUチップのすぐ隣に置いたもので、1秒に数テラバイトの速さで読み出せます。",
    },
  },
  sharedMemory: {
    home: "infra/gpu-memory",
    term: { en: "shared memory", ja: "共有メモリ" },
    def: {
      en: "A small, fast memory inside each SM, shared by the threads of one block. An H100 gives a block up to 227 KB of it.",
      ja: "SMの中にある小さく高速なメモリで、1つのブロックのスレッドが共有します。H100では、1つのブロックが最大227KBまで使えます。",
    },
  },
  register: {
    home: "infra/gpu-memory",
    term: { en: "register", ja: "レジスタ" },
    def: {
      en: "The fastest storage of all, next to the arithmetic units. It holds the few numbers a thread is working on right now.",
      ja: "演算ユニットのすぐそばにある、もっとも速い記憶場所です。スレッドがいま計算している少数の数を置いておきます。",
    },
  },
  mixedPrecision: {
    home: "infra/gpu-memory",
    term: { en: "mixed-precision training", ja: "混合精度学習" },
    def: {
      en: "Training that does most arithmetic with 16-bit numbers but keeps a 32-bit copy of the weights for the updates.",
      ja: "計算のほとんどを16ビットの数で行い、重みの32ビットのコピーを保持して更新に使う学習の方法です。",
    },
  },
  optimizerState: {
    home: "infra/gpu-memory",
    term: { en: "optimizer state", ja: "オプティマイザの状態" },
    def: {
      en: "Numbers an optimizer keeps for every weight from one step to the next. Adam keeps two: a running average of the gradient, and one of its square.",
      ja: "オプティマイザが、ステップをまたいで重みごとに保持する数です。Adamは、勾配の移動平均と、勾配の2乗の移動平均の2つを保持します。",
    },
  },
  activationMemory: {
    home: "infra/gpu-memory",
    term: { en: "activation memory", ja: "活性化メモリ" },
    def: {
      en: "Memory for the values the forward pass keeps for the backward pass. It grows with the batch size and with the length of the sequences.",
      ja: "順伝播で計算した値のうち、バックワードパスのために保持しておく値が使うメモリです。バッチサイズや系列の長さとともに増えます。",
    },
  },
  gradientCheckpointing: {
    home: "infra/gpu-memory",
    term: { en: "gradient checkpointing", ja: "勾配チェックポインティング" },
    def: {
      en: "Keeping only some forward values and computing the rest again during the backward pass. It saves memory and costs extra compute.",
      ja: "順伝播の値の一部だけを保持し、残りはバックワードパスの途中で計算し直す方法です。メモリが減る代わりに、計算が増えます。",
    },
  },
  outOfMemory: {
    home: "infra/gpu-memory",
    term: { en: "out-of-memory error (OOM)", ja: "メモリ不足エラー（OOM）" },
    def: {
      en: "The error a program gets when it asks the GPU for more memory than is free. Training stops there.",
      ja: "空いている量より多くのメモリをGPUに求めたときに出るエラーです。学習はそこで止まります。",
    },
  },

  // distributed
  gpuCluster: {
    home: "infra/distributed",
    term: { en: "GPU cluster", ja: "GPUクラスタ" },
    def: {
      en: "Many servers with GPUs, joined by a fast network so that they can work on one job together.",
      ja: "GPUを載せた多数のサーバーを高速なネットワークでつなぎ、1つの仕事に一緒に取り組めるようにしたものです。",
    },
  },
  dataParallelism: {
    home: "infra/distributed",
    term: { en: "data parallelism", ja: "データ並列" },
    def: {
      en: "Training with a full copy of the model on each GPU, where each copy gets a different part of the batch.",
      ja: "GPUごとにモデル全体のコピーを置き、それぞれにバッチの違う部分を渡して学習する方法です。",
    },
  },
  allReduce: {
    home: "infra/distributed",
    term: { en: "all-reduce", ja: "All-Reduce" },
    def: {
      en: "A communication step that adds up one array from every GPU and gives every GPU the sum.",
      ja: "すべてのGPUから1つずつ配列を集めて足し合わせ、その合計をすべてのGPUに配る通信です。",
    },
  },
  synchronousTraining: {
    home: "infra/distributed",
    term: { en: "synchronous training", ja: "同期学習" },
    def: {
      en: "Training in which every GPU waits for all the others at each step, so that all copies make the same update.",
      ja: "ステップごとに全GPUがそろうのを待ち、すべてのコピーが同じ更新をする学習の方法です。",
    },
  },
  globalBatchSize: {
    home: "infra/distributed",
    term: { en: "global batch size", ja: "グローバルバッチサイズ" },
    def: {
      en: "The number of examples, or of tokens, that one update uses, added up over all GPUs.",
      ja: "1回の更新に使う例（またはトークン）の数を、全GPUについて合計したものです。",
    },
  },
  straggler: {
    home: "infra/distributed",
    term: { en: "straggler", ja: "ストラグラー（遅いワーカー）" },
    def: {
      en: "A GPU or server that runs slower than the rest. In synchronous training, all the others wait for it at every step.",
      ja: "ほかより遅く動くGPUやサーバーです。同期学習では、ほかのすべてがステップごとにこれを待つことになります。",
    },
  },

  // parallelism
  sharding: {
    home: "infra/parallelism",
    term: { en: "sharding", ja: "シャーディング" },
    def: {
      en: "Cutting one big array into pieces, called shards, and storing each piece on a different GPU.",
      ja: "1つの大きな配列を断片（シャード）に切り分け、それぞれを別々のGPUに保存することです。",
    },
  },
  zero: {
    home: "infra/parallelism",
    term: { en: "ZeRO", ja: "ZeRO" },
    def: {
      en: "Zero Redundancy Optimizer: data parallelism in which the GPUs shard the optimizer state, and also the gradients and weights if asked, instead of each keeping a full copy.",
      ja: "冗長さをなくしたオプティマイザ（Zero Redundancy Optimizer）の略です。データ並列の一種で、各GPUがすべてを持つ代わりに、オプティマイザの状態を（指定すれば勾配や重みも）シャーディングします。",
    },
  },
  fsdp: {
    home: "infra/parallelism",
    term: { en: "fully sharded data parallel (FSDP)", ja: "完全シャーディングデータ並列（FSDP）" },
    def: {
      en: "PyTorch's form of ZeRO's last stage. Weights, gradients, and optimizer state are all sharded, and each layer's weights are gathered just before they are used.",
      ja: "ZeROの最後の段階をPyTorchで実装したものです。重み、勾配、オプティマイザの状態をすべてシャーディングし、各層の重みは使う直前に集めます。",
    },
  },
  tensorParallelism: {
    home: "infra/parallelism",
    term: { en: "tensor parallelism", ja: "テンソル並列" },
    def: {
      en: "Splitting each weight matrix across GPUs, so that every GPU computes a part of every layer.",
      ja: "重み行列をそれぞれ複数のGPUに分け、どのGPUもすべての層の一部を計算する方法です。",
    },
  },
  pipelineParallelism: {
    home: "infra/parallelism",
    term: { en: "pipeline parallelism", ja: "パイプライン並列" },
    def: {
      en: "Giving each GPU a run of consecutive layers. The data passes from one GPU to the next, like work on an assembly line.",
      ja: "連続した層のまとまりをGPUごとに受け持たせる方法です。データは、流れ作業のようにGPUからGPUへ渡されます。",
    },
  },
  microBatch: {
    home: "infra/parallelism",
    term: { en: "micro-batch", ja: "マイクロバッチ" },
    def: {
      en: "One of the small pieces a batch is cut into, so that each piece can move through a pipeline on its own.",
      ja: "バッチを切り分けた小さな部分の1つです。それぞれが単独でパイプラインを流れていけるように切り分けます。",
    },
  },
  pipelineBubble: {
    home: "infra/parallelism",
    term: { en: "pipeline bubble", ja: "パイプラインバブル" },
    def: {
      en: "Time in which a GPU of a pipeline sits idle at the start or end of a batch, waiting for work to reach it or to come back.",
      ja: "パイプラインのGPUが、バッチの最初や最後に、仕事が届くのや戻ってくるのを待って何もしない時間です。",
    },
  },
  expertParallelism: {
    home: "infra/parallelism",
    term: { en: "expert parallelism", ja: "エキスパート並列" },
    def: {
      en: "Placing the experts of a mixture of experts on different GPUs, and sending each token to the GPUs of its experts.",
      ja: "混合エキスパートのエキスパートを別々のGPUに置き、各トークンを担当エキスパートのGPUへ送る方法です。",
    },
  },
  threeDParallelism: {
    home: "infra/parallelism",
    term: { en: "3D parallelism", ja: "3次元並列" },
    def: {
      en: "Using data, tensor, and pipeline parallelism at the same time, each across a different group of GPUs.",
      ja: "データ並列、テンソル並列、パイプライン並列を、それぞれ別のGPUのグループに対して同時に使うことです。",
    },
  },

  // communication
  collectiveOperation: {
    home: "infra/communication",
    term: { en: "collective operation", ja: "集団通信" },
    def: { en: "A communication step in which every GPU of a group takes part, such as all-reduce.", ja: "グループのすべてのGPUが参加する通信のことで、All-Reduceなどがあります。" },
  },
  reduceScatter: {
    home: "infra/communication",
    term: { en: "reduce-scatter", ja: "Reduce-Scatter" },
    def: {
      en: "A collective operation that adds up the arrays of all GPUs and leaves each GPU with one piece of the sum.",
      ja: "全GPUの配列を足し合わせ、その合計を一部分ずつ各GPUに配る集団通信です。",
    },
  },
  allGather: {
    home: "infra/communication",
    term: { en: "all-gather", ja: "All-Gather" },
    def: { en: "A collective operation that collects one piece from every GPU and gives every GPU all the pieces.", ja: "全GPUから一部分ずつを集め、そのすべてを各GPUに配る集団通信です。" },
  },
  allToAll: {
    home: "infra/communication",
    term: { en: "all-to-all", ja: "All-to-All" },
    def: { en: "A collective operation in which every GPU sends a different piece of its data to each of the others.", ja: "各GPUが、自分のデータの違う部分を、ほかのGPUそれぞれへ送る集団通信です。" },
  },
  ringAllReduce: {
    home: "infra/communication",
    term: { en: "ring all-reduce", ja: "リングAll-Reduce" },
    def: {
      en: "An all-reduce in which the GPUs form a ring and each one sends only to the next: first a reduce-scatter, then an all-gather.",
      ja: "GPUを輪の形に並べ、それぞれが次のGPUにだけ送るAll-Reduceです。まずReduce-Scatterを行い、次にAll-Gatherを行います。",
    },
  },
  nvlink: {
    home: "infra/communication",
    term: { en: "NVLink", ja: "NVLink" },
    def: {
      en: "NVIDIA's direct links between the GPUs of one server. They are many times faster than the network between servers.",
      ja: "1台のサーバーの中のGPUどうしを直接つなぐ、NVIDIAの接続です。サーバー間のネットワークより何倍も速く通信できます。",
    },
  },
  infiniBand: {
    home: "infra/communication",
    term: { en: "InfiniBand", ja: "InfiniBand" },
    def: {
      en: "A network made for supercomputers. It joins the servers of a GPU cluster with high bandwidth and low latency.",
      ja: "スーパーコンピュータ向けに作られたネットワークです。GPUクラスタのサーバーどうしを、広い帯域幅と低いレイテンシでつなぎます。",
    },
  },
  gradientBucket: {
    home: "infra/communication",
    term: { en: "gradient bucket", ja: "勾配バケット" },
    def: {
      en: "A group of gradients that is sent in one all-reduce as soon as all of them are ready.",
      ja: "中のすべての勾配がそろった時点で、1回のAll-Reduceでまとめて送る勾配のかたまりです。",
    },
  },
  gradientCompression: {
    home: "infra/communication",
    term: { en: "gradient compression", ja: "勾配圧縮" },
    def: {
      en: "Sending fewer bytes per step, for example only the largest gradients or gradients with fewer bits.",
      ja: "大きな勾配だけを送ったり、ビット数を減らしたりして、1ステップの通信量を減らす方法です。",
    },
  },

  // inference
  prefill: {
    home: "infra/inference",
    term: { en: "prefill", ja: "プレフィル" },
    def: {
      en: "The first phase of generating text. The model reads the whole prompt in one pass and computes the keys and values of all its tokens.",
      ja: "文章を生成するときの最初の段階です。モデルはプロンプト全体を1回で読み、そのすべてのトークンのキーとバリューを計算します。",
    },
  },
  decodePhase: {
    home: "infra/inference",
    term: { en: "decode phase", ja: "デコード段階" },
    def: { en: "The phase after prefill, in which the model makes one new token per pass.", ja: "プレフィルのあとの段階で、モデルは1回の計算ごとに新しいトークンを1つ作ります。" },
  },
  kvCache: {
    home: "infra/inference",
    term: { en: "KV cache", ja: "KVキャッシュ" },
    def: {
      en: "The keys and values of all earlier tokens, kept in memory so that the model does not compute them again for each new token.",
      ja: "それまでのすべてのトークンのキーとバリューを、メモリに保持したものです。これがあれば、新しいトークンのたびにそれらを計算し直さずに済みます。",
    },
  },
  memoryBound: {
    home: "infra/inference",
    term: { en: "memory-bound", ja: "メモリ律速" },
    def: {
      en: "Limited by how fast memory delivers bytes, not by arithmetic. The opposite is compute-bound.",
      ja: "計算の速さではなく、メモリがバイトを届ける速さで決まっている状態です。逆は演算律速です。",
    },
  },
  groupedQueryAttention: {
    home: "infra/inference",
    term: { en: "grouped-query attention (GQA)", ja: "グループ化クエリアテンション（GQA）" },
    def: {
      en: "Attention in which several heads share one set of keys and values, which makes the KV cache smaller.",
      ja: "いくつかのヘッドが1組のキーとバリューを共有するアテンションです。そのため、KVキャッシュが小さくなります。",
    },
  },
  continuousBatching: {
    home: "infra/inference",
    term: { en: "continuous batching", ja: "連続バッチ処理" },
    def: {
      en: "Serving in which requests join and leave the batch after every decode step, instead of waiting for the whole batch to finish.",
      ja: "バッチ全体が終わるのを待たずに、デコードの1ステップごとにリクエストをバッチに加えたり外したりする処理の方法です。",
    },
  },
  pagedKvCache: {
    home: "infra/inference",
    term: { en: "paged KV cache", ja: "ページ化KVキャッシュ" },
    def: {
      en: "A KV cache stored in small blocks of one fixed size, which can sit anywhere in memory and are handed out as a sequence grows. vLLM calls it PagedAttention.",
      ja: "KVキャッシュを同じ大きさの小さなブロックに分けて保存する方法です。ブロックはメモリのどこに置いてもよく、系列が伸びるのに合わせて割り当てます。vLLMではPagedAttentionと呼びます。",
    },
  },
  speculativeDecoding: {
    home: "infra/inference",
    term: { en: "speculative decoding", ja: "投機的デコーディング" },
    def: {
      en: "A small model guesses several tokens, and the large model checks all of them in one pass. The output follows exactly the large model's probabilities.",
      ja: "小さなモデルがいくつかのトークンを予想し、大きなモデルがそれを1回の計算でまとめて確かめる方法です。出力の確率は、大きなモデルのものと完全に同じです。",
    },
  },
  draftModel: {
    home: "infra/inference",
    term: { en: "draft model", ja: "ドラフトモデル" },
    def: { en: "The small, fast model that proposes tokens in speculative decoding.", ja: "投機的デコーディングで、トークンを提案する小さく速いモデルです。" },
  },

  // quantization
  quantization: {
    home: "infra/quantization",
    term: { en: "quantization", ja: "量子化" },
    def: {
      en: "Storing numbers with fewer bits, by rounding each one to the nearest point of a coarse grid.",
      ja: "数を、粗い目盛りのいちばん近い点に丸めて、少ないビットで保存することです。",
    },
  },
  floatingPoint: {
    home: "infra/quantization",
    term: { en: "floating-point number", ja: "浮動小数点数" },
    def: {
      en: "A number stored as a sign, an exponent that sets its size, and a mantissa that holds its digits, as in 1.25 × 2³.",
      ja: "符号、大きさを決める指数、桁を表す仮数の3つで表した数です。たとえば 1.25 × 2³ のような形です。",
    },
  },
  bf16: {
    home: "infra/quantization",
    term: { en: "bfloat16 (bf16)", ja: "bfloat16（bf16）" },
    def: {
      en: "A 16-bit floating-point format from Google Brain. It covers the same range as 32-bit numbers, but keeps only about 3 decimal digits.",
      ja: "Google Brainが考えた、16ビットの浮動小数点数の形式です。32ビットの数と同じ範囲を表せますが、10進数で約3桁の精度しか保持されません。",
    },
  },
  quantizationScale: {
    home: "infra/quantization",
    term: { en: "scale (quantization)", ja: "スケール（量子化）" },
    def: {
      en: "The step between two neighboring points of a quantization grid. A stored integer times the scale gives the number back.",
      ja: "量子化の目盛りで、隣り合う点の間隔です。保存した整数にスケールを掛けると、元の数に戻ります。",
    },
  },
  zeroPoint: {
    home: "infra/quantization",
    term: { en: "zero point", ja: "ゼロ点" },
    def: {
      en: "The integer that stands for the real number 0 on a quantization grid. It lets the grid be lopsided, such as from −1 to 3.",
      ja: "量子化の目盛りで、実数の0を表す整数です。これを使うと、−1から3のような左右非対称な目盛りも作れます。",
    },
  },
  postTrainingQuantization: {
    home: "infra/quantization",
    term: { en: "post-training quantization (PTQ)", ja: "学習後量子化（PTQ）" },
    def: {
      en: "Quantizing a model after its training, with at most a small set of example inputs to choose the scales.",
      ja: "学習を終えたモデルを量子化することです。スケールを決めるために使うのは、多くても少数の入力例だけです。",
    },
  },
  quantizationAwareTraining: {
    home: "infra/quantization",
    term: { en: "quantization-aware training (QAT)", ja: "量子化を考慮した学習（QAT）" },
    def: {
      en: "Training in which the forward pass rounds the weights the way quantization will, so the model learns to cope with the rounding.",
      ja: "順伝播で、量子化と同じように重みを丸めながら行う学習です。モデルは、丸めによる誤差に強くなるように学びます。",
    },
  },
  outlierFeature: {
    home: "infra/quantization",
    term: { en: "outlier feature", ja: "外れ値特徴" },
    def: {
      en: "One of the few dimensions of a large model's hidden vectors whose values are far larger than all the others.",
      ja: "大きなモデルの隠れ層のベクトルのうち、ほかよりずっと大きな値をとる、ごく少数の次元です。",
    },
  },
  groupQuantization: {
    home: "infra/quantization",
    term: { en: "group-wise quantization", ja: "グループ単位の量子化" },
    def: {
      en: "Giving each small group of numbers, such as 64 weights in a row, its own scale, so that one large value spoils only its own group.",
      ja: "数の小さなまとまり（たとえば並んだ64個の重み）ごとに、別のスケールを持たせる量子化です。大きな値があっても、影響はそのグループの中だけで済みます。",
    },
  },

  // profiling
  profiler: {
    home: "infra/profiling",
    term: { en: "profiler", ja: "プロファイラ" },
    def: {
      en: "A tool that records what a program spends its time on, such as each function and each GPU kernel.",
      ja: "プログラムが何に時間を使っているかを、関数ごとやGPUのカーネルごとに記録する道具です。",
    },
  },
  wallClockTime: {
    home: "infra/profiling",
    term: { en: "wall-clock time", ja: "実時間（ウォールクロック時間）" },
    def: { en: "The time that passes on a clock on the wall from start to end, with every wait included.", ja: "壁の時計で測った、始まりから終わりまでの時間です。待ち時間もすべて含みます。" },
  },
  asynchronousExecution: {
    home: "infra/profiling",
    term: { en: "asynchronous execution", ja: "非同期実行" },
    def: {
      en: "The CPU puts GPU work in a queue and moves on at once, without waiting for the work to finish.",
      ja: "CPUがGPUの仕事を待ち行列に入れ、それが終わるのを待たずにすぐ次へ進むことです。",
    },
  },
  bottleneck: {
    home: "infra/profiling",
    term: { en: "bottleneck", ja: "ボトルネック" },
    def: { en: "The one part that limits the speed of the whole. Making any other part faster does not help.", ja: "全体の速さを決めている1つの部分です。ほかの部分を速くしても、全体は速くなりません。" },
  },
  gpuUtilization: {
    home: "infra/profiling",
    term: { en: "GPU utilization", ja: "GPU使用率" },
    def: {
      en: "The share of time in which at least one kernel runs on the GPU, as nvidia-smi reports it. It does not say how much of the arithmetic is used.",
      ja: "GPUで少なくとも1つのカーネルが動いていた時間の割合で、nvidia-smiが表示する値です。演算能力をどれだけ使えているかは、この値からはわかりません。",
    },
  },
  mfu: {
    home: "infra/profiling",
    term: { en: "model FLOPs utilization (MFU)", ja: "モデルFLOPs使用率（MFU）" },
    def: {
      en: "The FLOPs per second a model needs at its measured speed, divided by the peak FLOP/s of the hardware.",
      ja: "測った速さのときにモデルが1秒あたりに必要とするFLOPを、ハードウェアのピーク性能で割った値です。",
    },
  },
  kernelFusion: {
    home: "infra/profiling",
    term: { en: "kernel fusion", ja: "カーネル融合" },
    def: {
      en: "Joining several small kernels into one, so the data is read from memory once instead of once for each kernel.",
      ja: "小さなカーネルをいくつかまとめて1つにすることです。データをメモリから読むのが、カーネルごとではなく1回で済みます。",
    },
  },
  launchOverhead: {
    home: "infra/profiling",
    term: { en: "launch overhead", ja: "起動オーバーヘッド" },
    def: { en: "The fixed time the CPU needs to start each kernel. It matters when kernels are tiny.", ja: "CPUがカーネルを1つ起動するたびにかかる、決まった時間です。カーネルがとても小さいときに問題になります。" },
  },
} as const satisfies Terms;
