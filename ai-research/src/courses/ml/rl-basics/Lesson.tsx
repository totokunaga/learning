import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../../components/RealPhotos";
import { Callout, Stage, Term } from "../../../components/ui";
import { Formula, Tex } from "../../../components/viz";
import { T, type Bi } from "../../../i18n";
import { Machines } from "./Machines";
import { Maze } from "./Maze";
import "./Lesson.css";

/** The same words for the maze below and for a chat model. */
const SAME_WORDS: readonly { word: Bi; maze: Bi; chat: Bi }[] = [
  { word: { en: "State", ja: "状態" }, maze: { en: "The square it stands on", ja: "今いるマス" }, chat: { en: "The prompt and the words written so far", ja: "プロンプトと、ここまでに書いた言葉" } },
  { word: { en: "Action", ja: "行動" }, maze: { en: "Up, right, down, or left", ja: "上、右、下、左" }, chat: { en: "The next word", ja: "次の単語" } },
  { word: { en: "Reward", ja: "報酬" }, maze: { en: "+1 at the goal, −1 at the pit", ja: "ゴールで+1、穴で−1" }, chat: { en: "A score for the finished answer", ja: "書き終えた答えへの点数" } },
];

export default function RlBasicsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Only a score, no right answers" ja="正解はなく、点数だけがある" />
      </h2>
      <p>
        <T
          en={
            <>
              Nobody can write down the right move for every position in chess, or the one right answer to "write me a poem".
              So there are no <Term id="label">labels</Term> to learn from. But you can say how well it went: the game was won,
              or people liked the poem. Reinforcement learning (RL) learns from such scores by trying things.
            </>
          }
          ja={
            <>
              チェスのあらゆる局面で正しい手を書き出すことは、だれにもできません。「詩を書いて」という頼みにも、ただ1つの正解はありません。つまり、学ぶための
              <Term id="label">ラベル</Term>
              がないのです。それでも、結果がどれだけよかったかは言えます。勝負に勝った、詩を気に入ってもらえた、といったことです。強化学習（RL）では、実際に試してみて、このような点数から学びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The learner is called the <Term id="agent">agent</Term>, and everything it deals with is the{" "}
              <Term id="environment">environment</Term>. Time runs in steps. The agent sees the current{" "}
              <Term id="state">state</Term> and picks an action. The environment answers with a new state and a{" "}
              <Term id="reward">reward</Term>, a single number. The rule that picks the action is the{" "}
              <Term id="policy">policy</Term>, and learning means improving it. The same words fit a maze and a chat model.
            </>
          }
          ja={
            <>
              学ぶ側を
              <Term id="agent">エージェント</Term>
              、エージェントが相手にするものすべてを
              <Term id="environment">環境</Term>
              と呼びます。時間は1ステップずつ進みます。エージェントは今の
              <Term id="state">状態</Term>
              を見て、行動を1つ選びます。すると、環境は新しい状態と、
              <Term id="reward">報酬</Term>
              という1つの数を返します。行動を選ぶ規則が
              <Term id="policy">方策</Term>
              で、これをよくしていくことが学習です。同じ言葉で、迷路も、チャットモデルも説明できます。
            </>
          }
        />
      </p>
      <div className="rl-table-scroll">
        <table className="rl-table">
          <thead>
            <tr>
              <th />
              <th scope="col">
                <T en="Agent in a maze" ja="迷路のエージェント" />
              </th>
              <th scope="col">
                <T en="Chat model" ja="チャットモデル" />
              </th>
            </tr>
          </thead>
          <tbody>
            {SAME_WORDS.map((r) => (
              <tr key={r.word.en}>
                <th scope="row">
                  <T {...r.word} />
                </th>
                <td>
                  <T {...r.maze} />
                </td>
                <td>
                  <T {...r.chat} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>
        <T en="Try something new, or use what works?" ja="新しいことを試すか、うまくいく方法を使うか" />
      </h2>
      <p>
        <T
          en={
            <>
              Start with the smallest case: one state and a few actions. Think of a row of slot machines, once nicknamed
              one-armed bandits. Each pays with its own hidden probability. Pull only the machine that looks best, and you
              may never find a better one. Keep trying all of them, and you waste pulls on bad ones. This is the choice
              between <Term id="exploration">exploration and exploitation</Term>, and the puzzle is known as the multi-armed
              bandit problem.
            </>
          }
          ja={
            <>
              いちばん小さな場面から始めましょう。状態は1つで、行動がいくつかあるだけです。かつて「片腕の盗賊」というあだ名で呼ばれた、スロットマシンの列を思い浮かべてください。どの台も、決まった確率でコインを出しますが、その確率は見えません。いちばんよさそうな台ばかり引くと、もっとよい台に気づかないままかもしれません。反対に、すべての台を試し続けると、悪い台に回数を無駄に使います。これが
              <Term id="exploration">探索と活用</Term>
              のどちらを選ぶかという問題で、この場面設定は多腕バンディット問題と呼ばれています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A simple policy called epsilon-greedy mixes the two. With a small probability <Tex tex="\varepsilon" />{" "}
              (epsilon), pull a machine at random. Otherwise pull the one with the best average so far.
            </>
          }
          ja={
            <>
              ε貪欲法という単純な方策は、この2つを混ぜます。小さな確率
              <Tex tex="\varepsilon" />
              （イプシロン）で、ランダムに選んだ台を引きます。それ以外のときは、これまでの平均がいちばんよい台を引きます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["slot-machines"]} />
      <Stage
        title={{ en: "Four machines, thirty pulls", ja: "4台の機械と、30回のチャンス" }}
        hint={{
          en: "Spend your 30 pulls and win as many coins as you can. Then let the agent play the same machines. Did it beat you? Below, look for the ε that earns the most over 300 pulls. Why is 0 a bad choice?",
          ja: "30回引いて、できるだけ多くのコインを集めましょう。次に、同じ台をエージェントに引かせます。エージェントのほうが多く集めたでしょうか？そのあと下のグラフで、300回引いたときにいちばん多く集まるεを探します。0がよくないのは、なぜでしょうか？",
        }}
      >
        <Machines />
      </Stage>

      <h2>
        <T en="When the reward comes late" ja="報酬があとから来るとき" />
      </h2>
      <p>
        <T
          en={
            <>
              In a maze or a game, most moves earn nothing. The reward comes at the end, so which earlier move deserves the
              credit? RL answers by looking at the <Term id="return">return</Term>: all the rewards from now on, added up,
              with later ones counting a little less. The number that shrinks them is the discount{" "}
              <Tex tex="\gamma" /> (gamma), just below 1.
            </>
          }
          ja={
            <>
              迷路やゲームでは、ほとんどの動きに報酬がありません。報酬が来るのは最後です。では、それまでのどの動きが、結果に貢献したのでしょうか？そこで強化学習では、
              <Term id="return">収益</Term>
              に注目します。収益とは、今から先のすべての報酬を足し合わせたもので、遠い先の報酬ほど少し小さく数えます。小さくするために掛ける数が割引率
              <Tex tex="\gamma" />
              （ガンマ）で、1より少し小さい値にします。
            </>
          }
        />
      </p>
      <Formula
        tex="G_t = r_{t+1} + \gamma\, r_{t+2} + \gamma^2\, r_{t+3} + \cdots"
        say={{
          en: "The return is the next reward, plus γ times the one after it, plus γ squared times the one after that, and so on.",
          ja: "収益は、次の報酬に、その次の報酬のγ倍を足し、さらに次の報酬のγの2乗倍を足し、と続けた合計です。",
        }}
        parts={[
          { tex: "G_t", means: { en: "the return from time step t", ja: "時刻tからの収益" } },
          { tex: "r_{t+1}", means: { en: "the reward for the action taken at step t", ja: "時刻tの行動に対する報酬" } },
          { tex: "\\gamma", means: { en: "the discount, from 0 to 1. When γ is 0.9, a reward of 1 on the 8th move from now is worth 0.9⁷ = 0.48 now", ja: "0から1までの割引率。γが0.9なら、今から8手目でもらう報酬1の、今の価値は 0.9⁷ = 0.48", } },
        ]}
      />
      <p>
        <T
          en={
            <>
              The return you can expect from a state is its value, and a <Term id="valueFunction">value function</Term> gives
              that number for every state or every action. With it, choosing is easy. Take the action with the highest value.{" "}
              <Term id="qLearning">Q-learning</Term>, from 1989, learns the values one move at a time. The trick is that a good
              square makes the squares next to it good.
            </>
          }
          ja={
            <>
              ある状態から期待できる収益を、その状態の価値と呼びます。そして、すべての状態や行動の価値を教えてくれるものが
              <Term id="valueFunction">価値関数</Term>
              です。価値がわかれば、選ぶのは簡単で、価値がいちばん高い行動を取ればよいのです。1989年に提案された
              <Term id="qLearning">Q学習</Term>
              では、1回動くたびに、価値を少しずつ学びます。鍵になるのは、よいマスがあれば、その隣のマスもよいマスになる、という考え方です。
            </>
          }
        />
      </p>
      <Formula
        tex="Q(s, a) \leftarrow Q(s, a) + \alpha \bigl[\, r + \gamma \max_{a'} Q(s', a') - Q(s, a) \,\bigr]"
        say={{
          en: "After each move, shift the old value part of the way toward a better guess: the reward you just got, plus the discounted value of the best action in the new state.",
          ja: "1回動くたびに、古い価値を、よりよい見積もりの方へ少し動かします。見積もりは、今もらった報酬に、新しい状態での最良の行動の価値を割り引いて足したものです。",
        }}
        parts={[
          { tex: "Q(s, a)", means: { en: "the value of action a in state s", ja: "状態sで行動aを取ることの価値" } },
          { tex: "\\alpha", means: { en: "the learning rate, 0.5 in the demo", ja: "学習率。デモでは0.5" } },
          { tex: "r,\\ s'", means: { en: "the reward and the new state after the move", ja: "動いたあとの報酬と新しい状態" } },
        ]}
      />
      <Stage
        title={{ en: "Watch value spread from the goal", ja: "ゴールから価値が広がるようすを見る" }}
        hint={{
          en: "Each square has four parts, one per move. Blue is a good move, orange a bad one. Run one episode, from the start to an end. Which squares changed? Run more, and see how far the blue reaches. Then click squares to build a wall across the dotted path. How long does the agent need to find another way?",
          ja: "それぞれのマスは、4つの動きに対応する4つの部分に分かれています。青はよい動き、オレンジは悪い動きです。開始からどちらかの終わりまでが、1エピソードです。まず1エピソードだけ動かしてみましょう。どのマスが変わったでしょうか？さらに続けて、青がどこまで広がるかを見ます。次に、マスをクリックして、点線の道をふさぐ壁を作ってください。別の道を見つけるまでに、どれくらいかかるでしょうか？",
        }}
      >
        <Maze />
      </Stage>
      <p>
        <T
          en={
            <>
              Once the values stop changing, each one agrees with its neighbors. The value of a move equals its reward plus
              γ times the value of the best move from the square it leads to. This is the{" "}
              <Term id="bellmanEquation">Bellman equation</Term>, named after the mathematician Richard Bellman, and every
              Q-learning update nudges one entry toward it. With γ = 0.9, the move into the goal is worth 1, the move just
              before it 0.9 × 1 = 0.9, the one before that 0.81, and so on. That is the fading blue you saw spread from the
              goal.
            </>
          }
          ja={
            <>
              価値が変わらなくなると、どの値も隣のマスの値とつじつまが合うようになります。ある動きの価値は、その報酬に、移った先のマスでの最良の動きの価値をγ倍して足したものに等しくなるのです。この関係を
              <Term id="bellmanEquation">ベルマン方程式</Term>
              と呼びます。名前は数学者Richard
              Bellmanにちなみます。Q学習の1回の更新は、表の1か所をこの関係に少しずつ近づけます。γ =
              0.9なら、ゴールに入る動きの価値は1、その1つ前の動きは 0.9 × 1 = 0.9、さらにその前は0.81と続きます。ゴールから広がっていった、だんだん薄くなる青は、この値です。
            </>
          }
        />
      </p>

      <h2>
        <T en="From tables to neural networks" ja="表からニューラルネットワークへ" />
      </h2>
      <p>
        <T
          en={
            <>
              This maze has 24 squares, so the values fit in a table. A game screen or a conversation has far more states than
              any table can hold. A <Term id="neuralNetwork">neural network</Term> takes its place and computes the values
              instead. In 2015, a network trained with Q-learning played 49 Atari games from nothing but the pixels and the
              score, at a level the authors compared to a professional human tester.
            </>
          }
          ja={
            <>
              この迷路には24マスしかないので、価値は表に収まります。しかし、ゲームの画面や会話の状態は、とても表には収まらないほどたくさんあります。そこで、表の代わりに
              <Term id="neuralNetwork">ニューラルネットワーク</Term>
              で価値を計算します。2015年には、Q学習で学習したネットワークが、画素と得点だけを手がかりに、49種類のAtariのゲームをプレイしました。論文の著者たちは、その腕前を、プロのゲームテスターに匹敵すると述べています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              That network leaned on one more property of Q-learning. Its target uses the best next move, whatever the agent
              really does next, even a random move while it explores. So it learns the values of the greedy policy from
              actions that another policy chose. That makes it <Term id="offPolicy">off-policy</Term>, so it can learn from
              old moves, random ones, or another player's. The Atari network kept its past moves in a memory and trained on
              random samples of them, which only an off-policy method can do. An <Term id="onPolicy">on-policy</Term> method
              learns only from actions its current policy chose, so each time the policy changes, it needs fresh data.
            </>
          }
          ja={
            <>
              このネットワークは、Q学習のもう1つの性質にも頼っていました。Q学習の見積もりは、エージェントが次に実際に取る動きではなく、最良の次の動きを使います。探索のためにランダムに動いたときも同じです。そのため、別の方策が選んだ行動から、いちばんよい行動だけを選ぶ方策の価値を学べます。このような学び方を
              <Term id="offPolicy">オフポリシー</Term>
              と呼び、古い動きやランダムな動き、ほかのプレイヤーの動きからも学べます。実際、Atariのネットワークは過去の動きをメモリに保存し、そこからランダムに取り出したものを使って学習しました。これは、オフポリシーの方法でなければできません。一方、
              <Term id="onPolicy">オンポリシー</Term>
              の方法は、いまの方策が選んだ行動からしか学べないので、方策が変わるたびに新しいデータが必要です。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                For a chat model, the action is one word out of tens of thousands or more, so it is easier to skip the values and improve
                the policy itself. The model already gives a probability to every next word, so it is the policy. Raise the
                probability of the words in answers that scored well, and lower it for the words in answers that scored badly. That idea is the{" "}
                <Term id="policyGradient">policy gradient</Term>. It is on-policy, because the answers it learns from must come from the model being trained, and{" "}
                <a href="#align/rl">phase 6</a> builds on it.
              </>
            }
            ja={
              <>
                チャットモデルの行動は、数万個以上の候補から単語を1つ選ぶことです。そのため、価値を求めるよりも、方策そのものを直接よくするほうが簡単です。モデルはすでに、次に来るすべての単語に確率を与えているので、モデル自体が方策だといえます。そこで、点数の高い答えに出てきた単語の確率を上げ、点数の低い答えに出てきた単語の確率を下げます。この考え方を
                <Term id="policyGradient">方策勾配</Term>
                と呼びます。学習に使う答えは、いま学習しているモデル自身が書いたものでなければならないので、方策勾配はオンポリシーの方法です。詳しくは
                <a href="#align/rl">フェーズ6</a>
                で学びます。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["rich-sutton"]} title={{ en: "One of the people behind these ideas", ja: "この考え方を築いた1人" }} />
    </MotionConfig>
  );
}
