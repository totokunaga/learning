import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T, type Bi } from "../../../i18n";
import "../shared/infra.css";
import { bytes } from "../shared/gpus";
import "./Lesson.css";
import { PipelineStage } from "./PipelineStage";
import { TensorSplitStage } from "./TensorSplitStage";
import { STAGES, perGpu, type Stage as ZeroStage } from "./zero";

const SHARDED: Readonly<Record<ZeroStage, Bi>> = {
  none: { en: "Nothing (plain data parallelism)", ja: "なし（ふつうのデータ並列）" },
  os: { en: "Optimizer state (stage 1)", ja: "オプティマイザの状態（ステージ1）" },
  "os+g": { en: "And gradients (stage 2)", ja: "さらに勾配も（ステージ2）" },
  "os+g+p": { en: "And weights (stage 3)", ja: "さらに重みも（ステージ3）" },
};

export default function ParallelismLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="When one copy does not fit" ja="モデルのコピーが1台に収まらないとき" />
      </h2>
      <p>
        <T
          en={
            <>
              <Term id="dataParallelism">Data parallelism</Term> keeps a full copy of the model on every{" "}
              <Term id="gpu">GPU</Term>. In <a href="#infra/gpu-memory">GPU memory management</a>, training with{" "}
              <Term id="adam">Adam</Term> in <Term id="mixedPrecision">mixed precision</Term> cost 16 bytes per{" "}
              <Term id="parameter">parameter</Term>, so past about 5 billion parameters, one copy no longer fits in 80
              GB. There are five more things to split besides the batch: the optimizer state, each matrix, the list of
              layers, the experts, and each long sequence.
            </>
          }
          ja={
            <>
              <Term id="dataParallelism">データ並列</Term>
              では、すべての
              <Term id="gpu">GPU</Term>
              がモデル全体のコピーを保持します。
              <a href="#infra/gpu-memory">GPUメモリの管理</a>
              のページで見たように、
              <Term id="adam">Adam</Term>
              と
              <Term id="mixedPrecision">混合精度学習</Term>
              では、
              <Term id="parameter">パラメータ</Term>
              1つに16バイトかかります。そのため、約50億パラメータを超えると、コピー1つが80GBに入らなくなります。バッチのほかに分けられるものは、あと5つあります。オプティマイザの状態、それぞれの行列、層の並び、エキスパート、そして長い系列です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In data parallelism, every GPU stores the same <Term id="optimizerState">optimizer state</Term>, which is
              wasteful. <Term id="zero">ZeRO</Term>, from Samyam Rajbhandari and colleagues at Microsoft in 2019, uses{" "}
              <Term id="sharding">sharding</Term> instead. Each of N GPUs keeps 1/N of the state and updates only its
              slice of the weights. Stage 2 also shards the gradients, and stage 3 shards the weights themselves, which
              are gathered one layer at a time when needed. PyTorch's version of stage 3 is{" "}
              <Term id="fsdp">fully sharded data parallel</Term>, or FSDP. The paper shows that stages 1 and 2 send no
              more data than plain data parallelism, and stage 3 sends 1.5 times as much. For a 7.5-billion-parameter
              model on 64 GPUs:
            </>
          }
          ja={
            <>
              データ並列では、すべてのGPUが同じ
              <Term id="optimizerState">オプティマイザの状態</Term>
              を重複して持つので、無駄があります。2019年にMicrosoftのSamyam Rajbhandariらが発表した
              <Term id="zero">ZeRO</Term>
              は、代わりに
              <Term id="sharding">シャーディング</Term>
              を使います。具体的には、N台のGPUがそれぞれ状態の1/Nだけを保持し、重みのうち自分が受け持つ部分だけを更新します。ステージ2では勾配も、ステージ3では重みそのものもシャーディングし、重みは必要なときに1層ずつ集めます。ステージ3をPyTorchで実装したものが
              <Term id="fsdp">完全シャーディングデータ並列</Term>
              （FSDP）です。論文によると、ステージ1と2で送るデータの量はふつうのデータ並列と変わらず、ステージ3では1.5倍になります。75億パラメータのモデルを64台のGPUで学習すると、次のようになります。
            </>
          }
        />
      </p>
      <div className="ix-scroll">
        <table className="ix-table">
          <thead>
            <tr>
              <th>
                <T en="Sharded across the 64 GPUs" ja="64台のGPUに分けるもの" />
              </th>
              <th>
                <T en="Memory per GPU" ja="GPUごとのメモリ" />
              </th>
            </tr>
          </thead>
          <tbody>
            {STAGES.map((s) => (
              <tr key={s}>
                <th>
                  <T {...SHARDED[s]} />
                </th>
                <td>{bytes(perGpu(7.5e9, 64, s))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>
        <T en="Split the matrices" ja="行列を分ける" />
      </h2>
      <p>
        <T
          en={
            <>
              <Term id="tensorParallelism">Tensor parallelism</Term> splits each weight matrix, so that every GPU does a
              part of every <Term id="matrixMultiplication">matrix multiplication</Term>. Mohammad Shoeybi and
              colleagues at NVIDIA showed how in Megatron-LM, in 2019, and trained an 8.3-billion-parameter model on 512
              GPUs. The <Term id="mlp">MLP</Term> of a <a href="#nlp/transformer">Transformer</a>{" "}
              <Term id="transformerBlock">block</Term> has two matrices with a <Term id="gelu">GELU</Term> between them.
              They split the first matrix by columns and the second by rows, so the MLP needs only one{" "}
              <Term id="allReduce">all-reduce</Term> in the forward pass. A column split on its own ends with an{" "}
              <Term id="allGather">all-gather</Term> instead, which puts the pieces side by side.
              Every layer has to communicate this way, so tensor parallelism stays inside one server, where{" "}
              <Term id="nvlink">NVLink</Term> joins the GPUs.
            </>
          }
          ja={
            <>
              <Term id="tensorParallelism">テンソル並列</Term>
              では、重み行列をそれぞれ分けて、どのGPUもすべての
              <Term id="matrixMultiplication">行列の積</Term>
              の一部を計算します。2019年に、NVIDIAのMohammad
              ShoeybiらがMegatron-LMでその方法を示し、83億パラメータのモデルを512台のGPUで学習しました。
              <a href="#nlp/transformer">Transformerの構造</a>
              のページで見た
              <Term id="transformerBlock">Transformerブロック</Term>
              の
              <Term id="mlp">MLP</Term>
              は2つの行列からなり、その間に
              <Term id="gelu">GELU</Term>
              がはさまっています。1つ目の行列を列で、2つ目を行で分けると、MLPが順伝播で必要とする
              <Term id="allReduce">All-Reduce</Term>
              は1回だけになります。列で分けただけの場合は、代わりに最後に
              <Term id="allGather">All-Gather</Term>
              で部分を横に並べます。どの層でもこのように通信しなければならないので、テンソル並列は、GPUどうしが
              <Term id="nvlink">NVLink</Term>
              でつながった1台のサーバーの中で使います。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Split one layer across GPUs", ja: "1つの層をGPUに分ける" }}
        hint={{
          en: "Split W by columns over 2 GPUs, and check one number of Y1 by hand. Then split by rows. Why is P1 not yet a part of Y you could use? Which split lets each GPU apply GELU before it talks to the others?",
          ja: "Wを列で2台のGPUに分け、Y1の数を1つ手で確かめてみましょう。次に、行で分けます。P1がまだYの一部として使えないのはなぜでしょうか？各GPUがほかのGPUと通信する前にGELUを適用できるのは、どちらの分け方でしょうか？",
        }}
      >
        <TensorSplitStage />
      </Stage>

      <h2>
        <T en="Split the layers" ja="層を分ける" />
      </h2>
      <p>
        <T
          en={
            <>
              <Term id="pipelineParallelism">Pipeline parallelism</Term> gives each GPU a run of consecutive{" "}
              <Term id="layer">layers</Term>, and only the activations at the borders travel between GPUs. But the second
              GPU cannot start until the first has finished. GPipe, from Yanping Huang and colleagues at Google in 2018,
              cuts the <Term id="batch">batch</Term> into <Term id="microBatch">micro-batches</Term>, so that the first
              GPU can start the next one while the second works on the previous one. The idle time at the start and the end is
              the <Term id="pipelineBubble">pipeline bubble</Term>. With p GPUs and m micro-batches, its share of the time
              is:
            </>
          }
          ja={
            <>
              <Term id="pipelineParallelism">パイプライン並列</Term>
              では、各GPUが連続した
              <Term id="layer">層</Term>
              のまとまりを受け持ち、GPUの間を行き来するのは境目の活性化だけです。ただし、2つ目のGPUは、1つ目が終わるまで始められません。2018年にGoogleのYanping
              Huangらが発表したGPipeは、
              <Term id="batch">バッチ</Term>
              を
              <Term id="microBatch">マイクロバッチ</Term>
              に切り分けます。そうすると、2つ目のGPUが前のマイクロバッチを計算している間に、1つ目のGPUは次のマイクロバッチを始められます。最初と最後に生まれる待ち時間が
              <Term id="pipelineBubble">パイプラインバブル</Term>
              です。GPUがp台、マイクロバッチがm個なら、その割合は次のとおりです。
            </>
          }
        />
      </p>
      <Formula
        tex="\text{bubble} = \frac{p - 1}{m + p - 1}"
        say={{
          en: "The share of time lost to the bubble is p minus 1, divided by m plus p minus 1.",
          ja: "バブルで失われる時間の割合は、p − 1 を m + p − 1 で割ったものです。",
        }}
        parts={[
          { tex: "p", means: { en: "GPUs in the pipeline, one run of layers each", ja: "パイプラインのGPUの数。それぞれが層のまとまりを1つ受け持つ" } },
          { tex: "m", means: { en: "micro-batches per batch", ja: "1バッチあたりのマイクロバッチの数" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              The GPipe paper found the bubble negligible once m is at least 4p. More micro-batches have a cost too.
              Each one's activations wait in memory until its backward pass comes back. Megatron-LM in 2021 used the
              1F1B schedule, short for one forward, one backward. It runs a backward pass as soon as one is ready. The bubble stays the same, but the
              first GPU holds at most p micro-batches instead of m.
            </>
          }
          ja={
            <>
              GPipeの論文によると、mがpの4倍以上あれば、バブルは無視できるほど小さくなります。ただし、マイクロバッチを増やすことにも代償があります。各マイクロバッチの活性化は、そのバックワードパスが戻ってくるまでメモリに保持されるからです。2021年のMegatron-LMが使った1F1B（one forward, one backward）というスケジュールは、バックワードパスを実行できるようになった時点ですぐに実行します。バブルは変わりませんが、1つ目のGPUが保持するマイクロバッチは、m個ではなく最大p個で済みます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Fill the pipeline", ja: "パイプラインを埋める" }}
        hint={{
          en: "With 4 GPUs and 1 micro-batch, what share of the time is idle? How many micro-batches bring it under 20%? Then switch to 1F1B with 16 micro-batches. What stays the same, and what changes?",
          ja: "GPU 4台、マイクロバッチ1つのとき、待ち時間の割合はどれだけでしょうか？マイクロバッチがいくつあれば、20%を下回りますか？次に、マイクロバッチ16個で1F1Bに切り替えます。変わらないものと、変わるものは何でしょうか？",
        }}
      >
        <PipelineStage />
      </Stage>

      <h2>
        <T en="Experts, long sequences, and everything at once" ja="エキスパート、長い系列、そしてすべてを同時に" />
      </h2>
      <p>
        <T
          en={
            <>
              A <Term id="mixtureOfExperts">mixture of experts</Term>, from <a href="#nlp/moe">Mixture of Experts (MoE)</a>,
              sends each token to only a few <Term id="expert">experts</Term>. With{" "}
              <Term id="expertParallelism">expert parallelism</Term>, different GPUs hold different experts, and an{" "}
              <Term id="allToAll">all-to-all</Term> sends every token to the GPUs of its experts and back. Google's GShard
              trained a 600-billion-parameter model this way in 2020, in 4 days, on 2,048 cores of TPU v3, Google's own chips
              for neural networks.
            </>
          }
          ja={
            <>
              <a href="#nlp/moe">混合エキスパート（MoE）</a>
              のページで見た
              <Term id="mixtureOfExperts">混合エキスパート</Term>
              は、各トークンを少数の
              <Term id="expert">エキスパート</Term>
              にしか送りません。
              <Term id="expertParallelism">エキスパート並列</Term>
              では、GPUごとに違うエキスパートを持たせ、
              <Term id="allToAll">All-to-All</Term>
              で、各トークンを担当のエキスパートがいるGPUへ送り、また元のGPUへ送り返します。2020年に、GoogleのGShardはこの方法で、6,000億パラメータのモデルを4日間で学習しました。使ったのは、Googleが自社で作ったニューラルネットワーク用のチップであるTPU
              v3の、2,048個のコアです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Long sequences fill memory in a way of their own. In <a href="#infra/gpu-memory">GPU memory management</a>,
              one layer kept about 34 × s × b × h bytes of <Term id="activationMemory">activation memory</Term> once the
              tables of attention scores are not stored, so it grows with the length s of each sequence. Llama 3 405B has a
              width h of 16,384, so one sequence of 131,072 tokens needs about 73 GB in each of its 126 layers. Spread
              evenly over 128 GPUs, by tensor parallelism over 8 of them and a pipeline of 16 stages, that is still about
              72 GB per GPU, nearly all of an 80 GB H100.
            </>
          }
          ja={
            <>
              長い系列も、また別の形でメモリを埋めてしまいます。
              <a href="#infra/gpu-memory">GPUメモリの管理</a>
              のページでは、アテンションのスコアの表を保存しなければ、1層が保持する
              <Term id="activationMemory">活性化メモリ</Term>
              は約 34 × s × b × h バイトでした。つまり、1系列の長さsに比例して増えます。Llama 3
              405Bの幅hは16,384なので、131,072トークンの系列1つで、126層のそれぞれに約73GBが必要です。8台のGPUでのテンソル並列と16段のパイプラインで128台に均等に分けても、GPUごとにまだ約72GBあり、80GBのH100がほぼ埋まってしまいます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Context parallelism cuts each sequence into pieces and gives each GPU one piece. Most of a layer, such as the
              MLP, works on each token alone and needs nothing from the other pieces. Attention does, because each{" "}
              <Term id="query">query</Term> must meet the <Term id="key">keys</Term> and <Term id="value">values</Term> of
              all earlier tokens, so in every layer the GPUs exchange keys and values.
              Ring Attention, from Hao Liu and colleagues in 2023, passes them around a ring while each GPU computes with
              the block it holds, and Llama 3 collects them all at once with an all-gather. Split 16 ways, the estimate
              above shrinks to about 4.5 GB per GPU. Some papers call this sequence parallelism, but Megatron-LM uses that
              name for a narrower split, of only the <Term id="layerNorm">layer normalizations</Term> and{" "}
              <Term id="dropout">dropout</Term> that tensor parallelism leaves whole.
            </>
          }
          ja={
            <>
              コンテキスト並列（context
              parallelism）では、各系列をいくつかの部分に切り、GPUごとに1つずつ受け持たせます。MLPなど層の大部分は、トークンを1つずつ別々に計算するので、ほかの部分を必要としません。しかし、アテンションはそうはいきません。各
              <Term id="query">クエリ</Term>
              は、それより前のすべてのトークンの
              <Term id="key">キー</Term>
              と
              <Term id="value">バリュー</Term>
              に出会う必要があるので、GPUどうしは層ごとにキーとバリューをやりとりします。2023年にHao
              Liuらが発表したRing
              Attentionでは、各GPUが手元のブロックで計算している間に、キーとバリューを輪の上で隣のGPUへ回します。一方、Llama
              3は、All-Gatherでそれらを一度にすべて集めます。16台に分ければ、上の見積もりはGPUごとに約4.5GBまで減ります。なお、これを系列並列（sequence
              parallelism）と呼ぶ論文もありますが、Megatron-LMでは同じ名前が、テンソル並列で分けられずに残る
              <Term id="layerNorm">レイヤー正規化</Term>
              と
              <Term id="dropout">ドロップアウト</Term>
              だけを系列の方向に分ける、もっと狭い方法を指します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Large runs combine the methods as <Term id="threeDParallelism">3D parallelism</Term>. Each method goes
              where its communication fits. Tensor parallelism talks in every layer, so it stays inside a server.
              Pipeline parallelism sends only activations at the borders, so it can cross servers. Data parallelism
              sends gradients once per step, so it goes outermost. Megatron-LM trained a 1-trillion-parameter model
              this way on 3,072 GPUs in 2021, at 52% of their peak speed. Llama 3 405B, in 2024, used tensor parallelism
              over 8 GPUs, a pipeline of 16 stages, and 128 data-parallel copies: 8 × 16 × 128 = 16,384 GPUs. For the
              last stage of its pretraining, on sequences of 131,072 tokens, Meta added context parallelism over 16 GPUs
              and kept only 8 data-parallel copies: 8 × 16 × 16 × 8 is again 16,384. Meta calls this 4D parallelism, and
              orders the four splits by how much each one talks: tensor, context, pipeline, then data parallelism outermost.
            </>
          }
          ja={
            <>
              大きな学習では、これらを組み合わせた
              <Term id="threeDParallelism">3次元並列</Term>
              を使います。それぞれの方法は、通信の量に合った場所に置きます。テンソル並列はすべての層で通信するので、1台のサーバーの中で使います。パイプライン並列は境目の活性化しか送らないので、サーバーをまたいでも使えます。データ並列が勾配を送るのは1ステップに1回なので、いちばん外側に置きます。2021年のMegatron-LMはこの方法で、1兆パラメータのモデルを3,072台のGPUで、ピーク性能の52%で学習しました。2024年のLlama
              3 405Bは、8台のGPUでのテンソル並列、16段のパイプライン、128個のデータ並列のコピーを使いました。合わせて 8 × 16 ×
              128 = 16,384台のGPUです。事前学習の最後の段階では、131,072トークンの系列を扱うために、16台のGPUでのコンテキスト並列を加え、データ並列のコピーを8個に減らしました。8
              × 16 × 16 × 8 で、やはり16,384台です。Metaはこれを4次元並列と呼び、4つの分け方を、通信の多い順にテンソル、コンテキスト、パイプライン、そしていちばん外側のデータ並列と並べています。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en="Each method fixes a different limit. If the optimizer state does not fit, shard it with ZeRO or FSDP. If one layer is too big or too slow for one GPU, split its matrices. If the model has too many layers, split them into a pipeline. If it has many experts, spread the experts. If one sequence is too long for its activations to fit, split the sequence. And to go faster once the model fits, add data-parallel copies."
            ja="それぞれの方法が解決する限界は違います。オプティマイザの状態が入らないなら、ZeROやFSDPでシャーディングします。1つの層が、1台のGPUには大きすぎるか遅すぎるなら、その行列を分けます。層が多すぎるなら、パイプラインに分けます。エキスパートが多いなら、エキスパートを複数のGPUに分散させます。1つの系列が長すぎて活性化が入らないなら、系列を分けます。そして、モデルが入ったあとでさらに速くしたいなら、データ並列のコピーを増やします。"
          />
        </p>
      </Callout>
      <RealPhotos ids={["tpu-v4"]} />
    </MotionConfig>
  );
}
