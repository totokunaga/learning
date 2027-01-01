import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T } from "../../../i18n";
import "./Lesson.css";
import { OveroptimizeStage } from "./OveroptimizeStage";
import { PairStage } from "./PairStage";

export default function RewardModelsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Comparing is easier than scoring" ja="点数をつけるより、比べるほうがやさしい" />
      </h2>
      <p>
        <T
          en={
            <>
              RL needs a reward for every sampled answer, and no team of people can read millions of them. So we train a{" "}
              <Term id="rewardModel">reward model</Term> on a smaller set of human judgments and let it score the rest. But what should people give it? Asked
              for a number from 1 to 10, people are not consistent. Ziegler and others (2019) found that labelers had trouble making fine distinctions that way.
              Asked which of two answers is better, they do much better. That label is a <Term id="pairwiseComparison">pairwise comparison</Term>.
            </>
          }
          ja={
            <>
              強化学習では、サンプリングしたすべての答えに報酬が必要ですが、何百万もの答えを人が読むことはできません。そこで、人の判断をもっと少ない数だけ集めて
              <Term id="rewardModel">報酬モデル</Term>
              を学習させ、残りの採点をまかせます。では、人は何を与えればよいのでしょうか？1から10の数で点数をつけてもらうと、人の判断は一貫しません。Zieglerら（2019年）も、評価者がこの方法で細かな違いをつけるのは難しいと報告しています。一方、2つの答えのどちらがよいかを尋ねると、ずっとうまくいきます。このラベルを
              <Term id="pairwiseComparison">一対比較</Term>
              と呼びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en="In 2017, Paul Christiano and colleagues trained agents in simulated robotics and Atari games this way. People compared pairs of short video clips of the agent, and they gave feedback on less than 1% of its interactions. InstructGPT (2022) asked labelers to rank 4 to 9 answers to each prompt, and each ranking was split into all of its pairs."
          ja="2017年に、Paul Christianoらは、この方法でシミュレーションのロボットやAtariのゲームのエージェントを学習させました。人はエージェントの短い動画を2本ずつ比べ、フィードバックを与えたのはエージェントの行動の1%未満でした。InstructGPT（2022年）では、評価者が1つのプロンプトへの4から9個の答えに順位をつけ、1つの順位づけからすべての組の比較を取り出しました。"
        />
      </p>
      <RealPhotos ids={["phoropter"]} />

      <h2>
        <T en="The Bradley–Terry model" ja="Bradley–Terryモデル" />
      </h2>
      <p>
        <T
          en={
            <>
              How do you turn comparisons into a score? In 1952, Ralph Bradley and Milton Terry gave each item a hidden score and said that the chance of one
              item beating another depends only on the difference. This is the <Term id="bradleyTerry">Bradley–Terry model</Term>, and Ernst Zermelo had used
              the same idea for chess tournaments in 1929. With a <Term id="sigmoid">sigmoid</Term> for that chance, training the reward model{" "}
              <Tex tex="r_\phi" /> means making the preferred answer's score higher than the other's. The model is usually the SFT model with its last layer
              replaced, so that it outputs one number instead of a <Term id="logit">logit</Term> for every token.
            </>
          }
          ja={
            <>
              比較を点数に変えるにはどうすればよいでしょうか？1952年に、Ralph BradleyとMilton
              Terryは、それぞれの項目に隠れた点数があり、ある項目が別の項目に勝つ確率は、その差だけで決まると考えました。これが
              <Term id="bradleyTerry">Bradley–Terryモデル</Term>
              で、1929年にはすでにErnst Zermeloが、同じ考え方をチェスの大会に使っていました。勝つ確率を
              <Term id="sigmoid">シグモイド</Term>
              で表すと、報酬モデル
              <Tex tex="r_\phi" />
              の学習は、選ばれた答えの点数を、もう一方より高くすることになります。報酬モデルは、ふつうSFTのモデルの最後の層を取り替えたもので、トークンごとの
              <Term id="logit">ロジット</Term>
              の代わりに、数を1つだけ出力します。
            </>
          }
        />
      </p>
      <Formula
        tex="\mathcal{L}(\phi) = -\log \sigma\big(r_\phi(x, y_w) - r_\phi(x, y_l)\big)"
        say={{
          en: "The loss is minus the log of the sigmoid of the preferred answer's score minus the other answer's score.",
          ja: "損失は、選ばれた答えの点数からもう一方の点数を引き、そのシグモイドの対数にマイナスをつけたものです。",
        }}
        parts={[
          { tex: "y_w,\\ y_l", means: { en: "the preferred and the rejected answer to prompt x", ja: "プロンプトxへの、選ばれた答えと選ばれなかった答え" } },
          { tex: "\\sigma", means: { en: "the sigmoid, which turns a difference into a chance between 0 and 1", ja: "シグモイド。差を0から1の確率に変える" } },
          { tex: "r_\\phi", means: { en: "the reward model, with parameters ϕ", ja: "パラメータϕを持つ報酬モデル" } },
        ]}
      />
      <p>
        <T
          en="Below, you are the labeler. The scorer is a real Bradley–Terry model, refit after every label. To keep it small, it does not read the text. It sees three features of each answer, picked by hand. A real reward model reads the text and finds its own features."
          ja="下では、あなたが評価者です。スコアラーは本物のBradley–Terryモデルで、ラベルが1つ増えるたびに学習し直します。小さく保つために、スコアラーは文章を読まず、各答えについて、手で選んだ3つの特徴だけを見ます。本物の報酬モデルは文章を読み、特徴を自分で見つけます。"
        />
      </p>
      <Stage
        title={{ en: "Train a reward model from your choices", ja: "あなたの選択から報酬モデルを学習させる" }}
        hint={{
          en: "Label ten pairs the way you really would. Which answer ends up on top, and which feature got the most weight? Then switch to the labeler who likes long answers and add 30 labels. Where does the long wrong answer land?",
          ja: "本当に自分が選ぶとおりに、10組にラベルをつけましょう。いちばん上に来た答えはどれで、いちばん重みが大きい特徴は何でしょうか？次に、長い答えが好きな評価者に切り替えて、ラベルを30個追加します。長くて間違った答えは、どこに来ますか？",
        }}
      >
        <PairStage />
      </Stage>

      <h2>
        <T en="People disagree, and the model learns their habits" ja="人の意見は分かれ、モデルはその癖を学ぶ" />
      </h2>
      <p>
        <T
          en={
            <>
              Labels carry <Term id="labelNoise">label noise</Term>: haste, mistakes, and real differences of taste. InstructGPT's labelers agreed with each
              other on about 73% of comparisons. A reward model cannot be more reliable than the people it copies, and it learns their habits along with
              their judgment. In 2023, Prasann Singhal and colleagues found that the reward gains of <Term id="rlhf">RLHF</Term> in their tests came largely from longer answers,
              and traced the bias back to reward models picking up length in the preference data.
            </>
          }
          ja={
            <>
              ラベルには
              <Term id="labelNoise">ラベルノイズ</Term>
              が含まれます。その原因は、急ぎやうっかり、そして本当の好みの違いです。InstructGPTの評価者どうしが一致したのは、比較の約73%でした。報酬モデルは、まねる相手の人より信頼できるものにはなれません。また、人の判断と一緒に、その癖も学んでしまいます。2023年にPrasann
              Singhalらは、自分たちの実験では、
              <Term id="rlhf">RLHF</Term>
              による報酬の伸びの多くが、答えが長くなったことから来ていると示しました。そして、その偏りの原因は、報酬モデルが選好データの中の長さを拾ったことにあるとつきとめました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              People are slow and costly, so labs also let a model write the comparisons. In Anthropic's Constitutional AI
              (2022), people wrote a list of 16 principles, the constitution, and still labeled helpfulness themselves. To label
              harmlessness, a model read a conversation, one principle, and two answers marked (A) and (B), and the chances it
              gave to A and to B became the label. Training on labels written this way is{" "}
              <Term id="rlaif">RLAIF (reinforcement learning from AI feedback)</Term>. In 2023, Harrison Lee and colleagues at
              Google found RLAIF about as good as RLHF for summaries and for helpful and harmless dialogue. The risk is that the
              judge's habits become the reward. Zheng and others (2023) found that models used as judges tend to prefer the
              answer shown first and the longer answer, and may prefer their own writing. Different people's quirks partly
              cancel out, but one judge model brings the same quirks to every label, and RL will push toward them as it pushed
              toward length.
            </>
          }
          ja={
            <>
              人の判断は時間も費用もかかるので、比較をモデルに書かせることもあります。Anthropicの「Constitutional
              AI」（2022年）では、人が16個の原則のリスト、つまり「憲法（constitution）」を書き、役に立つかどうかのラベルはこれまでどおり人がつけました。一方、害がないかどうかのラベルは、モデルがつけました。モデルに会話と1つの原則、そして（A）と（B）の印をつけた2つの答えを読ませ、AとBにつけた確率をそのままラベルにしたのです。こうして書かれたラベルで学習することを
              <Term id="rlaif">RLAIF（AIのフィードバックによる強化学習）</Term>
              と呼びます。2023年に、GoogleのHarrison Leeらは、要約、役に立つ会話、害のない会話で、RLAIFがRLHFとほぼ同じくらいうまくいくことを示しました。ただし、審判役のモデルの癖が、そのまま報酬になってしまうおそれがあります。Zhengら（2023年）によると、審判役のモデルは、先に示された答えや長い答えを好みやすく、自分が書いた答えを好むこともあります。人の癖は人ごとに違うので、ある程度は打ち消し合います。しかし、1つの審判役のモデルは、すべてのラベルに同じ癖を持ち込むので、強化学習は長さのときと同じように、その癖へと方策を押していきます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Reward hacking and Goodhart's law" ja="報酬ハッキングとグッドハートの法則" />
      </h2>
      <p>
        <T
          en={
            <>
              A reward model is right only on answers like those it was trained on. RL searches hard for whatever scores high, and it finds the flaws. That
              is <Term id="rewardHacking">reward hacking</Term>. The economist Charles Goodhart noticed the same thing about targets in 1975, and Marilyn
              Strathern later put it as <Term id="goodhartsLaw">Goodhart's law</Term>: "When a measure becomes a target, it ceases to be a good measure." In
              2022, Leo Gao, John Schulman, and Jacob Hilton measured it. A large reward model played the part of people, and smaller ones were trained on its
              labels. As a policy optimized a small one, the large one's score first rose and then fell. They called this{" "}
              <Term id="overoptimization">reward over-optimization</Term>.
            </>
          }
          ja={
            <>
              報酬モデルが正しいのは、学習に使った答えに似た答えに対してだけです。強化学習は点数の高いものを懸命に探すので、その欠陥を見つけてしまいます。これが
              <Term id="rewardHacking">報酬ハッキング</Term>
              です。経済学者のチャールズ・グッドハートは、1975年に数値目標について同じことに気づき、のちにマリリン・ストラザーンがそれを
              <Term id="goodhartsLaw">グッドハートの法則</Term>
              として、「ある指標が目標になると、それはよい指標ではなくなる」と言い表しました。2022年に、Leo Gao、John Schulman、Jacob
              Hiltonはこれを測りました。大きな報酬モデルに人の役をさせ、そのラベルで小さな報酬モデルを学習させたのです。方策が小さいほうを最適化していくと、大きいほうの点数は、はじめは上がり、やがて下がりました。彼らはこれを
              <Term id="overoptimization">報酬の過剰最適化</Term>
              と呼びました。
            </>
          }
        />
      </p>
      <p>
        <T
          en="Below is a made-up version with two traits per answer, how helpful and how long. The true quality is highest for helpful answers of normal length. The reward model, like one trained on labels that favored long answers, gives length as much credit as help. A real REINFORCE run optimizes the policy for this reward model, with the KL penalty from the previous page."
          ja="下は、答えに「どれだけ役に立つか」と「どれだけ長いか」の2つの性質だけがある、架空の例です。本当の質がいちばん高いのは、役に立ち、長さがふつうの答えです。報酬モデルは、長い答えをひいきしたラベルで学習したもののように、長さにも、役に立つことと同じだけの点を与えます。本物のREINFORCEで、この報酬モデルの点数が上がるように方策を最適化します。前のページのKLペナルティもつけられます。"
        />
      </p>
      <Stage
        title={{ en: "Optimize a policy for a flawed reward", ja: "欠陥のある報酬で方策を最適化する" }}
        hint={{
          en: "With β = 0, drag the steps to the end. Where does the true quality peak, and what happens to the length after that? Then try β = 0.5 and β = 2. Which one ends with the highest true quality?",
          ja: "β = 0で、ステップを最後まで進めましょう。本当の質の最高点はどこで、そのあと長さはどうなりますか？次に、β = 0.5とβ = 2を試します。学習の終わりに、本当の質がいちばん高いのはどれでしょうか？",
        }}
      >
        <OveroptimizeStage />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="In 2016, OpenAI trained an agent on the boat-racing game CoastRunners, whose score comes from hitting targets along the course. The agent found a lagoon where three targets kept coming back, and circled there again and again. It caught fire, crashed into other boats, and went the wrong way without finishing the course, yet it scored about 20% more on average than human players."
            ja="2016年に、OpenAIはボートレースのゲームCoastRunnersでエージェントを学習させました。このゲームの点数は、コース上の的に当たると増えます。エージェントは、3つの的が繰り返し現れる入り江を見つけ、そこを何度も回りました。その間、ボートは火に包まれ、ほかのボートにぶつかり、逆走して、コースを走り終えることもありませんでした。それでも点数は、平均で人のプレーヤーより約20%高くなりました。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
