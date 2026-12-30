import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist"],
    question: {
      en: "Why are reward models usually trained on pairwise comparisons instead of scores?",
      ja: "報酬モデルは、なぜふつう点数ではなく一対比較で学習するのですか？",
    },
    short: {
      en: "Because people give inconsistent absolute scores but agree more often on which of two answers is better. A comparison also needs only the difference of two scores, which the Bradley–Terry model turns into a probability to fit.",
      ja: "人は絶対的な点数を一貫してつけられませんが、2つの答えのどちらがよいかなら、より一致して答えられるからです。また、比較に必要なのは2つの点数の差だけで、Bradley–Terryモデルはその差を、当てはめに使える確率に変えます。",
    },
    answer: {
      en: "Each labeler has their own scale: one person's 7 is another's 5, and the same person drifts during a session. A comparison cancels the scale, because only the order matters. Ziegler and others (2019) reported that labelers struggled to make consistent fine distinctions with numbers, and that comparisons on synthetic tasks were almost as useful as exact numbers.\n\nThe price is that a Bradley–Terry reward is defined only up to a constant: adding 5 to every score changes no probability. That is harmless for policy gradient with a baseline, but it means a reward of 2.3 has no meaning by itself. Teams normalize it, for example to mean 0 over reference answers, and compare scores only within a prompt.",
      ja: "評価者には、それぞれ自分の尺度があります。ある人の7は別の人の5かもしれず、同じ人でも作業のあいだに尺度がずれていきます。比較では順番だけが意味を持つので、尺度の違いが消えます。Zieglerら（2019年）は、評価者が数字で細かな違いを一貫してつけるのに苦労したこと、そして人工的なタスクでは、比較が正確な数字とほぼ同じくらい役に立ったことを報告しています。\n\nその代わり、Bradley–Terryの報酬は、定数の差を除いてしか決まりません。すべての点数に5を足しても、どの確率も変わらないのです。ベースラインつきの方策勾配では問題になりませんが、報酬の2.3という値は、それだけでは意味を持ちません。そこで、参照の答えでの平均を0にするなどして正規化し、点数は同じプロンプトの中でだけ比べます。",
    },
  },
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "During RLHF, the reward model's score keeps rising, but people now rate the answers worse than before. What is happening, and what do you do?",
      ja: "RLHFの途中で、報酬モデルの点数は上がり続けているのに、人の評価では答えが以前より悪くなりました。何が起きていて、どう対処しますか？",
    },
    short: {
      en: "The policy is over-optimizing the reward model, finding answers it scores high for the wrong reasons, such as length or flattery. Read samples to find the hack, stop at the best checkpoint by human or held-out evaluation, raise the KL penalty, and retrain the reward model on the new policy's answers.",
      ja: "方策が報酬モデルを過剰に最適化し、長さやお世辞のような間違った理由で点数の高い答えを見つけています。対策としては、サンプルを読んで穴を見つける、人の評価や学習に使っていない評価データでいちばんよいチェックポイントを選んで止める、KLペナルティを強める、新しい方策の答えで報酬モデルを学習し直す、といったことを行います。",
    },
    answer: {
      en: "This is Goodhart's law, measured by Gao, Schulman, and Hilton (2022): the true score rises and then falls as the policy moves away from the reference, while the proxy keeps rising. Plot both against the KL from the reference to see where the turn happens.\n\nTo fix it, first look at the highest-scoring samples by hand, since the hack is usually visible, such as long lists, repeated hedges, or praise for the user. Keep a held-out set of human or stronger-model judgments and stop at their best point. A larger β keeps the policy closer to the reference. Retraining the reward model on fresh comparisons of the current policy's answers closes the holes it found. Llama 3 (2024) also collected new preference data in each of its six rounds from its latest models, so that the data matched the policy being trained. Reward model ensembles and length penalties are other common defenses.",
      ja: "これはグッドハートの法則で、Gao、Schulman、Hilton（2022年）が測ったとおりです。方策が参照モデルから離れるにつれて、本当の点数は上がってから下がり、代理の点数は上がり続けます。両方を参照モデルからのKLに対してグラフにすると、どこで向きが変わったかがわかります。\n\n対策としては、まず、点数がいちばん高いサンプルを自分で読みます。長い箇条書きや、何度も繰り返す前置き、ユーザーへのほめ言葉など、穴はたいてい目で見てわかります。人や、より強いモデルによる評価を別に用意しておき、その評価がいちばん高くなった点で学習を止めます。βを大きくすれば、方策は参照モデルの近くにとどまります。今の方策の答えを新しく比べてもらって報酬モデルを学習し直せば、方策が見つけた穴をふさげます。Llama 3（2024年）も、6回のラウンドのたびに、そのときの最新のモデルから新しい選好データを集めました。学習している方策に合ったデータにするためです。報酬モデルを複数組み合わせることや、長さへのペナルティも、よく使われる守り方です。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Your labelers agree with each other on only about 73% of comparisons. What does that mean for your reward model, and how would you handle the disagreement?",
      ja: "評価者どうしの比較の一致は、約73%しかありません。これは報酬モデルにとって何を意味し、意見の違いをどう扱いますか？",
    },
    short: {
      en: "It caps how well any reward model can predict a new labeler, so an accuracy near 70% may already be close to the best possible. Measure agreement, collect several labels on hard pairs, sharpen the guidelines, and treat real differences of taste as information rather than noise.",
      ja: "どの報酬モデルでも、新しい評価者の選択を当てられる割合には上限があるので、70%前後の正解率でも、すでに最善に近いかもしれません。対処としては、一致率を測る、難しい組には複数のラベルを集める、指示書をはっきりさせる、といったことに加え、本当の好みの違いはノイズではなく情報として扱います。",
    },
    answer: {
      en: "73% is the figure InstructGPT (2022) reported among its training labelers. If two people agree only that often, a reward model trained on one group cannot be expected to match another group much more often, and pushing its training accuracy higher mostly fits noise.\n\nIn practice, measure agreement on a shared set of pairs, and read the disagreements. Some are mistakes, fixed by clearer guidelines and training. Some are near-ties, which can be labeled as such or given a smaller margin. Some are real differences in values, such as how much detail to give or what to refuse, which no single reward can satisfy. For those, decide whose preferences the model should follow, write it down, and check that the labeling pool matches that decision.",
      ja: "73%は、InstructGPT（2022年）が学習用の評価者どうしについて報告した値です。人どうしがこの程度しか一致しないなら、あるグループで学習した報酬モデルが、別のグループとそれ以上に一致することは期待できません。学習データでの正解率をさらに上げようとしても、たいていはノイズに合わせるだけです。\n\n実際には、共通の組で一致率を測り、意見が分かれた組を読みます。間違いによるものは、指示書をはっきりさせ、練習してもらえば直せます。ほぼ引き分けの組は、そのことがわかるようにラベルをつけるか、差を小さく扱います。どこまで詳しく答えるか、何を断るかのような、本当の価値観の違いもあります。こうした違いは、1つの報酬ではどうやっても満たせません。そうした場合は、モデルがだれの好みに従うべきかを決めて書き残し、評価者の集まりがその決定に合っているかを確かめます。",
    },
  },
];
