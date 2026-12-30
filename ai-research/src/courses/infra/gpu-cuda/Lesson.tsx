import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { CodeWalk, Formula, type CodeStep } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/infra.css";
import { VECTOR_ADD } from "./kernel";
import "./Lesson.css";
import { Roofline } from "./Roofline";
import { ThreadGrid } from "./ThreadGrid";

const STEPS: readonly CodeStep[] = [
  {
    lines: [1, 1],
    note: {
      en: "__global__ marks a kernel: a function that the CPU starts and the GPU runs. It gets pointers to three arrays in GPU memory, which say where each array starts, and their length n.",
      ja: "__global__ は、この関数がカーネル、つまりCPUが起動してGPUが実行する関数であることを示します。引数は、GPUのメモリにある3つの配列へのポインタ（配列がどこから始まるかを示す値）と、配列の長さnです。",
    },
  },
  {
    lines: [2, 2],
    note: {
      en: "Every thread runs this same line with three built-in numbers: which block it is in, how big a block is, and which thread it is inside the block. The block size is the same for all, but no two threads share both the block number and the thread number. So each thread gets its own i.",
      ja: "すべてのスレッドがこの同じ行を、組み込みの3つの数を使って実行します。自分のブロックの番号、ブロックの大きさ、ブロックの中での自分の番号です。ブロックの大きさはどのスレッドでも同じですが、ブロックの番号とブロックの中での番号の組み合わせは、スレッドごとに違います。そのため、iはスレッドごとに違う値になります。",
    },
  },
  {
    lines: [3, 3],
    note: {
      en: "One addition per thread. The check matters because blocks come in whole sizes, so the last block can have threads past the end of the arrays.",
      ja: "1つのスレッドが行う足し算は1回だけです。ブロックは決まった大きさでしか作れないので、最後のブロックには、配列の終わりを越えた位置を担当するスレッドができることがあります。この確認は、そのためにあります。",
    },
  },
  {
    lines: [7, 8],
    note: {
      en: "Back on the CPU. One million numbers, already copied to the GPU. Moving data between the two memories is slow, so real programs copy once and keep it there.",
      ja: "ここからはCPUの側です。100万個の数は、すでにGPUにコピーしてあります。CPUとGPUのメモリの間でデータを移すのは遅いので、実際のプログラムでは1回だけコピーし、データをGPUに保持したまま使います。",
    },
  },
  {
    lines: [9, 10],
    note: {
      en: "Choose 256 threads per block, a common size, and round the number of blocks up: 1,000,000 / 256 is 3,906.25, so 3,907 blocks. The last block has 192 threads with nothing to do.",
      ja: "1ブロックは、よく使われる256スレッドにします。ブロック数は切り上げで求め、1,000,000 / 256 = 3,906.25 なので3,907ブロックです。最後のブロックでは、192個のスレッドが何もしません。",
    },
  },
  {
    lines: [11, 12],
    note: {
      en: "The triple angle brackets launch the grid: 3,907 blocks of 256 threads. The launch returns at once, before the GPU has finished, so the CPU waits on the next line before it uses c.",
      ja: "3重の山かっこで、256スレッドのブロック3,907個からなるグリッドを起動します。起動の命令は、GPUの計算が終わる前にすぐ戻ります。そのため、CPUはcを使う前に、次の行でGPUが終わるのを待ちます。",
    },
  },
];

export default function GpuCudaLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Thousands of simple cores instead of a few strong ones" ja="少数の強いコアより、何千もの単純なコア" />
      </h2>
      <p>
        <T
          en={
            <>
              In <a href="#math/linear-algebra">Linear algebra</a>, you saw that each cell of a{" "}
              <Term id="matrixMultiplication">matrix multiplication</Term> can be computed without waiting for the others.
              A CPU, the main processor of a computer, has a few strong cores. For example, the two CPUs in NVIDIA's DGX
              H100 server have 56 cores each. A <Term id="gpu">GPU</Term> is built the other way. An H100, from 2022, has 132{" "}
              <Term id="streamingMultiprocessor">streaming multiprocessors</Term>, or SMs, and each SM has 128 simple
              cores for 32-bit arithmetic. That is 16,896 cores on one chip.
            </>
          }
          ja={
            <>
              <a href="#math/linear-algebra">線形代数</a>
              のページで見たように、
              <Term id="matrixMultiplication">行列の積</Term>
              の各マスは、ほかのマスを待たずに計算できます。コンピュータの中心となるプロセッサであるCPUには、少数の強力なコアがあります。たとえば、NVIDIAのDGX
              H100というサーバーに載っている2つのCPUは、それぞれ56コアです。一方、
              <Term id="gpu">GPU</Term>
              は逆の考え方で作られています。2022年のH100には132個の
              <Term id="streamingMultiprocessor">ストリーミングマルチプロセッサ</Term>
              （SM）があり、SMごとに32ビットの計算をする単純なコアが128個あります。合わせると、1つのチップで16,896コアになります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A CPU core tries to finish one list of instructions as fast as possible. It has large caches, fast memories
              that keep recently used data close to the core, and it guesses where the program will go next. A GPU spends its chip on arithmetic instead, and keeps far more work waiting
              than it has cores. When one group of work waits for memory, the SM switches to another. NVIDIA's
              guide puts it this way: GPUs hide waiting by switching to other work. That pays off only when there are
              thousands of independent pieces of work, and a <Term id="layer">layer</Term> of a{" "}
              <Term id="neuralNetwork">neural network</Term> has that many.
            </>
          }
          ja={
            <>
              CPUのコアは、1つの命令の列をできるだけ速く終わらせようとします。そのために大きなキャッシュ（最近使ったデータをコアの近くに保持しておく高速なメモリ）を持ち、プログラムが次にどこへ進むかを予想して先に準備します。これに対してGPUは、チップの面積を計算そのものに使い、コアの数よりずっと多くの仕事を待機させておきます。そして、ある仕事がメモリを待っている間に、SMは別の仕事に切り替えます。NVIDIAの解説でも、GPUはほかの仕事に切り替えることで待ち時間を隠す、と説明されています。ただし、これが役に立つのは、互いに独立した仕事が何千もあるときだけです。
              <Term id="neuralNetwork">ニューラルネットワーク</Term>
              の
              <Term id="layer">層</Term>
              には、それだけの数の仕事があります。
            </>
          }
        />
      </p>

      <h2>
        <T en="A kernel runs once in every thread" ja="カーネルは、スレッドごとに1回動く" />
      </h2>
      <p>
        <T
          en={
            <>
              NVIDIA released <Term id="cuda">CUDA</Term> in 2007. With it you write a <Term id="kernel">kernel</Term>, a
              function the GPU runs. One launch starts it in many <Term id="thread">threads</Term> at once, each with its
              own number. Threads come in <Term id="threadBlock">thread blocks</Term> of up to 1,024, and all the blocks
              of one launch form the grid. A block runs on one SM. CUDA promises nothing about the order of blocks, so
              a kernel must work whichever block runs first. Inside an SM, the threads of a block run in{" "}
              <Term id="warp">warps</Term> of 32. When the threads of one warp take different sides of an if, the ones on
              the other side wait. So a kernel runs best when neighboring threads do the same thing.
            </>
          }
          ja={
            <>
              NVIDIAは2007年に
              <Term id="cuda">CUDA</Term>
              を公開しました。CUDAでは、GPUが実行する関数である
              <Term id="kernel">カーネル</Term>
              を書きます。カーネルを1回起動すると、たくさんの
              <Term id="thread">スレッド</Term>
              が同時にそれを実行し、各スレッドには番号がつきます。スレッドは、最大1,024個ずつの
              <Term id="threadBlock">スレッドブロック</Term>
              にまとめられ、1回の起動で作られるブロック全体をグリッドと呼びます。1つのブロックは1つのSMで動きます。また、CUDAはブロックが動く順番を何も約束しないので、カーネルはどのブロックが先に動いても正しく動くように書く必要があります。SMの中では、ブロックのスレッドが32個ずつの
              <Term id="warp">ワープ</Term>
              として動きます。1つのワープの中でif文の分岐先がスレッドによって分かれると、もう一方に進んだスレッドは待たされます。そのため、カーネルは隣り合うスレッドが同じ処理をするときにいちばん速く動きます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Read a whole CUDA program", ja: "CUDAのプログラムを全部読む" }}
        hint={{
          en: "Step through the program. Before step 5, work out how many blocks one million numbers need. Which line would break the program if you deleted it?",
          ja: "プログラムを1段階ずつ読みましょう。5段階目の前に、100万個の数にはブロックがいくつ必要かを計算してみてください。消すとプログラムが壊れてしまう行は、どれでしょうか？",
        }}
      >
        <CodeWalk code={VECTOR_ADD.code} steps={STEPS} />
      </Stage>
      <Stage
        title={{ en: "Which thread computes which number?", ja: "どのスレッドが、どの数を計算する？" }}
        hint={{
          en: "Set n to 20 and use blocks of 8. How many threads have nothing to do? Click element 13, but first say which block and thread will light up. Then find an n that leaves no thread idle.",
          ja: "nを20、ブロックを8スレッドにします。仕事のないスレッドはいくつでしょうか？要素13をクリックする前に、どのブロックのどのスレッドが光るかを言ってみましょう。最後に、何もしないスレッドが1つも出ないnを見つけてください。",
        }}
      >
        <ThreadGrid />
      </Stage>
      <RealPhotos ids={["ga102-die"]} />
      <p>
        <T
          en={
            <>
              Few researchers write kernels by hand. PyTorch calls kernels that NVIDIA and others have already tuned, one
              for each operation, as you saw with .to(device) in <a href="#dl/pytorch">PyTorch</a>. But the
              model of threads and blocks explains many rules of thumb, such as why work must come in large pieces to
              keep 132 SMs busy.
            </>
          }
          ja={
            <>
              カーネルを自分の手で書く研究者は多くありません。
              <a href="#dl/pytorch">PyTorch</a>
              のページで.to(device)を使ったときのように、PyTorchは、NVIDIAなどがすでに調整したカーネルを、演算ごとに呼び出します。それでも、スレッドとブロックの考え方を知っていると、多くの経験則の理由がわかります。たとえば、132個のSMをすべて働かせるには仕事を大きなかたまりで渡す必要がありますが、その理由もこの考え方で説明できます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Which runs out first, memory or arithmetic?" ja="先に足りなくなるのは、メモリか演算か" />
      </h2>
      <p>
        <T
          en={
            <>
              An H100 can read its main memory at 3.35 TB per second. Its <Term id="tensorCore">Tensor Cores</Term>,
              units that multiply small matrices in one step, do 989 trillion <Term id="flop">FLOPs</Term> per second on
              16-bit numbers. NVIDIA first put them in the V100 in 2017. Divide the two numbers, and a kernel must do
              about 295 FLOPs for every byte it moves, or the arithmetic units sit waiting. The FLOPs per byte of a
              computation are its <Term id="arithmeticIntensity">arithmetic intensity</Term>. Adding two vectors does 1
              addition for every 12 bytes, so its intensity is 1/12, far too low.
            </>
          }
          ja={
            <>
              H100は、メインメモリを1秒に3.35TB読めます。一方、小さな行列の掛け算を一度に行う
              <Term id="tensorCore">Tensorコア</Term>
              は、16ビットの数で1秒に989兆回の
              <Term id="flop">FLOP</Term>
              をこなします。NVIDIAがこのユニットを初めて載せたのは、2017年のV100です。この2つの数で割り算をすると、カーネルが動かす1バイトあたり約295回のFLOPを行わなければ、演算ユニットが待たされることがわかります。ある計算が1バイトあたりに行うFLOPの回数を、その計算の
              <Term id="arithmeticIntensity">演算強度</Term>
              と呼びます。たとえば、2つのベクトルの足し算は12バイトにつき足し算1回なので、演算強度は1/12しかなく、まったく足りません。
            </>
          }
        />
      </p>
      <Formula
        tex="P = \min(\pi,\; \beta \times I)"
        say={{
          en: "The speed a kernel can reach is the smaller of two limits: the peak of the arithmetic, and the memory bandwidth times the kernel's arithmetic intensity.",
          ja: "カーネルが出せる速さは、2つの上限のうち小さいほうです。1つは演算のピーク性能、もう1つはメモリの帯域幅にカーネルの演算強度を掛けたものです。",
        }}
        parts={[
          { tex: "P", means: { en: "the highest speed the kernel can reach, in FLOP/s", ja: "カーネルが出せる最高の速さ（FLOP/s）" } },
          { tex: "\\pi", means: { en: "the peak arithmetic speed of the chip", ja: "チップの演算のピーク性能" } },
          { tex: "\\beta", means: { en: "the memory bandwidth, in bytes per second", ja: "メモリの帯域幅（1秒あたりのバイト数）" } },
          { tex: "I", means: { en: "the arithmetic intensity, FLOPs per byte", ja: "演算強度（1バイトあたりのFLOP）" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              Drawn on log scales, this is a slope that meets a flat roof, so Samuel Williams, Andrew Waterman, and David
              Patterson named it the roofline model in 2009. A layer of a neural network is a matrix multiplication
              whose <Term id="weight">weights</Term> are read once and then used for every{" "}
              <Term id="token">token</Term> in the <Term id="batch">batch</Term>. The more tokens share one read,
              the higher the layer's arithmetic intensity, so the further right it moves on the roofline.
            </>
          }
          ja={
            <>
              これを対数の目盛りで描くと、斜めの線が平らな屋根にぶつかる形になります。そのため、Samuel Williams、Andrew
              Waterman、David
              Pattersonは、2009年にこれをルーフラインモデルと名づけました。ニューラルネットワークの層は、
              <Term id="weight">重み</Term>
              を一度読み、それを
              <Term id="batch">バッチ</Term>
              のすべての
              <Term id="token">トークン</Term>
              に使う行列の積です。1回の読み込みを共有するトークンが多いほど層の演算強度は高くなり、ルーフライン上の点は右へ動きます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Under the roofline", ja: "ルーフラインの下で" }}
        hint={{
          en: "Start with 1 token. Which limit holds the layer back? Raise the tokens until the point reaches the flat roof. How many tokens does that take on the H100, and on the A100? Why is the vector add stuck however you set the slider?",
          ja: "まず1トークンにします。層を押さえているのは、どちらの限界でしょうか？点が平らな屋根に届くまでトークンを増やしてみましょう。H100とA100では、それぞれ何トークン必要ですか？また、ベクトルの足し算は、スライダーをどう動かしても低いままなのはなぜでしょうか？",
        }}
      >
        <Roofline />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                The roofline shows two ways to go faster: do fewer FLOPs, or move fewer bytes. Attention, as in{" "}
                <a href="#nlp/attention">Attention mechanisms</a>, writes an n × n table of scores to main memory and
                reads it back. FlashAttention, from Tri Dao and colleagues in 2022, computes the same result in small tiles
                inside each SM and never writes the table. In training it does a little more arithmetic, because the
                backward pass computes the tiles again, but it moves far fewer bytes, so it runs faster. The same reasoning explains why generating text one token at a time is slow, which you will
                meet in <a href="#infra/inference">Inference optimization</a>.
              </>
            }
            ja={
              <>
                ルーフラインからは、速くする方法が2つ見えてきます。FLOPを減らすか、動かすバイトを減らすかです。
                <a href="#nlp/attention">アテンション機構</a>
                のページで学んだアテンションは、n × nのスコアの表をメインメモリに書き出し、それをまた読み戻します。2022年にTri
                Daoらが発表したFlashAttentionは、同じ結果をSMの中で小さなタイルごとに計算するので、表を一度も書き出しません。学習では、バックワードパスでタイルを計算し直す分だけ計算量は少し増えますが、メモリとのやりとりがずっと少ないので、速く動きます。文章を1トークンずつ生成するのが遅い理由も同じ考え方で説明でき、
                <a href="#infra/inference">推論の最適化</a>
                のページでもう一度出てきます。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
