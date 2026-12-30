import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/dl.css";
import { Fade } from "./Fade";
import "./Lesson.css";
import { Nudge } from "./Nudge";
import { RunNetwork } from "./RunNetwork";

export default function BackpropLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Forward: from the input to the loss" ja="前へ：入力から損失まで" />
      </h2>
      <p>
        <T
          en={
            <>
              To take one step of <Term id="gradientDescent">gradient descent</Term>, a network needs the{" "}
              <Term id="gradient">gradient</Term>. That is one slope for every <Term id="weight">weight</Term>, and a
              large model has billions of weights. This page shows how all of those slopes come out of one trip through
              the network and one trip back.
            </>
          }
          ja={
            <>
              <Term id="gradientDescent">勾配降下法</Term>で1ステップ進むには、<Term id="gradient">勾配</Term>
              が必要です。勾配には<Term id="weight">重み</Term>
              1つにつき1つの傾きが入っていて、大きなモデルでは重みが何十億個もあります。それでも、ネットワークを1回通り抜けて、1回戻ってくるだけで、すべての傾きが求まります。このページでは、その方法を学びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The trip there is the <Term id="forwardPass">forward pass</Term>. Each <Term id="neuron">neuron</Term>{" "}
              computes its value from the values before it, until the last one gives the prediction, written ŷ and read
              "y hat". Then you compare the prediction with the target, which is the right answer, and get the{" "}
              <Term id="loss">loss</Term>. The network below uses the squared error. Subtract the target from the
              prediction and multiply the result by itself.
            </>
          }
          ja={
            <>
              行きの計算を<Term id="forwardPass">順伝播</Term>と呼びます。それぞれの<Term id="neuron">ニューロン</Term>
              が、1つ前の値から自分の値を計算していき、最後のニューロンが予測を出します。予測はŷと書き、「ワイハット」と読みます。次に、予測を目標（正解の値）と比べて、
              <Term id="loss">損失</Term>
              を求めます。下のネットワークの損失は二乗誤差で、予測から目標を引き、その差を2乗した値です。
            </>
          }
        />
      </p>

      <h2>
        <T en="Backward: work out who is to blame" ja="後ろへ：誤差の責任をたどる" />
      </h2>
      <p>
        <T
          en={
            <>
              Now ask every weight the same question. If you grew a little, how much would the loss change? A weight in
              the first layer has no direct line to the loss. It changes a hidden neuron, that neuron changes the
              prediction, and the prediction changes the loss. Each of these links has its own{" "}
              <Term id="localSlope">local slope</Term>, and the <Term id="chainRule">chain rule</Term> says to multiply
              them.
            </>
          }
          ja={
            <>
              では、すべての重みに同じ質問をしてみましょう。「あなたが少し増えたら、損失はどれだけ変わりますか？」最初の層の重みは、損失に直接はつながっていません。重みが変わると隠れ層のニューロンが変わり、それによって予測が変わり、最後に損失が変わります。このつながりの1つ1つに
              <Term id="localSlope">局所的な傾き</Term>があり、<Term id="chainRule">連鎖律</Term>
              によると、それらを掛け合わせたものが答えになります。
            </>
          }
        />
      </p>
      <Formula
        tex="\frac{\partial L}{\partial w} = \frac{\partial L}{\partial \hat{y}} \times \frac{\partial \hat{y}}{\partial h} \times \frac{\partial h}{\partial w}"
        say={{
          en: "To find how a weight moves the loss, multiply the slopes of every link between them.",
          ja: "重みが損失をどれだけ動かすかは、その間にあるつながりの傾きをすべて掛ければ求まります。",
        }}
        parts={[
          { tex: "L", means: { en: "the loss", ja: "損失" } },
          { tex: "\\hat{y}", means: { en: "the prediction", ja: "予測" } },
          {
            tex: "h",
            means: {
              en: "the value of the hidden neuron that the weight feeds",
              ja: "その重みがつながっている隠れ層のニューロンの値",
            },
          },
          { tex: "w", means: { en: "the weight", ja: "重み" } },
          {
            tex: "\\frac{\\partial L}{\\partial w}",
            means: {
              en: "how much the loss changes when only this weight grows a little",
              ja: "この重みだけを少し増やしたとき、損失がどれだけ変わるか",
            },
          },
        ]}
      />
      <p>
        <T
          en={
            <>
              The slope from the prediction to the loss appears in the product for every weight. So start at the end,
              work it out once, and hand it back to the neurons before it. Each neuron multiplies what it receives by
              its own local slope and passes the result further back. This is{" "}
              <Term id="backpropagation">backpropagation</Term>, and the trip is called the{" "}
              <Term id="backwardPass">backward pass</Term>.
            </>
          }
          ja={
            <>
              予測から損失への傾きは、どの重みの掛け算にも出てきます。そこで、いちばん後ろから始めて、この傾きを1回だけ計算し、手前のニューロンに渡します。受け取ったニューロンは、自分の局所的な傾きを掛けて、さらに手前へ渡していきます。この方法を
              <Term id="backpropagation">誤差逆伝播法</Term>
              と呼び、ふつうは略して逆伝播と言います。また、この帰りの計算は
              <Term id="backwardPass">バックワードパス</Term>と呼ばれます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Run the network yourself, there and back", ja: "自分の手で、ネットワークを往復する" }}
        hint={{
          en: "Click a neuron to compute it. Can you find an order that works, all the way to the loss and back? When you finish, set x₁ to 2 and x₂ to -2. Which weights get a gradient of 0, and why?",
          ja: "ニューロンをクリックすると、その値を計算します。損失まで行って戻ってくるには、どの順番でクリックすればよいでしょうか？終わったら、x₁を2、x₂を-2にしてみましょう。勾配が0になるのはどの重みで、それはなぜでしょうか？",
        }}
      >
        <RunNetwork />
      </Stage>
      <p>
        <T
          en={
            <>
              What do you do with these numbers? A gradient is a prediction. If a weight has gradient -3, then adding
              0.1 to it should change the loss by about -0.3. The word "about" matters, because the slope itself changes
              as you move. That is why training takes many small steps instead of one large one.
            </>
          }
          ja={
            <>
              では、こうして求めた数は何の役に立つのでしょうか？勾配は、一種の予測です。ある重みの勾配が-3なら、その重みを0.1増やすと、損失はおよそ-0.3だけ変わるはずです。「およそ」と言ったのは、動くにつれて傾き自体も変わるからです。学習で、大きなステップを1回とるのではなく、小さなステップを何度も重ねるのはこのためです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Check the prediction", ja: "予測が当たるか確かめる" }}
        hint={{
          en: "Pick a weight and change the nudge. How far can you go before the prediction is off by more than 0.1? Then press the button that moves all the weights. What happens to the gradients as the loss gets close to 0?",
          ja: "重みを1つ選び、ずらす量を変えてみましょう。予測のずれが0.1を超えるのは、どこまで動かしたときでしょうか？次に、すべての重みを動かすボタンを押します。損失が0に近づくと、勾配はどうなるでしょうか？",
        }}
      >
        <Nudge />
      </Stage>
      <RealPhotos ids={["hinton-nobel"]} />

      <h2>
        <T en="What it costs, and where it fails" ja="どれだけの計算量か、どこで失敗するか" />
      </h2>
      <p>
        <T
          en={
            <>
              You could find the same slopes by nudging each weight and running the network again. With a billion
              weights, that means a billion forward passes for a single step. Backpropagation needs one forward pass and
              one backward pass. Together they usually cost two to three times as much as the forward pass alone,
              however many weights there are. The price is memory. The backward pass needs the values from the forward
              pass, so the network has to keep them.
            </>
          }
          ja={
            <>
              同じ傾きは、重みを1つずつ少しだけずらし、そのたびにネットワークを動かし直しても求められます。しかし、重みが10億個あれば、たった1ステップのために順伝播を10億回も行うことになります。逆伝播なら、必要なのは順伝播1回とバックワードパス1回だけです。両方を合わせた計算量は、重みがいくつあっても、ふつうは順伝播だけの場合の2〜3倍で済みます。その代わりに必要になるのがメモリです。バックワードパスは順伝播で出てきた値を使うので、ネットワークはそれらを保持しておかなければなりません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              There is also a weak point. On the way back, every layer multiplies the gradient by its own slope and
              weights. If those factors are mostly below 1, a deep network multiplies many small numbers, and almost
              nothing reaches the first layers. This is the <Term id="vanishingGradient">vanishing gradient</Term>{" "}
              problem. The S-shaped curve from 0 to 1 on the last page is a common cause, because its slope is never
              more than 0.25.
            </>
          }
          ja={
            <>
              また、逆伝播には弱点もあります。後ろへ戻る途中で、勾配には、層ごとにその層の傾きと重みが掛けられます。掛ける数の多くが1より小さいと、深いネットワークでは小さな数を何度も掛けることになり、最初のほうの層には勾配がほとんど届きません。これが
              <Term id="vanishingGradient">勾配消失</Term>
              と呼ばれる問題です。前のページで使った、0から1までの値を取るS字形の曲線は、傾きがどこでも0.25以下なので、よくある原因の1つです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Send a gradient through a deep network", ja: "深いネットワークに勾配を流す" }}
        hint={{
          en: "Set the factor to 0.25, the best case for the S-shaped curve. How many layers can you have before the first one gets less than a thousandth? Then try to keep 40 layers alive. How exact does the factor have to be?",
          ja: "掛ける数を、S字形の曲線にとって最良の0.25にしてみましょう。最初の層に届く勾配が1000分の1を下回るのは、何層にしたときでしょうか？次に、40層でも勾配が届くようにしてみます。掛ける数は、どれくらい正確に決める必要があるでしょうか？",
        }}
      >
        <Fade />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="This demo uses one fixed factor for every layer. In a real network each layer has its own factor, but the lesson still holds. A deep network trains well only when the typical factor stays close to 1. Three later ideas in this phase keep it there: careful starting weights, normalization, and residual connections."
            ja="このデモでは、どの層でも同じ数を掛けています。実際のネットワークでは層ごとに違いますが、大事な点は変わりません。深いネットワークがうまく学習できるのは、掛ける数がだいたい1に近いときだけです。このフェーズでこのあと学ぶ、重みの初期値の決め方、正規化、残差接続の3つは、どれもこの数を1の近くに保つための工夫です。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
