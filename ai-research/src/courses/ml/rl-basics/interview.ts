import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "What makes reinforcement learning harder than supervised learning?",
      ja: "強化学習が教師あり学習より難しいのは、どのような点ですか？",
    },
    short: {
      en: "The agent gets a score instead of the right answer, and the score may come long after the action that earned it. On top of that, its own policy decides which data it sees, so it has to explore.",
      ja: "正解の代わりに点数しかもらえず、しかも、点数はもとになった行動よりずっとあとに届くことがあります。さらに、どのデータを見るかが自分の方策で決まるので、探索も必要になります。",
    },
    answer: {
      en: "In supervised learning, every example says what the output should have been, and the dataset does not change while you train. In RL, a reward of 0.3 does not say whether another action would have earned 0.9.\n\nThe data also shifts. When the policy improves, it visits different states, so old experience describes a situation that no longer comes up. This is one reason RL training is often unstable, and why results vary between random seeds. Report several seeds, not one.",
      ja: "教師あり学習では、どの例にも、出力がどうあるべきだったかが書かれています。また、学習の途中でデータセットが変わることもありません。一方、強化学習で0.3という報酬をもらっても、別の行動なら0.9だったのかどうかはわかりません。\n\nデータも動いていきます。方策がよくなると、訪れる状態が変わるため、古い経験は、もう起こらない状況の記録になってしまいます。強化学習の学習が不安定になりやすく、乱数シードによって結果が変わる理由の1つは、これです。そのため、結果を報告するときは、1つではなく複数のシードで試します。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why do we discount future rewards?",
      ja: "将来の報酬を割り引くのはなぜですか？",
    },
    short: {
      en: "Because without a discount, the sum of rewards can grow forever, and then two policies cannot be compared. A discount below 1 keeps the sum finite and makes the agent prefer to be fast.",
      ja: "割り引かないと、報酬の合計がどこまでも大きくなり、2つの方策を比べられなくなることがあるからです。1より小さい割引率を使うと、合計が有限になり、早く報酬を得る方策が選ばれるようになります。",
    },
    answer: {
      en: "With a reward of at most 1 per step, the return can never exceed 1 / (1 - γ). For γ = 0.99 that is 100, so roughly the next 100 steps matter. This is why people read γ as how far ahead the agent looks.\n\nThe discount also changes what is best. With a small γ, an agent takes a small reward nearby over a large one far away. When an episode has a fixed, short length, as with one answer from a chat model, γ = 1 is common, because the sum is finite anyway.",
      ja: "1ステップの報酬が最大でも1なら、収益は 1 / (1 − γ) を超えません。γ = 0.99 なら100なので、おおよそ100ステップ先までが重要になります。そのため、γは、エージェントがどれだけ先を見るかを表す数だといわれます。\n\n割引率は、何が最良かも変えます。γが小さいと、エージェントは、遠くの大きな報酬より近くの小さな報酬を選びます。一方、チャットモデルの1回の答えのように、エピソードの長さが限られていて短い場合は、合計がもともと有限なので、γ = 1 をよく使います。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Your agent keeps repeating the same mediocre action. What do you try?",
      ja: "エージェントが、ぱっとしない同じ行動ばかり繰り返しています。何を試しますか？",
    },
    short: {
      en: "I would first check that it explores, by raising epsilon or making the policy more random. Then I would check the reward itself, since the agent may be doing exactly what the reward asks for.",
      ja: "まず、εを上げるか方策のランダムさを増やして、きちんと探索しているかを確かめます。次に、エージェントは報酬が求めるとおりに動いているだけかもしれないので、報酬そのものを確かめます。",
    },
    answer: {
      en: "Log how often each action is chosen. If one action takes almost every choice early in training, the agent locked on to the first thing that worked. A common fix is to start with much exploration and reduce it over time.\n\nIf it does explore and still comes back, compute the return of the repeated action and of the one you wanted, by hand. Often the reward really is higher for the dull action, such as a robot that stands still because moving costs points. That is a bug in the reward, and no amount of training will fix it.",
      ja: "それぞれの行動が選ばれた回数を記録します。学習の早い段階で、ほとんどの回数が1つの行動に使われているなら、最初にうまくいった行動に固まってしまっています。よくある対策は、最初は探索を多くし、少しずつ減らしていくことです。\n\n探索しているのに同じ行動に戻る場合は、その行動の収益と、取ってほしい行動の収益を、手で計算して比べます。実際に、退屈な行動のほうが報酬が高いこともよくあります。動くと減点されるので、立ったまま動かないロボットなどがその例です。これは報酬のバグなので、どれだけ学習しても直りません。",
    },
  },
];
