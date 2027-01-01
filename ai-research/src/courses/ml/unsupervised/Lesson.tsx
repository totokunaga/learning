import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { BestAxis } from "./BestAxis";
import { Bumps } from "./Bumps";
import { Centers } from "./Centers";
import "./Lesson.css";

export default function UnsupervisedLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Find groups without answers" ja="答えなしで、グループを見つける" />
      </h2>
      <p>
        <T
          en={
            <>
              Supervised learning needs a <Term id="label">label</Term> for every example, and someone has to write each one.
              Most data has none. <Term id="unsupervisedLearning">Unsupervised learning</Term> works with the inputs alone
              and looks for structure in them. Take the map below. The doctor John Snow drew one mark for each death in a cholera
              outbreak in London. No mark says what caused the death. But the marks crowd around one water pump, and that
              pattern points to the water.
            </>
          }
          ja={
            <>
              教師あり学習には、すべての例に
              <Term id="label">ラベル</Term>
              が必要で、ラベルは人が1つずつ書かなければなりません。しかし、世の中のデータのほとんどにはラベルがありません。
              <Term id="unsupervisedLearning">教師なし学習</Term>
              では、入力だけを使って、その中にある構造を探します。たとえば下の地図は、医師のジョン・スノウが、ロンドンで起きたコレラの流行による死者を1人ずつ記したものです。どの印にも、死の原因は書かれていません。しかし、印はある1つの井戸のポンプのまわりに集まっていて、水が原因であることをうかがわせます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["snow-cholera-map"]} />
      <p>
        <T
          en={
            <>
              Splitting data into groups of similar examples is called <Term id="clustering">clustering</Term>. The best
              known method is <Term id="kMeans">k-means</Term>. You choose a number of groups, k, and place k centers
              anywhere. Then two steps repeat. First, give every point to its nearest center. Second, move each center to
              the average position of its points, called the <Term id="centroid">centroid</Term>. Stop when nothing changes.
            </>
          }
          ja={
            <>
              データを、似た例どうしのグループに分けることを
              <Term id="clustering">クラスタリング</Term>
              と呼びます。もっともよく知られた方法が
              <Term id="kMeans">k平均法</Term>
              です。まず、グループの数kを決め、k個の中心を好きな場所に置きます。あとは、2つの手順の繰り返しです。1つ目の手順では、すべての点を、いちばん近い中心に割り当てます。2つ目の手順では、それぞれの中心を、自分の点の平均の位置へ動かします。この位置を
              <Term id="centroid">重心</Term>
              と呼びます。何も変わらなくなったら終わりです。
            </>
          }
        />
      </p>
      <Formula
        tex="J = \frac{1}{n} \sum_{i=1}^{n} \lVert x_i - \mu_{c(i)} \rVert^2"
        say={{
          en: "K-means tries to make this small: the average squared distance from each point to the center it belongs to. Neither step can raise it.",
          ja: "k平均法が小さくしようとするのは、それぞれの点から、その点が属する中心までの距離を2乗し、平均した値です。どちらの手順でも、この値が増えることはありません。",
        }}
        parts={[
          { tex: "x_i", means: { en: "point number i", ja: "i番目の点" } },
          { tex: "c(i)", means: { en: "the number of the center that point belongs to", ja: "その点が属する中心の番号" } },
          { tex: "\\mu_{c(i)}", means: { en: "the position of that center", ja: "その中心の位置" } },
        ]}
      />
      <Stage
        title={{ en: "Run k-means by hand", ja: "k平均法を手で動かす" }}
        hint={{
          en: "Press the first button again and again and watch the two steps take turns. The start is a bad one on purpose. Do the centers still find the four groups? Drag them to better places and try again. Then raise k from 1 to 5. Does the average squared distance ever go up?",
          ja: "いちばん左のボタンを何度も押して、2つの手順が交互に進むようすを見ましょう。最初の中心は、わざと悪い場所に置いてあります。それでも4つのグループを見つけられるでしょうか？次に、中心をもっとよい場所へドラッグして、もう一度試します。最後に、kを1から5まで増やします。距離の2乗の平均が増えることはあるでしょうか？",
        }}
      >
        <Centers />
      </Stage>
      <p>
        <T
          en={
            <>
              You saw two limits. A bad start can leave the centers stuck, so people run k-means several times and keep the
              best result. And the best fit always gets closer with more centers, so the distance alone cannot tell you the right k.
              Researchers use the same method on training data for language models. The SemDeDup project grouped documents
              with 11,000 centers, then searched inside each group for texts that say nearly the same thing.
            </>
          }
          ja={
            <>
              このデモから、2つの限界がわかります。まず、始め方が悪いと、中心が途中で行きづまることがあります。そのため、ふつうはk平均法を何度か動かして、いちばんよい結果を選びます。また、中心を増やせば、いちばんよい結果の距離は必ず縮むので、距離だけを見ても、正しいkは決められません。同じ方法は、言語モデルの学習データを整えるときにも使われています。SemDeDupという研究では、文書を11,000個の中心でグループに分け、それぞれのグループの中から、ほぼ同じ内容の文章を探しました。
            </>
          }
        />
      </p>

      <h2>
        <T en="Say the same with fewer numbers" ja="もっと少ない数で、同じことを伝える" />
      </h2>
      <p>
        <T
          en={
            <>
              A data point may have thousands of numbers, and nobody can draw that. Often the numbers move together, so many
              of them are unnecessary. <Term id="dimensionalityReduction">Dimensionality reduction</Term> replaces them with
              a few new ones. The classic method is <Term id="pca">principal component analysis (PCA)</Term>. Think of a lamp
              that throws the shadow of each point onto a line. A good line keeps the shadows far apart, because then you can
              still tell the points from each other. The average squared distance of the shadows from their middle is their{" "}
              <Term id="variance">variance</Term>. PCA picks the line where it is largest.
            </>
          }
          ja={
            <>
              1つのデータ点が何千もの数でできていると、図には描けません。しかし、それらの数は一緒に増えたり減ったりすることが多く、その場合、多くの数は余分です。
              <Term id="dimensionalityReduction">次元削減</Term>
              では、元の数を、少ない個数の新しい数に置き換えます。代表的な方法が
              <Term id="pca">主成分分析（PCA）</Term>
              です。光を当てて、それぞれの点の影を1本の直線に落とすところを想像してください。影どうしが離れているほど、元の点を区別しやすいので、よい直線だといえます。影の真ん中からの距離を2乗して平均した値が、影の
              <Term id="variance">分散</Term>
              です。PCAは、この分散がいちばん大きくなる直線を選びます。
            </>
          }
        />
      </p>
      <Formula
        tex="\text{variance}(u) = \frac{1}{n} \sum_{i=1}^{n} \bigl( u \cdot (x_i - \bar{x}) \bigr)^2"
        say={{
          en: "Measure every point from the average point, take the dot product with the direction of the axis to get its shadow, and average the squares.",
          ja: "それぞれの点を平均の点から測り、軸の向きとの内積を取ると、影の位置が出ます。その位置を2乗して平均します。",
        }}
        parts={[
          { tex: "u", means: { en: "the direction of the axis, an arrow of length 1", ja: "軸の向きを表す、長さ1の矢印" } },
          { tex: "x_i", means: { en: "point number i", ja: "i番目の点" } },
          { tex: "\\bar{x}", means: { en: "the average of all points", ja: "すべての点の平均" } },
        ]}
      />
      <Stage
        title={{ en: "Turn the axis", ja: "軸を回す" }}
        hint={{
          en: "Each blue point is a real iris, measured in two places. Turn the axis with the orange handle until the shadows spread out as far as they can. How much variance is left? Now find the worst angle. How many degrees apart are the best and the worst?",
          ja: "青い点は、2か所の長さを測った本物のアヤメです。オレンジの丸をドラッグして軸を回し、影がいちばん広く散らばる角度を探しましょう。分散は何%保持されるでしょうか？次に、いちばん悪い角度を見つけます。最良の角度と最悪の角度は、何度離れているでしょうか？",
        }}
      >
        <BestAxis />
      </Stage>
      <p>
        <T
          en={
            <>
              The button in the stage does not try every angle. It builds a small table from the data, the covariance
              matrix, which holds the variance of each measurement and how strongly the two move together. The best axis is
              the <Term id="eigenvector">eigenvector</Term> of this matrix with the largest eigenvalue, and that eigenvalue
              is the variance the shadows keep. The matrix equals its own transpose, so its eigenvectors meet at a right
              angle, like those of Symmetric on the <a href="#math/linear-algebra">Linear algebra</a> page.
            </>
          }
          ja={
            <>
              ステージのボタンは、すべての角度を試しているわけではありません。データから、共分散行列という小さな表を作ります。この表には、それぞれの測定値の分散と、2つの測定値がどれだけ一緒に増えたり減ったりするかが入っています。最良の軸は、この行列の
              <Term id="eigenvector">固有ベクトル</Term>
              のうち、固有値がいちばん大きいものです。そして、その固有値が、影が保持する分散になります。この行列は自分の転置と等しいので、
              <a href="#math/linear-algebra">線形代数</a>
              のページの「対称」と同じように、固有ベクトルどうしは直角に交わります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              With more numbers per point, PCA finds a second axis at a right angle to the first, then a third, and so on.
              Keep the first two and you can draw the data on a page. Researchers do this to look inside a language model,
              where each word is held as a <Term id="vector">vector</Term> of thousands of numbers. Be careful with such
              pictures. They show only the variance that fits in two directions.
            </>
          }
          ja={
            <>
              1つの点がもっと多くの数でできている場合、PCAは、1本目と直角に交わる2本目の軸、さらに3本目の軸と、順に見つけていきます。最初の2本だけを保持すれば、データを紙に描けます。研究者は、この方法で言語モデルの内部を調べます。モデルの中では、1つの単語が何千もの数の
              <Term id="vector">ベクトル</Term>
              で表されているからです。ただし、こうした図を読むときには注意が必要です。見えているのは、2つの方向に収まった分散だけだからです。
            </>
          }
        />
      </p>

      <h2>
        <T en="Learn how likely each value is" ja="それぞれの値の起こりやすさを学ぶ" />
      </h2>
      <p>
        <T
          en={
            <>
              A third task is <Term id="densityEstimation">density estimation</Term>: from a sample, work out the whole{" "}
              <Term id="probabilityDistribution">probability distribution</Term> it came from. The simplest way is to put a
              small bump on each observed value and add up the bumps. Where many values lie close together, the curve is
              high. Once you have the curve, you can also draw new values from it. A model that can produce new data like this
              is a <Term id="generativeModel">generative model</Term>.
            </>
          }
          ja={
            <>
              3つ目の仕事は
              <Term id="densityEstimation">密度推定</Term>
              です。手元のサンプルから、その元になった
              <Term id="probabilityDistribution">確率分布</Term>
              の全体を推定します。いちばん単純な方法では、観測した値の1つずつに小さな山を置き、すべての山を足し合わせます。値が密集している場所ほど、曲線は高くなります。曲線ができると、そこから新しい値を引くこともできます。このように、新しいデータを作り出せるモデルを
              <Term id="generativeModel">生成モデル</Term>
              と呼びます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Build a curve from bumps", ja: "山を重ねて曲線を作る" }}
        hint={{
          en: "These are 25 waits between eruptions of Old Faithful. Widen the bumps slowly. When does the curve stop chasing single points? When does it hide something real? Draw 20 new waits at each setting and see if they look believable.",
          ja: "オールドフェイスフルの、25回分の待ち時間です。山の幅を少しずつ広げてみましょう。曲線が1つ1つの点を追いかけなくなるのは、どのあたりでしょうか？また、本当にある特徴まで隠してしまうのは、どのあたりでしょうか？幅を変えるたびに新しい待ち時間を20個引いて、本物らしく見えるかも確かめましょう。",
        }}
      >
        <Bumps />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                A language model does density estimation on text. For any beginning, it gives a probability to every possible
                next word, and <Tex tex="P(\text{text})" /> is the product of those probabilities. Writing an answer means
                drawing from that distribution, one word at a time.
              </>
            }
            ja={
              <>
                言語モデルが行っているのは、文章の密度推定です。どんな書き出しに対しても、次に来る単語の候補すべてに確率を与えます。それらの確率を掛け合わせたものが
                <Tex tex="P(\text{文章})" />
                です。そして答えを書くときは、この分布から単語を1つずつ引いています。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
