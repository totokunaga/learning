import type { Terms } from "./types";

export const terms = {
  naturalLanguageProcessing: {
    home: "nlp/nlp-basics",
    term: { en: "natural language processing (NLP)", ja: "自然言語処理（NLP）" },
    def: { en: "Getting computers to work with human language, for example to translate it, sort it, or answer questions.", ja: "翻訳、分類、質問への回答など、人の言葉をコンピュータで扱う技術です。" },
  },
  ambiguity: {
    home: "nlp/nlp-basics",
    term: { en: "ambiguity", ja: "曖昧さ" },
    def: { en: "When a word or sentence can be read in more than one way.", ja: "単語や文が、2通り以上に読めることです。" },
  },
  longRangeDependency: {
    home: "nlp/nlp-basics",
    term: { en: "long-range dependency", ja: "長距離依存" },
    def: { en: "When a word depends on another word far away in the text.", ja: "ある単語が、文章の中で遠く離れた単語に左右されることです。" },
  },
  bagOfWords: {
    home: "nlp/nlp-basics",
    term: { en: "bag of words", ja: "バッグ・オブ・ワーズ" },
    def: { en: "Describing a text only by how often each word appears. The order of the words is lost.", ja: "それぞれの単語が何回出てくるかだけで、文章を表す方法です。語順の情報は失われます。" },
  },
  corpus: {
    home: "nlp/nlp-basics",
    term: { en: "corpus", ja: "コーパス" },
    def: { en: "A large collection of text, used to study language or to train a model. The plural is corpora.", ja: "言葉の研究やモデルの学習のために集めた、大量の文章です。" },
  },
  zipfsLaw: {
    home: "nlp/nlp-basics",
    term: { en: "Zipf's law", ja: "ジップの法則" },
    def: { en: "Rank the words of a text from the most common to the rarest. A word ten times further down the list is about ten times rarer. It is a rough rule.", ja: "文章の単語を多い順に並べると、順位が10倍下がるごとに、出てくる回数は約10分の1になる、というおおよその法則です。" },
  },
  machineTranslation: {
    home: "nlp/nlp-basics",
    term: { en: "machine translation", ja: "機械翻訳" },
    def: { en: "Translating text from one language to another with a computer.", ja: "コンピュータで、文章をある言語から別の言語に訳すことです。" },
  },
  token: {
    home: "nlp/tokenization",
    term: { en: "token", ja: "トークン" },
    def: { en: "A piece of text that a model treats as one unit, such as a word, part of a word, or a mark.", ja: "単語、単語の一部、記号など、モデルが1つの単位として扱う文字のまとまりです。" },
  },
  tokenizer: {
    home: "nlp/tokenization",
    term: { en: "tokenizer", ja: "トークナイザー" },
    def: { en: "The program that cuts text into tokens, and joins tokens back into text.", ja: "文章をトークンに分け、トークンを文章に戻すプログラムです。" },
  },
  vocabulary: {
    home: "nlp/tokenization",
    term: { en: "vocabulary", ja: "語彙" },
    def: { en: "The fixed list of all tokens a model knows. Each one has a number, its ID.", ja: "モデルが知っているすべてのトークンの一覧です。それぞれに、IDという番号がついています。" },
  },
  subword: {
    home: "nlp/tokenization",
    term: { en: "subword", ja: "サブワード" },
    def: { en: "A piece that is longer than a letter and shorter than a word, such as \"est\" in \"newest\".", ja: "1文字より長く、単語より短いかけらです。たとえば「食べました」の「ました」です。" },
  },
  bytePairEncoding: {
    home: "nlp/tokenization",
    term: { en: "byte-pair encoding (BPE)", ja: "バイト対符号化（BPE）" },
    def: { en: "A way to build a vocabulary. Start with single characters or bytes, then join the most common pair of neighbors again and again.", ja: "語彙の作り方の1つです。1文字または1バイトから始めて、隣り合う組のうちいちばん多いものを、繰り返しくっつけていきます。" },
  },
  utf8: {
    home: "nlp/tokenization",
    term: { en: "UTF-8", ja: "UTF-8" },
    def: { en: "The usual way to store text as bytes. An English letter takes 1 byte, and most Japanese characters take 3.", ja: "文字をバイトで表す、いちばん一般的な方式です。英語の文字は1バイト、日本語の文字の多くは3バイトになります。" },
  },
  specialToken: {
    home: "nlp/tokenization",
    term: { en: "special token", ja: "特殊トークン" },
    def: { en: "A token that stands for a signal instead of text, such as the end of a document.", ja: "文字ではなく、文書の終わりなどの合図を表すトークンです。" },
  },
  embedding: {
    home: "nlp/embeddings",
    term: { en: "embedding", ja: "埋め込み" },
    def: { en: "A vector that stands for a token or another item. Similar items get nearby vectors.", ja: "トークンなどを表すベクトルです。似たものどうしは、近いベクトルになります。" },
  },
  oneHotVector: {
    home: "nlp/embeddings",
    term: { en: "one-hot vector", ja: "ワンホットベクトル" },
    def: { en: "A list as long as the vocabulary, with a 1 at the place of one word and 0 everywhere else.", ja: "語彙と同じ長さで、ある単語の場所だけが1、残りがすべて0のベクトルです。" },
  },
  distributionalHypothesis: {
    home: "nlp/embeddings",
    term: { en: "distributional hypothesis", ja: "分布仮説" },
    def: { en: "The idea that words which appear near similar words have similar meanings.", ja: "似た単語の近くに出てくる単語は、意味も似ているという考え方です。" },
  },
  skipGram: {
    home: "nlp/embeddings",
    term: { en: "skip-gram", ja: "スキップグラム" },
    def: { en: "A way to learn word vectors. The model sees one word and learns to predict the words around it.", ja: "単語のベクトルを学習する方法の1つです。1つの単語から、その周りの単語を予測するように学習します。" },
  },
  negativeSampling: {
    home: "nlp/embeddings",
    term: { en: "negative sampling", ja: "ネガティブサンプリング" },
    def: { en: "Training on a few random wrong pairs next to each true pair, instead of scoring the whole vocabulary.", ja: "語彙全体を計算する代わりに、正しい組1つにつき、ランダムに作った間違いの組をいくつか使って学習する方法です。" },
  },
  wordAnalogy: {
    home: "nlp/embeddings",
    term: { en: "word analogy", ja: "単語の類推" },
    def: { en: "A question such as \"man is to king as woman is to what?\".", ja: "「男性にとっての王は、女性にとっての何か」のような問題です。" },
  },
  embeddingBias: {
    home: "nlp/embeddings",
    term: { en: "embedding bias", ja: "埋め込みのバイアス" },
    def: { en: "When embeddings repeat a prejudice from the training text, such as linking a job to one gender.", ja: "職業を片方の性別と結びつけるなど、学習した文章にある偏見を、埋め込みが繰り返すことです。" },
  },
  staticEmbedding: {
    home: "nlp/embeddings",
    term: { en: "static embedding", ja: "静的埋め込み" },
    def: { en: "One fixed vector per word, the same in every sentence.", ja: "単語ごとに1つに決まっていて、どの文でも変わらないベクトルです。" },
  },
  contextualEmbedding: {
    home: "nlp/embeddings",
    term: { en: "contextual embedding", ja: "文脈化埋め込み" },
    def: { en: "A vector computed for a word in one particular sentence. The same word gets another vector in another sentence.", ja: "ある文の中にある単語について計算したベクトルです。同じ単語でも、文が変わればベクトルも変わります。" },
  },
  languageModel: {
    home: "nlp/language-models",
    term: { en: "language model", ja: "言語モデル" },
    def: { en: "A model that gives every possible next token a probability, based on the text so far.", ja: "ここまでの文章をもとに、次に来る可能性のあるトークンすべてに確率をつけるモデルです。" },
  },
  autoregressive: {
    home: "nlp/language-models",
    term: { en: "autoregressive", ja: "自己回帰" },
    def: { en: "Making a sequence one piece at a time, where each new piece depends on the pieces made before.", ja: "それまでに作った部分をもとに、次の1つを作ることを繰り返す、列の作り方です。" },
  },
  chainRuleOfProbability: {
    home: "nlp/language-models",
    term: { en: "chain rule of probability", ja: "確率の連鎖律" },
    def: { en: "The probability that several things all happen is the product of the probability of each one, given the ones before it.", ja: "いくつかのことがすべて起こる確率は、「それより前のことが起きたときに、それが起こる確率」をすべて掛けたものになる、という法則です。" },
  },
  nGram: {
    home: "nlp/language-models",
    term: { en: "n-gram", ja: "n-gram（nグラム）" },
    def: { en: "A group of n words or tokens in a row. A 2-gram has two.", ja: "連続したn個の単語やトークンのまとまりです。2-gramなら2個です。" },
  },
  dataSparsity: {
    home: "nlp/language-models",
    term: { en: "data sparsity", ja: "データスパースネス" },
    def: { en: "When there are so many possible cases that most of them never appear in the data.", ja: "ありうる場合の数が多すぎて、そのほとんどがデータに一度も出てこないことです。" },
  },
  smoothing: {
    home: "nlp/language-models",
    term: { en: "smoothing", ja: "平滑化" },
    def: { en: "Changing counts so that unseen cases get a small probability instead of 0.", ja: "見たことのない場合にも、0ではなく小さな確率を与えるように、数え方を調整することです。" },
  },
  contextWindow: {
    home: "nlp/language-models",
    term: { en: "context window", ja: "コンテキストウィンドウ" },
    def: { en: "The largest number of tokens a model can read at once.", ja: "モデルが一度に読めるトークンの最大の数です。" },
  },
  llm: {
    home: "nlp/language-models",
    term: { en: "large language model (LLM)", ja: "大規模言語モデル（LLM）" },
    def: { en: "A very large neural network trained on text to predict the next token.", ja: "大量の文章を使い、次のトークンを予測するように学習した、とても大きなニューラルネットワークです。" },
  },
  logit: {
    home: "nlp/language-models",
    term: { en: "logit", ja: "ロジット" },
    def: { en: "A raw score a model gives to one option, before softmax turns the scores into probabilities.", ja: "ソフトマックスで確率に変える前の、モデルが1つの選択肢につけた生のスコアです。" },
  },
  attention: {
    home: "nlp/attention",
    term: { en: "attention", ja: "アテンション" },
    def: { en: "A step where each token takes a weighted mix of information from other tokens.", ja: "各トークンが、ほかのトークンの情報を重みつきで混ぜ合わせて受け取る計算です。" },
  },
  query: {
    home: "nlp/attention",
    term: { en: "query", ja: "クエリ" },
    def: { en: "In attention, the vector that says what a token is looking for.", ja: "アテンションで、トークンが何を探しているかを表すベクトルです。" },
  },
  key: {
    home: "nlp/attention",
    term: { en: "key", ja: "キー" },
    def: { en: "In attention, the vector a query is compared with. The comparison scores how well this token matches what the query looks for.", ja: "アテンションで、クエリと比べるベクトルです。この比較で、そのトークンがクエリの探しているものにどれだけ合うかが決まります。" },
  },
  value: {
    home: "nlp/attention",
    term: { en: "value", ja: "バリュー" },
    def: { en: "In attention, the vector with the information a token hands to the tokens that look at it.", ja: "アテンションで、見に来たトークンに渡す中身を表すベクトルです。" },
  },
  selfAttention: {
    home: "nlp/attention",
    term: { en: "self-attention", ja: "セルフアテンション" },
    def: { en: "Attention where the tokens of one text look at each other.", ja: "1つの文章の中で、トークンどうしが互いを見るアテンションです。" },
  },
  crossAttention: {
    home: "nlp/attention",
    term: { en: "cross-attention", ja: "クロスアテンション" },
    def: { en: "Attention where the tokens of one text look at another text, an image, or other data.", ja: "ある文章のトークンが、別の文章や画像などを見るアテンションです。" },
  },
  causalMask: {
    home: "nlp/attention",
    term: { en: "causal mask", ja: "因果マスク" },
    def: { en: "A rule that lets each token look only at itself and the tokens before it.", ja: "それぞれのトークンが、自分と、それより前のトークンだけを見られるようにする決まりです。" },
  },
  attentionHead: {
    home: "nlp/attention",
    term: { en: "attention head", ja: "アテンションヘッド" },
    def: { en: "One set of matrices for queries, keys, and values. A layer runs many heads side by side.", ja: "クエリ、キー、バリューを作る行列の1組です。1つの層で、いくつものヘッドが並んで働きます。" },
  },
  multiHeadAttention: {
    home: "nlp/attention",
    term: { en: "multi-head attention", ja: "マルチヘッドアテンション" },
    def: { en: "Several attention heads run side by side on the same tokens. Their outputs are joined into one vector and mixed by one more matrix.", ja: "いくつものアテンションヘッドを、同じトークンに対して並べて動かす仕組みです。それぞれの出力をつなげて1つのベクトルにし、もう1つの行列で混ぜ合わせます。" },
  },
  transformerModel: {
    home: "nlp/transformer",
    term: { en: "Transformer", ja: "Transformer" },
    def: { en: "A neural network built from repeated attention and MLP blocks. Most LLMs are Transformers.", ja: "アテンションとMLPのブロックを繰り返して作るニューラルネットワークです。ほとんどのLLMはTransformerです。" },
  },
  transformerBlock: {
    home: "nlp/transformer",
    term: { en: "Transformer block", ja: "Transformerブロック" },
    def: { en: "One attention step followed by one MLP. A Transformer repeats it many times.", ja: "アテンション1回とMLP1回の組です。Transformerは、これを何度も繰り返します。" },
  },
  residualStream: {
    home: "nlp/transformer",
    term: { en: "residual stream", ja: "残差ストリーム" },
    def: { en: "The vector of a token as it runs through all blocks. Each part adds its result to it.", ja: "すべてのブロックを通り抜けていく、トークンのベクトルです。それぞれの部品が、自分の結果をここに足します。" },
  },
  unembedding: {
    home: "nlp/transformer",
    term: { en: "unembedding", ja: "逆埋め込み" },
    def: { en: "The last step of a language model. It turns the final vector of a token into one logit per word of the vocabulary.", ja: "言語モデルの最後の計算です。トークンの最終的なベクトルから、語彙の単語1つずつにロジットをつけます。" },
  },
  preNorm: {
    home: "nlp/transformer",
    term: { en: "pre-norm", ja: "Pre-Norm" },
    def: { en: "Normalizing the input of each part of a block, instead of the sum after it.", ja: "足し算のあとではなく、ブロックの各部品に入れる前に正規化することです。" },
  },
  encoder: {
    home: "nlp/transformer",
    term: { en: "encoder", ja: "エンコーダ" },
    def: { en: "A stack of blocks that reads a finished text. Every token may look at all the others.", ja: "完成した文章を読むための、ブロックの積み重ねです。どのトークンも、ほかのすべてのトークンを見られます。" },
  },
  decoder: {
    home: "nlp/transformer",
    term: { en: "decoder", ja: "デコーダ" },
    def: { en: "A stack of blocks that writes a text. Each token may look only at itself and earlier tokens.", ja: "文章を書くための、ブロックの積み重ねです。それぞれのトークンは、自分とそれより前のトークンだけを見られます。" },
  },
  positionalEncoding: {
    home: "nlp/positions",
    term: { en: "positional encoding", ja: "位置エンコーディング" },
    def: { en: "Any way to tell a model where each token stands in the text.", ja: "それぞれのトークンが文章のどこにあるかを、モデルに伝える方法です。" },
  },
  learnedPosition: {
    home: "nlp/positions",
    term: { en: "learned position embedding", ja: "学習型の位置埋め込み" },
    def: { en: "A table with one learned vector for each place, which is added to the token's vector.", ja: "場所ごとに学習したベクトルの表です。トークンのベクトルに足して使います。" },
  },
  sinusoidalEncoding: {
    home: "nlp/positions",
    term: { en: "sinusoidal encoding", ja: "正弦波エンコーディング" },
    def: { en: "A fixed vector for each place, made of sines and cosines of many speeds.", ja: "いろいろな速さのサインとコサインで作る、場所ごとに決まったベクトルです。" },
  },
  rope: {
    home: "nlp/positions",
    term: { en: "rotary position embedding (RoPE)", ja: "回転位置埋め込み（RoPE）" },
    def: { en: "Turning each query and key by an angle that grows with its position, so that scores depend on distance.", ja: "クエリとキーを、位置に比例する角度だけ回す方法です。スコアが距離で決まるようになります。" },
  },
  alibi: {
    home: "nlp/positions",
    term: { en: "attention with linear biases (ALiBi)", ja: "線形バイアスつきアテンション（ALiBi）" },
    def: { en: "Lowering each attention score in proportion to the distance between the two tokens.", ja: "2つのトークンの距離に比例して、アテンションのスコアを下げる方法です。" },
  },
  positionInterpolation: {
    home: "nlp/positions",
    term: { en: "position interpolation", ja: "位置補間" },
    def: { en: "Squeezing the positions of a long text into the range a model saw in training.", ja: "長い文章の位置を縮めて、モデルが学習で見た範囲に収める方法です。" },
  },
  mixtureOfExperts: {
    home: "nlp/moe",
    term: { en: "mixture of experts (MoE)", ja: "混合エキスパート（MoE）" },
    def: { en: "A layer made of several networks, of which only a few work on each token.", ja: "いくつものネットワークからなる層です。それぞれのトークンを計算するのは、そのうちの少数だけです。" },
  },
  expert: {
    home: "nlp/moe",
    term: { en: "expert", ja: "エキスパート" },
    def: { en: "One of the small networks in a mixture of experts. In a Transformer it is an MLP.", ja: "混合エキスパートに入っている、小さなネットワークの1つです。Transformerでは、MLPです。" },
  },
  router: {
    home: "nlp/moe",
    term: { en: "router", ja: "ルーター" },
    def: { en: "A small learned layer that decides which experts work on a token.", ja: "トークンをどのエキスパートに計算させるかを決める、学習する小さな層です。" },
  },
  topKRouting: {
    home: "nlp/moe",
    term: { en: "top-k routing", ja: "top-kルーティング" },
    def: { en: "Sending each token only to the k experts that got the highest scores.", ja: "それぞれのトークンを、スコアが高い順にk個のエキスパートだけに送ることです。" },
  },
  expertCollapse: {
    home: "nlp/moe",
    term: { en: "expert collapse", ja: "エキスパートの崩壊" },
    def: { en: "When a few experts get almost all tokens and the others learn next to nothing.", ja: "少数のエキスパートにほとんどのトークンが集まり、残りのエキスパートがほとんど学習できなくなることです。" },
  },
  loadBalancing: {
    home: "nlp/moe",
    term: { en: "load balancing", ja: "負荷分散" },
    def: { en: "Keeping the number of tokens per expert roughly even.", ja: "それぞれのエキスパートに届くトークンの数を、だいたいそろえることです。" },
  },
  expertCapacity: {
    home: "nlp/moe",
    term: { en: "expert capacity", ja: "エキスパート容量" },
    def: { en: "The largest number of tokens an expert accepts from one batch.", ja: "1つのエキスパートが、1つのバッチから受け取るトークン数の上限です。" },
  },
  activeParameters: {
    home: "nlp/moe",
    term: { en: "active parameters", ja: "アクティブパラメータ" },
    def: { en: "The weights that take part in the computation for one token.", ja: "1つのトークンの計算に使われる重みです。" },
  },
} as const satisfies Terms;
