import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "./Lesson.css";
import { NearDuplicates } from "./NearDuplicates";
import { Pipeline } from "./Pipeline";

export default function DataLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Where the text comes from" ja="文章はどこから来るのか" />
      </h2>
      <p>
        <T
          en={
            <>
              On the page about <a href="#nlp/language-models">language models</a>, a model learned by predicting the next{" "}
              <Term id="token">token</Term> of a book, over and over. A large model does the same, on far more text. This first and
              longest stage is called <Term id="pretraining">pre-training</Term>. The largest LLaMA model, from 2023, read 1.4 trillion tokens. No
              library holds that much, so most of it comes from the public web.
            </>
          }
          ja={
            <>
              <a href="#nlp/language-models">言語モデル</a>
              のページでは、モデルが本の次の
              <Term id="token">トークン</Term>
              を予測することを繰り返して、学習していました。大きなモデルもやることは同じですが、読む文章の量がけた違いです。この最初の、もっとも長い学習の段階を
              <Term id="pretraining">事前学習</Term>
              と呼びます。2023年に公開されたLLaMAの最大のモデルは、1.4兆トークンを読みました。これほどの文章を持つ図書館はないので、その大部分は公開されたウェブから集めます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A web crawler is a program that downloads a page, finds its links, and downloads those pages too. Common Crawl, a
              nonprofit, has crawled the web this way since 2008 and gives the data away for free. Its December 2026 crawl alone
              holds about 2.36 billion pages. A raw page is HTML, full of menus, buttons, and ads, so the first job is text
              extraction: keep the main text and throw away the rest. The next job is{" "}
              <Term id="languageIdentification">language identification</Term>. FineWeb, an open dataset from 2024, kept a page
              only if a <Term id="classification">classifier</Term> called fastText scored it as English with at least 0.65.
            </>
          }
          ja={
            <>
              ウェブクローラは、ページをダウンロードしてその中のリンクを見つけ、リンク先のページもダウンロードしていくプログラムです。非営利団体のCommon
              Crawlは、2008年からこの方法でウェブを集め、そのデータを無料で公開しています。2026年12月のクロールだけでも、約23.6億ページあります。生のページはHTMLで、メニューやボタンや広告がたくさん入っています。そこで、まず本文だけを保持し、ほかは捨てます。これをテキスト抽出と呼びます。次の作業は
              <Term id="languageIdentification">言語判定</Term>
              です。2024年に公開されたデータセットFineWebでは、fastTextという
              <Term id="classification">分類</Term>
              器が英語である度合いを0.65以上と判定したページだけを保持しました。
            </>
          }
        />
      </p>

      <h2>
        <T en="Filters keep the good, and lose some of it" ja="フィルタは、よいものを保持しつつ、その一部も失う" />
      </h2>
      <p>
        <T
          en={
            <>
              Much of what is left is still junk for a model: keyword spam, menus, shop pages written by programs. A{" "}
              <Term id="qualityFilter">quality filter</Term> decides what stays. Some filters are simple rules. Gopher, a model from
              2021, dropped any document with fewer than 50 words, and any document that did not use at least two of the words
              "the, be, to, of, and, that, have, with". C4, a dataset from 2019, dropped every page that contained a curly bracket,
              because code has them and prose does not. Other filters are models. For GPT-3, OpenAI trained a classifier to tell curated text, such as Wikipedia and books, from raw crawled pages.
              FineWeb-Edu asked a large model to rate 460,000 pages for how educational they are, from 0 to 5, trained a small
              classifier on those ratings, and kept the pages it scored 3 or more.
            </>
          }
          ja={
            <>
              ここまで残った文章にも、モデルにとって不要なものがまだたくさんあります。検索語を並べただけのスパム、メニュー、プログラムが書いた商品ページなどです。何を残すかは、
              <Term id="qualityFilter">品質フィルタ</Term>
              が決めます。フィルタの中には、単純なルールもあります。2021年のモデルGopherでは、50語未満の文書や、「the, be, to, of, and, that, have,
              with」のうち2つ以上を使っていない文書を捨てました。2019年のデータセットC4では、波かっこを含むページをすべて捨てました。コードには波かっこがありますが、ふつうの文章にはないからです。一方、モデルを使うフィルタもあります。GPT-3のためにOpenAIは、Wikipediaや本のような選び抜かれた文章と、集めたままのウェブページとを見分ける分類器を学習させました。FineWeb-Eduでは、大きなモデルに46万ページの教育的な価値を0から5で採点させ、その点数で小さな分類器を学習させて、3以上と判定されたページを保持しました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Clean a tiny crawl", ja: "小さなクロールを掃除する" }}
        hint={{
          en: "These 15 pages are made up. Turn every step off, then turn the steps on one at a time from step 1. Which steps throw away a useful page? Then move the quality bar up and down. What does a higher bar cost?",
          ja: "この15ページは架空のものです。まずすべての手順を切り、手順1から1つずつ入れていきましょう。有用なページを捨ててしまうのは、どの手順でしょうか？次に、品質モデルの下限を上げ下げしてみます。下限を上げると、何を失うでしょうか？",
        }}
      >
        <Pipeline />
      </Stage>
      <p>
        <T
          en={
            <>
              These mistakes happen at full scale too, and they are not random. FineWeb did not use C4's rule that every line must
              end in a punctuation mark, because it removed about 30% of the tokens. A 2021 study of C4 found that its list of
              banned words removed text from and about minority groups more often than other text. A 2022 study found that a filter of the kind
              used for GPT-3 preferred school newspapers from larger schools in wealthier, more educated, urban areas. Pages also hold
              personal data, such as names and email addresses, so FineWeb replaced email and IP addresses using text patterns
              before it released the data.
            </>
          }
          ja={
            <>
              実際の規模でも同じような間違いは起こり、しかもそれは偶然に起こるわけではありません。FineWebでは、すべての行が句読点で終わることを求めるC4のルールを使いませんでした。このルールだけで、トークンの約30%が消えてしまったからです。また、2021年のC4の調査では、禁止語のリストによって、少数派の人々が書いた文章や、少数派の人々についての文章が、ほかより多く削除されていたことがわかりました。2022年の研究では、GPT-3で使われたのと同じ種類のフィルタが、裕福で教育水準が高い都市部の、大きな学校の学校新聞を好むことが示されました。さらに、ページには名前やメールアドレスなどの個人情報も含まれます。そのためFineWebでは、公開前に、メールアドレスとIPアドレスを文字のパターンで見つけて置き換えました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["petabox"]} />

      <h2>
        <T en="The same page, many times" ja="同じページが、何度も出てくる" />
      </h2>
      <p>
        <T
          en={
            <>
              The web is full of copies: mirrored sites, quoted articles, the same template on a thousand shops. In C4, a single
              sentence of 61 words appeared more than 60,000 times. In a 2021 study, models trained after{" "}
              <Term id="deduplication">deduplication</Term> repeated memorized text ten times less often. Exact copies are easy to
              find. Near copies are harder, so each text is cut into shingles, overlapping groups of a few words, and two texts are
              compared by their <Term id="jaccardSimilarity">Jaccard similarity</Term>: shared shingles divided by all shingles.
            </>
          }
          ja={
            <>
              ウェブは写しだらけです。ミラーサイト、引用された記事、何千ものショップで使われる同じテンプレートなどがあります。C4では、61語の1つの文が、6万回以上出てきました。2021年の研究によると、
              <Term id="deduplication">重複除去</Term>
              をしてから学習したモデルは、暗記した文章をそのまま出力する回数が10分の1になりました。完全な写しは簡単に見つかりますが、ほぼ同じ写しを見つけるのは難しくなります。そこで、文章を数語ずつ重なり合うように切り分けた「シングル」にして、2つの文章を
              <Term id="jaccardSimilarity">ジャカード係数</Term>
              で比べます。共通するシングルの数を、すべてのシングルの数で割った値です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Comparing every pair among billions of pages would take forever. <Term id="minHash">MinHash</Term>, invented by
              Andrei Broder in 1997 to find duplicate pages for the AltaVista search engine, avoids that. A hash function turns any
              text into a number that looks random. Hash every shingle of a text and keep only the smallest number. Two texts get
              the same smallest number exactly as often as their Jaccard similarity, so many hash functions give an estimate. FineWeb
              used 112 of them in 14 bands of 8, and called two texts duplicates when any one band matched in full.
            </>
          }
          ja={
            <>
              何十億ものページのすべての組み合わせを比べていたら、終わりません。そこで使われるのが
              <Term id="minHash">MinHash</Term>
              です。1997年に、Andrei
              Broderが検索エンジンAltaVistaの重複ページを見つけるために考案しました。ハッシュ関数は、どんな文章も、でたらめに見える1つの数に変える関数です。文章のすべてのシングルをハッシュし、いちばん小さい数だけを保持します。2つの文章の最小値が一致する確率は、ちょうどジャカード係数に等しくなるので、たくさんのハッシュ関数を使えば、係数を推定できるのです。FineWebでは、112個のハッシュ関数を8個ずつ14組に分け、どれか1組がすべて一致したら重複とみなしました。
            </>
          }
        />
      </p>
      <Formula
        tex="P\big(\min h(A) = \min h(B)\big) = \frac{|A \cap B|}{|A \cup B|}"
        say={{
          en: "The chance that texts A and B have the same smallest hash equals the number of shingles they share divided by the number of shingles in either.",
          ja: "文章AとBのハッシュの最小値が一致する確率は、共通するシングルの数を、どちらかに含まれるシングルの数で割った値に等しくなります。",
        }}
        parts={[
          { tex: "A, B", means: { en: "the sets of shingles of the two texts", ja: "2つの文章の、シングルの集合" } },
          { tex: "h", means: { en: "one hash function, applied to every shingle", ja: "すべてのシングルに使う、1つのハッシュ関数" } },
          { tex: "|A \\cap B|", means: { en: "how many shingles are in both", ja: "両方に含まれるシングルの数" } },
          { tex: "|A \\cup B|", means: { en: "how many shingles are in at least one", ja: "少なくとも片方に含まれるシングルの数" } },
        ]}
      />
      <Stage
        title={{ en: "Catch a near copy", ja: "ほぼ同じ写しを見つける" }}
        hint={{
          en: "Start with Change some words, then press Draw new hash functions a few times. Is B caught every time? Then edit B by hand. How much can you change before it is almost never caught?",
          ja: "まず「少し言葉を変える」を選び、「ハッシュ関数を引き直す」を何回か押してみましょう。Bは毎回検出されるでしょうか？次に、Bを自分で書き換えます。どれくらい変えると、ほとんど検出されなくなるでしょうか？",
        }}
      >
        <NearDuplicates />
      </Stage>
      <p>
        <T
          en={
            <>
              One kind of copy matters more than the rest. If questions from a <Term id="testSet">test set</Term> are in the
              training data, the model can memorize the answers, and its score no longer measures what it learned. That is{" "}
              <Term id="dataLeakage">data leakage</Term>, and removing it is <Term id="decontamination">decontamination</Term>. For
              GPT-3, OpenAI looked for any 13 words in a row shared with a test question. A bug in that filter let some overlaps
              through, and the model was too expensive to train again, so the paper measured how much they changed the scores.
            </>
          }
          ja={
            <>
              写しの中でも、とくに重要な種類があります。
              <Term id="testSet">テストデータ</Term>
              の問題が学習データに入っていると、モデルは答えを暗記できてしまい、点数が、学んだ力を表さなくなります。これは
              <Term id="dataLeakage">データリーケージ</Term>
              の一種で、それを取り除くことを
              <Term id="decontamination">汚染除去</Term>
              と呼びます。GPT-3のときOpenAIは、テスト問題と13語続けて一致する部分を探しました。しかし、このフィルタのバグで一部の重なりが残り、モデルを学習し直すには費用がかかりすぎました。そこで論文では、残った重なりが点数をどれだけ変えたかを測っています。
            </>
          }
        />
      </p>

      <h2>
        <T en="Mixing, packing, and permission" ja="混ぜ合わせ、詰め込み、そして許可" />
      </h2>
      <p>
        <T
          en={
            <>
              A dataset is a blend of sources, and the blend is its <Term id="dataMixture">data mixture</Term>. In LLaMA's, 67% of
              the tokens came from Common Crawl, 15% from C4, 4.5% each from GitHub code, Wikipedia, and books, 2.5% from scientific
              papers on arXiv, and 2% from the question site StackExchange. Cleaner sources were read more often: Wikipedia was used
              for 2.45 <Term id="epoch">epochs</Term> and the books for 2.23, while most web text was read about once.
            </>
          }
          ja={
            <>
              データセットはいくつものソースを混ぜたもので、その割合を
              <Term id="dataMixture">データの混合比</Term>
              と呼びます。LLaMAの場合、トークンの67%がCommon
              Crawl、15%がC4から来ていて、GitHubのコード、Wikipedia、本がそれぞれ4.5%、arXivの科学論文が2.5%、質問サイトStackExchangeが2%でした。質の高いソースほど、何度も読ませています。Wikipediaは2.45
              <Term id="epoch">エポック</Term>
              、本は2.23エポック使われましたが、ウェブの文章の多くは約1回しか読まれていません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Last, a <Term id="tokenizer">tokenizer</Term> turns the text into tokens, and the tokens are cut into rows of the same
              length, because a training step works on a block of rows. Documents have every length, so they are joined end to end
              with a <Term id="specialToken">special token</Term> that marks where one ends. This is{" "}
              <Term id="sequencePacking">sequence packing</Term>. GPT-3 trained on rows of 2,048 tokens this way, so no space was
              wasted on filler tokens.
            </>
          }
          ja={
            <>
              最後に、
              <Term id="tokenizer">トークナイザ</Term>
              で文章をトークンに変え、同じ長さの行に切り分けます。1回の学習ステップでは、行を何本かまとめたブロックを処理するからです。ところが文書の長さはばらばらなので、文書の終わりを表す
              <Term id="specialToken">特殊トークン</Term>
              をはさみながら、文書をつなげていきます。これを
              <Term id="sequencePacking">シーケンスパッキング</Term>
              と呼びます。GPT-3はこの方法で2,048トークンの行を作って学習したので、すき間を埋めるための無駄なトークンがありませんでした。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Who may use the web's text for training is an open debate, and the answer differs by country. Japan's Copyright Act,
                in Article 30-4, allows the use of works for data analysis without permission in principle, unless it unreasonably
                harms the owner's interests. The EU allows text and data mining unless the owner opts out in a machine-readable way,
                and since August 2025 its AI Act requires model makers to respect those opt-outs and publish a summary of their
                training data. In the United States, courts decide case by case. In June 2025, two federal judges in California
                found that training on books was fair use, a US rule that allows some uses without permission, in the cases before them, while one sent the use of pirated copies to a
                separate trial. Other suits, such as The New York Times against OpenAI and Microsoft, filed in December 2023, were
                still open at the end of 2026. Common Crawl skips any site whose robots.txt file asks it to.
              </>
            }
            ja={
              <>
                ウェブの文章をだれが学習に使ってよいのかは、まだ議論が続いている問題で、答えも国によって違います。日本の著作権法第30条の4では、権利者の利益を不当に害する場合を除き、データ分析のための利用は、原則として許可なしに認められています。EUでは、権利者が機械で読める形で拒否していなければテキストとデータのマイニングが認められ、2025年8月からは、AI法によって、モデルの開発者はその拒否を尊重し、学習データの概要を公開しなければならなくなりました。アメリカでは、裁判所が事件ごとに判断しています。2025年6月には、カリフォルニア州の2人の連邦判事が、それぞれの事件で、本を使った学習はフェアユース（許可なしでも一部の利用を認めるアメリカの考え方）にあたると判断しました。ただし、そのうち1人は、海賊版の利用については別の裁判で扱うとしています。一方、2023年12月に起こされたニューヨーク・タイムズ対OpenAIとMicrosoftの訴訟などは、2026年末の時点でまだ続いていました。なお、Common
                Crawlは、robots.txtというファイルで拒否しているサイトを集めません。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
