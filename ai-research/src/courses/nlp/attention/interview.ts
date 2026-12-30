import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why does scaled dot-product attention divide the scores by the square root of the key size?",
      ja: "スケール化内積アテンションでは、なぜスコアをキーの次元数の平方根で割るのですか？",
    },
    short: {
      en: "Because the usual size of a dot product grows with the square root of the number of terms. Without the division, softmax saturates for large keys and the gradient almost vanishes.",
      ja: "内積のふつうの大きさは、項の数の平方根に比例して大きくなるからです。割らないと、キーの次元が大きいときにソフトマックスが飽和し、勾配がほとんど消えてしまいます。",
    },
    answer: {
      en: "Assume the entries of the query and the key are independent, with mean 0 and variance 1. Each product then has variance 1, and the sum of d of them has variance d. Dividing by √d brings the variance back to 1, whatever d is.\n\nA good follow-up is why not divide by d. That would make the scores shrink toward 0 as d grows, and the weights would become nearly even. This argument only describes the start of training. Later the model can make queries and keys longer if it wants sharp weights. The division sets a good starting point.",
      ja: "クエリとキーの各要素が互いに独立で、平均0、分散1だとします。すると、積1つの分散は1で、d個の和の分散はdになります。√dで割れば、dがいくつでも、分散は1に戻ります。\n\n「なぜdで割らないのか」と続けて聞かれることもあります。dで割ると、dが大きいほどスコアが0に近づき、重みはほぼ均等になってしまいます。なお、この説明が当てはまるのは学習の始めだけです。そのあとは、鋭い重みが必要なら、モデルがクエリやキーを長くできます。割り算は、よい出発点を与えているのです。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Your next-token model reaches a very low training loss in minutes, but writes nonsense. How could attention be the cause?",
      ja: "次のトークンを予測するモデルの学習損失が、数分でとても低くなりました。ところが、文章を書かせると意味をなしません。アテンションが原因だとしたら、何が考えられますか？",
    },
    short: {
      en: "The causal mask is probably missing or shifted by one, so each position can see the token it has to predict. Copying it gives a low loss, but during generation that token does not exist yet.",
      ja: "因果マスクがないか、1つずれていて、予測するはずのトークンが見えている可能性が高いです。それを写せば損失は下がりますが、生成するときには、そのトークンはまだ存在しません。",
    },
    answer: {
      en: "Test it directly. Run the model on a text, change only the last token, and run it again. The outputs at all earlier positions must be exactly the same. If any of them moves, information leaks from the future.\n\nOther places to look are targets that were not shifted by one, a mask applied after softmax instead of before it, and padding tokens that are not masked. If the mask multiplies the weights by 0 after softmax, the rows no longer add up to 1, and the scores of the hidden tokens still influence the others.",
      ja: "直接確かめる方法があります。ある文章でモデルを動かし、最後のトークンだけを変えて、もう一度動かします。それより前の位置の出力は、まったく同じでなければなりません。1つでも変われば、未来の情報が漏れています。\n\nほかにも、正解のトークンを1つずらし忘れていないか、マスクをソフトマックスの前ではなく後に当てはめていないか、長さをそろえるためのパディングトークンを、マスクで隠しているかを調べます。ソフトマックスの後に重みに0を掛けると、行の合計が1にならず、隠したはずのトークンのスコアも、ほかの重みに影響してしまいます。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "What are the time and memory costs of self-attention, and when do they become a problem?",
      ja: "セルフアテンションの計算時間とメモリは、どのように増えますか？また、それが問題になるのは、どのようなときですか？",
    },
    short: {
      en: "For n tokens of size d, the scores take about n² × d operations, and storing the weights takes n² numbers per head. For short texts the MLP costs more, and for long texts the n² part wins.",
      ja: "d次元のトークンがn個あると、スコアを求めるのに約n² × d回の演算が必要で、重みを保存するにはヘッドごとにn²個の数が必要です。短い文章ではMLPのほうが重く、長い文章ではn²の部分が大半を占めます。",
    },
    answer: {
      en: "The MLP in the same block costs about 8 × n × d² multiplications, and making queries, keys, values, and the output costs another 4 × n × d². The two products of attention cost 2 × n² × d. So they cost as much as the other two parts together when n is about 6 times d. For a model with d = 4,096 that is about 25,000 tokens.\n\nMemory can hurt earlier. FlashAttention computes the same result without storing the n × n table. Other methods change the result, such as looking only at a local window. During generation, keys and values of earlier tokens are kept in a cache, and that cache grows with n, not n².",
      ja: "同じブロックのMLPには、約8 × n × d²回の掛け算が必要です。クエリ、キー、バリュー、出力を作るのにも4 × n × d²回かかります。一方、アテンションの2つの行列の積は、2 × n² × d回です。したがって、nがdの約6倍になると、この2つの積の計算量が、ほかの2つの部分を合わせた計算量に並びます。d = 4,096のモデルなら、約2万5000トークンです。\n\nメモリは、もっと早く問題になることがあります。FlashAttentionは、n × nの表を保存せずに、同じ結果を計算します。近くのトークンだけを見る方法のように、結果そのものを変えるものもあります。なお、文章を生成するときは、前のトークンのキーとバリューをキャッシュに保持します。このキャッシュは、n²ではなくnに比例して大きくなります。",
    },
  },
];
