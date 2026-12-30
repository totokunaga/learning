import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { DrawSamples } from "./DrawSamples";
import { FitBell } from "./FitBell";
import { FlaggedEssays } from "./FlaggedEssays";

export default function ProbabilityLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Put numbers on chance" ja="偶然を数で表す" />
      </h2>
      <p>
        <T
          en={
            <>
              Nobody can say for sure which word comes next in a sentence. So a language <Term id="model">model</Term> gives
              every possible word a probability, a number from 0 to 1. To read what a model says, you need a few words from
              probability.
            </>
          }
          ja={
            <>
              文章の次に来る単語を、確実に言い当てることはだれにもできません。そこで言語
              <Term id="model">モデル</Term>
              は、候補となるすべての単語に、0から1までの確率をつけます。モデルの出力を読み取るには、確率の言葉をいくつか知っておく必要があります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A <Term id="randomVariable">random variable</Term> is a quantity decided by chance, such as the number a die
              shows. Its <Term id="probabilityDistribution">probability distribution</Term> lists each outcome with its
              probability. Two numbers sum it up. The <Term id="expectedValue">expected value</Term> is the average over a
              huge number of tries. For a fair die it is 3.5, a number you can never roll. The{" "}
              <Term id="variance">variance</Term> says how widely the outcomes spread around that average. Its square root,
              the standard deviation, has the same unit as the outcomes, so it is easier to read.
            </>
          }
          ja={
            <>
              サイコロの目のように、偶然によって値が決まる量を
              <Term id="randomVariable">確率変数</Term>
              と呼びます。そして、起こりうる結果とそれぞれの確率をまとめたものが
              <Term id="probabilityDistribution">確率分布</Term>
              です。分布の特徴は、2つの数で要約できます。1つ目の
              <Term id="expectedValue">期待値</Term>
              は、とてもたくさん試したときの平均です。公平なサイコロの期待値は3.5で、実際には決して出ない目です。2つ目の
              <Term id="variance">分散</Term>
              は、結果がその平均のまわりにどれくらい広く散らばるかを表します。分散の平方根を標準偏差と呼び、こちらは元の結果と同じ単位になるので、読み取りやすくなります。
            </>
          }
        />
      </p>

      <h2>
        <T en="Learn from samples" ja="サンプルから学ぶ" />
      </h2>
      <p>
        <T
          en={
            <>
              In real work you rarely know the distribution. You only see samples, which are outcomes drawn from it. The
              average of your samples is an estimate of the expected value. With few samples it jumps around, and with many
              it settles. Its typical error is the standard deviation divided by <Tex tex="\sqrt{n}" />, where n is the
              number of samples. So to cut the error in half, you need 4 times as many.
            </>
          }
          ja={
            <>
              実際には、分布があらかじめわかっていることはほとんどありません。手に入るのは、その分布から取り出された結果、つまりサンプルだけです。サンプルの平均は、期待値の推定値になります。数が少ないうちは大きく揺れますが、増えるにつれて落ち着いていきます。サンプルの数をnとすると、ずれの大きさの目安は、標準偏差を
              <Tex tex="\sqrt{n}" />
              で割った値です。そのため、ずれを半分にするには、4倍のサンプルが必要です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              An estimate should come with a range. A 95% <Term id="confidenceInterval">confidence interval</Term> is built
              so that, if you repeated the whole experiment 100 times, about 95 of the ranges would contain the true value.
              For an average of many samples, it is roughly the average plus or minus 2 typical errors.
            </>
          }
          ja={
            <>
              推定値には、範囲も添えるべきです。95%
              <Term id="confidenceInterval">信頼区間</Term>
              は、同じ実験を100回繰り返すと、そのうちおよそ95回で、求めた範囲に本当の値が入るように作られています。たくさんのサンプルの平均なら、おおまかには「平均
              ± ずれの目安の2倍」です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Watch the average settle", ja: "平均が落ち着くまで" }}
        hint={{
          en: "Guess the expected value of each game before you draw. Then compare the fair die with the prize ticket. Which one needs more draws before its average stops jumping, and why?",
          ja: "引く前に、それぞれの期待値を予想しましょう。次に、公平なサイコロと当たりくじを比べます。平均の揺れが収まるまでに、より多く引かなければならないのはどちらでしょうか？その理由も考えてみましょう。",
        }}
      >
        <DrawSamples />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Training uses the same fact. To save time, it estimates the <Term id="gradient">gradient</Term> from a small{" "}
                <Term id="batch">batch</Term> of examples instead of all of them. A batch 4 times as large gives an estimate
                with half the noise.
              </>
            }
            ja={
              <>
                学習でも、この性質を利用しています。時間を節約するために、すべての例ではなく、小さな
                <Term id="batch">バッチ</Term>
                だけから
                <Term id="gradient">勾配</Term>
                を推定するのです。バッチを4倍の大きさにすると、推定のノイズは半分になります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Update a belief" ja="情報を得て、確率を更新する" />
      </h2>
      <p>
        <T
          en={
            <>
              Probabilities change when you learn something. The probability of A once you know B is a{" "}
              <Term id="conditionalProbability">conditional probability</Term>, written P(A | B). A language model
              computes exactly this. It gives P(next word | the words so far).
            </>
          }
          ja={
            <>
              新しい情報が手に入ると、確率は変わります。Bが起きたとわかっているときにAが起こる確率を、
              <Term id="conditionalProbability">条件付き確率</Term>
              と呼び、P(A | B) と書きます。言語モデルが計算しているのも、まさにこの条件付き確率で、P(次の単語 |
              ここまでの単語) を出力します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Do not mix up P(A | B) and P(B | A). Say a detector flags essays written by AI. It flags 90% of the AI essays,
              and by mistake 10% of the human ones. These numbers are made up. Now an essay is flagged. How likely is it
              that AI wrote it? Not 90%. The answer also depends on how common AI essays were before you looked.{" "}
              <Term id="bayesRule">Bayes' rule</Term> puts the pieces together.
            </>
          }
          ja={
            <>
              ただし、P(A | B) と P(B | A)
              を取り違えないように注意が必要です。たとえば、AIが書いた作文に「AI作成の疑いあり」という印（フラグ）を付ける判定ツールがあるとします。このツールは、AIの作文の90%にフラグを付けますが、人の作文の10%にも誤って付けてしまいます（数字は架空のものです）。では、ある作文にフラグが付いたとき、それをAIが書いた確率はどれくらいでしょうか？90%ではありません。答えは、調べる前の時点で、AIの作文がどれくらい多かったかにも左右されます。これらをまとめて計算するのが、
              <Term id="bayesRule">ベイズの定理</Term>
              です。
            </>
          }
        />
      </p>
      <Formula
        tex="P(A \mid B) = \frac{P(B \mid A)\, P(A)}{P(B)}"
        say={{
          en: "To get the chance of A after you see B, take the chance of A before, multiply by how often A leads to B, and divide by how often B happens at all.",
          ja: "Bを見たあとでのAの確率は、Bを見る前のAの確率に、AのときにBが起こる確率を掛け、Bがそもそも起こる確率で割ったものです。",
        }}
        parts={[
          { tex: "A", means: { en: "here, AI wrote the essay", ja: "ここでは「AIが作文を書いた」" } },
          { tex: "B", means: { en: "here, the essay is flagged", ja: "ここでは「作文にフラグが付いた」" } },
          { tex: "P(A \\mid B)", means: { en: "the probability of A when you know that B happened", ja: "Bが起きたとわかっているときの、Aの確率" } },
        ]}
      />
      <Stage
        title={{ en: "A flagged essay", ja: "フラグの付いた作文" }}
        hint={{
          en: "Guess P(AI | flag), then sort the essays to see it. Next, find two different ways to push it above 80%. Which one could a detector's maker control?",
          ja: "P(AI | フラグ) を予想してから、作文を分けて確かめましょう。次に、この確率を80%より大きくする方法を2つ見つけます。そのうち、判定ツールの開発者が自分で変えられるのはどちらでしょうか？",
        }}
      >
        <FlaggedEssays />
      </Stage>

      <h2>
        <T en="Find the curve that explains the data" ja="データをうまく説明する曲線を探す" />
      </h2>
      <p>
        <T
          en={
            <>
              Add up many small random effects and the total tends to follow a{" "}
              <Term id="normalDistribution">normal distribution</Term>, the bell curve. Two numbers describe it. The mean,
              another word for the average, sets its middle, and the standard deviation sets its width.
            </>
          }
          ja={
            <>
              小さな偶然の影響をたくさん足し合わせると、その合計は
              <Term id="normalDistribution">正規分布</Term>
              に近づく傾向があります。正規分布は釣り鐘型の曲線で、中央の位置を決める平均と、幅を決める標準偏差という2つの数だけで決まります。
            </>
          }
        />
      </p>
      <RealPhotos ids={["galton-board"]} />
      <p>
        <T
          en={
            <>
              Say you have some data and believe it comes from a bell curve. Which one? Try a curve and read its height at
              each data point. The heights multiplied together are the likelihood. It is large when the curve is tall where
              the data is. <Term id="maximumLikelihood">Maximum likelihood</Term> means picking the curve with the largest
              value. A product of many small numbers soon gets too small for a computer to store, so people add the
              logarithms instead. The log-likelihood has its maximum at the same curve.
            </>
          }
          ja={
            <>
              いま手元にデータがあり、それが正規分布から来ていると考えているとします。では、どの曲線から来たのでしょうか？まず曲線を1つ選び、それぞれのデータ点での高さを読み取ります。その高さをすべて掛け合わせた値を、尤度と呼びます。データのあるところで曲線が高いほど、尤度は大きくなります。この尤度がもっとも大きくなる曲線を選ぶ方法が、
              <Term id="maximumLikelihood">最尤推定</Term>
              です。ただし、小さな数をたくさん掛けると、値はすぐにコンピュータで表せないほど小さくなります。そのため、代わりに対数を取って足し合わせます。この対数尤度も、同じ曲線で最大になります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Slide the bell over the data", ja: "曲線をデータに合わせる" }}
        hint={{
          en: "Eight buses came late, by the minutes shown (made-up data). Drag the top of the curve sideways to move it, and up or down to change its width. Make the log-likelihood as high as you can. Where does the best curve sit?",
          ja: "8台のバスが、図に示した分だけ遅れました（架空のデータです）。曲線の頂上を左右にドラッグすると位置が、上下にドラッグすると幅が変わります。対数尤度をできるだけ大きくしましょう。いちばんよい曲線は、どこに来るでしょうか？",
        }}
      >
        <FitBell />
      </Stage>
      <p>
        <T
          en={
            <>
              A language model learns the same way. The curve becomes a <Term id="neuralNetwork">neural network</Term>, the
              mean and width become billions of <Term id="parameter">parameters</Term>, and the data is real text. Training
              looks for the parameters that make that text as likely as possible. The{" "}
              <a href="#math/information-theory">next page</a> turns this into a number to make small.
            </>
          }
          ja={
            <>
              言語モデルも、同じ考え方で学習します。曲線の代わりに
              <Term id="neuralNetwork">ニューラルネットワーク</Term>
              、平均と幅の代わりに数十億個の
              <Term id="parameter">パラメータ</Term>
              、そしてデータとして実際の文章を使います。学習とは、その文章がもっとも起こりやすくなるようなパラメータを探すことなのです。
              <a href="#math/information-theory">次のページ</a>
              では、これを「小さくすべき1つの数」に言いかえます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
