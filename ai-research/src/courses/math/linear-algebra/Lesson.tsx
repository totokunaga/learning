import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { Arrows } from "./Arrows";
import { MovePlane } from "./MovePlane";
import { OnlyStretch } from "./OnlyStretch";
import { RowTimesColumn } from "./RowTimesColumn";
import "./Lesson.css";

export default function LinearAlgebraLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="A vector is a list of numbers" ja="ベクトルは、数を並べたもの" />
      </h2>
      <p>
        <T
          en={
            <>
              A computer cannot work with a word, a photo, or a song directly. It needs numbers. So the first step in AI
              is to describe each thing with a list of numbers, called a <Term id="vector">vector</Term>. A house could be
              (3, 120), for 3 rooms and 120 square meters. With two numbers you can draw the vector as an arrow on paper.
              Language models use thousands of numbers per word. You cannot draw that, but the arithmetic is the same.
            </>
          }
          ja={
            <>
              コンピュータは、言葉や写真や曲をそのままでは扱えず、数に直す必要があります。そこでAIでは、まずそれぞれのものを数の並びで表します。この並びを
              <Term id="vector">ベクトル</Term>
              と呼びます。たとえば、部屋が3つで広さが120平方メートルの家は、(3, 120)
              と表せます。数が2つなら、紙の上に矢印として描けます。言語モデルでは、1つの単語を数千個の数で表すので、さすがに絵には描けませんが、計算のしかたは同じです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              To compare two vectors, multiply the matching numbers and add the results. This is the{" "}
              <Term id="dotProduct">dot product</Term>. It grows when the arrows point the same way, and it also grows when
              they get longer. The length of a vector is its <Term id="norm">norm</Term>, written <Tex tex="\lVert a \rVert" />.
              Square each number, add them, and take the square root, as in Pythagoras' theorem, so (3, 4) has norm 5.
              Divide the dot product by both norms and only the direction is left. That is{" "}
              <Term id="cosineSimilarity">cosine similarity</Term>, a number from -1 to 1.
            </>
          }
          ja={
            <>
              2つのベクトルを比べるには、同じ位置にある数どうしを掛けて、結果を足し合わせます。これが
              <Term id="dotProduct">内積</Term>
              です。内積は、矢印の向きがそろうほど大きくなりますが、矢印が長くなっても大きくなります。ベクトルの長さは
              <Term id="norm">ノルム</Term>
              と呼び、
              <Tex tex="\lVert a \rVert" />
              と書きます。三平方の定理と同じように、数をそれぞれ2乗して足し、平方根を取るので、(3, 4) のノルムは5です。内積を両方のノルムで割ると、向きの違いだけが残ります。この値を
              <Term id="cosineSimilarity">コサイン類似度</Term>
              と呼び、-1から1までの数になります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Compare two arrows", ja: "2本の矢印を比べる" }}
        hint={{
          en: "Drag the round tips. Make the dot product exactly 0. Then make it negative. Last, double the length of one arrow and see which of the three numbers changes.",
          ja: "丸い先端をドラッグしましょう。まず、内積をちょうど0にしてみます。次に、マイナスにしてみます。最後に、片方の矢印の長さを2倍にして、3つの数のうちどれが変わるかを確かめましょう。",
        }}
      >
        <Arrows />
      </Stage>

      <h2>
        <T en="A matrix moves space" ja="行列は空間を動かす" />
      </h2>
      <p>
        <T
          en={
            <>
              A <Term id="matrix">matrix</Term> is a table of numbers. You can store data in one, such as the brightness of
              every pixel in a photo. But a matrix can also act. Multiply a vector by it and you get a new vector, so the
              matrix moves every arrow to a new place.
            </>
          }
          ja={
            <>
              <Term id="matrix">行列</Term>
              は、数を並べた表です。写真のすべての画素の明るさのように、データを入れておくのに使えます。しかし、行列にはもう1つの役割があります。ベクトルに掛けると新しいベクトルになるので、行列はすべての矢印を新しい場所へ動かすことになります。
            </>
          }
        />
      </p>
      <Formula
        tex="\begin{bmatrix} a & b \\ c & d \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} ax + by \\ cx + dy \end{bmatrix}"
        say={{
          en: "Each new number is the dot product of one row of the matrix with the old vector.",
          ja: "新しい数はそれぞれ、行列の1つの行と、元のベクトルとの内積です。",
        }}
        parts={[
          { tex: "a, b, c, d", means: { en: "the numbers in the matrix", ja: "行列の中の数" } },
          { tex: "x, y", means: { en: "the old position", ja: "元の位置" } },
        ]}
      />
      <Stage
        title={{ en: "Move the whole plane", ja: "平面全体を動かす" }}
        hint={{
          en: "Try each button and watch the letter F. Then choose Flatten and look at the grid. Can you find other slider settings that flatten the plane?",
          ja: "ボタンを1つずつ押して、文字Fの動きを見ましょう。次に「つぶす」を選び、格子がどうなるかを見ます。スライダーを動かして、平面がつぶれる組み合わせをほかにも見つけられるでしょうか？",
        }}
      >
        <MovePlane />
      </Stage>
      <p>
        <T
          en={
            <>
              The number of independent directions that survive is the <Term id="rank">rank</Term>. When a matrix flattens
              the plane onto a line, its rank is 1. Researchers use this on purpose. A low-rank matrix holds less
              information, so it can be stored in less memory. You will meet that trick again in{" "}
              <a href="#align/peft">fine-tuning with LoRA</a>.
            </>
          }
          ja={
            <>
              つぶれずに残る独立な方向の数を、行列の
              <Term id="rank">ランク</Term>
              と呼びます。平面を1本の直線につぶす行列なら、ランクは1です。研究者は、この性質をわざと利用します。ランクの低い行列は持っている情報が少ないので、その分少ないメモリで保存できるからです。この工夫は、
              <a href="#align/peft">LoRAを使ったファインチューニング</a>
              でもう一度出てきます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["lcd-subpixels"]} />

      <h2>
        <T en="Many dot products at once" ja="たくさんの内積を一度に" />
      </h2>
      <p>
        <T
          en={
            <>
              With <Term id="matrixMultiplication">matrix multiplication</Term> you handle many vectors in one go. Each
              cell of the result is one dot product: a row of the first matrix with a column of the second. The two must
              have the same length, so the inner sizes have to match. A 3 × 2 matrix times a 2 × 2 matrix gives a 3 × 2
              matrix. In general, <Tex tex="(m \times n)(n \times p)" /> gives <Tex tex="m \times p" />.
            </>
          }
          ja={
            <>
              <Term id="matrixMultiplication">行列の積</Term>
              を使うと、たくさんのベクトルをまとめて計算できます。結果の各マスは、1つ目の行列の行と、2つ目の行列の列との内積です。この2つは同じ長さでなければならないので、内側のサイズが一致している必要があります。たとえば、3
              × 2 の行列に 2 × 2 の行列を掛けると、3 × 2 の行列になります。一般に、
              <Tex tex="(m \times n)(n \times p)" />
              の結果は
              <Tex tex="m \times p" />
              です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Row times column", ja: "行と列を掛ける" }}
        hint={{
          en: "Before each step, work out the next cell in your head. Then press Next step to check.",
          ja: "進む前に、次のマスに入る数を頭の中で計算してみましょう。そのあと「次へ進む」を押して確かめます。",
        }}
      >
        <RowTimesColumn />
      </Stage>
      <p>
        <T
          en={
            <>
              Often you need every row of one matrix against every row of another, such as the vector of every word against
              the vector of every other word. A product pairs rows with columns, so first turn the rows of the second matrix into columns. That is its{" "}
              <Term id="transpose">transpose</Term>. The 3 × 2 matrix A above becomes a 2 × 3
              matrix, written <Tex tex="A^\top" />. Then <Tex tex="A A^\top" /> is 3 × 3 and holds the dot product of every
              row of A with every row. Row 1 with row 2 gives 4 × 1 + 2 × 5 = 14. The <Term id="attention">attention</Term> step of a language model
              computes <Tex tex="QK^\top" /> in exactly this way.
            </>
          }
          ja={
            <>
              ある行列のすべての行と、別の行列のすべての行との内積がほしいことはよくあります。たとえば、すべての単語のベクトルを、ほかのすべての単語のベクトルと比べたい場合です。しかし、行列の積が組み合わせるのは行と列なので、まず2つ目の行列の行と列を入れ替えます。この操作を
              <Term id="transpose">転置</Term>
              と呼びます。上の 3 × 2 の行列Aを転置すると 2 × 3 の行列になり、
              <Tex tex="A^\top" />
              と書きます。すると
              <Tex tex="A A^\top" />
              は 3 × 3 の行列になり、Aのどの行とどの行の内積も入っています。たとえば、1行目と2行目なら 4 × 1 + 2 × 5 = 14 です。言語モデルの
              <Term id="attention">アテンション</Term>
              が計算する
              <Tex tex="QK^\top" />
              も、まさにこの形です。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                One <Term id="layer">layer</Term> of a <Term id="neuralNetwork">neural network</Term> is mostly one matrix
                multiplication. The data is one matrix, and the numbers the network learned are the other. Each cell can be
                computed without waiting for the rest, so a chip with thousands of small workers can fill many cells at the
                same time. That is why AI runs on <Term id="gpu">GPUs</Term>.
              </>
            }
            ja={
              <>
                <Term id="neuralNetwork">ニューラルネットワーク</Term>
                の1つの
                <Term id="layer">層</Term>
                で行う計算は、ほとんどが1回の行列の積です。片方の行列がデータで、もう片方がネットワークの学習した数です。どのマスも、ほかのマスの結果を待たずに計算できるので、何千もの小さな演算ユニットを持つチップなら、たくさんのマスを同時に埋められます。AIの計算に
                <Term id="gpu">GPU</Term>
                が使われるのは、このためです。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Directions a matrix only stretches" ja="行列が伸ばすだけの方向" />
      </h2>
      <p>
        <T
          en={
            <>
              When a matrix moves the plane, most arrows change direction. A few special directions do not turn. The matrix
              only stretches them, shrinks them, or flips them. An arrow like that is an{" "}
              <Term id="eigenvector">eigenvector</Term>, and the factor is its eigenvalue. Take the matrix with rows (2, 0)
              and (0, 0.5). It sends (1, 0) to (2, 0) and (0, 1) to (0, 0.5), so both are eigenvectors, with eigenvalues 2
              and 0.5. But (1, 1) goes to (2, 0.5), which points somewhere else.
            </>
          }
          ja={
            <>
              行列で平面を動かすと、ほとんどの矢印は向きが変わります。しかし、向きが変わらない特別な方向もいくつかあり、行列はその方向の矢印を伸ばすか、縮めるか、反対向きにするだけです。このような矢印を
              <Term id="eigenvector">固有ベクトル</Term>
              と呼び、その倍率を固有値と呼びます。たとえば、行が (2, 0) と (0, 0.5) の行列は、(1, 0) を (2, 0) に、(0, 1) を (0, 0.5)
              に移します。そのため、この2つはどちらも固有ベクトルで、固有値はそれぞれ2と0.5です。一方、(1, 1) は (2, 0.5)
              に移り、別の向きを指してしまいます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Eigenvectors tell you what happens when the same matrix is applied again and again. Ten
              times through this matrix multiplies the first direction by 2¹⁰ = 1,024 and the second by 0.5¹⁰, about 0.001.
              So almost any arrow ends up pointing along the direction with the largest eigenvalue. The same idea finds the
              main axes of data, and it sets the largest safe <Term id="learningRate">learning rate</Term> in{" "}
              <a href="#math/optimization">Optimization theory</a>.
            </>
          }
          ja={
            <>
              固有ベクトルを見ると、同じ行列を何度も掛けたときに何が起こるかがわかります。この行列を10回掛けると、1つ目の方向は
              2¹⁰ = 1,024 倍に、2つ目の方向は 0.5¹⁰、つまり約0.001倍になります。そのため、ほとんどどんな矢印も、最後は固有値がいちばん大きい方向を向きます。同じ考え方は、データの主な軸を見つけるときにも使われ、
              <a href="#math/optimization">最適化理論</a>
              では、安全に使える
              <Term id="learningRate">学習率</Term>
              の上限を決めます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Find the arrows that do not turn", ja: "向きが変わらない矢印を探す" }}
        hint={{
          en: "Turn v with the slider or its round tip. For Stretch, find both directions where Mv lies on the same line as v. Then switch to Symmetric. Where are its directions, and what happens to v along the second one? How many can you find for Slant, and for Rotate? Check with Show the answer.",
          ja: "スライダーか、vの先の丸を使って、vを回しましょう。まず「伸ばす」で、Mvがvと同じ直線に乗る方向を2つとも見つけます。次に「対称」に切り替えます。その方向はどこにあり、2つ目の方向ではvに何が起こるでしょうか？「傾ける」と「回す」では、いくつ見つかるでしょうか？最後に「答えを見る」で確かめます。",
        }}
      >
        <OnlyStretch />
      </Stage>
      <p>
        <T
          en={
            <>
              Symmetric had two eigenvectors at a right angle. That always happens when a matrix equals its own transpose,
              which is what symmetric means. But Slant has only one eigenvector and Rotate has none, so eigenvectors cannot
              describe every matrix. A different split can. Every matrix is three moves in a row: a turn, a stretch along the
              axes, and another turn, where a turn may include a mirror flip. (When the matrix is not square, the stretch also adds
              or drops dimensions.) This is the singular value decomposition,{" "}
              <Tex tex="M = U \Sigma V^\top" />, and the stretch factors are the{" "}
              <Term id="singularValue">singular values</Term>. You can read them in the stage. The dashed circle of arrows v
              becomes the dashed oval, and its longest and shortest half-widths are the singular values. For Slant they are
              1.62 and 0.62, although its only eigenvalue is 1.
            </>
          }
          ja={
            <>
              「対称」には、直角に交わる2つの固有ベクトルがありました。行列が自分の転置と等しいときには、いつもこうなります。そのような行列を、対称行列と呼びます。一方、「傾ける」には固有ベクトルが1つしかなく、「回す」には1つもありません。つまり、固有ベクトルだけでは、すべての行列を言い表せないのです。そこで、別の分け方を使います。どんな行列も「回す、軸に沿って伸び縮みさせる、もう一度回す」という3つの動きを続けたものとして表せます。ここでの「回す」には、鏡に映したような裏返しも含みます。（正方形でない行列では、伸び縮みのときに次元数も増えたり減ったりします。）これを特異値分解と呼び、
              <Tex tex="M = U \Sigma V^\top" />
              と書きます。そして、伸び縮みの倍率を
              <Term id="singularValue">特異値</Term>
              と呼びます。特異値は、上のステージでも読み取れます。点線の円の上にある矢印vは、点線の楕円に移ります。その楕円のいちばん長い半径といちばん短い半径が、特異値です。「傾ける」なら1.62と0.62で、固有値がただ1つ、1であるのとは違います。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Keep only the largest stretches and set the rest to 0. The result is the closest matrix of that lower rank, as Eckart and Young proved in 1936. A 1,000 × 1,000 matrix holds a million
              numbers, and its best rank-8 copy needs only 16,008: two 1,000 × 8 matrices and 8 stretches.{" "}
              <a href="#ml/unsupervised">PCA</a> uses this decomposition to find the directions along which data spreads
              most, and <a href="#align/peft">LoRA</a> trains an update in the same thin two-matrix shape.
            </>
          }
          ja={
            <>
              いちばん大きな伸び縮みだけを保持し、残りを0にしてみましょう。すると、それより低いランクの行列のうちで、元の行列にもっとも近いものが得られます。これは1936年にEckartとYoungが証明しました。たとえば、1,000 ×
              1,000 の行列には100万個の数が入っていますが、ランク8の最良のコピーなら、1,000 × 8 の行列2つと8つの倍率で、16,008個の数しか必要ありません。
              <a href="#ml/unsupervised">PCA</a>
              は、この分解を使って、データがもっとも大きく散らばる方向を見つけます。また、
              <a href="#align/peft">LoRA</a>
              は、これと同じ細い2つの行列の形で、重みの更新を学習します。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
