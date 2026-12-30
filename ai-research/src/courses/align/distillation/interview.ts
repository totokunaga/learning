import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist"],
    question: {
      en: "Why does the distillation loss multiply the soft-target term by T²?",
      ja: "蒸留の損失では、なぜソフトターゲットの項にT²を掛けるのですか？",
    },
    short: {
      en: "Because the slopes of the soft term shrink roughly as 1 / T² when T grows. Multiplying by T² keeps its weight against the hard-label term about the same whatever T you pick.",
      ja: "Tを大きくすると、ソフトな項の勾配がおよそ1 / T²に比例して小さくなるからです。T²を掛けておけば、どのTを選んでも、ハードラベルの項との重みの釣り合いがほぼ変わりません。",
    },
    answer: {
      en: "The slope of the soft cross-entropy with respect to a student logit zᵢ is (pᵢ − qᵢ) / T. When T is large compared with the logits, each softened probability is close to 1/N plus a small term proportional to the logit divided by T. So pᵢ − qᵢ is itself about (zᵢ − vᵢ) / (N·T), where vᵢ is the teacher's logit, and the whole slope is about (zᵢ − vᵢ) / (N·T²).\n\nWithout the T², raising T would quietly turn the soft term down, and you would have to retune λ and the learning rate each time. Hinton and others (2015) also point out what this limit means. At high T, with logits centered at zero, distillation becomes matching the teacher's logits with a squared error, which is what earlier compression work did.",
      ja: "生徒のロジットzᵢに対するソフトな交差エントロピーの勾配は、（pᵢ − qᵢ）/ Tです。Tがロジットに比べて大きいと、やわらげた確率はそれぞれ、1/Nに、ロジットをTで割った値に比例する小さな項を足したものに近くなります。そのため、vᵢを教師のロジットとすると、pᵢ − qᵢ自体がおよそ（zᵢ − vᵢ）/（N·T）になり、勾配全体はおよそ（zᵢ − vᵢ）/（N·T²）になります。\n\nT²を掛けないと、Tを上げるたびにソフトな項が知らないうちに弱まり、そのたびにλや学習率を調整し直すことになります。Hintonら（2015年）は、この極限の意味も指摘しています。Tが大きく、ロジットの平均が0のとき、蒸留は、教師のロジットに2乗誤差で合わせることと同じになります。これは、それ以前のモデル圧縮の研究が行っていた方法です。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "You can only reach a strong model through an API that returns text. How would you distill it into a small model, and what do you give up?",
      ja: "強いモデルを、文章だけを返すAPIを通してしか使えません。これを小さなモデルに蒸留するにはどうしますか？また、何をあきらめることになりますか？",
    },
    short: {
      en: "Write prompts that cover the tasks you need, collect and filter the teacher's answers, and fine-tune the student on them with SFT, as Alpaca and the DeepSeek-R1 students did. You give up the teacher's probabilities for the tokens it did not pick, so each example teaches less, and you must check that the provider's terms allow it.",
      ja: "AlpacaやDeepSeek-R1の生徒と同じように、必要なタスクを広く含むプロンプトを書き、教師の答えを集めてふるいにかけ、その答えで生徒をSFTします。その代わり、教師が選ばなかったトークンの確率は手に入らないので、1つの例から学べることが減り、提供元の規約がこうした使い方を許しているかも確かめる必要があります。",
    },
    answer: {
      en: "The work is mostly in the data. Prompts should cover the tasks and the difficulty you care about, since the student only learns what the teacher was asked. Sampling several answers per prompt and keeping the good ones, checked by tests, by a verifier, or by another model, removes many of the teacher's mistakes before the student copies them. Deduplicate, and hold out an evaluation set the teacher never wrote.\n\nSome things are lost. A text answer is one sample, a hard target for each token, while logits would show every alternative the teacher considered. You also inherit the teacher's style and errors. Legally, some providers forbid using outputs to train competing models, as Alpaca's authors noted about OpenAI's terms in 2023.",
      ja: "作業のほとんどはデータづくりです。生徒は教師に尋ねたことしか学べないので、プロンプトは、扱いたいタスクと難しさを広く含む必要があります。1つのプロンプトに対して答えをいくつか生成し、テストや検証器、別のモデルで確かめてよいものだけを保持すれば、生徒がまねる前に教師の間違いの多くを取り除けます。重複も除き、教師が書いていない評価用のデータを取っておきます。\n\nあきらめるものもあります。文章の答えは1つのサンプルにすぎず、各トークンについてはハードな目標しか与えません。ロジットがあれば、教師が考えた別の候補もすべて見えたはずです。また、教師の話し方や間違いも受け継ぎます。法律の面では、出力を競合するモデルの学習に使うことを禁じる提供元もあります。2023年にAlpacaの著者たちも、OpenAIの規約についてそう注意していました。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "DeepSeek's 32B student, trained only with SFT on data curated with R1, scored 72.6% on AIME 2024, while the same base model trained with large-scale RL scored 47.0%. What does this suggest, and what does it not show?",
      ja: "R1を使って集めたデータでSFTだけを行ったDeepSeekの32Bの生徒は、AIME 2024で72.6%を取りました。一方、同じベースモデルを大規模な強化学習で学習させた場合は47.0%でした。このことから何がいえて、何はいえないでしょうか？",
    },
    short: {
      en: "It suggests that for a smaller model, copying a stronger reasoner is cheaper and works better than finding the reasoning by RL on its own. It does not show that RL is unneeded, because the teacher itself came from RL on a much larger model.",
      ja: "小さめのモデルにとっては、強い推論モデルをまねるほうが、強化学習で自力で推論を見つけるより安く、よい結果になることを示唆しています。ただし、教師自体がずっと大きなモデルへの強化学習から生まれているので、強化学習がいらないことは示していません。",
    },
    answer: {
      en: "The DeepSeek-R1 paper (2025) draws two conclusions. Distilling a more powerful model into a smaller one gives excellent results, while a small model trained with large-scale RL needs a lot of compute and may still fall short. But moving the frontier, the teacher's level, may still need stronger base models and larger-scale RL.\n\nThe comparison also has limits. It is one benchmark and one family of models, and the RL run had its own budget and settings. The distilled students were not given RL afterwards, which the authors say could raise them further. In short, distillation spreads a skill cheaply once some model has it, and RL is one way to create it.",
      ja: "DeepSeek-R1の論文（2025年）は、2つの結論を出しています。1つ目は、より強いモデルを小さなモデルに蒸留するととてもよい結果になる一方、小さなモデルに大規模な強化学習を行うと、多くの計算が必要なうえ、それでも届かないことがある、ということです。2つ目は、最先端、つまり教師の水準をさらに進めるには、より強いベースモデルと、より大規模な強化学習がまだ必要かもしれない、ということです。\n\nこの比較には限界もあります。ベンチマークは1つ、モデルの系統も1つで、強化学習のほうにも、それ独自の予算と設定がありました。また、蒸留した生徒には、そのあと強化学習を行っておらず、著者たちは、行えばさらに伸びるかもしれないと述べています。まとめると、蒸留は、どれかのモデルが一度身につけた能力を安く広め、強化学習は、その能力を生み出す方法の1つだといえます。",
    },
  },
];
