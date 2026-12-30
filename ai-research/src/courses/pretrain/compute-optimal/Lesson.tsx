import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { CostCalc } from "./CostCalc";
import { IsoFlop } from "./IsoFlop";
import "./Lesson.css";
import { SplitBudget } from "./SplitBudget";

export default function ComputeOptimalLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Counting the cost in FLOPs" ja="計算量をFLOPで数える" />
      </h2>
      <p>
        <T
          en={
            <>
              The <a href="#pretrain/scaling-laws">last page</a> showed that more compute buys lower loss. Compute is counted in{" "}
              <Term id="flop">FLOPs</Term>. In a <Term id="forwardPass">forward pass</Term>, each parameter takes part in one
              multiplication and one addition per token, so a model with <Tex tex="N" /> parameters spends about{" "}
              <Tex tex="2N" /> FLOPs on each token. <Term id="backpropagation">Backpropagation</Term> costs about twice as much
              again. Add them up over <Tex tex="D" /> training tokens:
            </>
          }
          ja={
            <>
              <a href="#pretrain/scaling-laws">前のページ</a>
              では、計算量を増やすほど損失が下がることを見ました。計算量は
              <Term id="flop">FLOP</Term>
              の数で数えます。
              <Term id="forwardPass">順伝播（フォワードパス）</Term>
              では、各パラメータは、トークン1つにつき掛け算1回と足し算1回に使われます。そのため、パラメータが
              <Tex tex="N" />
              個のモデルは、トークン1つに約
              <Tex tex="2N" />
              FLOPを使います。
              <Term id="backpropagation">誤差逆伝播法（バックプロパゲーション）</Term>
              には、さらにその約2倍がかかります。これを
              <Tex tex="D" />
              個の学習トークンについて足し合わせると、次の式になります。
            </>
          }
        />
      </p>
      <Formula
        tex="C \approx 6\,N\,D"
        say={{
          en: "The compute of a training run is about six FLOPs for every parameter and every training token.",
          ja: "学習の計算量は、パラメータ1つとトークン1つの組ごとに、約6FLOPです。",
        }}
        parts={[
          { tex: "C", means: { en: "the training compute, in FLOPs", ja: "学習の計算量（FLOP）" } },
          { tex: "N", means: { en: "the number of parameters", ja: "パラメータの数" } },
          { tex: "D", means: { en: "the number of training tokens", ja: "学習トークンの数" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              Llama 3 405B has 405 billion parameters and read 15.6 trillion tokens, so <Tex tex="C \approx 3.8 \times 10^{25}" />,
              the figure its paper reports. The formula leaves out the attention arithmetic, which grows with the length of the
              context, but for large models that part is small. Now the question of this page: with a budget{" "}
              <Tex tex="C" /> fixed, how should you split it between <Tex tex="N" /> and <Tex tex="D" />? A larger model learns
              more from each token, but the same budget then pays for fewer tokens.
            </>
          }
          ja={
            <>
              Llama 3 405Bは、パラメータが4050億個で、15.6兆トークンを読んだので、
              <Tex tex="C \approx 3.8 \times 10^{25}" />
              となり、論文が報告している値と一致します。この式には、文脈の長さとともに増えるアテンションの計算が入っていません。ただし、大きなモデルでは、その部分はわずかです。では、このページの問いに入りましょう。予算
              <Tex tex="C" />
              が決まっているとき、それを
              <Tex tex="N" />
              と
              <Tex tex="D" />
              にどう分ければよいのでしょうか？大きなモデルはトークン1つから多くを学びますが、同じ予算で読めるトークンは少なくなります。
            </>
          }
        />
      </p>
      <RealPhotos ids={["cray-1"]} />
      <p>
        <T
          en={
            <>
              One way to answer is to train models of many sizes with the same FLOPs and draw their losses against size. That is
              an <Term id="isoFlop">IsoFLOP curve</Term>, and its lowest point is the <Term id="computeOptimal">compute-optimal</Term>{" "}
              size for that budget. Below, the letter model draws one in your browser. A budget of{" "}
              <Tex tex="6.3 \times 10^{8}" /> FLOPs is the run from the <a href="#pretrain/training">training page</a>: 5,472
              parameters reading 19,200 examples.
            </>
          }
          ja={
            <>
              1つの答え方は、同じFLOP数で、さまざまな大きさのモデルを学習させ、その損失を大きさに対して描くことです。これが
              <Term id="isoFlop">IsoFLOP曲線</Term>
              で、そのいちばん低い点が、その予算での
              <Term id="computeOptimal">計算量最適</Term>
              な大きさです。下のステージでは、文字モデルを使って、ブラウザの中でこの曲線を描きます。
              <Tex tex="6.3 \times 10^{8}" />
              FLOPの予算は、<a href="#pretrain/training">学習のページ</a>
              の学習と同じで、5,472個のパラメータが19,200個の例を読む量です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Same compute, eight sizes", ja: "同じ計算量で、8つの大きさ" }}
        hint={{
          en: "Train the smallest budget and find the best size. Then train the two larger ones. As the budget grows 16 times, how much does the best model grow, and how much do the examples it reads grow?",
          ja: "いちばん小さな予算で学習させ、いちばんよい大きさを見つけましょう。次に、大きな2つの予算でも学習させます。予算が16倍になると、いちばんよいモデルはどれだけ大きくなり、読む例の数はどれだけ増えるでしょうか？",
        }}
      >
        <IsoFlop />
      </Stage>
      <p>
        <T
          en={
            <>
              The toy is tiny and its sizes come in steps of 2, so its answer is rough. It also reads the same 62,000 letters
              again and again, which real runs try to avoid. Large teams run the same experiment with real models.
            </>
          }
          ja={
            <>
              この例のモデルはとても小さく、大きさも2倍刻みでしか選べないので、答えは大まかです。しかも、同じ62,000文字を何度も繰り返し読んでいますが、これは本物の学習ではなるべく避けることです。大きな研究チームは、本物のモデルで同じ実験をしています。
            </>
          }
        />
      </p>

      <h2>
        <T en="Chinchilla: about 20 tokens per parameter" ja="Chinchilla：1パラメータあたり約20トークン" />
      </h2>
      <p>
        <T
          en={
            <>
              Kaplan's 2020 laws said to put most extra compute into the model: <Tex tex="N \propto C^{0.73}" /> and only{" "}
              <Tex tex="D \propto C^{0.27}" />. GPT-3, with 175 billion parameters, read 300 billion tokens, fewer than 2 per
              parameter. In 2022, Jordan Hoffmann and colleagues at DeepMind trained over 400 models, from 70 million to over 16
              billion parameters, on 5 to 500 billion tokens. They found that size and data should grow equally: double the
              model, double the tokens. They tested this with Chinchilla, 70 billion parameters on 1.4 trillion tokens. Chinchilla
              used the same compute as their earlier 280-billion-parameter Gopher, and it beat Gopher, GPT-3, and others on a
              wide range of tasks.
              The paper's tables work out to about 20 tokens per parameter. One of their three methods fitted this law:
            </>
          }
          ja={
            <>
              2020年のKaplanらの法則は、増えた計算量の大部分をモデルに回すように勧めていました。モデルは
              <Tex tex="N \propto C^{0.73}" />
              で大きくし、データは
              <Tex tex="D \propto C^{0.27}" />
              でしか増やしません。パラメータが1750億個のGPT-3が読んだのは3000億トークンで、1パラメータあたり2トークンに届きません。2022年、DeepMindのJordan
              Hoffmannらは、7000万から160億以上のパラメータを持つ400以上のモデルを、50億から5000億トークンで学習させました。そして、大きさとデータは同じ割合で増やすべきだと結論しました。モデルを2倍にするなら、トークンも2倍にするのです。彼らはこれを、700億パラメータを1.4兆トークンで学習させたChinchillaで確かめました。Chinchillaは、以前の2800億パラメータのGopherと同じ計算量を使い、幅広い課題でGopherやGPT-3などを上回りました。論文の表から計算すると、1パラメータあたり約20トークンになります。論文の3つの方法のうち1つでは、次の法則を当てはめています。
            </>
          }
        />
      </p>
      <Formula
        tex="L(N, D) = E + \frac{A}{N^{\alpha}} + \frac{B}{D^{\beta}}"
        say={{
          en: "The loss is a floor, plus a part that shrinks as the model grows, plus a part that shrinks as the data grows.",
          ja: "損失は、下限に、モデルが大きくなると小さくなる部分と、データが増えると小さくなる部分を足したものです。",
        }}
        parts={[
          { tex: "E", means: { en: "the irreducible loss, published as 1.69", ja: "削減できない損失。公表値は1.69" } },
          { tex: "A, \\alpha", means: { en: "the model term, published as 406.4 and 0.34", ja: "モデルの項。公表値は406.4と0.34" } },
          { tex: "B, \\beta", means: { en: "the data term, published as 410.7 and 0.28", ja: "データの項。公表値は410.7と0.28" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              Those constants are disputed. In 2024, Tamay Besiroglu and colleagues at Epoch AI rebuilt the data points from the
              paper's figures, and found four problems with the published fit: it did not describe the points well, its rounded
              constants biased its predictions, it disagreed with the paper's other two methods, and its reported uncertainty was
              too narrow to come from fewer than 500 runs. Their refit gives about 20 tokens per parameter, in line with how Chinchilla was actually trained. Why
              Kaplan's answer differed is also debated. Hoffmann's team blamed Kaplan's use of one learning-rate schedule length
              for every run. Pearce and Song (2024) blamed counting parameters without the embeddings, at small scale. Porian
              and colleagues (2024) found three causes: the cost of the last layer, warmup, and tuning the optimizer for each
              size.
            </>
          }
          ja={
            <>
              ただし、これらの定数には異論があります。2024年、Epoch AIのTamay
              Besirogluらは、論文の図からデータ点を復元しました。すると、公表された当てはめには4つの問題が見つかりました。データ点をうまく表していないこと、丸めた定数のせいで予測が偏ること、論文のほかの2つの方法と食い違うこと、そして報告された不確かさが、500回に満たない学習から得られるにしては狭すぎることです。彼らの再推定では、1パラメータあたり約20トークンとなり、Chinchillaを実際に学習させたときの割合と合います。Kaplanらの答えがなぜ違ったのかにも、いくつかの説があります。Hoffmannらは、Kaplanらがすべての学習に同じ長さの学習率スケジュールを使ったせいだとしました。PearceとSong（2024年）は、埋め込みを除いてパラメータを数えたことと、規模が小さかったことを原因に挙げています。Porianら（2024年）は、最後の層の計算量、ウォームアップ、そしてモデルの大きさごとのオプティマイザの調整、という3つの原因を見つけました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Split a real budget", ja: "本物の予算を振り分ける" }}
        hint={{
          en: "Load Gopher, then Chinchilla. Which is closer to the optimum for its budget? Now switch to the 2024 refit and load Gopher again. How far does the optimum move? Last, load Llama 3 8B. What does it give up, and what does it gain?",
          ja: "Gopherを読み込み、次にChinchillaを読み込みましょう。それぞれの予算での最適に近いのはどちらでしょうか？次に2024年の再推定に切り替えて、もう一度Gopherを読み込みます。最適はどれだけ動くでしょうか？最後にLlama 3 8Bを読み込みましょう。このモデルは何をあきらめ、何を得ているのでしょうか？",
        }}
      >
        <SplitBudget />
      </Stage>

      <h2>
        <T en="Train past the optimum, and run out of text" ja="最適を超えて学習し、文章が尽きる" />
      </h2>
      <p>
        <T
          en={
            <>
              Compute-optimal means the lowest loss for the training budget. But a model is trained once and then used for{" "}
              <Term id="inference">inference</Term> millions of times, and each generated token costs about <Tex tex="2N" />{" "}
              FLOPs. So a smaller model trained longer can be the better deal. LLaMA's authors wrote in 2023 that although Hoffmann
              recommends a 10-billion-parameter model on 200 billion tokens, their 7-billion model kept improving after 1
              trillion. Llama 3's 8B and 70B models read over 15 trillion tokens, which for the 8B is about 1,900 per parameter.
              This is <Term id="overtraining">overtraining</Term>. Llama 3's paper reports that its smaller models, trained this
              way, beat compute-optimal models that cost the same to run.
            </>
          }
          ja={
            <>
              計算量最適とは、学習の予算に対して損失がいちばん低い、という意味です。しかしモデルは、1回学習させたあと、何百万回も
              <Term id="inference">推論</Term>
              に使われ、トークンを1つ生成するたびに約
              <Tex tex="2N" />
              FLOPかかります。そのため、小さなモデルを長く学習させるほうが得なこともあります。Hoffmannらは、100億パラメータのモデルなら2000億トークンで学習させるよう勧めています。しかしLLaMAの著者らは2023年、自分たちの70億パラメータのモデルが1兆トークンを超えても伸び続けたと書きました。Llama
              3の8Bと70Bのモデルは15兆トークン以上を読みました。8Bなら1パラメータあたり約1,900トークンです。これが
              <Term id="overtraining">オーバートレーニング</Term>
              です。Llama 3の論文によると、こうして学習させた小さなモデルは、推論の費用が同じくらいの計算量最適なモデルより、よい性能を出しました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              More tokens need more text, and text is running short. In 2024, Pablo Villalobos and colleagues at Epoch AI put the
              usable stock of public human-written text at about <Tex tex="4 \times 10^{14}" /> tokens and projected that models
              will be trained on all of it around 2028, somewhere between 2026 and 2032. Repeating data helps for a while:
              Niklas Muennighoff and colleagues found in 2023 that up to 4 passes, or <Term id="epoch">epochs</Term>, over the
              same data were almost as good as fresh data, but with more repetition the value of extra compute fell toward zero.
              To plan a run, also turn FLOPs into time. A real run reaches only part of a <Term id="gpu">GPU</Term>'s peak
              speed. That share is its <Term id="mfu">model FLOPs utilization (MFU)</Term>. Llama 3 405B reached 38 to 43%.
            </>
          }
          ja={
            <>
              トークンを増やすには文章が必要ですが、その文章は足りなくなりつつあります。2024年、Epoch AIのPablo
              Villalobosらは、人間が書いた公開の文章のうち、使えるものの量を約
              <Tex tex="4 \times 10^{14}" />
              トークンと見積もり、2028年ごろ（2026年から2032年のあいだ）には、モデルがそのすべてを使って学習するようになると予測しました。データを繰り返し使えば、しばらくはしのげます。Niklas
              Muennighoffらは2023年、同じデータを4周、つまり4
              <Term id="epoch">エポック</Term>
              まで使うのは、新しいデータを使うのとほとんど変わらないことを見つけました。ただし、それ以上繰り返すと、計算量を増やす価値はほぼ0まで下がります。また、学習を計画するときは、FLOPを時間にも換算します。本物の学習が出せるのは、
              <Term id="gpu">GPU</Term>
              のピーク性能の一部だけで、その割合が
              <Term id="mfu">モデルFLOPs使用率（MFU）</Term>
              です。Llama 3 405Bでは38〜43%でした。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="Llama 3's own scaling law pointed to 402 billion parameters on 16.55 trillion tokens for its budget of 3.8 × 10²⁵ FLOPs. Its team noticed that IsoFLOP curves get flatter around the minimum as budgets grow, so a size a little off costs little, and trained 405 billion."
            ja="Llama 3のチーム自身のスケーリング則は、3.8 × 10²⁵ FLOPの予算に対して、4020億パラメータを16.55兆トークンで学習させるよう示していました。チームは、予算が大きくなるほどIsoFLOP曲線の底が平らになり、大きさが少しずれても損はわずかだと気づき、4050億パラメータで学習させました。"
          />
        </p>
      </Callout>
      <Stage
        title={{ en: "What does a run cost?", ja: "学習にはいくらかかるか" }}
        hint={{
          en: "Meta released Llama 3 405B under the name Llama 3.1 405B. Load it and compare the estimate with what Meta reported. Then halve the number of GPUs. What changes, and what does not? How many tokens per parameter is that model?",
          ja: "Llama 3 405Bは、Llama 3.1 405Bという名前で公開されました。これを読み込み、見積もりをMetaの報告と比べましょう。次にGPUの数を半分にします。変わるものと変わらないものは何でしょうか？このモデルは、1パラメータあたり何トークンでしょうか？",
        }}
      >
        <CostCalc />
      </Stage>
    </MotionConfig>
  );
}
