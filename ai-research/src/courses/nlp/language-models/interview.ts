import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why can a model that only predicts the next token give a probability to a whole document?",
      ja: "次のトークンを予測するだけのモデルが、文書全体の確率を出せるのは、なぜですか？",
    },
    short: {
      en: "Because of the chain rule of probability. The probability of the document is the product of the probabilities of its tokens, each given the tokens before it.",
      ja: "確率の連鎖律があるからです。文書全体の確率は、それぞれのトークンが、その前にあるトークンの後に来る確率を、すべて掛けたものになります。",
    },
    answer: {
      en: "The rule is exact, so nothing is lost by going from left to right. An approximation enters only when the model cuts the context, as an n-gram or a fixed window does.\n\nIn code you add the logarithms instead of multiplying, because a product of thousands of small numbers becomes too small to store. The average of the negative logarithms is the cross-entropy loss, and its exponential is the perplexity. When you compare two texts of different length, compare the average per token, because every extra token makes the product smaller.",
      ja: "この法則は厳密に成り立つので、左から右へ順に計算しても、何も失われません。近似になるのは、n-gramや固定のウィンドウのように、モデルが文脈を途中で切るときだけです。\n\nプログラムでは、掛け算の代わりに、対数をとって足し算をします。小さな数を何千個も掛けると、小さすぎて保存できなくなるからです。対数にマイナスをつけた値の平均が交差エントロピー損失で、それを指数関数に入れるとパープレキシティになります。長さの違う文章を比べるときは、1トークンあたりの平均で比べます。トークンが増えるほど、積は必ず小さくなるからです。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Two language models report a perplexity of 12 and 18 on the same test set. When can you not conclude that the first is better?",
      ja: "2つの言語モデルのパープレキシティが、同じテストセットで12と18でした。1つ目のほうがよいと言えないのは、どのような場合ですか？",
    },
    short: {
      en: "When they use different tokenizers, because perplexity is counted per token. It also fails if one model saw the test text during training.",
      ja: "パープレキシティは1トークンあたりの値なので、トークナイザーが違えば比べられません。片方のモデルが、学習中にテスト用の文章を見ていた場合も同じです。",
    },
    answer: {
      en: "A tokenizer that cuts text into many small pieces makes each piece easy to guess, so the perplexity per token drops while the text is predicted no better. To compare, turn both into the same unit, such as bits per byte. Take the total loss in bits and divide it by the number of bytes in the text.\n\nOther things to check are the context length given to each model, the treatment of the first tokens, and whether the text is close to what each was trained on. And a lower perplexity does not promise better answers to instructions, so measure the task you care about too.",
      ja: "文章を細かく分けるトークナイザーでは、1つずつのかけらを当てやすくなります。そのため、文章の予測がよくなっていなくても、1トークンあたりのパープレキシティは下がります。比べるには、1バイトあたりのビット数のように、同じ単位に直します。損失の合計をビットで求め、文章のバイト数で割ればよいのです。\n\nほかにも、それぞれのモデルに与えた文脈の長さ、最初のほうのトークンの扱い、テスト用の文章が学習データに近いかどうかを確かめます。また、パープレキシティが低くても、指示にうまく答えられるとは限らないので、実際に使いたいタスクでも測る必要があります。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "What does a neural language model do that a very large n-gram table cannot?",
      ja: "とても大きなn-gramの表にはできず、ニューラル言語モデルにできることは何ですか？",
    },
    short: {
      en: "It can predict well in a context it has never seen, because similar words share what was learned about them. A table knows only the exact contexts it counted.",
      ja: "似た単語から学んだことを使えるので、一度も見たことのない文脈でもうまく予測できます。表が知っているのは、数えたことのある文脈だけです。",
    },
    answer: {
      en: "The number of contexts grows as the vocabulary to the power of the context length. With 50,000 tokens, contexts of only 4 tokens already number about 6 × 10¹⁸. No corpus covers that, and no table could store it.\n\nA network stores a fixed number of weights instead. Each training step changes weights that many contexts use. The price is that a network can also be sure of something it never saw and that is false, while a table can point to the pages it counted. N-gram tables are still used where speed matters more than quality, for example to filter training data.",
      ja: "文脈の数は、語彙サイズを、文脈の長さの回数だけ掛け合わせた数です。語彙が5万なら、4トークンの文脈だけでも約6 × 10¹⁸通りあります。それをすべて含むコーパスはなく、表に保存することもできません。\n\n一方、ニューラルネットワークの重みの数は決まっています。学習の1ステップごとに変わる重みは、たくさんの文脈で共有されています。その代わり、ニューラルネットワークは、見たこともない間違った内容を、自信を持って答えてしまうこともあります。これに対して表なら、どのページで数えたかを示せます。n-gramの表は、学習データの選別のように、質よりも速さが大切な場面では、今でも使われています。",
    },
  },
];
