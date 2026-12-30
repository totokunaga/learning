import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why is the decode phase of an LLM memory-bound while prefill is compute-bound?",
      ja: "LLMのデコード段階がメモリ律速で、プレフィルが演算律速なのはなぜですか？",
    },
    short: {
      en: "Because a decode step reads every weight to make one token per sequence, about 2 FLOPs per weight, while prefill uses each weight read for every token of the prompt.",
      ja: "デコードの1ステップは、系列ごとに1トークンを作るためにすべての重みを読み、重み1つあたり約2FLOPしか計算しないのに対し、プレフィルは読んだ重みをプロンプトのすべてのトークンに使うからです。",
    },
    answer: {
      en: "In 16 bits, a weight is 2 bytes, so decoding one sequence does about 1 FLOP per byte. An H100 needs about 295 FLOPs per byte to keep its Tensor Cores busy. A prompt of a few thousand tokens is far past that, so prefill reaches the flat part of the roofline.\n\nThe lower bound for a decode step is the bytes it must read, weights plus KV cache, divided by memory bandwidth. Batching more sequences, quantizing the weights, and speculative decoding all attack that ratio: more tokens per byte read, or fewer bytes.",
      ja: "16ビットでは重み1つが2バイトなので、1系列のデコードは1バイトあたり約1FLOPです。H100のTensorコアを休みなく働かせるには、1バイトあたり約295FLOPが必要です。数千トークンのプロンプトならこれを大きく超えるので、プレフィルはルーフラインの平らな部分に届きます。\n\nデコードの1ステップにかかる時間の下限は、読む必要のあるバイト数（重みとKVキャッシュ）をメモリの帯域幅で割ったものです。系列をまとめてバッチにする、重みを量子化する、投機的デコーディングを使う、といった方法はどれも、この比を改善します。つまり、読んだ1バイトあたりのトークンを増やすか、読むバイトを減らします。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Estimate the KV cache of Llama 3 70B for 32 requests of 8,192 tokens each, in 16 bits.",
      ja: "16ビットのLlama 3 70Bで、8,192トークンのリクエスト32個分のKVキャッシュを見積もってください。",
    },
    short: {
      en: "About 86 GB: 2 × 80 layers × 8 KV heads × 128 numbers × 2 bytes is 320 KiB per token, times 262,144 tokens.",
      ja: "約86GBです。2 × 80層 × KVヘッド8個 × 128個の数 × 2バイトで1トークンあたり320KiBになり、それに262,144トークンを掛けます。",
    },
    answer: {
      en: "That is more than the weights of a 40-billion-parameter model, and it must sit next to the 140 GB of 70B weights, so it needs several GPUs. Without grouped-query attention, with 64 KV heads, it would be 8 times larger, about 690 GB.\n\nTo serve more, you can store the cache in 8 bits, keep fewer requests or shorter contexts per GPU, or page the cache so that no memory is reserved for tokens a request has not produced yet.",
      ja: "これは400億パラメータのモデルの重みより多く、しかも70Bの重み140GBと並べて置く必要があるので、複数のGPUが必要になります。グループ化クエリアテンションを使わずKVヘッドが64個なら、8倍の約690GBです。\n\nより多くのリクエストに応えるには、いくつかの方法があります。キャッシュを8ビットで保持する方法、GPUごとのリクエスト数や文脈の長さを減らす方法、そしてキャッシュをページに分ける方法です。ページに分ければ、リクエストがまだ生成していないトークンのためにメモリを確保しておかずに済みます。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "In speculative decoding, why is the output distribution exactly the target model's, whatever the draft model is?",
      ja: "投機的デコーディングでは、ドラフトモデルが何であっても、出力の分布がターゲットモデルの分布と完全に同じになるのはなぜですか？",
    },
    short: {
      en: "Because accepting x with probability min(1, p/q) and otherwise sampling from the normalized max(0, p − q) gives each token a total probability of exactly p(x).",
      ja: "xを確率 min(1, p/q) で受け入れ、却下したときは正規化した max(0, p − q) から引くと、各トークンが出る確率の合計が、ちょうどp(x)になるからです。",
    },
    answer: {
      en: "The chance of emitting x by acceptance is q(x) · min(1, p(x)/q(x)) = min(p(x), q(x)). The chance of rejection is 1 − Σ min(p, q), and a rejection emits x with probability (p(x) − min(p(x), q(x))) divided by that same amount. The two add up to p(x).\n\nThe draft decides only the speed. If it agrees with the target often, many tokens are accepted per pass. If not, most steps produce one token and the draft's work is wasted. The guarantee holds for sampling at any temperature, as long as p and q are the distributions actually sampled from.",
      ja: "受け入れによってxが出る確率は、q(x) · min(1, p(x)/q(x)) = min(p(x), q(x)) です。却下される確率は 1 − Σ min(p, q) で、却下のときにxが出る確率は、(p(x) − min(p(x), q(x))) をこれと同じ量で割ったものです。この2つを足すと、p(x)になります。\n\nドラフトが決めるのは速さだけです。ターゲットとよく一致すれば、1回の計算で多くのトークンが受け入れられます。そうでなければ、ほとんどのステップで1トークンしか出ず、ドラフトの計算は無駄になります。pとqが実際にサンプリングに使う分布である限り、この保証はどんな温度でも成り立ちます。",
    },
  },
];
