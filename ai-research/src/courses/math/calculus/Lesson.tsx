import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { ChainOfRates } from "./ChainOfRates";
import { HillWalk } from "./HillWalk";
import { ShrinkGap } from "./ShrinkGap";

export default function CalculusLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="How steep is it right here?" ja="この場所の傾きは？" />
      </h2>
      <p>
        <T
          en={
            <>
              A <Term id="model">model</Term> is full of numbers that training can adjust. For each one, training asks the
              same question. If I raise this number a little, does the error grow or shrink, and how fast? Calculus answers
              that question.
            </>
          }
          ja={
            <>
              <Term id="model">モデル</Term>
              の中には、学習によって調整できる数がたくさん入っています。学習では、その1つ1つについて同じ問いを立てます。「この数を少し増やすと、誤差は増えるのか、減るのか。そして、どれくらいの速さで変わるのか」という問いです。この問いに答えるのが微積分です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Start with a straight line. Its <Term id="slope">slope</Term> is how much y rises when x grows by 1, and it
              is the same everywhere. A curve is harder, because it can be flat in one place and steep in another. To find
              its slope at a point A, pick a second point B a little to the right and draw the line through both. That line
              has an ordinary slope. Now slide B toward A. The line swings toward the{" "}
              <Term id="tangentLine">tangent line</Term>, and its slope settles on one number. That number is the{" "}
              <Term id="derivative">derivative</Term> at A.
            </>
          }
          ja={
            <>
              まず、直線から考えます。直線の
              <Term id="slope">傾き</Term>
              は、xが1増えたときにyがどれだけ増えるかを表す数で、どの場所でも同じです。一方、曲線には平らな場所も急な場所もあるので、1つの数では表せません。そこで、点Aでの傾きを知りたいときは、Aの少し右に点Bを取り、2点を通る直線を引きます。この直線の傾きなら、ふつうに計算できます。次に、BをAへ近づけていきます。すると、直線は
              <Term id="tangentLine">接線</Term>
              に近づき、傾きは1つの数に落ち着きます。この数を、点Aでの
              <Term id="derivative">微分</Term>
              と呼びます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Shrink the gap", ja: "すき間を縮める" }}
        hint={{
          en: "Press Shrink the gap and watch the slope. What number does it settle on? Then drag A to other places. Can you guess the derivative at A before you shrink the gap?",
          ja: "「すき間を縮める」を押して、傾きの変化を見ましょう。傾きは、どの数に落ち着くでしょうか？次に、Aを別の場所へドラッグします。すき間を縮める前に、Aでの微分を予想できるでしょうか？",
        }}
      >
        <ShrinkGap />
      </Stage>
      <Formula
        tex="f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}"
        say={{
          en: "The derivative is what the slope between two points settles on as the gap between them shrinks to 0.",
          ja: "微分とは、2点のすき間を0に近づけたときに、2点を通る直線の傾きが落ち着く値です。",
        }}
        parts={[
          { tex: "f'(x)", means: { en: "the derivative of f at x", ja: "xでのfの微分" } },
          { tex: "h", means: { en: "the gap between the two points", ja: "2点のすき間" } },
          { tex: "\\lim_{h \\to 0}", means: { en: "the value you approach as h gets closer to 0, called the limit", ja: "hを0に近づけたときに近づいていく値（極限）" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              For <Tex tex="y = x^2" />, the slope between the two points works out to <Tex tex="2x + h" />. When h shrinks
              to 0, only <Tex tex="2x" /> is left, so the derivative of <Tex tex="x^2" /> is <Tex tex="2x" />. Other common
              functions have rules like this too. You do not need to memorize them now, because software applies them for
              you.
            </>
          }
          ja={
            <>
              <Tex tex="y = x^2" />
              の場合、2点の間の傾きを計算すると
              <Tex tex="2x + h" />
              になります。hを0に近づけると
              <Tex tex="2x" />
              だけが残るので、
              <Tex tex="x^2" />
              の微分は
              <Tex tex="2x" />
              です。ほかのよく使う関数にも、同じような公式があります。ただし、実際の計算ではソフトウェアが公式を当てはめてくれるので、今すべてを覚える必要はありません。
            </>
          }
        />
      </p>

      <h2>
        <T en="Many inputs, many slopes" ja="入力が増えれば、傾きも増える" />
      </h2>
      <p>
        <T
          en={
            <>
              A real model has more than one number to adjust. So picture a function with two inputs, such as the height of the
              ground at each place on a map. How steep is it where you stand? That depends on which way you walk. East
              gives one slope and north gives another. A slope where only one input changes is a{" "}
              <Term id="partialDerivative">partial derivative</Term>, written <Tex tex="\partial f / \partial x" /> for the
              input x.
            </>
          }
          ja={
            <>
              実際のモデルでは、調整する数は1つだけではありません。そこで、入力が2つある関数として、地図の上の各場所の「地面の高さ」を考えてみましょう。いま立っている場所の傾きは、どちらへ歩くかで変わります。東へ歩くときの傾きと、北へ歩くときの傾きは違うからです。このように、1つの入力だけを動かしたときの傾きを
              <Term id="partialDerivative">偏微分</Term>
              と呼び、入力xについての偏微分なら
              <Tex tex="\partial f / \partial x" />
              と書きます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Put all the partial derivatives in a <Term id="vector">vector</Term> and you have the{" "}
              <Term id="gradient">gradient</Term>. It points in the direction where the ground rises fastest, and its length
              says how steep that climb is. The map below shows height with{" "}
              <Term id="contourLine">contour lines</Term>. Before you read on, try to find the gradient by walking.
            </>
          }
          ja={
            <>
              すべての偏微分を1つの
              <Term id="vector">ベクトル</Term>
              に並べたものが、
              <Term id="gradient">勾配</Term>
              です。勾配は、地面がもっとも急に高くなる向きを指し、その長さは登りの急さを表します。下の地図では、高さを
              <Term id="contourLine">等高線</Term>
              で示しています。先を読む前に、実際に歩いて勾配を探してみましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Find the steepest way up", ja: "いちばん急な登りを探す" }}
        hint={{
          en: "Turn the walking direction until the slope is as large as you can make it. Then press Show the gradient to check your answer. At what angle does the gradient cross the contour lines? Last, drag the point to a place where the gradient disappears.",
          ja: "歩く向きを回して、傾きをできるだけ大きくしましょう。次に「勾配を表示」を押して、答え合わせをします。勾配は、等高線とどんな角度で交わっているでしょうか？最後に、勾配が消える場所まで点をドラッグしてみましょう。",
        }}
      >
        <HillWalk />
      </Stage>
      <p>
        <T
          en={
            <>
              The gradient gives you the slope in every direction, not only the steepest one. Take the{" "}
              <Term id="dotProduct">dot product</Term> of the gradient with an arrow of length 1 that points where you want
              to go. A dot product is largest when both arrows agree, so the gradient direction is the steepest way up. The
              opposite direction is the steepest way down, and that is the way training goes.
            </>
          }
          ja={
            <>
              勾配がわかれば、いちばん急な向きだけでなく、どの向きの傾きも計算できます。進みたい向きを指す長さ1の矢印と、勾配との
              <Term id="dotProduct">内積</Term>
              を取ればよいのです。内積は2本の矢印の向きがそろったときに最大になるので、勾配の向きがいちばん急な登りになります。そして、その反対向きがいちばん急な下りです。学習では、この下りの向きへ進みます。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en="A language model with 7 billion adjustable numbers has a gradient with 7 billion slopes, one for each. Nobody can draw that hill. But each slope still answers the same small question about one number."
            ja="調整できる数が70億個ある言語モデルなら、勾配にも70億個の傾きが並びます。そのような丘は、だれにも描けません。それでも、1つ1つの傾きが答えているのは、1つの数についての同じ小さな問いです。"
          />
        </p>
      </Callout>

      <h2>
        <T en="Linked functions multiply their rates" ja="つながった関数では、変化の割合を掛ける" />
      </h2>
      <p>
        <T
          en={
            <>
              Often one function feeds the next. Take a tiny model that predicts how many minutes a walk takes. It
              multiplies the distance, 2 km, by one <Term id="parameter">parameter</Term> w, the minutes per km. A second
              function turns that prediction into a <Term id="loss">loss</Term>. Here that is the squared difference from
              the real time, 24 minutes. How fast does the loss change when w changes?
            </>
          }
          ja={
            <>
              ある関数の出力が、次の関数の入力になることはよくあります。たとえば、散歩にかかる時間を予測する小さなモデルを考えてみましょう。このモデルは、距離の2
              kmに、1 kmあたりにかかる時間（分）を表す
              <Term id="parameter">パラメータ</Term>
              wを掛けて、かかる時間を予測します。続いて2つ目の関数が、その予測から
              <Term id="loss">損失</Term>
              を計算します。ここでの損失は、実際の時間である24分との差を2乗したものです。では、wを変えると、損失はどれくらいの速さで変わるのでしょうか？
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Take one link at a time. At w = 13 the prediction is 26 minutes. The prediction changes 2 times as fast as w.
              The loss changes 4 times as fast as the prediction, because the derivative of a square is twice the miss, and
              the miss is 2. So the loss changes 2 × 4 = 8 times as fast as w. This is the{" "}
              <Term id="chainRule">chain rule</Term>.
            </>
          }
          ja={
            <>
              つながりを1つずつ見ていきます。w =
              13のとき、予測は26分です。まず、予測はwの2倍の速さで変わります。次に、損失は予測の4倍の速さで変わります。2乗の微分は「ずれの2倍」で、いまのずれは2だからです。したがって、損失はwに対して
              2 × 4 = 8 倍の速さで変わります。これが
              <Term id="chainRule">連鎖律</Term>
              です。
            </>
          }
        />
      </p>
      <Formula
        tex="\frac{dL}{dw} = \frac{dL}{dp} \cdot \frac{dp}{dw}"
        say={{
          en: "The rate from w to the loss is the rate from the prediction to the loss, times the rate from w to the prediction.",
          ja: "wから損失への変化の割合は、予測から損失への割合と、wから予測への割合を掛けたものです。",
        }}
        parts={[
          { tex: "w", means: { en: "the parameter", ja: "パラメータ" } },
          { tex: "p", means: { en: "the prediction, 2w", ja: "予測。2wに等しい" } },
          { tex: "L", means: { en: "the loss, (p - 24) squared", ja: "損失。(p - 24) の2乗" } },
          { tex: "dL / dw", means: { en: "how fast L changes when w changes a little", ja: "wを少し変えたときに、Lが変わる速さ" } },
        ]}
      />
      <Stage
        title={{ en: "Follow a nudge down the chain", ja: "小さな変化の伝わり方を追う" }}
        hint={{
          en: "All three lines use the same scale, so a longer bar is a bigger change. Shrink the nudge. Does the measured rate get closer to the product? Then move w until the product is 0. What is the prediction there?",
          ja: "3本の線は同じ縮尺なので、棒が長いほど大きな変化です。wを増やす量を小さくすると、実測の割合は積に近づくでしょうか？次に、積が0になるまでwを動かします。そのとき、予測は何分でしょうか？",
        }}
      >
        <ChainOfRates />
      </Stage>
      <p>
        <T
          en={
            <>
              A <Term id="neuralNetwork">neural network</Term> is a long chain of functions, one per{" "}
              <Term id="layer">layer</Term>. <Term id="backpropagation">Backpropagation</Term> starts at the loss, walks
              back through the chain, and multiplies the rates on the way. You will do that by hand in{" "}
              <a href="#dl/backprop">Forward propagation and backpropagation</a>.
            </>
          }
          ja={
            <>
              <Term id="neuralNetwork">ニューラルネットワーク</Term>
              は、
              <Term id="layer">層</Term>
              ごとに1つずつ関数がつながった、長い鎖です。
              <Term id="backpropagation">誤差逆伝播法</Term>
              では、損失から出発して鎖を逆向きにたどり、途中の割合を掛け合わせていきます。この計算は、
              <a href="#dl/backprop">順伝播と逆伝播</a>
              のページで実際に手を動かして確かめます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["clock-gears"]} />
    </MotionConfig>
  );
}
