import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist"],
    question: {
      en: "Why does PPO clip the probability ratio, and what would go wrong without it?",
      ja: "PPOは、なぜ確率比をクリップするのですか？クリップしないと何が問題になりますか？",
    },
    short: {
      en: "Because PPO reuses one batch of samples for several updates, and the advantages were measured under the old policy. Without the clip, the policy can move so far on stale samples that one bad batch wrecks it, so clipping removes the reward for moving a token's probability ratio beyond 1 ± ε.",
      ja: "PPOは1つのバッチを何回もの更新に使い回しますが、そのアドバンテージは古い方策のもとで測ったものだからです。クリップしないと、古くなったサンプルをもとに方策が大きく動きすぎ、1つの悪いバッチで壊れることがあるので、トークンの確率比を1 ± εの外へ動かしても得をしないようにしています。",
    },
    answer: {
      en: "The surrogate objective ρ·A is only a good local estimate of the true improvement near ρ = 1, where the new policy is close to the one that drew the samples. Far from it, the estimate can promise gains that do not exist, and plain policy gradient with large steps can collapse.\n\nTaking the minimum of the clipped and unclipped terms makes the objective pessimistic. When an action has a positive advantage, raising its ratio past 1 + ε earns nothing more. With a negative advantage, lowering it past 1 − ε earns nothing more. The gradient for that token goes to zero, so many epochs on one batch stay safe. Schulman and others (2017) proposed it as a simpler stand-in for the trust region of TRPO. In LLM training, the fraction of clipped tokens is a useful health signal.",
      ja: "代理目的関数ρ·Aが本当の改善のよい推定になるのは、ρ = 1の近く、つまり新しい方策がサンプルを生成した方策に近いところだけです。そこから離れると、推定はありもしない改善を約束することがあります。そのため、大きなステップで更新する素朴な方策勾配法は、崩れてしまうおそれがあります。\n\nクリップした項としない項の小さいほうを取ると、目的関数は悲観的になります。アドバンテージが正の行動では、確率比を1 + εより上げてもそれ以上得をせず、負の行動では、1 − εより下げてもそれ以上得をしません。そのトークンの勾配は0になるので、1つのバッチで何エポック学習しても安全です。Schulmanら（2017年）は、これをTRPOの信頼領域のより簡単な代わりとして提案しました。LLMの学習では、クリップされたトークンの割合が、学習がうまく進んでいるかを見るよい手がかりになります。",
    },
  },
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "DPO needs no reward model and no sampling. What do you give up compared with PPO?",
      ja: "DPOには報酬モデルもサンプリングもいりません。PPOと比べて、何をあきらめていますか？",
    },
    short: {
      en: "DPO learns only from a fixed set of pairs, so it never sees or corrects the answers the updated policy would write, and its data may come from a different model. It also only pushes the margin, so it can lower the chosen answers' likelihood too, and studies such as Xu and others (2024) found tuned PPO ahead on harder tasks like code.",
      ja: "DPOは決まった組からしか学ばないので、更新した方策が書くはずの答えを見て直すことがなく、データが別のモデルの答えであることもあります。また、差を広げることしか求めないので、選ばれた答えの確率まで下げることがあり、Xuら（2024年）などの研究では、コードのような難しいタスクでよく調整したPPOのほうが上回りました。",
    },
    answer: {
      en: "PPO is on-policy. Every batch is written by the current model, scored, and used to fix exactly the mistakes it now makes. DPO is off-policy, and offline too, since it never samples. If the pairs were written by another model, the policy is pushed on text it would rarely produce, and the implicit reward is only trained where the data is. Iterative DPO, which samples new pairs from the latest models and labels them again, closes part of the gap. Llama 3 did this over its rounds, with people labeling the new pairs.\n\nDPO's loss also depends only on the difference of the two log-ratios. Pal and others (2024) showed that both can fall as long as the rejected answer falls faster, so the model may move probability to answers that are in neither set. Mixing in an SFT term on the chosen answer, as Llama 3 did with a small NLL loss, is a common guard.",
      ja: "PPOはオンポリシー（on-policy）です。どのバッチも今のモデルが書いたもので、それを採点し、モデルが今まさにしている間違いを直すのに使います。一方、DPOはオフポリシーで、しかも学習中に一度もサンプリングしないオフラインの方法です。組を別のモデルが書いていれば、方策は自分ではめったに書かない文章をもとに動かされることになり、暗黙の報酬もデータのあるところでしか学習されません。最新のモデルから新しい組をサンプリングし、改めてラベルをつける反復型のDPOを使うと、この差の一部を埋められます。Llama 3は、何回かに分けてこれを行い、新しい組には人がラベルをつけました。\n\nまた、DPOの損失は2つの対数比の差だけで決まります。Palら（2024年）は、選ばれなかった答えがより速く下がりさえすれば、両方とも下がりうることを示しました。そのため、どちらの組にもない答えへ確率が移ることがあります。Llama 3が小さなNLL損失を加えたように、選ばれた答えへのSFTの項を混ぜるのが、よくある対策です。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "In GRPO, many of your prompts produce groups where every answer gets the same reward. What does that cost you, and what can you do?",
      ja: "GRPOで、多くのプロンプトのグループが、すべての答えに同じ報酬がつくものになっています。これで何を失い、どう対処できますか？",
    },
    short: {
      en: "Every advantage in such a group is zero, so those prompts give no gradient and the effective batch shrinks, often more as training goes on and easy prompts become always right. Filter them and sample more, as DAPO (2025) does, or choose prompts the model solves only sometimes.",
      ja: "そのようなグループはアドバンテージがすべて0で勾配を生まないので、実質のバッチが小さくなり、学習が進んで簡単なプロンプトがいつも正解になるほど、たいていさらに小さくなります。DAPO（2025年）のようにそれを取り除いて追加でサンプリングするか、モデルがときどきしか解けないプロンプトを選びます。",
    },
    answer: {
      en: "With (r − mean) / std, a group that is all right or all wrong has std 0, and implementations set every advantage to 0. The prompt costs a full set of samples and teaches nothing. DAPO (2025) calls the fix dynamic sampling: over-sample, drop the groups with accuracy 0 or 1, and refill the batch until every prompt has mixed results.\n\nOther options include curating the prompt set by measured difficulty, using larger groups so that rare successes appear, and using partial-credit rewards where they are honest. Watch the share of zero-advantage groups during training. A rising share means the data is too easy or too hard for the current model.",
      ja: "（r − 平均）/ 標準偏差を使うと、全問正解や全問不正解のグループでは標準偏差が0になり、実装ではすべてのアドバンテージを0にします。そのプロンプトは、サンプル一式分の計算を使うのに、何も教えてくれません。DAPO（2025年）はこの対策を動的サンプリングと呼んでいます。多めにサンプリングし、正解率が0か1のグループを捨て、バッチのどのプロンプトでも正解と不正解が混ざるまで、バッチを埋め直すのです。\n\nほかの手もあります。測った難しさでプロンプトの集まりを選ぶこと、まれな成功が現れるようにグループを大きくすること、正直につけられる場合は部分点の報酬を使うことです。学習中は、アドバンテージが0のグループの割合を見守りましょう。その割合が増えていくなら、データが今のモデルには簡単すぎるか、難しすぎるということです。",
    },
  },
];
