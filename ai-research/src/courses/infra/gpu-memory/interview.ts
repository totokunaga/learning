import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Roughly how much GPU memory does training a 7-billion-parameter model with Adam in mixed precision need, before counting activations?",
      ja: "70億パラメータのモデルを、Adamと混合精度で学習するとします。活性化を数えない場合、GPUのメモリはおよそどれだけ必要ですか？",
    },
    short: {
      en: "About 112 GB, at 16 bytes per parameter: 2 for the 16-bit weights, 2 for the gradients, 4 for a 32-bit copy of the weights, and 8 for Adam's two averages.",
      ja: "1パラメータあたり16バイトで、約112GBです。内訳は、16ビットの重みが2、勾配が2、32ビットの重みのコピーが4、Adamの2つの移動平均が8です。",
    },
    answer: {
      en: "That is more than one 80 GB H100 holds, so the model cannot be trained on one GPU this way, whatever the batch size. Activations come on top and grow with the batch and the sequence length.\n\nThe ways out are to need fewer bytes per parameter or to spread them over GPUs. Plain SGD needs no optimizer state. Sharding, as in ZeRO and FSDP, splits the states across the GPUs of a data-parallel group. Fine-tuning methods that train only a few new weights keep the frozen ones without gradients or optimizer state.",
      ja: "これは80GBのH100 1台の容量を超えているので、バッチをどれだけ小さくしても、この方法では1台のGPUで学習できません。さらに、その上に活性化が加わります。活性化は、バッチや系列の長さとともに増えます。\n\n解決策は、1パラメータあたりのバイト数を減らすか、複数のGPUに分けるかです。ふつうのSGDなら、オプティマイザの状態はいりません。ZeROやFSDPのようなシャーディングは、データ並列のグループのGPUに状態を分けて持たせます。少数の新しい重みだけを学習するファインチューニングの方法なら、凍結した重みには勾配もオプティマイザの状態もいりません。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why does activation memory grow faster than the sequence length in a standard transformer?",
      ja: "ふつうのTransformerで、活性化メモリが系列の長さより速く増えるのはなぜですか？",
    },
    short: {
      en: "Because every attention head stores an s × s table of scores for the backward pass, so that part grows with the square of the length.",
      ja: "アテンションヘッドがそれぞれ、バックワードパスのために s × s のスコアの表を保存し、その部分が長さの2乗で増えるからです。",
    },
    answer: {
      en: "Korthikanti and colleagues estimate s·b·h·(34 + 5as/h) bytes per layer. The 34sbh part is linear in s. The 5as²b part is the scores, the softmax output, and its dropout mask, and it takes over once 5as/h is larger than 34. For LLaMA 7B at 2,048 tokens, that term is 80, so the tables are most of the activations.\n\nFlashAttention never stores the table and computes it again in tiles during the backward pass. Selective recomputation does the same at the framework level. Both make activation memory linear in s again.",
      ja: "Korthikantiらの見積もりでは、1層あたり s·b·h·(34 + 5as/h) バイトです。34sbhの部分はsに比例します。5as²bの部分は、スコア、softmaxの出力、そのドロップアウトのマスクで、5as/hが34より大きくなると、こちらが大部分を占めます。LLaMA 7Bを2,048トークンで学習するなら、この項は80なので、活性化のほとんどをスコアの表が占めます。\n\nFlashAttentionは表を保存せず、バックワードパスの途中でタイルごとに計算し直します。選択的な再計算も、フレームワークの側で同じことをします。どちらを使っても、活性化メモリはふたたびsに比例するようになります。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "What does gradient checkpointing trade, and when would you turn it on?",
      ja: "勾配チェックポインティングは、何と何を引き換えにする方法ですか？どんなときに使いますか？",
    },
    short: {
      en: "It keeps only some layer inputs and recomputes the rest during the backward pass, so it gives up about one extra forward pass of compute for much less activation memory.",
      ja: "一部の層の入力だけを保持し、残りはバックワードパスの途中で計算し直します。順伝播およそ1回分の計算が増える代わりに、活性化メモリを大きく減らします。",
    },
    answer: {
      en: "With a checkpoint every √n of n layers, activation memory grows like √n instead of n. Since a backward pass costs about twice a forward pass, the step gets up to about a third slower.\n\nTurn it on when activations, not weights, cause the OOM: long sequences, big batches, or many layers. The freed memory often allows a larger batch, which can win back some of the speed. If the weights and optimizer state alone do not fit, checkpointing cannot help, and you need sharding or fewer bytes per parameter.",
      ja: "n層のうち√n層ごとにチェックポイントを置くと、活性化メモリはnではなく√nに比例して増えるだけになります。バックワードパスは順伝播の約2倍かかるので、1ステップは最大で3分の1ほど遅くなります。\n\n使うのは、重みではなく活性化のせいでOOMになるときです。たとえば、系列が長い、バッチが大きい、層が多いといった場合です。空いたメモリでバッチを大きくできることが多く、それで速さの一部を取り戻せる場合もあります。重みとオプティマイザの状態だけで入らないなら、チェックポインティングでは解決できず、シャーディングか、1パラメータあたりのバイト数を減らすことが必要です。",
    },
  },
];
