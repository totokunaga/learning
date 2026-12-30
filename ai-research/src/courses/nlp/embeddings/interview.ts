import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "How does skip-gram with negative sampling learn word vectors, and why are the negative samples needed?",
      ja: "ネガティブサンプリングを使うスキップグラムは、単語のベクトルをどのように学習しますか？また、負例はなぜ必要なのですか？",
    },
    short: {
      en: "It raises the dot product of words that appear near each other and lowers it for random pairs. Without the random pairs, making every vector the same and long would already solve the task.",
      ja: "近くに出てくる単語どうしの内積を大きくし、ランダムに選んだ単語との内積を小さくします。負例がなければ、すべての単語を同じ向きの長いベクトルにするだけで、課題が解けてしまいます。",
    },
    answer: {
      en: "The original goal was to predict each neighbor with a softmax over the whole vocabulary. That means one score per word in the vocabulary for every training pair, which is slow. Negative sampling replaces it with a few yes-or-no questions. Is this pair real or random? The 2013 paper used 2 to 5 random words for large corpora and 5 to 20 for small ones.\n\nRandom words are drawn by how common they are, raised to the power 3/4, so rare words are picked a little more often than their share. Two words end up close when they have similar neighbors, even if they never appear next to each other. Cat and dog are an example.",
      ja: "もともとの目標は、語彙全体に対するソフトマックスで、隣の単語を予測することでした。しかし、それでは学習の組1つごとに、語彙の数だけスコアを計算することになり、時間がかかります。ネガティブサンプリングは、これを「この組は本物か、ランダムか」という、いくつかの二択の問題に置き換えます。2013年の論文では、大きなコーパスなら2個から5個、小さなコーパスなら5個から20個のランダムな単語を使いました。\n\nランダムな単語は、出てくる回数の4分の3乗に比例する確率で選びます。そのため、珍しい単語は、実際の割合より少し多めに選ばれます。2つの単語は、隣り合って出てこなくても、周りの単語が似ていれば近くなります。猫と犬がその例です。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Your search system embeds queries and documents. The query \"cannot log in\" returns pages about \"log in\", but not the page about password resets. What would you check?",
      ja: "ある検索システムは、質問と文書を埋め込みにして比べています。「ログインできない」と検索すると、「ログイン」のページは出てきますが、パスワードの再設定のページは出てきません。何を調べますか？",
    },
    short: {
      en: "I would check whether the embedding model was trained for search, because plain embeddings measure similar use and not \"this text answers that question\". Then I would build a small set of real queries with the right page for each and measure how often it appears in the top results.",
      ja: "ふつうの埋め込みが測るのは使われ方の近さで、「この文章がその質問に答えている」かどうかではないので、まず、その埋め込みモデルが検索のために学習されたものかを調べます。次に、実際の質問と正しいページの組を少し集め、正しいページが上位に出てくる割合を測ります。",
    },
    answer: {
      en: "Near vectors mean similar use. \"Can log in\" and \"cannot log in\" share almost every neighbor, so opposites often sit close together. A model for search is trained further on pairs of a question and a text that answers it, usually with contrastive learning.\n\nOther things to check are whether queries and documents went through the same model and the same preprocessing, whether long pages were squeezed into a single vector, and whether the similarity measure matches the one used in training. Adding plain keyword search often fixes names and error codes, which embeddings blur.",
      ja: "ベクトルが近いのは、使われ方が似ているという意味です。「ログインできる」と「ログインできない」は、周りの単語がほとんど同じなので、反対の意味でも近くに来ることがよくあります。検索用のモデルは、質問と、それに答える文章の組を使い、多くの場合は対照学習で、さらに学習しています。\n\nほかにも、質問と文書を同じモデルと同じ前処理に通しているか、長いページを1つのベクトルに押し込んでいないか、学習のときと同じ類似度を使っているかを調べます。また、固有名詞やエラーコードは埋め込みでは区別しにくいので、ふつうのキーワード検索を組み合わせると、改善することがよくあります。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why did contextual embeddings replace static ones for most language tasks?",
      ja: "ほとんどの言語のタスクで、静的埋め込みの代わりに文脈つき埋め込みが使われるようになったのは、なぜですか？",
    },
    short: {
      en: "Because one vector per word has to average all of its meanings, and it cannot use the rest of the sentence. A contextual model gives the same word a different vector in each sentence.",
      ja: "1つの単語に1つのベクトルでは、すべての意味の平均になってしまい、文のほかの部分も使えないからです。文脈つきのモデルなら、同じ単語でも、文ごとに違うベクトルになります。",
    },
    answer: {
      en: "\"Bank\" is the usual example. In the GloVe table on this page, its neighbors are all about finance, because news text uses that meaning most. The river bank is lost. A 2019 study of ELMo, BERT, and GPT-2 found that on average less than 5% of the variation in a word's contextual vectors could be explained by a single static vector.\n\nStatic vectors still have a place. They are tiny and fast, they need no GPU, and they are easy to inspect. For simple matching on a small device they can be enough.",
      ja: "よく使われる例はbankです。このページのGloVeの表では、bankの近くにあるのは金融の単語ばかりです。ニュースでは、この意味で使われることがいちばん多いからです。「川岸」という意味は失われています。ELMo、BERT、GPT-2を調べた2019年の研究では、文脈つきベクトルのばらつきのうち、1つの静的なベクトルで説明できるのは、平均で5%未満でした。\n\nそれでも、静的なベクトルが役に立つ場面はあります。小さくて速く、GPUも不要で、中身を調べるのも簡単です。小さな端末での単純な照合なら、これで足りることもあります。",
    },
  },
];
