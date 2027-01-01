import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { Emerge } from "./Emerge";
import "./Lesson.css";
import { ScaleRuns } from "./ScaleRuns";

export default function ScalingLawsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="A straight line on the right axes" ja="正しい目盛りなら直線になる" />
      </h2>
      <p>
        <T
          en={
            <>
              A stable run turns compute into lower loss. How much lower? In January 2020, Jared Kaplan and colleagues at
              OpenAI trained Transformer language models from 768 to 1.5 billion <Term id="parameter">parameters</Term>, not
              counting the <Term id="embedding">embeddings</Term>, and found a <Term id="scalingLaw">scaling law</Term>. The
              loss fell in a predictable way as the model grew, as the data grew, and as the compute grew, as long as neither of
              the other two held it back. Within that range, the shape of the model, deep and narrow or shallow and wide,
              hardly mattered.
            </>
          }
          ja={
            <>
              安定した学習は、計算量を損失の低下に変えてくれます。では、どれだけ下がるのでしょうか？2020年1月、OpenAIのJared
              Kaplanらは、
              <Term id="embedding">埋め込み</Term>
              を除いて768個から15億個の
              <Term id="parameter">パラメータ</Term>
              を持つTransformerの言語モデルを学習させ、
              <Term id="scalingLaw">スケーリング則</Term>
              を見つけました。モデルを大きくしても、データを増やしても、計算量を増やしても、ほかの2つが足を引っぱらない限り、損失は予測できる形で下がったのです。この範囲では、モデルの形、つまり深くて細いか浅くて太いかは、ほとんど関係ありませんでした。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Each of these laws is a <Term id="powerLaw">power law</Term>. For the number of parameters <Tex tex="N" />, the
              paper found:
            </>
          }
          ja={
            <>
              どの法則も
              <Term id="powerLaw">べき乗則</Term>
              です。パラメータの数 <Tex tex="N" /> について、論文が見つけた式は次のとおりです。
            </>
          }
        />
      </p>
      <Formula
        tex="L(N) = \left(\frac{N_c}{N}\right)^{\alpha_N}, \qquad \alpha_N \approx 0.076,\quad N_c \approx 8.8 \times 10^{13}"
        say={{
          en: "The loss is a fixed constant divided by the number of parameters, raised to a small power. Each doubling of N multiplies the loss by the same factor.",
          ja: "損失は、ある定数をパラメータの数で割り、それを小さな指数でべき乗したものです。Nを2倍にするたびに、損失には同じ倍率が掛かります。",
        }}
        parts={[
          { tex: "L(N)", means: { en: "the test loss of a model with N parameters, trained on enough data", ja: "十分なデータで学習させた、パラメータN個のモデルのテストでの損失" } },
          { tex: "N", means: { en: "the number of parameters, not counting embeddings", ja: "埋め込みを除いたパラメータの数" } },
          { tex: "\\alpha_N, N_c", means: { en: "two constants fitted to the runs", ja: "学習の結果に当てはめた2つの定数" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              Doubling <Tex tex="N" /> multiplies the loss by <Tex tex="2^{-0.076} \approx 0.95" />, so the loss falls about 5%
              at every size, from a million parameters to a billion. On a <Term id="logScale">log scale</Term>, where equal
              steps stand for equal factors, a power law is a straight line, because{" "}
              <Tex tex="\log L = \alpha_N \log N_c - \alpha_N \log N" />. Kaplan's trends stayed straight over more than six
              orders of magnitude, a factor of a million.
            </>
          }
          ja={
            <>
              <Tex tex="N" />
              を2倍にすると、損失には
              <Tex tex="2^{-0.076} \approx 0.95" />
              が掛かります。つまり、100万パラメータでも10億パラメータでも、損失は約5%ずつ下がります。同じ間隔が同じ倍率を表す
              <Term id="logScale">対数目盛り</Term>
              では、べき乗則は直線になります。
              <Tex tex="\log L = \alpha_N \log N_c - \alpha_N \log N" />
              だからです。Kaplanらが見つけた傾向は、6桁、つまり100万倍を超える範囲で直線のままでした。
            </>
          }
        />
      </p>
      <RealPhotos ids={["slide-rule"]} />

      <h2>
        <T en="Predict a big run from small ones" ja="小さな学習から大きな学習を予測する" />
      </h2>
      <p>
        <T
          en={
            <>
              Here is why researchers care. A large run costs millions of dollars and cannot be tried twice, while small runs
              are cheap. Fit a law to small runs, and <Term id="extrapolation">extrapolation</Term> tells you what the big run
              will reach before it starts, or which of two recipes will win at scale. Try it with the letter model from the{" "}
              <a href="#pretrain/training">training page</a>, in two series of runs. One series doubles the hidden layer and keeps
              the data fixed. The other keeps the model and doubles the number of examples it reads.
            </>
          }
          ja={
            <>
              研究者がスケーリング則を重視するのは、次の理由からです。大きな学習は何百万ドルもかかり、やり直しがききませんが、小さな学習なら安く済みます。小さな学習に法則を当てはめれば、
              <Term id="extrapolation">外挿</Term>
              によって、大きな学習を始める前に、その損失がどこまで下がるかがわかります。2つのやり方のどちらが大きな規模で勝つかも予測できます。
              <a href="#pretrain/training">学習のページ</a>
              の文字モデルで、規模を段階的に変えた学習を2通り試してみましょう。1つ目は、データを固定したまま隠れ層を2倍ずつにしていきます。2つ目は、モデルを固定したまま、読む例の数を2倍ずつにしていきます。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="The GPT-4 report of 2023 describes how OpenAI predicted the model's final loss by fitting L(C) = aC^b + c to models trained with at most 10,000 times less compute. The prediction was made shortly after the run started, without using any of its partial results, and it was close."
            ja="2023年のGPT-4の報告書には、OpenAIがこのモデルの最終的な損失をどう予測したかが書かれています。計算量を最大で1万分の1まで減らしたモデル群に、L(C) = aC^b + c を当てはめたのです。予測は学習が始まってすぐ、途中の結果を一切使わずに行われ、実際の値に近いものでした。"
          />
        </p>
      </Callout>
      <Stage
        title={{ en: "Predict the largest run", ja: "いちばん大きな学習を予測する" }}
        hint={{
          en: "Train the four small runs and note what the straight line predicts for the largest. Then train the big ones. How far off was it? Switch to a line above a floor and fit 4, then 5 runs. Last, switch Grow to Data D and do the same. Why does no fit see the bend?",
          ja: "まず小さな4つの学習を行い、いちばん大きな学習について直線が予測する値を書き留めましょう。次に大きな学習も行います。予測はどれだけずれたでしょうか？下限つきの直線に切り替えて、4つ、次に5つの学習に当てはめます。最後に、大きくするものを「データ量 D」に切り替えて、同じことをしましょう。どの当てはめにも曲がりが見えないのはなぜでしょうか？",
        }}
      >
        <ScaleRuns />
      </Stage>
      <p>
        <T
          en={
            <>
              The straight line fails because loss cannot fall forever. Part of what comes next in real text is random, so even
              a perfect model is left with some loss, the <Term id="irreducibleLoss">irreducible loss</Term>. Kaplan's paper says the
              trend "must flatten out eventually before reaching zero loss." Later fits, including the one for GPT-4, add that
              floor:
            </>
          }
          ja={
            <>
              直線がうまくいかないのは、損失がいつまでも下がり続けることはできないからです。実際の文章で次に来るものには、ランダムな部分があります。そのため、完璧なモデルでも、
              <Term id="irreducibleLoss">削減できない損失</Term>
              が残ります。Kaplanらの論文にも、傾向は「損失が0になる前に、いずれ平らにならなければならない」と書かれています。GPT-4の予測を含め、その後の当てはめでは、この下限を式に入れています。
            </>
          }
        />
      </p>
      <Formula
        tex="L(N) = E + \frac{A}{N^{\alpha}}"
        say={{
          en: "The loss is a floor plus a part that shrinks as a power law of the number of parameters.",
          ja: "損失は、下限に、パラメータの数のべき乗則で小さくなる部分を足したものです。",
        }}
        parts={[
          { tex: "E", means: { en: "the floor, the loss no model size removes", ja: "下限。モデルをどれだけ大きくしても残る損失" } },
          { tex: "A, \\alpha", means: { en: "how large the reducible part is, and how fast it shrinks", ja: "減らせる部分の大きさと、それが小さくなる速さ" } },
        ]}
      />
      <p>
        <T
          en={
            <>
              A floor adds a third constant, so the fit needs more runs. With few points, a higher floor and a steeper slope can
              make up for each other. And no fit can see a limit that the small runs never reach. Kaplan found that when the model or the
              data stays fixed while the other grows, the returns shrink. Running out of fresh text is one such limit, and the
              series that grows the data runs into it.
            </>
          }
          ja={
            <>
              下限を入れると定数が3つになるので、当てはめにはもっと多くの学習が必要です。点が少ないと、下限を高くしても、傾きを急にすれば同じくらいよく当てはまってしまうので、2つを区別できません。さらに、小さな学習が届かない限界は、どんな当てはめにも見えません。Kaplanらは、モデルとデータの片方を固定してもう片方だけを大きくすると、得られる改善が小さくなることを見つけました。新しい文章を使い果たすこともそうした限界の1つで、データを増やす一連の学習は、ちょうどそこにぶつかっています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A fit to small runs also needs every run to be trained well, and the setting that matters most is the learning
              rate. In the usual way of setting up a network, the best learning rate shifts as the model gets wider. So a rate
              tuned on a small model is wrong for a large one, and a run that takes months cannot be tuned by trial. In 2022,
              Greg Yang, Edward Hu, and colleagues at Microsoft and OpenAI showed a way around this with{" "}
              <Term id="muP">μP</Term>. It scales each layer's starting weights and learning rate with the width, so that one
              update changes each layer's outputs by about the same amount at every width. With Adam, for example, a matrix
              inside the network that receives 16 times as many inputs gets a learning rate 16 times smaller. Then the best
              settings stay in place as the model widens. The team cut the width of the 6.7-billion-parameter GPT-3 from 4,096
              to 256, tuned that copy of about 40 million parameters, and carried its settings back unchanged. The full model
              beat its published results, and the tuning cost 7% of one training run. A 2023 study at Google DeepMind found that
              μP did keep the best learning rate in place, though it did not lower the loss.
            </>
          }
          ja={
            <>
              小さな学習に法則を当てはめるには、それぞれの学習がきちんと調整されている必要もあります。なかでも大事な設定は学習率です。ところが、ネットワークのふつうの設定のしかたでは、モデルの幅を広げるにつれて、最適な学習率がずれていきます。そのため、小さなモデルで調整した学習率は大きなモデルには合いません。しかも、何か月もかかる学習を試行錯誤で調整することはできません。2022年、MicrosoftとOpenAIのGreg
              Yang、Edward Huらは、
              <Term id="muP">μP</Term>
              でこの問題を回避できることを示しました。μPは、各層の重みの初期値と学習率を幅に合わせて変え、1回の更新で各層の出力が変わる量を、どの幅でもほぼ同じにします。たとえばAdamでは、ネットワーク内部の行列が受け取る入力の数が16倍になると、その行列の学習率を16分の1にします。こうすると、モデルの幅を広げても、最適な設定は動きません。彼らは、67億パラメータのGPT-3の幅を4,096から256に縮めて約4000万パラメータのコピーを作り、そのコピーで設定を調整して、元の大きさのモデルにそのまま移しました。すると、元のモデルは公表されていた結果を上回り、調整にかかった費用は学習1回分の7%で済みました。なお、Google
              DeepMindによる2023年の研究では、μPを使うと確かに最適な学習率は動かなくなりましたが、損失が下がることはありませんでした。
            </>
          }
        />
      </p>

      <h2>
        <T en="Abilities that seem to appear suddenly" ja="突然現れるように見える能力" />
      </h2>
      <p>
        <T
          en={
            <>
              Loss falls smoothly, but people care about tasks. In 2022, Jason Wei and colleagues collected tasks on which models
              scored near zero for several orders of magnitude of compute and then jumped. On 3-digit addition and subtraction,
              GPT-3 jumped sharply above chance at about 13 billion parameters. They called each one an{" "}
              <Term id="emergentAbility">emergent ability</Term>: absent in smaller models, present in larger ones. If abilities
              appear suddenly, a law for the loss cannot warn you before they do.
            </>
          }
          ja={
            <>
              損失はなめらかに下がりますが、人が気にするのは課題ができるかどうかです。2022年、Jason
              Weiらは、計算量が何桁も増えるあいだ得点がほぼ0のままで、あるところで跳ね上がる課題を集めました。3桁の足し算と引き算では、GPT-3の得点は、約130億パラメータで偶然の水準を大きく超えました。彼らは、こうした能力を
              <Term id="emergentAbility">創発的能力</Term>
              と呼びました。小さなモデルにはなく、大きなモデルにはある能力です。もし能力が突然現れるなら、損失の法則では、それが現れる前に気づけません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In 2023, Rylan Schaeffer, Brando Miranda, and Sanmi Koyejo at Stanford argued that many such jumps come from the
              scoring. An arithmetic answer is scored by <Term id="exactMatch">exact match</Term>: right only if every token is
              right. If each token is right with chance <Tex tex="p" />, an answer of <Tex tex="k" /> tokens is right with
              chance <Tex tex="p^k" />, which stays near 0 until <Tex tex="p" /> is close to 1. Below, eleven made-up models get
              steadily better at each token. Change only how you score them.
            </>
          }
          ja={
            <>
              2023年、スタンフォード大学のRylan Schaeffer、Brando Miranda、Sanmi
              Koyejoは、こうした跳ね上がりの多くは採点のしかたから生まれると主張しました。算数の答えは
              <Term id="exactMatch">完全一致</Term>
              で採点されます。これは、すべてのトークンが正しいときだけ正解とする方法です。トークン1つが正しい確率を
              <Tex tex="p" />
              とすると、
              <Tex tex="k" />
              トークンの答えが正しい確率は
              <Tex tex="p^k" />
              で、<Tex tex="p" />
              が1に近づくまでは、ほぼ0のままです。下のステージでは、架空の11個のモデルが、トークン単位では着実に上達していきます。ここで変えるのは、採点のしかただけです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Sudden or smooth?", ja: "突然か、なめらかか" }}
        hint={{
          en: "With 10-token answers scored by exact match, where does the ability seem to appear? Now switch the score to the share of tokens right. Then go back to exact match, and try the log axis with 100 and with 10,000 questions. Which models really had no ability?",
          ja: "10トークンの答えを完全一致で採点すると、能力はどこで現れるように見えるでしょうか？次に、採点を正しいトークンの割合に切り替えましょう。それから完全一致に戻し、対数目盛りにして、100問と10,000問で試します。本当に能力がなかったのは、どのモデルでしょうか？",
        }}
      >
        <Emerge />
      </Stage>
      <p>
        <T
          en={
            <>
              The debate is not settled. Schaeffer and colleagues write that their paper does not show large models cannot have
              emergent abilities, only that many reported ones may come from how they were measured. In practice, teams now
              predict tasks in two steps. Llama 3's team first predicted, from compute, the loss on the correct answers of ARC
              Challenge, a test of grade-school science questions, and then turned that loss into accuracy with an S-shaped
              curve. The forecast reached across four orders of magnitude and came out only slightly low. The{" "}
              <a href="#pretrain/compute-optimal">next page</a> uses these laws to split a compute budget.
            </>
          }
          ja={
            <>
              この議論は決着していません。Schaefferらも、自分たちの論文は大きなモデルが創発的能力を持ちえないと示したものではない、と書いています。示したのは、報告された能力の多くが測り方から生まれたのかもしれない、ということだけです。実際の開発では、課題の得点を2段階で予測するようになっています。Llama
              3のチームは、まず計算量から、小中学校レベルの理科の問題を集めたテストであるARC
              Challengeで、正しい答えに対する損失を予測しました。次に、その損失をS字形の曲線で正答率に変えました。この予測は4桁にわたる外挿でしたが、実際の値をわずかに下回っただけでした。
              <a href="#pretrain/compute-optimal">次のページ</a>
              では、これらの法則を使って、計算量の予算を割り振ります。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
