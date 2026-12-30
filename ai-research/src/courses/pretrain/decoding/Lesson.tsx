import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { BeamTree } from "./BeamTree";
import "./Lesson.css";
import { LongRun } from "./LongRun";
import { ShapeSample } from "./ShapeSample";

export default function DecodingLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="From probabilities to text" ja="確率から文章へ" />
      </h2>
      <p>
        <T
          en={
            <>
              A trained <Term id="languageModel">language model</Term> does not write by itself. Given the text so far, it gives
              every <Term id="token">token</Term> in its <Term id="vocabulary">vocabulary</Term> a probability of coming next, as
              on the <a href="#nlp/language-models">language model page</a>. Something else has to turn those probabilities into
              text, one token at a time, and that rule is called <Term id="decoding">decoding</Term>. The simplest rule is{" "}
              <Term id="greedyDecoding">greedy decoding</Term>: take the most likely token every time. Another is{" "}
              <Term id="sampling">sampling</Term>: draw the next token at random, each with its own probability.
            </>
          }
          ja={
            <>
              学習を終えた
              <Term id="languageModel">言語モデル</Term>
              は、それだけでは文章を書きません。
              <a href="#nlp/language-models">言語モデルのページ</a>
              で見たように、ここまでの文章を渡すと、
              <Term id="vocabulary">語彙</Term>
              にあるすべての
              <Term id="token">トークン</Term>
              に、次に来る確率をつけるだけです。その確率を1トークンずつ文章に変える規則が別に必要で、これを
              <Term id="decoding">デコード</Term>
              と呼びます。いちばん単純な規則は
              <Term id="greedyDecoding">貪欲デコード</Term>
              で、毎回、確率がいちばん高いトークンを選びます。もう1つは
              <Term id="sampling">サンプリング</Term>
              で、次のトークンを、それぞれの確率に従ってランダムに引きます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Sampling has knobs. The first is the <Term id="softmaxTemperature">temperature</Term> <Tex tex="T" />. The model's
              scores, its <Term id="logit">logits</Term>, are divided by <Tex tex="T" /> before the{" "}
              <Term id="softmax">softmax</Term> turns them into probabilities:
            </>
          }
          ja={
            <>
              サンプリングには、調整するつまみがあります。1つ目は
              <Term id="softmaxTemperature">温度</Term>
              <Tex tex="T" />
              です。モデルが出すスコア、つまり
              <Term id="logit">ロジット</Term>
              を、
              <Term id="softmax">ソフトマックス</Term>
              で確率に変える前に
              <Tex tex="T" />
              で割ります。
            </>
          }
        />
      </p>
      <Formula
        tex="p_i = \frac{\exp(z_i / T)}{\sum_j \exp(z_j / T)}"
        say={{
          en: "The probability of token i is e to the power of its logit divided by T, over the same thing summed for every token.",
          ja: "トークンiの確率は、そのロジットをTで割ってeの肩に乗せたものを、すべてのトークンについての同じものの和で割った値です。",
        }}
        parts={[
          { tex: "z_i", means: { en: "the logit of token i", ja: "トークンiのロジット" } },
          { tex: "T", means: { en: "the temperature, a positive number", ja: "温度。正の数です" } },
          { tex: "p_i", means: { en: "the probability that token i is drawn", ja: "トークンiが引かれる確率" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              Below 1, the top tokens get even more of the probability. As <Tex tex="T" /> falls toward 0, all of it goes to the
              top token, which is greedy decoding. Above 1, the probabilities even out, and unlikely tokens come up more often.
              Even at <Tex tex="T = 1" />, plain sampling has a problem. Most of the vocabulary does not fit the text, and each
              such token has a tiny probability, but there are so many of them that together they add up. Draw enough tokens and
              some come from this tail. Three rules cut it off before the draw:
            </>
          }
          ja={
            <>
              <Tex tex="T" />
              が1より小さいと、上位のトークンがさらに多くの確率を取ります。
              <Tex tex="T" />
              を0に近づけると、確率はすべていちばん上のトークンに集まり、貪欲デコードと同じになります。1より大きいと確率がならされて、確率の低いトークンもよく出るようになります。ただし、
              <Tex tex="T = 1" />
              でも、そのままのサンプリングには問題があります。語彙の大半は文章に合わないトークンで、1つずつの確率はごくわずかですが、数がとても多いので、合わせると無視できない大きさになります。たくさん引けば、いくつかはこの裾から出てしまいます。そこで、引く前に裾を切る規則が3つあります。
            </>
          }
        />
      </p>
      <ul>
        <li>
          <T
            en={
              <>
                <Term id="topKSampling">Top-k sampling</Term> keeps only the <Tex tex="k" /> most likely tokens. Fan and
                colleagues at Facebook AI Research drew from the 10 most likely words to write stories in 2018.
              </>
            }
            ja={
              <>
                <Term id="topKSampling">top-kサンプリング</Term>
                は、確率の高い順に
                <Tex tex="k" />
                個のトークンだけを保持します。Facebook AI ResearchのFanらは2018年に、確率の高い10語から引いて物語を書かせました。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <Term id="nucleusSampling">Top-p sampling</Term>, from Holtzman and colleagues at the University of Washington
                (2020), keeps the smallest set of top tokens whose probabilities add up to <Tex tex="p" />. When the model is
                sure, that set is a few tokens. When it is unsure, it can be hundreds.
              </>
            }
            ja={
              <>
                ワシントン大学のHoltzmanらによる
                <Term id="nucleusSampling">top-pサンプリング</Term>
                （2020年）は、確率の高い順に足して合計が
                <Tex tex="p" />
                に届く、いちばん小さなトークンの集まりを保持します。モデルが確信しているときは数個、迷っているときは何百個にもなります。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <Term id="minP">Min-p sampling</Term> keeps the tokens whose probability is at least a fraction{" "}
                <Tex tex="p" /> of the top token's. Its authors reported in 2024 that it beat top-p. A 2025 reanalysis by
                Schaeffer and colleagues found that it did not.
              </>
            }
            ja={
              <>
                <Term id="minP">min-pサンプリング</Term>
                は、いちばん上のトークンの確率の
                <Tex tex="p" />
                倍以上の確率を持つトークンを保持します。提案した著者たちは2024年に、top-pより優れていると報告しました。しかし2025年にSchaefferらが分析し直したところ、優れているとは言えないという結果でした。
              </>
            }
          />
        </li>
      </ul>
      <p>
        <T
          en={
            <>
              Hugging Face's <code>generate</code> function applies them in this order: temperature, top-k, top-p, then min-p.
              The stage runs them on a small model, the smoothed <Term id="nGram">3-gram</Term> model from the language model
              page, counted on nine paragraphs in ten of the first six chapters of Alice's Adventures in Wonderland. Its smoothing
              gives each of its 1,748 words some probability, even words that never followed the last two words in the book. That
              is its tail. Each paragraph ends with a <Term id="specialToken">special token</Term>, written {"<end>"}.
            </>
          }
          ja={
            <>
              Hugging Faceの
              <code>generate</code>
              関数は、温度、top-k、top-p、min-pの順にこれらをかけます。下のステージでは、これらの規則を小さなモデルで試します。使うのは、言語モデルのページで作った、平滑化した
              <Term id="nGram">3-gram</Term>
              モデルで、芥川龍之介の「杜子春」の段落の10分の9を使って数えたものです。平滑化のおかげで、本の中で直前の2語のあとに一度も出なかった語も含め、1,079語のすべてに少しずつ確率がつきます。これがこのモデルの裾です。それぞれの段落の終わりには、
              {"<end>"}
              と書く
              <Term id="specialToken">特殊トークン</Term>
              をつけました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Shape the odds, then draw", ja: "確率の形を変えてから引く" }}
        hint={{
          en: 'Start with "oh dear …" at temperature 1 and press Write a few times. Then pick "it was …". How much of the chance goes to words that never followed these two? Set top-p to 0.9 and compare how many words are left in each context. Last, set the temperature to 0.',
          ja: "「大金持 …」を選び、温度1のまま「書く」を何回か押しましょう。次に「杜子春は …」を選びます。この2語のあとに一度も出なかった語に、どれだけの確率が割り当てられているでしょうか？top-pを0.9にして、文脈ごとに残る語の数を比べましょう。最後に温度を0にします。",
        }}
      >
        <ShapeSample />
      </Stage>
      <RealPhotos ids={["astragaloi"]} />

      <h2>
        <T en="Searching for the most likely text" ja="もっとも確率の高い文章を探す" />
      </h2>
      <p>
        <T
          en={
            <>
              Greedy decoding makes the best choice one token at a time, which is not the same as finding the most likely text.
              By the <Term id="chainRuleOfProbability">chain rule of probability</Term>, the probability of a whole text is the
              product of each token's probability given the tokens before it. A product of many small numbers gets tiny, so the
              score of a text is the sum of their logs, its <Term id="logProbability">log-probability</Term>:
            </>
          }
          ja={
            <>
              貪欲デコードは、1トークンずつ最善の選択をします。しかしそれは、確率がいちばん高い文章全体を見つけることとは違います。
              <Term id="chainRuleOfProbability">確率の連鎖律</Term>
              によると、文章全体の確率は、それぞれのトークンが前のトークンのあとに来る確率の積です。小さな数をたくさん掛けるととても小さくなるので、文章の点数には、それぞれの対数の和、つまり
              <Term id="logProbability">対数確率</Term>
              を使います。
            </>
          }
        />
      </p>
      <Formula
        tex="\log P(y_1, \dots, y_n) = \sum_{t=1}^{n} \log p(y_t \mid x, y_1, \dots, y_{t-1})"
        say={{
          en: "The log-probability of a whole text is the sum, over its tokens, of the log of each token's probability given the prompt and the tokens before it.",
          ja: "文章全体の対数確率は、それぞれのトークンについて、プロンプトとそれより前のトークンのあとにそのトークンが来る確率の対数を、足し合わせたものです。",
        }}
        parts={[
          { tex: "x", means: { en: "the prompt, the text the model starts from", ja: "プロンプト。モデルが書き始める前の文章です" } },
          { tex: "y_t", means: { en: "the t-th token the model writes", ja: "モデルが書くt番目のトークン" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              A likely first token can lead to unlikely ones, and a less likely one can open a phrase the model is sure of.
              Checking every text is out of reach: with 1,748 words, five words already make about 1.6 × 10¹⁶ texts.{" "}
              <Term id="beamSearch">Beam search</Term> keeps a handful instead. At each step it extends each of its{" "}
              <Tex tex="B" /> kept texts by every word, then keeps the <Tex tex="B" /> with the highest log-probability.{" "}
              <Tex tex="B" /> is the beam width, and width 1 is greedy decoding. Beam search is the usual way to decode in{" "}
              <Term id="machineTranslation">machine translation</Term>.
            </>
          }
          ja={
            <>
              確率の高い最初のトークンを選んでも、そのあとに確率の低いトークンばかりが続くことがあります。逆に、確率が少し低い最初のトークンが、モデルが確信している言い回しにつながることもあります。すべての文章を調べるのは無理です。1,079語なら、5語の文章だけでも約1.5 × 10¹⁵通りになります。そこで
              <Term id="beamSearch">ビームサーチ</Term>
              では、少数の候補だけを保持します。各ステップで、保持している
              <Tex tex="B" />
              個の文章をあらゆる語で1つずつ延ばし、対数確率の高い
              <Tex tex="B" />
              個を保持します。
              <Tex tex="B" />
              をビーム幅と呼び、幅1は貪欲デコードと同じです。ビームサーチは、
              <Term id="machineTranslation">機械翻訳</Term>
              でふつうに使われるデコードの方法です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Greedy decoding against a beam", ja: "貪欲デコードとビームサーチ" }}
        hint={{
          en: "Start at width 1 and read greedy decoding's five words. Then try widths 2, 3, and 4. Does the best text always start with the most likely first word? Drag Steps back and forward to watch which texts get dropped.",
          ja: "ビーム幅1から始めて、貪欲デコードの5語を読みましょう。次に幅2、3、4を試します。いちばんよい文章は、いつも確率がいちばん高い語から始まるでしょうか？ステップを前後に動かして、どの文章が捨てられるかを見ましょう。",
        }}
      >
        <BeamTree />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="A wider search is not always better. In 2019, Felix Stahlberg and Bill Byrne ran an exact search, which always finds the single most likely output, on a Transformer that translated the WMT15 English-German test set. For more than half of the sentences, the most likely translation was the empty one, just the end token. Every extra token can only lower the probability, so short outputs have an edge. Beam search gives sensible translations partly because it misses that answer. This is one reason libraries compare finished texts by log-probability per token: Hugging Face divides by the length by default."
            ja="探す範囲を広げれば、いつもよくなるわけではありません。2019年にFelix StahlbergとBill Byrneは、WMT15の英語からドイツ語へのテストセットを訳すTransformerで、確率がいちばん高い出力を必ず見つける厳密な探索を行いました。すると半分以上の文で、確率がいちばん高い訳は、終わりのトークンだけの空の訳でした。トークンを1つ足すたびに確率は下がる一方なので、短い出力ほど有利なのです。ビームサーチがまともな訳を出すのは、その答えを見逃すからでもあります。ライブラリが、書き終えた文章をトークンあたりの対数確率で比べる理由の1つがこれです。Hugging Faceは、初期設定で対数確率を長さで割ります。"
          />
        </p>
      </Callout>

      <h2>
        <T en="Why the most likely text is dull" ja="もっとも確率の高い文章が退屈な理由" />
      </h2>
      <p>
        <T
          en={
            <>
              For open-ended writing, Holtzman and colleagues found that decoding for the highest probability backfires. On GPT-2
              Large, beam search led to text that is "bland, incoherent, or gets stuck in repetitive loops." Human text is not the
              most likely text either: token by token, its probability jumps up and down, while beam search's stays high.
              Repetition also feeds itself. In their tests, each time a phrase repeated, the model gave the next repetition a
              higher probability.
            </>
          }
          ja={
            <>
              Holtzmanらは、自由に文章を書かせる場面では、確率がいちばん高くなるようにデコードすると逆効果になることを示しました。GPT-2
              Largeでビームサーチを使うと、文章は「味気なく、筋が通らず、同じことの繰り返しから抜け出せなく」なりました。人が書いた文章も、確率がいちばん高い文章ではありません。トークンごとに見ると、その確率は上がったり下がったりしますが、ビームサーチの文章の確率は高いままです。さらに、繰り返しは自分で自分を強めます。彼らの実験では、ある言い回しが繰り返されるたびに、モデルはもう一度繰り返す確率を高くしました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Two more tools keep long outputs in check. A <Term id="repetitionPenalty">repetition penalty</Term> lowers the logit
              of every token already in the text. Keskar and colleagues at Salesforce proposed it with their CTRL model in 2019,
              and found that greedy decoding with a penalty of about 1.2 "yields a good balance between truthful generation and
              lack of repetition." Hugging Face divides a positive logit by the penalty and multiplies a negative one, and it
              counts the prompt's tokens too. A <Term id="stopToken">stop token</Term> ends the text. It is usually the
              end-of-text special token, which the model learned to write in pre-training because one marked the end of every
              document, as on the <a href="#pretrain/data">data page</a>. Programs can also stop at a string the caller names,
              or at a length limit. Hugging Face's default limit is 20 tokens.
            </>
          }
          ja={
            <>
              長い出力を抑えるための道具が、あと2つあります。
              <Term id="repetitionPenalty">繰り返しペナルティ</Term>
              は、すでに文章に出たトークンのロジットを下げます。SalesforceのKeskarらが2019年にCTRLというモデルとともに提案し、貪欲デコードに約1.2のペナルティをかけると「正確な生成と、繰り返しの少なさのバランスがよくなる」と報告しました。Hugging
              Faceは、正のロジットはペナルティで割り、負のロジットにはペナルティを掛けます。プロンプトのトークンも数に入れます。
              <Term id="stopToken">停止トークン</Term>
              は文章を終わらせるトークンで、ふつうは文章の終わりを表す特殊トークンを使います。
              <a href="#pretrain/data">データのページ</a>
              で見たように、事前学習ではすべての文書の終わりにこのトークンがあったので、モデルはいつこれを書くかを学んでいます。ほかに、呼び出す側が指定した文字列や、長さの上限で止めることもできます。Hugging
              Faceの初期設定の上限は20トークンです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Forty words, four ways", ja: "40語を4つの方法で" }}
        hint={{
          en: "Read the text from Greedy, then Beam, then Sampling, then the real paragraph, which the model never counted. Which has the highest average chance per word, and which reads most like a book? Turn on the repetition penalty for Greedy. Last, set the end token to stop the text. Which ways stop early, and which never write it?",
          ja: "貪欲、ビーム、サンプリング、そしてモデルが数えなかった本物の段落の順に、文章を読みましょう。1語あたりの平均の確率がいちばん高いのはどれで、いちばん本らしく読めるのはどれでしょうか？貪欲で繰り返しペナルティをオンにしましょう。最後に、終わりのトークンで止めるようにします。早く止まるのはどれで、終わりのトークンを一度も書かないのはどれでしょうか？",
        }}
      >
        <LongRun />
      </Stage>
      <p>
        <T
          en={
            <>
              So the right rule depends on the task. When there is one right answer, such as a translation or a short fact,
              greedy decoding, a narrow beam, or a low temperature works well. Holtzman and colleagues note that beam search is
              fine for translation because the output is "tightly scoped by the input," and Keskar's team found that sampling
              hurts when a question has a single answer. For open-ended writing, sampling with top-p or a moderate temperature
              reads more like a person. The model does not choose any of this. Whoever calls it does.
            </>
          }
          ja={
            <>
              つまり、どの規則がよいかは用途によって変わります。翻訳や短い事実のように正解が1つのときは、貪欲デコード、幅の狭いビーム、低い温度がうまくいきます。Holtzmanらは、出力が「入力によってしっかり範囲を決められている」ので翻訳ではビームサーチで問題ないと述べています。また、Keskarらは、答えが1つしかない質問ではサンプリングが害になることを示しました。自由に書かせるときは、top-pや中くらいの温度でサンプリングすると、人が書いたような文章になります。どれを選ぶかを決めるのはモデルではなく、モデルを呼び出す側です。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
