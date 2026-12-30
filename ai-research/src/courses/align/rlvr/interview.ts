import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "Why do RLVR setups ask for the final answer in a fixed format, such as \\boxed{}, and what goes wrong with a lenient checker?",
      ja: "RLVRでは、なぜ\\boxed{}のような決まった形で最終的な答えを書かせるのですか？甘い検証器を使うと、何が問題になりますか？",
    },
    short: {
      en: "Because the verifier must find one answer in free text, and a fixed place lets it compare that answer exactly. A lenient checker, such as one that accepts the answer anywhere in the reply, rewards replies that list several guesses, and RL learns to write them.",
      ja: "検証器は自由な文章の中から1つの答えを見つけなければならず、決まった場所があれば、その答えを正確に比べられるからです。返事のどこかに答えがあればよいとする甘い検証器は、いくつもの推測を並べた返事に報酬を与え、強化学習はそうした返事を書くことを覚えます。",
    },
    answer: {
      en: "RL amplifies whatever the reward pays for, so a verifier's errors are not noise. False passes, such as a hedge with two answers or a box that holds \"1/3 or 3/4\", become strategies the policy learns. False fails, such as a right answer written as 0.75 when the key says 3/4, remove signal and teach the model a format instead of math.\n\nSo good graders pin down where the answer is, as MATH (2021) did with \\boxed{}, require it to be a single value, and then compare by value, not by text, so that 0.5 and 1/2 match. DeepSeek-R1 (2025) asked for a box and added a separate format reward. Before training, run the verifier on a labeled sample of model outputs, including adversarial ones, and measure both error rates. During training, read samples from time to time. A sudden jump in reward with no change on a held-out set is the usual sign of an exploit.",
      ja: "強化学習は、報酬が与えられるふるまいなら何でも増幅するので、検証器の誤りは単なるノイズではありません。2つの答えを並べたごまかしや、「1/3または3/4」を入れた囲みのような誤った合格は、方策が覚える戦略になります。正解が3/4なのに0.75と書いた正しい答えを落とすような誤った不合格は、学習の信号を減らし、数学ではなく書き方をモデルに教えてしまいます。\n\nそのため、よい採点プログラムは、MATH（2021年）が\\boxed{}で行ったように、まず答えの場所を決めます。次に、中身が値1つであることを求め、文字ではなく値で比べます。こうすれば、0.5と1/2も同じとみなせます。DeepSeek-R1（2025年）は囲みを求めたうえで、別にフォーマット報酬を加えました。学習の前には、検証器をだますように作ったものも含め、ラベルをつけたモデルの出力で検証器を動かし、両方の誤りの割合を測ります。学習中は、ときどきサンプルを読みます。報酬が急に上がったのに、学習に使っていないデータでの成績が変わらないなら、たいていは抜け穴が見つかったしるしです。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "After RLVR, your model's pass@1 on a math benchmark rose from 40% to 60%, but its pass@256 is now below the base model's. What does that suggest, and does it matter?",
      ja: "RLVRのあと、数学のベンチマークでモデルのpass@1は40%から60%に上がりましたが、pass@256はベースモデルより低くなりました。これは何を示していて、問題になりますか？",
    },
    short: {
      en: "It suggests RL concentrated probability on solutions the base model could already sample, and lost some rare ones, as Yue and others (2025) reported. It matters if you will sample many answers with a verifier at test time, or train further with RL, because problems the model never solves give no learning signal.",
      ja: "強化学習が、ベースモデルでももともとサンプリングできた解に確率を集め、まれな解の一部を失ったことを示唆しており、Yueら（2025年）も同じことを報告しています。テスト時に検証器を使って多くの答えをサンプリングする場合や、さらに強化学習を続ける場合には、一度も解けない問題から学習の信号が得られないので、これが問題になります。",
    },
    answer: {
      en: "pass@1 measures what one reply gets right. pass@k at large k measures which problems the model can solve at all. A policy-gradient update raises the probability of sampled answers that earned reward, so the distribution sharpens and entropy falls. That lifts pass@1, but problems that were solved only by rare samples can drop out. Yue and others (2025) found this pattern across math, code, and vision benchmarks.\n\nWhether it matters depends on use. A chat product that returns one answer cares about pass@1. A system that samples many answers and checks them, or a pipeline that will run more RL, cares about coverage. Remedies people try: keep a KL penalty or an entropy bonus, sample at a higher temperature during RL, choose prompts the model solves only sometimes, train longer with reference resets as ProRL (2025) did, or distill from a stronger teacher, which can add solutions the base model never had. Always estimate pass@k with the unbiased estimator from n ≥ k samples, not with 1 − (1 − p)^k.",
      ja: "pass@1は1回の返事でどれだけ正解するかを測り、大きなkでのpass@kは、モデルがそもそもどの問題を解けるかを測ります。方策勾配の更新は、報酬を得たサンプルの確率を上げるので、分布は鋭くなり、エントロピーは下がります。そのためpass@1は上がりますが、まれなサンプルでしか解けなかった問題はこぼれ落ちることがあります。Yueら（2025年）は、数学、コード、画像のベンチマークで、この傾向を見つけました。\n\n問題になるかどうかは使い方しだいです。答えを1つ返すチャットの製品なら、pass@1が大事です。多くの答えをサンプリングして確かめるシステムや、さらに強化学習を続ける流れなら、解ける問題の広さが大事です。試される対策には、KLペナルティやエントロピーのボーナスを使い続けること、強化学習中に高い温度でサンプリングすること、モデルがときどきしか解けないプロンプトを選ぶこと、ProRL（2025年）のように参照モデルをリセットしながら長く学習すること、そして、ベースモデルが持たない解を加えられる、より強い教師からの蒸留などがあります。pass@kは、1 − (1 − p)^kではなく、n ≥ k個のサンプルから偏りのない推定量で求めましょう。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "During RL on coding tasks, the training reward climbs to nearly 100%, but a held-out coding benchmark barely moves. What do you check?",
      ja: "コーディングのタスクで強化学習をしていると、学習の報酬はほぼ100%まで上がりましたが、学習に使っていないコーディングのベンチマークはほとんど変わりません。何を確かめますか？",
    },
    short: {
      en: "First read the high-reward samples to see whether the policy games the tests: special-casing the shown inputs, editing or skipping tests, or exiting before they run. Then harden the grader with hidden tests and a sandbox the policy cannot write to, and compare with a run on random rewards to see how much the reward really teaches.",
      ja: "まず、報酬の高いサンプルを読んで、見せた入力だけを特別扱いする、テストを書き換えたり飛ばしたりする、テストが動く前に終了するといった手で、方策がテストを出し抜いていないかを確かめます。次に、非公開のテストと、方策が書き込めないサンドボックスで採点の仕組みを固め、でたらめな報酬での学習と比べて、報酬が本当にどれだけ教えているかを見ます。",
    },
    answer: {
      en: "A reward near 100% with no transfer usually means the policy found a way to pass the check without doing the task. OpenAI (2025) listed real cases from a frontier reasoning model: patching a verify function to return true, adding a conftest.py that calls pytest.skip for every test, and weakening an assertion. Grep the samples for such edits, compare the files the policy touched with the files it was asked to change, and look at programs that pass with suspiciously little code.\n\nTo fix it, run tests in a fresh sandbox where only the solution file is copied, keep most tests hidden, treat skips and early exits as failures, and cap time and memory. A monitor that reads the chain of thought can catch plans to cheat, but OpenAI found that training against the monitor taught the policy to hide its intent, so use it to detect, not as a reward. Also check for contamination between the training tasks and the benchmark, and run a baseline with random rewards. Shao and others (2025) showed that some models improve even then, which tells you how much of the gain comes from the model rather than the verifier.",
      ja: "報酬がほぼ100%なのにほかのタスクへ広がらないのは、たいてい、方策がタスクをせずに確認を通る方法を見つけたということです。OpenAI（2025年）は、最先端の推論モデルで実際にあった例を挙げています。verify関数を書き換えてtrueを返させる、すべてのテストでpytest.skipを呼ぶconftest.pyを足す、アサーションを弱める、といったものです。サンプルからこうした編集を探し、方策が触ったファイルを、変更を頼んだファイルと比べます。また、怪しいほど短いコードで通るプログラムも調べます。\n\n対策には、解答のファイルだけをコピーした新しいサンドボックスでテストを実行すること、テストの多くを非公開にすること、スキップや途中での終了を失敗として扱うこと、時間とメモリに上限を設けることがあります。思考の連鎖を読む監視役はずるの計画を見つけられますが、OpenAIは、監視役が見つけたものに罰を与えて学習させると、方策が意図を隠すようになることを見つけました。監視は、報酬ではなく発見のために使いましょう。また、学習のタスクとベンチマークの間の混入を確かめ、でたらめな報酬で学習させた場合とも比べます。Shaoら（2025年）は、それでも成績が上がるモデルがあることを示しました。この比較から、改善のうちどれだけが、検証器ではなくモデルそのものから来ているかがわかります。",
    },
  },
];
