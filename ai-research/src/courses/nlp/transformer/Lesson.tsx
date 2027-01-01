import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/nlp.css";
import { BlocksStage } from "./BlocksStage";
import { CountStage } from "./CountStage";
import "./Lesson.css";
import { SightStage } from "./SightStage";

export default function TransformerLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Look around, think, and repeat" ja="周りを見て、考える。それを繰り返す" />
      </h2>
      <p>
        <T
          en={
            <>
              <Term id="attention">Attention</Term> moves information between tokens, but it only takes averages. To work with
              what arrived, each token also needs an <Term id="mlp">MLP</Term>. One attention step followed by one MLP is a{" "}
              <Term id="transformerBlock">block</Term>, and a <Term id="transformerModel">Transformer</Term> is a stack of
              such blocks. Eight researchers, most of them at Google, published it in June 2017 under the title "Attention Is All You
              Need". They built it for translation. It had no <Term id="rnn">RNN</Term> inside, so all the tokens of a text
              could be computed at the same time.
            </>
          }
          ja={
            <>
              <Term id="attention">アテンション</Term>
              は、トークンの間で情報を運びますが、していることは平均を取るだけです。届いた情報をもとに計算するには、それぞれのトークンに
              <Term id="mlp">MLP</Term>
              も必要です。アテンション1回とMLP1回の組を
              <Term id="transformerBlock">ブロック</Term>
              と呼び、このブロックを積み重ねたものが
              <Term id="transformerModel">Transformer</Term>
              です。Googleの研究者を中心とする8人が、2017年6月に「Attention Is All You
              Need」という題の論文で発表しました。もともとは翻訳のためのモデルです。
              <Term id="rnn">RNN</Term>
              を使わないので、文章のすべてのトークンを同時に計算できます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Follow one token. It starts as its <Term id="embedding">embedding</Term>, plus a vector for its place in the
              text, which the next page explains. Every part reads this vector and adds its result to it, through a{" "}
              <Term id="residualConnection">residual connection</Term>. Nothing is ever replaced. So you can picture one
              vector running straight through the model, while the parts write notes into it. Researchers call it the{" "}
              <Term id="residualStream">residual stream</Term>. At the end, <Term id="unembedding">unembedding</Term> compares
              the vector with the embedding of every word and gives each word a <Term id="logit">logit</Term>.
            </>
          }
          ja={
            <>
              1つのトークンを追ってみましょう。最初は、トークンの
              <Term id="embedding">埋め込み</Term>
              に、文章の中の位置を表すベクトルを足したものです（位置については次のページで説明します）。どの部品も、このベクトルを読み、
              <Term id="residualConnection">残差接続</Term>
              を通して、自分の結果を足します。何かが置き換えられることはありません。そのため、1本のベクトルがモデルの中をまっすぐ通っていて、部品がそこにメモを書き足していく、と考えるとよいでしょう。研究者はこれを
              <Term id="residualStream">残差ストリーム</Term>
              と呼びます。最後に、
              <Term id="unembedding">逆埋め込み</Term>
              が、このベクトルをすべての単語の埋め込みと比べ、それぞれの単語に
              <Term id="logit">ロジット</Term>
              をつけます。
            </>
          }
        />
      </p>
      <Formula
        tex="x \leftarrow x + \mathrm{Attention}(\mathrm{Norm}(x)), \qquad x \leftarrow x + \mathrm{MLP}(\mathrm{Norm}(x))"
        say={{
          en: "In each block, first add what attention finds, then add what the MLP makes of it. Both read a normalized copy of x.",
          ja: "それぞれのブロックでは、まずアテンションが見つけたものを足し、次にMLPの結果を足します。どちらも、正規化したxのコピーを読みます。",
        }}
        parts={[
          { tex: "x", means: { en: "the residual stream, one vector for each token", ja: "残差ストリーム。トークンごとに1つのベクトル" } },
          { tex: "\\leftarrow", means: { en: "\"becomes\"", ja: "「新しい値にする」" } },
          { tex: "\\mathrm{Norm}", means: { en: "layer normalization, which gives every vector the same scale", ja: "レイヤー正規化。どのベクトルも同じくらいの大きさにそろえる" } },
        ]}
      />
      <p>
        <T
          en="The Transformer below is real and tiny. It has 2 blocks, 2 heads, vectors of 16 numbers, and about 5,000 weights, and it trains in your browser on the sentences from the page about language models. For each part you see the best guess the model would make if it stopped there. This trick is known as the logit lens."
          ja="下にあるのは、とても小さいけれど、本物のTransformerです。ブロックが2つ、ヘッドが2つ、ベクトルの次元数は16で、重みは約5,000個です。言語モデルのページと同じ文を使い、あなたのブラウザの中で学習します。部品ごとに、モデルがそこで終わったとしたら何を予測するかも表示します。この見方は「ロジットレンズ」と呼ばれています。"
        />
      </p>
      <Stage
        title={{ en: "Follow a token, then cut parts out", ja: "トークンを追い、部品を切り取る" }}
        hint={{
          en: "Read the guesses from top to bottom. After which part does the model know that a thing from the kitchen comes next? Cut that part out. What does it guess now? Then try the others, and follow a different token.",
          ja: "予測を上から順に読みましょう。次に来るのが台所の物だとモデルにわかるのは、どの部品のあとでしょうか？その部品を切り取ると、予測はどう変わるでしょうか？ほかの部品や、ほかのトークンでも試してみましょう。",
        }}
      >
        <BlocksStage />
      </Stage>
      <p>
        <T
          en={
            <>
              Which block does which job is not planned. It comes out of training, and another random start can divide the work
              in another way. The place of the norm is planned. The model of 2017 normalized after each addition. A 2020 paper
              showed that this makes early training unstable, so it needs a warm-up that raises the learning rate slowly. GPT-2 and most models since then
              normalize the input of each part instead, as in the formula. This is <Term id="preNorm">pre-norm</Term>, and it
              leaves a clean path for the <Term id="gradient">gradient</Term> from the end to the start.
            </>
          }
          ja={
            <>
              どのブロックがどの仕事をするかは、人が決めたものではありません。学習の結果として決まり、最初のランダムな値が違えば、分担も変わることがあります。一方、正規化の場所は、人が設計したものです。2017年のモデルは、足し算のあとに正規化していました。しかし、2020年の論文は、これでは学習の始めが不安定になり、学習率を少しずつ上げるウォームアップが必要になることを示しました。GPT-2とその後のほとんどのモデルは、上の式のように、それぞれの部品に入れる前に正規化します。これを
              <Term id="preNorm">Pre-Norm</Term>
              と呼びます。こうすると、最後から最初まで、
              <Term id="gradient">勾配</Term>
              がそのまま通れる道ができます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["tesla-p100"]} />

      <h2>
        <T en="Where do the parameters go?" ja="パラメータは、どこにあるのか" />
      </h2>
      <p>
        <T
          en={
            <>
              People compare models by their number of <Term id="parameter">parameters</Term>. You can work it out from five
              numbers. A block has four matrices of d × d for attention, and an MLP that widens the vector to 4d and back.
              Together that is about 12d² per block. Add the table of tokens, and the rest is small.
            </>
          }
          ja={
            <>
              モデルの大きさは、
              <Term id="parameter">パラメータ</Term>
              の数で比べられることがよくあります。この数は、5つの数から計算できます。1つのブロックには、アテンションのためのd ×
              dの行列が4つと、ベクトルを4dに広げてから元に戻すMLPがあります。合わせて、1ブロックあたり約12d²個です。これにトークンの表を足せば、残りはわずかです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Build a GPT-2, then change it", ja: "GPT-2を組み立てて、変えてみる" }}
        hint={{
          en: "Start from GPT-2 small. What grows faster, a model with twice the blocks or one with twice the vector size? One of the five sliders changes nothing. Which one, and why?",
          ja: "GPT-2 smallから始めます。ブロックの数を2倍にするのと、ベクトルの次元数を2倍にするのとでは、どちらが大きく増えるでしょうか？また、5つのスライダーのうち1つは、動かしても何も変わりません。どれでしょうか？それはなぜでしょうか？",
        }}
      >
        <CountStage />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="Even the authors got this wrong at first. OpenAI's paper gave GPT-2 small 117 million parameters. They later corrected it to 124 million. If you can count parameters by hand, you can catch such errors, and you can estimate the memory a model needs. At 2 bytes each, GPT-2 small takes about 250 MB."
            ja="この計算は、作った本人たちも最初は間違えました。OpenAIの論文では、GPT-2 smallのパラメータ数は1億1700万個でしたが、あとで1億2400万個に訂正されました。自分で数えられれば、このような間違いに気づけますし、必要なメモリも見積もれます。1個を2バイトで保存すると、GPT-2 smallは約250 MBです。"
          />
        </p>
      </Callout>

      <h2>
        <T en="One design, three families" ja="1つの設計、3つの種類" />
      </h2>
      <p>
        <T
          en={
            <>
              The first Transformer had two stacks. The <Term id="encoder">encoder</Term> read the original sentence, with
              every token free to look in both directions. The <Term id="decoder">decoder</Term> wrote the translation, with a{" "}
              <Term id="causalMask">causal mask</Term>, and it looked at the encoder through{" "}
              <Term id="crossAttention">cross-attention</Term>. Later models often kept only one half.
            </>
          }
          ja={
            <>
              最初のTransformerには、ブロックの積み重ねが2つありました。
              <Term id="encoder">エンコーダ</Term>
              は元の文を読み、どのトークンも前後の両方を見られます。
              <Term id="decoder">デコーダ</Term>
              は訳文を書くので、
              <Term id="causalMask">因果マスク</Term>
              を使います。そして、
              <Term id="crossAttention">クロスアテンション</Term>
              でエンコーダの結果を見ます。その後のモデルの多くは、どちらか片方だけを使うようになりました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Who may read whom?", ja: "だれが、だれを読めるのか" }}
        hint={{
          en: "Click a row in each family and see what that token may read. Which family could finish your sentence, and which one could not? In the third grid, why is the upper right corner empty?",
          ja: "それぞれの種類で行をクリックし、そのトークンが何を読めるかを見ましょう。文の続きを書けるのはどの種類で、書けないのはどれでしょうか？また、3つ目の表で、右上が空いているのはなぜでしょうか？",
        }}
      >
        <SightStage />
      </Stage>
      <p>
        <T
          en="Each family has a famous example, named in the stage. BERT, from Google in 2018, is an encoder. It learns by filling in words hidden in a text, and encoders like it are still common in search and for sorting texts. T5, from Google in 2019, keeps both halves and treats every task as turning one text into another, such as a translation or a summary. Speech recognition and translation often keep both halves today. GPT, from OpenAI in 2018, is a decoder that writes one token after another, and so are the chat models of today. One stack is simpler, and the training signal is rich, because every token of every text is something to predict."
          ja="どの種類にも、よく知られた例があり、上の実験にもその名前が出ています。2018年にGoogleが発表したBERTはエンコーダで、文章の中で隠した単語を当てることで学習します。検索や文章の分類では、今でもこうしたエンコーダがよく使われます。2019年にGoogleが発表したT5は両方を使い、翻訳や要約のように、どの課題も「ある文章を別の文章に変える」ものとして扱います。音声認識や翻訳では、今でも両方を使うことがよくあります。一方、2018年にOpenAIが発表したGPTはデコーダで、トークンを1つずつ書いていきます。いまのチャットモデルも、デコーダです。積み重ねが1つですむので単純ですし、どの文章のどのトークンも予測の練習問題になるので、学習に使える手がかりも豊富です。"
        />
      </p>
      <p>
        <T
          en="The design is no longer only for text. Cut an image into small squares, treat each square as a token, and the same blocks work. This is the vision Transformer, from 2020."
          ja="さらに、この設計は文章だけのものではなくなりました。画像を小さな正方形に切り、それぞれをトークンとして扱えば、同じブロックが使えます。これが、2020年に発表されたVision Transformerです。"
        />
      </p>
    </MotionConfig>
  );
}
