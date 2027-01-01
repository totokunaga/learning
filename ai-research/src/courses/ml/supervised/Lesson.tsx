import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { CodeWalk, Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { FitLine } from "./FitLine";
import { TreeSplit } from "./TreeSplit";
import { Flowers } from "./Flowers";
import { PROGRAM, STEPS } from "./loop";

export default function SupervisedLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Give examples instead of rules" ja="規則の代わりに、例を渡す" />
      </h2>
      <p>
        <T
          en={
            <>
              You can write a program that sorts numbers, because you know the rule. Now try to write one that spots spam
              email. You would list suspicious words, then exceptions, then exceptions to the exceptions.{" "}
              <Term id="supervisedLearning">Supervised learning</Term> turns the job around. You collect examples together
              with the right answers, and the computer finds the rule.
            </>
          }
          ja={
            <>
              数を並べ替えるプログラムなら、規則がわかっているので自分で書けます。では、迷惑メールを見分けるプログラムはどうでしょうか？怪しい単語を並べ、次に例外を並べ、さらにその例外を並べることになり、きりがありません。
              <Term id="supervisedLearning">教師あり学習</Term>
              では、この進め方を逆にします。人は正しい答えのついた例を集めるだけで、規則はコンピュータに見つけさせるのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Here is a real case. Old Faithful is a hot spring in the United States that shoots water into the air every
              60 to 90 minutes or so. The records in this course are decades old, from a time when the waits were
              shorter. Visitors want to know how long they will wait. The National Park Service bases its prediction on
              how long the last eruption lasted. So each example has an input, the length of one eruption, and an answer,
              the wait that followed. An input number like this is a <Term id="feature">feature</Term>. The answer is the{" "}
              <Term id="label">label</Term>. With several features, one example becomes a <Term id="vector">vector</Term>.
            </>
          }
          ja={
            <>
              実際の例を見てみましょう。アメリカにあるオールドフェイスフルは、60〜90分ほどの間隔で熱湯を空へ噴き上げる温泉です。ただし、このコースで使う記録は数十年前のもので、当時は今より待ち時間が短めでした。見物客が知りたいのは、次の噴出まで何分待つかです。国立公園局は、直前の噴出がどれだけ続いたかをもとに、次の時刻を予測しています。つまり、1つの例は、噴出の長さという入力と、そのあとの待ち時間という答えの組です。このような入力の数を
              <Term id="feature">特徴量</Term>
              、答えを
              <Term id="label">ラベル</Term>
              と呼びます。特徴量がいくつもあるときは、1つの例を
              <Term id="vector">ベクトル</Term>
              で表します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Next, choose a <Term id="model">model</Term>, a function with adjustable numbers. The simplest one here is a
              straight line, <Tex tex="\hat{y} = wx + b" />. Its slope <Tex tex="w" /> and height <Tex tex="b" /> are its{" "}
              <Term id="parameter">parameters</Term>. Change them and you get a different rule. A large language model works
              the same way, but it has billions of parameters instead of two.
            </>
          }
          ja={
            <>
              次に、
              <Term id="model">モデル</Term>
              を選びます。モデルとは、調整できる数を中に持つ関数のことです。ここでは、いちばん単純な直線
              <Tex tex="\hat{y} = wx + b" />
              を使います。傾き
              <Tex tex="w" />
              と高さ
              <Tex tex="b" />
              が、このモデルの
              <Term id="parameter">パラメータ</Term>
              です。この2つを変えると、別の規則になります。大規模言語モデルも仕組みは同じですが、パラメータは2個ではなく、何十億個もあります。
            </>
          }
        />
      </p>
      <RealPhotos ids={["old-faithful-sign"]} />

      <h2>
        <T en="One number for how wrong you are" ja="間違いの大きさを、1つの数で表す" />
      </h2>
      <p>
        <T
          en={
            <>
              Which line is best? For each example, take the prediction minus the label. That is the error. Square it, so
              misses above and below both count, and a big miss counts far more than a small one. The average of the squares
              is the <Term id="loss">loss</Term>. Predicting a number this way is <Term id="regression">regression</Term>,
              and with a straight line it is called linear regression.
            </>
          }
          ja={
            <>
              では、どの直線がいちばんよいのでしょうか？まず、例ごとに予測からラベルを引きます。これが誤差です。次に、誤差を2乗します。こうすると、上に外れても下に外れても同じように数えられ、しかも大きな外れほどずっと重く扱われます。最後に、2乗した値を平均したものが
              <Term id="loss">損失</Term>
              です。このように数を予測することを
              <Term id="regression">回帰</Term>
              と呼び、直線を使う場合は線形回帰と呼びます。
            </>
          }
        />
      </p>
      <Formula
        tex="L(w, b) = \frac{1}{n} \sum_{i=1}^{n} (w x_i + b - y_i)^2"
        say={{
          en: "The loss is the average, over all examples, of the squared gap between the prediction and the label.",
          ja: "損失は、予測とラベルの差を2乗し、すべての例で平均した値です。",
        }}
        parts={[
          { tex: "n", means: { en: "the number of examples", ja: "例の数" } },
          { tex: "x_i,\\ y_i", means: { en: "the feature and the label of example number i", ja: "i番目の例の特徴量とラベル" } },
          { tex: "w,\\ b", means: { en: "the parameters, slope and height", ja: "パラメータ（傾きと高さ）" } },
        ]}
      />
      <Stage
        title={{ en: "Fit the line yourself", ja: "自分で直線を合わせる" }}
        hint={{
          en: "Each orange square is one squared error. Drag the two round ends of the line to make the squares as small as you can. Then let gradient descent try from where you stopped. Did you beat it? Last, add the wrong record and run it again. How far does one point pull the line?",
          ja: "オレンジの正方形1つの面積が、誤差の2乗を1つ表します。直線の両端の丸をドラッグして、正方形をできるだけ小さくしてみましょう。次に、その続きを勾配降下法に任せます。自分の直線のほうがよかったでしょうか？最後に、間違った記録を1つ足して、もう一度動かします。1つの点は、直線をどれだけ引っ張るでしょうか？",
        }}
      >
        <FitLine />
      </Stage>

      <p>
        <T
          en={
            <>
              Nobody can drag a billion handles. But the loss is a function of the parameters, so it has a{" "}
              <Term id="gradient">gradient</Term>, and <Term id="gradientDescent">gradient descent</Term> can lower it. The
              recipe is short: predict, measure the loss, find the gradient, and take a small step set by the{" "}
              <Term id="learningRate">learning rate</Term>. Repeating this is called training, and the code that does it is
              the training loop. Most models in this course are trained by some version of it, including the largest ones.
            </>
          }
          ja={
            <>
              パラメータが10億個もあれば、手で動かして合わせるわけにはいきません。しかし、損失はパラメータの関数なので、
              <Term id="gradient">勾配</Term>
              を計算でき、
              <Term id="gradientDescent">勾配降下法</Term>
              で下げられます。手順は短く、予測する、損失を測る、勾配を求める、
              <Term id="learningRate">学習率</Term>
              で決まる小さなステップだけ進む、の4つです。これを繰り返すことを学習と呼び、そのためのコードを学習ループと呼びます。このコースに出てくるモデルの多くは、最大級のものも含めて、このループを発展させた方法で学習します。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Training in 15 lines of Python", ja: "15行のPythonで学習する" }}
        hint={{
          en: "The loop below fits a line to three eruptions, with the times rounded. Before you start, work out the first error on paper with w = 0 and b = 0. Then step through and check. Should w go up or down?",
          ja: "下のループは、時間を丸めた3回分の噴出に直線を合わせます。始める前に、wとbがどちらも0のときの、最初の誤差を紙に書いて計算してみましょう。そのあと、1つずつ進めて確かめます。wは増えるべきでしょうか、減るべきでしょうか？",
        }}
      >
        <CodeWalk code={PROGRAM.code} steps={STEPS} />
      </Stage>

      <h2>
        <T en="When the answer is a category" ja="答えが種類のとき" />
      </h2>
      <p>
        <T
          en={
            <>
              Many labels are not amounts. An email is spam or it is not. A flower is one species or another. Predicting a
              category is <Term id="classification">classification</Term>. The parameter that multiplies a feature is its{" "}
              <Term id="weight">weight</Term>, and a plain weighted sum can come out as 250 or -3, which says little about a
              yes-or-no question. So logistic regression feeds the sum through an S-shaped function, the{" "}
              <Term id="sigmoid">sigmoid</Term>, which turns any number into a probability between 0 and 1.
            </>
          }
          ja={
            <>
              ラベルは、量を表す数とは限りません。メールは迷惑メールか、そうでないかのどちらかで、花はどれかの種に属します。このように種類を予測することを
              <Term id="classification">分類</Term>
              と呼びます。ここでは、特徴量に掛けるパラメータを
              <Term id="weight">重み</Term>
              と呼びます。重みを掛けて足しただけの値は、250や-3になることもあり、「はい」か「いいえ」かの答えとしては意味がはっきりしません。そこでロジスティック回帰では、その値を
              <Term id="sigmoid">シグモイド</Term>
              というS字形の関数に通し、0から1までの確率に変えます。
            </>
          }
        />
      </p>
      <Formula
        tex="p = \sigma(w_1 x_1 + w_2 x_2 + b), \qquad \sigma(z) = \frac{1}{1 + e^{-z}}"
        say={{
          en: "Weigh the features, add them up, and squeeze the result into a probability. A large positive sum gives almost 1, a large negative one gives almost 0, and a sum of 0 gives exactly one half.",
          ja: "特徴量に重みを掛けて足し合わせ、その結果を確率に変えます。合計がプラスに大きければほぼ1、マイナスに大きければほぼ0、ちょうど0なら確率は2分の1です。",
        }}
        parts={[
          { tex: "p", means: { en: "the probability of one of the two categories", ja: "2つの種類のうち、片方である確率" } },
          { tex: "x_1,\\ x_2", means: { en: "two features, such as the length and width of a petal", ja: "2つの特徴量（花びらの長さと幅など）" } },
          { tex: "w_1,\\ w_2,\\ b", means: { en: "the parameters", ja: "パラメータ" } },
          { tex: "\\sigma", means: { en: "the sigmoid function", ja: "シグモイド関数" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              The loss changes too. It is the <Term id="crossEntropy">cross-entropy</Term>: the average of{" "}
              <Tex tex="-\log" /> of the probability the model gave to the right category. The training loop stays the same.
              Where the probability is exactly one half, the model changes its mind. Those places form the{" "}
              <Term id="decisionBoundary">decision boundary</Term>. With two plain features it is always a straight line. To
              bend it, give the model more features, such as the square of each number.
            </>
          }
          ja={
            <>
              損失も変わり、ここでは
              <Term id="crossEntropy">交差エントロピー</Term>
              を使います。モデルが正しい種類に与えた確率を
              <Tex tex="-\log" />
              に入れて、平均した値です。一方、学習ループはそのまま使えます。確率がちょうど2分の1になる場所では、モデルの答えが切り替わります。その場所をつないだものが
              <Term id="decisionBoundary">決定境界</Term>
              です。特徴量が元の2つだけなら、決定境界は必ず直線になります。曲げたいときは、それぞれの数の2乗のような特徴量を加えます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Tell two irises apart", ja: "2種類のアヤメを見分ける" }}
        hint={{
          en: "Press Train and watch the boundary settle. Then drag the yellow new flower across it. Where is the model unsure? Next, switch to the made-up island, where one kind surrounds the other. Can a straight boundary work? Change the features and train again.",
          ja: "「学習する」を押して、境界が落ち着くまで見ましょう。次に、黄色い「新しい花」を、境界をまたぐように動かします。モデルの自信がなくなるのはどこでしょうか？続いて、片方がもう片方を囲んでいる「架空の島」に切り替えます。まっすぐな境界で分けられるでしょうか？特徴量を変えて、もう一度学習させてみましょう。",
        }}
      >
        <Flowers />
      </Stage>
      <RealPhotos ids={["iris-versicolor", "iris-virginica"]} title={{ en: "The two irises", ja: "見分ける2種類のアヤメ" }} />
      <Callout kind="idea">
        <p>
          <T
            en="A large language model is a classifier too. Its input is the text so far, and its categories are all the words, or pieces of words, that could come next. The last step of the model is logistic regression with tens of thousands of categories instead of two, and its loss is the same cross-entropy."
            ja="大規模言語モデルも、実は分類器です。入力はここまでの文章で、種類にあたるのは、次に来る可能性のあるすべての単語や単語のかけらです。モデルの最後の部分は、種類を2つから何万個にも増やしたロジスティック回帰で、損失にも同じ交差エントロピーを使います。"
          />
        </p>
      </Callout>

      <h2>
        <T en="One question at a time" ja="1回に1つずつ質問する" />
      </h2>
      <p>
        <T
          en={
            <>
              Logistic regression draws one boundary, and on the island a straight one failed. A{" "}
              <Term id="decisionTree">decision tree</Term> works differently. It asks a yes-or-no question about one
              feature, such as "Is the petal length below 4.4 cm?", and sends each flower one way or the other by its
              answer. Then it asks a new question inside each part, and so on. Each final part, called a leaf, guesses the
              kind that most of its flowers have. So every boundary is a straight cut along one axis, but many cuts together
              can box in any shape.
            </>
          }
          ja={
            <>
              ロジスティック回帰は1本の境界を引くので、架空の島では、まっすぐな境界ではうまくいきませんでした。一方、
              <Term id="decisionTree">決定木</Term>
              は、別のやり方を取ります。まず「花びらの長さは4.4 cm未満か」のように、1つの特徴量について「はい」か「いいえ」で答える質問をして、答えによって花を2つに分けます。次に、分かれたそれぞれの中で新しい質問をし、これを続けます。最後に残った部分を葉と呼び、葉はそこに多いほうの種類を答えます。そのため、境界の1本1本は軸に沿ったまっすぐな切れ目ですが、切れ目を重ねれば、どんな形でも囲めます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Split the flowers one question at a time", ja: "1つずつ質問して花を分ける" }}
        hint={{
          en: "Choose a feature and drag the cut. Before you ask, find the cut that leaves the fewest flowers in the wrong region, then compare it with the computer's choice. How few questions box in the island? Then switch to the real flowers. Why can no tree get all 100 right?",
          ja: "特徴量を選び、切れ目を動かしましょう。質問する前に、間違った領域に入る花がいちばん少なくなる切れ目を探し、コンピュータの選んだものと比べます。架空の島は、最少で何回の質問で囲めるでしょうか？次に、本物の花に切り替えます。どんな木でも100本すべてを正しく分けられないのはなぜでしょうか？",
        }}
      >
        <TreeSplit />
      </Stage>
      <p>
        <T
          en={
            <>
              Keep asking and every leaf becomes pure, but by then the tree has learned the noise in its own flowers too.
              This is called <Term id="overfitting">overfitting</Term>. The usual fix is an{" "}
              <Term id="ensemble">ensemble</Term> of many trees. A random forest, from Leo Breiman in 2001, trains each tree on
              a random resample of the rows, lets each question look at only a random few of the features, and averages the
              trees, so their separate mistakes partly cancel. Gradient boosting, from Jerome Friedman in 2001, grows small
              trees one after another, and each new tree is trained to fix the errors that the trees before it still make.
            </>
          }
          ja={
            <>
              質問を続ければ、どの葉も1種類の花だけになります。しかし、そのころには、木は手元の花のばらつき、つまりノイズまで覚えてしまっています。これを
              <Term id="overfitting">過学習</Term>
              と呼びます。よく使われる対策は、たくさんの木を組み合わせた
              <Term id="ensemble">アンサンブル</Term>
              です。2001年にLeo Breimanが提案したランダムフォレストでは、行をランダムに選び直したデータで1本ずつ木を学習し、質問ごとに、ランダムに選んだ少数の特徴量だけを見ます。そして、すべての木の予測を平均するので、木ごとの間違いが一部打ち消し合います。同じ2001年にJerome
              Friedmanが提案した勾配ブースティングでは、小さな木を1本ずつ順に育て、新しい木には、それまでの木がまだ間違えている部分を直すように学習させます。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="Trees are still the method to beat on tables whose columns mix kinds, such as age, price, and country. In a 2022 study on 45 table datasets, tree ensembles such as XGBoost and random forests stayed ahead of deep networks on medium-sized data, about 10,000 rows, both on tables with mixed columns and on tables of numbers only. So when a task arrives as a table, researchers try gradient-boosted trees first, and a new method has to beat them."
            ja="年齢、価格、国名のように種類の違う列が混ざった表のデータでは、今でも木のモデルが手ごわい相手です。2022年に、表のデータセット45個で手法を比べた研究では、列が混ざった表でも数値だけの表でも、1万行ほどの中規模のデータなら、XGBoostやランダムフォレストなどの木のアンサンブルが深いニューラルネットワークを上回り続けました。そのため、表の形で課題が来たら、研究者はまず勾配ブースティングの木を試し、新しい手法にはそれを上回ることを求めます。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
