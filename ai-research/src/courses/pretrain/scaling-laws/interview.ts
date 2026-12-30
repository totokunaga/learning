import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "You have the budget for one large training run. How would you use scaling laws before you start it?",
      ja: "大きな学習を1回だけ行う予算があります。始める前に、スケーリング則をどう使いますか？",
    },
    short: {
      en: "Train a ladder of small runs that change one thing at a time, fit a power law with a floor to their final losses, and extrapolate to the large run. Before trusting it, check the fit on a held-out run larger than the ones it was fitted to.",
      ja: "条件を1つずつ変えた小さな学習を何段階か行い、最後の損失に下限つきのべき乗則を当てはめて、大きな学習まで外挿します。その予測を信じる前に、当てはめに使わなかった、より大きな学習で当てはめを確かめます。",
    },
    answer: {
      en: "The rungs should span a few orders of magnitude and use the same data, tokenizer, and schedule as the real run, with the learning rate tuned for each size, or the ladder measures bad tuning instead of scale. A fit to a handful of points can trade a higher floor against a steeper slope, so use enough rungs and look at the residuals.\n\nThe same ladders compare recipes: a change that wins only at small scale shows up as a curve with a flatter slope. Watch for limits the small runs do not hit, such as repeating data. GPT-4's final loss was predicted this way from runs with at most 10,000 times less compute, and Llama 3's team predicted benchmark accuracy in two steps, from compute to the loss on correct answers, then from that loss to accuracy.",
      ja: "各段階の規模は、数桁にわたるようにします。データ、トークナイザー、スケジュールは本番と同じものを使い、学習率は大きさごとに調整します。そうしないと、測っているのが規模の効果ではなく、調整の悪さになってしまいます。また、点が数個しかないと、下限を高くしても、傾きを急にすれば同じくらいよく当てはまってしまうので、十分な数の段階を用意し、残差も確かめます。\n\n同じ一連の学習は、やり方どうしの比較にも使えます。小さな規模でしか勝てない変更は、傾きのゆるい曲線として表れます。データの繰り返しのように、小さな学習ではぶつからない限界にも注意します。GPT-4の最終的な損失は、計算量を最大で1万分の1まで減らした学習から、この方法で予測されました。Llama 3のチームは、ベンチマークの正答率を2段階で予測しました。まず計算量から正しい答えに対する損失を予測し、次にその損失から正答率を求めたのです。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why can a straight line on log-log axes promise too much for a much larger model?",
      ja: "両対数のグラフで引いた直線が、ずっと大きなモデルについて、よすぎる予測をしてしまうことがあるのはなぜですか？",
    },
    short: {
      en: "Because the real loss bends toward a floor, the irreducible loss, and toward limits the small runs never reached, such as running out of fresh data, while a straight line keeps falling forever.",
      ja: "実際の損失は、削減できない損失という下限や、新しいデータが尽きるといった、小さな学習ではまだぶつからない限界に向かって曲がっていくのに、直線はいつまでも下がり続けるからです。",
    },
    answer: {
      en: "A pure power law reaches zero loss in the limit, which no model of real text can, because part of what comes next is random. Near the small end the floor is far below the measured losses, so the curve looks straight, and the bend only shows at sizes you have not trained yet.\n\nAdding a constant, L = E + A/N^α, fixes the shape but adds a parameter that few points cannot pin down. Kaplan's paper also points out that its own compute and data trends contradict each other far beyond the sizes it studied, so the laws must break down somewhere. A law holds only while nothing else, such as data, the schedule, or numerical precision, becomes the bottleneck.",
      ja: "純粋なべき乗則は、極限では損失が0になりますが、実際の文章のモデルではそうなりえません。次に来るものの一部がランダムだからです。小さな規模では、下限は測った損失よりずっと下にあるので、曲線はまっすぐに見えます。曲がりが見えるのは、まだ学習させていない大きさになってからです。\n\nL = E + A/N^α のように定数を足せば形は直りますが、少ない点では決めきれないパラメータが1つ増えます。Kaplanらの論文も、調べた範囲よりはるかに先では、計算量の傾向とデータの傾向が互いに矛盾するので、法則はどこかで成り立たなくなるはずだと指摘しています。法則が成り立つのは、データ、スケジュール、数値の精度など、ほかのものが足かせにならないあいだだけです。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Are emergent abilities of large language models real?",
      ja: "大規模言語モデルの創発的能力は本物ですか？",
    },
    short: {
      en: "It is debated: Schaeffer and colleagues showed in 2023 that many reported jumps come from all-or-nothing scores such as exact match and fade under scores that give partial credit. They did not show that nothing can emerge, so the way to check is a continuous score and a test large enough to see small abilities.",
      ja: "本物かどうかは議論が続いており、2023年にはSchaefferらが、報告された跳ね上がりの多くは完全一致のような0か1かの採点から生まれ、部分点を与える採点では消えることを示しました。ただし、何も創発しえないとまでは示していないので、確かめるには、連続的な採点と、小さな能力も見えるほど大きなテストを使います。",
    },
    answer: {
      en: "Wei and colleagues defined an emergent ability as one absent in smaller models and present in larger ones, and listed tasks such as multi-digit arithmetic where GPT-3 and LaMDA scored near zero for several orders of magnitude of compute. If each answer token is right with a probability that rises smoothly, an answer of k tokens is right with that probability to the power k, which looks like a sudden jump on a linear axis.\n\nA small test adds to the effect: with 100 questions, any score below 1% reads as 0. On a log axis, with enough questions, many of these curves rise steadily. In practice, teams predict the loss on correct answers, which is smooth, and map it to accuracy afterward.",
      ja: "Weiらは、創発的能力を「小さなモデルにはなく、大きなモデルにはある能力」と定義しました。そして、複数桁の計算のように、計算量が何桁も増えるあいだGPT-3やLaMDAの得点がほぼ0だった課題を挙げています。答えのトークン1つが正しい確率がなめらかに上がるとしても、kトークンの答えが正しい確率はその確率のk乗なので、線形の目盛りでは突然跳ね上がったように見えます。\n\nテストが小さいと、この効果は強まります。100問なら、1%より小さな得点はすべて0と読まれます。問題の数を十分に増やして対数目盛りで見ると、こうした曲線の多くは着実に上がっていきます。実際の開発では、なめらかに変わる、正しい答えに対する損失を予測してから、それを正答率に変換します。",
    },
  },
];
