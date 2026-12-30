import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { CodeWalk, Formula, type CodeStep } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/infra.css";
import "./Lesson.css";
import { MfuStage } from "./MfuStage";
import { TimelineStage } from "./TimelineStage";
import { TIMING } from "./timing";

const STEPS: readonly CodeStep[] = [
  {
    lines: [4, 6],
    note: {
      en: "Make one 8,192 × 8,192 matrix of bf16 numbers on the GPU and multiply it by itself a few times first. The first calls pay one-time costs, such as loading the cuBLAS library that does the multiply, so never time them.",
      ja: "GPUの上にbf16の数で8,192 × 8,192の行列を1つ作り、まず自分自身との積を何回か計算します。最初の何回かの呼び出しには、行列の積を計算するcuBLASライブラリの読み込みのような、一度きりのコストがかかります。そのため、その時間は決して測りません。",
    },
  },
  {
    lines: [8, 10],
    note: {
      en: "Wrong. x @ x only puts the kernel in the GPU's queue, and Python moves on at once. t1 − t0 is the time to queue the work, a tiny fraction of the time to do it.",
      ja: "これは間違いです。x @ x はカーネルをGPUの待ち行列に入れるだけで、Pythonはすぐ次へ進みます。t1 − t0 は仕事を待ち行列に入れる時間で、実際に計算する時間のごく一部にすぎません。",
    },
  },
  {
    lines: [12, 16],
    note: {
      en: "torch.cuda.synchronize() makes the CPU wait until the GPU has finished everything queued so far. With one before and one after, t1 − t0 is the wall-clock time of the multiply. It does 2 × 8192³, about 1.1 trillion FLOPs, so on an H100 at 989 TFLOP/s it takes at least 1.1 ms.",
      ja: "torch.cuda.synchronize() は、それまで待ち行列に入れた仕事をGPUがすべて終えるまで、CPUを待たせます。前後に1回ずつ呼ぶと、t1 − t0 は行列の積の実時間になります。計算量は 2 × 8192³ で約1.1兆FLOPなので、989 TFLOP/sのH100でも少なくとも1.1ミリ秒かかります。",
    },
  },
  {
    lines: [18, 24],
    note: {
      en: "CUDA events are markers placed in the GPU's own queue. elapsed_time gives the GPU time between them, in milliseconds. The CPU does not have to wait between the two markers, only once before it reads the result.",
      ja: "CUDAのイベントは、GPU自身の待ち行列に置く目印です。elapsed_time は、2つの目印の間のGPU時間をミリ秒で返します。CPUは目印の間で待つ必要はなく、結果を読む前に1回待つだけです。",
    },
  },
  {
    lines: [26, 31],
    note: {
      en: "The profiler records every CPU function and every GPU kernel. The table lists the kernels by their total GPU time, the first place to look. The trace file opens as a timeline, in chrome://tracing, like the ones in the next stage.",
      ja: "プロファイラは、CPUのすべての関数とGPUのすべてのカーネルを記録します。表は、カーネルをGPU時間の合計の順に並べるので、まずここを見ます。トレースファイルは、chrome://tracing で開くと、次のステージのようなタイムラインになります。",
    },
  },
];

export default function ProfilingLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Measure first" ja="まず測る" />
      </h2>
      <p>
        <T
          en={
            <>
              In 1974, Donald Knuth wrote that "premature optimization is the root of all evil". His next point matters
              more here. Programmers who used measuring tools, he wrote, found that their guesses about which parts of a
              program were slow kept failing. A <Term id="profiler">profiler</Term> replaces the guess. It records what
              each function on the CPU and each <Term id="kernel">kernel</Term> on the GPU did, and when. Every lesson in
              this phase, from <a href="#infra/gpu-memory">GPU memory management</a> to{" "}
              <a href="#infra/quantization">Quantization</a>, offers a way to make training or serving faster. A profile
              tells you which one your program needs.
            </>
          }
          ja={
            <>
              1974年、Donald
              Knuthは「早すぎる最適化は諸悪の根源である」と書きました。ここで大事なのは、そのあとの指摘です。測る道具を使ったプログラマたちは、プログラムのどこが遅いかという自分の予想が外れ続けることを知った、と彼は書いています。
              <Term id="profiler">プロファイラ</Term>
              を使えば、予想に頼らずに済みます。プロファイラは、CPUの各関数と、GPUの各
              <Term id="kernel">カーネル</Term>
              が、いつ何をしたかを記録します。このフェーズのレッスンは、
              <a href="#infra/gpu-memory">GPUメモリの管理</a>
              のページから
              <a href="#infra/quantization">量子化</a>
              のページまで、どれも学習や推論を速くする方法を扱っています。プロファイルを見れば、自分のプログラムにどれが必要かがわかります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Two clocks matter. <Term id="wallClockTime">Wall-clock time</Term> is what a clock on the wall measures, with
              every wait included, and it is what a training run costs. GPU time is how long the kernels themselves ran.
              They differ because of <Term id="asynchronousExecution">asynchronous execution</Term>. When Python calls a
              GPU operation, PyTorch only puts the kernel in the GPU's queue and returns at once. A timer around that call
              measures the queueing, not the work.
            </>
          }
          ja={
            <>
              大事な時計は2つあります。
              <Term id="wallClockTime">実時間</Term>
              は、壁の時計で測る時間で、待ち時間もすべて含みます。学習にかかる費用は、この時間で決まります。GPU時間は、カーネルそのものが動いた時間です。この2つが違うのは、
              <Term id="asynchronousExecution">非同期実行</Term>
              のためです。PythonがGPUの演算を呼ぶと、PyTorchはカーネルをGPUの待ち行列に入れるだけで、すぐに戻ってきます。その呼び出しの前後で時計を見ても、測れるのは待ち行列に入れる時間で、計算の時間ではありません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Four ways to time a matrix multiply", ja: "行列の積を測る4つの方法" }}
        hint={{
          en: "Step through the code. Why is the first timing wrong, though the code looks right? What does synchronize cost you if you call it inside every training step?",
          ja: "コードを1段ずつ進めましょう。最初の測り方は、正しそうに見えるのに、なぜ間違っているのでしょうか？学習の毎ステップで synchronize を呼ぶと、何を失うでしょうか？",
        }}
      >
        <CodeWalk code={TIMING.code} steps={STEPS} />
      </Stage>
      <RealPhotos ids={["donald-knuth"]} />

      <h2>
        <T en="Reading a timeline" ja="タイムラインを読む" />
      </h2>
      <p>
        <T
          en={
            <>
              A profiler's trace is a timeline with one row for each worker: the data loader, the CPU thread that launches
              kernels, the GPU, and the network. Each bar is one piece of work. Look first for gaps in the GPU row, because a
              GPU that waits does nothing, and then at what the other rows do during those gaps. The part that limits the
              whole step is its <Term id="bottleneck">bottleneck</Term>. Making anything else faster changes nothing.
            </>
          }
          ja={
            <>
              プロファイラのトレースは、働き手ごとに1行ずつ並んだタイムラインです。データの読み込み、カーネルを起動するCPUのスレッド、GPU、ネットワークの行があります。1本の棒が、1つの仕事です。まずGPUの行のすき間を探しましょう。待っているGPUは何もしていないからです。次に、そのすき間の時間に、ほかの行で何が起きているかを見ます。ステップ全体の速さを決めている部分が、その
              <Term id="bottleneck">ボトルネック</Term>
              です。ほかの部分をいくら速くしても、何も変わりません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Most bottlenecks are one of five kinds. In data loading, the GPU waits for the CPU to prepare a batch. In
              communication, it waits for an <Term id="allReduce">all-reduce</Term>. With kernel launches, each kernel is so
              short that the GPU finishes it before the CPU has launched the next one, so the{" "}
              <Term id="launchOverhead">launch overhead</Term> sets the pace. With memory traffic, the GPU is busy, but its time goes to{" "}
              <Term id="memoryBound">memory-bound</Term> element-wise kernels, such as{" "}
              <Term id="activationFunction">activation functions</Term> and normalizations. Each one reads and writes whole
              tensors in <Term id="hbm">HBM</Term>. The fifth is the arithmetic of the matrix multiplies, which is where a
              healthy step spends its time. Each trace in the stage below also shows two numbers that the next section
              explains, <Term id="gpuUtilization">GPU utilization</Term> and <Term id="mfu">MFU</Term>, short for model FLOPs
              utilization.
            </>
          }
          ja={
            <>
              ボトルネックのほとんどは、5つのどれかです。データの読み込みでは、GPUはCPUがバッチを準備するのを待ちます。通信では、
              <Term id="allReduce">All-Reduce</Term>
              を待ちます。カーネルの起動では、カーネル1つ1つがとても短く、CPUが次のカーネルを起動する前にGPUが終えてしまうので、
              <Term id="launchOverhead">起動オーバーヘッド</Term>
              が速さを決めます。メモリの読み書きでは、GPUは忙しく働いていますが、その中身は
              <Term id="activationFunction">活性化関数</Term>
              や正規化のような、
              <Term id="memoryBound">メモリ律速</Term>
              の要素ごとのカーネルです。どれもテンソル全体を
              <Term id="hbm">HBM</Term>
              から読み、書き戻します。5つ目は行列の積の演算そのもので、健全なステップは時間のほとんどをここに使います。なお、下のステージの各トレースには、次の節で説明する
              <Term id="gpuUtilization">GPU使用率</Term>
              と
              <Term id="mfu">MFU</Term>
              （モデルFLOPs使用率）という2つの数も表示されます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Find what limits the step", ja: "ステップを遅くしているものを探す" }}
        hint={{
          en: "Open each trace and choose what limits it before you look at the numbers. When you are right, switch to the fix. Which trace has GPU utilization near 100% but a low MFU? In which one does fixing the problem reveal a new bottleneck?",
          ja: "数字を見る前に、各トレースを開いて、何がステップを遅くしているかを選びましょう。正解したら、直したあとに切り替えます。GPU使用率がほぼ100%なのに、MFUが低いのはどのトレースでしょうか？問題を直すと、新しいボトルネックが現れるのはどれでしょうか？",
        }}
      >
        <TimelineStage />
      </Stage>

      <h2>
        <T en="Utilization is not MFU" ja="使用率はMFUではない" />
      </h2>
      <p>
        <T
          en={
            <>
              nvidia-smi, NVIDIA's command-line monitor, reports <Term id="gpuUtilization">GPU utilization</Term>: the share
              of time in which at least one kernel was running. Run B in the stage above reads 100% while using less than a
              quarter of the arithmetic. One tiny kernel running all the time would read 100% too.
            </>
          }
          ja={
            <>
              NVIDIAのコマンドラインの監視ツールnvidia-smiは、
              <Term id="gpuUtilization">GPU使用率</Term>
              を表示します。これは、少なくとも1つのカーネルが動いていた時間の割合です。上のステージの学習Bは、演算能力の4分の1も使っていないのに、100%と表示されます。小さなカーネルが1つずっと動いているだけでも、100%になります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <Term id="mfu">Model FLOPs utilization</Term>, proposed in the PaLM paper of 2022, asks the useful question.
              How many FLOPs per second does the model need at its measured speed, compared with the hardware's peak?
              Training on one token costs about 6 FLOPs per <Term id="parameter">parameter</Term>, 2 in the{" "}
              <Term id="forwardPass">forward pass</Term> and 4 in the <Term id="backwardPass">backward pass</Term>, the same
              rule as C ≈ 6ND in <a href="#pretrain/compute-optimal">Compute-optimal training</a>. Work the model did not
              need, such as recomputing activations for checkpointing, does not count.
            </>
          }
          ja={
            <>
              2022年のPaLMの論文が提案した
              <Term id="mfu">モデルFLOPs使用率（MFU）</Term>
              は、もっと役に立つ指標です。測った速さで学習するときにモデルが1秒に必要とするFLOPを、ハードウェアのピーク性能と比べます。1トークンの学習には、
              <Term id="parameter">パラメータ</Term>
              1つあたり約6FLOPかかり、その内訳は
              <Term id="forwardPass">順伝播</Term>
              が2、
              <Term id="backwardPass">バックワードパス</Term>
              が4です。これは、
              <a href="#pretrain/compute-optimal">計算量が最適な学習</a>
              のページで見た C ≈ 6ND と同じ規則です。ただし、チェックポイントのために活性化を計算し直すような、モデルに本来必要のない計算は数えません。
            </>
          }
        />
      </p>
      <Formula
        tex="\text{MFU} = \frac{6\,N\,T}{P}"
        say={{
          en: "MFU is 6 times the parameters times the tokens per second per chip, divided by the peak FLOP/s of one chip.",
          ja: "MFUは、6にパラメータ数と、チップ1つあたり1秒に処理するトークン数を掛け、チップ1つのピーク性能で割ったものです。",
        }}
        parts={[
          { tex: "N", means: { en: "parameters", ja: "パラメータ数" } },
          { tex: "T", means: { en: "tokens per second, per chip", ja: "チップ1つあたり、1秒に処理するトークン数" } },
          { tex: "P", means: { en: "peak FLOP/s of one chip", ja: "チップ1つのピーク性能（FLOP/s）" } },
        ]}
      />
      <Stage
        title={{ en: "MFU from published numbers", ja: "公表された数からMFUを求める" }}
        hint={{
          en: "Start with LLaMA 65B. Its paper gives only a speed. What MFU does that mean? Then load PaLM 540B and compare with the 46.2% its paper reports. Finally, take LLaMA's numbers to an H100. How many tokens per second would it need for the same MFU?",
          ja: "まずLLaMA 65Bから始めましょう。論文に書かれているのは速さだけです。それはどれだけのMFUにあたるでしょうか？次にPaLM 540Bを読み込み、論文が報告する46.2%と比べます。最後に、LLaMAの数のままH100に切り替えます。同じMFUにするには、1秒に何トークン必要でしょうか？",
        }}
      >
        <MfuStage />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="Even the best large runs use less than half of the peak. The PaLM paper lists GPT-3 at 21.3% on V100 GPUs, Megatron-Turing NLG 530B at 30.2% on 2,240 A100s, and PaLM at 46.2% on 6,144 TPU v4 chips. Llama 3 405B, in 2024, reached 38% to 43% on 8,192 to 16,384 H100s."
            ja="大規模な学習の中でいちばんよいものでも、ピークの半分も使えていません。PaLMの論文によると、GPT-3はV100 GPUで21.3%、Megatron-Turing NLG 530Bは2,240台のA100で30.2%、PaLMは6,144個のTPU v4チップで46.2%でした。2024年のLlama 3 405Bは、8,192台から16,384台のH100で、38%から43%に達しました。"
          />
        </p>
      </Callout>

      <h2>
        <T en="Common fixes" ja="よくある対策" />
      </h2>
      <p>
        <T
          en={
            <>
              Each kind of bottleneck has its usual fixes. For memory traffic, the main one is{" "}
              <Term id="kernelFusion">kernel fusion</Term>. Several element-wise steps on the same tensor become one kernel
              that reads it from HBM once. The FlashAttention authors note that compilers can fuse many element-wise
              operations on their own. Their own kernel, from 2022, fuses all of attention into one. It trained GPT-2 up to
              three times faster than the Hugging Face version, and 1.7 times faster than Megatron-LM. After each fix, measure again. The
              bottleneck moves, as run E showed when its launches were fixed.
            </>
          }
          ja={
            <>
              ボトルネックの種類ごとに、よく使う対策があります。メモリの読み書きに対するいちばんの対策は
              <Term id="kernelFusion">カーネル融合</Term>
              です。同じテンソルに対する要素ごとの処理をいくつかまとめて1つのカーネルにし、テンソルをHBMから読むのを1回で済ませます。FlashAttentionの著者たちは、多くの要素ごとの演算はコンパイラが自動で融合できると述べています。2022年の彼らのカーネルは、アテンション全体を1つのカーネルに融合したもので、GPT-2の学習はHugging Faceの実装より最大3倍、Megatron-LMより1.7倍速くなりました。対策を1つ入れるたびに、もう一度測りましょう。学習Eで起動の問題を直したときのように、ボトルネックは別の場所へ移ります。
            </>
          }
        />
      </p>
      <div className="ix-scroll">
        <table className="ix-table prof-fixes">
          <thead>
            <tr>
              <th>
                <T en="Bottleneck" ja="ボトルネック" />
              </th>
              <th>
                <T en="What the trace shows" ja="トレースに見えるもの" />
              </th>
              <th>
                <T en="Usual fixes" ja="よくある対策" />
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>
                <T en="Data loading" ja="データの読み込み" />
              </th>
              <td>
                <T en="The GPU row is empty while the CPU loads a batch" ja="CPUがバッチを読み込む間、GPUの行が空になる" />
              </td>
              <td>
                <T
                  en="Load in worker processes ahead of time (num_workers); use pinned memory, from which copies to the GPU are much faster; prepare the data once, before training"
                  ja="ワーカープロセスで先に読み込む（num_workers）。GPUへのコピーがずっと速い、ピン留めしたメモリを使う。学習の前に、データを一度だけ前処理しておく"
                />
              </td>
            </tr>
            <tr>
              <th>
                <T en="Communication" ja="通信" />
              </th>
              <td>
                <T en="The GPU row is empty while the network row is busy" ja="ネットワークの行が忙しい間、GPUの行が空になる" />
              </td>
              <td>
                <T
                  en="Overlap the all-reduce with the backward pass; send fewer bytes; keep the heaviest traffic inside one server"
                  ja="All-Reduceをバックワードパスと重ねる。送るバイト数を減らす。いちばん多い通信を、1台のサーバーの中に収める"
                />
              </td>
            </tr>
            <tr>
              <th>
                <T en="Kernel launches" ja="カーネルの起動" />
              </th>
              <td>
                <T en="Many tiny kernels with gaps between them, and a busy CPU row" ja="小さなカーネルがすき間を空けて並び、CPUの行が忙しい" />
              </td>
              <td>
                <T
                  en="CUDA graphs, which launch many kernels with one call; torch.compile's reduce-overhead mode; more work per kernel, such as larger batches"
                  ja="多くのカーネルを1回の呼び出しで起動するCUDAグラフ。torch.compileのreduce-overheadモード。大きなバッチなどで、カーネル1つあたりの仕事を増やす"
                />
              </td>
            </tr>
            <tr>
              <th>
                <T en="Memory traffic" ja="メモリの読み書き" />
              </th>
              <td>
                <T en="The GPU row is full, mostly of short element-wise kernels" ja="GPUの行は埋まっているが、大半が短い要素ごとのカーネル" />
              </td>
              <td>
                <T en="Kernel fusion, by hand or by a compiler; FlashAttention for attention" ja="手で、またはコンパイラでカーネルを融合する。アテンションにはFlashAttentionを使う" />
              </td>
            </tr>
            <tr>
              <th>
                <T en="Arithmetic" ja="演算" />
              </th>
              <td>
                <T en="The GPU row is full of matrix multiplies" ja="GPUの行が行列の積で埋まっている" />
              </td>
              <td>
                <T
                  en="Faster number formats, such as bf16 or FP8; fewer FLOPs, such as recomputing fewer activations"
                  ja="bf16やFP8のような、速い数の形式を使う。計算し直す活性化を減らすなどして、FLOPを減らす"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <Callout kind="idea">
        <p>
          <T
            en="Profile a few steps in the middle of training, not the first. The first steps pay one-time costs, such as loading libraries and, with torch.compile, compiling the model, so a profile of step 1 shows problems that step 1,000 does not have."
            ja="学習の最初ではなく、途中の数ステップをプロファイルしましょう。最初のステップには、ライブラリの読み込みや、torch.compileを使う場合のモデルのコンパイルといった、一度きりのコストがかかります。そのため、1ステップ目のプロファイルには、1,000ステップ目にはない問題が映ります。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
