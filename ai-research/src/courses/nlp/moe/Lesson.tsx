import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula } from "../../../components/viz";
import { T } from "../../../i18n";
import "../shared/nlp.css";
import { BalanceStage } from "./BalanceStage";
import "./Lesson.css";
import { RouteStage } from "./RouteStage";
import { SizeStage } from "./SizeStage";

export default function MoeLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Use only a part of the model for each token" ja="トークンごとに、モデルの一部だけを使う" />
      </h2>
      <p>
        <T
          en={
            <>
              In a <Term id="transformerBlock">Transformer block</Term>, about two thirds of the weights sit in the{" "}
              <Term id="mlp">MLP</Term>. A wider MLP can store more, but then every <Term id="token">token</Term> costs more to
              compute, even a comma. A <Term id="mixtureOfExperts">mixture of experts</Term>, or MoE, separates the two. It
              replaces the one MLP with several, called <Term id="expert">experts</Term>, and each token uses only a few of
              them. An ordinary model, where every token uses every weight, is called dense. The idea is from 1991. In 2017,
              Noam Shazeer and colleagues at Google used it in language models, with up to thousands of experts.
            </>
          }
          ja={
            <>
              <Term id="transformerBlock">Transformerブロック</Term>
              では、重みの約3分の2が
              <Term id="mlp">MLP</Term>
              にあります。MLPを広くすれば、より多くのことを覚えられます。しかしその分、読点1つまで含めて、すべての
              <Term id="token">トークン</Term>
              の計算量が増えます。この2つを切り離すのが、
              <Term id="mixtureOfExperts">混合エキスパート</Term>
              （MoE）です。1つのMLPの代わりに、
              <Term id="expert">エキスパート</Term>
              と呼ばれるMLPをいくつも用意し、それぞれのトークンには、そのうちの少数だけを使います。これに対して、どのトークンもすべての重みを使うふつうのモデルは、「密（dense）」なモデルと呼ばれます。このアイデア自体は、1991年からあります。そして2017年に、GoogleのNoam
              Shazeerらが、最大で数千個のエキスパートを言語モデルに使いました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Who decides which experts work? That is the job of a small layer called the <Term id="router">router</Term>. It multiplies the
              token's vector by a learned matrix, which gives one score per expert, and{" "}
              <Term id="softmax">softmax</Term> turns the scores into probabilities. In{" "}
              <Term id="topKRouting">top-k routing</Term>, only the k most likely experts get the token. Their answers are
              added up, each weighted by its probability. The router is trained together with the experts.
              The share of all tokens that an expert gets is called its load.
            </>
          }
          ja={
            <>
              どのエキスパートを使うかは、だれが決めるのでしょうか？それを決めるのが、
              <Term id="router">ルーター</Term>
              という小さな層です。ルーターは、トークンのベクトルに学習した行列を掛けて、エキスパートごとに1つずつスコアを出します。それを
              <Term id="softmax">ソフトマックス</Term>
              で確率に変えます。
              <Term id="topKRouting">top-kルーティング</Term>
              では、確率が高い順にk個のエキスパートだけがトークンを受け取ります。選ばれたエキスパートの答えは、確率で重みをつけて足し合わせます。ルーターも、エキスパートと一緒に学習します。すべてのトークンのうち、あるエキスパートに届く割合を、そのエキスパートの「負荷」と呼びます。
            </>
          }
        />
      </p>
      <Formula
        tex="y = \sum_{i \,\in\, \text{top-}k} g_i\, E_i(x)"
        say={{
          en: "Take the k experts with the highest router scores. Multiply the answer of each one by its share, and add them.",
          ja: "ルーターが選んだk個のエキスパートについて、それぞれの答えに割合を掛けて、足し合わせます。",
        }}
        parts={[
          { tex: "x", means: { en: "the vector of the token", ja: "トークンのベクトル" } },
          { tex: "E_i(x)", means: { en: "the answer of expert i, one MLP", ja: "i番目のエキスパート（1つのMLP）の答え" } },
          { tex: "g_i", means: { en: "its probability from the router, scaled so that the k chosen ones add up to 1", ja: "ルーターが出した確率。選ばれたk個の合計が1になるように直したもの" } },
        ]}
      />
      <Stage
        title={{ en: "Route the words", ja: "単語を振り分ける" }}
        hint={{
          en: "Click the words of the sentence. Which experts do they go to? Raise k and watch the numbers on the cards. How much does the third expert add? Then look at the load. Is it even?",
          ja: "文の単語を順にクリックしましょう。どのエキスパートに送られるでしょうか？次に、kを増やして、カードの数字を見てください。3つ目のエキスパートの答えは、どのくらい影響しますか？最後に負荷を見ましょう。均等になっていますか？",
        }}
      >
        <RouteStage />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The name "expert" suggests too much. The router above was not trained. It groups the word vectors from the
                embeddings page, so its experts look like neat topics. In a real model, every block has its own router and
                experts, and the router reads the token's vector after <Term id="attention">attention</Term> has mixed in the
                context. In 2024, the makers of Mixtral checked who gets what. To their surprise, papers from arXiv, texts on
                biology, and texts on philosophy went to nearly the same experts. Only mathematics differed a little. The choice
                followed the form of the text more than its subject.
              </>
            }
            ja={
              <>
                「エキスパート（専門家）」という名前は、少し大げさです。上のルーターは、学習したものではありません。埋め込みのページで使った単語ベクトルをグループに分けただけなので、エキスパートがきれいに話題ごとに分かれて見えます。実際のモデルでは、ブロックごとに別のルーターとエキスパートがあり、ルーターが読むのは、
                <Term id="attention">アテンション</Term>
                で文脈が混ざったあとのベクトルです。2024年に、Mixtralの開発者たちが、何がどこに送られるかを調べました。驚いたことに、arXivの論文も、生物学や哲学の文章も、ほとんど同じエキスパートに送られていました。少し違っていたのは、数学だけです。行き先は、話題よりも、文章の形に左右されていたのです。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Keep every expert busy" ja="すべてのエキスパートを働かせる" />
      </h2>
      <p>
        <T
          en={
            <>
              In training, an uneven load gets worse by itself. An expert that gets more tokens learns faster, and its answers
              improve. Then the router sends it even more. In the end a few experts may do almost everything while others learn
              nothing. This is <Term id="expertCollapse">expert collapse</Term>. It wastes memory, and time too. The experts often sit on
              different <Term id="gpu">GPUs</Term>, and all of them wait for the busiest one. So training needs{" "}
              <Term id="loadBalancing">load balancing</Term>. The common way is an extra <Term id="loss">loss</Term> that is
              smallest when all shares are equal. You choose how strongly it counts.
            </>
          }
          ja={
            <>
              学習中は、負荷の偏りが自然に大きくなっていきます。多くのトークンが届くエキスパートは、早く学習して答えがよくなるので、ルーターはもっと多くのトークンを送ります。そのままでは、少数のエキスパートがほとんどを引き受け、残りは何も学習できなくなることがあります。これを
              <Term id="expertCollapse">エキスパートの崩壊</Term>
              と呼びます。メモリだけでなく、時間も無駄になります。エキスパートは別々の
              <Term id="gpu">GPU</Term>
              に置かれることが多く、いちばん忙しいGPUが終わるまで、ほかのGPUが待つからです。そこで、
              <Term id="loadBalancing">負荷分散</Term>
              が必要になります。よく使われるのは、割合がすべて等しいときに最小になる
              <Term id="loss">損失</Term>
              を追加する方法です。どのくらい強く効かせるかは、自分で決めます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Train a small mixture", ja: "小さな混合エキスパートを学習させる" }}
        hint={{
          en: "Each dot is a token. The letter of a region is the expert that gets the dots inside. Train without the extra loss first. How many experts are left? Then try weak and strong. Which one gives the smallest error, and why is the most even load not the best?",
          ja: "点の1つ1つがトークンです。領域の文字は、その中の点を受け取るエキスパートを表します。まず、追加の損失なしで学習させましょう。使われるエキスパートは、いくつ残りますか？次に、「弱い」と「強い」を試します。誤差がいちばん小さいのはどれでしょうか？負荷がいちばん均等なのに、いちばんよい結果にならないのは、なぜでしょうか？",
        }}
      >
        <BalanceStage />
      </Stage>
      <p>
        <T
          en={
            <>
              This is a toy with 120 made-up tokens, six experts that can only learn a straight rule, and one expert per token.
              One start also proves little. Over 12 random starts, the average error was 0.26 without the extra loss, 0.19 with
              the weak one, and 0.39 with the strong one. Real teams search for the right strength in the same way. For the
              Switch Transformer of 2021, Google tried weights from 0.1 down to 0.00001 and kept 0.01.
            </>
          }
          ja={
            <>
              これは、架空のトークン120個と、直線の規則しか学べない6つのエキスパートを使った、小さな例です。1つのトークンは、1つのエキスパートだけに送られます。また、1回の結果だけでは、あまり確かなことは言えません。ランダムな初期値を変えて12回試すと、誤差の平均は、追加の損失なしで0.26、弱い損失で0.19、強い損失で0.39でした。実際の開発でも、同じようにしてちょうどよい強さを探します。2021年のSwitch
              Transformerでは、Googleが0.1から0.00001までの重みを試し、0.01を選びました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              There are other tools. A limit called the <Term id="expertCapacity">expert capacity</Term> says how many tokens an
              expert accepts from one <Term id="batch">batch</Term>. A token above the limit skips the MLP and goes on through
              the <Term id="residualConnection">residual connection</Term>. DeepSeek-V3, from December 2024, relies mostly on a
              different trick. Each expert has a number that is added to its score only when choosing. After every training
              step, the number goes down for overloaded experts and up for the quiet ones.
            </>
          }
          ja={
            <>
              ほかの方法もあります。1つの
              <Term id="batch">バッチ</Term>
              から受け取るトークン数に、
              <Term id="expertCapacity">エキスパート容量</Term>
              という上限を設ける方法です。上限を超えたトークンは、MLPを通らず、
              <Term id="residualConnection">残差接続</Term>
              だけを通って先へ進みます。2024年12月のDeepSeek-V3は、主に別の工夫を使っています。エキスパートごとに1つの数を用意して、選ぶときにだけスコアに足します。学習の1ステップごとに、忙しすぎるエキスパートの数は下げ、暇なエキスパートの数は上げます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["telephone-switchboard"]} />

      <h2>
        <T en="Stored is not the same as used" ja="保存する重みと、使う重み" />
      </h2>
      <p>
        <T
          en={
            <>
              An MoE model has two sizes. The total counts every weight. The{" "}
              <Term id="activeParameters">active parameters</Term> are the ones that one token uses. The active ones decide how
              much you compute per token, and the total decides how much memory you need, because the next token may go to any
              expert. So when somebody tells you the size of a model, ask which one they mean. Some names say both. In
              Qwen3-235B-A22B, A22B means 22 billion active parameters.
            </>
          }
          ja={
            <>
              MoEのモデルには、2つの「大きさ」があります。1つは、すべての重みを数えた合計です。もう1つは、1つのトークンの計算に使う重みの数で、
              <Term id="activeParameters">アクティブパラメータ</Term>
              と呼ばれます。トークンあたりの計算量は、アクティブパラメータで決まります。一方、必要なメモリは合計で決まります。次のトークンがどのエキスパートに送られるかは、わからないからです。そのため、モデルの大きさを聞いたら、どちらの数なのかを確かめましょう。名前に両方を入れたモデルもあります。Qwen3-235B-A22Bの「A22B」は、アクティブパラメータが220億個という意味です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Build an MoE model", ja: "MoEモデルを組み立てる" }}
        hint={{
          en: "Start from Mixtral 8x7B. Add experts and watch both bars. Then raise the number used for each token. Which slider costs memory, and which one costs work? In the table, which model uses the smallest share of its weights?",
          ja: "Mixtral 8x7Bから始めます。エキスパートの数を増やして、2本の棒を見ましょう。次に、トークンごとに使う数を増やします。メモリが増えるのは、どちらのスライダーでしょうか？計算量が増えるのは、どちらでしょうか？下の表で、重みを使う割合がいちばん小さいモデルは、どれでしょうか？",
        }}
      >
        <SizeStage />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                "Our MoE beats a dense model" can mean two things. If the dense model has the same active size, the
                comparison is about computing, and it hides the extra memory. If it has the same total size, it is about memory.
                Read which one a paper chose, and compare both ways when you run your own test. An MoE pays off most when many
                users share enough GPUs to hold it. On one small GPU, memory runs out first, and a dense model is often the
                better choice.
              </>
            }
            ja={
              <>
                「私たちのMoEは、密なモデルに勝った」という文には、2つの意味がありえます。アクティブパラメータの数が同じモデルと比べたなら、それは計算量についての比較で、余分なメモリのことは隠れています。合計が同じモデルと比べたなら、メモリについての比較です。論文を読むときは、どちらを選んだかを確かめ、自分で実験するときは、両方で比べましょう。MoEがいちばん役に立つのは、全体を載せられるだけのGPUを、大勢の利用者で共有するときです。小さなGPUが1枚だけなら、先にメモリが足りなくなるので、密なモデルのほうがよいことが多いです。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
