import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/nlp.css";
import { AskStage } from "./AskStage";
import "./Lesson.css";
import { MatrixStage } from "./MatrixStage";
import { ScaleStage } from "./ScaleStage";

export default function AttentionLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Let every word look for what it needs" ja="必要な情報を、それぞれの単語に探させる" />
      </h2>
      <p>
        <T
          en={
            <>
              The network on the last page read a fixed number of words, each at a fixed place. An{" "}
              <Term id="rnn">RNN</Term> can read text of any length, but it has to squeeze everything into one vector. In
              2014, Dzmitry Bahdanau, Kyunghyun Cho, and Yoshua Bengio saw that this hurt translation, above all for long
              sentences. So they let the model look back at every word of the source and decide, at each step, which ones
              matter now. That idea is <Term id="attention">attention</Term>.
            </>
          }
          ja={
            <>
              前のページのネットワークが読めるのは、決まった場所にある、決まった数の単語だけでした。
              <Term id="rnn">RNN</Term>
              なら、どんな長さの文章も読めますが、読んだ内容をすべて1つのベクトルに押し込まなければなりません。2014年に、Dzmitry
              Bahdanau、Kyunghyun Cho、Yoshua
              Bengioは、これが翻訳の質を、とくに長い文で下げていることに気づきました。そこで、モデルが元の文のすべての単語を見直し、いまどれが大切かを1ステップごとに決められるようにしました。これが
              <Term id="attention">アテンション</Term>
              の考え方です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Each token gets three <Term id="vector">vectors</Term>. Its <Term id="query">query</Term> says what it is
              looking for. Its <Term id="key">key</Term> says what it can be found by. Its <Term id="value">value</Term> holds
              what it hands over. A token compares its query with every key by a <Term id="dotProduct">dot product</Term>.{" "}
              <Term id="softmax">Softmax</Term> turns these scores into weights that add up to 1. The token then takes the
              average of all the values, using those weights.
            </>
          }
          ja={
            <>
              それぞれのトークンは、3つの
              <Term id="vector">ベクトル</Term>
              を持ちます。
              <Term id="query">クエリ</Term>
              は、何を探しているかを表します。
              <Term id="key">キー</Term>
              は、何として見つけてもらうかを表し、
              <Term id="value">バリュー</Term>
              は、相手に渡す中身です。トークンは、自分のクエリとすべてのキーとの
              <Term id="dotProduct">内積</Term>
              を計算し、そのスコアを
              <Term id="softmax">ソフトマックス</Term>
              で、足すと1になる重みに変えます。そして、この重みを使って、すべてのバリューの平均を取ります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Point the query of \"it\"", ja: "「それ」のクエリを向ける" }}
        hint={{
          en: "The sentence can be read in two ways. Drag the blue query so that \"it\" means the cat, then so that it means the ball. Then keep the direction and make the arrow shorter. What happens to the weights?",
          ja: "この文は2通りに読めます。青いクエリをドラッグして、「それ」が猫を指すように、次にボールを指すようにしてみましょう。そのあと、向きはそのままで、矢印を短くします。重みはどう変わるでしょうか？",
        }}
      >
        <AskStage />
      </Stage>
      <RealPhotos ids={["card-catalog"]} />

      <h2>
        <T en="All tokens at once, without peeking ahead" ja="すべてのトークンを一度に、ただし先は見ない" />
      </h2>
      <p>
        <T
          en={
            <>
              Where do the three vectors come from? The model multiplies each token's vector by three learned{" "}
              <Term id="matrix">matrices</Term>, one for each role. When the queries, keys, and values all come from the same
              text, this is <Term id="selfAttention">self-attention</Term>. Put the queries of all tokens into one matrix, and
              do the same with the keys and the values. Then the whole step is one line. In it, <Tex tex="K^{\top}" /> is the{" "}
              <Term id="transpose">transpose</Term> of K, with its rows turned into columns, so that multiplying Q by it compares every query with
              every key.
            </>
          }
          ja={
            <>
              この3つのベクトルは、どこから来るのでしょうか？モデルは、それぞれのトークンのベクトルに、役割ごとに1つずつ、学習した3つの
              <Term id="matrix">行列</Term>
              を掛けます。クエリ、キー、バリューのすべてが同じ文章から来るとき、これを
              <Term id="selfAttention">セルフアテンション</Term>
              と呼びます。すべてのトークンのクエリを1つの行列に並べ、キーとバリューも同じように並べると、計算全体を1行で書けます。式の中の
              <Tex tex="K^{\top}" />
              はKの
              <Term id="transpose">転置</Term>
              で、Kの行を列に変えたものです。Qにこれを掛けると、すべてのクエリとすべてのキーを一度に比べられます。
            </>
          }
        />
      </p>
      <Formula
        tex="\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\!\left(\frac{Q K^{\top}}{\sqrt{d_k}}\right) V"
        say={{
          en: "Compare every query with every key, divide by the square root of their size, turn each row into weights, and use the weights to mix the values.",
          ja: "すべてのクエリとすべてのキーを比べて、次元数の平方根で割ります。そして、行ごとに重みに変え、その重みでバリューを混ぜます。",
        }}
        parts={[
          { tex: "Q, K, V", means: { en: "the queries, keys, and values, one row per token", ja: "クエリ、キー、バリュー。1行が1つのトークン" } },
          { tex: "Q K^{\\top}", means: { en: "a table of scores. Row i, column j is query i times key j", ja: "スコアの表。i行j列は、i番目のクエリとj番目のキーの内積" } },
          { tex: "d_k", means: { en: "how many numbers a query or a key has", ja: "クエリやキーに含まれる数の個数（次元数）" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              A model that predicts the next token must not see it. During training the whole text is there at once, so every
              score for a later token is set to minus infinity before softmax. Its weight becomes exactly 0. This is the{" "}
              <Term id="causalMask">causal mask</Term>. One set of the three matrices is called a{" "}
              <Term id="attentionHead">head</Term>. The stage below has two, set by hand. One looks for who the text is about, and the other for how they feel.
            </>
          }
          ja={
            <>
              次のトークンを予測するモデルは、そのトークンを見てはいけません。しかし、学習のときは文章全体が最初からそろっています。そこで、あとに来るトークンのスコアは、ソフトマックスに入れる前に、すべてマイナス無限大にします。すると、その重みはちょうど0になります。これが
              <Term id="causalMask">因果マスク</Term>
              です。また、3つの行列の1組を
              <Term id="attentionHead">ヘッド</Term>
              と呼びます。下の実験には、手で値を決めたヘッドが2つあります。1つはだれのことかを、もう1つはどんな様子かを探します。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Run a head, then hide the future", ja: "ヘッドを動かし、未来を隠す" }}
        hint={{
          en: "Click words and see where they look. In head 2, change the last word and count the rows marked with a diamond. Then turn the causal mask on. Which rows still change, and what did \"she\" lose?",
          ja: "単語をクリックして、どこを見ているかを調べましょう。ヘッド2では、最後の単語を変えると出力が変わる行に、ひし形がつきます。いくつあるでしょうか？次に、因果マスクを使います。まだ変わるのはどの行でしょうか？また、「彼女」は何を失ったでしょうか？",
        }}
      >
        <MatrixStage />
      </Stage>

      <h2>
        <T en="Why divide by the square root?" ja="なぜ平方根で割るのか" />
      </h2>
      <p>
        <T
          en={
            <>
              Start with a small case. A query and a key each have <Tex tex="d_k = 4" /> numbers, and each number is +1 or
              −1 at random. Then each of the four products is +1 or −1 too, and the score is their sum, somewhere from −4 to
              4. Its usual size, the standard deviation, is 2, which is <Tex tex="\sqrt{4}" />. In general, if the numbers
              are random with a <Term id="variance">variance</Term> of 1, each product adds 1 to the variance of the sum. So
              the score has a variance of <Tex tex="d_k" /> and a usual size of <Tex tex="\sqrt{d_k}" />: 8 for vectors of
              64 numbers, and 32 for 1,024.
            </>
          }
          ja={
            <>
              まず、小さな例で考えましょう。クエリとキーが、それぞれ
              <Tex tex="d_k = 4" />
              個の数を持ち、どの数もランダムに+1か−1だとします。すると、4つの積もそれぞれ+1か−1になり、スコアはその和なので、−4から4までのどこかになります。そのふつうの大きさ（標準偏差）は2で、これは
              <Tex tex="\sqrt{4}" />
              です。一般に、もとの数が
              <Term id="variance">分散</Term>
              1のランダムな数なら、積を1つ足すごとに、和の分散は1ずつ増えます。そのため、スコアの分散は
              <Tex tex="d_k" />
              、ふつうの大きさは
              <Tex tex="\sqrt{d_k}" />
              になります。64次元のベクトルなら8、1,024次元なら32です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Why are large scores a problem? Take three keys with the scores 1, 0, and −1. Softmax turns them into 0.67,
              0.24, and 0.09. Now raise <Tex tex="d_k" /> from 1 to 64. The usual size of a score grows{" "}
              <Tex tex="\sqrt{64} = 8" /> times, so the same keys might score 8, 0, and −8. Softmax now gives 0.9997,
              0.0003, and almost 0. One key takes everything, though it won by luck. Softmax is{" "}
              <Term id="saturation">saturated</Term>, and that also stops learning. How strongly a weight{" "}
              <Tex tex="p" /> reacts to its own score is the slope <Tex tex="p(1-p)" />. These slopes add up to 0.49 for
              the first scores, but to only 0.0007 for the second, so hardly any <Term id="gradient">gradient</Term> gets
              through.
            </>
          }
          ja={
            <>
              では、スコアが大きいと何が困るのでしょうか？3つのキーのスコアが1、0、−1だとします。ソフトマックスは、これを0.67、0.24、0.09に変えます。次に、
              <Tex tex="d_k" />
              を1から64に増やしてみます。スコアのふつうの大きさは
              <Tex tex="\sqrt{64} = 8" />
              倍になるので、同じキーのスコアは、たとえば8、0、−8になります。すると、ソフトマックスの結果は0.9997、0.0003、ほぼ0です。勝ったのはただの偶然なのに、1つのキーが重みをひとり占めしてしまいます。このときソフトマックスは
              <Term id="saturation">飽和</Term>
              していて、学習も止まってしまいます。重み
              <Tex tex="p" />
              が自分のスコアにどれだけ敏感に反応するかは、傾き
              <Tex tex="p(1-p)" />
              で表せます。この傾きの合計は、1つ目のスコアでは0.49ですが、2つ目では0.0007しかありません。そのため、
              <Term id="gradient">勾配</Term>
              はほとんど伝わりません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Dividing by <Tex tex="\sqrt{d_k}" /> brings the usual size back to 1, whatever <Tex tex="d_k" /> is. The
              scores 8, 0, and −8 become 1, 0, and −1 again. In the stage, "room to learn" is the sum of <Tex tex="p(1-p)" /> over the weights.
            </>
          }
          ja={
            <>
              <Tex tex="\sqrt{d_k}" />
              で割れば、
              <Tex tex="d_k" />
              がいくつでも、スコアのふつうの大きさは1に戻ります。さきほどの8、0、−8も、1、0、−1に戻ります。下の実験の「学習の余地」は、重みごとの
              <Tex tex="p(1-p)" />
              の合計です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Grow the vectors and watch softmax", ja: "ベクトルの次元を増やして、ソフトマックスを見る" }}
        hint={{
          en: "All keys here are random, so none deserves to win. Raise d step by step. When does one key start to take everything on the left? Does the right side ever do that?",
          ja: "ここのキーはすべてランダムなので、どれか1つが勝つ理由はありません。dを少しずつ大きくしましょう。左側で、1つのキーが重みをひとり占めし始めるのは、どこからでしょうか？右側でも、同じことが起こるでしょうか？",
        }}
      >
        <ScaleStage />
      </Stage>

      <h2>
        <T en="Many heads, two texts, and the cost" ja="たくさんのヘッド、2つの文章、そしてコスト" />
      </h2>
      <p>
        <T
          en={
            <>
              One head can look for one kind of thing. So models run several in parallel, join their outputs into one vector, and mix
              them with one more matrix. This is <Term id="multiHeadAttention">multi-head attention</Term>. The first{" "}
              <Term id="transformerModel">Transformer</Term> used 8 heads of size 64, which
              together cost about as much as one head of size 512. Queries can also come from one text and keys and values from
              another. That is <Term id="crossAttention">cross-attention</Term>, which a translator uses to look at the
              original sentence, and an image generator uses to look at your prompt.
            </>
          }
          ja={
            <>
              1つのヘッドが探せるのは、1種類のものだけです。そこで、いくつものヘッドを並べて動かし、出力をつなげて、もう1つの行列で混ぜ合わせます。これを
              <Term id="multiHeadAttention">マルチヘッドアテンション</Term>
              と呼びます。最初の
              <Term id="transformerModel">Transformer</Term>
              は、64次元のヘッドを8個使いました。合わせても、512次元のヘッド1個とほぼ同じ計算量ですみます。また、クエリとは別の文章から、キーとバリューを取ることもできます。これが
              <Term id="crossAttention">クロスアテンション</Term>
              です。翻訳モデルが元の文を見るときや、画像生成モデルがプロンプトを見るときに使われます。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="Every token looks at every other, so n tokens need n × n weights in each head of each layer. A text of 1,000 tokens needs a million, and one of 100,000 tokens needs 10 billion. The work grows with the square of the length. Much of the research on long texts tries to lower this cost. You will meet it again in phase 7, on AI infrastructure."
            ja="すべてのトークンがすべてのトークンを見るので、トークンがn個あれば、層ごと、ヘッドごとにn × n個の重みが必要です。1,000トークンの文章なら100万個、10万トークンなら100億個になります。計算量は、長さの2乗に比例して増えます。長い文章を扱う研究の多くは、このコストを下げるためのものです。この問題は、フェーズ7のAI基盤と分散学習で、もう一度取り上げます。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
