import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/nlp.css";
import { CountWriter } from "./CountWriter";
import "./Lesson.css";
import { NewPages } from "./NewPages";
import { SentenceBuilder } from "./SentenceBuilder";

export default function LanguageModelsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Predict the next token, then do it again" ja="次のトークンを予測し、それを繰り返す" />
      </h2>
      <p>
        <T
          en={
            <>
              Your phone suggests the next word while you type. A <Term id="languageModel">language model</Term> does the same
              job with numbers. You give it the text so far, and it gives every <Term id="token">token</Term> in its{" "}
              <Term id="vocabulary">vocabulary</Term> a probability of coming next. To write, pick one of them, add it to the
              text, and ask again. A model that reads its own output like this is called{" "}
              <Term id="autoregressive">autoregressive</Term>.
            </>
          }
          ja={
            <>
              スマートフォンで文字を打つと、次の単語の候補が出てきます。
              <Term id="languageModel">言語モデル</Term>
              は、これと同じことを数で行います。ここまでの文章を渡すと、
              <Term id="vocabulary">語彙</Term>
              にあるすべての
              <Term id="token">トークン</Term>
              について、次に来る確率を答えるのです。文章を書かせるには、その中から1つを選んで文章に足し、もう一度たずねます。このように、自分の出力を次の入力にして続きを作るモデルを
              <Term id="autoregressive">自己回帰</Term>
              モデルと呼びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Predicting one token at a time sounds small. But it covers whole texts, because of the{" "}
              <Term id="chainRuleOfProbability">chain rule of probability</Term>. The probability of a full sentence is the
              product of its steps. So a model that is good at every step also knows which sentences are likely.
            </>
          }
          ja={
            <>
              1つずつの予測だけでは、小さな仕事に思えるかもしれません。しかし、
              <Term id="chainRuleOfProbability">確率の連鎖律</Term>
              のおかげで、これだけで文章全体を扱えます。文全体の確率は、各ステップの確率の積になるからです。そのため、どのステップもうまく予測できるモデルは、どのような文がありそうかも知っていることになります。
            </>
          }
        />
      </p>
      <Formula
        tex="P(w_1, \dots, w_T) = \prod_{t=1}^{T} P(w_t \mid w_1, \dots, w_{t-1})"
        say={{
          en: "The probability of a text is the probability of its first token, times that of the second token after the first, times that of the third after the first two, and so on.",
          ja: "文章全体の確率は、最初のトークンの確率に、1つ目の後に2つ目が来る確率、最初の2つの後に3つ目が来る確率、と順に掛けていったものです。",
        }}
        parts={[
          { tex: "w_t", means: { en: "the token at place t", ja: "t番目のトークン" } },
          { tex: "T", means: { en: "the number of tokens in the text", ja: "文章のトークン数" } },
          { tex: "\\mid", means: { en: "\"given\". What stands to its right is already known", ja: "「〜のとき」。右側は、すでにわかっているもの" } },
          { tex: "\\prod", means: { en: "multiply all the terms", ja: "すべての項を掛け合わせる" } },
        ]}
      />

      <h2>
        <T en="The simplest model only counts" ja="いちばん単純なモデルは、数えるだけ" />
      </h2>
      <p>
        <T
          en={
            <>
              How do you get the probability of the next word? Open a book and count. A group of n words in a row is an{" "}
              <Term id="nGram">n-gram</Term>. An n-gram model looks at the last n − 1 words, finds every place in the book
              where they stood, and sees what came next. In 1948, Claude Shannon made text like this by hand. He opened a book
              at random, looked for the last word he had written, and wrote down the word after it.
            </>
          }
          ja={
            <>
              次の単語の確率は、どうすればわかるでしょうか？本を開いて、数えればよいのです。連続したn個の単語のまとまりを
              <Term id="nGram">n-gram</Term>
              と呼びます。n-gramモデルは、直前のn −
              1個の単語を見て、同じ並びが本のどこにあるかを探し、その次に何が来たかを調べます。1948年に、Claude
              Shannonは、これを手作業で行いました。本を適当に開き、最後に書いた単語を探して、その次の単語を書き写したのです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Let a book write", ja: "本に文章を書かせる" }}
        hint={{
          en: "This model counted the first six chapters of Alice's Adventures in Wonderland. Raise n from 1 to 6 and write a text each time. When does it start to read well? Then look at the marked words. Who wrote them?",
          ja: "このモデルは、芥川龍之介の『杜子春』の単語を数えています。nを1から6まで上げながら、そのたびに文章を書かせましょう。うまく読めるようになるのは、どこからでしょうか？次に、印のついた部分を見てください。それは、だれが書いた文章でしょうか？",
        }}
      >
        <CountWriter />
      </Stage>
      <RealPhotos ids={["andrey-markov"]} />

      <h2>
        <T en="Most contexts have never been seen" ja="ほとんどの文脈は、一度も見たことがない" />
      </h2>
      <p>
        <T
          en={
            <>
              Longer contexts should give better predictions. But the number of possible contexts explodes, and even a huge
              library holds only a tiny part of them. This is <Term id="dataSparsity">data sparsity</Term>. The common repair
              is <Term id="smoothing">smoothing</Term>. When a long context is rare, also ask a shorter one, and never answer
              exactly 0.
            </>
          }
          ja={
            <>
              文脈は長いほうが、よく予測できるはずです。しかし、ありうる文脈の数は爆発的に増えるので、巨大な図書館でも、そのごく一部しか含んでいません。これを
              <Term id="dataSparsity">データスパースネス</Term>
              と呼びます。よく使われる対策が
              <Term id="smoothing">平滑化</Term>
              です。長い文脈がめったに出てこないときは、短い文脈の答えも混ぜ、確率を決して0にしません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Which n is best? Test the model on pages it has not read, and measure its{" "}
              <Term id="perplexity">perplexity</Term>. You met this number on the page about information theory. A perplexity of
              100 means the model is as unsure as if it chose among 100 equally likely words. Lower is better.
            </>
          }
          ja={
            <>
              では、どのnがいちばんよいのでしょうか？モデルがまだ読んでいないページを使い、
              <Term id="perplexity">パープレキシティ</Term>
              を測ってみましょう。情報理論のページで出てきた数です。パープレキシティが100なら、同じ確率の100語の中から1つを選ぶのと同じくらい、モデルが迷っているという意味です。小さいほどよいモデルです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Test it on new pages", ja: "新しいページで試す" }}
        hint={{
          en: "The model has read 85% of the text and is tested on the rest. Start without smoothing and find the zeros. Then switch smoothing on and try every n. Which n is best on new pages, and is it the same one that is best on the pages it has read?",
          ja: "モデルは文章の85%を読み、残りの部分で試されます。まず平滑化なしで、確率が0の単語を探しましょう。次に、平滑化を使って、すべてのnを試します。新しいページでいちばん成績がよいのは、どのnでしょうか？それは、読んだページでいちばん成績がよいnと同じでしょうか？",
        }}
      >
        <NewPages />
      </Stage>

      <h2>
        <T en="A network can share what it learned" ja="ニューラルネットワークは、学んだことを使い回せる" />
      </h2>
      <p>
        <T
          en={
            <>
              A table treats every context as something new. "The cat sleeps" teaches it nothing about "the dog". In 2003,
              Yoshua Bengio and colleagues replaced the table with a <Term id="neuralNetwork">neural network</Term>. It turns
              each word of the context into its <Term id="embedding">embedding</Term>, passes them through a{" "}
              <Term id="hiddenLayer">hidden layer</Term>, and gives every word in the vocabulary a raw score, a{" "}
              <Term id="logit">logit</Term>. <Term id="softmax">Softmax</Term> turns the logits into probabilities. Because
              similar words have similar embeddings, what the network learns about one also helps with the other.
            </>
          }
          ja={
            <>
              表にとっては、どの文脈もまったく別のものです。「猫が眠る」を見ても、「犬」については何も学べません。2003年に、Yoshua
              Bengioらは、この表を
              <Term id="neuralNetwork">ニューラルネットワーク</Term>
              に置き換えました。文脈の単語をそれぞれ
              <Term id="embedding">埋め込み</Term>
              に変え、
              <Term id="hiddenLayer">隠れ層</Term>
              に通して、語彙のすべての単語に
              <Term id="logit">ロジット</Term>
              という生のスコアをつけます。それを
              <Term id="softmax">ソフトマックス</Term>
              で確率に変えます。似た単語は埋め込みも似ているので、ある単語について学んだことが、似た単語にも役立つのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The network below has this shape. It trains in your browser in about a tenth of a second, on 180 made-up sentences about
              who sees what where. It can read only a fixed number of words before the gap. That number is its{" "}
              <Term id="contextWindow">context window</Term>.
            </>
          }
          ja={
            <>
              下のニューラルネットワークは、この形をしています。だれがどこで何を見るか、という180個の架空の文を使い、あなたのブラウザの中で、0.1秒ほどで学習します。読めるのは、予測する場所の直前にある、決まった数の単語だけです。この数を
              <Term id="contextWindow">コンテキストウィンドウ</Term>
              と呼びます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Build a sentence, one word at a time", ja: "文を1語ずつ作る" }}
        hint={{
          en: "The training sentences never put a man in the kitchen. Finish this one with the network, then with the counts. Which one gets stuck? Then make the window smaller until the kitchen falls out of it. What happens to the thing the man sees?",
          ja: "学習用の文には、男の人が台所にいる文は1つもありません。この文の続きを、まずニューラルネットワークで、次に回数の表で作ってみましょう。行きづまるのは、どちらでしょうか？次に、台所がウィンドウから外れるまで、ウィンドウを小さくします。男の人が見る物は、どう変わるでしょうか？",
        }}
      >
        <SentenceBuilder />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                A <Term id="llm">large language model</Term> does this same job. It reads tokens, gives each possible next token
                a logit, and turns the logits into probabilities. What changed is the network in the middle, its size, and the
                window. GPT-3, from 2020, has 175 billion weights and reads 2,048 tokens at once. By 2024, several models could
                read more than 100,000. The next two pages look inside that network.
              </>
            }
            ja={
              <>
                <Term id="llm">大規模言語モデル</Term>
                がすることも、これと同じです。トークンを読み、次に来る可能性のあるトークンすべてにロジットをつけ、確率に変えます。違うのは、間にあるネットワークの種類と大きさ、そしてウィンドウの長さです。2020年のGPT-3は、1750億個の重みを持ち、一度に2,048トークンを読みます。2024年には、10万トークン以上を読めるモデルがいくつも登場しました。次の2ページで、このネットワークの中を見ていきます。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
