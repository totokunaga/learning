import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { BestQuestions } from "./BestQuestions";
import { LetterReader } from "./LetterReader";
import { PredictionGap } from "./PredictionGap";

export default function InformationTheoryLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Rare news tells you more" ja="めったにない知らせほど、情報が多い" />
      </h2>
      <p>
        <T
          en={
            <>
              "The sun came up today" tells you almost nothing, because you expected it. "It snowed in July" tells you a
              lot. Information theory puts a number on this. The <Term id="surprise">surprise</Term> of an outcome with
              probability p is <Tex tex="\log_2 (1/p)" />, measured in <Term id="bit">bits</Term>. A chance of 1/2 gives 1
              bit, 1/4 gives 2 bits, and 1/8 gives 3. Each time the probability halves, you add one bit. Something certain
              gives 0.
            </>
          }
          ja={
            <>
              「今日も太陽が昇った」と聞いても、わかりきったことなので、新しい情報はほとんどありません。一方、「7月に雪が降った」という知らせには、多くの情報があります。情報理論は、この違いを数で表します。確率pで起こる結果の
              <Term id="surprise">驚き</Term>
              は
              <Tex tex="\log_2 (1/p)" />
              で、単位は
              <Term id="bit">ビット</Term>
              です。たとえば、確率1/2なら1ビット、1/4なら2ビット、1/8なら3ビットです。つまり、確率が半分になるたびに1ビット増えます。そして、確実に起こることの驚きは0です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A bit also counts questions. Say a friend knows tomorrow's weather and only answers yes or no. A good question
              splits the chances in half, so each answer gives you 1 bit. The average surprise over all outcomes is the{" "}
              <Term id="entropy">entropy</Term>. It sets a floor. However cleverly you ask, you need at least that many
              questions on average.
            </>
          }
          ja={
            <>
              ビットは、質問の回数とも関係しています。友だちが明日の天気を知っていて、「はい」か「いいえ」でしか答えてくれないとしましょう。よい質問とは、可能性をちょうど半分に分ける質問で、その答えからは1ビットの情報が得られます。すべての結果について驚きを平均した値を、
              <Term id="entropy">エントロピー</Term>
              と呼びます。エントロピーは、質問回数の下限を表します。どれほど上手に聞いても、平均するとエントロピー以上の回数の質問が必要なのです。
            </>
          }
        />
      </p>
      <Formula
        tex="H(p) = \sum_x p(x) \log_2 \frac{1}{p(x)}"
        say={{
          en: "Take the surprise of each outcome, weight it by how often that outcome happens, and add them all up.",
          ja: "それぞれの結果の驚きに、その結果が起こる確率を掛けて、すべて足し合わせます。",
        }}
        parts={[
          { tex: "p(x)", means: { en: "the probability of outcome x", ja: "結果xの確率" } },
          { tex: "\\log_2 \\frac{1}{p(x)}", means: { en: "the surprise of x, in bits", ja: "xの驚き。単位はビット" } },
          { tex: "\\sum_x", means: { en: "add up over every outcome x", ja: "すべての結果xについて足し合わせる" } },
        ]}
      />
      <Stage
        title={{ en: "Ask the best questions", ja: "いちばんよい質問をする" }}
        hint={{
          en: "Compare the bits under each column with the number of questions at the end of its branch. Then play some days. Last, drag the tops of the columns. Which chances need the most questions, and which need the fewest?",
          ja: "それぞれの棒の下にあるビット数と、枝の先にある質問の回数を比べましょう。次に、何日分か試してみます。最後に、棒の先をドラッグして確率を変えます。質問がいちばん多く必要になるのは、どのような確率のときでしょうか？逆に、いちばん少なくてすむのはどのようなときでしょうか？",
        }}
      >
        <BestQuestions />
      </Stage>
      <RealPhotos ids={["claude-shannon", "morse-key"]} />

      <h2>
        <T en="The price of a wrong prediction" ja="予測が外れたときの代償" />
      </h2>
      <p>
        <T
          en={
            <>
              Your surprise depends on what you predicted. If you gave snow a 1% chance and it snows, you are very
              surprised, even in a town where it snows every other day. So use two{" "}
              <Term id="probabilityDistribution">distributions</Term>. One is p, how things really happen. The other is q, what
              you predicted. The average surprise you feel is the <Term id="crossEntropy">cross-entropy</Term>. It can never be
              below the entropy of p. The extra part is the <Term id="klDivergence">KL divergence</Term>, the price of
              predicting q when the truth is p.
            </>
          }
          ja={
            <>
              どれだけ驚くかは、自分が何を予測していたかで決まります。雪の確率を1%と予測していたのに雪が降れば、たとえ2日に1度は雪が降る町であっても、とても驚くはずです。そこで、2つの
              <Term id="probabilityDistribution">確率分布</Term>
              を使います。実際に起こる確率のpと、予測した確率のqです。このとき感じる驚きの平均を、
              <Term id="crossEntropy">交差エントロピー</Term>
              と呼びます。交差エントロピーが、pのエントロピーより小さくなることはありません。そして、エントロピーを上回った分が、本当はpなのにqと予測したことの代償で、
              <Term id="klDivergence">KLダイバージェンス</Term>
              と呼ばれます。
            </>
          }
        />
      </p>
      <Formula
        tex="H(p, q) = \sum_x p(x) \log_2 \frac{1}{q(x)} = H(p) + D_{\mathrm{KL}}(p \,\|\, q)"
        say={{
          en: "The cross-entropy is the average surprise when p decides what happens and q decides how surprised you are. It equals the entropy plus the KL divergence.",
          ja: "交差エントロピーは、起こる結果はpで決まり、驚きの大きさはqで決まるときの、驚きの平均です。この値は、エントロピーとKLダイバージェンスの和に等しくなります。",
        }}
        parts={[
          { tex: "p", means: { en: "the true distribution", ja: "本当の確率分布" } },
          { tex: "q", means: { en: "the predicted distribution", ja: "予測した確率分布" } },
          { tex: "D_{\\mathrm{KL}}(p \\,\\|\\, q)", means: { en: "the KL divergence, always 0 or more", ja: "KLダイバージェンス。必ず0以上になる" } },
        ]}
      />
      <Stage
        title={{ en: "Close the gap", ja: "差を縮める" }}
        hint={{
          en: "The chances here are made up. Drag the orange columns to make the cross-entropy as small as you can. Can you get it to 0? Then drag the orange column for mat down to 1% and see what it costs.",
          ja: "ここの確率は架空のものです。オレンジの棒をドラッグして、交差エントロピーをできるだけ小さくしましょう。0にすることはできるでしょうか？次に、「マット」のオレンジの棒を1%まで下げると、どれだけの代償になるかを見てみましょう。",
        }}
      >
        <PredictionGap />
      </Stage>

      <h2>
        <T en="Why language models train on it" ja="言語モデルの損失に使われる理由" />
      </h2>
      <p>
        <T
          en={
            <>
              A language <Term id="model">model</Term> predicts a probability for every possible next <Term id="token">token</Term>. Real text does
              not come with a list of true probabilities. It only shows which token came next. That is enough. At each
              place, the <Term id="loss">loss</Term> is the surprise of the token that really came,{" "}
              <Tex tex="\log (1/q)" />. The average over a lot of text estimates the cross-entropy between real language and
              the model.
            </>
          }
          ja={
            <>
              言語
              <Term id="model">モデル</Term>
              は、次に来る可能性のあるすべての
              <Term id="token">トークン</Term>
              に確率を割り当てます。しかし、実際の文章に「本当の確率」の一覧は付いていません。わかるのは、次にどのトークンが来たかだけです。それでも、これで十分です。文章の各位置で、実際に来たトークンの驚き
              <Tex tex="\log (1/q)" />
              を
              <Term id="loss">損失</Term>
              とします。これをたくさんの文章で平均すると、実際の言語とモデルとの間の交差エントロピーを推定できます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Training cannot change the entropy of language itself. So when the cross-entropy falls, the KL divergence
              falls, and the model moves closer to real language. Lowering this loss is also{" "}
              <Term id="maximumLikelihood">maximum likelihood</Term>, because the loss is the log-likelihood per token with
              its sign flipped. The most likely text is the least surprising text. People often report the loss as <Term id="perplexity">perplexity</Term>, which is 2 to
              the power of the average bits.
            </>
          }
          ja={
            <>
              学習によって、言語そのもののエントロピーを変えることはできません。そのため、交差エントロピーが下がったなら、それはKLダイバージェンスが下がり、モデルが実際の言語に近づいたということです。また、この損失は、トークンあたりの対数尤度の符号を反転したものなので、損失を下げることは
              <Term id="maximumLikelihood">最尤推定</Term>
              を行うのと同じです。もっとも起こりやすい文章とは、もっとも驚きの少ない文章なのです。損失は、
              <Term id="perplexity">パープレキシティ</Term>
              という形で報告されることもよくあります。パープレキシティは、2を平均のビット数で累乗した値です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Read along with a tiny language model", ja: "小さな言語モデルといっしょに読む" }}
        hint={{
          en: "This model only counted which letter follows which in a story of about 600 letters. Press Play. Where is it most surprised, at the start of a word or in the middle? Then let it look back on 0 letters and on 3, and compare the final averages.",
          ja: "このモデルは、400字ほどの物語の中で、どの文字の次にどの文字が来たかを数えただけのものです。「再生」を押しましょう。モデルがいちばん驚くのは、言葉の始まりでしょうか、それとも途中でしょうか？次に、さかのぼって見える文字数を0文字と3文字に変えて、最後の平均を比べてみましょう。",
        }}
      >
        <LetterReader />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                A <Term id="llm">large language model</Term> has the same goal at a larger scale. It replaces the table of counts with a{" "}
                <Term id="neuralNetwork">neural network</Term>, looks back on thousands of tokens, and still lowers the
                average surprise. PyTorch and most papers use the natural logarithm, so their loss is in
                a unit called nats. One nat is about 1.44 bits.
              </>
            }
            ja={
              <>
                <Term id="llm">大規模言語モデル</Term>
                も、規模が大きいだけで目標は同じです。数えた結果の表の代わりに
                <Term id="neuralNetwork">ニューラルネットワーク</Term>
                を使い、何千ものトークンをさかのぼって見ながら、やはり驚きの平均を下げていきます。なお、PyTorchや多くの論文では自然対数を使うので、損失の単位は「ナット」になります。1ナットは約1.44ビットです。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
