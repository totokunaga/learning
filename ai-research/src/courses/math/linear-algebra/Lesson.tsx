import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { Arrows } from "./Arrows";
import { MovePlane } from "./MovePlane";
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
              they get longer. Divide it by both lengths and only the direction is left. That is{" "}
              <Term id="cosineSimilarity">cosine similarity</Term>, a number from -1 to 1.
            </>
          }
          ja={
            <>
              2つのベクトルを比べるには、同じ位置にある数どうしを掛けて、結果を足し合わせます。これが
              <Term id="dotProduct">内積</Term>
              です。内積は、矢印の向きがそろうほど大きくなりますが、矢印が長くなっても大きくなります。そこで両方の長さで割ると、向きの違いだけが残ります。この値を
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
    </MotionConfig>
  );
}
