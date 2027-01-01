import type { Terms } from "./types";

export const terms = {
  fineTuning: {
    home: "align/sft",
    term: { en: "fine-tuning", ja: "ファインチューニング" },
    def: { en: "Training an already trained model a little more on new examples, to teach it a specific behavior.", ja: "学習済みのモデルを新しい例で少しだけ追加学習し、特定のふるまいを教えることです。" },
  },
  baseModel: {
    home: "align/sft",
    term: { en: "base model", ja: "ベースモデル" },
    def: { en: "A language model right after pre-training. It continues text well, but nobody has taught it to answer or follow instructions.", ja: "事前学習を終えたばかりの言語モデルです。文章の続きはうまく書けますが、質問に答えることや指示に従うことは、まだ教わっていません。" },
  },
  supervisedFineTuning: {
    home: "align/sft",
    term: { en: "supervised fine-tuning (SFT)", ja: "教師ありファインチューニング（SFT）" },
    def: { en: "Fine-tuning on example conversations with good answers, using the usual next-token loss on the answers.", ja: "よい答えの入った会話の例を使うファインチューニングです。答えの部分に、いつもの次トークン予測の損失を使います。" },
  },
  chatTemplate: {
    home: "align/sft",
    term: { en: "chat template", ja: "チャットテンプレート" },
    def: { en: "The fixed way a conversation is written as one row of tokens, with special tokens that mark who speaks and where each message ends.", ja: "会話を1列のトークンとして書くときの決まった形式です。だれが話しているかや、各メッセージの終わりを、特殊トークンで示します。" },
  },
  lossMask: {
    home: "align/sft",
    term: { en: "loss mask", ja: "損失マスク" },
    def: { en: "A list of yes or no, one per token, that says which predictions count toward the loss.", ja: "トークンごとの「はい」か「いいえ」の並びで、どの予測を損失に数えるかを決めます。" },
  },
  instructionTuning: {
    home: "align/sft",
    term: { en: "instruction tuning", ja: "インストラクションチューニング" },
    def: { en: "Fine-tuning on many tasks written as instructions with good responses, so that the model also follows instructions it has never seen.", ja: "指示の形で書いた多くのタスクと、そのよい応答で行うファインチューニングです。見たことのない指示にも従えるようにします。" },
  },
  catastrophicForgetting: {
    home: "align/sft",
    term: { en: "catastrophic forgetting", ja: "破滅的忘却" },
    def: { en: "When training a network on new data makes it lose much of what it had learned before.", ja: "ネットワークを新しいデータで学習すると、それまでに学んだことの多くが失われてしまう現象です。" },
  },
  fullFineTuning: {
    home: "align/peft",
    term: { en: "full fine-tuning", ja: "フルファインチューニング" },
    def: { en: "Fine-tuning that changes every weight of the model.", ja: "モデルのすべての重みを変えるファインチューニングです。" },
  },
  frozenWeights: {
    home: "align/peft",
    term: { en: "frozen weights", ja: "凍結した重み" },
    def: { en: "Weights that are kept as they are during training. They get no updates, so they need no gradients or optimizer state.", ja: "学習中も変えずに保持される重みです。更新しないので、勾配もオプティマイザの状態も必要ありません。" },
  },
  peft: {
    home: "align/peft",
    term: { en: "parameter-efficient fine-tuning (PEFT)", ja: "パラメータ効率のよいファインチューニング（PEFT）" },
    def: { en: "Fine-tuning that freezes the model and trains only a small number of new or chosen parameters.", ja: "モデルを凍結し、新しく足したパラメータか、選んだ一部のパラメータだけを学習するファインチューニングです。" },
  },
  adapter: {
    home: "align/peft",
    term: { en: "adapter", ja: "アダプター" },
    def: { en: "A small set of trainable weights added to a frozen model, so it learns one task. Adapters for different tasks can be swapped on the same model.", ja: "凍結したモデルに足す、学習できる小さな重みのまとまりで、これを使ってタスクを1つ学びます。同じモデルで、タスクごとにアダプターを付け替えられます。" },
  },
  lora: {
    home: "align/peft",
    term: { en: "LoRA (low-rank adaptation)", ja: "LoRA（低ランク適応）" },
    def: { en: "An adapter that learns the change of a weight matrix as the product of two thin matrices, so the change has a low rank.", ja: "重み行列の変化を、2つの細い行列の積として学ぶアダプターです。そのため、変化のランクは低くなります。" },
  },
  mergeAdapter: {
    home: "align/peft",
    term: { en: "merging an adapter", ja: "アダプターの統合" },
    def: { en: "Adding a trained LoRA update into the frozen weights once, so the model runs as fast as before.", ja: "学習したLoRAの更新を、凍結した重みに一度だけ足し込むことです。こうすると、モデルは元と同じ速さで動きます。" },
  },
  qlora: {
    home: "align/peft",
    term: { en: "QLoRA", ja: "QLoRA" },
    def: { en: "LoRA on a frozen model whose weights are stored in 4 bits each, which cuts the memory for fine-tuning further.", ja: "凍結したモデルの重みを1つあたり4ビットで保存し、そこにLoRAをつける方法です。ファインチューニングに必要なメモリがさらに減ります。" },
  },
  nf4: {
    home: "align/peft",
    term: { en: "4-bit NormalFloat (NF4)", ja: "4ビットNormalFloat（NF4）" },
    def: { en: "A way to store a number in 4 bits, with its 16 possible values placed to suit weights that follow a bell curve.", ja: "数を4ビットで保存する形式です。表せる16個の値を、釣り鐘型の分布に従う重みに合うように配置します。" },
  },
  knowledgeDistillation: {
    home: "align/distillation",
    term: { en: "knowledge distillation", ja: "知識蒸留" },
    def: { en: "Training a small model to copy what a big model outputs, so the small one keeps much of the big one's skill.", ja: "大きなモデルが出す答えをまねるように小さなモデルを学習させ、大きなモデルの能力の多くを小さなモデルが保持するようにすることです。" },
  },
  teacherModel: {
    home: "align/distillation",
    term: { en: "teacher model", ja: "教師モデル" },
    def: { en: "In distillation, the big trained model whose outputs become the targets.", ja: "蒸留で、その出力を生徒の目標として使う、学習済みの大きなモデルです。" },
  },
  studentModel: {
    home: "align/distillation",
    term: { en: "student model", ja: "生徒モデル" },
    def: { en: "In distillation, the smaller model trained to copy the teacher.", ja: "蒸留で、教師をまねるように学習する、より小さなモデルです。" },
  },
  transferSet: {
    home: "align/distillation",
    term: { en: "transfer set", ja: "転移セット" },
    def: { en: "The inputs on which the teacher's outputs are recorded and the student is trained.", ja: "教師の出力を記録し、生徒を学習させるのに使う入力の集まりです。" },
  },
  hardLabel: {
    home: "align/distillation",
    term: { en: "hard label", ja: "ハードラベル" },
    def: { en: "A target that names one class with 100% and gives every other class 0%.", ja: "1つのクラスに100%、ほかのすべてのクラスに0%をつける目標です。" },
  },
  softTargets: {
    home: "align/distillation",
    term: { en: "soft targets", ja: "ソフトターゲット" },
    def: { en: "A teacher's full probability distribution over the classes, used as the target for a student instead of one right answer.", ja: "教師が全クラスに出す確率分布そのものです。正解1つの代わりに、生徒の目標として使います。" },
  },
  sequenceDistillation: {
    home: "align/distillation",
    term: { en: "sequence-level distillation", ja: "系列レベルの蒸留" },
    def: { en: "Distillation in which the teacher writes whole outputs, and the student is fine-tuned on that text as if it were human-written data.", ja: "教師に出力全体を書かせ、その文章を人が書いたデータのように使って、生徒をファインチューニングする蒸留です。" },
  },
  policyGradient: {
    home: "align/rl",
    term: { en: "policy gradient", ja: "方策勾配" },
    def: { en: "The gradient of the expected reward with respect to a policy's parameters, estimated from sampled actions and their rewards.", ja: "方策のパラメータに対する、報酬の期待値の勾配です。サンプリングした行動とその報酬から推定します。" },
  },
  reinforce: {
    home: "align/rl",
    term: { en: "REINFORCE", ja: "REINFORCE" },
    def: { en: "The simplest policy gradient method: sample an action, then change the parameters along the gradient of its log-probability, times its reward.", ja: "いちばん単純な方策勾配法です。行動をサンプリングし、その対数確率の勾配に報酬を掛けた向きにパラメータを動かします。" },
  },
  baseline: {
    home: "align/rl",
    term: { en: "baseline", ja: "ベースライン" },
    def: { en: "A number subtracted from the reward in a policy gradient, such as the average reward so far. It does not change the expected gradient, but it makes each estimate much less noisy.", ja: "方策勾配で報酬から引く数で、たとえばそれまでの報酬の平均です。勾配の期待値は変えませんが、1回ごとの推定のばらつきを大きく減らします。" },
  },
  advantage: {
    home: "align/rl",
    term: { en: "advantage", ja: "アドバンテージ" },
    def: { en: "How much better an action turned out than expected, measured as its reward minus a baseline. Positive makes the action more likely, negative less.", ja: "ある行動が、期待よりどれだけよかったかです。報酬からベースラインを引いた値で、正ならその行動は起こりやすく、負なら起こりにくくなります。" },
  },
  referenceModel: {
    home: "align/rl",
    term: { en: "reference model", ja: "参照モデル" },
    def: { en: "A frozen copy of the model from before RL, usually the SFT model, that the policy is compared with.", ja: "強化学習を始める前のモデルを凍結したコピーで、ふつうはSFTのモデルです。方策と比べるのに使います。" },
  },
  klPenalty: {
    home: "align/rl",
    term: { en: "KL penalty", ja: "KLペナルティ" },
    def: { en: "A cost subtracted from the reward that grows as the policy's probabilities move away from the reference model's, measured by KL divergence.", ja: "方策の確率が参照モデルの確率から離れるほど大きくなる、報酬から引くコストです。離れ具合はKLダイバージェンスで測ります。" },
  },
  rewardModel: {
    home: "align/reward-models",
    term: { en: "reward model", ja: "報酬モデル" },
    def: { en: "A model trained to give a score to an answer, so that it can stand in for people's judgments during RL.", ja: "答えに点数をつけるように学習したモデルです。強化学習のあいだ、人の判断の代わりをします。" },
  },
  pairwiseComparison: {
    home: "align/reward-models",
    term: { en: "pairwise comparison", ja: "一対比較" },
    def: { en: "A label that says which of two answers is better, instead of giving each a score.", ja: "それぞれに点数をつける代わりに、2つの答えのどちらがよいかを示すラベルです。" },
  },
  bradleyTerry: {
    home: "align/reward-models",
    term: { en: "Bradley–Terry model", ja: "Bradley–Terryモデル" },
    def: { en: "A model of pairwise comparisons. Each item has a score, and the chance that one beats another is the sigmoid of the difference of their scores.", ja: "一対比較のモデルです。それぞれの項目に点数があり、一方が他方に勝つ確率は、点数の差のシグモイドで表されます。" },
  },
  labelNoise: {
    home: "align/reward-models",
    term: { en: "label noise", ja: "ラベルノイズ" },
    def: { en: "Labels that are wrong or that contradict each other, from mistakes, haste, or real disagreement between people.", ja: "間違っていたり、互いに食い違ったりしているラベルです。うっかりや急ぎ、人どうしの本当の意見の違いから生じます。" },
  },
  rlaif: {
    home: "align/reward-models",
    term: { en: "RLAIF", ja: "RLAIF" },
    def: { en: "Reinforcement learning from AI feedback: RLHF in which a model, not a person, writes the preference labels that train the reward model.", ja: "AIのフィードバックによる強化学習（reinforcement learning from AI feedback）です。報酬モデルを学習させる選好ラベルを、人ではなくモデルが書くRLHFです。" },
  },
  rewardHacking: {
    home: "align/reward-models",
    term: { en: "reward hacking", ja: "報酬ハッキング" },
    def: { en: "When a policy gets a high reward by exploiting flaws in the reward, instead of doing what the reward was meant to measure.", ja: "方策が、報酬が測ろうとしていたことをするのではなく、報酬の欠陥を突いて高い報酬を得ることです。" },
  },
  overoptimization: {
    home: "align/reward-models",
    term: { en: "reward over-optimization", ja: "報酬の過剰最適化" },
    def: { en: "Optimizing a learned reward so hard that its score keeps rising while the true quality it stood for falls.", ja: "学習した報酬を強く最適化しすぎて、点数は上がり続けるのに、それが表していたはずの本当の質が下がってしまうことです。" },
  },
  goodhartsLaw: {
    home: "align/reward-models",
    term: { en: "Goodhart's law", ja: "グッドハートの法則" },
    def: { en: "\"When a measure becomes a target, it ceases to be a good measure.\" Marilyn Strathern's 1997 wording of an idea from the economist Charles Goodhart in 1975.", ja: "「ある指標が目標になると、それはよい指標ではなくなる」という法則です。経済学者チャールズ・グッドハートが1975年に述べた考えを、マリリン・ストラザーンが1997年にこう言い表しました。" },
  },
  rlhf: {
    home: "align/preference",
    term: { en: "RLHF (reinforcement learning from human feedback)", ja: "RLHF（人のフィードバックによる強化学習）" },
    def: { en: "Tuning a model with RL, where the reward comes from a reward model trained on people's preferences. It usually follows SFT.", ja: "強化学習でモデルを調整する方法で、報酬は、人の選好で学習した報酬モデルが与えます。ふつうはSFTのあとに行います。" },
  },
  ppo: {
    home: "align/preference",
    term: { en: "PPO (proximal policy optimization)", ja: "PPO（近接方策最適化）" },
    def: { en: "A policy gradient method that reuses each batch of samples for several steps, clipping the probability ratio so that moving a token's probability far in one update earns nothing more.", ja: "サンプルの1つのバッチを何ステップか使い回す方策勾配法です。確率比をクリップして、1回の更新でトークンの確率を大きく動かしても、それ以上は得にならないようにします。" },
  },
  probabilityRatio: {
    home: "align/preference",
    term: { en: "probability ratio", ja: "確率比" },
    def: { en: "How much more likely the current policy makes an action than the policy that sampled it: π_new / π_old.", ja: "サンプリングしたときの方策に比べて、今の方策がその行動を何倍起こりやすくしているかです。π_new / π_oldで表します。" },
  },
  critic: {
    home: "align/preference",
    term: { en: "critic", ja: "クリティック" },
    def: { en: "A model trained to predict the reward still to come from each point of an answer, used as the baseline in PPO.", ja: "答えの途中の各点から、この先に得られる報酬を予測するように学習したモデルです。PPOでベースラインとして使います。" },
  },
  dpo: {
    home: "align/preference",
    term: { en: "DPO (direct preference optimization)", ja: "DPO（直接選好最適化）" },
    def: { en: "Training on preference pairs with a classification-style loss, so that the policy itself plays the reward model and no RL loop is needed.", ja: "選好の組で、分類のような損失を使って学習する方法です。方策そのものが報酬モデルの役を果たすので、強化学習のループがいりません。" },
  },
  implicitReward: {
    home: "align/preference",
    term: { en: "implicit reward", ja: "暗黙の報酬" },
    def: { en: "In DPO, β times log π / π_ref of an answer. It is the reward that the policy behaves as if it were maximizing.", ja: "DPOで、答えのlog π / π_refにβを掛けた値です。方策があたかもそれを最大化しているかのようにふるまう、という意味での報酬です。" },
  },
  grpo: {
    home: "align/preference",
    term: { en: "GRPO (group relative policy optimization)", ja: "GRPO（グループ相対方策最適化）" },
    def: { en: "A PPO-like method without a critic: it samples a group of answers per prompt and uses each answer's reward relative to the group as its advantage.", ja: "クリティックを使わない、PPOに似た方法です。プロンプトごとに答えのグループをサンプリングし、各答えのグループ内での相対的な報酬をアドバンテージにします。" },
  },
  rlvr: {
    home: "align/rlvr",
    term: { en: "RLVR (reinforcement learning with verifiable rewards)", ja: "RLVR（検証可能な報酬による強化学習）" },
    def: { en: "Reinforcement learning where a program, not a learned model, checks each answer and gives the reward, such as by comparing a math answer with the key or by running tests on code.", ja: "学習したモデルではなくプログラムが答えを確かめて報酬を与える強化学習です。数学の答えを正解と比べたり、コードにテストを実行したりします。" },
  },
  verifier: {
    home: "align/rlvr",
    term: { en: "verifier", ja: "検証器" },
    def: { en: "A program that checks whether an answer is right and returns the reward, such as 1 for right and 0 for wrong.", ja: "答えが正しいかどうかを確かめて報酬を返すプログラムです。たとえば、正しければ1、間違っていれば0を返します。" },
  },
  unitTest: {
    home: "align/rlvr",
    term: { en: "unit test", ja: "単体テスト" },
    def: { en: "A small program that runs one piece of code on a chosen input and checks that the output is the expected one.", ja: "コードの一部を決まった入力で動かし、出力が期待どおりかを確かめる小さなプログラムです。" },
  },
  formatReward: {
    home: "align/rlvr",
    term: { en: "format reward", ja: "フォーマット報酬" },
    def: { en: "A reward for laying out an answer as required, such as putting the thinking between <think> tags, whether or not the answer is right.", ja: "答えが正しいかどうかに関係なく、考えた過程を<think>タグの間に書くなど、決められた形で答えを書いたことに与える報酬です。" },
  },
  chainOfThought: {
    home: "align/rlvr",
    term: { en: "chain of thought", ja: "思考の連鎖" },
    def: { en: "The intermediate steps a model writes before its final answer. Jason Wei and colleagues showed in 2022 that asking for them helps large models reason.", ja: "モデルが最終的な答えの前に書く途中の過程です。2022年にJason Weiらは、これを書かせると大きなモデルの推論がよくなることを示しました。" },
  },
  reasoningModel: {
    home: "align/rlvr",
    term: { en: "reasoning model", ja: "推論モデル" },
    def: { en: "A language model trained, usually with RL, to write a long chain of thought before it answers, such as OpenAI o1 (2024) or DeepSeek-R1 (2025).", ja: "答える前に長い思考の連鎖を書くように、ふつうは強化学習で学習させた言語モデルです。OpenAI o1（2024年）やDeepSeek-R1（2025年）がその例です。" },
  },
  testTimeCompute: {
    home: "align/rlvr",
    term: { en: "test-time compute", ja: "テスト時の計算量" },
    def: { en: "The computation a model spends while it answers, such as writing a longer chain of thought or sampling many answers to choose from.", ja: "モデルが答えるときに使う計算量です。思考の連鎖を長く書いたり、多くの答えをサンプリングしてその中から選んだりすると増えます。" },
  },
  passAtK: {
    home: "align/rlvr",
    term: { en: "pass@k", ja: "pass@k（k回のうち1回以上正解する確率）" },
    def: { en: "The chance that at least one of k sampled answers to a problem is right, averaged over the problems.", ja: "1つの問題でサンプリングしたk個の答えのうち、少なくとも1つが正しい確率を、問題について平均したものです。" },
  },
  majorityVoting: {
    home: "align/rlvr",
    term: { en: "majority voting", ja: "多数決" },
    def: { en: "Sampling many answers to one question and returning the final answer that appears most often. Xuezhi Wang and colleagues called it self-consistency in 2022.", ja: "1つの質問に多くの答えをサンプリングし、いちばん多く現れた最終的な答えを返すことです。2022年に、Xuezhi Wangらはこれを自己一貫性と呼びました。" },
  },
} as const satisfies Terms;
