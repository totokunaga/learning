import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/dl.css";
import { CurveLab } from "./CurveLab";
import "./Lesson.css";
import { NormAxis } from "./NormAxis";
import { SignalLab } from "./SignalLab";

export default function ActivationsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="The curve decides what gets through" ja="曲線の形で、何が通るかが決まる" />
      </h2>
      <p>
        <T
          en={
            <>
              In the backward pass, every layer multiplies the <Term id="gradient">gradient</Term> by the slope of its{" "}
              <Term id="activationFunction">activation function</Term>. So the shape of that curve matters. Early
              networks used S-shaped curves. The <Term id="sigmoid">sigmoid</Term> goes from 0 to 1, and tanh has the
              same shape but goes from -1 to 1. Both are flat at the ends. A neuron whose sum lands there is in{" "}
              <Term id="saturation">saturation</Term>, and it stops the gradient.
            </>
          }
          ja={
            <>
              後ろへ戻る計算では、層を通るたびに、<Term id="gradient">勾配</Term>に
              <Term id="activationFunction">活性化関数</Term>
              の傾きが掛けられます。そのため、曲線の形がとても重要になります。初期のネットワークでは、S字形の曲線が使われていました。
              <Term id="sigmoid">シグモイド</Term>
              は0から1までの値を取り、tanhは同じ形で-1から1までの値を取ります。どちらも両端が平らです。合計がそこに来たニューロンは
              <Term id="saturation">飽和</Term>
              した状態になり、勾配を止めてしまいます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <Term id="relu">ReLU</Term> fixed this for positive sums, because its slope there is always 1. It is also
              very cheap to compute. The cost is that a neuron whose sum is negative for every example gets no gradient
              at all, so it may never recover. <Term id="gelu">GELU</Term> is a smooth version that lets small negative
              sums through. BERT, from 2018, uses it. Many newer language models, such as LLaMA from 2023, use{" "}
              <Term id="swiglu">SwiGLU</Term>. It computes the layer twice with different weights, bends one copy with a
              smooth curve called Swish, and multiplies the two. One copy then works like a volume knob for the other.
            </>
          }
          ja={
            <>
              <Term id="relu">ReLU</Term>
              は、合計がプラスのときの傾きがいつも1なので、この問題を解決しました。しかも、計算がとても軽くて済みます。ただし、どの例でも合計がマイナスになるニューロンには勾配がまったく届かず、二度と働かなくなるおそれがあります。
              <Term id="gelu">GELU</Term>
              は、ReLUをなめらかにした曲線で、0に近いマイナスの合計も少し通します。2018年のBERTは、これを使っています。また、2023年のLLaMAなど、新しい言語モデルの多くは
              <Term id="swiglu">SwiGLU</Term>
              を使います。SwiGLUでは、違う重みで層を2回計算し、片方をSwishというなめらかな曲線に通してから、2つを掛け合わせます。すると、片方がもう片方の音量つまみのように働きます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Find where each curve blocks the gradient", ja: "曲線が勾配を止める場所を探す" }}
        hint={{
          en: "Drag the blue point. In the gray zone the slope is under 0.05. How large can the sum get before a sigmoid saturates? Then place the point at the best spot of each curve and compare what is left after 10 layers.",
          ja: "青い点をドラッグしましょう。灰色の範囲では、傾きが0.05未満です。シグモイドが飽和するのは、合計がどれくらい大きくなったときでしょうか？次に、それぞれの曲線でいちばんよい場所に点を置き、10層通ったあとに残る勾配を比べてみましょう。",
        }}
      >
        <CurveLab />
      </Stage>

      <h2>
        <T en="Start with weights of the right size" ja="重みを、ちょうどよい大きさから始める" />
      </h2>
      <p>
        <T
          en={
            <>
              The same trouble exists on the way forward. Each layer multiplies the signal by its weights. If the
              weights are a little too small, the signal shrinks at every layer and fades to nothing. If they are a
              little too large, it grows until the numbers overflow. On the way back, the same thing gives a{" "}
              <Term id="vanishingGradient">vanishing gradient</Term> or an{" "}
              <Term id="explodingGradient">exploding gradient</Term>.
            </>
          }
          ja={
            <>
              同じ問題は、前へ進むときにも起こります。信号には、層を通るたびに重みが掛けられます。重みが少しでも小さすぎると、信号は層ごとに弱くなり、やがて消えてしまいます。逆に大きすぎると、信号はどんどん大きくなり、数があふれてしまいます。後ろへ戻るときには、同じ理由で
              <Term id="vanishingGradient">勾配消失</Term>や<Term id="explodingGradient">勾配爆発</Term>が起こります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              So the random starting weights need a careful size. This is{" "}
              <Term id="weightInitialization">weight initialization</Term>. A neuron adds up <Tex tex="n" /> inputs, and
              the sum of <Tex tex="n" /> random numbers grows like <Tex tex="\sqrt{n}" />. Weights with a spread of{" "}
              <Tex tex="1/\sqrt{n}" /> cancel that growth. ReLU sets about half of the sums to 0, so it needs a bit
              more, <Tex tex="\sqrt{2}/\sqrt{n}" />. In the stage below, the scale is the numerator of that fraction. The
              stage also has a switch for <Term id="layerNorm">layer normalization</Term>, which the next section
              explains.
            </>
          }
          ja={
            <>
              そのため、ランダムに決める重みの初期値にも、ちょうどよい大きさが必要です。これを決めるのが
              <Term id="weightInitialization">重みの初期化</Term>
              です。ニューロンは <Tex tex="n" /> 個の入力を足し合わせますが、
              <Tex tex="n" /> 個のランダムな数の合計は <Tex tex="\sqrt{n}" />{" "}
              に比例して大きくなります。そこで、重みのばらつきを <Tex tex="1/\sqrt{n}" />{" "}
              にすると、この増え方をちょうど打ち消せます。ReLUは合計の約半分を0にしてしまうので、もう少し大きい{" "}
              <Tex tex="\sqrt{2}/\sqrt{n}" /> が必要です。次のステージの「大きさ」は、この分数の分子にあたります。また、このステージには、次の節で説明する
              <Term id="layerNorm">レイヤー正規化</Term>
              を切り替える選択肢もあります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Send signals through 30 random layers", ja: "30層のランダムな層に信号を流す" }}
        hint={{
          en: "Start with tanh. Find a scale that keeps both lines alive to the end. Does the same scale work for ReLU? Then turn on layer norm and move the scale to both ends. What changes?",
          ja: "まずはtanhです。2本の線がどちらも最後まで消えない大きさを探しましょう。同じ大きさで、ReLUもうまくいくでしょうか？次に、レイヤー正規化をオンにして、大きさを両端まで動かします。何が変わるでしょうか？",
        }}
      >
        <SignalLab />
      </Stage>
      <RealPhotos ids={["level-meter"]} />

      <h2>
        <T en="Fix the size again at every layer" ja="層ごとに、大きさを整え直す" />
      </h2>
      <p>
        <T
          en={
            <>
              Good starting weights only help at the start. Training changes them, and the sizes drift again.
              Normalization fixes them inside the network. Before the curve, it subtracts a mean from each value and
              divides the result by the standard deviation, which is the square root of the{" "}
              <Term id="variance">variance</Term>. Then two learned numbers may stretch and shift the result, so the
              network keeps its freedom.
            </>
          }
          ja={
            <>
              ただし、よい初期値が役に立つのは最初だけです。学習が進むと重みが変わり、大きさはまたずれていきます。そこで、ネットワークの中で大きさを整えるのが正規化です。曲線に通す前に、それぞれの値から平均を引き、
              <Term id="variance">分散</Term>
              の平方根である標準偏差で割ります。そのあと、学習で決まる2つの数を使って結果を伸ばしたりずらしたりできるので、ネットワークの自由度は保持されます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The question is which numbers to average. <Term id="batchNorm">Batch normalization</Term> takes one neuron
              and averages over all the examples in the <Term id="batch">batch</Term>.{" "}
              <Term id="layerNorm">Layer normalization</Term> takes one example and averages over all the neurons in the
              layer. <Term id="rmsNorm">RMSNorm</Term> does the same as layer normalization but skips the mean, which
              saves time.
            </>
          }
          ja={
            <>
              問題は、どの数について平均を取るかです。<Term id="batchNorm">バッチ正規化</Term>は、ニューロンを1つ決め、
              <Term id="batch">バッチ</Term>
              の中のすべての例について平均を取ります。<Term id="layerNorm">レイヤー正規化</Term>
              は、例を1つ決め、その層のすべてのニューロンについて平均を取ります。
              <Term id="rmsNorm">RMSNorm</Term>
              はレイヤー正規化とほぼ同じですが、平均を引く手順を省くので、その分速く計算できます。
            </>
          }
        />
      </p>
      <Formula
        tex="y_i = \gamma_i \, \frac{x_i - \mu}{\sigma} + \beta_i"
        say={{
          en: "Subtract the mean, divide by the standard deviation, then stretch and shift by two learned numbers.",
          ja: "平均を引き、標準偏差で割ってから、学習で決まる2つの数で伸ばしてずらします。",
        }}
        parts={[
          { tex: "x_i", means: { en: "the value of neuron i before", ja: "正規化する前の、i番目のニューロンの値" } },
          {
            tex: "\\mu, \\sigma",
            means: {
              en: "the mean and the standard deviation of the group",
              ja: "いっしょに計算するグループの平均と標準偏差",
            },
          },
          {
            tex: "\\gamma_i, \\beta_i",
            means: { en: "the learned stretch and shift", ja: "学習で決まる、伸ばす量とずらす量" },
          },
          { tex: "y_i", means: { en: "the value after", ja: "正規化したあとの値" } },
        ]}
      />
      <Stage
        title={{ en: "Which numbers share an average?", ja: "どの数がいっしょに平均されるか" }}
        hint={{
          en: "Each row is an example and each column is a neuron. Pick a cell and see which numbers it is compared with. Then make one example ten times larger. With which method do the other examples change?",
          ja: "1行が1つの例、1列が1つのニューロンです。マスを選び、どの数と比べられるかを見てみましょう。次に、1つの例を10倍にします。ほかの例の結果まで変わってしまうのは、どの方法でしょうか？",
        }}
      >
        <NormAxis />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en="Language models use layer normalization or RMSNorm. When a model writes text for one person, the batch may hold a single example, and there is nothing to average over. Sentences also have different lengths. Averaging inside one example avoids both problems. Batch normalization has one more catch. After training it must switch to averages saved during training, so the model behaves differently in the two modes."
            ja="言語モデルでは、レイヤー正規化かRMSNormが使われます。モデルが1人のために文章を書くときは、バッチに例が1つしかないことがあり、それでは平均を取る対象がありません。また、文の長さもまちまちです。1つの例の中だけで平均を取れば、どちらの問題も起こりません。さらに、バッチ正規化にはもう1つ注意点があります。学習が終わったら、学習中に記録しておいた平均に切り替える必要があるので、学習中とそのあとでモデルのふるまいが変わってしまうのです。"
          />
        </p>
      </Callout>

      <h2>
        <T en="The last curve: softmax" ja="最後の曲線：ソフトマックス" />
      </h2>
      <p>
        <T
          en={
            <>
              Most curves work on one number at a time. The last layer of a classifier or a language model needs one
              that looks at all of its scores together, because the answer should be a{" "}
              <Term id="probabilityDistribution">probability distribution</Term>. That is{" "}
              <Term id="softmax">softmax</Term>. It raises the number <Tex tex="e" />, about 2.718, to the power of each
              score, so every result is positive. Then it divides each by the total. The scores 2, 1, and 0 become about
              0.67, 0.24, and 0.09.
            </>
          }
          ja={
            <>
              ここまでの曲線は、どれも1つの数だけを見ていました。しかし、分類器や言語モデルの最後の層では、すべてのスコアをまとめて見る必要があります。答えが
              <Term id="probabilityDistribution">確率分布</Term>でなければならないからです。その役割を果たすのが
              <Term id="softmax">ソフトマックス</Term>
              です。まず、それぞれのスコアについて、<Tex tex="e" />
              （約2.718）のスコア乗を計算します。こうすると、結果は必ずプラスになります。次に、それぞれを全体の合計で割ります。たとえば、スコアが2、1、0なら、確率は約0.67、0.24、0.09になります。
            </>
          }
        />
      </p>
      <Formula
        tex="p_i = \frac{e^{s_i}}{\sum_j e^{s_j}}"
        say={{
          en: "Each probability is e to the power of its score, divided by the sum of that over all the scores.",
          ja: "それぞれの確率は、eのスコア乗を、すべてのスコアについてのeのスコア乗の合計で割ったものです。",
        }}
        parts={[
          { tex: "s_i", means: { en: "the score of option i", ja: "選択肢iのスコア" } },
          { tex: "\\sum_j", means: { en: "add up over every option", ja: "すべての選択肢について足し合わせる" } },
          { tex: "p_i", means: { en: "the probability of option i", ja: "選択肢iの確率" } },
        ]}
      />
    </MotionConfig>
  );
}
