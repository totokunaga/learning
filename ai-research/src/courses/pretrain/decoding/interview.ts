import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer"],
    question: {
      en: "A model served with greedy decoding sometimes repeats the same sentence until it hits the length limit. What is going on, and what would you change?",
      ja: "貪欲デコードで動かしているモデルが、ときどき同じ文を繰り返し、長さの上限まで止まりません。何が起きていて、何を変えますか？",
    },
    short: {
      en: "Greedy decoding always takes the most likely token, and once a phrase has appeared, repeating it tends to become the most likely continuation, so the output locks into a loop. Switch to sampling with top-p around 0.9 or a moderate temperature, add a mild repetition penalty if needed, and make sure the end-of-text token is set as a stop token.",
      ja: "貪欲デコードはいつも確率がいちばん高いトークンを選びますが、ある言い回しが一度出ると、それを繰り返すのがいちばん確率の高い続きになりやすく、出力がループから抜けられなくなります。対策は、top-pを0.9くらいにするか中くらいの温度にしたサンプリングへの切り替え、必要なら弱い繰り返しペナルティの追加、そして文章の終わりを表すトークンが停止トークンに設定されているかの確認です。",
    },
    answer: {
      en: "Holtzman and colleagues measured this feedback: each time a phrase repeats, the model gives the next repetition a higher probability, so a decoder that always follows the highest probability has no way out. A wider beam makes it worse, because it searches harder for high probability. Sampling breaks the loop because a less likely token comes up now and then.\n\nA repetition penalty, as in CTRL, divides the positive logits and multiplies the negative logits of tokens already in the text, often by about 1.2. Set it too high and the model starts avoiding words it needs again, such as names and short function words. Hugging Face also offers no_repeat_ngram_size, which forbids any run of n tokens from appearing twice. Last, check the stop settings and the prompt format: a model that never sees the end token it was trained to write will run on to the limit.",
      ja: "Holtzmanらは、この自己強化を測っています。ある言い回しが繰り返されるたびに、モデルはもう一度繰り返す確率を高くするので、いつもいちばん高い確率に従うデコードでは抜け出せません。ビームを広げると、高い確率をもっと熱心に探すので、かえって悪くなります。サンプリングなら、ときどき確率の少し低いトークンが出るので、ループが切れます。\n\nCTRLのような繰り返しペナルティは、すでに文章にあるトークンについて、正のロジットをペナルティで割り、負のロジットにはペナルティを掛けます。値は1.2くらいがよく使われます。強くしすぎると、名前や短い機能語のように、もう一度使う必要がある語までモデルが避け始めます。Hugging Faceには、n個のトークンの並びが二度出るのを禁止するno_repeat_ngram_sizeもあります。最後に、停止の設定とプロンプトの形式を確かめます。学習で覚えた終わりのトークンを書く場面が来なければ、モデルは上限まで書き続けます。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Compare top-k and top-p sampling. When does a fixed k go wrong?",
      ja: "top-kサンプリングとtop-pサンプリングを比べてください。kを固定すると、どんなときにうまくいかないでしょうか？",
    },
    short: {
      en: "Top-k keeps a fixed number of tokens, while top-p keeps as many as it takes to cover probability p. A fixed k cuts good tokens when the distribution is flat and lets poor ones in when it is peaked, and top-p adapts to both.",
      ja: "top-kは決まった数のトークンを保持し、top-pは確率の合計がpに届くまで、必要な数だけトークンを保持します。kを固定すると、分布が平らなときにはよいトークンを切り捨て、とがっているときには合わないトークンまで入れてしまいますが、top-pはどちらの場合にも合わせられます。",
    },
    answer: {
      en: "Holtzman and colleagues showed both cases on human text. After some contexts, nearly all the probability sits on a few tokens, so a large k lets in tokens that do not fit. After others, many tokens are reasonable, so a small k makes the text generic. Top-p sets the size of the candidate set from the shape of the distribution at each step. The first stage on this page shows the same thing: with p = 0.9, a context where the model is sure keeps far fewer words than one where it is unsure.\n\nMin-p reaches a similar effect with a threshold relative to the top token's probability. The rules are often combined, and in Hugging Face temperature is applied first, so raising it changes which tokens survive the cut.",
      ja: "Holtzmanらは、人が書いた文章で両方の場合を示しました。ある文脈のあとでは、確率のほとんどが少数のトークンに集まるので、kが大きいと合わないトークンまで入ります。別の文脈のあとでは、合うトークンがたくさんあるので、kが小さいと文章がありきたりになります。top-pは、各ステップの分布の形から候補の数を決めます。このページの最初のステージでも同じことが見えます。p = 0.9にすると、モデルが確信している文脈では、迷っている文脈よりずっと少ない語しか保持されません。\n\nmin-pは、いちばん上のトークンの確率に対するしきい値で、似た効果を出します。これらの規則はよく組み合わせて使います。Hugging Faceでは温度を最初にかけるので、温度を上げると、どのトークンが切られずに残るかも変わります。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why does beam search work well for machine translation, but give dull text when asked to continue a story?",
      ja: "ビームサーチが、機械翻訳ではうまくいくのに、物語の続きを書かせると退屈な文章になるのはなぜですか？",
    },
    short: {
      en: "Because in translation the input pins down what the output should say, so the most likely output is usually a good one, while a story has many good continuations and the single most likely one is the generic, repetitive one.",
      ja: "翻訳では入力が出力の中身をほぼ決めるので、確率がいちばん高い出力はたいていよい訳になるからです。一方、物語には続け方がたくさんあり、その中で確率がいちばん高いものは、ありきたりで繰り返しの多い文章になります。",
    },
    answer: {
      en: "Holtzman and colleagues call tasks like translation and summarization directed generation: the output is tightly scoped by the input, so repetition and blandness matter less. In open-ended generation, probability spreads over many continuations. Human text is not the most probable one. Its probability per token rises and falls, while beam search keeps picking the safest token, and repeated phrases make themselves more likely.\n\nSearching harder does not fix this. Stahlberg and Byrne ran exact search on a Transformer translation model and found that the most likely output was the empty translation for more than half of the WMT15 English-German test sentences. Even in translation, beam search works partly because it is not exact, and scores are divided by length. The model's probability tells you what fits, which is not the same as what is good to read.",
      ja: "Holtzmanらは、翻訳や要約のような仕事を「方向の決まった生成」と呼びました。出力が入力によってしっかり範囲を決められているので、繰り返しや味気なさがあまり問題になりません。一方、自由に書かせる生成では、確率がたくさんの続け方に分かれます。人が書いた文章は、確率がいちばん高い文章ではありません。その確率はトークンごとに上下しますが、ビームサーチはいちばん無難なトークンを選び続け、繰り返された言い回しはますます確率が高くなっていきます。\n\nもっと熱心に探しても解決しません。StahlbergとByrneは、Transformerの翻訳モデルで厳密な探索を行い、WMT15の英語からドイツ語へのテスト文の半分以上で、確率がいちばん高い出力が空の訳になることを見つけました。翻訳でさえ、ビームサーチがうまくいくのは、探索が厳密ではないことと、点数を長さで割っていることのおかげでもあります。モデルの確率が教えてくれるのは何が文脈に合うかであって、読む価値のある文章かどうかではありません。",
    },
  },
];
