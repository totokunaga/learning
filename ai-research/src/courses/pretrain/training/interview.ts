import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer"],
    question: {
      en: "Your GPU holds 8 sequences, but the recipe calls for a batch of 256. What do you do, and does it change the result?",
      ja: "GPUには8本のシーケンスしか入りませんが、手順書ではバッチサイズが256です。どうしますか？また、それで結果は変わりますか？",
    },
    short: {
      en: "Use gradient accumulation: run 32 micro-batches of 8, add up their gradients, and update once. The update is the same up to rounding, only slower.",
      ja: "勾配累積を使い、8本ずつのマイクロバッチを32回通して勾配を足し合わせてから、1回だけ更新します。更新は丸め誤差を除いて同じで、時間がかかるだけです。",
    },
    answer: {
      en: "The loss of a batch is the average over its examples, so its gradient is the average of the micro-batch gradients. Divide each micro-batch loss by the number of micro-batches, or average at the end, and call the optimizer step only after the last one.\n\nTwo details break the equality. Layers that compute statistics over the batch, such as batch normalization, see only 8 examples at a time. And with sequences of different lengths, averaging per micro-batch weights tokens unequally unless you normalize by the total token count. In practice, data parallelism across GPUs and accumulation are combined to reach the batch size.",
      ja: "バッチの損失は例の平均なので、その勾配はマイクロバッチの勾配の平均になります。各マイクロバッチの損失をマイクロバッチの数で割るか、まとめて最後に平均を取ります。そして、最後のマイクロバッチが終わってから、オプティマイザのステップを1回だけ呼びます。\n\nただし、等しくならない場合が2つあります。1つは、バッチ正規化のようにバッチ全体の統計を使う層です。こうした層には、一度に8個の例しか見えません。もう1つは、長さの違うシーケンスを使う場合です。マイクロバッチごとに平均すると、トークン数の合計で割り直さない限り、トークンごとの重みづけが不均等になります。実際には、複数のGPUにデータを分けるデータ並列と勾配累積を組み合わせて、必要なバッチサイズを実現します。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why do LLM runs use learning-rate warmup?",
      ja: "LLMの学習では、なぜ学習率のウォームアップを使うのですか？",
    },
    short: {
      en: "Because at the start the weights are random and Adam's averages rest on very few gradients, so full-size steps can push the model into a bad region that it never leaves.",
      ja: "最初は重みがランダムで、Adamの平均もごくわずかな勾配にしかもとづいていないので、いきなり大きなステップ幅で更新すると、モデルが抜け出せない悪い領域に入ってしまうことがあるからです。",
    },
    answer: {
      en: "Adam divides each step by a running average of squared gradients. After one step that average is just the first gradient squared, so every weight moves by about the full learning rate in a direction set by its gradient's sign, whatever the gradient's size. Early gradients are also large and change fast while the network finds its footing.\n\nA linear ramp over the first few thousand steps keeps those early steps small. GPT-3 warmed up over 375 million tokens, LLaMA over 2,000 steps, and Llama 3 405B over 8,000. Warmup lets a run use a higher peak rate than it could survive from step one, but it does not fix a peak that is too high.",
      ja: "Adamは、勾配の2乗の移動平均で各ステップを割ります。最初のステップのあとでは、この平均は最初の勾配の2乗そのものです。そのため、勾配の大きさに関係なく、どの重みも勾配の符号で決まる向きに、ほぼ学習率と同じ大きさだけ動きます。しかも、ネットワークが落ち着くまでの最初の勾配は大きく、すばやく変わります。\n\n最初の数千ステップで学習率を直線的に上げていけば、こうした初期のステップ幅を小さく抑えられます。GPT-3は3億7500万トークン、LLaMAは2,000ステップ、Llama 3 405Bは8,000ステップかけてウォームアップしました。ウォームアップを使うと、最初からでは耐えられない高い最大値でも学習できるようになります。ただし、最大値そのものが高すぎる場合には役に立ちません。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "A run resumed from a checkpoint shows a loss spike right after the restart. What would you check?",
      ja: "チェックポイントから再開した学習で、再開した直後に損失が跳ね上がりました。何を確かめますか？",
    },
    short: {
      en: "Check that the optimizer state, the step count with the learning-rate schedule, and the data position were all restored, not only the weights.",
      ja: "重みだけでなく、オプティマイザの状態、学習率のスケジュールを決めるステップ数、データの読み出し位置がすべて復元されているかを確かめます。",
    },
    answer: {
      en: "If the step count is lost, the schedule starts over with warmup and then the peak learning rate, which is far higher than the rate late in a run. If AdamW's averages are lost, the first steps move every weight by about the learning rate. If the data position is lost, the model reads batches it has already seen, or skips some.\n\nA good test is to resume a short run and compare its losses with an uninterrupted run step by step. With every piece of state saved, including the random seeds, the two should match.",
      ja: "ステップ数が失われると、スケジュールはウォームアップからやり直しになり、学習率は終盤よりずっと高い最大値まで戻ってしまいます。AdamWの平均が失われると、最初の数ステップでは、どの重みもほぼ学習率の分だけ動きます。データの読み出し位置が失われると、すでに読んだバッチをもう一度読んだり、読んでいないバッチを飛ばしたりします。\n\nよい確かめ方は、短い学習を途中から再開して、中断しなかった学習と損失を1ステップずつ比べることです。乱数シードも含めてすべての状態を保存していれば、2つは一致するはずです。",
    },
  },
];
