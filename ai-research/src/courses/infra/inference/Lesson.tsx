import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/infra.css";
import { KvCacheStage } from "./KvCacheStage";
import "./Lesson.css";
import { SpeculativeStage } from "./SpeculativeStage";

export default function InferenceLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Two phases: prefill and decode" ja="2つの段階：プレフィルとデコード" />
      </h2>
      <p>
        <T
          en={
            <>
              A language model answers a prompt in two phases. In the <Term id="prefill">prefill</Term>, it reads the
              whole prompt in one pass. Thousands of <Term id="token">tokens</Term> share each read of the{" "}
              <Term id="weight">weights</Term>, so prefill keeps the arithmetic busy, much like training. Then the{" "}
              <Term id="decodePhase">decode phase</Term> makes one new token per pass. Each pass reads every weight
              from <Term id="hbm">HBM</Term> to do about 2 <Term id="flop">FLOPs</Term> with it per sequence. Decoding is
              therefore <Term id="memoryBound">memory-bound</Term>. Its speed is set by memory bandwidth, as on the left side
              of the roofline in <a href="#infra/gpu-cuda">GPU architecture and CUDA programming</a>.
            </>
          }
          ja={
            <>
              言語モデルは、2つの段階でプロンプトに答えます。
              <Term id="prefill">プレフィル</Term>
              では、プロンプト全体を1回の計算で読みます。何千もの
              <Term id="token">トークン</Term>
              が、
              <Term id="weight">重み</Term>
              の1回の読み込みを共有するので、学習と同じように演算ユニットを忙しく働かせられます。そのあとの
              <Term id="decodePhase">デコード段階</Term>
              では、1回の計算ごとに新しいトークンを1つ作ります。その計算のたびにすべての重みを
              <Term id="hbm">HBM</Term>
              から読みますが、読んだ重みを使う
              <Term id="flop">FLOP</Term>
              は1系列あたり約2回です。そのためデコードは
              <Term id="memoryBound">メモリ律速</Term>
              になり、速さはメモリの帯域幅で決まります。
              <a href="#infra/gpu-cuda">GPUの構造とCUDAプログラミング</a>
              のページで見た、ルーフラインの左側です。
            </>
          }
        />
      </p>
      <p>
        <T
          en="Here is what that means in numbers. Llama 3 8B, from 2024, has 16 GB of weights in 16 bits. An H100 reads 3.35 TB per second, so one pass takes at least 4.8 ms. A single user gets at most about 209 tokens per second, however many Tensor Cores the GPU has."
          ja="数字で見てみましょう。2024年のLlama 3 8Bの重みは、16ビットで16GBです。H100は1秒に3.35TBを読めるので、1回の計算には少なくとも4.8ミリ秒かかります。そのため、ユーザーが1人なら、GPUにTensorコアがいくつあっても、1秒に最大で約209トークンしか出せません。"
        />
      </p>

      <h2>
        <T en="The KV cache" ja="KVキャッシュ" />
      </h2>
      <p>
        <T
          en={
            <>
              In <a href="#nlp/attention">Attention mechanisms</a>, each token's query was compared with the{" "}
              <Term id="key">keys</Term> of all earlier tokens, and their <Term id="value">values</Term> were averaged.
              The keys and values of earlier tokens never change, so the model stores them in the{" "}
              <Term id="kvCache">KV cache</Term> instead of computing them again for every new token. One token adds:
            </>
          }
          ja={
            <>
              <a href="#nlp/attention">アテンション機構</a>
              のページでは、各トークンのクエリを、それまでのすべてのトークンの
              <Term id="key">キー</Term>
              と比べ、その
              <Term id="value">バリュー</Term>
              の平均をとりました。前のトークンのキーとバリューは変わらないので、モデルは新しいトークンのたびに計算し直す代わりに、それを
              <Term id="kvCache">KVキャッシュ</Term>
              に保持します。1トークンで増える量は次のとおりです。
            </>
          }
        />
      </p>
      <Formula
        tex="\text{bytes per token} = 2 \times L \times h_{kv} \times d_{head} \times b"
        say={{
          en: "Bytes per token are 2, for keys and values, times the layers, times the key and value heads, times the numbers per head, times the bytes per number.",
          ja: "1トークンあたりのバイト数は、キーとバリューの2に、層の数、キーとバリューのヘッドの数、1ヘッドあたりの数の個数、1つの数のバイト数を掛けたものです。",
        }}
        parts={[
          { tex: "L", means: { en: "layers", ja: "層の数" } },
          { tex: "h_{kv}", means: { en: "heads with their own keys and values", ja: "自分のキーとバリューを持つヘッドの数" } },
          { tex: "d_{head}", means: { en: "numbers per head", ja: "1ヘッドあたりの数の個数" } },
          { tex: "b", means: { en: "bytes per number, 2 for 16-bit", ja: "1つの数のバイト数。16ビットなら2" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              For OPT-13B, the vLLM paper counts 800 KB per token, with 1,024 bytes to a KB, so one request of 2,048 tokens needs 1.6 GB. In the
              original Transformer, each <Term id="attentionHead">attention head</Term> has its own keys and values. Noam Shazeer proposed in 2019
              to let all heads share one set. <Term id="groupedQueryAttention">Grouped-query attention</Term>, from Joshua Ainslie and
              colleagues in 2023, sits in between. Each group of heads shares one set. Llama 3 70B has 64 query heads but only 8 heads
              of keys and values, so its cache is 8 times smaller than it would be without sharing.
            </>
          }
          ja={
            <>
              vLLMの論文によると、OPT-13Bでは1トークンあたり800KB（1KB = 1,024バイトとして）なので、2,048トークンのリクエスト1つに1.6GBが必要です。最初のTransformerでは、
              <Term id="attentionHead">アテンションヘッド</Term>
              がそれぞれ自分のキーとバリューを持ちます。2019年にNoam
              Shazeerは、すべてのヘッドが1組のキーとバリューを共有する方法を提案しました。2023年にJoshua Ainslieらが発表した
              <Term id="groupedQueryAttention">グループ化クエリアテンション</Term>
              はその中間で、いくつかのヘッドのグループごとに共有します。Llama 3
              70Bにはクエリのヘッドが64個ありますが、キーとバリューのヘッドは8個だけなので、キャッシュは共有しない場合の8分の1です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Two other designs shrink the cache in different ways. In sliding-window attention, each layer looks back at only
              the last W tokens, and older tokens still count, because each layer carries information one window further.
              Mistral 7B, from 2023, uses W = 4,096, so its cache stops growing at 4,096 tokens, 8 times less than a full
              cache for a sequence of 32,768 tokens.
            </>
          }
          ja={
            <>
              ほかにも、別の方法でキャッシュを小さくする設計が2つあります。スライディングウィンドウアテンション（sliding-window
              attention）では、各層が直前のW個のトークンしか見ません。それでも、層を1つ通るごとに情報が1ウィンドウ分ずつ先へ運ばれるので、もっと前のトークンも結果に影響します。2023年のMistral
              7BはW = 4,096を使うので、キャッシュは4,096トークンで増えなくなり、32,768トークンの系列では、全部を保持する場合の8分の1で済みます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The other, multi-head latent attention from DeepSeek-V2 in 2024, keeps for each token and layer one short
              vector of 512 numbers, from which every head rebuilds its keys and values by a{" "}
              <Term id="matrixMultiplication">matrix multiplication</Term>, plus 64 numbers for the position. Those 576 numbers replace the 2 × 128 × 128 =
              32,768 that its 128 heads would keep with keys and values of their own, and in DeepSeek's tests the model
              did not get worse for it.
            </>
          }
          ja={
            <>
              もう1つは、2024年のDeepSeek-V2が使うマルチヘッド潜在アテンション（multi-head latent
              attention）です。この方法では、トークンと層ごとに512個の数からなる短いベクトルを1つだけ保持し、各ヘッドはそこから
              <Term id="matrixMultiplication">行列の積</Term>
              で自分のキーとバリューを作り直します。これに位置を表す64個の数を加えた576個が、128個のヘッドがそれぞれキーとバリューを持つ場合の
              2 × 128 × 128 = 32,768個の代わりになります。DeepSeekの実験では、それでモデルの性能が落ちることはありませんでした。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "How much does the cache hold?", ja: "キャッシュはどれだけになる？" }}
        hint={{
          en: "Start with OPT-13B and check the paper's 800 KB per token, which counts 1,024 bytes to a KB. How many 2,048-token sequences fit on one H100? Then pick Llama 3 70B on 2 GPUs. Why is its cache per token smaller than OPT-13B's, though the model is 5 times bigger? Next, pick Mistral 7B and go past 4,096 tokens. Why does its cache per sequence stop growing? Finally raise the sequences decoded together. What happens to each step, and to the tokens per second?",
          ja: "まずOPT-13Bを選び、論文の1トークンあたり800KB（1KB = 1,024バイト）を確かめます。H100 1台に、2,048トークンの系列はいくつ入るでしょうか？次に、GPU 2台でLlama 3 70Bを選びます。モデルは5倍大きいのに、1トークンあたりのキャッシュがOPT-13Bより小さいのはなぜでしょうか？続いてMistral 7Bを選び、4,096トークンを超えてみましょう。1系列あたりのキャッシュが増えなくなるのはなぜでしょうか？最後に、同時にデコードする系列を増やします。1ステップの時間と、1秒あたりのトークン数はどうなりますか？",
        }}
      >
        <KvCacheStage />
      </Stage>
      <RealPhotos ids={["apple-m1"]} />

      <h2>
        <T en="Serving many users at once" ja="多くのユーザーに同時に応える" />
      </h2>
      <p>
        <T
          en={
            <>
              Decoding many sequences together reads the weights once for all of them, so a{" "}
              <Term id="batch">batch</Term> raises the tokens per second almost for free, until the KV cache fills the
              memory. Each step gets a little slower, though, so every user waits longer per token. That is the trade
              between latency, the time one user waits, and throughput, the tokens all users get per second. Requests
              also end at different times. If the batch waits for its longest answer, the places of the finished requests
              stay empty, and that share of the GPU's work is wasted. <Term id="continuousBatching">Continuous batching</Term>, from Orca in 2022, lets requests join and
              leave after every step, and its authors reported 36.9 times the throughput of NVIDIA's FasterTransformer
              on GPT-3 175B at the same latency.
            </>
          }
          ja={
            <>
              多くの系列をまとめてデコードすると、重みを1回読むだけで、すべての系列を計算できます。そのため
              <Term id="batch">バッチ</Term>
              にすれば、KVキャッシュがメモリを埋めるまでは、1秒あたりのトークン数をほとんどコストをかけずに増やせます。ただし、1ステップは少しずつ遅くなるので、各ユーザーが1トークンを待つ時間は長くなります。これが、レイテンシ（1人のユーザーが待つ時間）とスループット（全ユーザーが1秒あたりに受け取るトークン数）の間のトレードオフです。また、リクエストが終わるタイミングはばらばらです。バッチがいちばん長い答えを待つと、終わったリクエストの分の枠は空いたままになり、その分のGPUの計算が無駄になります。2022年のOrcaが示した
              <Term id="continuousBatching">連続バッチ処理</Term>
              では、ステップごとにリクエストが加わったり抜けたりできます。著者らは、GPT-3
              175Bで、同じレイテンシのまま、NVIDIAのFasterTransformerの36.9倍のスループットが出たと報告しています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The cache itself wastes memory too. Some systems reserve one long block per request, big enough for the
              longest possible answer. The vLLM paper measured in 2023 that such systems used only 20.4% to 38.2% of
              their KV memory for real tokens. Woosuk Kwon and colleagues
              borrowed an idea from operating systems. A{" "}
              <Term id="pagedKvCache">paged KV cache</Term> hands out small fixed-size blocks as a sequence grows. Almost
              nothing is wasted, and they reported 2 to 4 times the throughput.
            </>
          }
          ja={
            <>
              キャッシュそのものも、メモリを無駄にします。システムによっては、ありうるいちばん長い答えに合わせて、リクエストごとに長い領域を1つ確保しておきます。2023年のvLLMの論文によると、こうしたシステムでは、KVキャッシュのメモリのうち実際のトークンに使われていたのは20.4%から38.2%だけでした。Woosuk
              Kwonらは、オペレーティングシステムの考え方を借りました。
              <Term id="pagedKvCache">ページ化KVキャッシュ</Term>
              では、系列が伸びるのに合わせて、決まった大きさの小さなブロックを配ります。無駄はほとんどなくなり、スループットは2倍から4倍になったと報告されています。
            </>
          }
        />
      </p>

      <h2>
        <T en="Guess, then check" ja="予想してから、確かめる" />
      </h2>
      <p>
        <T
          en={
            <>
              Since a decode pass is limited by reading the weights, the large model could score several tokens in one
              pass for about the price of one. <Term id="speculativeDecoding">Speculative decoding</Term> uses this.
              Yaniv Leviathan, Matan Kalman, and Yossi Matias at Google published it in 2022, and Charlie Chen and
              colleagues at DeepMind published it independently in 2023. A small <Term id="draftModel">draft model</Term> proposes k
              tokens. The large target model checks all k at once. It accepts a token x with probability min(1, p(x) /
              q(x)), where p is the target's probability and q the draft's. At the first rejection, it draws a
              replacement from what is left of p after removing q. The tokens that come out follow the target's
              probabilities exactly. Leviathan's team measured 2 to 3 times the speed on T5-XXL, and Chen's team 2 to 2.5
              times on Chinchilla 70B.
            </>
          }
          ja={
            <>
              デコードの1回の計算は重みの読み込みで時間が決まるので、大きなモデルは、1トークン分とほぼ同じコストで、いくつものトークンを1回で評価できるはずです。
              <Term id="speculativeDecoding">投機的デコーディング</Term>
              は、この性質を使います。2022年にGoogleのYaniv Leviathan、Matan Kalman、Yossi
              Matiasが発表し、2023年にはDeepMindのCharlie
              Chenらも、それとは別に発表しました。小さな
              <Term id="draftModel">ドラフトモデル</Term>
              がk個のトークンを提案し、大きなターゲットモデルがk個をまとめて確かめます。ターゲットの確率をp、ドラフトの確率をqとすると、トークンxを確率
              min(1, p(x) / q(x))
              で受け入れます。最初に却下が出た時点で、pからqを取り除いた残りの確率から、代わりのトークンをサンプリングします。こうして出てくるトークンは、ターゲットの確率に正確に従います。Leviathanらは、T5-XXLで2〜3倍、Chenらは、Chinchilla
              70Bで2〜2.5倍速くなったと報告しています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Speculative decoding on a toy language", ja: "小さな言語で投機的デコーディング" }}
        hint={{
          en: "Press Draft and check a few times, then read the table. Why is a token sometimes rejected when q is bigger than p? Then run 20,000 steps with the far draft. Does the first token still follow the target? What does a poor draft cost you?",
          ja: "「提案して確かめる」を何回か押して、表を読みましょう。qがpより大きいトークンが、ときどき却下されるのはなぜでしょうか？次に、遠いドラフトで2万回実行します。最初のトークンは、それでもターゲットに従っていますか？質の悪いドラフトでは、何を失うのでしょうか？",
        }}
      >
        <SpeculativeStage />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en="The made-up language here has six tokens, and both models are tables of next-token probabilities. Real drafts are smaller language models. Leviathan's team paired T5-XXL, which has 11 billion parameters, with T5-small, which has 77 million, and Chen's team trained a 4-billion-parameter draft for Chinchilla 70B. The acceptance rule is the same, and so is the guarantee. Speculative decoding changes the speed, never the answer's probabilities."
            ja="ここで使った言語は、トークンが6つしかない架空のものです。また、2つのモデルはどちらも、次のトークンの確率を並べた表です。実際のドラフトは、ターゲットより小さな言語モデルです。Leviathanらは110億パラメータのT5-XXLに7,700万パラメータのT5-smallを組み合わせ、Chenらは、Chinchilla 70Bのために40億パラメータのドラフトを学習しました。受け入れの規則と、そこから得られる保証はこの例と同じです。つまり、投機的デコーディングが変えるのは速さだけで、答えの確率は変えません。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
