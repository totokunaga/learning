import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { BanditStage } from "./BanditStage";
import "./Lesson.css";
import { PushStage } from "./PushStage";

export default function RlLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="A language model is a policy" ja="言語モデルを方策として見る" />
      </h2>
      <p>
        <T
          en={
            <>
              On the <a href="#ml/rl-basics">Reinforcement learning fundamentals</a> page, an <Term id="agent">agent</Term> in a <Term id="state">state</Term> picked
              an action from its <Term id="policy">policy</Term>, got a <Term id="reward">reward</Term>, and tried to make its <Term id="return">return</Term>{" "}
              large. A chat model fits the same picture. The state is the prompt plus the tokens written so far, an action is the next token, and the policy is
              the model's next-token distribution. An answer is a whole sequence of actions, and often the reward comes only once, for the finished answer.
              It may come from a person, from a <a href="#align/reward-models">model trained to score answers</a>, or from a{" "}
              <a href="#align/rlvr">program that checks them</a>.
            </>
          }
          ja={
            <>
              <a href="#ml/rl-basics">強化学習の基礎のページ</a>
              では、
              <Term id="agent">エージェント</Term>
              が、ある
              <Term id="state">状態</Term>
              で
              <Term id="policy">方策</Term>
              に従って行動を選び、
              <Term id="reward">報酬</Term>
              を受け取り、
              <Term id="return">収益</Term>
              を大きくしようとしました。チャットモデルも、同じ枠組みに当てはめられます。状態はプロンプトとそれまでに書いたトークン、行動は次のトークン、方策は次のトークンについてのモデルの分布です。1つの答えは一連の行動で、報酬は、書き終えた答え全体に対して1回だけ与えられることがよくあります。報酬をつけるのは、人のこともあれば、
              <a href="#align/reward-models">答えを採点するように学習したモデル</a>
              や、
              <a href="#align/rlvr">答えを確かめるプログラム</a>
              のこともあります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <Term id="qLearning">Q-learning</Term> kept a table with a value for each state and action. Here there are thousands of possible tokens at every step, and the same state
              almost never comes twice, so no table could hold the values. Instead, we change the policy directly. By the{" "}
              <Term id="chainRuleOfProbability">chain rule of probability</Term>, the chance of a whole answer is the product of its tokens' chances. Its{" "}
              <Term id="logProbability">log-probability</Term> is then the sum of theirs, which is easy to differentiate.
            </>
          }
          ja={
            <>
              <Term id="qLearning">Q学習</Term>
              では、状態と行動の組ごとに値を書いた表を保持していました。しかしここでは、各ステップで何千ものトークンを選べ、同じ状態が2度現れることはほとんどないので、表には収まりません。そこで、方策そのものを直接変えます。
              <Term id="chainRuleOfProbability">確率の連鎖律</Term>
              により、答え全体の確率は、各トークンの確率の積になります。すると、その
              <Term id="logProbability">対数確率</Term>
              は各トークンの対数確率の和になり、微分しやすくなります。
            </>
          }
        />
      </p>
      <RealPhotos ids={["skinner-pigeon"]} />

      <h2>
        <T en="Policy gradient: make what worked more likely" ja="方策勾配：うまくいったことを起こりやすくする" />
      </h2>
      <p>
        <T
          en={
            <>
              A <Term id="policyGradient">policy gradient</Term> method climbs the expected reward directly. The simplest one is{" "}
              <Term id="reinforce">REINFORCE</Term>, published by Ronald Williams in 1992. Sample an answer, score it, then move every parameter along the
              gradient of that answer's log-probability, times its reward. A good answer becomes more likely and a bad one less. Each step uses only one
              sample, but averaged over many samples it points along the true gradient. This holds only for samples drawn from
              the current policy, so REINFORCE is <Term id="onPolicy">on-policy</Term>: after each update, it needs fresh samples.
            </>
          }
          ja={
            <>
              <Term id="policyGradient">方策勾配</Term>
              法は、報酬の期待値を直接大きくしていきます。いちばん単純なのは、1992年にRonald Williamsが発表した
              <Term id="reinforce">REINFORCE</Term>
              です。答えを1つサンプリングして採点し、すべてのパラメータを、その答えの対数確率の勾配に報酬を掛けた向きに動かします。よい答えは起こりやすくなり、悪い答えは起こりにくくなります。1回のステップは1つのサンプルしか使いませんが、多くのサンプルで平均すると、本当の勾配の向きになります。ただし、これが成り立つのは、今の方策からサンプリングした答えだけです。そのためREINFORCEは
              <Term id="onPolicy">オンポリシー</Term>
              の方法で、更新するたびに新しいサンプルが必要になります。
            </>
          }
        />
      </p>
      <Formula
        tex="\nabla_\theta J \approx \big(R - b\big)\, \nabla_\theta \sum_t \log \pi_\theta(y_t \mid x, y_{<t})"
        say={{
          en: "The gradient of the expected reward is estimated by the reward minus a baseline, times the gradient of the sum of the log-probabilities of the answer's tokens.",
          ja: "報酬の期待値の勾配は、報酬からベースラインを引いたものに、答えの各トークンの対数確率の和の勾配を掛けて推定します。",
        }}
        parts={[
          { tex: "x,\\ y", means: { en: "the prompt, and the sampled answer with tokens y₁, y₂, …", ja: "プロンプトと、サンプリングした答え（トークンはy₁, y₂, …）" } },
          { tex: "R", means: { en: "the reward for the whole answer", ja: "答え全体への報酬" } },
          { tex: "b", means: { en: "a baseline, explained below. Williams's plain version uses b = 0", ja: "ベースライン（下で説明）。Williamsのいちばん単純な形ではb = 0" } },
          { tex: "\\pi_\\theta", means: { en: "the policy, here the language model with parameters θ", ja: "方策。ここでは、パラメータθを持つ言語モデル" } },
        ]}
      />
      <p>
        <T
          en="Below is a four-armed bandit like the one on the Reinforcement learning fundamentals page, with new made-up average rewards. This time the agent keeps no table of values. It keeps four preferences, turns them into a policy with a softmax, and learns them with REINFORCE. Each line averages 40 runs."
          ja="下にあるのは、強化学習の基礎のページと同じような、4本のアームの多腕バンディットです。平均の報酬は、新しく決めた架空の値です。今回のエージェントは値の表を保持しません。代わりに4つの「好みの度合い」を保持し、それをソフトマックスで方策に変えて、REINFORCEで学習します。それぞれの線は、40回の試行の平均です。"
        />
      </p>
      <Stage
        title={{ en: "REINFORCE with and without a baseline", ja: "ベースラインありとなしのREINFORCE" }}
        hint={{
          en: "With nothing added to the rewards, which line climbs faster? Then add 10 to every reward. Arm 2 is still the best, so why does the line without a baseline fall? How many runs get stuck on a worse arm?",
          ja: "報酬に何も足さないとき、どちらの線が速く上がりますか？次に、すべての報酬に10を足します。アーム2は今もいちばんよいのに、なぜベースラインなしの線は下がるのでしょうか？悪いアームに固まった試行はいくつありますか？",
        }}
      >
        <BanditStage />
      </Stage>

      <h2>
        <T en="A baseline cuts the noise" ja="ベースラインでばらつきを抑える" />
      </h2>
      <p>
        <T
          en={
            <>
              One sample gives a noisy guess of the gradient. In other words, its <Term id="variance">variance</Term> is high. When every reward is positive, every sampled answer
              is pushed up, and only the size of the push tells good from bad. Subtracting a <Term id="baseline">baseline</Term> <Tex tex="b" />, such as the
              average reward so far, fixes this. <Tex tex="R - b" /> is the <Term id="advantage">advantage</Term>. It is positive when the answer did better
              than expected, and negative when it did worse. Williams showed that a baseline that does not depend on the sampled answer leaves the average step
              unchanged. Later methods differ mostly in how they pick it. <Term id="ppo">PPO</Term> learns a <Term id="valueFunction">value function</Term> for it, and{" "}
              <Term id="grpo">GRPO</Term> uses the
              average reward of several answers to the same prompt, as on the <a href="#align/preference">page about preference optimization</a>.
            </>
          }
          ja={
            <>
              1つのサンプルから推定した勾配は、ばらつき、つまり
              <Term id="variance">分散</Term>
              が大きくなります。報酬がすべて正なら、サンプリングしたどの答えも押し上げられ、よし悪しは押し上げる量の違いでしか表れません。そこで、それまでの報酬の平均などの
              <Term id="baseline">ベースライン</Term>
              <Tex tex="b" />
              を引きます。
              <Tex tex="R - b" />
              を
              <Term id="advantage">アドバンテージ</Term>
              と呼びます。答えが期待よりよければ正、悪ければ負になります。Williamsは、サンプリングした答えによらないベースラインなら、ステップの平均は変わらないことを示しました。このあとに出てくる方法は、おもにこのベースラインの選び方が違います。
              <Term id="ppo">PPO</Term>
              は
              <Term id="valueFunction">価値関数</Term>
              を学習してベースラインにし、
              <Term id="grpo">GRPO</Term>
              は同じプロンプトへのいくつかの答えの平均の報酬を使います。詳しくは
              <a href="#align/preference">選好最適化のページ</a>
              で学びます。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Here is why a baseline adds no bias. The probabilities of all answers always sum to 1, so their gradients sum to 0. On average, the extra term{" "}
                <Tex tex="b \, \nabla_\theta \log \pi_\theta(y)" /> equals <Tex tex="b \sum_y \nabla_\theta \pi_\theta(y) = b \, \nabla_\theta 1 = 0" />. It
                removes noise and nothing else.
              </>
            }
            ja={
              <>
                ベースラインが偏りを生まない理由はこうです。すべての答えの確率の和はいつも1なので、その勾配の和は0です。平均すると、余分な項
                <Tex tex="b \, \nabla_\theta \log \pi_\theta(y)" />
                は
                <Tex tex="b \sum_y \nabla_\theta \pi_\theta(y) = b \, \nabla_\theta 1 = 0" />
                になります。つまり、ベースラインが取り除くのはばらつきだけです。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Stay close to the reference model" ja="参照モデルから離れすぎない" />
      </h2>
      <p>
        <T
          en={
            <>
              A reward is only a stand-in for what we want, and a policy that chases it alone can drift into text that scores well but reads badly. So RL on
              language models subtracts a <Term id="klPenalty">KL penalty</Term> from the reward. It compares the policy with the{" "}
              <Term id="referenceModel">reference model</Term>, a frozen copy of the SFT model. Averaged over the policy's answers, the penalty is β times the{" "}
              <Term id="klDivergence">KL divergence</Term> between the two. Ziegler and others (2019) gave three reasons for it: it acts like a bonus for
              randomness, it keeps the policy where the reward is still valid, and it keeps the text coherent. InstructGPT (2022) used the same reward.
            </>
          }
          ja={
            <>
              報酬は、私たちが望むことの代わりにすぎません。そのため、報酬だけを追う方策は、点数は高いのに読みにくい文章へ流れていくことがあります。そこで、言語モデルの強化学習では、報酬から
              <Term id="klPenalty">KLペナルティ</Term>
              を引きます。KLペナルティは、方策を
              <Term id="referenceModel">参照モデル</Term>
              と比べます。参照モデルとは、SFTのモデルを凍結したコピーです。方策の答えで平均すると、このペナルティは、2つのモデルの間の
              <Term id="klDivergence">KLダイバージェンス</Term>
              のβ倍になります。Zieglerら（2019年）は、その理由を3つ挙げています。ランダムさへのボーナスとして働くこと、報酬が当てになる範囲に方策をとどめること、そして文章のまとまりを保つことです。InstructGPT（2022年）も同じ報酬を使いました。
            </>
          }
        />
      </p>
      <Formula
        tex="R(x, y) = r(x, y) - \beta \log \frac{\pi_\theta(y \mid x)}{\pi_{\text{ref}}(y \mid x)}"
        say={{
          en: "The reward used for training is the score of the answer minus beta times the log of how much more likely the policy finds the answer than the reference model does.",
          ja: "学習に使う報酬は、答えの点数から、方策が参照モデルに比べてその答えを何倍起こりやすいと考えるかの対数に、βを掛けたものを引いた値です。",
        }}
        parts={[
          { tex: "r(x, y)", means: { en: "the score of the answer", ja: "答えの点数" } },
          { tex: "\\pi_{\\text{ref}}", means: { en: "the frozen reference model", ja: "凍結した参照モデル" } },
          { tex: "\\beta", means: { en: "how strongly to stay close. Larger β, smaller moves", ja: "どれだけ近くにとどまるか。βが大きいほど、動きは小さい" } },
        ]}
      />
      <p>
        <T
          en="Below, the tiny chat model after only a little SFT is both the reference and the starting policy. It is still unsure of some colors, so its samples vary. You give the reward. To keep the toy steady, each update moves the weights a fixed small distance times the size of R(x, y) above, and it uses one sample, where real training averages many."
          ja="下では、少しだけSFTをした小さなチャットモデルが、参照モデルであり、方策の出発点でもあります。まだいくつかの色に自信がないので、サンプルは毎回変わります。報酬をつけるのはあなたです。この例では、動きを安定させるために、更新のたびに、決まった小さな距離に上のR(x, y)の大きさを掛けた分だけ重みを動かし、1つのサンプルだけを使います。本物の学習では、多くのサンプルを平均します。"
        />
      </p>
      <Stage
        title={{ en: "Make one sampled answer more likely", ja: "サンプリングした答えを起こりやすくする" }}
        hint={{
          en: "Sample an answer, give it +1, and push five updates. Which words gained, and which colors lost? Reset, choose β = 0.5, and push the same answer ten times. Where does it stop, and why?",
          ja: "答えをサンプリングし、+1をつけて、5回更新しましょう。確率が増えたのはどの単語で、減ったのはどの色でしょうか？元に戻してβ = 0.5を選び、同じ答えを10回更新します。どこで止まりますか？それはなぜでしょうか？",
        }}
      >
        <PushStage />
      </Stage>
    </MotionConfig>
  );
}
