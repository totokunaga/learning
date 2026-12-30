import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import { NoisySteps } from "./NoisySteps";
import { ThreeRacers } from "./ThreeRacers";
import { RollDown } from "./RollDown";

export default function OptimizationLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Training is walking downhill" ja="学習とは、坂を下りること" />
      </h2>
      <p>
        <T
          en={
            <>
              Picture the <Term id="loss">loss</Term> of a <Term id="model">model</Term> as the height of the ground. Each
              place on the ground is one setting of the <Term id="parameter">parameters</Term>, and training looks for a low
              place. You cannot see this ground. A model has far too many parameters to try every setting. What you can
              compute is the slope where you stand, the <Term id="gradient">gradient</Term>.
            </>
          }
          ja={
            <>
              <Term id="model">モデル</Term>
              の
              <Term id="loss">損失</Term>
              を、地面の高さだと考えてみましょう。地面の上の1つ1つの場所が、
              <Term id="parameter">パラメータ</Term>
              の1通りの組み合わせに当たります。学習とは、その中から低い場所を探すことです。ただし、この地形の全体を見ることはできません。パラメータが多すぎて、すべての組み合わせは試せないからです。計算できるのは、いま立っている場所の傾き、つまり
              <Term id="gradient">勾配</Term>
              だけです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              That is enough for a simple plan. Compute the gradient, take a small step the opposite way, and repeat. This
              is <Term id="gradientDescent">gradient descent</Term>. The <Term id="learningRate">learning rate</Term> sets
              how long the steps are.
            </>
          }
          ja={
            <>
              それだけでも、単純な方法で坂を下りられます。勾配を計算し、その反対の向きへ少しだけ進む、という操作を繰り返すのです。この方法を
              <Term id="gradientDescent">勾配降下法</Term>
              と呼びます。そして、1回にどれだけ進むか、つまりステップ幅を決めるのが
              <Term id="learningRate">学習率</Term>
              です。
            </>
          }
        />
      </p>
      <Formula
        tex="\theta_{t+1} = \theta_t - \eta \, \nabla L(\theta_t)"
        say={{
          en: "The new parameters are the old ones, minus the learning rate times the gradient of the loss.",
          ja: "新しいパラメータは、いまのパラメータから、学習率と損失の勾配の積を引いたものです。",
        }}
        parts={[
          { tex: "\\theta_t", means: { en: "all the parameters after t steps", ja: "tステップ後の、すべてのパラメータ" } },
          { tex: "\\eta", means: { en: "the learning rate, a small positive number", ja: "学習率。小さな正の数" } },
          { tex: "\\nabla L(\\theta_t)", means: { en: "the gradient of the loss at the current parameters", ja: "いまのパラメータでの、損失の勾配" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              The shape of the ground matters. A <Term id="convex">convex</Term> loss is a single bowl, so every way down
              ends at the same lowest value. The loss of a <Term id="neuralNetwork">neural network</Term> is not convex. It
              can have a <Term id="localMinimum">local minimum</Term>, a valley that is not the lowest one.
            </>
          }
          ja={
            <>
              結果は、地形にも左右されます。
              <Term id="convex">凸関数</Term>
              の損失は1つのお椀の形なので、どこから下りても、同じいちばん低い値にたどり着きます。一方、
              <Term id="neuralNetwork">ニューラルネットワーク</Term>
              の損失は凸ではありません。そのため、
              <Term id="localMinimum">局所最小値</Term>
              、つまり、いちばん低いわけではない谷ができることがあります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Pick a learning rate", ja: "学習率を選ぶ" }}
        hint={{
          en: "Play it with the rate as it is. Then find the largest learning rate that still reaches the bottom of the single valley. What happens just above it? Next, choose two valleys and drag the start. Can you make it end in the deeper one from the right side?",
          ja: "まず、最初の学習率のまま再生しましょう。次に、谷が1つのときに底まで着ける、いちばん大きな学習率を探します。それを少し超えると、何が起こるでしょうか？続いて谷を2つにして、出発点をドラッグします。右側から出発して、深いほうの谷にたどり着けるでしょうか？",
        }}
      >
        <RollDown />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en="A common way to pick a learning rate is to start high. If the loss diverges, which means it grows without end, divide the rate by 3 and try again. In his 2012 guide, Yoshua Bengio wrote that the best rate is usually within a factor of 2 of the largest one that does not diverge."
            ja="学習率は、大きめの値から試すのがよくある方法です。損失がどこまでも大きくなることを「発散する」と言います。発散したら、学習率を3分の1にしてやり直します。Yoshua Bengioは2012年の手引きで、最適な学習率はたいてい、発散しない最大の値の2倍以内の範囲にあると書いています。"
          />
        </p>
      </Callout>

      <h2>
        <T en="A rough gradient is good enough" ja="勾配は、おおまかでかまわない" />
      </h2>
      <p>
        <T
          en={
            <>
              The exact gradient needs every training example. Llama 3 405B, from 2024, was trained on 15.6 trillion{" "}
              <Term id="token">tokens</Term>. Reading all of them for a single step would be hopeless. So take a small
              random <Term id="batch">batch</Term>, compute the gradient on that, and step at once. This is{" "}
              <Term id="stochasticGradientDescent">stochastic gradient descent</Term>, where stochastic means random. Each
              step is a bit wrong, but the errors point in random directions and average out.
            </>
          }
          ja={
            <>
              正確な勾配を求めるには、すべての学習データが必要です。しかし、たとえば2024年のLlama 3
              405Bは、15.6兆個の
              <Term id="token">トークン</Term>
              で学習しています。たった1ステップのために、これをすべて読むわけにはいきません。そこで、ランダムに選んだ小さな
              <Term id="batch">バッチ</Term>
              だけで勾配を計算し、すぐに1ステップ進みます。これが
              <Term id="stochasticGradientDescent">確率的勾配降下法</Term>
              です。「確率的」とは、ランダムという意味です。1ステップごとの向きは少しずつ間違っていますが、誤差の向きはばらばらなので、平均すると打ち消し合います。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Same reading, different steps", ja: "同じ量を読んで、どこまで進めるか" }}
        hint={{
          en: "The model is a line with two parameters, a and b. All three settings read the data twice, 128 examples in total. Guess which one ends with the lowest loss. Then play all three.",
          ja: "このモデルは、aとbという2つのパラメータを持つ直線です。3つの設定はどれも、データを2回、合わせて128個の例を読みます。損失がいちばん低くなるのはどれか、予想してから3つとも再生してみましょう。",
        }}
      >
        <NoisySteps />
      </Stage>

      <h2>
        <T en="Narrow valleys and flat saddles" ja="細長い谷と、平らな鞍点" />
      </h2>
      <p>
        <T
          en={
            <>
              Two shapes slow gradient descent down. The first is a long narrow valley. A step short enough for the steep
              walls is tiny along the flat floor. The second is a <Term id="saddlePoint">saddle point</Term>. The ground
              rises in one direction and falls in another, and at the center it is flat. Near it the gradient is almost 0,
              so the steps are too. A 2014 paper by Dauphin and others argues that with many parameters, saddle points are a
              bigger problem than bad local minima.
            </>
          }
          ja={
            <>
              勾配降下法が苦手とする地形が2つあります。1つ目は、細長い谷です。急な壁に合わせてステップ幅を小さくすると、平らな谷底ではほとんど前に進めません。2つ目は
              <Term id="saddlePoint">鞍点</Term>
              です。ある向きには上り、別の向きには下りになっていて、中央は平らです。その近くでは勾配がほとんど0なので、ステップ幅もほとんど0になってしまいます。Dauphinらの2014年の論文は、パラメータの数が多い場合には、質の悪い局所最小値よりも鞍点のほうが大きな問題だと主張しています。
            </>
          }
        />
      </p>
      <RealPhotos ids={["homer-saddle"]} />
      <p>
        <T
          en={
            <>
              <Term id="momentum">Momentum</Term> helps with both. It keeps a fading sum of past gradients, like a heavy ball
              that keeps rolling. Along the floor the gradients agree and the steps grow. Across the valley they change sign
              and cancel. <Term id="adam">Adam</Term> goes further and gives each parameter its own step size.
            </>
          }
          ja={
            <>
              どちらの地形でも役に立つのが
              <Term id="momentum">モメンタム</Term>
              です。重いボールが転がり続けるように、過去の勾配を少しずつ薄めながら足し合わせていきます。谷底に沿った向きでは、勾配の向きがそろうので、ステップ幅がだんだん大きくなります。一方、谷を横切る向きでは、符号が入れ替わるたびに打ち消し合います。
              <Term id="adam">Adam</Term>
              は、これに加えて、パラメータごとにステップ幅を変えます。
            </>
          }
        />
      </p>
      <Formula
        tex="\theta_{t+1} = \theta_t - \eta \, \frac{\hat m_t}{\sqrt{\hat v_t} + \epsilon}"
        say={{
          en: "Adam steps along the recent average gradient, divided by the usual size of the gradient. A parameter with small gradients still takes steps of a useful size.",
          ja: "Adamは、最近の勾配の平均を、勾配のふだんの大きさで割った分だけ進みます。そのため、勾配の小さいパラメータも、十分なステップ幅で動けます。",
        }}
        parts={[
          { tex: "\\hat m_t", means: { en: "the average of recent gradients, which is the momentum part", ja: "最近の勾配の平均。モメンタムに当たる部分" } },
          { tex: "\\hat v_t", means: { en: "the average of recent squared gradients", ja: "最近の勾配を2乗した値の平均" } },
          { tex: "\\epsilon", means: { en: "a tiny number that prevents division by 0", ja: "0で割るのを防ぐための、とても小さな数" } },
        ]}
      />
      <Stage
        title={{ en: "Race three methods", ja: "3つの方法を競争させる" }}
        hint={{
          en: "Guess the winner on each ground, then play. Next, double the learning rates, then double them again. Which method breaks first? Last, drag the start and see if the order changes.",
          ja: "それぞれの地形で、どれが勝つかを予想してから再生しましょう。次に、学習率を2倍、さらにその2倍にします。最初にうまくいかなくなるのは、どの方法でしょうか？最後に、出発点をドラッグして、順位が変わるかを確かめます。",
        }}
      >
        <ThreeRacers />
      </Stage>
      <p>
        <T
          en={
            <>
              This race does not prove that Adam is always best. The order changes with the ground, the start, and the
              rates. What you can see is that Adam works over a wide range of learning rates, while plain gradient descent
              needs a careful choice. That is one reason <Term id="llm">large language models</Term> are usually trained with Adam or its close
              relative AdamW. GPT-3 used Adam and Llama 3 used AdamW. You will tune one in{" "}
              <a href="#pretrain/training">Training methodology</a>.
            </>
          }
          ja={
            <>
              この競争だけで、Adamがいつも最善だと言うことはできません。順位は、地形や出発点、学習率によって変わります。それでも、Adamが幅広い学習率でうまく働くのに対して、ふつうの勾配降下法では学習率を慎重に選ばなければならないことはわかります。
              <Term id="llm">大規模言語モデル</Term>
              の学習で、Adamや、その改良版であるAdamWがよく使われる理由の1つは、ここにあります。実際、GPT-3はAdamを、Llama
              3はAdamWを使いました。設定のしかたは、
              <a href="#pretrain/training">学習の進め方</a>
              で学びます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
