import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "On the same 200 questions, model A scores 71% and model B scores 74%. Is B better?",
      ja: "同じ200問で、モデルAの正答率は71%、モデルBは74%でした。Bのほうが優れていると言えますか？",
    },
    short: {
      en: "You cannot tell from this. With 200 questions, each score has a 95% interval of about plus or minus 6 points, which is wider than the gap.",
      ja: "この結果だけでは判断できません。200問では、それぞれの正答率に ±6ポイントほどの95%信頼区間があり、3ポイントの差より広いからです。",
    },
    answer: {
      en: "Each answer is right or wrong, so the typical error of a score p is the square root of p(1 - p)/n. For p = 0.7 and n = 200 that is about 3.2 points, and 1.96 times that is about 6.4.\n\nBoth models saw the same questions, so a paired comparison is sharper. Look only at the questions where exactly one of them was right, and ask if B wins clearly more than half of those. If it is still unclear, add questions. Halving the error takes 4 times as many.",
      ja: "各問題の結果は正解か不正解なので、正答率pのずれの目安は、p(1 - p)/n の平方根です。p = 0.7、n = 200 なら約3.2ポイントで、その1.96倍は約6.4ポイントになります。\n\nただし、2つのモデルは同じ問題を解いているので、問題ごとに対応させて比べると、より細かい差まで見分けられます。片方だけが正解した問題に注目し、そのうちBが勝った割合が半分をはっきり超えているかを調べます。それでもわからなければ、問題を増やします。ずれを半分にするには、4倍の問題が必要です。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "A classifier catches 99% of harmful prompts and wrongly flags 1% of harmless ones. If 1 prompt in 1,000 is harmful, what share of the flagged prompts are really harmful?",
      ja: "ある分類器は、有害なプロンプトの99%を検出し、無害なプロンプトの1%を誤って検出します。1,000件に1件が有害だとすると、検出されたもののうち、本当に有害なのは何割ですか？",
    },
    short: {
      en: "Only about 9%, because harmless prompts are so common that 1% of them outnumbers the harmful ones.",
      ja: "約9%しかありません。無害なプロンプトが圧倒的に多く、その1%でも、有害なものの数を上回るからです。",
    },
    answer: {
      en: "Picture 100,000 prompts. 100 are harmful and 99 of those are flagged. 99,900 are harmless and 999 of those are flagged. So 99 of 1,098 flags are correct, which is 9%.\n\nThis is Bayes' rule with counts. To raise the share, lower the false alarm rate first, because it applies to the larger group. A second check on flagged prompts also helps, since harmful prompts are far more common among them.",
      ja: "100,000件のプロンプトを思い浮かべてみましょう。有害なものは100件で、そのうち99件が検出されます。一方、無害なものは99,900件あり、そのうち999件が誤って検出されます。つまり、検出された1,098件のうち正しいのは99件で、約9%です。\n\nこれは、ベイズの定理を件数で計算したものです。この割合を上げるには、まず誤検出の割合を下げるのが効果的です。数の多い無害なほうにかかる割合だからです。また、検出されたものだけをもう一度調べる方法も役立ちます。その中では、有害なプロンプトの割合が大幅に高くなっているためです。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "What is maximum likelihood, and how does it describe the training of a language model?",
      ja: "最尤推定とは何ですか？また、言語モデルの学習は、最尤推定としてどのように説明できますか？",
    },
    short: {
      en: "It picks the parameters that give the observed data the highest probability. For a language model the data is text, so training raises the probability it gives to each real next token.",
      ja: "観測したデータの確率がもっとも高くなるように、パラメータを選ぶ方法です。言語モデルのデータは文章なので、学習では、実際に続いた次のトークンに割り当てる確率を高めていきます。",
    },
    answer: {
      en: "The probability of a whole text is a product. Multiply the probability of the first token by that of the second given the first, and so on. Taking logarithms turns the product into a sum. Flipping the sign turns the largest value into the smallest, so it can be used as a loss.\n\nThat loss, averaged per token, is the cross-entropy. A limit of the method is that it copies the data. If the text contains mistakes, a perfect fit gives them the same probability they have in the data.",
      ja: "文章全体の確率は、1つ目のトークンの確率、1つ目がわかっているときの2つ目の確率、というように順に掛けた積で表せます。対数を取ると、この積は和に変わります。さらに符号を反転すると、最大にしたい値が最小にしたい値に変わるので、損失として使えます。\n\nこの損失をトークンあたりで平均したものが、交差エントロピーです。ただし、この方法には、データをそのまままねるという限界があります。文章に間違いが含まれていれば、完全に当てはまったモデルは、その間違いにも、データの中での割合と同じ確率を割り当てます。",
    },
  },
];
