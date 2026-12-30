import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/nlp.css";
import { Analogy } from "./Analogy";
import { JobAxis } from "./JobAxis";
import "./Lesson.css";
import { WordMap } from "./WordMap";

export default function EmbeddingsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="You know a word by its neighbors" ja="単語は、周りの単語を見ればわかる" />
      </h2>
      <p>
        <T
          en={
            <>
              A tokenizer turns each <Term id="token">token</Term> into a number, its ID. If cat is 9 and dog is 4,200, the
              IDs say nothing about how alike they are. You could give each word a <Term id="vector">vector</Term> with a
              single 1 at its own place and 0 everywhere else, a <Term id="oneHotVector">one-hot vector</Term>. It tells
              words apart, but it says nothing about meaning. The <Term id="dotProduct">dot product</Term> of any two of them is 0, so cat is
              as far from dog as it is from tax.
            </>
          }
          ja={
            <>
              トークナイザーは、それぞれの
              <Term id="token">トークン</Term>
              をIDという番号に変えます。しかし、猫が9番、犬が4,200番だったとしても、番号を見ただけでは、どれくらい似ているかはわかりません。そこで、単語ごとに、自分の場所だけが1で、残りがすべて0の
              <Term id="vector">ベクトル</Term>
              を使う方法があります。これを
              <Term id="oneHotVector">ワンホットベクトル</Term>
              と呼びます。単語の区別はできますが、意味は表せません。どの2つを選んでも
              <Term id="dotProduct">内積</Term>
              は0なので、「猫」と「犬」の離れ具合は、「猫」と「税金」と変わらないのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              We want short vectors where similar words are close. Such a vector is an <Term id="embedding">embedding</Term>.
              But who decides the numbers? Read this. "We feed the zorp. The hungry zorp sleeps outside." You have never seen
              the word zorp, yet you already know a lot about it. That is the{" "}
              <Term id="distributionalHypothesis">distributional hypothesis</Term>. Words used in similar company have similar
              meanings. The linguist John Rupert Firth wrote in 1957, "You shall know a word by the company it keeps."
            </>
          }
          ja={
            <>
              ほしいのは、似た単語どうしが近くなる、短いベクトルです。このようなベクトルを
              <Term id="embedding">埋め込み</Term>
              と呼びます。では、その数はだれが決めるのでしょうか？「ゾープにえさをやる。おなかをすかせたゾープが外で眠る。」という文を読んでみてください。「ゾープ」は初めて見る単語なのに、どんなものか、もうかなりわかるはずです。このように、「似た単語と一緒に使われる単語どうしは、意味も似ている」という考え方を
              <Term id="distributionalHypothesis">分布仮説</Term>
              と呼びます。言語学者のJohn Rupert Firthは、1957年に「単語は、その仲間を見ればわかる」と書きました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In 2013, Tomáš Mikolov and colleagues at Google turned this idea into a small, fast program called word2vec. In
              its <Term id="skipGram">skip-gram</Term> version, every word has to predict the words around it. To save work it
              uses <Term id="negativeSampling">negative sampling</Term>. For each true pair of neighbors, it picks a few random
              words and learns to tell the two kinds of pair apart. The{" "}
              <Term id="loss">loss</Term> for one pair looks like this.
            </>
          }
          ja={
            <>
              2013年に、GoogleのTomáš Mikolovらは、この考え方をword2vecという小さくて速いプログラムにしました。その1つである
              <Term id="skipGram">スキップグラム</Term>
              では、それぞれの単語から、周りにある単語を予測します。計算を減らすために使うのが、
              <Term id="negativeSampling">ネガティブサンプリング</Term>
              です。実際に隣り合う組を1つ見るたびに、ランダムな単語をいくつか選び、本物の組と偽の組を見分けられるように学習します。1組あたりの
              <Term id="loss">損失</Term>
              は、次の式で表せます。
            </>
          }
        />
      </p>
      <Formula
        tex="L = -\log \sigma(v \cdot u) - \sum_{k=1}^{K} \log \sigma(-\, v \cdot u_k)"
        say={{
          en: "The loss is small when the word has a large dot product with its true neighbor and a very negative one with each random word.",
          ja: "単語のベクトルと、本当の隣の単語のベクトルとの内積が大きく、ランダムに選んだ単語との内積が小さい（負の向きに大きい）ほど、損失は小さくなります。",
        }}
        parts={[
          { tex: "v", means: { en: "the vector of the word", ja: "注目している単語のベクトル" } },
          { tex: "u", means: { en: "the vector of a true neighbor. Word2vec keeps a second table of vectors for this role", ja: "本当の隣の単語のベクトル。word2vecは、この役割のためにもう1つベクトルの表を持つ" } },
          { tex: "u_k", means: { en: "the vector of the k-th random word, out of K", ja: "K個選んだランダムな単語のうち、k番目のベクトル" } },
          { tex: "\\sigma", means: { en: "the sigmoid, which turns any number into one between 0 and 1", ja: "シグモイド関数。どんな数も0から1の間の数に変える" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              Below, this algorithm trains in your browser on 72 short made-up sentences. Each vector has only 2 numbers, so
              you can see all of it. To compare two words, use{" "}
              <Term id="cosineSimilarity">cosine similarity</Term>, which is 1 when both point the same way. Very common words
              such as "the" are skipped, because they stand next to everything.
            </>
          }
          ja={
            <>
              下の実験では、このアルゴリズムが、72個の短い架空の文を使って、あなたのブラウザの中で学習します。それぞれのベクトルは2つの数だけでできているので、全体を図で見られます。2つの単語を比べるには、
              <Term id="cosineSimilarity">コサイン類似度</Term>
              を使います。同じ方向を向いていれば1になります。なお、「が」や「を」のように、どの単語の隣にも出てくる、とてもよく使う単語は飛ばしています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Teach the map a word that does not exist", ja: "実在しない単語を地図に教える" }}
        hint={{
          en: "Press play and watch three groups form. Then put the invented word into the food sentences, guess where it will land, and play again. What happens to a word that is used in two groups at once?",
          ja: "再生して、3つのグループができる様子を見ましょう。次に、実在しない単語を食べ物の文に入れます。どこへ動くかを予想してから、もう一度再生してみましょう。2つのグループの文で使われる単語は、どうなるでしょうか？",
        }}
      >
        <WordMap />
      </Stage>
      <RealPhotos ids={["library-shelf"]} />

      <h2>
        <T en="Directions can carry meaning" ja="方向が意味を持つことがある" />
      </h2>
      <p>
        <T
          en={
            <>
              Real embeddings have dozens to hundreds of directions and learn from billions of words. Something surprising appears in
              them. The step from man to king is roughly the step from woman to queen. So you can solve a{" "}
              <Term id="wordAnalogy">word analogy</Term> with arithmetic. Compute king − man + woman, and look for the closest
              word. The next stage uses real vectors, called GloVe, that a Stanford group trained on 6 billion tokens from
              Wikipedia and news. It holds about 2,000 of their words, with 50 numbers each. They are English, so the words stay
              in English.
            </>
          }
          ja={
            <>
              実際の埋め込みには数十から数百の方向があり、何十億もの単語から学習します。すると、意外なことが起こります。「man（男性）」から「king（王）」への矢印が、「woman（女性）」から「queen（女王）」への矢印とほぼ同じになるのです。そのため、
              <Term id="wordAnalogy">単語の類推</Term>
              の問題を、足し算と引き算で解けます。king − man + woman を計算し、結果にいちばん近い単語を探せばよいのです。次の実験で使うのは、スタンフォード大学のグループが、Wikipediaとニュースの60億トークンから学習した、GloVeという本物のベクトルです。そのうち約2,000語を入れてあり、1語は50個の数で表されます。英語のベクトルなので、単語は英語のままです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Do arithmetic with real words", ja: "本物の単語ベクトルで計算する" }}
        hint={{
          en: "Is the famous king and queen example true? Look at the closest word first, then tick the box. Go through the other questions and count how many come out right. Then type one of your own.",
          ja: "有名なkingとqueenの例は、本当でしょうか？まず、いちばん近い単語を見てから、チェックを入れてみましょう。ほかの質問も順に試し、いくつ正しい答えになるかを数えます。最後に、自分で考えた単語を入れてみましょう。",
        }}
      >
        <Analogy />
      </Stage>
      <p>
        <T
          en={
            <>
              Treat such examples with care. The method works well for some relations and fails for others, and showing only the
              lucky ones makes it look better than it is. What does hold in general is weaker and more useful. Near vectors mean
              similar use. Search engines and recommendation systems rely on that.
            </>
          }
          ja={
            <>
              このような例は、注意して見る必要があります。うまくいく関係もあれば、失敗する関係もあり、成功した例だけを見せると、実際よりもよく見えてしまいます。一般に成り立つのは、もう少し控えめですが、もっと役に立つ性質です。それは、ベクトルが近い単語は使われ方も似ている、ということです。検索エンジンや推薦システムは、これを利用しています。
            </>
          }
        />
      </p>

      <h2>
        <T en="The vectors repeat what people wrote" ja="ベクトルは、人が書いたことを繰り返す" />
      </h2>
      <p>
        <T
          en={
            <>
              A model that learns from company also learns the prejudices in it. This is called{" "}
              <Term id="embeddingBias">embedding bias</Term>. In 2016, a team from Boston University and Microsoft showed that
              vectors trained on Google News finish "man is to computer programmer as woman is to" with "homemaker". You can
              measure this yourself. Subtract the vector of he from the vector of she, and you get a direction. Then see how far each job
              leans along it.
            </>
          }
          ja={
            <>
              周りの単語から学ぶモデルは、そこにある偏見も学んでしまいます。これを
              <Term id="embeddingBias">埋め込みのバイアス</Term>
              と呼びます。2016年に、ボストン大学とMicrosoftのチームは、Google
              Newsで学習したベクトルが、「男性にとってのプログラマーは、女性にとっての何か」という問いに「専業主婦（homemaker）」と答えることを示しました。これは自分でも測れます。sheのベクトルからheのベクトルを引くと、1つの方向が得られます。それぞれの職業が、この方向にどれだけ傾いているかを見ればよいのです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Measure how jobs lean", ja: "職業の傾きを測る" }}
        hint={{
          en: "Which jobs do you expect on each side? Check with all three pairs of words. Then remove the direction. Is the pattern gone? Look at the closest jobs and the sentence at the bottom.",
          ja: "それぞれの側に、どの職業が来ると思いますか？3つの組で確かめてみましょう。次に、この方向を取り除きます。偏りは消えたでしょうか？近い職業の一覧と、いちばん下の説明を見てみましょう。",
        }}
      >
        <JobAxis />
      </Stage>
      <p>
        <T
          en="A 2019 study by Hila Gonen and Yoav Goldberg found the same for the published ways of removing this bias. They mostly hide it. Words that used to lean the same way still sit together. This matters when embeddings feed a system that ranks people, such as a search over job applications."
          ja="Hila GonenとYoav Goldbergの2019年の研究は、それまでに発表されていたバイアスの除去方法でも、同じことが起こると示しました。バイアスは、消えたというより、ほとんど見えなくなっただけだったのです。同じ側に傾いていた単語は、そのあとも近くに集まっていました。応募書類の検索のように、人に順位をつけるシステムで埋め込みを使うときには、これが大きな問題になります。"
        />
      </p>

      <h2>
        <T en="One vector per word is not enough" ja="1つの単語に1つのベクトルでは足りない" />
      </h2>
      <p>
        <T
          en={
            <>
              Word2vec and GloVe give a <Term id="staticEmbedding">static embedding</Term>. The word gets the same vector in
              every sentence. In the GloVe table above, the nearest neighbors of apple are Microsoft and software, and the fruit is
              nowhere near. A <Term id="contextualEmbedding">contextual embedding</Term> is computed again for each sentence, so the
              apple in "apple pie" and the one in "Apple shares" get different vectors. ELMo did this with{" "}
              <Term id="lstm">LSTMs</Term> in early 2018, and BERT did it with a{" "}
              <Term id="transformerModel">Transformer</Term> later that year.
            </>
          }
          ja={
            <>
              word2vecやGloVeが作るのは、
              <Term id="staticEmbedding">静的埋め込み</Term>
              です。どの文に出てきても、同じ単語は同じベクトルになります。上のGloVeの表では、apple（りんご）にいちばん近いのはmicrosoftやsoftwareで、果物の仲間は近くにいません。一方、
              <Term id="contextualEmbedding">文脈化埋め込み</Term>
              は、文ごとに計算し直します。そのため、「アップルパイ」のappleと「アップルの株」のappleは、違うベクトルになります。2018年の初めにはELMoが
              <Term id="lstm">LSTM</Term>
              で、同じ年の後半にはBERTが
              <Term id="transformerModel">Transformer</Term>
              で、これを実現しました。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Large language models use both. The first step looks up one static row per token in a table. In GPT-2 small, the
                table has 50,257 rows of 768 numbers. Every layer after that changes the vectors to fit the sentence, mostly
                through <a href="#nlp/attention">attention</a>. The table is learned together with everything else, by{" "}
                predicting the next token, so nobody runs word2vec first.
              </>
            }
            ja={
              <>
                大規模言語モデルは、この両方を使っています。最初に、トークンごとに、表から静的なベクトルを1行取り出します。GPT-2
                smallの表は、768個の数が並んだ行が50,257行あります。そのあとの層が、おもに
                <a href="#nlp/attention">アテンション</a>
                を使って、ベクトルを文に合わせて変えていきます。表の中の数も、次のトークンを予測する学習の中で、ほかの重みと一緒に決まります。そのため、先にword2vecを動かしておく必要はありません。
              </>
            }
          />
        </p>
      </Callout>
      <p>
        <T
          en={
            <>
              Looking up row <Tex tex="i" /> gives the same result as multiplying the one-hot vector of token{" "}
              <Tex tex="i" /> by the table. That is why papers write the lookup as a{" "}
              <Term id="matrixMultiplication">matrix multiplication</Term>.
            </>
          }
          ja={
            <>
              表の
              <Tex tex="i" />
              行目を取り出すことは、トークン
              <Tex tex="i" />
              のワンホットベクトルに表を掛けることと同じです。論文で、この取り出しが
              <Term id="matrixMultiplication">行列の積</Term>
              として書かれているのは、このためです。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
