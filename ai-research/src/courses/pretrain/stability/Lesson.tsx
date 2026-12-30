import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T, useT, type Bi } from "../../../i18n";
import { BreakRun } from "./BreakRun";
import { ClipVector } from "./ClipVector";
import "./Lesson.css";
import { ReadLogs } from "./ReadLogs";

type Cell = string | Bi;
type Row = { name: Bi; fp32: Cell; fp16: Cell; bf16: Cell };
const show = (t: (b: Bi) => string, c: Cell) => (typeof c === "string" ? c : t(c));
const FORMATS: readonly Row[] = [
  { name: { en: "Bits for sign, exponent, digits", ja: "符号、指数、桁のビット数" }, fp32: "1 · 8 · 23", fp16: "1 · 5 · 10", bf16: "1 · 8 · 7" },
  { name: { en: "Largest number", ja: "最大の数" }, fp32: "≈ 3.4 × 10³⁸", fp16: "65,504", bf16: "≈ 3.4 × 10³⁸" },
  { name: { en: "Smallest number above 0", ja: "0より大きい最小の数" }, fp32: "≈ 1.4 × 10⁻⁴⁵", fp16: "≈ 6.0 × 10⁻⁸", bf16: "≈ 9.2 × 10⁻⁴¹" },
  { name: { en: "Decimal digits kept", ja: "保持される10進数の桁" }, fp32: "≈ 7", fp16: "≈ 3", bf16: { en: "≈ 2 to 3", ja: "≈ 2〜3" } },
];

function Formats() {
  const t = useT();
  return (
    <div className="st-table-scroll">
      <table className="st-table">
        <thead>
          <tr>
            <th>{t({ en: "Format", ja: "形式" })}</th>
            <th>fp32</th>
            <th>fp16</th>
            <th>bf16</th>
          </tr>
        </thead>
        <tbody>
          {FORMATS.map((r) => (
            <tr key={r.name.en}>
              <th scope="row">{t(r.name)}</th>
              <td>{show(t, r.fp32)}</td>
              <td>{show(t, r.fp16)}</td>
              <td>{show(t, r.bf16)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function StabilityLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="When a run breaks" ja="学習が壊れるとき" />
      </h2>
      <p>
        <T
          en={
            <>
              On the <a href="#pretrain/training">training page</a>, the small model learned in a second. A large run takes
              weeks. For example, OPT-175B, a model with 175 billion parameters that Meta released in 2022, ran for about two months. Partway
              through, the loss can jump up: a <Term id="lossSpike">loss spike</Term>. Many come back down by themselves. Others
              do not, and the run reaches <Term id="divergence">divergence</Term>: the loss climbs and stays high, or becomes{" "}
              <Term id="nan">NaN</Term>, a value that is not a number and turns every later result into NaN as well. Then the
              only way forward is to go back to a <Term id="checkpoint">checkpoint</Term> saved before the trouble, change something,
              and continue.
            </>
          }
          ja={
            <>
              <a href="#pretrain/training">学習のページ</a>
              では、小さなモデルが1秒で学習しました。しかし、大きな学習には何週間もかかります。たとえば、Metaが2022年に公開した、パラメータが1750億個あるOPT-175Bは、約2か月かかりました。その途中で、損失が急に跳ね上がることがあります。これが
              <Term id="lossSpike">損失スパイク</Term>
              です。多くは自然に下がって元に戻りますが、戻らないものもあり、そうなると学習は
              <Term id="divergence">発散</Term>
              します。損失が上がったまま下がらなくなるか、
              <Term id="nan">NaN（非数）</Term>
              になるのです。NaNは数ではない値で、一度NaNが混じると、それ以降の計算結果もすべてNaNになります。こうなったら、問題が起きる前に保存した
              <Term id="checkpoint">チェックポイント</Term>
              に戻り、何かを変えてから続けるしかありません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Engineers watch one number to see trouble coming: the <Term id="gradientNorm">gradient norm</Term>, the length of
              the whole <Term id="gradient">gradient</Term> taken as one long arrow. It is the square root of the sum of the
              squares of all its numbers. Most recipes cap that length with <Term id="gradientClipping">gradient clipping</Term>.
              When the gradient is longer than a limit, often 1, it is shrunk to that length before the update. But clipping does
              not stop everything. For example, PaLM, a model with 540 billion parameters that Google announced in 2022, saw its loss spike about 20
              times with clipping on.
            </>
          }
          ja={
            <>
              エンジニアは、問題の前ぶれをつかむために、ある1つの数を見ています。
              <Term id="gradient">勾配</Term>
              全体を1本の長い矢印とみなしたときの長さ、つまり
              <Term id="gradientNorm">勾配ノルム</Term>
              です。勾配のすべての数を2乗して足し、その平方根を取ったものです。多くの学習手順では、
              <Term id="gradientClipping">勾配クリッピング</Term>
              でこの長さに上限を設けます。勾配が上限（1にすることが多い）より長ければ、更新の前にその長さまで縮めるのです。ただし、クリッピングですべてを防げるわけではありません。Googleが2022年に発表した、パラメータが5400億個あるPaLMでは、クリッピングを使っていても、損失スパイクが約20回起きました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The setting that matters most is the <Term id="learningRate">learning rate</Term>. In 2023, Mitchell Wortsman and colleagues at
              Google DeepMind showed that small models break in the same ways as large ones once the learning rate is high
              enough, so the problem can be studied at the price of small runs. Below, push the learning rate of the letter model
              from the training page until it breaks, then try to fix it with <Term id="warmup">warmup</Term>. The model has one
              hidden layer of 64 <Term id="neuron">neurons</Term> that use <Term id="relu">ReLU</Term>, which outputs 0 whenever
              its sum is negative. A neuron fires when its output is above 0.
            </>
          }
          ja={
            <>
              いちばん影響が大きい設定は
              <Term id="learningRate">学習率</Term>
              です。2023年、Google DeepMindのMitchell Wortsmanらは、学習率を十分に高くすると、小さなモデルも大きなモデルと同じように壊れることを示しました。そのため、この問題は小さな学習の費用で調べられます。下のステージでは、学習のページの文字モデルの学習率を、壊れるまで上げてみましょう。それから、
              <Term id="warmup">ウォームアップ</Term>
              で直せるか試します。このモデルには、64個の
              <Term id="neuron">ニューロン</Term>
              が並んだ隠れ層が1つあり、各ニューロンは
              <Term id="relu">ReLU</Term>
              を使います。ReLUは、合計が負なら0を出力します。出力が0より大きいとき、そのニューロンは発火しているといいます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Push the learning rate until it breaks", ja: "壊れるまで学習率を上げる" }}
        hint={{
          en: "Raise the peak learning rate one notch at a time and train each time. At which rate does a start break for the first time? Keep that rate and try 100, then 300 warmup steps. Then try 0.5. What is the only fix left?",
          ja: "最大の学習率を1段階ずつ上げて、そのたびに学習させましょう。壊れる初期値が初めて出るのは、どの学習率でしょうか？その学習率のまま、ウォームアップを100ステップ、次に300ステップにしてみます。最後に0.5を試しましょう。残された直し方は何でしょうか？",
        }}
      >
        <BreakRun />
      </Stage>
      <p>
        <T
          en={
            <>
              In a run that broke here, all or nearly all of the neurons stopped firing. The first large steps pushed their sums
              below 0 for every input. A ReLU that never fires gets no gradient for its own weights. Once all 64 are silent, no gradient
              reaches the first layer at all, so nothing can bring them back, and the model can only learn how often each letter
              appears. Large transformers break in other ways, which the next sections show. But the first cures to try are the same. Restart from a checkpoint saved before the break, then lower the peak or lengthen the warmup, as you just did. Near the
              edge, the same settings break one start and spare another, so one lucky run proves little.
            </>
          }
          ja={
            <>
              ここで壊れた学習では、すべて、またはほぼすべてのニューロンが発火しなくなっています。最初の何回かの大きな更新によって、どの入力に対しても、それらのニューロンの合計が0より小さくなったのです。一度も発火しないReLUには、自分の重みへの勾配が届きません。64個すべてが発火しなくなると、最初の層には勾配がまったく届かなくなり、ニューロンが再び発火することはもうありません。その結果、モデルは各文字がどれくらいよく出るかしか学べなくなります。大きなTransformerは別の形で壊れます。その様子は次の節で見ますが、まず試す直し方は同じです。壊れる前のチェックポイントから再開し、いま試したように、最大値を下げるかウォームアップを長くします。限界の近くでは、同じ設定でも壊れる初期値と壊れない初期値があるので、1回うまくいっただけでは、ほとんど何もわかりません。
            </>
          }
        />
      </p>

      <h2>
        <T en="Cap the length, keep the direction" ja="長さを抑え、向きは保持する" />
      </h2>
      <p>
        <T
          en={
            <>
              Clipping was on in every run above, at length 1, but it did not save them. AdamW divides the step of each weight by
              the recent size of that weight's gradients, so a long gradient alone does not make a long step. Clipping guards
              against a rare, huge gradient, but it does not fix a learning rate that is too high.
            </>
          }
          ja={
            <>
              上の学習では、どれも長さ1でクリッピングしていましたが、壊れるのは防げませんでした。AdamWは、各重みのステップ幅を、その重みの最近の勾配の大きさで割ります。そのため、勾配が長いというだけでは、ステップ幅は大きくなりません。クリッピングが防ぐのはたまに来る巨大な勾配であって、高すぎる学習率を直すものではありません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Clipping began with <Term id="rnn">recurrent neural networks</Term>, which often suffered an{" "}
              <Term id="explodingGradient">exploding gradient</Term>. Tomas Mikolov capped each number of the gradient on its
              own, which is called clipping by value. In 2013, Razvan Pascanu, Tomas Mikolov, and Yoshua Bengio rescaled the whole
              gradient instead, which keeps it pointing the same way. They also noted that the two behave alike in practice. GPT-3 and
              LLaMA clip the whole gradient at length 1.0. OPT-175B lowered its limit from 1.0 to 0.3 to steady its run.
            </>
          }
          ja={
            <>
              クリッピングは、
              <Term id="rnn">再帰型ニューラルネットワーク（RNN）</Term>
              から始まりました。RNNでは、
              <Term id="explodingGradient">勾配爆発</Term>
              がよく起きたからです。Tomas
              Mikolovは、勾配の数を1つずつ別々に切り詰めました。これを値によるクリッピングと呼びます。2013年、Razvan Pascanu、Tomas
              Mikolov、Yoshua
              Bengioは、代わりに勾配全体を縮める方法を使いました。こうすると勾配の向きが保持されます。ただし彼らは、実際には2つの方法がほぼ同じように働くとも書いています。GPT-3とLLaMAは、勾配全体を長さ1.0でクリッピングしています。OPT-175Bは、学習を安定させるために、上限を1.0から0.3に下げました。
            </>
          }
        />
      </p>
      <Formula
        tex="g \leftarrow g \cdot \min\!\left(1, \frac{c}{\lVert g \rVert}\right)"
        say={{
          en: "Multiply the gradient by the limit over its length, but never by more than 1. A short gradient is left alone, and a long one is shrunk to length c.",
          ja: "勾配に、上限を勾配の長さで割った値を掛けます。ただし、掛ける値は1を超えません。短い勾配はそのままで、長い勾配は長さcまで縮みます。",
        }}
        parts={[
          { tex: "g", means: { en: "the gradient, with one number per weight", ja: "勾配。重み1つにつき1つの数がある" } },
          { tex: "\\lVert g \\rVert", means: { en: "its length, the gradient norm", ja: "勾配の長さ、つまり勾配ノルム" } },
          { tex: "c", means: { en: "the largest length allowed, often 1", ja: "許す長さの上限。1にすることが多い" } },
        ]}
      />
      <Stage
        title={{ en: "Clip a gradient", ja: "勾配をクリップする" }}
        hint={{
          en: "Drag the tip of the gradient to (3.5, 0.5) with the limit at 1.5. How far does each method turn the arrow? Then find a gradient that is longer than the limit, but that clipping by value does not change at all.",
          ja: "上限を1.5にして、勾配の先端を (3.5, 0.5) までドラッグしましょう。それぞれの方法で、矢印の向きはどれだけ変わるでしょうか？次に、上限より長いのに、値によるクリッピングではまったく変わらない勾配を探してみましょう。",
        }}
      >
        <ClipVector />
      </Stage>
      <p>
        <T
          en={
            <>
              A model has billions of weights, so its gradient has billions of numbers. Each one can be tiny while the length
              is huge. In PyTorch, <code>torch.nn.utils.clip_grad_norm_</code> clips by norm and returns the length before
              clipping, which is the number most training logs record.
            </>
          }
          ja={
            <>
              モデルには何十億もの重みがあるので、勾配にも何十億もの数があります。1つ1つの数は小さくても、全体の長さは大きくなりえます。PyTorchでは、
              <code>torch.nn.utils.clip_grad_norm_</code>
              がノルムによるクリッピングを行い、クリッピング前の長さを返します。学習の記録にふつう書き出されるのは、この数です。
            </>
          }
        />
      </p>

      <h2>
        <T en="Numbers that grow too large" ja="大きくなりすぎる数" />
      </h2>
      <p>
        <T
          en={
            <>
              Many breaks start with numbers inside the network that grow step after step. One guard is{" "}
              <Term id="weightInitialization">weight initialization</Term>. GPT-2 starts the weights of each layer that adds into
              the <Term id="residualStream">residual stream</Term> at <Tex tex="1/\sqrt{N}" /> of the usual size, where{" "}
              <Tex tex="N" /> is the number of those layers, so the sum does not grow with depth. Attention is another place. In
              2023, a Google team scaled a transformer for images to 22 billion parameters. On the way, models of about 8 billion
              diverged after a few thousand steps. Their attention <Term id="logit">logits</Term> grew so large that each token put almost
              all its attention on a single token. The fix was <Term id="qkNorm">QK-norm</Term>: apply{" "}
              <Term id="layerNorm">layer normalization</Term> to the <Term id="query">queries</Term> and the{" "}
              <Term id="key">keys</Term> before they are compared.
            </>
          }
          ja={
            <>
              壊れる原因の多くは、ネットワークの中の数がステップごとに大きくなっていくことです。その備えの1つが
              <Term id="weightInitialization">重みの初期化</Term>
              です。GPT-2は、
              <Term id="residualStream">残差ストリーム</Term>
              に足し込む層の重みを、ふつうの大きさの
              <Tex tex="1/\sqrt{N}" />
              から始めます。<Tex tex="N" />
              はそうした層の数で、こうすると、層を深くしても合計が大きくなりません。数が大きくなりやすいもう1つの場所が、アテンションです。2023年、画像を扱うTransformerを220億パラメータまで大きくしていたGoogleのチームは、約80億パラメータのモデルが数千ステップで発散することに気づきました。アテンションの
              <Term id="logit">ロジット</Term>
              が大きくなりすぎて、各トークンが、たった1つのトークンにほぼすべての注意を向けるようになったのです。直し方は
              <Term id="qkNorm">QK正規化</Term>
              でした。
              <Term id="query">クエリ</Term>
              と
              <Term id="key">キー</Term>
              を比べる前に、それぞれに
              <Term id="layerNorm">レイヤー正規化</Term>
              をかけるのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Where a large number breaks depends on how it is stored. Most runs use{" "}
              <Term id="mixedPrecision">mixed-precision training</Term>, so most arithmetic happens in 16-bit{" "}
              <Term id="floatingPoint">floating-point numbers</Term>. There are two 16-bit formats, and they split their bits
              differently between the exponent, which sets the range, and the digits.
            </>
          }
          ja={
            <>
              数がどこまで大きくなると壊れるかは、その数の保存形式で決まります。大半の学習は
              <Term id="mixedPrecision">混合精度学習</Term>
              で行うので、計算のほとんどは16ビットの
              <Term id="floatingPoint">浮動小数点数</Term>
              で行います。16ビットの形式は2つあり、範囲を決める指数と、桁とに、ビットを違う割合で振り分けています。
            </>
          }
        />
      </p>
      <Formats />
      <p>
        <T
          en={
            <>
              In <Term id="fp16">fp16</Term>, a value above 65,504 is an <Term id="overflow">overflow</Term>. It becomes
              infinity, and infinity minus infinity, or infinity times 0, is NaN. Small numbers fail the other way: a gradient
              below about <Tex tex="6 \times 10^{-8}" /> becomes 0. So training in fp16 multiplies the loss by a large number
              to lift small gradients into range, and divides it out before the update. This is called loss scaling. OPT-175B trained
              this way, and its team saw divergence come at the same time as the loss scale fell to 0. <Term id="bf16">bf16</Term>{" "}
              keeps the 8 exponent bits of fp32, so it reaches as far, at the cost of digits. Llama 3 405B trained in bf16.
            </>
          }
          ja={
            <>
              <Term id="fp16">fp16</Term>
              では、65,504を超える値は
              <Term id="overflow">オーバーフロー</Term>
              します。値は無限大になり、無限大から無限大を引いたり、無限大に0を掛けたりすると、NaNになります。小さな数は逆向きに壊れます。約
              <Tex tex="6 \times 10^{-8}" />
              より小さな勾配は、0になってしまうのです。そこでfp16の学習では、損失に大きな数を掛けて小さな勾配を表せる範囲まで持ち上げ、更新の前にその数で割り戻します。これを損失スケーリングと呼びます。OPT-175Bはこの方法で学習しました。そのチームは、損失のスケールが0まで落ちるのと同時に発散が起きることに気づきました。一方、
              <Term id="bf16">bf16</Term>
              はfp32の8ビットの指数をそのまま保持しているので、桁は少ないものの、同じ範囲まで表せます。Llama 3 405Bはbf16で学習しました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["ariane-501-fragment"]} />

      <h2>
        <T en="Read the logs" ja="学習の記録を読む" />
      </h2>
      <p>
        <T
          en={
            <>
              A large run writes a log at every step, and a person on call reads it. The charts that matter are the training and
              validation loss, the gradient norm, and the largest activation, meaning the largest number any layer passes to the
              next. Each failure leaves its own pattern across them. A validation loss that rises while the training loss falls
              is <Term id="overfitting">overfitting</Term>, which is not a stability problem at all. The five logs below are made
              up, drawn from formulas so that each pattern is easy to see. Real logs are noisier, and two problems can happen at
              once.
            </>
          }
          ja={
            <>
              大きな学習は、ステップごとに記録を書き出し、当番の人がそれを読みます。大事なグラフは、学習データと検証データでの損失、勾配ノルム、そして活性化の最大値です。活性化の最大値とは、どこかの層が次の層に渡す数のうち、いちばん大きなもののことです。故障の種類ごとに、これらのグラフには独特の形が現れます。学習データの損失が下がっているのに検証データの損失が上がるなら、それは
              <Term id="overfitting">過学習</Term>
              で、安定性の問題ではありません。下の5つの記録は架空のもので、それぞれの形が見やすいように式から描いています。本物の記録はもっとノイズが多く、2つの問題が同時に起きることもあります。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="PaLM's team handled each spike by restarting from about 100 steps before it and skipping 200 to 500 batches. When they trained on the same batches from a different, earlier checkpoint, no spike came. So a spike needs particular data meeting a particular state of the weights. Bad data alone does not explain it."
            ja="PaLMのチームは、スパイクのたびに、その約100ステップ前から再開し、200〜500個のバッチを飛ばしました。ところが、同じバッチを別の、もっと前のチェックポイントから学習させると、スパイクは起きませんでした。つまりスパイクは、特定のデータと、重みの特定の状態が出会ったときに起きるもので、悪いデータだけでは説明できません。"
          />
        </p>
      </Callout>
      <Stage
        title={{ en: "Diagnose five runs", ja: "5つの学習を診断する" }}
        hint={{
          en: "Read each log and pick what happened. Two of them end in NaN. Which chart tells those two apart, and which of them gave you a warning first?",
          ja: "それぞれの記録を読んで、何が起きたかを選びましょう。2つの記録はNaNで終わります。その2つを見分けられるのはどのグラフで、先に警告を出していたのはどちらでしょうか？",
        }}
      >
        <ReadLogs />
      </Stage>
      <p>
        <T
          en={
            <>
              A stable run turns compute into lower loss. The <a href="#pretrain/scaling-laws">next page</a> asks how much lower
              loss each extra unit of compute buys.
            </>
          }
          ja={
            <>
              安定した学習は、計算量を損失の低下に変えてくれます。
              <a href="#pretrain/scaling-laws">次のページ</a>
              では、計算量を増やすごとに、損失がどれだけ下がるのかを考えます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
