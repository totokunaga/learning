import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist"],
    question: {
      en: "Why does subtracting a baseline from the reward leave the policy gradient unbiased?",
      ja: "報酬からベースラインを引いても、方策勾配に偏りが生じないのはなぜですか？",
    },
    short: {
      en: "Because the gradient of log π has an expected value of zero, so a baseline that does not depend on the sampled action adds nothing on average. It only cancels the part of each reward that every action shares, which cuts the variance.",
      ja: "log πの勾配の期待値は0なので、サンプリングした行動によらないベースラインは、平均すると何も足さないからです。消えるのは、どの行動にも共通する報酬の部分だけで、そのぶん分散が下がります。",
    },
    answer: {
      en: "Write the expected extra term as a sum over actions: Σ π(a) · b · ∇log π(a) = b · Σ ∇π(a) = b · ∇Σ π(a) = b · ∇1 = 0. The step uses π(a)∇log π(a) = ∇π(a), and the last equality holds because the probabilities always sum to 1.\n\nThe proof needs b to be fixed before the action is drawn. It may depend on the state or prompt, as a value function does in PPO or the group mean does in GRPO, but not on the action itself. GRPO's group mean includes the answer's own reward. That part does not tilt the direction, it only shrinks each step by (G − 1)/G for a group of G, and RLOO (2024) avoids it by leaving that answer out of the average.",
      ja: "余分な項の期待値を、行動についての和として書きます。Σ π(a) · b · ∇log π(a) = b · Σ ∇π(a) = b · ∇Σ π(a) = b · ∇1 = 0です。途中でπ(a)∇log π(a) = ∇π(a)を使い、最後の等号は、確率の和がいつも1であることから成り立ちます。\n\nこの証明では、bが行動を選ぶ前に決まっている必要があります。PPOの価値関数やGRPOのグループ平均のように、状態やプロンプトに依存するのはかまいませんが、行動そのものに依存してはいけません。GRPOのグループ平均には、その答え自身の報酬も入っています。この部分は更新の向きを変えず、G個のグループならステップを（G − 1）/G倍に縮めるだけです。RLOO（2024年）は、平均からその答えを除くことでこれを避けています。",
    },
  },
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "The reward comes once, for the whole answer. How does REINFORCE decide which tokens to credit, and what goes wrong?",
      ja: "報酬は、答え全体に対して1回だけ与えられます。REINFORCEは、どのトークンの手柄にするかをどう決めますか？また、何が問題になりますか？",
    },
    short: {
      en: "It gives every token of the answer the same advantage, so all of them are pushed up or down together. Good tokens in a bad answer get punished too, and only many samples average out which tokens really mattered.",
      ja: "答えのすべてのトークンに同じアドバンテージをつけるので、どのトークンも、まとめて押し上げられるか押し下げられます。悪い答えの中のよいトークンも罰せられ、どのトークンが本当に効いたのかは、たくさんのサンプルを平均して初めてわかります。",
    },
    answer: {
      en: "This is the credit assignment problem. With a sequence-level reward, the gradient for every token is the same advantage times that token's own gradient of log-probability. Over many samples, tokens that tend to appear in better answers rise, but each single update is noisy, and the noise grows with the length of the answer.\n\nRemedies trade cost for precision. A learned value function, as in PPO, estimates the expected reward after each prefix, so each token gets its own advantage, at the price of training a second large model. Group methods such as GRPO skip the value model and give every token of an answer the same group-relative advantage, relying on many samples per prompt. Rewards on intermediate steps, from a process reward model, are another option.",
      ja: "これは信用割り当て問題（credit assignment problem）と呼ばれます。答え全体に1つの報酬がつくとき、各トークンの勾配は、同じアドバンテージに、そのトークン自身の対数確率の勾配を掛けたものです。多くのサンプルを重ねれば、よい答えに出やすいトークンが上がっていきますが、1回ごとの更新はばらつきが大きく、そのばらつきは答えが長いほど大きくなります。\n\n対策は、コストと正確さのどちらを取るかの選択になります。PPOのように価値関数を学習すれば、途中までの答えのそれぞれについて報酬の期待値を推定でき、トークンごとに別のアドバンテージをつけられます。ただし、もう1つ大きなモデルを学習する必要があります。一方、GRPOのようにグループを使う方法では、価値関数のモデルを使いません。代わりに、1つのプロンプトに対して多くの答えをサンプリングし、答えのすべてのトークンに、グループ内で比べた同じアドバンテージをつけます。途中のステップに報酬をつけるプロセス報酬モデルも、別の選択肢です。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "What does the KL penalty to the reference model protect against, and what do you see if β is too small or too large?",
      ja: "参照モデルへのKLペナルティは何を防いでいますか？また、βが小さすぎるときと大きすぎるときには、何が見えますか？",
    },
    short: {
      en: "It keeps the policy near the SFT model, where the reward is still a fair judge and the text stays fluent. Too small a β lets the policy exploit the reward with odd, repetitive, or overlong text, and too large a β keeps it from learning much at all.",
      ja: "方策をSFTモデルの近く、つまり報酬がまだ公平な審判で、文章も自然なままの範囲にとどめます。βが小さすぎると、方策は奇妙な文章や繰り返し、長すぎる文章で報酬の穴を突き、大きすぎると、ほとんど何も学べません。",
    },
    answer: {
      en: "A learned reward is only accurate on text like the text it was trained on. Without the penalty, the policy finds regions where the reward is wrong: repeated phrases, flattery, or length that the reward happens to like. Ziegler and others (2019) named three roles for the term: an entropy bonus, keeping the policy where the reward is valid, and keeping the text coherent.\n\nIn practice you watch the KL during training. If it climbs steadily while the reward rises, check samples by hand for hacking. If it stays near zero and the reward barely moves, β is too high. Ziegler and others also used an adaptive β that targets a chosen KL. Some recent recipes for reasoning with verifiable rewards, such as DAPO (2025), drop the KL term altogether, because there the policy is meant to move far from where it started.",
      ja: "学習した報酬が正確なのは、学習に使った文章に似た文章に対してだけです。このペナルティがなければ、方策は報酬が間違う場所を見つけます。同じ言い回しの繰り返しや、お世辞、たまたま報酬が好む長さなどです。Zieglerら（2019年）は、この項の役割を3つ挙げています。エントロピーのボーナスであること、報酬が当てになる範囲に方策をとどめること、文章のまとまりを保つことです。\n\n実際には、学習中にKLを見守ります。報酬が上がりながらKLが上がり続けるなら、サンプルを自分の目で確かめて、報酬の穴を突いていないか調べます。KLが0近くのままで報酬もほとんど動かないなら、βが大きすぎます。Zieglerらは、目標のKLに合わせてβを自動で変える方法も使いました。検証できる報酬で推論を学習する最近のレシピの中には、DAPO（2025年）のように、KLの項をまったく使わないものもあります。そこでは、方策が出発点から大きく離れることがむしろ期待されているからです。",
    },
  },
];
