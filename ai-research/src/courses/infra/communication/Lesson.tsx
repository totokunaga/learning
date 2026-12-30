import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/infra.css";
import "./Lesson.css";
import { OverlapStage } from "./OverlapStage";
import { RingStage } from "./RingStage";

export default function CommunicationLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Bandwidth and latency" ja="帯域幅とレイテンシ" />
      </h2>
      <p>
        <T
          en={
            <>
              Sending a message takes time in two parts. The latency is a fixed delay before the first byte arrives.
              The bandwidth is how many bytes per second flow after that. So a message of n bytes takes about the
              latency plus n divided by the bandwidth. Latency sets the time of small messages, and bandwidth sets the time of the gigabytes of{" "}
              <Term id="gradient">gradients</Term> in one training step. Network speeds are usually given
              in <Term id="bit">bits</Term> per second, Gb/s, and memory speeds in bytes per second, GB/s. One byte is 8
              bits.
            </>
          }
          ja={
            <>
              メッセージを送る時間は、2つの部分からなります。レイテンシは、最初のバイトが届くまでの決まった待ち時間です。帯域幅は、そのあと1秒に何バイト流れるかです。そのため、nバイトのメッセージにかかる時間は、だいたい「レイテンシ
              + n ÷ 帯域幅」になります。小さなメッセージの時間はレイテンシで決まり、1回の学習ステップでやりとりする何GBもの
              <Term id="gradient">勾配</Term>
              の時間は帯域幅で決まります。ネットワークの速さはふつう1秒あたりの
              <Term id="bit">ビット</Term>
              数（Gb/s）で、メモリの速さは1秒あたりのバイト数（GB/s）で表します。1バイトは8ビットです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Inside NVIDIA's DGX H100 server, from 2022, the eight <Term id="gpu">GPUs</Term> are joined by{" "}
              <Term id="nvlink">NVLink</Term>. Between servers, each GPU has its own 400 Gb/s port to the network, which
              is often <Term id="infiniBand">InfiniBand</Term>. NVIDIA gives these numbers per GPU:
            </>
          }
          ja={
            <>
              2022年のNVIDIAのDGX H100というサーバーの中では、8台の
              <Term id="gpu">GPU</Term>
              が
              <Term id="nvlink">NVLink</Term>
              でつながっています。サーバーの間をつなぐために、GPUごとに400Gb/sのネットワークのポートが1つずつあり、このネットワークにはよく
              <Term id="infiniBand">InfiniBand</Term>
              が使われます。NVIDIAによる、GPU 1台あたりの数字は次のとおりです。
            </>
          }
        />
      </p>
      <div className="ix-scroll">
        <table className="ix-table">
          <thead>
            <tr>
              <th>
                <T en="Link" ja="リンク" />
              </th>
              <th>
                <T en="Joins" ja="つなぐもの" />
              </th>
              <th>
                <T en="Each way" ja="片方向" />
              </th>
              <th>
                <T en="Both ways" ja="両方向" />
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>
                <T en="NVLink" ja="NVLink" />
              </th>
              <td>
                <T en="the 8 GPUs of a server" ja="サーバー内の8台のGPU" />
              </td>
              <td>450 GB/s</td>
              <td>900 GB/s</td>
            </tr>
            <tr>
              <th>PCIe Gen5</th>
              <td>
                <T en="a GPU and the CPU" ja="GPUとCPU" />
              </td>
              <td>64 GB/s</td>
              <td>128 GB/s</td>
            </tr>
            <tr>
              <th>
                <T en="Network port" ja="ネットワークのポート" />
              </th>
              <td>
                <T en="servers" ja="サーバーどうし" />
              </td>
              <td>
                <T en="50 GB/s (400 Gb/s)" ja="50GB/s（400Gb/s）" />
              </td>
              <td>100 GB/s</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        <T
          en={
            <>
              A GPU can send to the seven others in its server 9 times faster than to a GPU in another server. That is
              why the kind of parallelism that communicates most, splitting matrices, stays inside a server, as{" "}
              <a href="#infra/parallelism">Parallelism strategies</a> explained.
            </>
          }
          ja={
            <>
              GPUは、同じサーバーのほかの7台へは、別のサーバーのGPUへの9倍の速さで送れます。
              <a href="#infra/parallelism">並列化の戦略</a>
              のページで見たように、いちばん通信の多い並列化である行列の分割を1台のサーバーの中で行うのは、このためです。
            </>
          }
        />
      </p>

      <h2>
        <T en="The ring all-reduce" ja="リングAll-Reduce" />
      </h2>
      <p>
        <T
          en={
            <>
              A communication step in which every GPU of a group takes part is a{" "}
              <Term id="collectiveOperation">collective operation</Term>. Besides the{" "}
              <Term id="allReduce">all-reduce</Term> of <Term id="dataParallelism">data parallelism</Term>, there is the{" "}
              <Term id="reduceScatter">reduce-scatter</Term>, which adds up the arrays and leaves each GPU one piece of
              the sum, the <Term id="allGather">all-gather</Term>, which gives every GPU every piece, and the{" "}
              <Term id="allToAll">all-to-all</Term>, which expert parallelism uses. NVIDIA's NCCL library runs all of
              them on GPUs.
            </>
          }
          ja={
            <>
              グループのすべてのGPUが参加する通信を
              <Term id="collectiveOperation">集団通信</Term>
              と呼びます。
              <Term id="dataParallelism">データ並列</Term>
              で使う
              <Term id="allReduce">All-Reduce</Term>
              のほかに、配列を足し合わせて合計を一部分ずつ各GPUに配る
              <Term id="reduceScatter">Reduce-Scatter</Term>
              、すべての部分をすべてのGPUに配る
              <Term id="allGather">All-Gather</Term>
              、エキスパート並列で使う
              <Term id="allToAll">All-to-All</Term>
              があります。NVIDIAのNCCLというライブラリが、これらをすべてGPUの上で実行します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The simplest all-reduce sends every array to every GPU, so each of N GPUs sends N − 1 copies of its
              gradients. A <Term id="ringAllReduce">ring all-reduce</Term> joins the GPUs in a ring and runs a
              reduce-scatter and then an all-gather. Pitch Patarasuk and Xin Yuan proved in 2009 that it moves the least
              data possible. Uber's Horovod library made it common in deep learning in 2018. With a latency of α for
              each step around the ring and a bandwidth of β, an all-reduce of S bytes takes:
            </>
          }
          ja={
            <>
              単純なAll-Reduceでは、すべての配列をすべてのGPUへ送るので、N台のGPUがそれぞれ勾配のコピーをN −
              1個送ります。
              <Term id="ringAllReduce">リングAll-Reduce</Term>
              では、GPUを輪につなぎ、Reduce-ScatterのあとにAll-Gatherを行います。2009年にPitch
              PatarasukとXin
              Yuanは、この方法で動かすデータの量が、ありうる最小の量になることを証明しました。そして2018年に、UberのHorovodというライブラリによって、深層学習で広く使われるようになりました。リングの1ステップのレイテンシをα、帯域幅をβとすると、SバイトのAll-Reduceにかかる時間は次のとおりです。
            </>
          }
        />
      </p>
      <Formula
        tex="T = 2(N-1)\,\alpha + \frac{2(N-1)}{N} \cdot \frac{S}{\beta}"
        say={{
          en: "The time is 2 times N minus 1 latencies, plus 2 times N minus 1 over N, times the bytes divided by the bandwidth.",
          ja: "時間は、レイテンシの 2(N − 1) 倍に、2(N − 1)/N と「バイト数 ÷ 帯域幅」の積を足したものです。",
        }}
        parts={[
          { tex: "N", means: { en: "GPUs in the ring", ja: "リングのGPUの数" } },
          { tex: "\\alpha", means: { en: "the latency of one step around the ring, in seconds", ja: "リングの1ステップのレイテンシ（秒）" } },
          { tex: "S", means: { en: "the size of each GPU's array, in bytes", ja: "各GPUの配列の大きさ（バイト）" } },
          { tex: "\\beta", means: { en: "the bandwidth of each GPU's link, in bytes per second", ja: "各GPUのリンクの帯域幅（1秒あたりのバイト数）" } },
        ]}
      />
      <Stage
        title={{ en: "Pass the chunks around the ring", ja: "チャンクを輪の上で回す" }}
        hint={{
          en: "Step through it with 4 GPUs. Before each step, say which chunk GPU 1 will send. After the reduce-scatter, which chunk is finished on GPU 1? At the end, how much has each GPU sent, compared with sending everything to everyone?",
          ja: "4台のGPUで1ステップずつ進めます。各ステップの前に、GPU 1がどのチャンクを送るかを予想してください。Reduce-Scatterが終わったとき、GPU 1で完成しているのはどのチャンクでしょうか？最後に、各GPUが送った量を、全部を全員に送る場合と比べてみましょう。",
        }}
      >
        <RingStage />
      </Stage>
      <RealPhotos ids={["infiniband-switch"]} />
      <p>
        <T
          en={
            <>
              The bandwidth term barely grows with N, but the ring takes 2(N − 1) steps, so its latency grows in proportion
              to the number of GPUs. NVIDIA wrote in 2019 that this keeps rings from scaling past hundreds of GPUs.
              NCCL 2.4 added trees, whose latency grows only with the logarithm of N.
            </>
          }
          ja={
            <>
              帯域幅の項はNが増えてもほとんど変わりませんが、リングには 2(N − 1)
              ステップかかるので、レイテンシはGPUの数に比例して増えます。2019年にNVIDIAは、このためにリングは数百台を超えるGPUではうまくスケールしないと書き、NCCL
              2.4に木構造の方式を加えました。木構造では、レイテンシはNの対数に比例して増えるだけです。
            </>
          }
        />
      </p>

      <h2>
        <T en="Hide it behind the backward pass" ja="バックワードパスの陰に隠す" />
      </h2>
      <p>
        <T
          en={
            <>
              The gradients of the last layer are ready first, when the <Term id="backwardPass">backward pass</Term> has
              only just begun. PyTorch's DistributedDataParallel, described by Shen Li and colleagues in 2020, groups the
              gradients into <Term id="gradientBucket">gradient buckets</Term>, 25 MB each by default. It starts each
              bucket's all-reduce as soon as the bucket is full, while the backward pass goes on with earlier layers.
              Communication that runs at the same time as computation adds no time to the step.
            </>
          }
          ja={
            <>
              最後の層の勾配は、
              <Term id="backwardPass">バックワードパス</Term>
              が始まってすぐにできあがります。2020年にShen
              LiらがまとめたPyTorchのDistributedDataParallelは、勾配を
              <Term id="gradientBucket">勾配バケット</Term>
              にまとめます。大きさは、デフォルトで1つ25MBです。そして、バケットがいっぱいになったらすぐにそのAll-Reduceを始め、その間にバックワードパスは前のほうの層へ進みます。計算と同時に進む通信は、ステップの時間を少しも増やしません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Overlap the all-reduce with the backward pass", ja: "All-Reduceをバックワードパスと重ねる" }}
        hint={{
          en: "Start the all-reduce after the backward pass and note the step time. Then start it during the backward pass. Try 1 MB buckets and one bucket of 2.4 GB. Why do both lose time? Finally pick 100 Gb/s. Why can no bucket size hide the communication now?",
          ja: "まず、バックワードパスのあとでAll-Reduceを始め、ステップの時間を見ておきます。次に、途中で始めます。1MBのバケットと、2.4GBのバケット1つを試しましょう。どちらも遅くなるのはなぜでしょうか？最後に100Gb/sを選びます。今度はどのバケットの大きさでも通信を隠せないのはなぜでしょうか？",
        }}
      >
        <OverlapStage />
      </Stage>

      <h2>
        <T en="Fewer bytes, shorter paths" ja="バイトを減らし、道を短くする" />
      </h2>
      <p>
        <T
          en={
            <>
              Another way is to send less. <Term id="gradientCompression">Gradient compression</Term> sends only the
              largest gradients, or sends them with fewer bits. Yujun Lin and colleagues reported in 2017 that 99.9% of
              the gradient exchange was redundant. Their method sent only the largest gradients, added the rest up
              locally for later steps, and cut ResNet-50's gradients from 97 MB to 0.35 MB without losing accuracy.
              Compression costs computation in every step and changes the gradients a little, so it pays most on slow
              networks.
            </>
          }
          ja={
            <>
              送る量を減らす方法もあります。
              <Term id="gradientCompression">勾配圧縮</Term>
              では、大きな勾配だけを送ったり、少ないビット数で送ったりします。2017年にYujun
              Linらは、勾配のやりとりの99.9%は無駄だと報告しました。彼らの方法では、大きな勾配だけを送り、残りは手元で足し合わせてためておき、あとのステップに回します。こうしてResNet-50の勾配を、精度を落とさずに97MBから0.35MBに減らしました。ただし、圧縮には毎ステップ余分な計算がかかり、勾配も少し変わってしまうので、効果が大きいのはネットワークが遅いときです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The shape of the network, its topology, matters too. Summit, a supercomputer at Oak Ridge from 2018, used a
              non-blocking fat tree: switches arranged so that any half of the servers can talk to the other half at
              full speed. For a <Term id="gpuCluster">GPU cluster</Term> of tens of thousands of GPUs, that many switches
              get expensive.
            </>
          }
          ja={
            <>
              ネットワークの形、つまりトポロジーも大切です。2018年にオークリッジ国立研究所で動き始めたスーパーコンピュータのSummitは、ノンブロッキングのファットツリーを使っていました。サーバーをどう半分に分けても、片方がもう片方と全速で通信できるように、スイッチを並べたものです。ただし、何万台ものGPUからなる
              <Term id="gpuCluster">GPUクラスタ</Term>
              でこれをすると、必要なスイッチが多くなり、高くつきます。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="Meta's network for Llama 3, in 2024, joined 24,000 GPUs over 400 Gb/s Ethernet in three layers. A rack held 16 GPUs. A pod of 3,072 GPUs had full speed between any two halves. Between the eight pods, there was only one seventh of that. So Meta built its parallelism and job scheduler to take the topology into account, and kept as much traffic as it could inside a pod."
            ja="2024年にMetaがLlama 3のために作ったネットワークは、2万4,000台のGPUを400Gb/sのイーサネットで3層につないだものです。1つのラックには16台のGPUが入っていました。3,072台のGPUからなるポッドの中では、どう半分に分けても全速で通信できました。しかし、8つのポッドの間の帯域幅は、その7分の1しかありません。そこでMetaは、トポロジーを考慮して並列化の方法とジョブの割り当てを設計し、通信をできるだけポッドの中に収めました。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
