import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/dl.css";
import { FoldPlane } from "./FoldPlane";
import { OneNeuron } from "./OneNeuron";
import { Trainer } from "./Trainer";

export default function NeuralNetworksLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="One neuron draws one line" ja="ニューロン1個が引く線は1本" />
      </h2>
      <p>
        <T
          en={
            <>
              In phase 2 a <Term id="model">model</Term> was a formula with adjustable numbers inside. Deep learning
              builds its models from many copies of one tiny formula, the <Term id="neuron">neuron</Term>. A neuron
              takes a few numbers and multiplies each one by a <Term id="weight">weight</Term>. A large weight makes
              that input count for more, and a negative weight makes it count against. Then the neuron adds everything
              up, plus one extra number called the <Term id="neuronBias">bias</Term>, which moves the sum up or down
              whatever the inputs are.
            </>
          }
          ja={
            <>
              フェーズ2で学んだ<Term id="model">モデル</Term>
              は、中に調整できる数を持つ式でした。ディープラーニングでは、<Term id="neuron">ニューロン</Term>
              というとても小さな式をたくさん組み合わせてモデルを作ります。ニューロンはいくつかの数を受け取り、それぞれに
              <Term id="weight">重み</Term>
              を掛けます。重みが大きい入力ほど強く影響し、重みがマイナスの入力は逆の向きに影響します。次に、それらをすべて足し合わせ、さらに
              <Term id="neuronBias">バイアス</Term>
              という数を1つ足します。バイアスは、入力が何であっても、合計を上下にずらします。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Last, the sum goes through a simple curve, the <Term id="activationFunction">activation function</Term>.
              The neuron below uses an S-shaped curve that squeezes any number into the range from 0 to 1. You can read
              its output as "how strongly yes". The output is exactly one half where the sum is 0, and on a plane those
              points form a straight line. That line is the neuron's{" "}
              <Term id="decisionBoundary">decision boundary</Term>. So one neuron cuts the plane in two, with yes on one
              side and no on the other.
            </>
          }
          ja={
            <>
              最後に、合計を<Term id="activationFunction">活性化関数</Term>
              という簡単な曲線に通します。下のニューロンが使っているのは、どんな数も0から1の範囲に収めるS字形の曲線です。そのため、出力は「どれくらい強く『はい』と言っているか」と読めます。出力がちょうど半分になるのは合計が0の点で、平面の上では、そうした点が1本の直線に並びます。これが、このニューロンの
              <Term id="decisionBoundary">決定境界</Term>
              です。つまり、ニューロン1個は平面を2つに切り分け、片側を「はい」、もう片側を「いいえ」とします。
            </>
          }
        />
      </p>
      <Formula
        tex="y = f(w_1 x_1 + w_2 x_2 + b)"
        say={{
          en: "Multiply each input by its weight, add the bias, and put the sum through the curve.",
          ja: "それぞれの入力に重みを掛けて足し合わせ、バイアスを足し、その合計を曲線に通します。",
        }}
        parts={[
          { tex: "x_1, x_2", means: { en: "the inputs", ja: "入力" } },
          { tex: "w_1, w_2", means: { en: "the weights", ja: "重み" } },
          { tex: "b", means: { en: "the bias", ja: "バイアス" } },
          { tex: "f", means: { en: "the activation function", ja: "活性化関数" } },
        ]}
      />
      <Stage
        title={{ en: "Teach one neuron by hand", ja: "ニューロン1個に手で教える" }}
        hint={{
          en: "Two switches are each off (0) or on (1). Set the weights and the bias so that all four inputs get a check mark. Start with AND, then do OR. Then try XOR. How many can you get?",
          ja: "2つのスイッチは、それぞれオフ（0）かオン（1）です。4つの入力すべてに ✓ がつくように、重みとバイアスを決めましょう。まずAND、次にORに挑戦します。最後にXORを試してください。いくつまで正解できるでしょうか？",
        }}
      >
        <OneNeuron />
      </Stage>
      <p>
        <T
          en={
            <>
              XOR means "exclusive or". It says yes for one or the other, but not both. No setting solves it, because its two yes points
              sit at opposite corners and one straight line cannot put them on the same side. In 1969 Marvin Minsky and
              Seymour Papert proved limits like this one in their book <em>Perceptrons</em>. The way out is to use more
              than one neuron.
            </>
          }
          ja={
            <>
              XORは「排他的論理和」のことで、どちらか片方だけがオンのときに「はい」と答える規則です。この規則は、どんな設定でも解けません。「はい」の2つの点が向かい合う角にあり、1本の直線では同じ側に集められないからです。1969年、Marvin
              MinskyとSeymour
              Papertは、著書『Perceptrons』の中で、このような限界を証明しました。ここから抜け出すには、ニューロンを2個以上使います。
            </>
          }
        />
      </p>
      <RealPhotos ids={["mark-1-perceptron", "rosenblatt-brain-perceptron"]} />

      <h2>
        <T en="Stack layers, and bend" ja="層を重ねて、折り曲げる" />
      </h2>
      <p>
        <T
          en={
            <>
              Give the same inputs to several neurons side by side and you have a <Term id="layer">layer</Term>. Feed
              the output of one layer into the next and you have a <Term id="neuralNetwork">neural network</Term>. The
              layers between the input and the output are <Term id="hiddenLayer">hidden layers</Term>. People describe
              the size of a network by its <Term id="depthAndWidth">depth and width</Term>: how many layers, and how
              many neurons in each.
            </>
          }
          ja={
            <>
              同じ入力をいくつかのニューロンに並べて渡すと、1つの<Term id="layer">層</Term>
              になります。そして、ある層の出力を次の層の入力にすると、
              <Term id="neuralNetwork">ニューラルネットワーク</Term>ができます。入力と出力の間にある層は
              <Term id="hiddenLayer">隠れ層</Term>
              と呼ばれます。また、ネットワークの大きさは、層がいくつあるか、1つの層にニューロンがいくつあるかという
              <Term id="depthAndWidth">深さと幅</Term>で表します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Stacking is not enough by itself. Without the curve, a layer is a <Term id="matrix">matrix</Term> times a{" "}
              <Term id="vector">vector</Term>, plus a shift. Two of those in a row can always be written as one, so a
              hundred layers would still draw one straight line. The curve is what makes depth useful. The most common
              one is ReLU, short for rectified linear unit. It keeps positive numbers and turns negative ones
              into 0. On a plane, that works like folding paper.
            </>
          }
          ja={
            <>
              ただし、重ねるだけでは足りません。曲線がなければ、1つの層は<Term id="vector">ベクトル</Term>に
              <Term id="matrix">行列</Term>
              を掛けてずらすだけの計算です。この計算は2回続けても必ず1回分にまとめられるので、100層重ねても、引ける線は1本の直線のままです。つまり、深さに意味を持たせているのは曲線のほうです。そうした曲線の中でもっともよく使われるのがReLU（rectified
              linear
              unit）で、プラスの数はそのまま通し、マイナスの数は0にします。平面の上では、紙を折るような働きをします。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Fold the plane until one line is enough", ja: "1本の線で足りるように、平面を折る" }}
        hint={{
          en: "The four XOR points pass through a layer with two hidden neurons. In each of the three views, drag the green ends of the line and try to split orange from blue. In which view can you get 4 of 4?",
          ja: "XORの4つの点を、隠れニューロンが2個の層に通します。3つの見方それぞれで、直線の両端の緑の丸をドラッグし、オレンジと青を分けてみましょう。4つとも正しく分けられるのは、どの見方でしょうか？",
        }}
      >
        <FoldPlane />
      </Stage>

      <h2>
        <T en="Let training find the folds" ja="折り方は、学習で見つける" />
      </h2>
      <p>
        <T
          en={
            <>
              I picked the weights of that layer by hand. A real network starts from random weights and learns them. It
              measures its <Term id="loss">loss</Term>, finds the <Term id="gradient">gradient</Term>, and takes a small
              step of <Term id="gradientDescent">gradient descent</Term>, many times over. The next page shows how it
              finds the gradient. Here you can watch what those steps do. This network is small, but it trains for real
              in your browser.
            </>
          }
          ja={
            <>
              いまの層の重みは、手で選んだものでした。実際のネットワークは、ランダムな重みから始めて、学習で重みを見つけます。
              <Term id="loss">損失</Term>を測り、<Term id="gradient">勾配</Term>を求め、
              <Term id="gradientDescent">勾配降下法</Term>
              で重みを少しだけ動かす、という手順を何度も繰り返すのです。勾配の求め方は次のページで学ぶので、ここでは、各ステップで何が起こるかを見てみましょう。小さなネットワークですが、ブラウザの中で本当に学習しています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Train a network in your browser", ja: "ブラウザの中でネットワークを学習させる" }}
        hint={{
          en: "The orange points form a ring around the blue ones. Press Train with 2 hidden neurons. Then find the smallest number that solves it. Last, set the activation function to None and try again with 8.",
          ja: "青い点のまわりを、オレンジの点が輪になって囲んでいます。まず、隠れ層のニューロンを2個にして「学習する」を押しましょう。次に、解くのに必要な最小の個数を探します。最後に、活性化関数を「なし」にして、8個でもう一度試してください。",
        }}
      >
        <Trainer />
      </Stage>
      <p>
        <T
          en={
            <>
              Three lines can close a shape around the blue points, so three neurons are enough for the ring. More
              neurons can trace more complicated shapes. The{" "}
              <Term id="universalApproximation">universal approximation theorem</Term> says how far this goes. One
              hidden layer, if it is wide enough, can come as close as you like to any continuous function on a limited
              range. A continuous function is one without jumps. But the theorem only says that good weights exist. It does not say how wide the
              layer must be for a given task, or that training will find those weights.
            </>
          }
          ja={
            <>
              3本の線があれば青い点を囲めるので、輪の問題はニューロン3個で解けます。ニューロンを増やせば、もっと複雑な形もなぞれます。これがどこまで通用するかを示すのが、
              <Term id="universalApproximation">普遍近似定理</Term>
              です。隠れ層が1つでも、十分に幅が広ければ、限られた範囲の連続関数（値が途中で飛ばない関数）には、どれでも好きなだけ近づけます。ただし、この定理が言っているのは、よい重みが存在するということだけです。ある課題にどれだけの幅が必要なのか、学習でその重みが見つかるのかまでは教えてくれません。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                A <Term id="llm">large language model</Term> is made of the same parts. The largest GPT-3 model, from
                2020, stacks 96 layers of its main block, and passes 12,288 numbers per <Term id="token">token</Term>{" "}
                from each block to the next. Its <Term id="parameter">parameters</Term> add up to 175 billion numbers.
              </>
            }
            ja={
              <>
                <Term id="llm">大規模言語モデル</Term>
                も、同じ部品でできています。たとえば、2020年に発表されたGPT-3の最大のモデルでは、中心となるブロックが96層重なり、
                <Term id="token">トークン</Term>
                1つにつき12,288個の数がブロックから次のブロックへ渡されます。
                <Term id="parameter">パラメータ</Term>
                は、合わせて1750億個にもなります。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
