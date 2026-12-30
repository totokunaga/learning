import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why can one large weight ruin 4-bit quantization of a whole row, and how do you fix it?",
      ja: "大きな重みが1つあるだけで、1行全体の4ビット量子化が台無しになるのはなぜですか？どう直しますか？",
    },
    short: {
      en: "Because the shared scale must reach the largest value, so its steps become so wide that most small weights round to 0.",
      ja: "共有するスケールがいちばん大きな値まで届かなければならず、刻みが広くなりすぎて、小さな重みのほとんどが0に丸められてしまうからです。",
    },
    answer: {
      en: "With 4 bits and a symmetric grid there are 7 positive steps. If the largest weight is 1.79 and the rest are below 0.24, the step is 0.256, and every weight below 0.128 becomes 0. In the GPT-2 column of this page, that is almost all of them.\n\nGroup-wise scales limit the damage to one group, at 16 / g extra bits per weight. Keeping the few outliers in 16 bits, with their positions, works even better when there are only a handful. Methods like AWQ and SmoothQuant instead rescale channels so that the large values shrink before rounding.",
      ja: "4ビットの対称な目盛りでは、正の側の刻みは7段です。いちばん大きな重みが1.79で、残りが0.24未満なら、刻みは0.256になり、0.128未満の重みはすべて0になります。このページのGPT-2の列では、ほぼすべての重みがそうなります。\n\nグループごとのスケールを使えば、被害を1つのグループの中にとどめられます。その代わり、重み1つあたり 16 / g ビット増えます。外れ値がほんの数個なら、それを位置と一緒に16ビットで保持するほうが、さらにうまくいきます。別のやり方として、AWQやSmoothQuantのような方法は、丸める前にチャネルのスケールを変えて、大きな値を小さくします。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Estimate the weight memory of Llama 3 70B in 16 bits, in 8 bits, and in 4 bits with a 16-bit scale per 128 weights. What does each mean for serving it on 80 GB GPUs?",
      ja: "Llama 3 70Bの重みのメモリを、16ビット、8ビット、128個ごとに16ビットのスケールを持つ4ビットで見積もってください。80GBのGPUで動かすとき、それぞれ何を意味しますか？",
    },
    short: {
      en: "About 140 GB, 70 GB, and 36 GB. Only the 4-bit model fits on one GPU with real room left for the KV cache.",
      ja: "約140GB、70GB、36GBです。1台のGPUに入れて、KVキャッシュの場所も十分に残せるのは4ビットのモデルだけです。",
    },
    answer: {
      en: "The 4-bit number is 70 billion × (4 + 16 / 128) bits = 70 billion × 4.125 bits, about 36 GB. The 16-bit model must be split over two GPUs. The 8-bit one fits on one, but leaves only about 10 GB for the cache and the activations.\n\nDecoding speed follows the bytes. On an H100 at 3.35 TB per second, reading 36 GB takes at least about 11 ms, so one user gets at most about 93 tokens per second. In 16 bits on two GPUs, each reads 70 GB, at least about 21 ms per token, before any communication between them.",
      ja: "4ビットの見積もりは、700億 × (4 + 16 / 128) ビット = 700億 × 4.125ビットで、約36GBです。16ビットのモデルは2台のGPUに分ける必要があります。8ビットなら1台に入りますが、キャッシュと活性化に使えるのは約10GBしかありません。\n\nデコードの速さは、読むバイト数で決まります。1秒に3.35TBを読めるH100で36GBを読むと、少なくとも約11ミリ秒かかるので、ユーザーが1人なら、1秒に最大で約93トークンです。16ビットで2台に分けると、各GPUが70GBを読むので、GPUどうしの通信を別にしても、1トークンに少なくとも約21ミリ秒かかります。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why do large models train in bf16 rather than fp16, though bf16 is less precise?",
      ja: "bf16はfp16より精度が低いのに、大きなモデルをfp16ではなくbf16で学習するのはなぜですか？",
    },
    short: {
      en: "Because bf16 has the 8 exponent bits of fp32, so huge and tiny values fit, while fp16 overflows above 65,504 and small gradients round to 0.",
      ja: "bf16はfp32と同じ8ビットの指数を持つので、非常に大きな値も小さな値も入るのに対し、fp16は65,504を超えるとあふれ、小さな勾配は0に丸められるからです。",
    },
    answer: {
      en: "fp16 has 5 exponent bits and 10 mantissa bits, bf16 has 8 and 7. Near 1, bf16's neighboring values are 0.0078 apart, eight times coarser than fp16's 0.00098. Training tolerates that noise, because each update is small and the optimizer keeps a 32-bit master copy of the weights.\n\nRange is harder to work around. Training in fp16 needs loss scaling. Multiply the loss before the backward pass so that small gradients stay above the smallest fp16 value, then divide again before the update. bf16 has the same range as fp32, so it needs no loss scaling, and it converts to and from fp32 by dropping or adding 16 mantissa bits.",
      ja: "fp16は指数5ビットと仮数10ビット、bf16は指数8ビットと仮数7ビットです。1の近くでは、bf16の隣り合う値は0.0078離れていて、fp16の0.00098より8倍粗くなります。それでも学習はこの誤差に耐えられます。1回ごとの更新は小さく、オプティマイザが重みの32ビットのマスターコピーを保持するからです。\n\n一方、範囲の狭さは、もっと回避しにくい問題です。fp16で学習するには、損失スケーリングが必要です。バックワードパスの前に損失を何倍かに拡大して、小さな勾配がfp16で表せる最小の値を下回らないようにします。そして、更新の前に同じ倍率で割り戻します。bf16はfp32と同じ範囲を表せるので、損失スケーリングは要りません。また、fp32との変換も、仮数の16ビットを捨てるか足すだけで済みます。",
    },
  },
];
