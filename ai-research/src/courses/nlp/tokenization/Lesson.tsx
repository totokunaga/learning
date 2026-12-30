import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { T } from "../../../i18n";
import "../shared/nlp.css";
import { DigitColumns } from "./DigitColumns";
import "./Lesson.css";
import { MergeSteps } from "./MergeSteps";
import { TokenView } from "./TokenView";

export default function TokenizationLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Letters are too small, words are too many" ja="文字では細かすぎ、単語では多すぎる" />
      </h2>
      <p>
        <T
          en={
            <>
              A model works on a list of numbers, so text has to be cut into pieces, and each piece gets a number. A piece is
              called a <Term id="token">token</Term>. The program that cuts is the <Term id="tokenizer">tokenizer</Term>,
              and the fixed list of all pieces is the <Term id="vocabulary">vocabulary</Term>. How large should a piece be?
            </>
          }
          ja={
            <>
              モデルが扱えるのは数の並びです。そこで、文章をかけらに分け、それぞれに番号をつけます。このかけらを
              <Term id="token">トークン</Term>
              、分けるプログラムを
              <Term id="tokenizer">トークナイザー</Term>
              、すべてのかけらを並べた決まった一覧を
              <Term id="vocabulary">語彙</Term>
              と呼びます。では、1つのかけらは、どのくらいの大きさにすればよいのでしょうか？
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              With single letters the vocabulary is tiny, but every text becomes very long, and a letter means nothing on its
              own. With whole words the text is short, but the last page showed how many rare words there are, and tomorrow
              somebody invents a new one. A word outside the list could not be written at all. The answer is in between.
              Common words stay whole, and rare words are built from <Term id="subword">subwords</Term>.
            </>
          }
          ja={
            <>
              1文字ずつに分けると、語彙はとても小さくなりますが、どの文章も長い列になり、しかも1文字だけではほとんど意味がありません。一方、単語ごとに分けると、列は短くなります。しかし、前のページで見たように、珍しい単語は非常に多く、明日にも新しい単語が生まれます。一覧にない単語は、書くことさえできません。そこで、その中間を取ります。よく使う単語は丸ごと1つのトークンにし、珍しい単語は
              <Term id="subword">サブワード</Term>
              を組み合わせて作るのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Which subwords should you keep? <Term id="bytePairEncoding">Byte-pair encoding</Term>, or BPE, lets the data
              decide. It was a method for making files smaller, published in 1994. In 2015, researchers in Edinburgh used it to cut words
              for translation. It repeats one step. Find the two neighbors that appear together most often, and join them.
            </>
          }
          ja={
            <>
              どのサブワードを語彙に入れるかは、データに決めさせます。その方法が
              <Term id="bytePairEncoding">バイト対符号化</Term>
              （BPE）です。もとは1994年に発表された、ファイルを小さくするための方法でした。それを2015年に、エディンバラ大学の研究者たちが、翻訳で単語を分けるために使いました。手順は1つだけで、それを繰り返します。いちばんよく隣り合って現れる2つを見つけて、くっつけるのです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Train a tokenizer by hand", ja: "手作業でトークナイザーを学習させる" }}
        hint={{
          en: "Join the most common pair six times and watch the two words at the bottom, which are not in the text. When do they fall into useful pieces? Then start over, join rare pairs instead, and compare how many pieces you save.",
          ja: "いちばん多い組を6回くっつけながら、下にある、文章に出てこない2つの単語を見ましょう。役に立つかけらに分かれるのは、いつでしょうか？次に、最初からやり直して、わざと少ない組をくっつけます。減らせるかけらの数を比べてみましょう。",
        }}
      >
        <MergeSteps />
      </Stage>
      <RealPhotos ids={["type-case"]} />

      <h2>
        <T en="Start from bytes, and every language fits" ja="バイトから始めれば、どの言語も扱える" />
      </h2>
      <p>
        <T
          en={
            <>
              Real tokenizers start one level lower than letters. A computer stores text as bytes, usually in{" "}
              <Term id="utf8">UTF-8</Term>, and there are only 256 different bytes. If those are the first 256 entries, any
              text in any language can be written, even an emoji that did not exist during training. GPT-2 added 50,000 merges
              and one more entry. That made 50,257. Llama 3, from 2024, has about 128,000.
            </>
          }
          ja={
            <>
              実際のトークナイザーは、文字よりもさらに小さい単位から始めます。コンピュータは文章を、多くの場合
              <Term id="utf8">UTF-8</Term>
              という方式で、バイトの並びとして保存します。バイトの種類は、256しかありません。そこで、この256種類を最初に語彙へ入れておけば、どの言語のどんな文章でも書けます。学習したときには存在しなかった絵文字でも大丈夫です。GPT-2は、ここに5万個の結合と、さらに1つの項目を加えたので、語彙サイズは50,257です。2024年のLlama
              3は、約12万8000です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              That one extra entry is a <Term id="specialToken">special token</Term>. It is not text but a signal, here "the
              document ends". Chat models have more of them, for example to mark who is speaking.
            </>
          }
          ja={
            <>
              最後に加えた1つは、
              <Term id="specialToken">特殊トークン</Term>
              です。これは文字ではなく合図で、GPT-2では「ここで文書が終わる」ことを表します。チャットモデルには、だれが話しているかを示すものなど、ほかの特殊トークンもあります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Tokenize your own text", ja: "自分の文章をトークンに分ける" }}
        hint={{
          en: "This tokenizer trains on a book in your browser. Move the slider from 0 to 1,000 merges. How do the tokens change? Then choose the Japanese sentence. Why does it cost so many tokens, and what happens when you train on both books?",
          ja: "このトークナイザーは、あなたのブラウザの中で、1冊の本から学習しています。スライダーを0から1,000まで動かすと、トークンはどう変わるでしょうか？次に、日本語の文を選びます。なぜトークンがこれほど多いのでしょうか？また、両方の本で学習すると、どうなるでしょうか？",
        }}
      >
        <TokenView />
      </Stage>
      <p>
        <T
          en={
            <>
              Large vocabularies shrink this gap but do not close it. For the two cat sentences, the tokenizer of GPT-4 needs 7
              tokens in English and 14 in Japanese. The newer one of GPT-4o needs 7 and 10. People pay for language models by
              the token, and a model can read only so many tokens at once. So some languages cost more and leave less room. A
              2023 study found translations of the same text whose token counts differed by up to 15 times.
            </>
          }
          ja={
            <>
              語彙を大きくすると、この差は縮まりますが、なくなりはしません。先ほどの猫の文は、GPT-4のトークナイザーでは英語が7トークン、日本語が14トークンです。新しいGPT-4oのものでは、それぞれ7と10になります。言語モデルの料金はふつうトークン数で決まり、一度に読めるトークン数にも限りがあります。そのため、言語によっては料金が高くなり、一度に収まる内容も少なくなります。2023年の研究では、同じ文章の翻訳でも、トークン数に最大で15倍の差がありました。
            </>
          }
        />
      </p>

      <h2>
        <T en="What a model cannot see" ja="モデルには見えないもの" />
      </h2>
      <p>
        <T
          en={
            <>
              A token reaches the model as a number, so the letters inside it are invisible. The GPT-4 tokenizer cuts
              "strawberry" into "str", "aw", and "berry", and with a space in front the whole word is a single token. To count
              its r's, a model must have learned the spelling of each token from its training text. Many mistakes with spelling,
              rhymes, and reversed words start here. Numbers have a similar problem.
            </>
          }
          ja={
            <>
              トークンは番号としてモデルに届くので、中の文字は見えません。たとえばGPT-4のトークナイザーは、"strawberry"を"str"、"aw"、"berry"の3つに分けます。前に空白があれば、単語全体が1つのトークンになります。この単語にrがいくつあるかを数えるには、それぞれのトークンのつづりを、学習データから覚えていなければなりません。つづりや韻、逆さ言葉などでの間違いの多くは、ここに原因があります。数にも、よく似た問題があります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Add two numbers, token by token", ja: "2つの数を、トークンごとに足す" }}
        hint={{
          en: "On paper you add column by column. Can a model add token by token? Cut the numbers in each of the three ways. Then change the lengths of the numbers. When does cutting from the left happen to work?",
          ja: "筆算では、桁をそろえて順に足します。モデルは、トークンごとに足せるでしょうか？3つの分け方を順に試してみましょう。次に、数の桁数を変えてみます。左から3桁ずつ分けてもうまくいくのは、どのようなときでしょうか？",
        }}
      >
        <DigitColumns />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en="These are real choices. The tokenizers of GPT-3.5 and GPT-4 take up to three digits from the left, and the first LLaMA took single digits. In a 2024 study, GPT-3.5 and GPT-4 did much better at addition when commas forced the cut from the right. The model was the same. Only the tokens changed. So when a model fails at something odd, look at its tokens first."
            ja="3つの分け方は、どれも実際に使われています。GPT-3.5とGPT-4のトークナイザーは左から3桁ずつ、最初のLLaMAは1桁ずつに分けます。2024年の研究では、数にカンマを入れて右から3桁ずつに分かれるようにすると、GPT-3.5とGPT-4の足し算の成績が大きく上がりました。モデルは同じで、変わったのはトークンだけです。ですから、モデルがおかしな間違いをしたら、まずトークンを見てみましょう。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
