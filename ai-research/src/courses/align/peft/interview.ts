import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "Full fine-tuning of a 7B model with Adam in mixed precision needs about 112 GB. Where does that memory go, and what does LoRA save?",
      ja: "70億パラメータのモデルを、混合精度のAdamでフルファインチューニングすると、約112 GBが必要です。このメモリは何に使われていて、LoRAはどこを節約しますか？",
    },
    short: {
      en: "About 16 bytes per parameter go to the 16-bit weights and gradients and to Adam's 32-bit copy of the weights and its two running averages. LoRA freezes the base weights, so it keeps the 14 GB of weights but drops their gradients and optimizer state.",
      ja: "パラメータ1つあたり約16バイトが、16ビットの重みと勾配、そしてAdamが持つ32ビットの重みのコピーと2つの移動平均に使われます。LoRAは元の重みを凍結するので、14 GBの重みは保持されますが、その勾配とオプティマイザの状態がなくなります。",
    },
    answer: {
      en: "The 16 bytes per parameter come from the ZeRO paper (2019): 2 bytes of 16-bit weights, 2 bytes of 16-bit gradients, and 12 bytes of 32-bit state for Adam, which is a copy of the weights, the momentum, and the variance. For 7 billion parameters, that is 112 GB before any activations.\n\nWith LoRA, the frozen weights still have to be in memory, and the activations saved for the backward pass still cost the same, because the gradient flows back through every layer to reach the adapters. What goes away is the gradient and the Adam state of every frozen weight, which is 14 of the 16 bytes. The adapter itself and its optimizer state are a fraction of a percent of the model. QLoRA then stores the frozen weights in about 4 bits each, so the 14 GB of weights shrink to about 4 GB.",
      ja: "パラメータ1つあたり16バイトという数字は、ZeROの論文（2019年）から来ています。内訳は、16ビットの重みが2バイト、16ビットの勾配が2バイト、そしてAdamが持つ32ビットの状態が12バイトです。この状態は、重みのコピー、モーメンタム、分散の3つです。70億パラメータなら、アクティベーションを数える前に112 GBになります。\n\nLoRAでも、凍結した重みはメモリに置く必要があります。また、勾配はアダプターに届くまで全層を逆向きに流れるので、逆伝播のために保存するアクティベーションの量も変わりません。なくなるのは、凍結したすべての重みの勾配とAdamの状態で、16バイトのうち14バイトにあたります。アダプター自体とそのオプティマイザの状態は、モデルの1%にも満たない大きさです。QLoRAでは、さらに凍結した重みを1つあたり約4ビットで保存するので、14 GBの重みが約4 GBになります。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why does LoRA start with B set to zero and A set to random numbers, and what is the α / r factor for?",
      ja: "LoRAが、Bをゼロ、Aを乱数で始めるのはなぜですか？また、α / rという係数は何のためにありますか？",
    },
    short: {
      en: "Because a zero B makes the update B·A zero, so training starts exactly from the base model, while a random A still gives B a gradient so learning can begin. The α / r factor keeps the size of the update similar when you change the rank, so you need not retune the learning rate.",
      ja: "Bがゼロなら更新B·Aもゼロになり、学習が元のモデルそのものから始まるうえ、Aが乱数ならBにも勾配が届いて学習が始められるからです。α / rの係数は、ランクを変えても更新の大きさをそろえ、学習率を調整し直さずにすむようにするためです。",
    },
    answer: {
      en: "The gradient for B is proportional to A, and the gradient for A is proportional to B. If both started at zero, both gradients would be zero and nothing would ever move. If both started random, the model would begin with random noise added to every target matrix, which damages what the base model knows before training has done anything. One zero and one random matrix avoids both problems.\n\nThe LoRA paper (2021) scales B·A by α / r and keeps α fixed, so it can try other ranks without searching the learning rate again. Later work (rsLoRA, 2023) showed that dividing by r makes large ranks learn too slowly, and proposed dividing by the square root of r instead. Hugging Face's PEFT library offers both, through its use_rslora option.",
      ja: "Bの勾配はAに比例し、Aの勾配はBに比例します。そのため、両方をゼロで始めると、どちらの勾配もゼロになり、何も動きません。一方、両方を乱数で始めると、対象のすべての行列に乱数のノイズを足した状態から始まります。これでは、学習が何もしないうちに、元のモデルの知識を傷つけてしまいます。片方をゼロ、もう片方を乱数にすれば、どちらの問題も避けられます。\n\nLoRAの論文（2021年）は、B·Aにα / rを掛け、αを固定しています。こうすると、学習率を探し直さずに別のランクを試せます。その後の研究（rsLoRA、2023年）は、rで割ると大きなランクの学習が遅くなりすぎることを示し、代わりにrの平方根で割ることを提案しました。Hugging FaceのPEFTライブラリでは、use_rsloraという設定でどちらも選べます。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "You serve one base model to many customers, each with their own LoRA fine-tune. Would you merge the adapters or keep them separate?",
      ja: "1つのベースモデルを多くの顧客に提供していて、顧客ごとに別々のLoRAで調整しています。アダプターを統合しますか？それとも別々のままにしますか？",
    },
    short: {
      en: "Keep them separate, so one copy of the base model stays on the GPU and each request adds its customer's small adapter. Merge only when one adapter serves most of the traffic, because then the extra multiplications disappear.",
      ja: "別々のままにして、GPUにはベースモデルを1つだけ置き、リクエストごとにその顧客の小さなアダプターを足します。統合するのは、1つのアダプターがほとんどのリクエストを受けるときだけで、そうすれば余分な掛け算がなくなります。",
    },
    answer: {
      en: "A merged adapter turns into a full copy of the model, so a thousand customers would need a thousand full models. Kept separate, each adapter is a few megabytes, and the shared base model is loaded once. Requests for different adapters can even share one batch. The base matrix multiplication runs for the whole batch, and each request adds its own small B·A term. S-LoRA (2023) serves thousands of adapters this way, keeping them in main memory and moving only the active ones to the GPU.\n\nThe cost is a little extra compute on every token. If one adapter carries almost all traffic, merging it with W₀ + (α / r)·B·A removes that cost, and the merged model runs at the base model's speed. Merging into a 4-bit QLoRA model is less clean, because the sum has to be rounded back to 4 bits or kept in 16 bits.",
      ja: "アダプターを統合すると、モデル全体のコピーが1つできます。そのため、顧客が1,000人なら、モデル全体が1,000個必要です。別々のままなら、アダプター1つは数メガバイトで、共有するベースモデルは1回読み込むだけです。違うアダプターへのリクエストを、1つのバッチにまとめることもできます。ベースの行列の掛け算はバッチ全体でまとめて行い、各リクエストが自分の小さなB·Aの項を足します。S-LoRA（2023年）は、この方法で数千のアダプターを扱います。アダプターはメインメモリに保持し、使うものだけをGPUへ移します。\n\nその代わり、トークンごとに少し計算が増えます。1つのアダプターがほとんどのリクエストを受けるなら、W₀ + (α / r)·B·Aとして統合すれば、この計算がなくなり、ベースモデルと同じ速さで動きます。4ビットのQLoRAのモデルに統合するのは、少し厄介です。足した結果を4ビットに丸め直すか、16ビットのまま保持する必要があるからです。",
    },
  },
];
