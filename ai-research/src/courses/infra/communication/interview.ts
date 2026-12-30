import type { Interview } from "../../types";

export const interview: Interview = [
  {
    tracks: ["engineer"],
    question: {
      en: "How does a ring all-reduce work, and how much data does each GPU send?",
      ja: "リングAll-Reduceはどのように動きますか？また、各GPUはどれだけのデータを送りますか？",
    },
    short: {
      en: "The GPUs form a ring and cut their arrays into N chunks, then run N − 1 steps of reduce-scatter and N − 1 steps of all-gather, so each GPU sends 2(N − 1)/N times its array.",
      ja: "GPUを輪につなぎ、配列をN個のチャンクに切って、Reduce-ScatterをN − 1ステップ、All-GatherをN − 1ステップ行います。各GPUが送るのは、自分の配列の 2(N − 1)/N 倍です。",
    },
    answer: {
      en: "In each reduce-scatter step, every GPU sends one chunk to its neighbor, which adds it to its own copy of that chunk. After N − 1 steps, each GPU holds the full sum of one chunk. The all-gather then passes the finished chunks around until everyone has all of them.\n\nThe data per GPU stays below twice the array however large N is, which is the best any all-reduce can do. All links are busy in every step. The weak point is latency: there are 2(N − 1) steps, so for small messages on many GPUs, tree algorithms with logarithmic latency do better.",
      ja: "Reduce-Scatterの各ステップでは、どのGPUもチャンクを1つ隣へ送り、受け取った側はそれを自分のチャンクに足します。N − 1ステップのあと、各GPUは1つのチャンクの完全な合計を持ちます。そのあとのAll-Gatherでは、すべてのGPUがすべてのチャンクを持つまで、完成したチャンクを輪の上で回します。\n\nGPUあたりのデータ量は、Nがどれだけ大きくても配列の2倍未満で、どんなAll-Reduceでもこれより少なくはできません。また、どのステップでもすべてのリンクが働いています。弱点はレイテンシです。ステップが 2(N − 1) 回あるので、GPUが多くメッセージが小さいときは、レイテンシが対数でしか増えない木構造のアルゴリズムのほうが速くなります。",
    },
  },
  {
    tracks: ["engineer"],
    question: {
      en: "Why does PyTorch's DistributedDataParallel put gradients into buckets instead of all-reducing each one, or all of them at once?",
      ja: "PyTorchのDistributedDataParallelが、勾配を1つずつでも全部まとめてでもなく、バケットに分けてAll-Reduceするのはなぜですか？",
    },
    short: {
      en: "Because one all-reduce per small tensor pays the latency too many times, while one all-reduce for everything cannot start until the backward pass ends, so nothing overlaps.",
      ja: "小さなテンソルごとにAll-Reduceするとレイテンシを何度も払うことになり、全部まとめると、バックワードパスが終わるまで始められず、何も重ならないからです。",
    },
    answer: {
      en: "Gradients of the last layers are ready first. A bucket of moderate size, 25 MB by default, fills early and can be all-reduced while the backward pass continues on earlier layers, so most of the communication is hidden.\n\nThe best size depends on the network: bigger buckets on high-latency links, smaller ones when the backward pass is short. If the total all-reduce time is longer than the backward pass, no bucket size can hide it, and the fixes are more bandwidth, fewer bytes, or a larger per-GPU batch so that each step has more compute.",
      ja: "勾配は、最後のほうの層から先にできあがります。そのため、標準で25MBという中くらいのバケットは早くいっぱいになり、バックワードパスが前のほうの層を計算している間にAll-Reduceできます。こうして、通信の大部分が隠れます。\n\nいちばんよい大きさはネットワークによって変わります。レイテンシの大きなリンクなら大きめに、バックワードパスが短いなら小さめにします。All-Reduce全体の時間がバックワードパスより長いなら、どんな大きさでも隠しきれません。そのときは、帯域幅を増やす、送るバイトを減らす、GPUごとのバッチを大きくして1ステップの計算を増やす、といった対策が必要です。",
    },
  },
  {
    tracks: ["scientist", "engineer"],
    question: {
      en: "A training job runs well on 8 GPUs in one server but slows down a lot on 64 GPUs in 8 servers. What would you check first?",
      ja: "1台のサーバーの8台のGPUではよく動く学習が、8台のサーバーの64台のGPUではかなり遅くなりました。まず何を確かめますか？",
    },
    short: {
      en: "Whether communication that used to go over NVLink now crosses the network, which is about 9 times slower per GPU.",
      ja: "これまでNVLinkを通っていた通信が、GPUあたり約9倍遅いネットワークを通るようになっていないかを確かめます。",
    },
    answer: {
      en: "Look at a profile of one step: how long the all-reduces take and whether they overlap the backward pass. With data parallelism, the gradient traffic per GPU barely changes with N, but each byte now goes over 50 GB/s instead of 450 GB/s.\n\nIf tensor parallelism spans servers, move it back inside a server and use data or pipeline parallelism across servers. Check that the network is really used: the right network interfaces, one port per GPU, and NCCL picking the fast transport. Then tune bucket sizes and overlap, or raise the per-GPU batch so that each step has more compute to hide the communication.",
      ja: "まず、1ステップのプロファイルを見て、All-Reduceにどれだけ時間がかかっているか、バックワードパスと重なっているかを確かめます。データ並列なら、GPUあたりの勾配の通信量はNが増えてもほとんど変わりませんが、各バイトが通る経路の速さが450GB/sから50GB/sに落ちます。\n\nテンソル並列がサーバーをまたいでいるなら、それをサーバーの中に戻し、サーバーの間ではデータ並列かパイプライン並列を使います。ネットワークが本当に使われているかも確かめます。正しいネットワークインターフェースを使っているか、GPUごとに1つのポートがあるか、NCCLが速い経路を選んでいるか、といった点です。そのうえで、バケットの大きさや重ね方を調整するか、GPUごとのバッチを大きくして、通信を隠せるだけの計算を1ステップに持たせます。",
    },
  },
];
