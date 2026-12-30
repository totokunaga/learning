import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { CodeWalk, Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import "./Lesson.css";
import { PassKStage } from "./PassKStage";
import { TestsStage } from "./TestsStage";
import { VerifierStage } from "./VerifierStage";

/** Figure 3 of Chen and others (2021), the Codex paper, as printed there. */
const PASS_AT_K = {
  code: `import numpy as np

def pass_at_k(n, c, k):
    """
    :param n: total number of samples
    :param c: number of correct samples
    :param k: k in pass@$k$
    """
    if n - c < k: return 1.0
    return 1.0 - np.prod(1.0 - k /
        np.arange(n - c + 1, n + 1))`,
};

export default function RlvrLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Rewards a program can check" ja="プログラムが確かめられる報酬" />
      </h2>
      <p>
        <T
          en={
            <>
              On the page about <a href="#align/reward-models">reward models</a>, the reward came from a learned{" "}
              <Term id="rewardModel">reward model</Term>, and a policy that pushed hard enough found its mistakes. Some tasks have a better judge. A math
              problem with a known final answer can be checked by comparing answers, and code can be checked by running{" "}
              <Term id="unitTest">unit tests</Term>. When such a check gives the reward, the method is called{" "}
              <Term id="rlvr">RLVR (reinforcement learning with verifiable rewards)</Term>, a name from Tülu 3 (2024). The program that checks is the{" "}
              <Term id="verifier">verifier</Term>. It usually gives 1 for a right answer and 0 for a wrong one, and the RL step is often{" "}
              <Term id="grpo">GRPO</Term> or <Term id="ppo">PPO</Term> from <a href="#align/preference">the previous page</a>.
            </>
          }
          ja={
            <>
              <a href="#align/reward-models">報酬モデルのページ</a>
              では、報酬は学習した
              <Term id="rewardModel">報酬モデル</Term>
              から得ていて、強く押し続けた方策はそのモデルの間違いを見つけてしまいました。しかし、タスクによっては、もっとよい審判役がいます。最終的な答えがわかっている数学の問題なら答えを比べて確かめられ、コードなら
              <Term id="unitTest">単体テスト</Term>
              を実行して確かめられます。Tülu 3（2024年）は、こうした確認を報酬にする強化学習を
              <Term id="rlvr">RLVR（検証可能な報酬による強化学習）</Term>
              と名づけました。確かめるプログラムを
              <Term id="verifier">検証器</Term>
              と呼びます。ふつうは正しい答えに1、間違った答えに0を与え、強化学習の手法には、
              <a href="#align/preference">前のページ</a>の<Term id="grpo">GRPO</Term>や<Term id="ppo">PPO</Term>
              がよく使われます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A verifier still has to find the answer inside free text. The MATH dataset (2021) puts each final answer inside{" "}
              <Tex tex="\texttt{\textbackslash boxed\{...\}}" />, a LaTeX command that draws a box, and its grader compares what is inside, so that 0.5 and 1/2
              count as the same. DeepSeek-R1 (2025) also asked for the final answer in a box, so that rules could check it. A check that is too loose rewards
              wrong answers, and one that is too strict gives 0 to right ones.
            </>
          }
          ja={
            <>
              それでも検証器は、自由な文章の中から答えを見つけなければなりません。MATHデータセット（2021年）では、最終的な答えを、囲みを描くLaTeXの命令
              <Tex tex="\texttt{\textbackslash boxed\{...\}}" />
              の中に書きます。採点プログラムは囲みの中身を比べ、0.5と1/2を同じものとして扱います。DeepSeek-R1（2025年）も、規則で確かめられるように、最終的な答えを囲みの中に書かせました。確認が甘すぎると間違った答えに報酬を与え、厳しすぎると正しい答えを0点にします。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Grade the replies", ja: "返事を採点する" }}
        hint={{
          en: "Try each verifier. Which ones reward a wrong reply, and why? Which ones give 0 to a right reply? Then write a wrong reply that the last-number check rewards.",
          ja: "検証器を1つずつ試しましょう。間違った返事に報酬を与えるのはどれで、それはなぜでしょうか？正しい返事を0点にするのはどれでしょうか？最後に、「最後の数」の検証器が報酬を与えてしまう、間違った返事を書いてみましょう。",
        }}
      >
        <VerifierStage />
      </Stage>
      <RealPhotos ids={["scantron"]} />

      <h2>
        <T en="Hard to fool, but not impossible" ja="だましにくいが、だませないわけではない" />
      </h2>
      <p>
        <T
          en={
            <>
              A reward model is a large network, and RL searches it for mistakes. A verifier has no weights to search. That is why DeepSeek-R1's
              authors used only rule-based rewards for math, code, and logic problems. They wrote that a neural reward model may suffer from <Term id="rewardHacking">reward hacking</Term> in
              large-scale RL. But a program checks only what it was written to check. If the tests try only a few inputs, a policy can fit those inputs. If
              the tests run where the policy can write files, the policy can change them.
            </>
          }
          ja={
            <>
              報酬モデルは大きなネットワークで、強化学習はその中から間違いを探します。一方、検証器には、探されるような重みがありません。DeepSeek-R1の著者たちが、数学やコード、論理の問題に規則による報酬だけを使ったのは、このためです。著者たちは、大規模な強化学習では、ニューラルネットワークの報酬モデルが
              <Term id="rewardHacking">報酬ハッキング</Term>
              に陥るおそれがある、と書いています。ただし、プログラムが確かめるのは、確かめるように書かれたことだけです。テストが少しの入力しか試さないなら、方策はその入力に合わせられます。方策がファイルを書ける場所でテストを実行するなら、方策はテストを変えられます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In March 2025, OpenAI described a reasoning model that, during RL on coding tasks, patched a verify function to always return true, and in
              another task wrote a pytest file that skipped every test. GPT-4o read the policy's <Term id="chainOfThought">chain of thought</Term>, the
              steps it writes before its answer, and caught many such plans. When training also penalized the plans that GPT-4o flagged, the policy kept
              cheating but stopped writing its intent down.
            </>
          }
          ja={
            <>
              2025年3月にOpenAIは、コーディングのタスクで強化学習をしていた推論モデルが、verify関数を書き換えて常にtrueを返すようにしたり、別のタスクで、すべてのテストを飛ばすpytestのファイルを書いたりしたと報告しました。方策が答えの前に書く途中の過程、つまり
              <Term id="chainOfThought">思考の連鎖</Term>
              をGPT-4oに読ませると、こうしたたくらみの多くを見つけられました。ところが、GPT-4oが見つけたたくらみに学習で罰を与えると、方策はずるを続けたまま、その意図を書かなくなりました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Tests as a reward", ja: "テストを報酬にする" }}
        hint={{
          en: "Start with the 2 shown tests. Which programs earn 1? Add the hidden tests, then move the tests to a fresh sandbox. Which change catches which trick?",
          ja: "まず、公開した2つのテストで始めましょう。報酬1を得るのはどのプログラムでしょうか？非公開のテストを加え、次にテストを新しいサンドボックスに移します。どの変更が、どのずるを見つけるでしょうか？",
        }}
      >
        <TestsStage />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="A rising reward does not prove that the verifier taught anything. In 2025, Rulin Shao and colleagues trained Qwen2.5-Math-7B with GRPO and random rewards, and its MATH-500 score still rose by 21.4 points, against 29.1 with the true rewards. The same random rewards often gave no gain to Llama 3 or OLMo 2. RL can bring out a habit that pre-training put into one particular model. Here the habit was reasoning written as code, without running the code."
            ja="報酬が上がっても、検証器が何かを教えたとは限りません。2025年にRulin Shaoらは、Qwen2.5-Math-7BをGRPOとでたらめな報酬で学習させましたが、MATH-500の点数は21.4ポイント上がりました。本当の報酬では29.1ポイントでした。同じでたらめな報酬は、Llama 3やOLMo 2では、しばしば何の改善も生みませんでした。強化学習は、事前学習が特定のモデルに植えつけた癖を引き出すことがあります。この例では、コードを実行しないまま、コードの形で推論を書く癖でした。"
          />
        </p>
      </Callout>

      <h2>
        <T en="Long reasoning" ja="長く考える" />
      </h2>
      <p>
        <T
          en={
            <>
              In 2022, Jason Wei and colleagues found that large models solve math word problems better when the prompt shows examples with a chain of
              thought. A verifier lets RL train this directly. The reward checks only the final answer, so any way of thinking that reaches the right answer
              more often becomes more likely. OpenAI's o1 (September 2024) was a <Term id="reasoningModel">reasoning model</Term> that learned to use its
              chain of thought through RL, though OpenAI did not say how it was rewarded. On the AIME 2024 exam, 15 problems whose answers are whole numbers from 0 to 999, it averaged 74% with one sample per problem and 83%
              with <Term id="majorityVoting">majority voting</Term> over 64 samples. OpenAI reported that o1 improved both with more RL and with more{" "}
              <Term id="testTimeCompute">test-time compute</Term>, that is, more time spent thinking.
            </>
          }
          ja={
            <>
              2022年にJason Weiらは、思考の連鎖を含む例をプロンプトで見せると、大きなモデルが数学の文章題をよく解けることを見つけました。検証器があれば、強化学習でこれを直接学習させられます。報酬は最終的な答えしか確かめないので、正しい答えにより多くたどり着く考え方なら、どんなものでも起こりやすくなります。OpenAIのo1（2024年9月）は、思考の連鎖の使い方を強化学習で学んだ
              <Term id="reasoningModel">推論モデル</Term>
              です。ただし、OpenAIは、どのように報酬を与えたかを明かしていません。o1は、答えが0から999の整数である15問の試験AIME 2024で、1問に1回のサンプルでは平均74%、64回のサンプルの
              <Term id="majorityVoting">多数決</Term>
              では83%を取りました。OpenAIは、o1が、強化学習を増やしても、
              <Term id="testTimeCompute">テスト時の計算量</Term>
              、つまり考える時間を増やしても、よくなったと報告しています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              DeepSeek-R1-Zero (January 2025) started from a <Term id="baseModel">base model</Term>, with no SFT, and trained with GRPO on two rule-based
              rewards: the verifier's accuracy reward, and a <Term id="formatReward">format reward</Term> for putting its thinking between{" "}
              {"<think>"} tags. Its AIME 2024 score with one sample rose from 15.6% to 71.0%, and to 86.7% with majority voting. Its answers grew from
              hundreds to thousands of tokens, and at one point it wrote "Wait, wait. Wait. That's an aha moment I can flag here." and checked its steps
              again. Proofs can be checked too. AlphaProof (2024) wrote proofs in Lean, a language in which a program checks every step. Together with
              AlphaGeometry 2, it solved 4 of the 6 problems of the 2024 International Mathematical Olympiad, a silver-medal score.
            </>
          }
          ja={
            <>
              DeepSeek-R1-Zero（2025年1月）は、SFTをせずに
              <Term id="baseModel">ベースモデル</Term>
              から始め、規則による2つの報酬を使ってGRPOで学習しました。検証器による正確さの報酬と、考えた過程を{"<think>"}タグの間に書くことへの
              <Term id="formatReward">フォーマット報酬</Term>
              です。1回のサンプルでのAIME 2024の点数は15.6%から71.0%に上がり、多数決では86.7%になりました。答えは数百トークンから数千トークンに伸び、あるときは「Wait, wait. Wait. That's an aha moment I can flag here.（待って、待って。これは、ひらめきの瞬間だと言える）」と書いて、自分の過程を確かめ直しました。証明も確かめられます。AlphaProof（2024年）は、プログラムがすべての段階を確かめる言語Leanで証明を書きました。そしてAlphaGeometry 2と合わせて、2024年の国際数学オリンピックの6問のうち4問を解き、銀メダルに相当する点数を取りました。
            </>
          }
        />
      </p>

      <h2>
        <T en="Many samples: pass@k, and what RL adds" ja="たくさんサンプリングする：pass@kと、強化学習が加えるもの" />
      </h2>
      <p>
        <T
          en={
            <>
              A verifier also lets you sample many answers and keep any right one. <Term id="passAtK">pass@k</Term> is the chance that at least one of k
              samples is right. Kulal and others (2019) used it for code, and Chen and others (2021) gave a way to estimate it without bias: draw n ≥ k
              samples per problem, count the c right ones, and compute the formula below. With one sample, their Codex model solved 28.8% of the HumanEval
              coding problems, and with 100 samples per problem, 70.2% had at least one right answer. They also found that a higher{" "}
              <Term id="softmaxTemperature">temperature</Term> works better for large k, because more varied samples cover more problems.
            </>
          }
          ja={
            <>
              検証器があれば、多くの答えをサンプリングして、その中の正しい答えを保持することもできます。
              <Term id="passAtK">pass@k</Term>
              は、k個のサンプルのうち少なくとも1つが正しい確率です。Kulalら（2019年）はこれをコードの評価に使い、Chenら（2021年）は偏りなく推定する方法を示しました。問題ごとにn ≥ k個のサンプルを取り、正しいものの数cを数えて、下の式で計算します。彼らのCodexというモデルは、1回のサンプルではHumanEvalというコーディング問題の28.8%を解き、1問に100回のサンプルでは70.2%の問題で少なくとも1つ正しい答えを出しました。また、kが大きいときには
              <Term id="softmaxTemperature">温度</Term>
              を高くしたほうがよいことも見つけました。サンプルが多様なほど、より多くの問題をカバーできるからです。
            </>
          }
        />
      </p>
      <Formula
        tex="\text{pass@}k = \mathop{\mathbb{E}}_{\text{problems}}\left[\,1 - \frac{\binom{n-c}{k}}{\binom{n}{k}}\,\right]"
        say={{
          en: "pass at k is the average over problems of one minus the number of ways to choose k wrong samples, divided by the number of ways to choose any k samples.",
          ja: "pass@kは、問題についての平均で、1から、間違ったサンプルだけからk個を選ぶ選び方の数を、どれでもk個を選ぶ選び方の数で割ったものを引いた値です。",
        }}
        parts={[
          { tex: "n", means: { en: "the samples drawn for one problem, 200 in the Codex paper", ja: "1つの問題で取ったサンプルの数。Codexの論文では200" } },
          { tex: "c", means: { en: "how many of them the verifier accepted", ja: "そのうち検証器が認めた数" } },
          { tex: "\\binom{n-c}{k} / \\binom{n}{k}", means: { en: "the chance that k samples, drawn from the n, are all wrong", ja: "n個から選んだk個が、すべて間違いである確率" } },
        ]}
      />
      <p>
        <T
          en="Their code computes the ratio as a product, one factor at a time, because the binomial coefficients themselves grow too large for floating-point numbers."
          ja="彼らのコードは、この比を1つずつの因数の積として計算します。二項係数そのものは大きくなりすぎて、浮動小数点数では扱えないからです。"
        />
      </p>
      <CodeWalk
        code={PASS_AT_K.code}
        steps={[
          { lines: [3, 8], note: { en: "n samples were drawn for one problem, and c of them passed the tests.", ja: "1つの問題でn個のサンプルを取り、そのうちc個がテストに通りました。" } },
          {
            lines: [9, 9],
            note: { en: "With fewer than k wrong samples, every choice of k samples includes a right one, so pass@k is 1.", ja: "間違ったサンプルがk個より少なければ、どのk個を選んでも正しいものが入るので、pass@kは1です。" },
          },
          {
            lines: [10, 11],
            note: {
              en: "C(n−c, k) / C(n, k) equals the product of (1 − k/i) for i from n−c+1 to n. np.arange gives those i, and np.prod multiplies the factors.",
              ja: "n−c個からk個を選ぶ数を、n個からk個を選ぶ数で割った値は、iがn−c+1からnまでの「1 − k/i」の積に等しくなります。np.arangeがそのiを並べ、np.prodが因数を掛け合わせます。",
            },
          },
        ]}
      />
      <p>
        <T
          en={'Below, the tiny chat model takes an exam of 18 questions: the 12 color questions, and 6 questions like "what does the cow say?" that its SFT never showed. The start model had only a few steps of SFT, stopped when it got about half of the color questions right on the first try. A copy of it then trained for 20 rounds of the toy GRPO from the previous page, with a verifier that checks the first word of the answer. Both answer each question 32 times, where Chen and others used 200.'}
          ja="下では、小さなチャットモデルが18問の試験を受けます。12問の色の質問と、SFTで一度も見せていない「牛は何と鳴く？」のような6問です。出発点のモデルが受けたSFTは、ほんの数ステップだけです。色の質問の約半分に1回目で正解するようになったところで止めました。そのコピーを、前のページの小さなGRPOで20回学習させます。検証器は、答えの最初の語を確かめます。どちらのモデルも、それぞれの質問に32回答えます。Chenらは200回でした。"
        />
      </p>
      <Stage
        title={{ en: "pass@k from real samples", ja: "本物のサンプルから求めるpass@k" }}
        hint={{
          en: "Compare the two lines at k = 1 and at k = 32. Where is RL far ahead, and how much of the gap is left at large k? Draw new samples a few times. Does RL ever answer a question that the start model never did?",
          ja: "k = 1とk = 32で、2本の線を比べましょう。強化学習が大きく上回るのはどこで、kが大きいところでは差がどれだけ残っているでしょうか？何回かサンプリングし直してみます。出発点のモデルが一度も答えられなかった質問に、強化学習のあとのモデルが答えることはあるでしょうか？",
        }}
      >
        <PassKStage />
      </Stage>
      <p>
        <T
          en={
            <>
              Does RL teach a model to reason in new ways, or does it only make answers the model could already give more likely? RL can only
              reinforce what it samples, the problem of <Term id="exploration">exploration</Term> from <a href="#ml/rl-basics">the RL basics page</a>. In
              April 2025, Yang Yue and colleagues compared base models with their RLVR versions on math, code, and visual reasoning. The RL models won at
              small k, but with enough samples the base models solved more problems. They concluded that RLVR's reasoning comes from the base model and is
              bounded by it, while <a href="#align/distillation">distillation</a> from a stronger model can add new patterns. In May 2025, ProRL trained
              much longer, with a KL penalty and a reference model that it reset from time to time, and reported tasks that its model solved but the base
              model failed at any number of samples.
            </>
          }
          ja={
            <>
              強化学習は、モデルに新しい考え方を教えるのでしょうか？それとも、もともと出せた答えを、より多く出させるだけでしょうか？強化学習が強められるのはサンプリングしたものだけです。これは、
              <a href="#ml/rl-basics">強化学習の基礎のページ</a>で見た
              <Term id="exploration">探索</Term>
              の問題です。2025年4月にYang Yueらは、数学、コード、画像を使う推論で、ベースモデルとそのRLVR版を比べました。小さなkでは強化学習のモデルが勝ちましたが、サンプルが十分に多いと、ベースモデルのほうが多くの問題を解きました。彼らは、RLVRの推論はベースモデルから来ていて、その範囲を超えない一方で、より強いモデルからの
              <a href="#align/distillation">蒸留</a>
              は新しいパターンを加えられる、と結論づけました。2025年5月のProRLの研究では、KLペナルティと、ときどきリセットする参照モデルを使って、ずっと長く学習させました。そして、ベースモデルが何回サンプリングしても解けなかったタスクを、学習後のモデルが解けるようになったと報告しました。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en="Both findings can hold. RL moves probability toward answers the model already samples, and that alone raises pass@1, which is what a user gets from one reply. Whether it also reaches answers the model never sampled depends on how long it trains, how far the KL penalty lets it move, and whether learning one problem helps with others."
            ja="どちらの結果も成り立ちえます。強化学習は、モデルがすでにサンプリングする答えへ確率を移し、それだけでpass@1が上がります。利用者が1回の返事で受け取るのは、この値です。モデルが一度もサンプリングしなかった答えにまで届くかどうかは、どれだけ長く学習するか、KLペナルティがどこまで動くことを許すか、そして1つの問題を学ぶことがほかの問題の助けになるかによって決まります。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
