import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "What does a bag-of-words model lose, and when is it still a good choice?",
      ja: "バッグ・オブ・ワーズでは何が失われますか？また、それでもよい選択になるのは、どのようなときですか？",
    },
    short: {
      en: "It loses the order of the words, so sentences with the same words and opposite meanings look equal. It is still a good choice when single words give the answer away and you need something fast and simple.",
      ja: "語順が失われるので、同じ単語でできた正反対の意味の文が、まったく同じに見えてしまいます。それでも、単語だけで答えの見当がつき、速くて単純な方法がほしいときには、よい選択です。",
    },
    answer: {
      en: "Spam filtering and sorting news by topic work well with counts. Such a model trains in seconds, and you can read its weights to see which words mattered.\n\nIt also makes a good baseline. If a large neural network barely beats it, then the task may be easy, or the test set may be flawed. Counting pairs or triples brings back some of the order, but the number of possible groups explodes, and most of them never appear in the training data.",
      ja: "迷惑メールの判定や、ニュースをテーマ別に分ける課題では、数えるだけでもよい結果が出ます。学習は数秒で終わり、重みを見れば、どの単語が効いたかもわかります。\n\nまた、比較の基準（ベースライン）としても役に立ちます。大きなニューラルネットワークがこれとほとんど変わらない成績なら、課題がやさしすぎるか、テストデータに問題があるのかもしれません。2語や3語の組を数えれば語順は少し戻りますが、ありうる組の数が爆発的に増え、そのほとんどは学習データに一度も出てきません。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why does Zipf's law make language hard to learn from data?",
      ja: "ジップの法則は、なぜ言葉をデータから学ぶことを難しくするのですか？",
    },
    short: {
      en: "Because most different words appear only a few times, even in a huge corpus. A model sees too few examples of each to learn it well on its own.",
      ja: "巨大なコーパスでも、ほとんどの種類の単語は数回しか出てこないからです。1つずつ別々に学ぶには、例が少なすぎます。",
    },
    answer: {
      en: "More data does not make the tail go away. It shows you more examples of the words you had, and it also brings new rare words. The same happens with facts, names, and languages. A few get most of the text.\n\nModern models respond in two ways. Subword tokens build rare words from common pieces, and embeddings let similar words share what they learn. Researchers also check rare cases separately, because an average score is mostly about the common ones.",
      ja: "データを増やしても、この長い尾はなくなりません。すでにある単語の例は増えますが、新しい珍しい単語も入ってくるからです。同じことは、事実、人名、言語の種類についても起こります。少数のものが、文章の大部分を占めているのです。\n\n現在のモデルは、2つの方法でこれに対処しています。1つは、サブワードのトークンを使い、珍しい単語をよく出てくるかけらから組み立てる方法です。もう1つは、埋め込みを使い、似た単語どうしで学んだことを分け合う方法です。また、平均の成績はよく出てくる例でほとんど決まってしまうので、研究者は珍しい例を分けて評価します。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Give an example of a sentence that grammar alone cannot resolve. What does a model need to get it right?",
      ja: "文法だけでは意味が決まらない文の例を挙げてください。モデルが正しく読むには、何が必要ですか？",
    },
    short: {
      en: "\"The trophy does not fit in the suitcase because it is too big.\" The model needs to know that big things do not fit into small ones, and it needs to connect \"it\" with a word several places back.",
      ja: "「トロフィーがスーツケースに入らないのは、それが大きすぎるからです」という文です。大きい物は小さい入れ物に入らないという知識と、「それ」を離れた単語に結びつける仕組みが必要です。",
    },
    answer: {
      en: "Change \"big\" to \"small\", and \"it\" becomes the suitcase, although the grammar is the same. Pairs like this are called Winograd schemas. In 2012 Hector Levesque proposed them as a test of machine intelligence.\n\nThe knowledge comes from training on a lot of text. The connection is what attention provides, because each token can look directly at any earlier one. When you evaluate a model on such pairs, check that it did not simply memorize famous examples like this one.",
      ja: "「大きすぎる」を「小さすぎる」に変えると、文法は同じなのに、「それ」はスーツケースを指すようになります。このような文の組はWinograd schemaと呼ばれ、2012年にHector Levesqueが、機械の知能を測るテストとして提案しました。\n\n知識のほうは、大量の文章での学習から得られます。一方、離れた単語を結びつけるのはアテンションの役割で、各トークンは前にあるどのトークンでも直接見られます。なお、このような文で評価するときは、有名な例をモデルが丸暗記していないかも確かめる必要があります。",
    },
  },
];
