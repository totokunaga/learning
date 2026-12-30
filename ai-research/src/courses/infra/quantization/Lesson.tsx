import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/infra.css";
import { BitsStage } from "./BitsStage";
import { FORMATS, gapAfterOne, type FormatId } from "./formats";
import "./Lesson.css";
import { OutlierStage } from "./OutlierStage";

const ROWS: readonly FormatId[] = ["fp32", "bf16", "fp16", "e4m3", "e5m2", "int8", "int4"];

/** A number as plain digits, or as a × 10ⁿ when it is very large or very small. */
function num(x: number) {
  if (x >= 1e6 || x < 1e-4) {
    const e = Math.floor(Math.log10(x));
    return (
      <>
        {(x / 10 ** e).toFixed(1)} × 10<sup>{e}</sup>
      </>
    );
  }
  if (x >= 1) return x.toLocaleString("en-US");
  return String(x).length <= 6 ? String(x) : String(Number(x.toPrecision(2)));
}

export default function QuantizationLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Fewer bits for each number" ja="1つの数に使うビットを減らす" />
      </h2>
      <p>
        <T
          en={
            <>
              <Term id="mixedPrecision">Mixed-precision training</Term>, from{" "}
              <a href="#infra/gpu-memory">GPU memory management</a>, already does most arithmetic in 16 bits instead of
              32. <Term id="quantization">Quantization</Term> goes further. It stores each <Term id="weight">weight</Term>{" "}
              in 8 or even 4 <Term id="bit">bits</Term>, by rounding it to the nearest point of a coarser grid. The main
              reason is speed. As <a href="#infra/inference">Inference optimization</a> showed, the{" "}
              <Term id="decodePhase">decode phase</Term> is <Term id="memoryBound">memory-bound</Term>, so its speed is set
              by the bytes of weights read for each token. Llama 3 70B has 140 GB of weights in 16 bits, which needs two
              80 GB H100s. In 4 bits they take about 36 GB, which fits on one, with room left for the{" "}
              <Term id="kvCache">KV cache</Term>.
            </>
          }
          ja={
            <>
              <a href="#infra/gpu-memory">GPUメモリの管理</a>
              のページで見た
              <Term id="mixedPrecision">混合精度学習</Term>
              では、計算のほとんどを32ビットではなく16ビットで行っていました。
              <Term id="quantization">量子化</Term>
              はさらに進んで、各
              <Term id="weight">重み</Term>
              を粗い目盛りのいちばん近い点に丸め、8
              <Term id="bit">ビット</Term>
              や、ときには4ビットで保存します。いちばんの理由は速さです。
              <a href="#infra/inference">推論の最適化</a>
              のページで見たように、
              <Term id="decodePhase">デコード段階</Term>
              は
              <Term id="memoryBound">メモリ律速</Term>
              なので、速さは1トークンごとに読む重みのバイト数で決まります。Llama 3
              70Bの重みは16ビットで140GBあり、80GBのH100が2台必要です。4ビットなら約36GBになるので1台に入り、
              <Term id="kvCache">KVキャッシュ</Term>
              を置く余裕も残ります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Most numbers in a network are <Term id="floatingPoint">floating-point numbers</Term>. Each one is stored as a
              sign, an exponent, and a mantissa, as in 1.25 × 2³. The exponent bits set the range, from the smallest
              number to the largest. The mantissa bits set how finely the numbers in between are spaced. The 32-bit
              format, fp32, comes from the IEEE 754 standard of 1985, and the 16-bit fp16 was added to it in 2008. fp16 has
              only 5 exponent bits, so nothing above 65,504 fits, and small <Term id="gradient">gradients</Term> round to 0.{" "}
              <Term id="bf16">bfloat16</Term>, designed at Google Brain, keeps the 8 exponent bits of fp32 and only 7
              mantissa bits. Google's TPUs, and NVIDIA's GPUs since the A100 of 2020, compute in it directly. In 2022,
              NVIDIA, Arm, and Intel proposed two 8-bit formats. E4M3 has more mantissa and is meant for weights and
              activations, the vectors one layer passes to the next. E5M2 has more range and is meant for gradients.
            </>
          }
          ja={
            <>
              ネットワークの中の数のほとんどは
              <Term id="floatingPoint">浮動小数点数</Term>
              です。1つの数を、1.25 × 2³
              のように、符号、指数、仮数の3つで保存します。指数のビットが、いちばん小さな数からいちばん大きな数までの範囲を決めます。仮数のビットは、その間の数がどれだけ細かく並ぶかを決めます。32ビットの形式fp32は1985年のIEEE
              754規格で定められ、16ビットのfp16は2008年にこの規格に加わりました。fp16の指数は5ビットしかないので、65,504より大きな数は入らず、小さな
              <Term id="gradient">勾配</Term>
              は0に丸められてしまいます。Google Brainが考えた
              <Term id="bf16">bfloat16</Term>
              は、fp32と同じ8ビットの指数を保持し、仮数を7ビットに減らした形式です。GoogleのTPUと、2020年のA100以降のNVIDIAのGPUは、この形式のまま計算できます。2022年には、NVIDIA、Arm、Intelが2つの8ビット形式を提案しました。仮数の多いE4M3は、重みと活性化（ある層から次の層へ渡すベクトル）のためのものです。一方、範囲の広いE5M2は勾配のためのものです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Integer formats such as INT8 and INT4 have no exponent. Their values are evenly spaced whole numbers, from
              −128 to 127 or from −8 to 7, so a stored integer means something only together with a scale, the subject
              of the next section. Hardware for integer arithmetic is cheap to build. Google's first TPU, in use from 2015, ran
              networks on 65,536 units that multiply and add 8-bit integers. The <Term id="tensorCore">Tensor Cores</Term>{" "}
              of an H100 do 1,979 trillion 8-bit operations per second, twice their rate in bf16.
            </>
          }
          ja={
            <>
              INT8やINT4のような整数の形式には、指数がありません。値は等間隔に並んだ整数で、−128から127まで、あるいは−8から7までです。そのため、保存した整数は、次の節で説明するスケールと組み合わせて、はじめて意味を持ちます。整数の演算器は安く作れます。2015年から使われたGoogleの最初のTPUは、8ビットの整数を掛けて足す65,536個のユニットでネットワークを動かしました。H100の
              <Term id="tensorCore">Tensorコア</Term>
              は、8ビットの演算を1秒に1,979兆回行います。bf16の2倍の速さです。
            </>
          }
        />
      </p>
      <div className="ix-scroll">
        <table className="ix-table">
          <thead>
            <tr>
              <th>
                <T en="Format" ja="形式" />
              </th>
              <th>
                <T en="Bits" ja="ビット数" />
              </th>
              <th>
                <T en="Exponent bits" ja="指数のビット" />
              </th>
              <th>
                <T en="Mantissa bits" ja="仮数のビット" />
              </th>
              <th>
                <T en="Largest value" ja="最大の値" />
              </th>
              <th>
                <T en="Gap after 1" ja="1の次の値との差" />
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((id) => {
              const f = FORMATS[id];
              return (
                <tr key={id}>
                  <th>{f.name}</th>
                  <td>{f.bits}</td>
                  <td>{f.exp || "–"}</td>
                  <td>{f.exp ? f.man : "–"}</td>
                  <td>{num(f.max)}</td>
                  <td>{num(gapAfterOne(f))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="ix-note">
        <T
          en="The gap after 1 is how far apart neighboring values are near 1. The smaller it is, the more precise the format. The integer rows count in whole steps before any scale is applied."
          ja="「1の次の値との差」は、1の近くで隣り合う値がどれだけ離れているかです。小さいほど精度の高い形式です。整数の行は、スケールを掛ける前の、1刻みの値です。"
        />
      </p>

      <h2>
        <T en="Scale and zero point" ja="スケールとゼロ点" />
      </h2>
      <p>
        <T
          en={
            <>
              To store weights as integers, pick a <Term id="quantizationScale">scale</Term> s, the real size of one
              integer step. A weight w is stored as the integer q = round(w / s) and read back as s × q. The simplest
              choice is symmetric. With b bits, the largest weight sets the scale, s = max |w| / (2<sup>b−1</sup> − 1), so
              it lands exactly on the top integer and no weight falls outside. A row of weights then needs one 16-bit
              scale besides its integers.
            </>
          }
          ja={
            <>
              重みを整数で保存するには、まず
              <Term id="quantizationScale">スケール</Term>
              sを決めます。整数の1刻みが、実際にはどれだけの大きさかを表す値です。重みwは整数 q = round(w / s)
              として保存し、s × q として読み戻します。いちばん簡単なのは対称な方式です。bビットなら、いちばん大きな重みでスケールを決めて
              s = max |w| / (2<sup>b−1</sup> − 1)
              とします。こうすると、いちばん大きな重みがちょうど最大の整数に乗り、範囲からはみ出す重みはありません。重みの1行には、整数のほかに16ビットのスケールが1つ要るだけです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Some numbers are lopsided, such as the outputs of a <Term id="relu">ReLU</Term>, which are never negative. A
              symmetric grid wastes its negative half on them. A <Term id="zeroPoint">zero point</Term> z fixes this. It is
              the integer that stands for 0, so q = round(w / s) + z, and the integers from 0 to 2<sup>b</sup> − 1 can
              cover the range from the smallest value to the largest. Because z must be a whole number, each end can be
              off by up to half a step. Benoit Jacob and his colleagues at Google
              described this scheme in 2018, to run networks on phones with integer arithmetic only. Reading a number
              back takes one line:
            </>
          }
          ja={
            <>
              <Term id="relu">ReLU</Term>
              の出力のように、決して負にならない、偏った数もあります。対称な目盛りでは、負の側の半分が無駄になります。そこで使うのが
              <Term id="zeroPoint">ゼロ点</Term>
              zです。0を表す整数のことで、q = round(w / s) + z とします。こうすると、0から 2<sup>b</sup> − 1
              までの整数で、いちばん小さな値からいちばん大きな値までの範囲を覆えます。ただし、zは整数でなければならないので、範囲の両端は最大で半段ずれることがあります。この方式は、2018年にGoogleのBenoit
              Jacobらが、整数の演算だけでスマートフォンの上でネットワークを動かすために示しました。数を読み戻すのは、次の1行です。
            </>
          }
        />
      </p>
      <Formula
        tex="r = s\,(q - z)"
        say={{
          en: "The real value r is the scale s times the stored integer q minus the zero point z.",
          ja: "実数の値rは、保存した整数qからゼロ点zを引き、スケールsを掛けたものです。",
        }}
        parts={[
          { tex: "r", means: { en: "the real value read back", ja: "読み戻した実数の値" } },
          { tex: "s", means: { en: "the scale, the size of one step", ja: "スケール（1刻みの大きさ）" } },
          { tex: "q", means: { en: "the stored integer", ja: "保存した整数" } },
          { tex: "z", means: { en: "the zero point, 0 when symmetric", ja: "ゼロ点（対称な方式では0）" } },
        ]}
      />
      <Stage
        title={{ en: "Round 256 real weights", ja: "本物の重み256個を丸める" }}
        hint={{
          en: "Start at 4 bits and switch between Original and Rounded. How far can any weight move? Lower to 2 bits. How many of the 256 become 0? Raise to 8 bits and read the average error. Then add a zero point. The smallest weight is −0.43, but the largest is only 0.28. How does the zero point use that?",
          ja: "4ビットから始めて、「元の値」と「丸めた値」を切り替えましょう。どの重みも、最大でどれだけ動くでしょうか？2ビットに下げると、256個のうちいくつが0になりますか？8ビットに上げて、平均の誤差を読みましょう。次にゼロ点を加えます。いちばん小さな重みは−0.43ですが、いちばん大きな重みは0.28しかありません。ゼロ点はこれをどう生かすでしょうか？",
        }}
      >
        <BitsStage />
      </Stage>
      <RealPhotos ids={["william-kahan"]} />

      <h2>
        <T en="One large value spoils the scale" ja="大きな値1つがスケールを狂わせる" />
      </h2>
      <p>
        <T
          en={
            <>
              When many numbers share one scale, the largest of them sets the step for all. In 2022, Tim Dettmers and his
              colleagues found that this is a real problem inside large language models. From about 6.7 billion{" "}
              <Term id="parameter">parameters</Term> on, a few dimensions of the hidden vectors, the{" "}
              <Term id="outlierFeature">outlier features</Term>, take values up to 20 times larger than the rest. At that
              size they counted about 150,000 such values per sequence, all in only 6 dimensions. Those dimensions are
              about 0.1% of a layer's inputs, yet setting them to 0 made the model's predictions far worse. Their method,
              LLM.int8(), multiplies those few dimensions in 16 bits and the other 99.9% in 8 bits.
            </>
          }
          ja={
            <>
              多くの数が1つのスケールを共有すると、その中でいちばん大きな数が、すべての数の刻みを決めてしまいます。2022年、Tim
              Dettmersらは、大規模言語モデルの中でこれが実際に問題になることを見つけました。約67億
              <Term id="parameter">パラメータ</Term>
              以上のモデルでは、隠れ層のベクトルのごく一部の次元、つまり
              <Term id="outlierFeature">外れ値特徴</Term>
              が、ほかの次元の最大20倍の値をとります。その大きさのモデルでは、こうした値が1系列あたり約15万個見つかりましたが、どれもわずか6つの次元に集まっていました。これらの次元は層への入力の約0.1%にすぎないのに、0にするとモデルの予測は大きく悪くなりました。Dettmersらの方法であるLLM.int8()は、この少数の次元だけを16ビットで掛け算し、残りの99.9%を8ビットで計算します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Outlier features are activations. Weights have fewer extreme values, but the arithmetic is the same, so the
              stage below uses weights. It shows 256 weights from a real column of GPT-2 small, with two large ones, 1.79 and
              −0.67. The other 254 all lie between −0.24 and 0.24. The usual fix is <Term id="groupQuantization">group-wise quantization</Term>.
              Each run of g weights, often 64 or 128, gets its own scale, so a large weight spoils only its own group.
              Each 16-bit scale adds 16 / g bits per weight: 0.25 bits for groups of 64, and 0.125 for groups of 128.
            </>
          }
          ja={
            <>
              外れ値特徴は、活性化に現れます。重みには極端な値は少ないものの、計算の仕組みは同じです。そこで、下のステージでは重みで試します。使うのはGPT-2
              smallの本物の1列から取った256個の重みで、1.79と−0.67という2つの大きな重みがあり、残りの254個はすべて−0.24から0.24の間にあります。よく使う対策は
              <Term id="groupQuantization">グループ単位の量子化</Term>
              です。g個（多くは64個か128個）の重みのまとまりごとに別のスケールを持たせるので、大きな重みが狂わせるのは自分のグループだけです。16ビットのスケール1つで、重み1つあたり
              16 / g ビット増えます。64個のグループなら0.25ビット、128個なら0.125ビットです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Two large weights among small ones", ja: "小さな重みの中の、2つの大きな重み" }}
        hint={{
          en: "Start with one scale for all 256, at 4 bits. How many weights become 0, and why? Switch to a scale per 64, then per 16. Which groups lose the most small weights? Then keep the outliers in 16 bits. Compare it with a scale per 64. Which gives the smaller error for the same bits per weight?",
          ja: "4ビット、256個全体で1つのスケールという設定から始めましょう。0になる重みはいくつで、それはなぜでしょうか？64個ごと、16個ごとのスケールに切り替えると、小さな重みをいちばん多く失うのはどのグループでしょうか？次に、外れ値を16ビットで保持します。64個ごとのスケールと比べると、重み1つあたりのビット数が同じとき、誤差が小さいのはどちらでしょうか？",
        }}
      >
        <OutlierStage />
      </Stage>

      <h2>
        <T en="After training, or during it" ja="学習のあとか、学習の途中か" />
      </h2>
      <p>
        <T
          en={
            <>
              <Term id="postTrainingQuantization">Post-training quantization</Term> rounds a finished model, using at most a
              few example inputs. Rounding each weight to its nearest point works well at 8 bits, but at 3 or 4 bits the
              errors add up. GPTQ, from 2022, rounds a layer's weights one column at a time and adjusts the weights not
              yet rounded to cancel the error so far. With 128 text samples as examples, it rounded OPT-175B and BLOOM-176B
              to 3 or 4 bits in about four GPU hours. At 4 bits, plain rounding made the{" "}
              <Term id="perplexity">perplexity</Term> of OPT-175B 2.2 points worse, while GPTQ lost only 0.03. AWQ, from
              2023, found that protecting about 1% of the weights, those multiplied by the largest activations, removes much of
              the error. It protects them by scaling those channels up before rounding. A channel is one dimension of a
              layer's input, together with the weights that multiply it.
            </>
          }
          ja={
            <>
              <Term id="postTrainingQuantization">学習後量子化</Term>
              は、学習を終えたモデルを丸める方法で、使うのは多くても少数の入力例だけです。各重みをいちばん近い点に丸めるだけでも8ビットならうまくいきますが、3ビットや4ビットでは誤差が積み重なります。2022年のGPTQは、層の重みを1列ずつ丸めながら、まだ丸めていない重みを調整して、それまでの誤差を打ち消します。入力例には128個の文章を使い、OPT-175BとBLOOM-176Bを約4
              GPU時間で3ビットや4ビットに丸めました。4ビットでは、単純に丸めただけだとOPT-175Bの
              <Term id="perplexity">パープレキシティ</Term>
              が2.2悪くなったのに対し、GPTQでは0.03しか悪くなりませんでした。2023年のAWQは、いちばん大きな活性化と掛け合わされる約1%の重みを守るだけで、誤差の多くが消えることを見つけました。AWQは、丸める前にそのチャネルを拡大することで、これらの重みを守ります。チャネルとは、層への入力の1つの次元と、それに掛かる重みをまとめたものです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <Term id="quantizationAwareTraining">Quantization-aware training</Term> rounds during training instead. The{" "}
              <Term id="forwardPass">forward pass</Term> uses the rounded weights, so the <Term id="loss">loss</Term> sees
              the rounding error. The weights themselves stay in full precision, so that small gradient steps can still
              move them. The model learns weights that still work after rounding. The price is more training, which the
              GPTQ authors call extremely expensive for models with billions of parameters.
            </>
          }
          ja={
            <>
              <Term id="quantizationAwareTraining">量子化を考慮した学習</Term>
              は、学習の途中で丸めます。
              <Term id="forwardPass">順伝播</Term>
              では丸めた重みを使うので、
              <Term id="loss">損失</Term>
              に丸めの誤差が反映されます。重みそのものは元の精度で保持するので、勾配による小さな更新でも重みを動かせます。こうしてモデルは、丸めたあとでもうまく働く重みを学びます。その代わり、学習が余分に必要です。GPTQの著者たちは、数十億のパラメータを持つモデルでは、これが非常に高くつくと述べています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Fine-tuning combines the two. <Term id="qlora">QLoRA</Term> stores a frozen model in 4 bits and trains small
              16-bit adapters on top. Its authors fine-tuned a 65-billion-parameter model on one 48 GB GPU.{" "}
              <a href="#align/peft">Parameter-efficient fine-tuning (LoRA, QLoRA)</a> shows how the adapters work.
            </>
          }
          ja={
            <>
              ファインチューニングでは、この2つを組み合わせます。
              <Term id="qlora">QLoRA</Term>
              は、凍結したモデルを4ビットで保存し、その上に16ビットの小さなアダプターをつけて学習します。著者たちは、650億パラメータのモデルを、48GBのGPU
              1台でファインチューニングしました。アダプターの仕組みは、
              <a href="#align/peft">パラメータ効率のよいファインチューニング（LoRA、QLoRA）</a>
              のページで説明しています。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en="What to quantize depends on what limits the speed. Decoding is limited by reading weights, so storing only the weights in 4 bits, and turning them back into 16 bits inside the matrix multiplication, speeds it up. Papers write this as W4A16: 4-bit weights, 16-bit activations. Prefill and training are limited by arithmetic, so both inputs of each multiplication must be 8-bit to use the faster 8-bit units, W8A8. The activations carry the outliers, which makes that harder. SmoothQuant, from 2022, divides each activation channel by a factor and multiplies the matching weights by the same factor. The product is unchanged, and the activation outliers shrink."
            ja="何を量子化するかは、何が速さを制限しているかで決まります。デコードは重みの読み込みで制限されるので、重みだけを4ビットで保存し、行列の積の中で16ビットに戻せば速くなります。論文ではこれをW4A16（重み4ビット、活性化16ビット）と書きます。プレフィルや学習は演算で制限されるので、速い8ビットのユニットを使うには、掛け算の両方の入力を8ビットにする必要があります（W8A8）。外れ値を持つのは活性化なので、W8A8はそのぶん難しくなります。2022年のSmoothQuantは、活性化の各チャネルをある係数で割り、対応する重みに同じ係数を掛けます。積は変わらず、活性化の外れ値は小さくなります。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
