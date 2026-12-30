import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "In SFT on chat data, which tokens should carry loss, and what goes wrong if the end-of-turn token is left out?",
      ja: "会話データでSFTをするとき、どのトークンを損失の対象にするべきですか？また、メッセージの終わりを示すトークンを対象から外すと、何が起きますか？",
    },
    short: {
      en: "Usually only the assistant's answer tokens and the token that ends each answer. Without the end token in the loss, the model never learns to stop and keeps writing.",
      ja: "ふつうは、アシスタントの答えのトークンと、各答えを終えるトークンだけです。終わりのトークンを損失に入れないと、モデルは止まり方を学べず、いつまでも書き続けます。",
    },
    answer: {
      en: "The prompt, the system message, and the template's headers are given at run time, so the model only has to read them. Putting them in the loss spends the model's effort on imitating users. In multi-turn data, every assistant turn carries loss, not only the last one.\n\nThe end token, such as <|im_end|> or <|eot_id|>, is easy to forget because it is not a word of the answer. A model that never learned to emit it runs on past the answer, often writing the next user message itself. A good check is to decode one training example with its mask and look at exactly which tokens are targets.",
      ja: "プロンプトやシステムのメッセージ、テンプレートの見出しは、モデルを使うときに与えられるものなので、モデルは読むだけで十分です。これらを損失に入れると、ユーザーのまねをすることに学習の力を使ってしまいます。また、何往復もある会話では、最後だけでなく、アシスタントのすべての発言が損失の対象になります。\n\n<|im_end|>や<|eot_id|>のような終わりのトークンは、答えの言葉ではないので忘れられがちです。これを出すことを学んでいないモデルは、答えのあとも書き続け、次のユーザーの発言まで自分で書いてしまうことがよくあります。学習用の例を1つマスクと一緒にデコードし、どのトークンが目標になっているかを実際に見て確かめるとよいでしょう。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "LIMA tuned a 65B model on only 1,000 examples. What does that suggest about what SFT does, and what are the limits of that claim?",
      ja: "LIMAは、65Bのモデルをたった1,000件の例で学習しました。このことから、SFTが何をしているといえますか？また、その主張にはどのような限界がありますか？",
    },
    short: {
      en: "It suggests that SFT mostly teaches the format and style of answers, while the knowledge comes from pre-training. The claim is a hypothesis, measured by people rating answers, and a small set cannot cover every skill or fix knowledge the base model lacks.",
      ja: "SFTはおもに答えの形式と話し方を教え、知識は事前学習から来る、ということを示唆しています。ただし、これは人が答えを評価して得た仮説で、少ない例ではすべての能力を扱えず、ベースモデルにない知識を補うこともできません。",
    },
    answer: {
      en: "LIMA's authors call it the Superficial Alignment Hypothesis. The evidence is that a strong base model, given 1,000 diverse and carefully written answers, produced responses that people rated as good as or better than GPT-4's in 43% of cases.\n\nThe result has limits. It depends on a very strong base model, on the quality and variety of the examples, and on what the raters asked about. SFT on few examples also copies their mistakes and their narrowness, and it can make the model forget. In practice, labs still use SFT on much more data, followed by preference tuning, so treat the hypothesis as a useful guide, not a law.",
      ja: "LIMAの著者たちは、これを「表面的なアラインメント仮説（Superficial Alignment Hypothesis）」と呼んでいます。根拠は、強いベースモデルに、多様で丁寧に書かれた1,000件の答えを与えたところ、43%の場面でGPT-4と同等かそれ以上によいと評価される答えを出したことです。\n\n限界もあります。この結果は、とても強いベースモデルと、例の質と多様さ、そして評価者が何を質問したかに左右されます。また、少ない例でのSFTは、その例の間違いや偏りまでまねし、モデルに知識を忘れさせることもあります。実際には、各研究所は今でもずっと多くのデータでSFTを行い、そのあとで選好による学習も行っています。そのため、この仮説は法則ではなく、役に立つ目安と考えましょう。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "After SFT, your model is better at chat but worse at a benchmark it used to do well on. What would you try?",
      ja: "SFTのあと、モデルは会話がうまくなりましたが、以前は得意だったベンチマークの点数が下がりました。どのような対策を試しますか？",
    },
    short: {
      en: "Treat it as forgetting: train fewer steps with a lower learning rate, mix more varied tasks and some pre-training text into the data, or train a LoRA adapter, the small add-on of the next page, instead of all the weights.",
      ja: "忘却が起きていると考えます。ステップ数を減らして学習率を下げる、多様なタスクや事前学習の文章をデータに混ぜる、すべての重みではなく、次のページで学ぶ小さな追加部品であるLoRAのアダプターだけを学習する、などを試します。",
    },
    answer: {
      en: "First check that it is real. Run the benchmark with the same chat template and decoding settings as before, because a template mismatch alone can lower a score.\n\nIf the drop is real, measure the benchmark during training, not only at the end, to see when it starts. Then try the fixes one at a time: fewer epochs and a lower learning rate, a more varied mix of tasks, replaying a little pre-training data, as InstructGPT did, and parameter-efficient tuning. Biderman and others found in 2024 that LoRA forgets less than full fine-tuning, but also learns less of the new task.",
      ja: "まず、本当に下がっているのかを確かめます。チャットテンプレートとデコードの設定を以前と同じにして、ベンチマークを測り直します。テンプレートが合っていないだけで、点数が下がることがあるからです。\n\n本当に下がっているなら、最後だけでなく学習の途中でもベンチマークを測り、いつ下がり始めるのかを調べます。そのうえで、対策を1つずつ試します。エポック数を減らして学習率を下げる、タスクの種類を増やす、InstructGPTのように事前学習のデータを少し混ぜる、パラメータ効率のよいファインチューニングを使う、などです。Bidermanらは2024年に、LoRAはフルファインチューニングよりも忘れにくいものの、新しいタスクを学ぶ量も少ないことを示しました。",
    },
  },
];
