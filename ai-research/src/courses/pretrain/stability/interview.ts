import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer"],
    question: {
      en: "The loss of a large run suddenly spikes at step 40,000. What do you do?",
      ja: "大きな学習で、40,000ステップ目に損失が急に跳ね上がりました。どうしますか？",
    },
    short: {
      en: "Watch the next few hundred steps, because many spikes recover on their own. If it does not recover, or spikes keep coming, go back to a checkpoint from before it and change something: skip the batches around it, lower the learning rate, or tighten clipping.",
      ja: "多くのスパイクは自然に戻るので、まず次の数百ステップを見守ります。戻らない場合や何度も起きる場合は、スパイクより前のチェックポイントに戻り、その前後のバッチを飛ばす、学習率を下げる、クリッピングを強めるなど、何かを変えて再開します。",
    },
    answer: {
      en: "Before deciding, read the other charts at the same steps. A gradient norm that climbed for a long time before the spike points to divergence, and waiting will not help. A sudden NaN with healthy charts points to overflow in fp16, or to a hardware fault. Check the learning rate in the log too, since a resumed run with a wrong schedule can spike.\n\nPaLM restarted from about 100 steps before each spike and skipped 200 to 500 batches. The same batches did not cause a spike from an earlier checkpoint, so the cause was data meeting a particular state of the weights. OPT-175B lowered its learning rate and restarted from earlier checkpoints when its loss diverged.",
      ja: "決める前に、同じステップのほかのグラフを読みます。スパイクの前に勾配ノルムが長いあいだ上がり続けていたなら発散の兆しで、待っても直りません。ほかのグラフが健全なまま急にNaNになったなら、fp16のオーバーフローか、ハードウェアの故障が疑われます。再開した学習のスケジュールがずれていてもスパイクが起きるので、記録で学習率も確かめます。\n\nPaLMは、スパイクのたびに約100ステップ前から再開し、200〜500個のバッチを飛ばしました。同じバッチでも、もっと前のチェックポイントからだとスパイクが起きなかったので、原因はデータと重みの特定の状態の組み合わせでした。OPT-175Bは、損失が発散したとき、学習率を下げて、もっと前のチェックポイントから再開しました。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why do most LLM runs now train in bf16 rather than fp16?",
      ja: "最近のLLMの学習の多くは、なぜfp16ではなくbf16を使うのですか？",
    },
    short: {
      en: "Because bf16 has the 8 exponent bits of fp32, so it covers the same range and large values rarely overflow, while fp16 stops at 65,504 and needs loss scaling to keep small gradients from becoming 0.",
      ja: "bf16はfp32の8ビットの指数を保持しているので同じ範囲を表せ、大きな値がオーバーフローすることがめったにないからです。fp16は65,504が上限で、小さな勾配が0にならないように損失スケーリングも必要になります。",
    },
    answer: {
      en: "Both formats use 16 bits. fp16 spends 5 on the exponent and 10 on the digits, so it is more precise but covers a narrow range. bf16 spends 8 on the exponent and 7 on the digits, so it keeps only 2 or 3 decimal digits. Training cares more about range: an activation or logit that grows past 65,504 becomes infinity, and the run turns to NaN.\n\nfp16 runs multiply the loss by a scale factor that changes during training, and skip steps whose gradients overflow. OPT-175B trained this way and saw divergence come at the same time as its loss scale fell to 0. bf16 needs none of this. Both keep a 32-bit copy of the weights for the updates, and fp16 is still common for inference.",
      ja: "どちらの形式も16ビットを使います。fp16は指数に5ビット、桁に10ビットを使うので、精度は高いものの、表せる範囲が狭くなります。bf16は指数に8ビット、桁に7ビットを使うので、10進数で2〜3桁しか保持できません。学習で大事なのは範囲のほうです。活性化やロジットが65,504を超えると無限大になり、学習はNaNになってしまいます。\n\nfp16の学習では、学習中に変わるスケールを損失に掛け、勾配がオーバーフローしたステップは飛ばします。OPT-175Bのチームはこの方法で学習し、損失のスケールが0まで落ちるのと同時に発散が起きるのを観察しました。bf16では、こうした工夫がいりません。どちらの場合も、更新用に32ビットの重みのコピーを保持します。また、推論では今もfp16がよく使われます。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "What is the difference between clipping a gradient by norm and by value, and which do LLM recipes use?",
      ja: "勾配をノルムでクリッピングするのと、値でクリッピングするのとでは、何が違いますか？また、LLMの学習ではどちらを使いますか？",
    },
    short: {
      en: "Clipping by norm shrinks the whole gradient when its length is above a limit, so its direction stays the same. Clipping by value caps each number separately, which can turn the direction, and LLM recipes such as GPT-3 and LLaMA clip by norm at 1.0.",
      ja: "ノルムによるクリッピングは、勾配の長さが上限を超えたときに全体を縮めるので、向きが変わりません。値によるクリッピングは数を1つずつ切り詰めるので向きが変わることがあり、GPT-3やLLaMAなどのLLMの学習では、ノルムで1.0にクリッピングしています。",
    },
    answer: {
      en: "The norm is taken over every number of every weight, which is why it is called the global norm. With billions of numbers, each one can be small while the length is large, so clipping by value can miss a long gradient entirely. When one number is much larger than the rest, clipping by value cuts only that one and the step turns.\n\nPascanu, Mikolov, and Bengio proposed norm clipping in 2013 because it always keeps a step that goes downhill for the current batch, and they noted that both behave alike in practice. Clipping guards against a rare huge gradient, but with Adam it does little against a learning rate that is too high, because Adam already divides each step by the recent size of the gradients.",
      ja: "ノルムは、すべての重みのすべての数から計算するので、グローバルノルムと呼ばれます。数が何十億もあると、1つ1つは小さくても長さは大きくなりうるので、値によるクリッピングでは、長い勾配をまったく切り詰められないことがあります。1つの数だけが飛び抜けて大きいときは、値によるクリッピングがその数だけを切るので、更新の向きが変わります。\n\nPascanu、Mikolov、Bengioは2013年に、ノルムによるクリッピングを提案しました。クリッピングしても、いまのバッチにとって下り坂となる更新の向きが必ず保持されるからです。ただし、実際には2つがほぼ同じように働くとも書いています。クリッピングはたまに来る巨大な勾配を防ぎますが、Adamでは、高すぎる学習率に対してはあまり効きません。Adamは、もともと各ステップ幅を最近の勾配の大きさで割っているからです。",
    },
  },
];
