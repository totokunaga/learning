import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/infra.css";
import { CheckpointStage } from "./CheckpointStage";
import "./Lesson.css";
import { MemoryCalc } from "./MemoryCalc";

export default function GpuMemoryLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Four kinds of numbers share the memory" ja="メモリを分け合う4種類の数" />
      </h2>
      <p>
        <T
          en={
            <>
              An H100 <Term id="gpu">GPU</Term> has 80 GB of <Term id="hbm">high-bandwidth memory</Term>, or HBM.
              Training fills it with four kinds of numbers. The <Term id="weight">weights</Term> are the model itself. The{" "}
              <Term id="gradient">gradients</Term> hold one number per weight, saying which way the loss goes. The{" "}
              <Term id="optimizerState">optimizer state</Term> is what the optimizer remembers from step to step: nothing
              for plain <Term id="stochasticGradientDescent">SGD</Term>, one number per weight for{" "}
              <Term id="momentum">momentum</Term>, and two for <Term id="adam">Adam</Term>. The fourth kind, the
              activations, are the values the layers compute from the input, so they depend on the data, not only on
              the model.
            </>
          }
          ja={
            <>
              H100という
              <Term id="gpu">GPU</Term>
              には、80GBの
              <Term id="hbm">広帯域メモリ</Term>
              （HBM）があります。学習を始めると、ここが4種類の数で埋まっていきます。
              <Term id="weight">重み</Term>
              はモデルそのものです。
              <Term id="gradient">勾配</Term>
              は重み1つにつき1つの数で、損失がどちらへ動くかを表します。
              <Term id="optimizerState">オプティマイザの状態</Term>
              は、オプティマイザがステップをまたいで覚えておくものです。ふつうの
              <Term id="stochasticGradientDescent">SGD</Term>
              なら何もなく、
              <Term id="momentum">モメンタム</Term>
              なら重み1つにつき1つ、
              <Term id="adam">Adam</Term>
              なら2つです。4種類目の活性化は、各層が入力から計算する値なので、モデルだけでなくデータによっても変わります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              With 32-bit numbers, each value takes 4 bytes, so one <Term id="parameter">parameter</Term> trained with
              Adam costs 4 + 4 + 8 = 16 bytes. Most large models now use{" "}
              <Term id="mixedPrecision">mixed-precision training</Term>, which Paulius Micikevicius and colleagues
              described in 2017. Weights and gradients are stored in 16 bits, today often as{" "}
              <Term id="bf16">bf16</Term>, and the optimizer keeps a 32-bit copy of the weights to update. The ZeRO paper
              from Microsoft, in 2019, adds it up: 2 + 2 bytes, plus 4 for the copy and 8 for Adam, which is 16 bytes
              again. So mixed precision speeds up the arithmetic and shrinks the activations, but not the rest. GPT-2
              with 1.5 billion parameters has 3 GB of 16-bit weights and needs 24 GB for all of it.
            </>
          }
          ja={
            <>
              32ビットの数なら、1つの値が4バイトなので、Adamで学習する
              <Term id="parameter">パラメータ</Term>
              1つには 4 + 4 + 8 = 16 バイトかかります。いまの大きなモデルの多くは、2017年にPaulius
              Micikeviciusらが発表した
              <Term id="mixedPrecision">混合精度学習</Term>
              を使っています。重みと勾配は16ビットで持ち（いまは
              <Term id="bf16">bfloat16（bf16）</Term>
              がよく使われます）、オプティマイザは更新用に32ビットの重みのコピーを保持します。2019年にMicrosoftが発表したZeROの論文は、この合計を出しています。2
              + 2 バイトに、コピーの4バイトとAdamの8バイトを足すと、やはり16バイトです。つまり混合精度は、計算を速くし、活性化を小さくしますが、ほかの部分は減らしません。15億パラメータのGPT-2なら、16ビットの重みは3GBでも、全部で24GBが必要です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In <a href="#dl/backprop">Forward propagation and backpropagation</a>, the backward pass needed values that the forward
              pass had computed. The memory that keeps them is <Term id="activationMemory">activation memory</Term>. Vijay
              Korthikanti and colleagues at NVIDIA counted it for one Transformer layer in 2022. With 16-bit values, write b
              for the sequences in a batch, s for the <Term id="token">tokens</Term> in each sequence, h for the width,
              and a for the number of <Term id="attentionHead">attention heads</Term>. Then it is about:
            </>
          }
          ja={
            <>
              <a href="#dl/backprop">順伝播と逆伝播</a>
              のページで見たように、バックワードパスには、順伝播で計算した値が必要です。それを保持するメモリが
              <Term id="activationMemory">活性化メモリ</Term>
              です。2022年には、NVIDIAのVijay
              Korthikantiらが、Transformerの1層が使うこのメモリの量を数えています。16ビットの値で、s個の
              <Term id="token">トークン</Term>
              からなる系列をb個まとめて扱い、幅をh、
              <Term id="attentionHead">アテンションヘッド</Term>
              の数をaとすると、だいたい次のようになります。
            </>
          }
        />
      </p>
      <Formula
        tex="M = s\,b\,h \left( 34 + \frac{5\,a\,s}{h} \right)"
        say={{
          en: "The bytes one layer keeps are s times b times h, times the sum of 34 and five a s over h.",
          ja: "1層が保持するバイト数は、s × b × h に、34 と 5as/h の和を掛けたものです。",
        }}
        parts={[
          { tex: "M", means: { en: "bytes kept by one layer for the backward pass", ja: "バックワードパスのために1層が保持するバイト数" } },
          { tex: "s,\\ b", means: { en: "tokens per sequence, and sequences per step", ja: "1系列のトークン数と、1ステップの系列数" } },
          { tex: "h,\\ a", means: { en: "the width of the layer, and the number of attention heads", ja: "層の幅と、アテンションヘッドの数" } },
          { tex: "5as/h", means: { en: "the tables of attention scores, which grow with the square of s", ja: "アテンションのスコアの表。sの2乗で増える" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              When the total is more than the GPU holds, the program stops with an{" "}
              <Term id="outOfMemory">out-of-memory error</Term>, or OOM. The formula leaves out the embedding and the
              output layer, and real programs also need some working space, so treat the numbers below as estimates.
            </>
          }
          ja={
            <>
              合計がGPUに入る量を超えると、プログラムは
              <Term id="outOfMemory">メモリ不足エラー</Term>
              （OOM）で止まります。この式は、埋め込み層と出力層を含みません。また、実際のプログラムには作業用のメモリも必要です。そのため、下の数は見積もりとして読んでください。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Fill one GPU", ja: "GPU 1台を埋める" }}
        hint={{
          en: "Start with GPT-2 124M on the RTX 4090. Which part is biggest? Double the tokens per sequence: why do the activations more than double? Then pick LLaMA 7B on an H100. Why does no batch fit with Adam, and what changes with plain SGD?",
          ja: "まず、RTX 4090でGPT-2 124Mを選びます。いちばん大きいのはどの部分でしょうか？1系列のトークン数を2倍にすると、活性化が2倍より大きく増えるのはなぜでしょうか？次に、H100でLLaMA 7Bを選びます。Adamではどのバッチでも収まらないのはなぜでしょうか？また、ふつうのSGDにすると何が変わりますか？",
        }}
      >
        <MemoryCalc />
      </Stage>
      <RealPhotos ids={["fiji-hbm"]} />

      <h2>
        <T en="Pay in compute to save memory" ja="計算を増やして、メモリを空ける" />
      </h2>
      <p>
        <T
          en={
            <>
              The activations are the one part you can shrink without changing the model or the batch.{" "}
              <Term id="gradientCheckpointing">Gradient checkpointing</Term>, described by Tianqi Chen and colleagues in
              2016, keeps the inputs of only some layers, the checkpoints. During the backward pass, it runs the forward
              pass again from the nearest checkpoint to get back what it threw away. With n layers and a checkpoint every
              √n layers, memory grows like √n instead of n, and the price is about one extra forward pass. A backward pass
              costs about twice a forward pass, so a training step gets up to a third slower.
            </>
          }
          ja={
            <>
              活性化は、モデルもバッチも変えずに減らせる唯一の部分です。2016年にTianqi
              Chenらが発表した
              <Term id="gradientCheckpointing">勾配チェックポインティング</Term>
              では、一部の層の入力だけを保持します。これをチェックポイントと呼びます。バックワードパスの途中で、いちばん近いチェックポイントから順伝播をやり直し、捨てた値を取り戻します。n層のネットワークで√n層ごとにチェックポイントを置くと、メモリはnではなく√nに比例して増えるだけになり、代わりに順伝播がおよそ1回分増えます。バックワードパスは順伝播の約2倍かかるので、学習の1ステップは最大で3分の1ほど遅くなります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Throw away, then compute again", ja: "捨てて、あとで計算し直す" }}
        hint={{
          en: "Play it with a checkpoint every 4 layers and watch which boxes stay filled. Then try k = 1 and k = 16. Why does neither save memory? Which k holds the fewest inputs, and how much time does it add?",
          ja: "4層ごとにチェックポイントを置いて再生し、どの箱が塗られたままになるかを見てください。次に、k = 1 と k = 16 を試します。どちらもメモリが減らないのはなぜでしょうか？同時に持つ入力がいちばん少なくなるkはいくつで、時間はどれだけ増えますか？",
        }}
      >
        <CheckpointStage />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Not every activation costs the same to recompute. Korthikanti and colleagues noticed that the tables of
                attention scores take the most memory but little arithmetic to rebuild, so they recompute only those.
                Together with a way of splitting the rest across GPUs, this cut activation memory to one fifth in their
                tests and removed over 90% of the extra time that recomputing whole layers costs. FlashAttention never
                stores the tables at all. Try the score tables switch in the calculator above.
              </>
            }
            ja={
              <>
                活性化の中には、計算し直しやすいものとそうでないものがあります。Korthikantiらは、アテンションのスコアの表がいちばんメモリを使うのに、作り直す計算は少ないことに気づきました。そこで、その表だけを計算し直すことにしました。残りの活性化を複数のGPUに分ける方法と組み合わせると、彼らの実験では活性化メモリが5分の1になり、層全体を計算し直す方法で増えていた時間の90%以上がなくなりました。FlashAttentionは、そもそも表を保存しません。上の計算機の「スコアの表」の切り替えで試してみましょう。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Closer to the arithmetic, smaller and faster" ja="演算に近いほど、小さく速い" />
      </h2>
      <p>
        <T
          en={
            <>
              HBM is not the only memory on a GPU. Inside each <Term id="streamingMultiprocessor">SM</Term> sit{" "}
              <Term id="register">registers</Term> for each <Term id="thread">thread</Term> and{" "}
              <Term id="sharedMemory">shared memory</Term> for each <Term id="threadBlock">thread block</Term>. They are
              thousands of times smaller than HBM and much faster. These are NVIDIA's figures for the H100:
            </>
          }
          ja={
            <>
              GPUのメモリはHBMだけではありません。それぞれの
              <Term id="streamingMultiprocessor">SM</Term>
              の中には、
              <Term id="thread">スレッド</Term>
              ごとの
              <Term id="register">レジスタ</Term>
              と、
              <Term id="threadBlock">スレッドブロック</Term>
              ごとの
              <Term id="sharedMemory">共有メモリ</Term>
              があります。どちらも大きさはHBMの何千分の1しかありませんが、ずっと高速です。H100についてのNVIDIAの数字は、次のとおりです。
            </>
          }
        />
      </p>
      <div className="ix-scroll">
        <table className="ix-table">
          <thead>
            <tr>
              <th>
                <T en="Memory" ja="メモリ" />
              </th>
              <th>
                <T en="Size on an H100" ja="H100での大きさ" />
              </th>
              <th>
                <T en="Shared by" ja="共有する範囲" />
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>
                <T en="Registers" ja="レジスタ" />
              </th>
              <td>
                <T en="256 KB per SM" ja="SMごとに256KB" />
              </td>
              <td>
                <T en="one thread" ja="1つのスレッド" />
              </td>
            </tr>
            <tr>
              <th>
                <T en="Shared memory" ja="共有メモリ" />
              </th>
              <td>
                <T en="up to 228 KB per SM" ja="SMごとに最大228KB" />
              </td>
              <td>
                <T en="one thread block" ja="1つのスレッドブロック" />
              </td>
            </tr>
            <tr>
              <th>
                <T en="L2 cache" ja="L2キャッシュ" />
              </th>
              <td>
                <T en="50 MB" ja="50MB" />
              </td>
              <td>
                <T en="all 132 SMs" ja="132個のSMすべて" />
              </td>
            </tr>
            <tr>
              <th>HBM</th>
              <td>
                <T en="80 GB, read at 3.35 TB/s" ja="80GB、読み出しは3.35TB/s" />
              </td>
              <td>
                <T en="all 132 SMs" ja="132個のSMすべて" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        <T
          en={
            <>
              The FlashAttention paper gives the gap for the older A100: about 19 TB/s for the memory inside the SMs and
              1.5 TB/s for HBM. So a fast kernel copies a tile of data from HBM into shared memory once and uses it many
              times before it moves on. That is how a matrix multiplication climbs to the roof in{" "}
              <a href="#infra/gpu-cuda">GPU architecture and CUDA programming</a>, and how FlashAttention avoids writing the score
              tables to HBM.
            </>
          }
          ja={
            <>
              FlashAttentionの論文は、1世代前のA100について、この差を数字で示しています。SMの中のメモリは約19TB/s、HBMは1.5TB/sです。そのため速いカーネルは、データのタイルをHBMから共有メモリに一度コピーし、次へ進む前に何度も使います。
              <a href="#infra/gpu-cuda">GPUの構造とCUDAプログラミング</a>
              のページで行列の積が屋根まで上がれたのも、FlashAttentionがスコアの表をHBMに書き出さずに済むのも、この仕組みのおかげです。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
