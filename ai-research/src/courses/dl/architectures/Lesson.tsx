import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/dl.css";
import { Fits } from "./Fits";
import { GoDeeper } from "./GoDeeper";
import "./Lesson.css";
import { ReadSequence } from "./ReadSequence";
import { SlideFilter } from "./SlideFilter";

export default function ArchitecturesLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Slide one small filter over the picture" ja="小さなフィルターを画像の上で滑らせる" />
      </h2>
      <p>
        <T
          en={
            <>
              The networks so far were all of one kind, the <Term id="mlp">multilayer perceptron</Term>, or MLP. Every
              neuron looks at every number of the layer before. For a color photo of 224 × 224 pixels, that is 150,528
              weights for a single neuron. It also has to learn everything again for each place. If it learned to spot a
              cat's ear in the left corner, it knows nothing about an ear on the right.
            </>
          }
          ja={
            <>
              これまでに見てきたネットワークは、すべて<Term id="mlp">多層パーセプトロン</Term>
              （MLP）という1つの種類でした。どのニューロンも、1つ前の層のすべての数を見ています。そのため、224 ×
              224画素のカラー写真なら、ニューロン1個だけで150,528個の重みが必要です。しかも、場所ごとに最初から学び直さなければなりません。左の隅にある猫の耳を見分けられるようになっても、右側にある耳のことは何もわからないのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              We know something about pictures that the MLP does not. Nearby pixels belong together, and a shape means
              the same thing wherever it is. An assumption that is built into a model like this is called an{" "}
              <Term id="inductiveBias">inductive bias</Term>. <Term id="convolution">Convolution</Term> builds in both
              facts. It takes one small table of weights, a <Term id="imageFilter">filter</Term>, and slides it over the
              picture. At every stop it takes a <Term id="dotProduct">dot product</Term> with the pixels underneath.
            </>
          }
          ja={
            <>
              しかし私たちは、画像について、MLPが知らないことを知っています。近くの画素どうしは関係が深く、同じ形はどこにあっても同じ意味を持つ、ということです。このように、モデルの設計に組み込まれた仮定を
              <Term id="inductiveBias">帰納バイアス</Term>と呼びます。<Term id="convolution">畳み込み</Term>
              は、この2つの事実をどちらも組み込んだ計算です。
              <Term id="imageFilter">フィルター</Term>
              という小さな重みの表を1つ用意し、画像の上で滑らせながら、それぞれの位置で、下にある画素との
              <Term id="dotProduct">内積</Term>を取ります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <Term id="pooling">Pooling</Term> then shrinks the result, for example by keeping the largest number of
              each 2 × 2 block. A <Term id="cnn">convolutional neural network</Term>, or CNN, stacks many such layers
              with many filters each. The first ones find lines, and later ones combine lines into parts of objects.
            </>
          }
          ja={
            <>
              そのあと、<Term id="pooling">プーリング</Term>で結果を縮めます。たとえば、2 ×
              2のブロックごとに、いちばん大きい数だけを保持します。
              <Term id="cnn">畳み込みニューラルネットワーク</Term>
              （CNN）は、たくさんのフィルターを持つこのような層を、いくつも重ねたものです。最初の層は線を見つけ、あとの層はその線を組み合わせて物の部品を見つけます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Slide a filter over your own drawing", ja: "自分の絵の上でフィルターを滑らせる" }}
        hint={{
          en: "Press Play and watch where the upright filter lights up. Which filter finds the top bar of the 7? Then move the picture to the right. What happens to the matches, and what does pooling do to that change?",
          ja: "「再生」を押して、縦の線のフィルターがどこで光るかを見ましょう。7の上の横棒を見つけるのは、どのフィルターでしょうか？次に、画像を右にずらします。見つかった場所はどうなり、プーリングをするとその変化はどうなるでしょうか？",
        }}
      >
        <SlideFilter />
      </Stage>
      <p>
        <T
          en={
            <>
              Here I chose the numbers in the filters. In a real CNN they start at random, and training finds them. The
              same nine weights are used everywhere, so what the network learns in one place works in every place.
            </>
          }
          ja={
            <>
              ここでは、フィルターの中の数を手で決めました。実際のCNNでは、ランダムな数から始めて、学習で見つけます。同じ9個の重みをどこでも使うので、ある場所で学んだことが、すべての場所でそのまま役に立ちます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["lecun-lecture"]} />

      <h2>
        <T en="Read a sequence, and try to remember" ja="系列を読み、覚えておく" />
      </h2>
      <p>
        <T
          en={
            <>
              Text and sound come in order, and their length varies. A <Term id="rnn">recurrent neural network</Term>,
              or RNN, reads one item at a time with the same weights each time. Between items it passes on its hidden
              state, a <Term id="vector">vector</Term> that sums up everything read so far.
            </>
          }
          ja={
            <>
              文章や音声には順番があり、長さもまちまちです。<Term id="rnn">再帰型ニューラルネットワーク</Term>
              （RNN）は、毎回同じ重みを使って、要素を1つずつ読んでいきます。そして、それまでに読んだ内容をまとめた
              <Term id="vector">ベクトル</Term>
              である隠れ状態を、次の要素へ引き継ぎます。
            </>
          }
        />
      </p>
      <Formula
        tex="h_t = \tanh(W h_{t-1} + U x_t)"
        say={{
          en: "The new state mixes the old state with the new item, then bends the result with tanh.",
          ja: "新しい状態は、前の状態と新しい要素を混ぜ、tanhの曲線に通したものです。",
        }}
        parts={[
          { tex: "h_t", means: { en: "the hidden state after item t", ja: "t番目の要素を読んだあとの隠れ状態" } },
          { tex: "x_t", means: { en: "item t of the sequence", ja: "系列のt番目の要素" } },
          {
            tex: "W, U",
            means: { en: "the weights, the same at every step", ja: "重み。どのステップでも同じものを使う" },
          },
        ]}
      />
      <p>
        <T
          en={
            <>
              The weak point is distance. In "Mary went to the market, and after a long walk home she opened her bag",
              the word "her" depends on the first word. The old state is multiplied and bent at every step, so the trace
              of "Mary" fades. The gradient fades too, for the same reason. The <Term id="lstm">LSTM</Term> from 1997
              adds a separate memory that is carried along by adding, and gates that decide what to write into it and
              what to read out. A forget gate, added in 1999, decides what to keep.
            </>
          }
          ja={
            <>
              弱点は、離れた情報を覚えておくのが苦手なことです。たとえば「Mary went to the market, and after a long walk
              home she opened her bag」という英文では、herを使うかどうかが最初の単語で決まります。しかし、前の状態にはステップごとに重みが掛けられ、曲線で曲げられるので、Maryの痕跡は薄れていきます。同じ理由で、勾配も消えていきます。そこで、1997年に発表された
              <Term id="lstm">LSTM</Term>
              は、足し算で引き継がれる専用の記憶と、そこに何を書き込み、何を読み出すかを決めるゲートを加えました。何を保持するかを決める忘却ゲートは、1999年に加わりました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "How long does the first word last?", ja: "最初の単語は、いつまで残るか" }}
        hint={{
          en: "Two sentences differ only in the first word. Press Play. After how many words do the two lines merge? Then switch to the LSTM and set its gate so that the first word survives all 24 words.",
          ja: "2つの文は、最初の単語だけが違います。「再生」を押しましょう。2本の線が重なるのは、何語読んだころでしょうか？次にLSTMに切り替え、最初の単語が24語目まで残るようにゲートを調節してください。",
        }}
      >
        <ReadSequence />
      </Stage>
      <p>
        <T
          en={
            <>
              This demo has one number as its state and gates set by hand. A real LSTM has hundreds of numbers and
              computes its gates from the data at every step. Even so, a long text must fit into a state of fixed size,
              and the words must be read one after another. Phase 4 shows how the{" "}
              <Term id="transformerModel">Transformer</Term> removes both limits.
            </>
          }
          ja={
            <>
              このデモの状態は数1つだけで、ゲートも手で決めています。本物のLSTMは何百個もの数を持ち、ゲートもステップごとにデータから計算します。それでも、長い文章を決まった大きさの状態に詰め込まなければならず、単語も1つずつ順番に読むしかありません。この2つの制限を
              <Term id="transformerModel">Transformer</Term>がどう取り除いたかは、フェーズ4で学びます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["hochreiter"]} />

      <h2>
        <T en="Go deeper with a shortcut" ja="近道を作って、もっと深く" />
      </h2>
      <p>
        <T
          en={
            <>
              More layers should never hurt, because the extra ones could simply copy their input. In 2015, Kaiming He
              and his colleagues showed that this fails in practice. A plain network with 56 layers did worse than one
              with 20, even on its own training data. Training could not find the simple copy. Their fix was the{" "}
              <Term id="residualConnection">residual connection</Term>. Add the input of a layer to its output, and
              doing nothing becomes the easy default. With it, they trained networks of 152 layers.
            </>
          }
          ja={
            <>
              層を増やしても、悪くなることはないはずです。余った層は、入力をそのままコピーすればよいからです。ところが2015年、Kaiming
              Heらは、実際にはそうならないことを示しました。56層のふつうのネットワークは、学習に使ったデータでさえ、20層のものより成績が悪くなりました。学習では、単純なコピーすら見つけられなかったのです。そこで考え出されたのが
              <Term id="residualConnection">残差接続</Term>
              です。層の入力を出力に足すと、「何もしない」が最初から簡単にできるようになります。この方法で、152層のネットワークも学習できました。
            </>
          }
        />
      </p>
      <Formula
        tex="y = x + F(x)"
        say={{
          en: "The output is the input plus a change. The layer only has to learn the change.",
          ja: "出力は、入力に変化を足したものです。層が学ぶのは、その変化の分だけです。",
        }}
        parts={[
          { tex: "x", means: { en: "what comes into the layer", ja: "層に入ってくる値" } },
          { tex: "F(x)", means: { en: "what the layer computes", ja: "層が計算する値" } },
        ]}
      />
      <Stage
        title={{ en: "Train 40 layers, with and without shortcuts", ja: "40層を、近道ありとなしで学習させる" }}
        hint={{
          en: "Train 4 layers without residual connections. Then try 40. When it gets stuck, turn residual connections on and train again. Where is the deepest network that still learns without them?",
          ja: "まず、残差接続なしで4層を学習させましょう。次に40層を試します。行き詰まったら、残差接続をオンにして、もう一度学習させてください。残差接続なしで学習できるのは、何層まででしょうか？",
        }}
      >
        <GoDeeper />
      </Stage>
      <p>
        <T
          en={
            <>
              These are small networks trained with plain <Term id="gradientDescent">gradient descent</Term> at one
              fixed step size, which is why the curves jump. In a test that also capped the size of each step, most of
              the plain 40-layer networks learned the ring too. So a shortcut is one good fix for a hard training problem,
              and real networks combine it with others, such as the normalization from the last page.
            </>
          }
          ja={
            <>
              このデモは、小さなネットワークを、ステップ幅を固定した単純な
              <Term id="gradientDescent">勾配降下法</Term>
              で学習させています。曲線がときどき跳ね上がるのはそのためです。各ステップで重みを動かす量に上限を設けて試したところ、残差接続のない40層のネットワークも、ほとんどが輪を学習できました。つまり近道は、学習が難しいという問題に対するよい解決策の1つです。実際のネットワークでは、これを前のページで見た正規化など、ほかの方法と組み合わせて使います。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en="On the way back, a plus sign passes the gradient on unchanged. So the shortcut is a clear road from the loss to the first layer, however many layers lie between. Every Transformer uses residual connections around each of its parts, which is one reason language models can have a hundred layers."
            ja="後ろへ戻るとき、足し算は勾配をそのまま通します。そのため、間に何層あっても、損失から最初の層まで勾配がまっすぐ届く道ができます。Transformerも、すべての部品のまわりに残差接続を使っています。言語モデルが100層もの深さになれる理由の1つは、これです。"
          />
        </p>
      </Callout>

      <h2>
        <T en="Which design, for which data?" ja="どのデータに、どの設計を使うか" />
      </h2>
      <p>
        <T
          en={
            <>
              So which design should you pick? Start from what you know about your data. A strong assumption helps when
              it is true and examples are few. With a lot of data, a design that assumes less can learn the structure by
              itself. In 2020, a Transformer with very little built-in knowledge about pictures matched the best CNNs,
              but only after training on far more images.
            </>
          }
          ja={
            <>
              では、どの設計を選べばよいのでしょうか？まず、データについて何を知っているかを考えます。例が少ないときは、正しい仮定を強く組み込んだ設計が役に立ちます。一方、データが大量にあれば、仮定の少ない設計でも、構造を自分で学び取れます。実際に2020年には、画像についての知識をほとんど組み込んでいないTransformerが、最良のCNNに並びました。ただし、それには、はるかに多くの画像での学習が必要でした。
            </>
          }
        />
      </p>
      <Fits />
      <p>
        <T
          en={
            <>
              The table leaves out two designs you will hear about. The first challenges the Transformer itself. Its{" "}
              <Term id="attention">attention</Term> compares every <Term id="token">token</Term> with every other one, so
              its work grows with the square of the length of the text. A state space model goes back to the idea of the RNN. It carries a state of
              fixed size from token to token, so each new token costs the same, however long the text is. Older versions
              updated the state the same way for every input, so they could not choose what to keep. Mamba, by Albert Gu
              and Tri Dao in December 2023, computes the update from each token, a little like the gates of an LSTM. In
              their tests, a Mamba with about 3 billion parameters matched Transformers twice its size. Some models since
              2024, such as Jamba, mix Transformer layers with Mamba layers.
            </>
          }
          ja={
            <>
              この表には、よく耳にする設計があと2つ入っていません。1つ目は、Transformerそのものに挑むものです。Transformerの
              <Term id="attention">アテンション</Term>
              は、すべての
              <Term id="token">トークン</Term>
              をほかのすべてのトークンと比べるので、計算量は文章の長さの2乗に比例して増えます。これに対して、状態空間モデル（state
              space
              model）は、RNNの考え方に立ち返ります。決まった大きさの状態をトークンからトークンへ引き継ぐので、文章がどれだけ長くても、新しいトークン1つにかかる計算は変わりません。ただし、以前のものは、どの入力でも同じやり方で状態を更新していたため、何を保持するかを選べませんでした。そこで、Albert
              GuとTri
              Daoが2023年12月に発表したMambaは、LSTMのゲートに少し似たやり方で、更新の仕方をトークンごとに計算します。彼らの実験では、約30億パラメータのMambaが、2倍の大きさのTransformerに並びました。2024年以降には、Jambaのように、Transformerの層とMambaの層を組み合わせたモデルも出ています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The second makes images. Many programs that draw a picture from a prompt, such as Stable Diffusion, use a
              diffusion model, which learns one simple task. Take a real photo, add random noise of some strength, and ask the network to predict the noise
              that was added. To make a new picture, start from pure noise and remove a little of the predicted noise, again
              and again. The 2020 paper by Jonathan Ho, Ajay Jain, and Pieter Abbeel that made this work well used 1,000 such
              steps and a CNN called a U-Net, which shrinks the picture and then grows it back. Later systems read the prompt
              through <Term id="crossAttention">cross-attention</Term>, and some replace the CNN with a Transformer that
              treats patches of the picture as tokens. The <a href="#nlp/transformer">Transformer page</a> in phase 4 explains
              the rest.
            </>
          }
          ja={
            <>
              2つ目は、画像を作るための設計です。Stable Diffusionなど、プロンプトから絵を描くプログラムの多くは、拡散モデル（diffusion
              model）を使っています。拡散モデルが学ぶのは、1つの簡単な課題です。本物の写真に、ある強さのランダムなノイズを加え、加えたノイズをネットワークに予測させます。新しい絵を作るときは、ノイズだけの画像から始めて、予測したノイズを少しずつ取り除くことを何度も繰り返します。この方法を実用的な品質にしたのは、Jonathan
              Ho、Ajay Jain、Pieter
              Abbeelによる2020年の論文で、そこではこのステップを1,000回繰り返し、U-NetというCNNを使いました。U-Netは、画像をいったん縮めてから、元の大きさに戻す形をしています。その後のシステムは、
              <Term id="crossAttention">クロスアテンション</Term>
              でプロンプトを読み、中にはCNNの代わりに、画像の小さな区画をトークンとして扱うTransformerを使うものもあります。Transformerそのものについては、フェーズ4の<a href="#nlp/transformer">Transformerの構造</a>で学びます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
