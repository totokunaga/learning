import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { Luckiest } from "./Luckiest";
import { Scatter } from "./Scatter";
import { ShatterPoints } from "./ShatterPoints";
import "./Lesson.css";

export default function LearningTheoryLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="From a sample to the whole world" ja="サンプルから、世界全体へ" />
      </h2>
      <p>
        <T
          en={
            <>
              A poll asks 1,000 people and speaks about a whole country. Machine learning makes the same leap. The average{" "}
              <Term id="loss">loss</Term> on your examples is the <Term id="empiricalRisk">empirical risk</Term>. What you care
              about is the average loss on everything the model could ever meet, the <Term id="trueRisk">true risk</Term>. You
              can never measure it exactly. The difference between the two is the{" "}
              <Term id="generalizationGap">generalization gap</Term>. This page is about when it is small.
            </>
          }
          ja={
            <>
              世論調査では、1,000人に聞いた結果から国全体について語ります。機械学習も、同じように一部から全体へと踏み出します。手元の例での
              <Term id="loss">損失</Term>
              の平均を
              <Term id="empiricalRisk">経験リスク</Term>
              と呼びます。しかし、本当に知りたいのは、モデルがこの先出会いうるすべてのものに対する損失の平均、つまり
              <Term id="trueRisk">真のリスク</Term>
              です。これを正確に測ることはできません。2つの差を
              <Term id="generalizationGap">汎化ギャップ</Term>
              と呼び、このページでは、その差がどんなときに小さくなるのかを考えます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A fair sample helps. The examples must come from the same source as the new cases, each drawn independently. Then,
              for one rule fixed in advance, a large gap is very unlikely. But training does not fix the rule in advance. It
              looks at many rules, called the <Term id="hypothesisClass">hypothesis class</Term>, and keeps the one that did
              best on the sample. The winner may be good, or it may only be lucky.
            </>
          }
          ja={
            <>
              まず、公平なサンプルが必要です。例は新しい場面と同じところから、1つずつ独立に取らなければなりません。そうすれば、あらかじめ1つに決めておいた規則について、大きなずれが生じることはめったにありません。ところが、学習では規則を先に決めておくわけではありません。
              <Term id="hypothesisClass">仮説クラス</Term>
              と呼ばれるたくさんの規則を調べて、サンプルでもっともよかったものを選びます。選ばれた規則は、本当に優れているのかもしれませんし、運がよかっただけかもしれません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              How likely is it that some rule is that lucky? Add up the chances of all the rules, and you get an upper limit.
              This is the <Term id="unionBound">union bound</Term>. Combined with a classic result by Wassily Hoeffding about
              averages, it says how many examples are enough.
            </>
          }
          ja={
            <>
              では、どれか1つの規則がそれほどの幸運に恵まれる確率は、どれくらいでしょうか？すべての規則の確率を足し合わせると、その上限がわかります。これを
              <Term id="unionBound">和集合上界（ユニオンバウンド）</Term>
              と呼びます。平均についてのヘフディングの古典的な結果と組み合わせると、例がいくつあれば足りるかがわかります。
            </>
          }
        />
      </p>
      <Formula
        tex="n \;\ge\; \frac{1}{2\varepsilon^2} \, \ln \frac{2\,|H|}{\delta}"
        say={{
          en: "With this many examples, the gap is at most ε for every rule at once, except with probability δ. Half the gap needs four times the examples. But a thousand times as many rules adds only a fixed amount, because of the logarithm.",
          ja: "例がこれだけあれば、確率δの例外を除いて、すべての規則のずれが同時にε以下になります。ずれを半分にするには、例が4倍必要です。一方、規則が1,000倍に増えても、対数のおかげで、必要な例は決まった数だけしか増えません。",
        }}
        parts={[
          { tex: "n", means: { en: "the number of examples", ja: "例の数" } },
          { tex: "|H|", means: { en: "the number of rules in the hypothesis class", ja: "仮説クラスに含まれる規則の数" } },
          { tex: "\\varepsilon", means: { en: "the largest gap you accept, such as 0.05", ja: "許せる最大のずれ。0.05など" } },
          { tex: "\\delta", means: { en: "the chance that the promise fails, such as 0.05", ja: "この約束が破れる確率。0.05など" } },
        ]}
      />
      <Stage
        title={{ en: "The luckiest guesser", ja: "いちばん運のよい人" }}
        hint={{
          en: "Every guesser answers yes-or-no questions by tossing a coin, so nobody has any skill. Raise the number of guessers and watch the best score on the sample. How good can pure luck look? Test the luckiest one on new examples. Then raise the sample size. What happens to the luck? The gray band is what the formula allows.",
          ja: "ここでは、全員がコインを投げて「はい」か「いいえ」を答えるので、実力のある人は1人もいません。人数を増やして、サンプルでのいちばんよい成績を見てみましょう。運だけで、どこまでよく見えるでしょうか？その人を、新しい例で試してください。次に、例の数を増やします。幸運はどうなるでしょうか？灰色の帯は、上の式が許す範囲です。",
        }}
      >
        <Luckiest />
      </Stage>
      <p>
        <T
          en="Researchers fall for this too. Try 100 settings of a model, report the one with the best score on a small test, and part of that score is luck."
          ja="研究者も、この罠にはまることがあります。モデルの設定を100通り試し、小さなテストでいちばんよかった点数だけを報告すると、その点数には運がまじっています。"
        />
      </p>

      <h2>
        <T en="Measure how flexible a model is" ja="モデルの柔軟さを測る" />
      </h2>
      <p>
        <T
          en={
            <>
              You can place a line in infinitely many ways, so <Tex tex="|H|" /> is infinite and the formula says nothing. But
              most of those lines give the same answers on your data. What counts is how many different labelings the rules can
              produce. If a hypothesis class can produce every possible labeling of some points, it shatters them. The largest
              number of points it can shatter is its <Term id="vcDimension">VC dimension</Term>, named after Vapnik and
              Chervonenkis. It measures the capacity of the class, which means its flexibility.
            </>
          }
          ja={
            <>
              直線の引き方は無限にあるため、
              <Tex tex="|H|" />
              は無限大になり、先ほどの式は何も教えてくれません。しかし、手元のデータの上では、ほとんどの直線が同じ答えを出します。大切なのは、規則が作れる色分け（ラベルのつけ方）が何通りあるかです。ある点の集まりについて、ありうる色分けをすべて作れるとき、仮説クラスはその点を「粉砕する」といいます。粉砕できる点の数の最大値が
              <Term id="vcDimension">VC次元</Term>
              で、名前はVapnikとChervonenkisに由来します。VC次元は、仮説クラスの容量、つまり柔軟さを測る数です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Shatter points with a line", ja: "直線で点を粉砕する" }}
        hint={{
          en: "Each small picture is one way to color the points. A red cross means that no straight line can split the colors. Three points give 8 of 8. Can you make it fail by moving them? Now switch to 4 points and try to reach 16 of 16.",
          ja: "小さな図の1つ1つが、点の色分けを表しています。赤いばつ印は、どんな直線でも2色に分けられないことを示します。3点なら8通りすべてを分けられます。点を動かして、失敗させることはできるでしょうか？次に、4点に切り替えて、16通りすべてを目指してみましょう。",
        }}
      >
        <ShatterPoints />
      </Stage>
      <p>
        <T
          en={
            <>
              A finite VC dimension <Tex tex="d" /> takes the place of the count of rules. Roughly, the gap shrinks like{" "}
              <Tex tex="\sqrt{d/n}" />, so you need many more examples than the VC dimension.
            </>
          }
          ja={
            <>
              VC次元
              <Tex tex="d" />
              が有限なら、規則の数の代わりに使えます。おおまかにいうと、ずれは
              <Tex tex="\sqrt{d/n}" />
              に比例して小さくなるので、VC次元よりずっと多くの例が必要になります。
            </>
          }
        />
      </p>
      <RealPhotos ids={["leslie-valiant"]} />

      <h2>
        <T en="Too simple, too flexible, and far beyond" ja="単純すぎる、柔軟すぎる、そしてその先" />
      </h2>
      <p>
        <T
          en={
            <>
              Suppose you could collect many training sets and train on each one. The results would differ in two ways. Bias is
              how far their average is from the truth. A rule that is too simple misses in the same way every time. (The number b
              in wx + b is also called a bias, but it is a different thing.) Variance is how much the results scatter around their average. A
              rule that is too flexible follows the noise in its own examples. Making one smaller usually makes the other
              larger. This is the <Term id="biasVarianceTradeoff">bias-variance tradeoff</Term>.
            </>
          }
          ja={
            <>
              学習データを何組も集めて、それぞれで学習できるとしましょう。結果の外れ方は、2つに分けられます。1つ目のバイアスは、結果の平均が、本当の規則からどれだけ離れているかを表します。単純すぎる規則は、毎回同じように外れます（wx + b のbもバイアスと呼ばれますが、これとは別のものです）。2つ目のバリアンスは、結果がその平均のまわりにどれだけ散らばるかを表します。柔軟すぎる規則は、自分の例に含まれるノイズまで追いかけてしまいます。ふつう、片方を小さくすると、もう片方が大きくなります。これを
              <Term id="biasVarianceTradeoff">バイアスとバリアンスのトレードオフ</Term>
              と呼びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              For a long time the lesson was to pick a model in the middle, neither too simple nor too flexible. Then large{" "}
              <Term id="neuralNetwork">neural networks</Term> broke the pattern. They have more
              parameters than examples, fit the training data perfectly, and still work on new data. If you keep adding
              parameters, the error on new data first falls, then rises, then falls a second time. This is{" "}
              <Term id="doubleDescent">double descent</Term>. The demo below shows it with a much simpler model, a sum of waves
              with adjustable <Term id="weight">weights</Term>. When many settings fit the data, it takes the one with the smallest weights.
            </>
          }
          ja={
            <>
              そのため長い間、単純すぎず柔軟すぎない、中間のモデルを選ぶのがよいとされてきました。ところが、大きな
              <Term id="neuralNetwork">ニューラルネットワーク</Term>
              は、この型に当てはまりませんでした。例の数よりパラメータの数が多く、学習データに完全に合わせているのに、新しいデータでもうまく働くのです。パラメータを増やし続けると、新しいデータでの誤差はまず下がり、次に上がり、そのあともう一度下がります。これを
              <Term id="doubleDescent">二重降下</Term>
              と呼びます。下のデモでは、もっと単純なモデルでこの現象を見ます。
              <Term id="weight">重み</Term>
              を調整できる波を足し合わせたモデルで、データに合う設定がいくつもあるときは、重みがいちばん小さいものを選びます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Many training sets, many answers", ja: "学習データが変わると、答えも変わる" }}
        hint={{
          en: "Draw 40 training sets, then raise the number of parameters slowly. Where do the curves agree with each other but miss the truth? Where do they scatter most? Do not stop there. Go on to 100 parameters and watch the lower chart. Can you explain the second fall?",
          ja: "まず学習データを40組まで取り、次にパラメータの数を少しずつ増やしましょう。曲線どうしはそろっているのに、本当の規則から外れているのはどこでしょうか？いちばん散らばるのはどこでしょうか？そこで止めずに、100個まで増やしながら、下のグラフも見てください。2回目に下がる理由を説明できるでしょうか？",
        }}
      >
        <Scatter />
      </Stage>
      <p>
        <T
          en={
            <>
              This is why the classic limits say little about large networks. Take a model with 7 billion parameters of 16 bits
              each. It can be set in <Tex tex="2^{112\,000\,000\,000}" /> ways. Put that number into the formula with a gap of
              0.05, and it asks for more than 15 trillion independent examples. The limit is correct, but it covers the worst
              rule in the class, and training does not pick the worst one. Why it tends to pick good ones is still an open
              research question.
            </>
          }
          ja={
            <>
              古典的な上限の式が、大きなネットワークについてほとんど何も教えてくれないのは、このためです。たとえば、16ビットのパラメータを70億個持つモデルには、
              <Tex tex="2^{112\,000\,000\,000}" />
              通りの設定があります。この数を先ほどの式に入れ、ずれを0.05とすると、15兆個を超える独立な例が必要だという答えになります。この上限は間違いではありません。ただし、仮説クラスの中で最悪の規則まで含めて保証する式であり、学習が最悪の規則を選ぶわけではありません。なぜよい規則が選ばれやすいのかは、今も研究が続いている問題です。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="In 2016, researchers gave the training images of an image network completely random labels. The network learned them all anyway. The same kind of network does well on new images when the labels are real. So its flexibility alone cannot explain why it works."
            ja="2016年、ある研究グループが、画像を分類するネットワークの学習用画像に完全にでたらめなラベルをつけました。それでも、ネットワークはそのすべてを覚えてしまいました。ところが、ラベルが本物なら、同じ種類のネットワークが新しい画像でもよい成績を出します。つまり、うまく働く理由を、柔軟さだけで説明することはできません。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
