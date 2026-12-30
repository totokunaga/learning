import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Explain how byte-pair encoding builds a vocabulary, and how the finished tokenizer splits a new word.",
      ja: "バイト対符号化は、どのように語彙を作りますか？また、できあがったトークナイザーは、新しい単語をどのように分けますか？",
    },
    short: {
      en: "Training starts from single bytes and keeps joining the most common pair of neighbors until the vocabulary is full. A new word starts as bytes too, and the learned merges are applied in the order they were learned.",
      ja: "学習では、1バイトずつの状態から始めて、いちばん多い隣り合う組を、語彙がいっぱいになるまでくっつけ続けます。新しい単語もバイトに分けてから、学習した結合を、覚えた順に当てはめます。",
    },
    answer: {
      en: "The order matters. An early merge such as \"e\" with \"r\" was more common, so it is applied before a later one. When no merge fits any more, the pieces left are the tokens.\n\nTwo details come up in interviews. First, most tokenizers cut the text at spaces and marks before merging, so no token spans two words. Second, the space usually belongs to the word after it, so \"cat\" and \" cat\" are different tokens. That is why a space at the end of a prompt can hurt the answer.",
      ja: "大切なのは順番です。早い段階で覚えた結合ほど、よく出てくる組なので、先に当てはめます。どの結合も当てはまらなくなったとき、残ったかけらがトークンになります。\n\n面接では、次の2点もよく聞かれます。1つ目は、多くのトークナイザーが、結合の前に空白や記号で文章を区切ることです。そのため、2つの単語にまたがるトークンはできません。2つ目は、空白がふつう後ろの単語にくっつくことです。つまり、\"cat\"と\" cat\"は違うトークンです。プロンプトの末尾に空白があると答えが悪くなることがあるのは、このためです。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why not make the vocabulary ten times larger?",
      ja: "語彙を10倍に増やせばよいのではありませんか？なぜ、そうしないのですか？",
    },
    short: {
      en: "Because every entry needs its own row of weights at the input and often at the output, and rare entries get too few examples to learn from.",
      ja: "語彙の1つずつに、入力側と、多くの場合は出力側にも専用の重みが必要で、しかも珍しいトークンは学習に使える例が少なすぎるからです。",
    },
    answer: {
      en: "A larger vocabulary gives shorter sequences, and shorter sequences make training and generation cheaper. But the gain shrinks, because each new merge is rarer than the last. Meanwhile the model computes one score per entry at every position, so the last layer grows.\n\nVery rare tokens are also a risk. If a token hardly appears in the training data, its weights stay close to random, and the model behaves strangely when it meets that token. The best-known example is \" SolidGoldMagikarp\". In practice, vocabularies grew from about 50,000 in GPT-2 to between 100,000 and 200,000 in models from 2023 and 2024, partly to serve more languages.",
      ja: "語彙が大きいほどトークンの列は短くなり、学習も生成も安くすみます。しかし、新しい結合ほどめったに出てこないので、効果はだんだん小さくなります。一方で、モデルは各位置で語彙の数だけスコアを計算するため、最後の層は大きくなっていきます。\n\nまた、とても珍しいトークンは危険でもあります。学習データにほとんど出てこないトークンの重みは、最初のランダムな値に近いままです。そのため、モデルがそのトークンに出会うと、おかしな動きをします。\" SolidGoldMagikarp\"というトークンが、いちばん有名な例です。実際の語彙は、GPT-2の約5万から、2023年や2024年のモデルでは10万から20万に増えました。より多くの言語に対応することも、その理由の1つです。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "A model answers questions in English well but is slow and expensive in Japanese. How would you find out whether the tokenizer is the cause?",
      ja: "あるモデルは、英語の質問にはうまく答えますが、日本語では遅く、料金も高くなります。トークナイザーが原因かどうかを、どのように調べますか？",
    },
    short: {
      en: "Count the tokens for the same texts in both languages. If Japanese needs several times as many, both the time and the price grow with that factor.",
      ja: "同じ内容の文章を2つの言語で用意し、トークン数を数えます。日本語が何倍も多ければ、その分だけ時間も料金も増えます。",
    },
    answer: {
      en: "Take translated pairs, run only the tokenizer, and compare tokens per sentence. Also check how many tokens are parts of a character. A high share means the tokenizer saw little Japanese when it was trained.\n\nYou cannot swap the tokenizer of a finished model, because each ID is tied to a learned vector. You can choose a model with a better vocabulary, or add tokens and continue training on Japanese text so that the new vectors learn something.",
      ja: "翻訳の対になった文章を使い、トークナイザーだけを動かして、1文あたりのトークン数を比べます。文字の一部だけのトークンがどれだけあるかも調べます。その割合が高ければ、トークナイザーの学習データに日本語が少なかったと考えられます。\n\nただし、完成したモデルのトークナイザーだけを取り替えることはできません。IDの1つずつに、学習したベクトルが結びついているからです。できるのは、より適した語彙を持つモデルを選ぶか、トークンを追加して日本語の文章で学習を続け、新しいベクトルに意味を学ばせることです。",
    },
  },
];
