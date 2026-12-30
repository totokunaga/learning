import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { T } from "../../../i18n";
import "../shared/nlp.css";
import "./Lesson.css";
import { SameBag } from "./SameBag";
import { WhichReading } from "./WhichReading";
import { WordCounts } from "./WordCounts";

export default function NlpBasicsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="You fill in what the words leave out" ja="言葉に書かれていないことを、人は補って読む" />
      </h2>
      <p>
        <T
          en={
            <>
              A program reads code easily, because every line of code has exactly one meaning. The languages people speak
              are different. <Term id="naturalLanguageProcessing">Natural language processing</Term>, or NLP, is the work of
              getting computers to handle them anyway. Its common tasks are answering questions, summarizing,{" "}
              <Term id="machineTranslation">machine translation</Term>, and sorting texts, such as telling spam from normal mail.
            </>
          }
          ja={
            <>
              プログラムのコードは、どの行も意味が1つに決まっているので、コンピュータにも簡単に読めます。しかし、人が話す言葉はそうではありません。それでも人の言葉をコンピュータで扱おうとするのが、
              <Term id="naturalLanguageProcessing">自然言語処理</Term>
              （NLP）です。代表的な課題には、迷惑メールかどうかのような文章の分類、質問への回答、要約、そして
              <Term id="machineTranslation">機械翻訳</Term>
              があります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The first problem is <Term id="ambiguity">ambiguity</Term>. Many words and sentences can be read in more than
              one way, and people hardly notice, because the context tells them which one is meant. The word that decides
              can also stand far away. Such a link is a <Term id="longRangeDependency">long-range dependency</Term>.
            </>
          }
          ja={
            <>
              最初の壁は、
              <Term id="ambiguity">曖昧さ</Term>
              です。多くの単語や文は何通りかに読めますが、人は前後の文脈からどの意味かがわかるので、曖昧だと気づきもしません。しかも、決め手になる単語が遠く離れていることもあります。このような離れた単語どうしの関係を、
              <Term id="longRangeDependency">長距離依存</Term>
              と呼びます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One word decides", ja: "1つの言葉が意味を決める" }}
        hint={{
          en: "A word in the sentence is hidden. Choose a reading while it is still hidden. Then put in each of the two words. When does your reading break? What did you have to know about the world to tell?",
          ja: "文の中の言葉が1つ隠れています。まず、隠したままで読み方を選んでください。次に、2つの言葉を順番に入れてみます。選んだ読み方が成り立たなくなるのは、どちらのときでしょうか？それがわかるには、世の中のどんなことを知っている必要があるでしょうか？",
        }}
      >
        <WhichReading />
      </Stage>

      <h2>
        <T en="Counting works, up to a point" ja="数えるだけでも、ある程度はうまくいく" />
      </h2>
      <p>
        <T
          en={
            <>
              A model needs numbers, so what is the simplest way to turn a text into numbers? Count its words. A{" "}
              <Term id="bagOfWords">bag of words</Term> lists how often each word appears, and each count is one{" "}
              <Term id="feature">feature</Term>. This is enough for a decent spam filter, because words like "winner" and
              "free" give a message away. But all the information in the order of the words is lost.
            </>
          }
          ja={
            <>
              モデルに文章を渡すには、文章を数に変える必要があります。いちばん簡単な方法は、単語を数えることです。
              <Term id="bagOfWords">バッグ・オブ・ワーズ</Term>
              では、それぞれの単語が何回出てくるかを並べ、1つの回数を1つの
              <Term id="feature">特徴量</Term>
              とします。「当選」や「無料」のような単語が手がかりになるので、迷惑メールの判定なら、これだけでもかなりうまくいきます。しかし、語順が伝えていた情報は、すべて失われてしまいます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Same bag, opposite meaning", ja: "袋は同じ、意味は正反対" }}
        hint={{
          en: "Swap two words so that the review means the opposite. Do the two bags change? Then count pairs or triples of neighboring words instead. How long must the groups be before the bags differ, and what does that cost?",
          ja: "2つの単語を入れ替えて、口コミの意味を正反対にしてみましょう。2つの袋の中身は変わるでしょうか？次に、隣り合う2語や3語の組を数えます。袋の中身に違いが出るのは、何語の組にしたときでしょうか？その代わりに、何が増えるでしょうか？",
        }}
      >
        <SameBag />
      </Stage>

      <h2>
        <T en="Most words are rare" ja="ほとんどの単語は、めったに出てこない" />
      </h2>
      <p>
        <T
          en={
            <>
              Counting has a second problem. Take a <Term id="corpus">corpus</Term>, which is a collection of text, and rank
              its words from the most common to the rarest. A few words such as "the" are everywhere, and a very long tail
              of words appears once or twice. The counts follow <Term id="zipfsLaw">Zipf's law</Term>. Go ten times further
              down the list, and words get about ten times rarer.
            </>
          }
          ja={
            <>
              数える方法には、もう1つ問題があります。文章を集めた
              <Term id="corpus">コーパス</Term>
              を用意し、単語を多い順に並べてみましょう。「の」や「は」のような少数の単語はどこにでも出てきますが、1回か2回しか出てこない単語が、その後ろに長く続きます。回数は
              <Term id="zipfsLaw">ジップの法則</Term>
              に従い、順位が10倍下がるごとに、約10分の1に減っていきます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Count the words of a book", ja: "1冊の本の単語を数える" }}
        hint={{
          en: "This is the first half of Alice's Adventures in Wonderland. Before you press Play, guess what share of its different words appear only once. Then read to the end. Does that share shrink? Pick the words at rank 10 and at rank 100 and compare their counts.",
          ja: "芥川龍之介の『杜子春』の全文です。単語はプログラムで区切ったので、細かく切れすぎている所もあります。「再生」を押す前に、単語の種類のうち1回しか出てこないものが何割になるかを予想してください。次に、最後まで読み進めます。その割合は小さくなるでしょうか？また、10位と100位の単語を選んで、回数を比べてみましょう。",
        }}
      >
        <WordCounts />
      </Stage>
      <p>
        <T
          en={
            <>
              So even a huge corpus shows a model only a few examples of most words. A model that treats every word as a
              separate item has almost nothing to learn from for the rare ones. The next two pages work on this problem.
              First you cut rare words into common pieces, and then you let similar words share what they learn.
            </>
          }
          ja={
            <>
              つまり、どれほど大きなコーパスを使っても、ほとんどの単語については、わずかな例しか手に入りません。すべての単語を無関係な別々のものとして扱うモデルは、めったに出てこない単語について、ほとんど何も学べないのです。次の2つのページでは、この問題に取り組みます。まず、珍しい単語をよく出てくるかけらに分けます。そして、似た単語どうしで、学んだことを分け合えるようにします。
            </>
          }
        />
      </p>

      <h2>
        <T en="From rules to counts to networks" ja="規則から、数えることへ、そしてネットワークへ" />
      </h2>
      <p>
        <T
          en={
            <>
              The first systems were rules that people wrote by hand. In 1954 a computer translated more than sixty Russian
              sentences into English with six grammar rules. But every rule had exceptions, and nobody could write them all.
              Around 1990, researchers at IBM let the computer count instead. Their translation models learned from pairs of
              texts in two languages. In 2003, Yoshua Bengio and his colleagues trained a{" "}
              <Term id="neuralNetwork">neural network</Term> to predict the next word. In 2016, Google Translate started to
              switch from counts to neural networks.
            </>
          }
          ja={
            <>
              初期のシステムは、人が手で書いた規則で動いていました。1954年には、6つの文法規則だけを使って、コンピュータが60以上のロシア語の文を英語に翻訳しました。しかし、どの規則にも例外があり、すべてを書き切ることはできません。そこで1990年ごろ、IBMの研究者たちは、コンピュータに数えさせることにしました。このとき作られた翻訳モデルは、2つの言語で書かれた文章の組から学習しました。さらに2003年には、Yoshua
              Bengioらが、次の単語を予測する
              <Term id="neuralNetwork">ニューラルネットワーク</Term>
              を学習させました。そして2016年には、Google翻訳も、数える方法からニューラルネットワークへの切り替えを始めました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["ibm-701"]} />
      <Callout kind="idea">
        <p>
          <T
            en="Each step moved work from people to data. With rules, people wrote down the knowledge. With counts, people chose what to count. With neural networks, the model also learns which features to use. A large language model goes one step further. One model, trained only to predict the next piece of text, can do all the tasks on this page."
            ja="どの段階でも、人の仕事がデータに移っていきました。規則の時代は、知識そのものを人が書きました。数える時代は、何を数えるかを人が決めました。ニューラルネットワークでは、どんな特徴量を使うかもモデルが学びます。大規模言語モデルは、さらに一歩進んでいます。文章の続きを予測するように学習した1つのモデルが、このページに出てきた課題をすべてこなせるのです。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
