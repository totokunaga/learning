import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { CodeWalk, Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/dl.css";
import { BuildGraph } from "./BuildGraph";
import { FillTable } from "./FillTable";
import "./Lesson.css";
import { MINI_ENGINE } from "./miniEngine";
import { StepSize } from "./StepSize";

export default function AutodiffLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Three ways to get a slope" ja="傾きを求める3つの方法" />
      </h2>
      <p>
        <T
          en={
            <>
              On the last page you worked out every <Term id="gradient">gradient</Term> by hand. The calculation of a
              real model has billions of small steps, and researchers change its design every day. Nobody could write those gradients by hand
              each time. So a computer has to find the slopes of any program by itself. There are three ways to try.
            </>
          }
          ja={
            <>
              前のページでは、すべての<Term id="gradient">勾配</Term>
              を手で計算しました。しかし、実際のモデルの計算は何十億ものステップからなり、しかも研究者は毎日のように設計を変えます。そのたびに手で勾配を求めるのは、とても無理です。そこで、どんなプログラムの傾きでも、コンピュータが自分で求められるようにします。考えられる方法は3つあります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The first is <Term id="numericalDifferentiation">numerical differentiation</Term>. Nudge an input, run the
              program again, and see how far the output moved. It works on any program, but it needs one extra run per
              input, and the answer is never exact. The second is{" "}
              <Term id="symbolicDifferentiation">symbolic differentiation</Term>, which is what you do on paper. It is
              exact, but the new formula can become far longer than the first one, and a program with loops is not a
              single formula. The third is this page's topic.
            </>
          }
          ja={
            <>
              1つ目は<Term id="numericalDifferentiation">数値微分</Term>
              です。入力を少しだけずらしてプログラムをもう一度動かし、出力がどれだけ動いたかを見ます。どんなプログラムにも使えますが、入力1つにつき1回余分に動かす必要があり、答えも正確にはなりません。2つ目は
              <Term id="symbolicDifferentiation">記号微分</Term>
              で、紙の上で行う微分と同じ方法です。答えは正確ですが、できあがる式が元の式よりはるかに長くなることがあります。また、ループのあるプログラムは、1つの式では表せません。そして3つ目が、このページの主役です。
            </>
          }
        />
      </p>
      <Formula
        tex="f'(x) \approx \frac{f(x + h) - f(x)}{h}"
        say={{
          en: "Nudge the input by h, see how much the output changes, and divide by h.",
          ja: "入力をhだけずらし、出力がどれだけ変わったかを見て、hで割ります。",
        }}
        parts={[
          { tex: "f'(x)", means: { en: "the slope of f at x", ja: "xでのfの傾き" } },
          { tex: "h", means: { en: "the size of the nudge", ja: "ずらす量" } },
        ]}
      />
      <Stage
        title={{ en: "Try to measure a slope", ja: "傾きを測ってみる" }}
        hint={{
          en: "This measures the slope of sin(x) at x = 1. A smaller nudge should be better, so make h smaller. When does it stop helping? Then switch to 32-bit numbers. How many digits can you still get right?",
          ja: "sin(x) の x = 1 での傾きを測ります。ずらす量は小さいほどよさそうなので、hを小さくしていきましょう。よくならなくなるのは、いつでしょうか？次に、32ビットの数に切り替えます。今度は何桁まで合わせられるでしょうか？",
        }}
      >
        <StepSize />
      </Stage>
      <RealPhotos ids={["difference-engine"]} />

      <h2>
        <T en="Record the steps, then use the chain rule" ja="ステップを記録し、連鎖律を使う" />
      </h2>
      <p>
        <T
          en={
            <>
              However long a program is, the computer runs it as a series of tiny steps: add, multiply, take a tanh. The
              slope of each tiny step is known exactly.{" "}
              <Term id="automaticDifferentiation">Automatic differentiation</Term> records these steps while the program
              runs. The record is a <Term id="computationGraph">computation graph</Term>. Then it applies the{" "}
              <Term id="chainRule">chain rule</Term> along the graph. There is no nudge, so there is no h to
              choose, and the only error is ordinary rounding.
            </>
          }
          ja={
            <>
              どんなに長いプログラムでも、コンピュータが実際に行うのは、足す、掛ける、tanhを取るといった小さなステップの積み重ねです。そして、小さなステップ1つ1つの傾きは、正確にわかっています。
              <Term id="automaticDifferentiation">自動微分</Term>
              は、プログラムを動かしながらこのステップを記録します。その記録が
              <Term id="computationGraph">計算グラフ</Term>で、あとはグラフに沿って<Term id="chainRule">連鎖律</Term>
              を使うだけです。入力をずらさないので、ずらす量を決める必要はなく、誤差もふつうの丸め誤差だけです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              You can go along the graph in two directions. <Term id="reverseMode">Reverse mode</Term> starts at the
              output and goes back, which is exactly what <Term id="backpropagation">backpropagation</Term> does.{" "}
              <Term id="forwardMode">Forward mode</Term> starts at one input and carries its slope along with the
              values.
            </>
          }
          ja={
            <>
              グラフをたどる向きは2つあります。<Term id="reverseMode">リバースモード</Term>
              は、出力から始めて後ろへ戻る方法で、<Term id="backpropagation">逆伝播</Term>
              がしていることそのものです。一方、<Term id="forwardMode">フォワードモード</Term>
              は、1つの入力から始めて、値といっしょに傾きも前へ運んでいきます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Run an autodiff engine on your own expression", ja: "自分の式で自動微分を動かす" }}
        hint={{
          en: "Play the first expression, which is one neuron. Then pick a × b + a. The input a is used twice, so what happens to its gradient? Last, switch to forward mode and count how many runs you need to learn all the slopes.",
          ja: "まず、最初の式（ニューロン1個分）を再生しましょう。次に a × b + a を選びます。aは2回使われていますが、その勾配はどうなるでしょうか？最後にフォワードモードに切り替えて、すべての傾きを知るには何回動かせばよいかを数えてみましょう。",
        }}
      >
        <BuildGraph />
      </Stage>
      <p>
        <T
          en={
            <>
              An engine like this is short enough to read in one sitting. Here is one in Python. It handles only three
              kinds of step, where a real library handles many more. But the idea is complete.
            </>
          }
          ja={
            <>
              このような自動微分のプログラムは、一気に読めるほど短く書けます。次に示すのは、Pythonで書いた例です。扱えるステップは3種類だけで、本物のライブラリにはもっとたくさんありますが、考え方はこれで全部です。
            </>
          }
        />
      </p>
      <CodeWalk code={MINI_ENGINE.code} steps={MINI_ENGINE.steps} />

      <h2>
        <T en="Why training goes in reverse" ja="学習ではなぜ後ろへ戻るのか" />
      </h2>
      <p>
        <T
          en={
            <>
              Suppose a function has many inputs and many outputs. All of its slopes fit in a table with one row per
              output and one column per input, called the <Term id="jacobian">Jacobian</Term>. A forward-mode pass
              follows one input to every output, so it fills one column. A reverse-mode pass follows one output back to
              every input, so it fills one row.
            </>
          }
          ja={
            <>
              入力も出力もたくさんある関数を考えます。その傾きは、出力ごとに1行、入力ごとに1列の表にすべて収まります。この表を
              <Term id="jacobian">ヤコビ行列</Term>
              と呼びます。フォワードモードは、1つの入力からすべての出力へ進むので、1回で1列が埋まります。一方、リバースモードは、1つの出力からすべての入力へ戻るので、1回で1行が埋まります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Fill the table by columns or by rows", ja: "表を列で埋めるか、行で埋めるか" }}
        hint={{
          en: "Press Race. Then set the outputs to 1, as in training, where the only output is the loss, and raise the inputs. Which mode slows down? Last, move the parameter slider to a trillion, 10¹². How long would one step take in forward mode?",
          ja: "まず「競争する」を押しましょう。次に、出力が損失1つだけの学習と同じように、出力の数を1にして、入力の数を増やします。遅くなるのはどちらでしょうか？最後に、パラメータのスライダーを1兆（10¹²）まで動かします。フォワードモードでは、学習の1ステップにどれくらいの時間がかかるでしょうか？",
        }}
      >
        <FillTable />
      </Stage>
      <p>
        <T
          en={
            <>
              A library never builds the whole table. A layer with 1,000 inputs and 1,000 outputs would need a million
              cells for each example. Instead, every kind of step comes with a small function that takes the gradient
              for its outputs, <Tex tex="v" />, and returns the gradient for its inputs, <Tex tex="v J" />. This is the{" "}
              <Term id="vectorJacobianProduct">vector-Jacobian product</Term>. Take tanh on 1,000 numbers. Its table has a
              million cells, but each output depends only on its own input, so only the 1,000 cells on the diagonal are not
              0. Its function just multiplies each number of{" "}
              <Tex tex="v" /> by <Tex tex="1 - y^2" />, the slope from the engine above. If you invent a new kind of layer, this
              is the only thing autodiff has to know about it. When you build the layer from existing steps, you do not
              have to write this function at all.
            </>
          }
          ja={
            <>
              ただし、ライブラリが表全体を作ることはありません。入力と出力が1,000個ずつある層だけでも、例1つにつき100万マスが必要になってしまうからです。その代わりに、ステップの種類ごとに小さな関数が用意されています。この関数は、出力についての勾配{" "}
              <Tex tex="v" /> を受け取り、入力についての勾配 <Tex tex="v J" /> を返します。これが
              <Term id="vectorJacobianProduct">ベクトル・ヤコビ行列積</Term>
              です。たとえば、1,000個の数にtanhをかける計算の表には100万マスがあります。しかし、それぞれの出力は自分の入力だけで決まるので、0でないのは対角線上の1,000マスだけです。そのため、この関数は、
              <Tex tex="v" />
              のそれぞれの数に、上のエンジンにも出てきた傾き
              <Tex tex="1 - y^2" />
              を掛けるだけですみます。新しい種類の層を考え出したときも、自動微分に教える必要があるのはこの関数だけです。しかも、すでにあるステップを組み合わせて作った層なら、この関数を書く必要すらありません。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Reverse mode has a price. It must keep the values from the forward trip, so memory grows with the number
                of steps. Forward mode keeps nothing, and one trip fills one column of the table, so it is a good fit for
                functions with few inputs and many outputs. Training a model is the opposite case, with one loss and
                billions of <Term id="parameter">parameters</Term>, so deep learning libraries are built around reverse
                mode.
              </>
            }
            ja={
              <>
                リバースモードにも代償があります。行きで求めた値を保持しておく必要があるので、ステップが増えるほど多くのメモリが必要になるのです。一方、フォワードモードは何も保持する必要がなく、1回で表の1列が埋まるので、入力が少なくて出力が多い関数に向いています。モデルの学習はちょうどその逆で、損失は1つ、
                <Term id="parameter">パラメータ</Term>
                は何十億個もあります。そのため、ディープラーニングのライブラリは、リバースモードを中心に作られています。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
