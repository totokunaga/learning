import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "Why does a mixture of experts need load balancing? Would the normal loss not find the best split by itself?",
      ja: "混合エキスパートに負荷分散が必要なのは、なぜですか？ふつうの損失だけでは、最適な分け方は見つからないのですか？",
    },
    short: {
      en: "Because a small early advantage grows by itself. An expert that gets more tokens learns faster and is then chosen even more, while an expert with no tokens gets no gradient and learns nothing.",
      ja: "最初の小さな差が、自然に広がっていくからです。多くのトークンが届くエキスパートほど早く学習してさらに選ばれるようになる一方で、何も届かないエキスパートには勾配が来ないので、学習が進みません。",
    },
    answer: {
      en: "Top-k routing makes a hard choice, and the loss only sees the experts that were chosen. It has no way to know that an unused expert could have become better. So training stops at a poor split that looks fine from where it stands.\n\nThere is a second reason, which has nothing to do with quality. Experts are spread over GPUs, and a step ends when the slowest one is done. But do not push for perfect balance. If the extra loss is too strong, tokens go to experts that do not suit them. Track the load of each expert next to the normal loss, and tune the strength.",
      ja: "top-kルーティングは、選ぶか選ばないかをはっきり決めます。そして損失から見えるのは、選ばれたエキスパートだけなので、使われなかったエキスパートがもっとよくなれたかもしれないことは、わかりません。そのため、その時点からは問題なさそうに見える、よくない分け方のまま、学習が落ち着いてしまいます。\n\n性能とは関係のない理由もあります。エキスパートは複数のGPUに分かれていて、いちばん遅いGPUが終わるまで、次のステップに進めません。ただし、完全な均等を目指してはいけません。追加の損失が強すぎると、向いていないエキスパートにトークンが送られます。ふつうの損失と一緒に、エキスパートごとの負荷を記録しながら、強さを調整します。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Mixtral 8x7B uses about 13 billion parameters per token. Your GPU just fits a dense 13B model. Can you run Mixtral on it?",
      ja: "Mixtral 8x7Bは、1トークンあたり約130億個のパラメータを使います。あなたのGPUには、130億パラメータの密なモデルがちょうど入ります。このGPUでMixtralを動かせますか？",
    },
    short: {
      en: "Not as it is. All 47 billion weights must be ready, because any token may go to any expert, and that takes about 93 GB at 2 bytes per weight.",
      ja: "そのままでは動きません。どのトークンがどのエキスパートに送られるかわからないので、470億個の重みがすべて必要で、1個2バイトなら約93GBになります。",
    },
    answer: {
      en: "The 13 billion tell you the speed, not the memory. Loading experts only when they are needed sounds clever, but every block picks its own two experts for every token. You would copy weights to the GPU all the time, and that is far slower than the computation itself.\n\nWhat you can do is store the weights with fewer bits, split the model over several GPUs, or keep some experts in the computer's main memory and accept a slower answer. Also mention batches. With many users at once, nearly every expert is busy in every step, so the idle weights are idle for one token but not for the whole GPU.",
      ja: "130億という数からわかるのは速さで、メモリの量ではありません。必要なエキスパートだけを読み込めばよさそうに思えますが、どのブロックも、トークンごとに2つずつ選び直します。重みをずっとGPUにコピーし続けることになり、計算そのものよりもはるかに時間がかかります。\n\nできることは3つあります。重みを少ないビット数で保存すること、モデルを複数のGPUに分けること、そして一部のエキスパートをコンピュータのメインメモリに置き、答えが遅くなるのを受け入れることです。バッチについても触れましょう。大勢の利用者がいると、ほとんどのエキスパートが毎回使われます。1つのトークンから見れば休んでいる重みも、GPU全体で見れば休んでいません。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "A colleague wants to build a small model for lawyers. The plan is to find the law experts inside a large MoE model and delete the rest. How do you respond?",
      ja: "同僚が、弁護士向けの小さなモデルを作ろうとしています。大きなMoEモデルの中から「法律のエキスパート」を見つけて、残りを削除する計画です。どう答えますか？",
    },
    short: {
      en: "I would test the idea before trusting it, because experts seldom match topics. I would count which experts law texts use and compare that with other texts, and I expect the two counts to look much alike.",
      ja: "エキスパートが話題ごとに分かれていることはあまりないので、まず確かめます。法律の文章とほかの文章で、使われるエキスパートの割合を比べると、あまり違わないと予想します。",
    },
    answer: {
      en: "The makers of Mixtral did this count for several kinds of text and saw almost the same shares for arXiv papers, biology, and philosophy. The choice followed the form of the tokens more. So deleting experts would likely hurt law texts as well.\n\nIt is still a fair experiment. Remove the experts that law texts use least, one block at a time, and measure the loss on law texts against removing the same number at random. If the random choice is just as good, the plan has no basis. Fine-tuning a small dense model on law texts, or on answers of the large model, is a safer first step.",
      ja: "Mixtralの開発者たちは、いくつかの種類の文章で、この割合を実際に調べました。arXivの論文、生物学、哲学の文章で、割合はほとんど同じでした。行き先は、話題よりもトークンの形に左右されていました。そのため、エキスパートを削除すると、法律の文章でも性能が下がる可能性が高いです。\n\nそれでも、実験してみる価値はあります。法律の文章であまり使われないエキスパートを、ブロックごとに少しずつ取り除き、法律の文章での損失を測ります。それを、同じ数をランダムに取り除いた場合と比べます。差がなければ、この計画には根拠がありません。最初の一歩としては、小さな密なモデルを、法律の文章や大きなモデルの答えでファインチューニングするほうが確実です。",
    },
  },
];
