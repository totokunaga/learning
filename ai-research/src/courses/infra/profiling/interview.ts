import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer"],
    question: {
      en: "Why does wrapping a PyTorch GPU call in time.perf_counter() give the wrong time?",
      ja: "PyTorchのGPUの呼び出しを time.perf_counter() で挟んで測ると、間違った時間になるのはなぜですか？",
    },
    short: {
      en: "Because GPU calls are asynchronous: the call returns as soon as the kernel is queued, so the timer measures the queueing, not the work.",
      ja: "GPUの呼び出しは非同期で、カーネルを待ち行列に入れた時点で戻ってくるからです。そのため、時計が測るのは計算の時間ではなく、待ち行列に入れる時間です。",
    },
    answer: {
      en: "Call torch.cuda.synchronize() before starting the timer and before stopping it, or record two CUDA events and read elapsed_time. Warm up first, because the first calls pay one-time costs.\n\nThe same rule explains a common slowdown. Calls that copy a value to the CPU, such as loss.item(), wait for the GPU just like synchronize. One in every step stops the CPU from running ahead, and the GPU then waits for each launch.",
      ja: "時計を動かす前と止める前に torch.cuda.synchronize() を呼ぶか、CUDAのイベントを2つ記録して elapsed_time を読みます。最初の呼び出しには一度きりのコストがかかるので、先に何回か実行しておきます。\n\n同じ理由で、よくある遅さも説明できます。loss.item() のように値をCPUにコピーする呼び出しは、synchronize と同じようにGPUを待ちます。これを毎ステップ呼ぶと、CPUがGPUの先へ進めなくなり、GPUは起動のたびに待つことになります。",
    },
  },
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "nvidia-smi shows 98% GPU utilization, but training is slow. What could be wrong, and what do you check?",
      ja: "nvidia-smiではGPU使用率が98%なのに、学習が遅いとします。考えられる問題と、確かめることを答えてください。",
    },
    short: {
      en: "Utilization only says that some kernel was running, not how much arithmetic it used. Compute the MFU, then look at a trace for the kernels that take the time.",
      ja: "使用率がわかるのは、何かのカーネルが動いていたことだけで、演算能力をどれだけ使ったかはわかりません。MFUを計算し、トレースで時間を使っているカーネルを確かめます。",
    },
    answer: {
      en: "A 7-billion-parameter model at 1,000 tokens per second per H100 needs 6 × 7 billion × 1,000 = 42 TFLOP/s, about 4% of the 989 peak, while nvidia-smi still shows 98%.\n\nIn the trace, look for memory-bound element-wise kernels, which kernel fusion fixes, and for matrix multiplies in fp32, which leave the bf16 Tensor Cores idle. Also check for matrices too small to keep the GPU busy, which larger batches fix.",
      ja: "70億パラメータのモデルが、H100 1台あたり1秒に1,000トークンを処理するなら、必要なのは 6 × 70億 × 1,000 = 42 TFLOP/sです。ピーク989の約4%しか使っていないのに、nvidia-smiは98%と表示します。\n\nトレースでは、まずメモリ律速の要素ごとのカーネルを探します。これはカーネル融合で直せます。次に、fp32のままの行列の積がないかを見ます。fp32のままでは、bf16のTensorコアが使われないからです。また、行列が小さすぎてGPUを忙しくできていない場合は、バッチを大きくすれば直せます。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "A 70B model trains at 400 tokens per second per H100. What is its MFU, and is that good?",
      ja: "70Bのモデルが、H100 1台あたり1秒に400トークンで学習しています。MFUはいくつで、それはよい値ですか？",
    },
    short: {
      en: "About 17%, since 6 × 70 billion × 400 = 168 TFLOP/s against a peak of 989. Large runs reach about 40%, so this one has room to improve.",
      ja: "6 × 700億 × 400 = 168 TFLOP/sで、ピークの989に対して約17%です。大規模な学習では約40%に届くので、改善の余地があります。",
    },
    answer: {
      en: "Llama 3 405B reached 38% to 43% on H100s, and PaLM 46.2% on TPU v4 chips. At 17%, the profile probably shows exposed communication, pipeline bubbles, or memory-bound kernels.\n\nMFU leaves out work the model does not need. With full activation recomputation, each token also repeats the forward pass, so the hardware does about 8N FLOPs per token instead of 6N. The hardware FLOPs utilization is then about 23%. PaLM reported 57.8% that way, against an MFU of 46.2%.",
      ja: "Llama 3 405BはH100で38%から43%、PaLMはTPU v4チップで46.2%に達しました。17%なら、プロファイルにはおそらく、隠れていない通信やパイプラインバブル、メモリ律速のカーネルが見えるでしょう。\n\nMFUは、モデルに本来必要ない計算を数えません。活性化をすべて計算し直す場合、各トークンは順伝播をもう一度行うので、ハードウェアが行うのは、1トークンあたり6Nではなく約8N FLOPです。このときのハードウェアFLOPs使用率は約23%になります。PaLMはこの数え方で57.8%と報告していて、MFUは46.2%でした。",
    },
  },
];
