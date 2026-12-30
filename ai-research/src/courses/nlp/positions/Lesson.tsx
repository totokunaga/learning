import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/nlp.css";
import { DialStage } from "./DialStage";
import "./Lesson.css";
import { ShuffleStage } from "./ShuffleStage";
import { StretchStage } from "./StretchStage";

export default function PositionsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Attention cannot see the order" ja="アテンションには、順番が見えない" />
      </h2>
      <p>
        <T
          en={
            <>
              "The dog chases the cat" and "the cat chases the dog" have the same words. To you they are different stories. To{" "}
              <Term id="attention">attention</Term> they are the same. It compares a <Term id="query">query</Term> with every{" "}
              <Term id="key">key</Term> and takes a weighted average. An average does not change when you shuffle the
              things you average. An <Term id="rnn">RNN</Term> reads one word after another, so it gets the order for free. A{" "}
              <Term id="transformerModel">Transformer</Term> looks at all words at once, so somebody has to tell it where each
              one stands. That is the job of a <Term id="positionalEncoding">positional encoding</Term>.
            </>
          }
          ja={
            <>
              「犬が猫を追う」と「猫が犬を追う」は、同じ単語からできています。人が読めば、まったく別の話です。ところが、
              <Term id="attention">アテンション</Term>
              には同じに見えます。アテンションは、
              <Term id="query">クエリ</Term>
              をすべての
              <Term id="key">キー</Term>
              と比べて、重みつきの平均を取ります。そして平均は、足し合わせるものを並べ替えても変わりません。
              <Term id="rnn">RNN</Term>
              は単語を1つずつ順に読むので、順番は自然に伝わります。一方、
              <Term id="transformerModel">Transformer</Term>
              はすべての単語を一度に見るので、それぞれの単語がどこにあるかを、別に教えなければなりません。その役割を担うのが
              <Term id="positionalEncoding">位置エンコーディング</Term>
              です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Swap the words", ja: "単語を入れ替える" }}
        hint={{
          en: "Two small attention models were asked who is chasing. Swap the animals and compare the numbers on both sides. Then click any two words to swap them. Can you find an order that changes the left side?",
          ja: "2つの小さなアテンションのモデルに、だれが追っているのかをたずねました。動物を入れ替えて、左右の数字を比べましょう。次に、好きな2つの単語をクリックして入れ替えます。左の答えが変わるような並べ方は、見つかるでしょうか？",
        }}
      >
        <ShuffleStage />
      </Stage>

      <h2>
        <T en="Add a vector, or turn one" ja="ベクトルを足すか、回すか" />
      </h2>
      <p>
        <T
          en={
            <>
              The first idea is to give each place its own vector and add it to the token. Where does that vector come from?
              GPT-2 learns it, one row for each of its 1,024 places. This is a{" "}
              <Term id="learnedPosition">learned position embedding</Term>. The Transformer of 2017 computed it with{" "}
              <Term id="sinusoidalEncoding">sines and cosines</Term> of many speeds, like a clock with many hands. The fast
              hands tell neighbors apart, and the slow ones tell the beginning of a text from its end. Both worked about
              equally well.
            </>
          }
          ja={
            <>
              最初に思いつくのは、場所ごとに専用のベクトルを用意して、トークンに足す方法です。では、そのベクトルはどこから来るのでしょうか？GPT-2は、1,024個の場所ごとに1行ずつ、学習で決めます。これを
              <Term id="learnedPosition">学習型の位置埋め込み</Term>
              と呼びます。2017年のTransformerは、いろいろな速さの
              <Term id="sinusoidalEncoding">サインとコサイン</Term>
              で計算しました。針がたくさんある時計のようなものです。速い針で隣どうしを区別し、遅い針で文章の始めと終わりを区別します。どちらの方法も、性能はほぼ同じでした。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              But in language, distance matters more than place. An adjective belongs to the noun next to it, on line 1
              and on line 900. In 2021, Jianlin Su and colleagues proposed <Term id="rope">RoPE</Term>, which adds nothing.
              It cuts the query and the key into pairs of numbers, treats each pair as a hand of a clock, and turns it by an angle
              that grows with the position. When two hands turn by the same angle, their{" "}
              <Term id="dotProduct">dot product</Term> stays the same. So the score depends on how far apart the two tokens
              are, not on where they stand.
            </>
          }
          ja={
            <>
              しかし、言葉にとって大切なのは、場所そのものよりも距離です。形容詞が隣の名詞にかかるのは、1行目でも900行目でも同じです。2021年に、Jianlin
              Suらは、何も足さない方法である
              <Term id="rope">RoPE</Term>
              を提案しました。この方法では、クエリとキーを2つずつの数の組に分け、それぞれの組を時計の針と考えて、位置に比例する角度だけ回します。2本の針を同じ角度だけ回しても、
              <Term id="dotProduct">内積</Term>
              は変わりません。そのため、スコアに効いてくるのは、2つのトークンがどこにあるかではなく、どれだけ離れているかです。
            </>
          }
        />
      </p>
      <Formula
        tex="(R_p\, q) \cdot (R_s\, k) = q \cdot (R_{s-p}\, k)"
        say={{
          en: "Turn the query by its own position and the key by its own position. Their dot product is the same as if only the key had been turned, by the distance between them.",
          ja: "クエリをその位置の分だけ、キーをその位置の分だけ回します。このときの内積は、キーだけを、2つの間の距離の分だけ回したときの内積と同じです。",
        }}
        parts={[
          { tex: "q, k", means: { en: "a query and a key", ja: "クエリとキー" } },
          { tex: "p, s", means: { en: "the positions of their two tokens", ja: "それぞれのトークンの位置" } },
          { tex: "R_p", means: { en: "a rotation of every pair of numbers. Pair i turns by p times its own speed", ja: "すべての組を回す操作。i番目の組は、pにその組の速さを掛けた角度だけ回る" } },
        ]}
      />
      <Stage
        title={{ en: "Turn the dials", ja: "文字盤を回す" }}
        hint={{
          en: "Move both words together from start to end. Watch the angle between the two hands on each dial. What stays the same? Then change the distance. Which dial reacts most to one step, and which one can tell 5 apart from 20?",
          ja: "2つの単語を一緒に、始めから終わりまで動かしましょう。それぞれの文字盤で、2本の針の間の角度を見てください。変わらないのは何でしょうか？次に、距離を変えます。距離が1変わっただけで、いちばん大きく反応するのは、どの文字盤でしょうか？距離5と20をはっきり区別できるのは、どの文字盤でしょうか？",
        }}
      >
        <DialStage />
      </Stage>
      <p>
        <T
          en={
            <>
              The dials are simplified. Both words have the same content, and there are only 4 pairs. Each dial turns slower
              than the one before, and a number called the base sets how slow the slowest dial gets. Here the base is 100. A
              real head has 32 pairs or more and a base of 10,000 or higher. RoPE is used in LLaMA, Mistral, and
              Qwen, and it is the usual choice in open models. <Term id="alibi">ALiBi</Term>, also from 2021, is even simpler.
              It turns nothing and only lowers each score in proportion to the distance.
            </>
          }
          ja={
            <>
              この文字盤は、簡単にしたものです。2つの単語の中身は同じで、組は4つしかありません。また、文字盤は1つ進むごとに遅く回り、いちばん遅い文字盤がどこまで遅くなるかは、底（ベース）と呼ばれる数で決まります。ここでは、底は100です。実際のヘッドには32組以上あり、底は10,000か、それより大きな値です。RoPEは、LLaMA、Mistral、Qwenなどで使われ、公開されているモデルではいちばん一般的な方法です。同じ2021年に発表された
              <Term id="alibi">ALiBi</Term>
              は、さらに単純です。何も回さず、距離に比例してスコアを下げるだけです。
            </>
          }
        />
      </p>
      <RealPhotos ids={["mechanical-counter", "tide-machine"]} />

      <h2>
        <T en="Reading further than in training" ja="学習のときより長い文章を読む" />
      </h2>
      <p>
        <T
          en={
            <>
              Suppose a model trained on texts of 2,048 tokens and you give it 8,000. A learned table simply has no row for
              place 2,049. RoPE can compute any angle, but the slow hands now point where they never pointed before, and the
              scores there are not trained. In June 2023, a developer who writes as kaiokendev and a team at Meta found the same simple fix.
              Squeeze the positions, so that 8,000 places fit into the old range, and train a little more. This is{" "}
              <Term id="positionInterpolation">position interpolation</Term>. It took LLaMA from 2,048 to 32,768 tokens with
              at most 1,000 extra steps.
            </>
          }
          ja={
            <>
              2,048トークンまでの文章で学習したモデルに、8,000トークンの文章を渡すとしましょう。学習型の表には、2,049番目の行がそもそもありません。RoPEならどんな角度も計算できますが、遅い針が、これまで一度も向いたことのない方向を指すようになります。そこでのスコアは、学習されていません。2023年6月に、kaiokendevという名前で活動する開発者と、Metaのチームが、同じ簡単な解決法をそれぞれ見つけました。位置を縮めて、8,000個の場所をもとの範囲に収め、少しだけ追加で学習させるのです。これを
              <Term id="positionInterpolation">位置補間</Term>
              と呼びます。LLaMAが読める長さは、1,000ステップ以内の追加学習で、2,048から32,768トークンに伸びました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Stretch the text", ja: "文章を伸ばす" }}
        hint={{
          en: "This model trained on 32 tokens. Make the text longer and find the dials that show angles it never saw. Then squeeze the positions. What do you gain, and what happens to the turn between neighbors?",
          ja: "このモデルは、32トークンで学習しました。文章を長くして、見たことのない角度が出る文字盤を探しましょう。次に、位置を縮めます。何がよくなるでしょうか？隣どうしの角度の差は、どうなるでしょうか？",
        }}
      >
        <StretchStage />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Squeezing all dials equally is a crude fix, because only the slow ones had a problem. Later methods such as
                YaRN, also from 2023, leave the fast dials alone and stretch the slow ones. And a longer window is not the
                same as good use of it. Test whether the model finds a fact in the middle of a long text before you trust the
                advertised length. The cost of attention, <Tex tex="n^2" />, does not go away either.
              </>
            }
            ja={
              <>
                すべての文字盤を同じだけ縮めるのは、大ざっぱな方法です。問題があったのは、遅い文字盤だけだったからです。同じ2023年に発表されたYaRNなどの方法は、速い文字盤はそのままにして、遅い文字盤だけを調整します。また、ウィンドウが長いことと、それをうまく使えることは別です。宣伝されている長さを信じる前に、長い文章の途中にある事実を見つけられるかどうかを試しましょう。アテンションの
                <Tex tex="n^2" />
                の計算量も、なくなったわけではありません。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
