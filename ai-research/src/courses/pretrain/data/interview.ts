import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why do pre-training pipelines remove near copies of documents, and not only exact copies?",
      ja: "事前学習のパイプラインでは、なぜ完全な写しだけでなく、ほぼ同じ文書まで取り除くのですか？",
    },
    short: {
      en: "Because most copies on the web are not exact, and every copy spends compute on text the model has already seen and pushes it to memorize instead of generalize.",
      ja: "ウェブ上の写しのほとんどは、完全には一致しないからです。しかも写しがあると、すでに読んだ文章に計算を使うことになり、モデルは一般化よりも暗記に向かってしまいます。",
    },
    answer: {
      en: "The same article appears with a different header, a new footer, or a few edited words, so a hash of the whole text misses it. Repeated text is seen many times per epoch, which wastes training and raises the chance that the model reproduces it word for word. Lee and others (2021) found that models trained on deduplicated data emitted memorized text about ten times less often.\n\nNear copies are found by comparing shingles with Jaccard similarity, and MinHash with banding makes that cheap enough for billions of pages. The threshold is a choice: too low and you delete pages that only share a template, too high and copies survive. FineWeb also found that deduplicating all its crawl snapshots together hardly helped, so it deduplicated each snapshot on its own.",
      ja: "同じ記事でも、見出しや末尾が違ったり、数語が書き換えられていたりするので、文章全体のハッシュでは見つかりません。また、繰り返し出てくる文章は1エポックの中で何度も読まれるので、学習の無駄になるうえ、モデルがそれを一字一句そのまま出力しやすくなります。Leeら（2021年）は、重複除去したデータで学習したモデルは、暗記した文章を出力する回数が約10分の1になったと報告しています。\n\nほぼ同じ写しは、シングルの集合どうしをJaccard係数で比べて見つけます。MinHashとバンド分割を使えば、何十億ページでも現実的な費用で比べられます。どこで線を引くかは判断の問題です。低すぎるとテンプレートが同じだけのページまで消え、高すぎると写しが残ります。なお、FineWebでは、すべてのクロールのスナップショットをまとめて重複除去してもほとんど効果がなかったため、スナップショットごとに重複除去しました。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "A new model scores much higher on a benchmark than you expected. How would you check whether the test questions leaked into its training data?",
      ja: "新しいモデルが、あるベンチマークで予想よりずっと高い点を取りました。テスト問題が学習データに漏れていないかを、どのように確かめますか？",
    },
    short: {
      en: "Search the training data for long word sequences shared with each test item, then compare the score on clean items with the score on items that overlap.",
      ja: "各テスト問題と、長い単語の並びが一致する部分を学習データの中から探し、重なりのない問題と重なりのある問題とで点数を比べます。",
    },
    answer: {
      en: "GPT-3's authors looked for any 13 words in a row shared between a test item and the training data. Items with a match are \"dirty\", the rest are \"clean\". If the model does much better on dirty items, memorization is inflating the score, and the clean score is the honest one.\n\nAn n-gram check misses paraphrases and translations, so it is a lower bound. Other signs help: the model completing a test question word for word from its first half, or scores that drop sharply on a fresh set of questions written after the training data was collected.",
      ja: "GPT-3の著者たちは、テスト問題と学習データとで、13語続けて一致する部分を探しました。一致した問題を「汚れた」問題、それ以外を「きれいな」問題と呼びます。汚れた問題でだけ点数がずっと高ければ、暗記が点数を押し上げているので、信頼できるのはきれいな問題での点数です。\n\nただし、n-gramの一致では言い換えや翻訳を見つけられないので、この方法でわかるのは漏れの下限にすぎません。ほかの手がかりも役立ちます。たとえば、テスト問題の前半を見せるだけで、モデルが後半を一字一句そのまま続けられるかを調べます。また、学習データを集めたあとに作った新しい問題で、点数が大きく下がるかどうかも確かめます。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "A stricter quality classifier raised your model's benchmark scores. What might it have cost?",
      ja: "品質分類器を厳しくしたら、モデルのベンチマークの点数が上がりました。その代わりに、何を失った可能性がありますか？",
    },
    short: {
      en: "It may have thrown away useful text that does not look like its reference data, such as casual writing, code, lists, or the writing of some groups more than others.",
      ja: "基準にした文章と似ていない有用な文章を、捨ててしまったかもしれません。たとえば、くだけた文章、コード、箇条書きや、特定の集団が書いた文章などです。",
    },
    answer: {
      en: "A classifier learns what its positive examples look like. If those are Wikipedia and books, it rewards that style and punishes forums, recipes, and dialects. Studies found that C4's word blocklist removed text from and about minority groups more often, and that a GPT-3 style filter preferred school newspapers from wealthier, urban areas.\n\nBenchmarks often resemble the same reference text, so the scores can rise while the model gets worse at what users actually write. Check what was removed by reading samples, measure the loss on held-out text of many kinds, and keep some lower-scoring text, as GPT-3 did by sampling with its scores instead of cutting at one line.",
      ja: "分類器は、正例として与えた文章の特徴を学びます。正例がWikipediaや本なら、その文体を高く評価し、掲示板やレシピ、方言などを低く評価します。調査によると、C4の禁止語リストは、少数派の人々が書いた文章や少数派についての文章を、ほかより多く消していました。GPT-3と同じ種類のフィルタが、裕福な都市部の学校新聞を好むこともわかっています。\n\nベンチマークも基準と同じような文章で作られていることが多いので、点数が上がっても、利用者が実際に書く文章への対応はかえって悪くなるかもしれません。そこで、削除された文章を実際に読んで確かめ、さまざまな種類の文章で損失を測ります。また、GPT-3のように、1本の線で切らずにスコアに応じた確率で選べば、スコアの低い文章も少しは保持できます。",
    },
  },
];
