import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { T } from "../../../i18n";
import "../shared/infra.css";
import { RUNS } from "./clusters";
import { DataParallelStage } from "./DataParallelStage";
import { GlobalBatchStage } from "./GlobalBatchStage";

export default function DistributedLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Why one GPU is not enough" ja="GPU 1台では足りない理由" />
      </h2>
      <p>
        <T
          en={
            <>
              Meta reports that training Llama 3 405B, in 2024, took about 3.8 × 10²⁵ <Term id="flop">FLOPs</Term>. Each
              H100 <Term id="gpu">GPU</Term> sustained about 400 trillion FLOPs per second, so one GPU alone would have
              needed about 3,000 years. Memory rules it out even sooner. With Adam and{" "}
              <Term id="mixedPrecision">mixed-precision training</Term>, 405 billion{" "}
              <Term id="parameter">parameters</Term> need about 6.5 TB, as you can work out from{" "}
              <a href="#infra/gpu-memory">GPU memory management</a>. That is more than 80 H100s hold. So Meta trained on a{" "}
              <Term id="gpuCluster">GPU cluster</Term> of up to 16,384 H100s, with eight GPUs in each server. Over
              16,384 GPUs, the 3,000 years shrink to about 67 days.
            </>
          }
          ja={
            <>
              Metaの報告によると、2024年のLlama 3 405Bの学習には、約3.8 × 10²⁵回の
              <Term id="flop">FLOP</Term>
              が必要でした。H100という
              <Term id="gpu">GPU</Term>
              は1台あたり1秒に約400兆FLOPをこなしていたので、1台だけなら約3,000年かかる計算です。しかも、それ以前にメモリが足りません。Adamと
              <Term id="mixedPrecision">混合精度学習</Term>
              を使うと、4,050億個の
              <Term id="parameter">パラメータ</Term>
              には約6.5TBが必要です。この値は
              <a href="#infra/gpu-memory">GPUメモリの管理</a>
              のページの考え方で計算でき、H100 80台分の容量を超えます。そこでMetaは、最大16,384台のH100からなる
              <Term id="gpuCluster">GPUクラスタ</Term>
              で学習しました。各サーバーには8台のGPUが載っています。16,384台に分ければ、3,000年は約67日に縮まります。
            </>
          }
        />
      </p>
      <p>
        <T
          en="Clusters have grown fast. Each row gives the chips that a paper reports for training its largest model. Some papers give only the type of chip."
          ja="クラスタは急速に大きくなってきました。次の表の各行は、それぞれの論文が、いちばん大きなモデルの学習に使ったと報告しているチップです。チップの種類しか書いていない論文もあります。"
        />
      </p>
      <div className="ix-scroll">
        <table className="ix-table">
          <thead>
            <tr>
              <th>
                <T en="Model" ja="モデル" />
              </th>
              <th>
                <T en="Year" ja="年" />
              </th>
              <th>
                <T en="Chip" ja="チップ" />
              </th>
              <th>
                <T en="Chips" ja="チップ数" />
              </th>
            </tr>
          </thead>
          <tbody>
            {RUNS.map((r) => (
              <tr key={r.model}>
                <th>{r.model}</th>
                <td>{r.year}</td>
                <td>{r.chip}</td>
                <td>{r.count === null ? <T en="not stated" ja="記載なし" /> : r.count.toLocaleString("en")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>
        <T en="Copies that stay the same" ja="ずっと同じままのコピー" />
      </h2>
      <p>
        <T
          en={
            <>
              The simplest way to use many GPUs is <Term id="dataParallelism">data parallelism</Term>. Every GPU, or worker,
              holds a full copy of the model, and each step splits the <Term id="batch">batch</Term> into equal parts, one per
              GPU. Each copy runs the forward and backward pass on its own part and gets its own{" "}
              <Term id="gradient">gradients</Term>. Then an <Term id="allReduce">all-reduce</Term> adds up the gradients
              of all the GPUs and gives every GPU the sum. Divided by the number of GPUs, that is the average gradient
              of the whole batch. Every copy starts from the same weights and makes the same update, so the copies stay
              identical, and no GPU ever has to send its weights. In PyTorch, DistributedDataParallel does this for you.
            </>
          }
          ja={
            <>
              多くのGPUを使う、いちばん簡単な方法が
              <Term id="dataParallelism">データ並列</Term>
              です。それぞれのGPU（ワーカー）がモデル全体のコピーを持ち、ステップごとに
              <Term id="batch">バッチ</Term>
              をGPUの数だけ等分します。各コピーは、自分の受け持ちについて順伝播とバックワードパスを行い、自分の
              <Term id="gradient">勾配</Term>
              を得ます。次に
              <Term id="allReduce">All-Reduce</Term>
              で、すべてのGPUの勾配を足し合わせ、その合計をすべてのGPUに配ります。これをGPUの数で割れば、バッチ全体の平均の勾配になります。すべてのコピーが同じ重みから始めて同じ更新をするので、コピーはずっと同じままで、重みを送り合う必要はありません。PyTorchでは、DistributedDataParallelがこれをしてくれます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Four copies, one model", ja: "4つのコピー、1つのモデル" }}
        hint={{
          en: "Play it with 4 workers and the all-reduce. Do the lines ever separate? Then choose Each copy uses its own, and play again. Which copy ends up steepest, and why?",
          ja: "ワーカーを4にし、「勾配をAll-Reduceする」を選んで再生します。直線が分かれることはあるでしょうか？次に「各コピーが自分の勾配を使う」を選んで、もう一度再生します。いちばん傾きが急になるのはどのコピーで、それはなぜでしょうか？",
        }}
      >
        <DataParallelStage />
      </Stage>
      <p>
        <T
          en={
            <>
              This is <Term id="synchronousTraining">synchronous training</Term>. No copy starts the next step until the
              all-reduce of this one is done. So a step takes as long as the slowest GPU, and one{" "}
              <Term id="straggler">straggler</Term> slows down all the rest. The number of examples, or of tokens, that one
              update uses, added over all the copies, is the <Term id="globalBatchSize">global batch size</Term>. Counted
              in tokens, it is the number of copies, times the sequences per copy, times the passes of{" "}
              <Term id="gradientAccumulation">gradient accumulation</Term>, times the tokens per sequence. A copy of a
              large model can itself span many GPUs, as <a href="#infra/parallelism">Parallelism strategies</a> shows, so
              the copies are the GPUs divided by the GPUs per copy. The global batch size is a choice about training, not
              only about hardware. Llama 3 405B started with 4 million tokens per update,
              moved to 8 million after 252 million tokens, and to 16 million after 2.87 trillion.
            </>
          }
          ja={
            <>
              このやり方を
              <Term id="synchronousTraining">同期学習</Term>
              と呼びます。このステップのAll-Reduceが終わるまで、どのコピーも次のステップを始めません。そのため1ステップの時間は、いちばん遅いGPUで決まり、
              <Term id="straggler">ストラグラー</Term>
              が1台あるだけで、ほかのすべてが遅くなります。1回の更新に使う例（またはトークン）の数を全コピーで合計したものが
              <Term id="globalBatchSize">グローバルバッチサイズ</Term>
              です。トークンで数えると、その値は、コピーの数 × 1コピーあたりの系列数 ×
              <Term id="gradientAccumulation">勾配累積</Term>
              のパスの数 × 1系列のトークン数で決まります。大きなモデルでは、
              <a href="#infra/parallelism">並列化の戦略</a>
              のページで見るように、1つのコピーそのものが多くのGPUにまたがることがあります。その場合、コピーの数は、GPUの数を1コピーあたりのGPUの数で割ったものです。ただし、グローバルバッチサイズはハードウェアだけの問題ではなく、学習の設定として選ぶものでもあります。Llama 3
              405Bは、1回の更新を400万トークンで始め、2億5,200万トークンを学習したあとで800万に、2.87兆トークンのあとで1,600万に増やしました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "How big is one update?", ja: "1回の更新は、どれだけ大きい？" }}
        hint={{
          en: "Press the Llama 3 button. How many tokens go into one update? Now halve the GPUs. Which two settings could bring the batch back, and what does each one cost?",
          ja: "Llama 3のボタンを押します。1回の更新には何トークン入るでしょうか？次に、GPUを半分にします。バッチを元に戻せる設定は2つありますが、どれとどれでしょうか？また、それぞれ何と引き換えになりますか？",
        }}
      >
        <GlobalBatchStage />
      </Stage>
      <RealPhotos ids={["frontier-ornl"]} />

      <h2>
        <T en="At this scale, something is always broken" ja="この規模では、いつもどこかが壊れている" />
      </h2>
      <p>
        <T
          en={
            <>
              With thousands of GPUs, hardware failures are part of every day. Meta writes that, because training is
              synchronous, a single GPU failure may require a restart of the entire job. So the job saves a{" "}
              <Term id="checkpoint">checkpoint</Term> often, and after a failure it loads the latest one on healthy
              machines and goes on. Work done since that checkpoint is lost, so saving often saves time, as long as
              saving is quick. For Llama 3, each GPU saved between 1 MB and 4 GB of model state.
            </>
          }
          ja={
            <>
              何千台ものGPUを使うと、ハードウェアの故障は毎日のように起こります。Metaは、学習が同期しているため、GPUが1台故障しただけでジョブ全体をやり直す必要が出ることがある、と書いています。そこでジョブは
              <Term id="checkpoint">チェックポイント</Term>
              をこまめに保存し、故障が起きたら、正常なマシンで最新のチェックポイントを読み込んで続けます。そのチェックポイントのあとに進めた分は失われるので、保存がすばやく済むなら、こまめに保存したほうが時間の節約になります。Llama
              3では、GPUごとに1MBから4GBのモデルの状態を保存していました。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="In 54 days of training Llama 3 405B, the job stopped 466 times, about once every three hours. 47 stops were planned maintenance. Of the 419 unexpected ones, about 78% came from confirmed or suspected hardware problems, and GPUs alone caused 58.7%. People had to step in only three times. Automation handled the rest, and the cluster spent more than 90% of its time on useful training. In 2022, the team behind OPT-175B, on 992 A100s, reported at least 35 manual restarts and more than 100 machines taken out of the run over two months."
            ja="Llama 3 405Bの学習期間のうち54日間に、ジョブは466回止まりました。およそ3時間に1回の割合です。このうち47回は予定どおりのメンテナンスで、残りの419回が予定外の停止でした。その約78%は、ハードウェアの問題が原因だと確認されたか、そう疑われたものです。GPUが原因のものだけでも58.7%にのぼります。それでも、人が対応する必要があったのは3回だけで、ほかは自動で処理されました。クラスタが有効な学習に使えた時間は、全体の90%を超えています。また2022年には、992台のA100でOPT-175Bを学習したチームが、2か月の間に少なくとも35回、手動で再起動したと報告しています。学習から外したマシンも100台を超えました。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
