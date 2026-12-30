import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer"],
    question: {
      en: "Explain how Megatron-LM splits a Transformer's MLP across GPUs, and why it splits the two matrices differently.",
      ja: "Megatron-LMが、TransformerのMLPを複数のGPUにどう分けるかを説明してください。また、2つの行列を違う向きに分けるのはなぜですか？",
    },
    short: {
      en: "The first matrix is split by columns, so each GPU gets whole output columns and can apply GELU locally, and the second by rows, so it consumes those columns directly and one all-reduce adds the partial sums.",
      ja: "1つ目の行列を列で分けると、各GPUが出力の列をまるごと持つので、GELUをその場で適用できます。2つ目を行で分けると、その列をそのまま入力にでき、部分和を1回のAll-Reduceで足し合わせられます。",
    },
    answer: {
      en: "If the first matrix were split by rows, each GPU would hold a partial sum, and GELU of a sum is not the sum of GELUs. The GPUs would have to communicate before the nonlinearity.\n\nWith the column-then-row pattern, the MLP needs one all-reduce in the forward pass and one in the backward pass. Attention works the same way: the query, key, and value matrices are split by heads, and the output matrix by rows. Because every layer communicates twice, tensor parallelism is kept inside a server with NVLink.",
      ja: "もし1つ目の行列を行で分けると、各GPUが持つのは部分和になります。和のGELUは、GELUの和とは等しくありません。そのため、非線形な関数の前にGPUどうしで通信しなければなりません。\n\n列で分けてから行で分けるこの組み合わせなら、MLPで必要な通信は、順伝播とバックワードパスでAll-Reduceが1回ずつです。アテンションも同じで、クエリ、キー、バリューの行列はヘッドごとに分け、出力の行列は行で分けます。すべての層で2回ずつ通信するので、テンソル並列は、NVLinkでつながった1台のサーバーの中で使います。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "What is the pipeline bubble, and how do you make it smaller?",
      ja: "パイプラインバブルとは何ですか？どうすれば小さくできますか？",
    },
    short: {
      en: "It is the time pipeline GPUs sit idle at the start and end of each batch, a share of (p − 1)/(m + p − 1), so you shrink it with more micro-batches per batch or fewer stages.",
      ja: "各バッチの最初と最後に、パイプラインのGPUが何もせずに待つ時間のことで、その割合は (p − 1)/(m + p − 1) です。1バッチあたりのマイクロバッチを増やすか、段の数を減らせば小さくなります。",
    },
    answer: {
      en: "With 4 stages and 1 micro-batch, three quarters of the GPU time is idle. With 16 micro-batches it is 3/19, about 16%. GPipe's paper calls it negligible once m is at least 4p.\n\nMore micro-batches mean smaller ones, which use the GPU less well, or a bigger global batch. With GPipe's schedule they also mean more activations in memory. 1F1B fixes the memory part by starting backward passes early, so the first stage holds at most p micro-batches. Interleaved schedules give each GPU several smaller runs of layers, which shrinks the bubble further at the price of more communication.",
      ja: "段が4つでマイクロバッチが1つなら、GPUの時間の4分の3が待ち時間です。マイクロバッチが16個なら3/19、約16%です。GPipeの論文は、mがpの4倍以上なら無視できるほど小さいとしています。\n\nマイクロバッチを増やすと、1つ1つが小さくなってGPUを効率よく使えなくなるか、グローバルバッチが大きくなるかのどちらかです。また、GPipeのスケジュールでは、メモリにある活性化も増えます。1F1Bはバックワードパスを早く始めることでメモリの問題を解決し、最初の段が保持するマイクロバッチを最大p個にします。インターリーブ型のスケジュールでは、各GPUに小さな層のまとまりを複数持たせます。通信は増えますが、バブルはさらに小さくなります。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "How does ZeRO stage 3 differ from plain data parallelism, and what does it cost?",
      ja: "ZeROのステージ3は、ふつうのデータ並列とどう違いますか？また、その代償は何ですか？",
    },
    short: {
      en: "Each of N GPUs stores only 1/N of the weights, gradients, and optimizer state, instead of a full copy, and gathers each layer's weights just before using it.",
      ja: "N台のGPUがそれぞれ、全部のコピーではなく、重み、勾配、オプティマイザの状態の1/Nだけを持ち、各層の重みは使う直前に集めます。",
    },
    answer: {
      en: "With Ψ parameters, memory for the model states falls from 16Ψ bytes per GPU to 16Ψ/N, so a 7.5-billion-parameter model on 64 GPUs needs about 1.9 GB each instead of 120 GB.\n\nThe cost is communication. The weights are all-gathered in the forward pass and again in the backward pass, and the gradients are reduce-scattered, for a total of 1.5 times what plain data parallelism sends. Frameworks hide much of it by fetching the next layer's weights while the current layer computes. Stages 1 and 2 save less memory but send no more than plain data parallelism.",
      ja: "パラメータ数をΨとすると、モデルの状態のメモリは、GPUあたり16Ψバイトから16Ψ/Nバイトに減ります。たとえば75億パラメータのモデルを64台のGPUで学習するなら、1台あたり120GBではなく約1.9GBで済みます。\n\n代償は通信です。重みを順伝播とバックワードパスでそれぞれAll-Gatherし、勾配をReduce-Scatterするので、合計でふつうのデータ並列の1.5倍を送ります。フレームワークは、いまの層を計算している間に次の層の重みを取ってくることで、その多くを隠します。ステージ1と2は、減るメモリは少ないものの、送る量はふつうのデータ並列と変わりません。",
    },
  },
];
