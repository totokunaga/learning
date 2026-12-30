import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "Estimate the training compute of a 70-billion-parameter model trained on 1.4 trillion tokens, and how long it takes on 1,024 H100s.",
      ja: "700億パラメータのモデルを1.4兆トークンで学習させるときの計算量と、それにH100を1,024個使ったときにかかる時間を見積もってください。",
    },
    short: {
      en: "C ≈ 6ND = 6 × 7 × 10¹⁰ × 1.4 × 10¹² ≈ 5.9 × 10²³ FLOPs. At 40% of the H100's dense bf16 peak of about 989 teraFLOPS, 1,024 GPUs deliver about 4 × 10¹⁷ FLOPs per second, so it takes about 17 days.",
      ja: "C ≈ 6ND = 6 × 7 × 10¹⁰ × 1.4 × 10¹² ≈ 5.9 × 10²³ FLOPです。H100のピーク性能（bf16の密な演算で約989テラFLOPS）の40%で動かすと、1,024個で毎秒約4 × 10¹⁷ FLOPになるので、約17日かかります。",
    },
    answer: {
      en: "The 6 is 2 FLOPs per parameter per token for the forward pass, a multiply and an add, plus about twice that for the backward pass. It leaves out attention over the context, which is small next to the weights for large models with ordinary context lengths.\n\nThe 40% is model FLOPs utilization: real runs lose time to communication between GPUs, memory traffic, and pipeline bubbles. Llama 3 405B reported 38 to 43%. Be careful with datasheets: NVIDIA's headline bf16 figure of 1,979 teraFLOPS assumes structured sparsity, which training does not use. Add a margin for failures and restarts.",
      ja: "6の内訳は、順伝播での掛け算と足し算の2FLOP（1パラメータ・1トークンあたり）と、逆伝播でのその約2倍です。文脈に対するアテンションの計算は入っていませんが、ふつうの文脈の長さなら、大きなモデルでは重みの計算に比べて小さな部分です。\n\n40%はモデルFLOPs使用率です。本物の学習では、GPU間の通信、メモリの読み書き、パイプラインバブル（待ち時間）で時間が失われます。Llama 3 405Bは38〜43%と報告しています。データシートには注意が必要です。NVIDIAが大きく載せているbf16の1,979テラFLOPSは構造化スパース性を前提にした値ですが、学習ではこの仕組みを使いません。さらに、故障や再開のための余裕も見込みます。",
    },
  },
  {
    tracks: ["scientist"],
    question: {
      en: "Why did Chinchilla reach a different answer from Kaplan et al. about how to spend compute?",
      ja: "計算量の使い方について、ChinchillaがKaplanらと違う答えに達したのはなぜですか？",
    },
    short: {
      en: "Because the two studies set up their runs differently, and Hoffmann's team, Pearce and Song, and Porian and colleagues each blame a different part of the setup: one learning-rate schedule for every run, counting parameters without embeddings at small scale, and the cost of the last layer, warmup, and optimizer tuning.",
      ja: "2つの研究では学習の設定が違っており、Hoffmannら、PearceとSong、Porianらが、それぞれ別の違いを原因に挙げているからです。挙げられている違いは、順に、すべての学習に同じ学習率スケジュールを使ったこと、小さな規模で埋め込みを除いてパラメータを数えたこと、そして最後の層の計算量、ウォームアップ、オプティマイザの調整です。",
    },
    answer: {
      en: "Kaplan found the optimal model size growing as about C^0.73 and the data as C^0.27, which justified GPT-3's 175 billion parameters on 300 billion tokens. Hoffmann and colleagues found both growing as about C^0.5, about 20 tokens per parameter, and showed it with Chinchilla, 70B on 1.4T tokens, which beat the 280B Gopher at the same compute.\n\nHoffmann's team argued that Kaplan's fixed schedule made early checkpoints of long runs look worse than short runs would have. Porian and colleagues reproduced Kaplan's result and found that careful learning-rate decay was not essential; correcting the last-layer FLOPs, warmup, and per-size tuning brought the two into agreement. Pearce and Song explained much of the gap by Kaplan's non-embedding parameter counts at small sizes. The studies agree on the corrected answer, close to Chinchilla's.",
      ja: "Kaplanらは、最適なモデルの大きさがおよそC^0.73、データがC^0.27で増えると見つけました。これが、GPT-3の1750億パラメータを3000億トークンで学習させるという選択の根拠になりました。Hoffmannらは、どちらもおよそC^0.5で増え、1パラメータあたり約20トークンになることを見つけました。そして、700億パラメータのモデルを1.4兆トークンで学習させたChinchillaで、それを示しました。Chinchillaは、同じ計算量で2800億パラメータのGopherを上回りました。\n\nHoffmannらは、Kaplanらのスケジュールが固定されていたため、長い学習の途中のチェックポイントが、短い学習を最後までやった場合より悪く見えたのだと主張しました。PorianらはKaplanらの結果を再現したうえで、学習率を注意深く減衰させることは必須ではないことを見つけました。最後の層のFLOP、ウォームアップ、大きさごとの調整を直せば、2つの結果は一致したのです。PearceとSongは、差の多くを、小さな規模で埋め込みを除いてパラメータを数えたことで説明しました。直したあとの答えについては、どの研究もChinchillaに近いという点で一致しています。",
    },
  },
  {
    tracks: ["engineer", "scientist"],
    question: {
      en: "Chinchilla says about 20 tokens per parameter, yet Llama 3 8B was trained on about 1,900. Was that a mistake?",
      ja: "Chinchillaによれば1パラメータあたり約20トークンですが、Llama 3 8Bは約1,900トークンで学習しました。これは間違いだったのでしょうか？",
    },
    short: {
      en: "No: compute-optimal only minimizes training cost for a given loss, while a model is run for inference many times, and each token it generates costs about 2N FLOPs. Training a small model far longer buys a model that is cheap to serve and better than a compute-optimal model of the same size.",
      ja: "いいえ、計算量最適が最小にするのは、ある損失を得るための学習の費用だけで、トークン1つにつき約2N FLOPかかる推論を何度も行う費用は入っていません。そのため、小さなモデルをずっと長く学習させれば、動かすのが安く、同じ大きさの計算量最適なモデルより性能のよいモデルが手に入ります。",
    },
    answer: {
      en: "The total cost of a model is the training compute plus the inference compute over its lifetime. When a model will answer billions of requests, the second term dominates, and the best size for the whole lifetime is smaller than the compute-optimal size, trained on more tokens. LLaMA's authors noted that their 7B model kept improving after 1 trillion tokens, far past the 200 billion Chinchilla would suggest for a 10B model.\n\nOvertraining has limits. Each extra token buys less loss, and data runs short: repeating data works for about 4 epochs before its value falls, and estimates put the stock of public human text at about 4 × 10¹⁴ tokens. Llama 3 still trained its flagship near the compute-optimal size.",
      ja: "モデルの費用の合計は、学習の計算量と、使われる期間全体での推論の計算量の和です。モデルが何十億回もの要求に答えるなら、あとの項のほうが大きくなります。そのため、期間全体で見ていちばんよいのは、計算量最適より小さなモデルを、より多くのトークンで学習させたものです。LLaMAの著者らは、自分たちの70億パラメータのモデルが1兆トークンを超えても伸び続けたと書いています。これは、Chinchillaの考え方で100億パラメータのモデルに勧められる2000億トークンを、はるかに超える量です。\n\nオーバートレーニングにも限界があります。トークンを増やすほど、1トークンあたりの損失の改善は小さくなり、データも足りなくなります。データの繰り返しが役に立つのは約4エポックまでで、公開された人間の文章の量は約4 × 10¹⁴トークンと見積もられています。Llama 3も、いちばん大きなモデルは計算量最適に近い大きさで学習させました。",
    },
  },
];
