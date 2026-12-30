import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "In data-parallel training, why do the copies of the model stay identical even though each GPU sees different data?",
      ja: "データ並列の学習では、GPUごとに違うデータを見ているのに、モデルのコピーが同じままなのはなぜですか？",
    },
    short: {
      en: "Because they start from the same weights and, after the all-reduce, every copy applies the same averaged gradient with the same optimizer.",
      ja: "同じ重みから始め、All-Reduceのあとは、すべてのコピーが同じ平均の勾配を同じオプティマイザで使うからです。",
    },
    answer: {
      en: "Only the gradients are exchanged, never the weights. The average over all GPUs equals the gradient of the whole global batch, so the result is the same as one GPU training on that batch.\n\nThe copies drift if anything breaks that symmetry: different random seeds for initialization, an optimizer step on a stale gradient, or nondeterministic arithmetic that rounds differently on different GPUs. Frameworks broadcast the initial weights from one GPU to rule out the first case.",
      ja: "やりとりするのは勾配だけで、重みは送りません。全GPUの平均は、グローバルバッチ全体の勾配と等しいので、結果は1台のGPUがそのバッチで学習したのと同じになります。\n\nこの対称性が崩れると、コピーはずれていきます。たとえば、初期化の乱数シードが違う、古い勾配でオプティマイザを進める、GPUによって丸め方が変わる非決定的な計算がある、といった場合です。1つ目を防ぐため、フレームワークは最初の重みを1台のGPUから全GPUに配ります。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "You move a training run from 512 GPUs to 256 GPUs. How do you keep the global batch size, and what does each option cost?",
      ja: "学習を512台のGPUから256台に移します。グローバルバッチサイズを変えないにはどうしますか？また、それぞれの方法の代償は何ですか？",
    },
    short: {
      en: "Double either the sequences each GPU processes per pass or the number of gradient accumulation passes per update.",
      ja: "GPUが1回のパスで扱う系列数を2倍にするか、1回の更新で足し合わせる勾配累積のパスの数を2倍にします。",
    },
    answer: {
      en: "A bigger per-GPU batch needs more activation memory and may not fit. It usually keeps the GPU busier, because larger matrix multiplications have higher arithmetic intensity.\n\nMore accumulation passes need no extra activation memory, since each pass frees its activations before the next. But each update now takes two passes in sequence, so wall-clock time per update roughly doubles. Either way the learning rate and the schedule can stay as they were, because the optimizer sees the same batch.",
      ja: "GPUごとのバッチを大きくすると、活性化メモリが増えるので、入らないことがあります。一方で、行列の積が大きくなって演算強度が上がるので、ふつうはGPUをより忙しく働かせられます。\n\n勾配累積のパスを増やす方法では、活性化メモリは増えません。各パスが、次のパスの前に活性化を解放するからです。ただし、1回の更新に2回のパスを順に行うので、更新1回あたりの時間はほぼ2倍になります。どちらの方法でも、オプティマイザから見たバッチは同じなので、学習率やそのスケジュールはそのままにできます。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Why do large training jobs checkpoint often, and what limits how often they can?",
      ja: "大きな学習のジョブがチェックポイントをこまめに保存するのはなぜですか？また、保存の頻度を制限するものは何ですか？",
    },
    short: {
      en: "Because with thousands of GPUs failures come every few hours, and all work since the last checkpoint is lost when the synchronous job restarts.",
      ja: "何千台ものGPUがあると数時間ごとに故障が起こり、同期学習のジョブを再開すると、最後のチェックポイントのあとの作業がすべて失われるからです。",
    },
    answer: {
      en: "Llama 3 405B saw 466 interruptions in 54 days, about one every three hours. If a checkpoint is saved every T hours, a failure loses about T/2 hours of the whole cluster's work on average.\n\nSaving costs time too. Every GPU must write its share of the weights and optimizer state, up to several gigabytes each, to shared storage at once, which floods the storage network. Teams make saving cheap by writing in the background from a copy in CPU memory, and by keeping restart time short, so they can save more often.",
      ja: "Llama 3 405Bでは、54日間で466回、約3時間に1回の中断がありました。T時間ごとにチェックポイントを保存するなら、故障1回で、クラスタ全体の作業が平均してT/2時間分失われます。\n\nただし、保存にも時間がかかります。すべてのGPUが、それぞれ最大で数GBの重みとオプティマイザの状態を、共有のストレージに一斉に書き込むので、ストレージへのネットワークが混雑します。そこで、CPUのメモリにコピーしてからバックグラウンドで書き込む、再起動の時間を短くする、といった工夫で保存を軽くし、より頻繁に保存できるようにしています。",
    },
  },
];
