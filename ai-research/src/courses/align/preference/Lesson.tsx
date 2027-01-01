import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import { DpoStage } from "./DpoStage";
import { GrpoStage } from "./GrpoStage";
import "./Lesson.css";
import { MethodsStage } from "./MethodsStage";

export default function PreferenceLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="The RLHF pipeline and PPO" ja="RLHFの流れとPPO" />
      </h2>
      <p>
        <T
          en={
            <>
              InstructGPT (2022) put three earlier pages of this phase together into <Term id="rlhf">RLHF (reinforcement learning from human feedback)</Term>. First came{" "}
              <a href="#align/sft">SFT</a> on about 13,000 prompts with written answers. Second, a <Term id="rewardModel">reward model</Term> was trained on
              rankings for about 33,000 prompts. Third, RL ran on about 31,000 prompts, with that reward model giving the reward and a{" "}
              <Term id="klPenalty">KL penalty</Term> to the SFT model. People preferred the answers of the 1.3-billion-parameter result to those of the 175-billion-parameter GPT-3.
            </>
          }
          ja={
            <>
              InstructGPT（2022年）は、このフェーズでこれまでに見た3つのページの内容を組み合わせて、
              <Term id="rlhf">RLHF（人のフィードバックによる強化学習）</Term>
              にまとめました。その手順は3段階です。まず、書かれた答えのある約13,000件のプロンプトで
              <a href="#align/sft">SFT</a>
              を行います。次に、約33,000件のプロンプトへの順位づけで
              <Term id="rewardModel">報酬モデル</Term>
              を学習します。最後に、約31,000件のプロンプトで、その報酬モデルの点数を報酬にして強化学習を行います。このとき、SFTのモデルへの
              <Term id="klPenalty">KLペナルティ</Term>
              をつけます。人は、こうしてできた13億パラメータのモデルの答えを、1750億パラメータのGPT-3の答えより好みました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The RL step was <Term id="ppo">PPO (proximal policy optimization)</Term>, from John Schulman and others in 2017. Sampling answers is expensive,
              so PPO reuses each batch for several updates. The danger is that the policy drifts far from the one that drew the samples. PPO watches the{" "}
              <Term id="probabilityRatio">probability ratio</Term> of each token and stops rewarding changes beyond a small range. For its baseline, it trains a{" "}
              <Term id="critic">critic</Term>, a second model that estimates the reward still to come at every token.
            </>
          }
          ja={
            <>
              強化学習の段階で使ったのは、2017年にJohn Schulmanらが発表した
              <Term id="ppo">PPO（近接方策最適化）</Term>
              です。答えのサンプリングは高くつくので、PPOは1つのバッチを何回かの更新に使い回します。そのとき心配なのは、方策が、サンプルを生成したときの方策から大きく離れてしまうことです。そこでPPOは、トークンごとの
              <Term id="probabilityRatio">確率比</Term>
              を見て、小さな範囲を超える変化には報酬を与えません。ベースラインには、各トークンでこの先に得られる報酬を推定する2つ目のモデル、
              <Term id="critic">クリティック</Term>
              を学習させて使います。
            </>
          }
        />
      </p>
      <Formula
        tex="L = \mathbb{E}_t\Big[\min\big(\rho_t A_t,\ \operatorname{clip}(\rho_t,\, 1-\epsilon,\, 1+\epsilon)\, A_t\big)\Big]"
        say={{
          en: "PPO maximizes, over tokens, the smaller of two things: the ratio times the advantage, and the ratio clipped to between one minus epsilon and one plus epsilon, times the advantage.",
          ja: "PPOは、トークンについて、2つのうち小さいほうを最大化します。確率比にアドバンテージを掛けたものと、確率比を1 − εから1 + εの範囲にクリップしてからアドバンテージを掛けたものです。",
        }}
        parts={[
          { tex: "\\rho_t", means: { en: "the probability ratio of token t, π_new / π_old", ja: "トークンtの確率比 π_new / π_old" } },
          { tex: "A_t", means: { en: "the advantage of token t, from the reward and the critic", ja: "トークンtのアドバンテージ。報酬とクリティックから求める" } },
          { tex: "\\epsilon", means: { en: "the allowed range, such as 0.2 in the PPO paper", ja: "許す範囲。PPOの論文では0.2など" } },
        ]}
      />
      <p>
        <T
          en="PPO's critic is usually as large as the policy, so RLHF with PPO holds four big models at once. The stage below counts the memory each method needs, with 16 bytes for each trained parameter and 2 for each frozen one, as on the page about PEFT."
          ja="PPOのクリティックは、ふつう方策と同じくらい大きいので、PPOによるRLHFでは4つの大きなモデルを同時にメモリに保持することになります。下のステージでは、PEFTのページと同じく、学習するパラメータを1つ16バイト、凍結するパラメータを1つ2バイトとして、それぞれの方法に必要なメモリを数えます。"
        />
      </p>
      <Stage
        title={{ en: "What each method keeps in memory", ja: "それぞれの方法がメモリに保持するもの" }}
        hint={{
          en: "Set 7 billion parameters and compare the three methods. Which one never samples while training? Which models does GRPO drop, and what does it cost when the answers are checked by a program?",
          ja: "パラメータを70億にして、3つの方法を比べましょう。学習中に一度もサンプリングしないのはどれでしょうか？GRPOはどのモデルを使わず、答えをプログラムで確かめるときには、どれだけのメモリで済むでしょうか？",
        }}
      >
        <MethodsStage />
      </Stage>
      <RealPhotos ids={["taste-test"]} />

      <h2>
        <T en="DPO: preferences without a reward model" ja="DPO：報酬モデルなしで選好から学ぶ" />
      </h2>
      <p>
        <T
          en={
            <>
              In 2023, Rafael Rafailov and colleagues noticed that the best policy for "reward minus a KL penalty" can be written as an exact formula. It is the reference
              model's distribution, reweighted by the exponential of the reward divided by β. Turned around, any policy defines a reward, β times{" "}
              <Tex tex="\log \pi_\theta / \pi_{\text{ref}}" />, called its <Term id="implicitReward">implicit reward</Term>. Put that into the{" "}
              <Term id="bradleyTerry">Bradley–Terry</Term> loss, and you can train the policy on preference pairs directly. That is{" "}
              <Term id="dpo">DPO (direct preference optimization)</Term>. It needs no reward model, no critic, and no sampling.
            </>
          }
          ja={
            <>
              2023年に、Rafael Rafailovらは、「報酬 − KLペナルティ」を最大にする最善の方策が、式の形で直接書けることに気づきました。それは、参照モデルの分布に、報酬をβで割った値の指数を掛けて重みづけし直したものです。逆に見ると、どんな方策も報酬を1つ決めます。
              <Tex tex="\log \pi_\theta / \pi_{\text{ref}}" />
              にβを掛けたもので、これを
              <Term id="implicitReward">暗黙の報酬</Term>
              と呼びます。この報酬を
              <Term id="bradleyTerry">Bradley–Terry</Term>
              の損失に入れると、選好の組で方策を直接学習できます。これが
              <Term id="dpo">DPO（直接選好最適化）</Term>
              です。報酬モデルもクリティックもサンプリングもいりません。
            </>
          }
        />
      </p>
      <Formula
        tex="\mathcal{L}_{\text{DPO}} = -\log \sigma\Big(\beta \log \frac{\pi_\theta(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \beta \log \frac{\pi_\theta(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\Big)"
        say={{
          en: "The DPO loss is minus the log of the sigmoid of the chosen answer's implicit reward minus the rejected answer's implicit reward.",
          ja: "DPOの損失は、選ばれた答えの暗黙の報酬から選ばれなかった答えの暗黙の報酬を引き、そのシグモイドの対数にマイナスをつけたものです。",
        }}
        parts={[
          { tex: "y_w,\\ y_l", means: { en: "the chosen and the rejected answer", ja: "選ばれた答えと、選ばれなかった答え" } },
          { tex: "\\beta", means: { en: "the strength of the KL penalty that DPO stands in for", ja: "DPOが代わりを務めるKLペナルティの強さ" } },
          { tex: "\\pi_{\\text{ref}}", means: { en: "the frozen reference, usually the SFT model", ja: "凍結した参照モデル。ふつうはSFTのモデル" } },
        ]}
      />
      <p>
        <T
          en="Below, the tiny chat model is the policy and its frozen copy is the reference. The pair is one answer with the right color, chosen, and one with the wrong color the model likes most, rejected. Each button press takes one DPO step on the model's weights. As on the page about reinforcement learning, the step has a fixed length, here scaled by how hard the pair still pushes."
          ja="下では、小さなチャットモデルが方策で、それを凍結したコピーが参照モデルです。組は、正しい色の答え（選ばれた答え）と、モデルがいちばん好む間違った色の答え（選ばれなかった答え）です。ボタンを押すたびに、モデルの重みにDPOの1ステップを行います。強化学習のページと同じく、1ステップで動く距離は決まっていて、ここではその組が押す強さに応じて縮みます。"
        />
      </p>
      <Stage
        title={{ en: "DPO on one pair", ja: "1つの組でのDPO" }}
        hint={{
          en: "Take five steps at β = 0.5. Which answer moved more, the chosen or the rejected? Reset and try β = 0.1 and β = 1. How does β change how fast the loss falls and when the push fades?",
          ja: "β = 0.5で5ステップ進めましょう。大きく動いたのは、選ばれた答えと選ばれなかった答えのどちらでしょうか？元に戻して、β = 0.1とβ = 1も試します。βによって、損失の下がる速さと、押す力が弱まるタイミングはどう変わりますか？",
        }}
      >
        <DpoStage />
      </Stage>

      <h2>
        <T en="GRPO: let the group be the baseline" ja="GRPO：グループをベースラインにする" />
      </h2>
      <p>
        <T
          en={
            <>
              In 2024, DeepSeekMath introduced <Term id="grpo">GRPO (group relative policy optimization)</Term>. It keeps PPO's clipping and adds the KL
              penalty to the loss, but it drops the critic. For each prompt it samples a group of answers, 64 in that paper, and scores them. Each answer's
              advantage is its reward compared with its whole group, itself included, <Tex tex="\hat{A}_i = (r_i - \operatorname{mean}(r)) / \operatorname{std}(r)" />.
              DeepSeek-R1 (2025) trained its reasoning with GRPO. Below, a program gives the reward: 1 if the answer starts with the right color. To keep
              the toy simple, its update leaves out the clipping and the KL term.
            </>
          }
          ja={
            <>
              2024年に、DeepSeekMathは
              <Term id="grpo">GRPO（グループ相対方策最適化）</Term>
              を発表しました。PPOのクリッピングはそのまま受け継ぎ、KLペナルティを損失に加えますが、クリティックは使いません。プロンプトごとに答えのグループ（その論文では64個）をサンプリングして採点し、各答えのアドバンテージを、自分も含めたグループ全体と比べた報酬
              <Tex tex="\hat{A}_i = (r_i - \operatorname{mean}(r)) / \operatorname{std}(r)" />
              とします。DeepSeek-R1（2025年）は、GRPOで推論の力を学習しました。下では、プログラムが報酬を与えます。答えが正しい色で始まれば1です。例を簡単にするため、ここでの更新ではクリッピングとKLの項を省いています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A group's rewards become advantages", ja: "グループの報酬がアドバンテージになる" }}
        hint={{
          en: "Sample a group of 8 and read each advantage. Update, sample again, and repeat until the chance of the right color passes 90%. Then try groups of 4. What happens when all four answers are right?",
          ja: "8個のグループをサンプリングして、それぞれのアドバンテージを読みましょう。更新してはサンプリングし直し、正しい色の確率が90%を超えるまで続けます。次に、4個のグループを試します。4つとも正しかったら、何が起きるでしょうか？",
        }}
      >
        <GrpoStage />
      </Stage>

      <h2>
        <T en="Choosing a method" ja="方法を選ぶ" />
      </h2>
      <p>
        <T
          en={
            <>
              The first difference is where the answers come from. PPO and GRPO are <Term id="onPolicy">on-policy</Term>: they
              train on answers that the current policy just wrote. Each batch is reused for only a few updates, and the clipping
              keeps the policy close to the one that wrote it. So they can find answers better than any in the data, and they fix
              the mistakes the policy makes now. DPO is <Term id="offPolicy">off-policy</Term>: its pairs were written earlier,
              often by other models, and it never samples. That makes it cheap and stable, but the pairs may be text that the
              policy would rarely write, and the further the policy moves, the less they say about its own answers. Teams close
              part of the gap by running DPO in rounds and labeling new pairs sampled from the latest model each time, as Llama 3
              did.
            </>
          }
          ja={
            <>
              1つ目の違いは、答えがどこから来るかです。PPOとGRPOは
              <Term id="onPolicy">オンポリシー</Term>
              で、今の方策が書いたばかりの答えで学習します。1つのバッチを使い回すのは数回の更新だけで、そのあいだもクリッピングが、方策をそのバッチを書いたときの方策の近くにとどめます。そのため、データにあるどの答えよりもよい答えを見つけられ、方策が今まさにしている間違いを直せます。一方、DPOは
              <Term id="offPolicy">オフポリシー</Term>
              です。組は前もって、多くの場合は別のモデルが書いたもので、学習中にサンプリングはしません。そのため安く安定していますが、組の中身は方策自身がめったに書かない文章かもしれません。しかも、方策が動くほど、組は方策自身の答えについて多くを教えてくれなくなります。そこで、Llama
              3のように、最新のモデルから新しい組をサンプリングしてはラベルをつけ、DPOを何回かに分けて行うと、この差の一部を埋められます。
            </>
          }
        />
      </p>
      <p>
        <T
          en="DPO can also make even the chosen answers less likely, as long as the rejected ones fall faster (Pal and others, 2024). PPO is the most expensive method and has the most settings to tune. GRPO saves the critic but needs many samples per prompt, and it fits rewards that a program can check. In 2024, Xu and others found that a well-tuned PPO beat DPO on every test they tried, including dialogue and code."
          ja="また、DPOは、選ばれなかった答えがより速く下がりさえすれば、選ばれた答えまで起こりにくくしてしまうことがあります（Palら、2024年）。PPOはいちばん高くつき、調整する設定もいちばん多い方法です。GRPOはクリティックを省けますが、プロンプトごとに多くのサンプルが必要で、プログラムで確かめられる報酬に向いています。2024年にXuらは、よく調整したPPOが、会話やコードを含め、試したすべてのテストでDPOを上回ったと報告しました。"
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en="In practice, labs mix them. Zephyr-7B (2023) used SFT and then DPO on AI-written preferences, and beat Llama 2 Chat 70B on the MT-Bench chat benchmark. Llama 3 (2024) chose DPO over PPO because it needed less compute and did better on instruction-following tests. Tülu 3 (2024) used SFT, then DPO, then RL with checkable rewards."
            ja="実際には、各研究所はこれらを組み合わせて使っています。Zephyr-7B（2023年）は、SFTのあと、AIが書いた選好でDPOを行い、MT-Benchという会話のベンチマークでLlama 2 Chat 70Bを上回りました。Llama 3（2024年）は、計算が少なくて済み、指示に従うテストの成績もよかったことから、PPOではなくDPOを選びました。Tülu 3（2024年）は、SFT、DPO、そして確かめられる報酬での強化学習の順に行いました。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
