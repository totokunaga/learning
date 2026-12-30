import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "Your filter for harmful prompts is 99.5% accurate, and 0.5% of all prompts are harmful. Is it a good filter?",
      ja: "有害なプロンプトを見つけるフィルタの正解率は99.5%です。有害なプロンプトは全体の0.5%です。これはよいフィルタですか？",
    },
    short: {
      en: "You cannot tell. A filter that never flags anything reaches the same 99.5%, so ask for precision and recall instead.",
      ja: "何も捕まえないフィルタでも同じ99.5%になるので、これだけではわかりません。代わりに、適合率と再現率を調べる必要があります。",
    },
    answer: {
      en: "Rare cases make accuracy almost meaningless, and they also hurt precision. Take 100,000 prompts, of which 500 are harmful. A filter that catches 90% of them and raises a false alarm on only 1% of the harmless ones flags 450 harmful prompts and 995 harmless ones. Its precision is 31%.\n\nSo report precision and recall together, or precision at a fixed recall, on data with the same share of harmful prompts as real traffic. Then choose the threshold from the cost of each mistake. A second, slower check on the flagged prompts can win back precision without losing much recall.",
      ja: "めずらしいものを探すとき、正解率はほとんど意味を持たず、適合率も下がりやすくなります。たとえば、100,000件のプロンプトのうち500件が有害だとします。その90%を捕まえ、無害なものの1%だけを誤って捕まえるフィルタは、有害な450件と無害な995件を捕まえるので、適合率は31%です。\n\nそのため、有害なプロンプトの割合が実際の利用と同じデータを使い、適合率と再現率の両方、または再現率を固定したときの適合率を報告します。そのうえで、それぞれの間違いで生じる損害をもとに、しきい値を選びます。捕まえたプロンプトだけを、時間のかかる別の方法でもう一度調べれば、再現率をあまり落とさずに適合率を上げられます。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why do you need a test set if you already have a validation set?",
      ja: "検証データがあるのに、テストデータも必要なのはなぜですか？",
    },
    short: {
      en: "Because you chose the winner by its validation score, so that score is partly luck. Only data that played no part in any choice gives an unbiased estimate.",
      ja: "検証データの点数でもっともよいモデルを選ぶと、その点数には運がまじってしまうからです。偏りのない値を出せるのは、どの選択にも使わなかったデータだけです。",
    },
    answer: {
      en: "The effect grows with the number of settings you compare and shrinks with the size of the validation set. With three settings and 100,000 examples you would hardly notice it. With hundreds of settings and 500 examples it can be larger than the improvement you claim.\n\nThe same thing happens slowly to public benchmarks. If a team looks at a benchmark after every experiment and keeps what helps, it works as a validation set, whatever its name says. Keep a second test that nobody looks at during development. With little data, use cross-validation for the choices and still hold out a final test.",
      ja: "この影響は、比べる設定の数が多いほど大きくなり、検証データが大きいほど小さくなります。設定が3通りで例が100,000件あれば、ほとんど気づかない程度です。しかし、設定が数百通りで例が500件しかなければ、主張したい改善の幅より大きくなることもあります。\n\n同じことは、公開されたベンチマークでも少しずつ起こります。実験のたびにベンチマークを見て、点数が上がった変更だけを保持していくと、名前が何であれ、そのベンチマークは検証データとして働いています。そこで、開発中はだれも見ないテストを別に用意しておきます。データが少ない場合は、選ぶ作業に交差検証を使い、それとは別に最後のテスト用のデータも取っておきます。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "A new language model beats the best one by 5 points on a public benchmark. How would you check that the gain is real?",
      ja: "ある新しい言語モデルが、公開ベンチマークで最高のモデルを5ポイント上回りました。その差が本物かどうかを、どのように確かめますか？",
    },
    short: {
      en: "First rule out luck with a confidence interval, then rule out contamination by testing both models on new questions of the same kind.",
      ja: "まず信頼区間を求めて、運による差ではないことを確かめます。次に、同じ種類の新しい問題で両方のモデルを試し、汚染による差ではないことを確かめます。",
    },
    answer: {
      en: "If you can see the training text, search it for long pieces that also appear in the benchmark, and score the model again without those questions. A search for exact copies misses translations and rewordings, so a clean result is not proof.\n\nIf you cannot see the training text, use the model's behavior. Compare questions published before and after its training data was collected. Reword the questions, change the numbers, or shuffle the answer choices, and see whether the score falls. In the GSM1k study, models that gave a higher probability to the original questions also tended to lose more on the new ones.\n\nCheck the setup as well. Different prompts, numbers of examples, or ways of reading the answer can move a score by several points, so run both models in the same way.",
      ja: "学習用の文章を見られる場合は、ベンチマークにも現れる長い一致がないかを探し、見つかった問題を除いて点数を計算し直します。ただし、完全に同じ文章を探すだけでは、翻訳や言いかえを見落とします。そのため、何も見つからなくても、汚染がないという証明にはなりません。\n\n学習用の文章を見られない場合は、モデルのふるまいを手がかりにします。たとえば、学習データが集められる前に公開された問題と、あとに公開された問題とで、点数を比べます。また、問題を言いかえたり、数を変えたり、選択肢を並べ替えたりして、点数が下がるかどうかも調べます。GSM1kの研究では、元の問題に高い確率を与えるモデルほど、新しい問題で点数が大きく下がる傾向がありました。\n\nさらに、実験の条件も確認します。プロンプトや見せる例の数、答えの読み取り方が違うだけで、点数が数ポイント動くことがあるため、両方のモデルを同じ条件で試します。",
    },
  },
];
