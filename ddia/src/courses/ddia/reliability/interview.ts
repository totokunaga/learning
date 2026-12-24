import type { Interview } from "../../types";

export const interview: Interview = [
  {
    question: {
      en: "Design the home timeline for a social network with 300 million users. Users post about 5,000 times a second and read their timelines about 300,000 times a second. How do you build it?",
      ja: "利用者3億人のSNSで、ホームタイムラインを設計してください。投稿は毎秒約5,000件、タイムラインの読み取りは毎秒約300,000件です。どう作りますか？",
    },
    points: [
      {
        en: "Name the load parameters first. Reads outnumber writes about 60 to 1, and the number of followers per user decides how much work each post causes.",
        ja: "まず負荷パラメータを挙げます。読み取りは書き込みの約60倍あり、利用者ごとのフォロワー数が、1件の投稿でどれだけ仕事が増えるかを決めます。",
      },
      {
        en: "Fan-out on read joins the posts of everyone a user follows at read time. Writes are cheap, but every one of the 300,000 reads a second does a large query.",
        ja: "読み取り時に組み立てる方式では、フォローしている全員の投稿を読むたびに結合します。書き込みは軽いですが、毎秒300,000回の読み取りのそれぞれが重いクエリになります。",
      },
      {
        en: "Fan-out on write pushes each new post into a cached timeline for every follower. Reads become a single lookup, but one post by an account with 30 million followers means 30 million writes.",
        ja: "書き込み時に配る方式では、新しい投稿をフォロワー全員のキャッシュ済みタイムラインに入れます。読み取りは1回の参照で済みますが、フォロワー3,000万人のアカウントが1回投稿すると、書き込みが3,000万回になります。",
      },
      {
        en: "Use a hybrid. Fan out on write for most accounts, and merge posts from the few accounts with huge followings at read time. Twitter moved to this design, as Kleppmann describes in chapter 1.",
        ja: "両方を組み合わせます。ほとんどのアカウントは書き込み時に配り、フォロワーがとても多い少数のアカウントの投稿は読み取り時に混ぜます。クレップマンが第1章で書いているとおり、Twitterはこの設計に移りました。",
      },
      {
        en: "State what you would measure to choose the cutoff, such as the follower count distribution and the p99 time from a post to the timelines of its followers.",
        ja: "境目を決めるために何を測るかを言います。たとえばフォロワー数の分布や、投稿がフォロワーのタイムラインに届くまでの時間のp99です。",
      },
    ],
  },
  {
    question: {
      en: "One page request calls 100 backend services in parallel. Each backend is slow on 1% of its calls. What fraction of page requests are slow, and how would you bring that down?",
      ja: "1回のページ表示で、100個のバックエンドサービスを並列に呼びます。どのバックエンドも、呼び出しの1%で遅くなります。遅くなるページ表示の割合はどれくらいで、それをどう減らしますか？",
    },
    points: [
      {
        en: "A page is fast only if all 100 calls are fast. That happens with probability 0.99^100, about 37%, so about 63% of page requests wait on at least one slow call.",
        ja: "ページが速いのは、100回の呼び出しがすべて速いときだけです。その確率は0.99の100乗で約37%なので、約63%のページ表示が、少なくとも1回は遅い呼び出しを待ちます。",
      },
      {
        en: "This is why the backends need targets at p99.9 or tighter, and why an average response time hides the problem.",
        ja: "だからバックエンドにはp99.9以上の厳しい目標が必要で、平均の応答時間ではこの問題が見えません。",
      },
      {
        en: "Cut the fan-out where you can. Batch calls, cache results, or render parts of the page that can wait after the first response.",
        ja: "減らせるところでは呼び出しの数を減らします。呼び出しをまとめる、結果をキャッシュする、後回しにできる部分は最初の応答のあとで描く、などです。",
      },
      {
        en: "Send a hedged request. If a call has not answered by about its p95, send the same call to another replica and use whichever answers first. Dean and Barroso describe this in \"The Tail at Scale\" (2013). Only do this for calls that are safe to repeat.",
        ja: "ヘッジリクエストを送ります。呼び出しがおよそp95の時間までに返ってこなければ、同じ呼び出しを別のレプリカにも送り、先に返ってきた方を使います。ディーンとバロッソが2013年の論文で紹介した方法です。くり返しても安全な呼び出しにだけ使います。",
      },
      {
        en: "Give each call a timeout and decide what the page shows without that part, so one slow backend cannot hold the whole page.",
        ja: "呼び出しごとにタイムアウトを決め、その部分がないときにページに何を出すかも決めます。そうすれば、1つの遅いバックエンドがページ全体を止めることはありません。",
      },
    ],
  },
  {
    question: {
      en: "You run a fleet of 200 servers and need a dashboard of p99 latency for the whole fleet. Each server already reports its own p99 every minute. Can you use those numbers? How would you build it?",
      ja: "200台のサーバー全体のp99レイテンシを表示するダッシュボードが必要です。どのサーバーも、自分のp99を毎分報告しています。この数字をそのまま使えますか？どう作りますか？",
    },
    points: [
      {
        en: "No. Averaging or taking the median of per-server percentiles does not give the fleet percentile. A server with little traffic counts as much as a busy one, and the shape of each distribution is lost.",
        ja: "使えません。サーバーごとのパーセンタイルを平均しても、中央値をとっても、全体のパーセンタイルにはなりません。リクエストの少ないサーバーが忙しいサーバーと同じ重みになり、それぞれの分布の形も失われます。",
      },
      {
        en: "Have each server report a histogram, such as an HdrHistogram or a t-digest. Histograms add together, so the collector merges them and reads the p99 from the merged one.",
        ja: "サーバーごとにヒストグラムを報告させます。HdrHistogramやt-digestなどです。ヒストグラムは足し合わせられるので、集める側でマージし、マージしたヒストグラムからp99を読みます。",
      },
      {
        en: "Measure on the client side too. A server-side timer misses time spent in queues and on the network, and a server stuck in a long pause may report nothing at all.",
        ja: "クライアント側でも測ります。サーバー側の計測にはキューやネットワークで待った時間が入りません。また、長く止まったサーバーは何も報告しないことがあります。",
      },
      {
        en: "Choose the window and the bucket resolution on purpose, and say what they cost in memory and in how accurate the tail is.",
        ja: "集計する時間の幅とヒストグラムの区切りの細かさは、意図して決めます。それによってメモリがどれだけ要るか、テールの値がどれだけ正確になるかも説明します。",
      },
    ],
  },
  {
    question: {
      en: "Your storage cluster has 10,000 hard disks with a mean time to failure of about 30 years. What should the design assume, and how do you keep data safe?",
      ja: "あなたのストレージクラスタには、平均故障間隔（MTTF）が約30年のハードディスクが10,000台あります。設計では何を前提にし、どうやってデータを守りますか？",
    },
    points: [
      {
        en: "Assume a disk dies about every day. 10,000 disks divided by about 11,000 days gives about 0.9 failures a day. Disk failure is routine work for the system, not an emergency.",
        ja: "ディスクがほぼ毎日1台壊れると考えます。10,000台を約11,000日で割ると、1日あたり約0.9台です。ディスクの故障は非常事態ではなく、システムがいつもこなす仕事です。",
      },
      {
        en: "Keep each piece of data on several disks, such as 3 replicas or an erasure code. Put the copies on different machines, racks, and power supplies, so one fault cannot take every copy.",
        ja: "データを複数のディスクに置きます。たとえばレプリカを3つ持つか、イレージャーコードを使います。コピーは別々のマシン、ラック、電源に置き、1つの障害ですべてのコピーが消えないようにします。",
      },
      {
        en: "The real risk is the time to re-copy. Data is lost when more copies die than the scheme tolerates before the system rebuilds them, so rebuild from many disks in parallel to keep that window short.",
        ja: "本当のリスクは、コピーを作り直すまでの時間です。作り直しが終わる前に、方式が耐えられる数より多くのコピーが壊れるとデータが消えます。多くのディスクから並列に作り直して、この時間を短くします。",
      },
      {
        en: "Correlated faults cause the worst outages. Disks from one batch tend to fail together, and a bad software release hits every machine at once. Roll out changes to a few machines first and keep a way to roll back.",
        ja: "最悪の障害は、同時に起きる障害から生まれます。同じ製造ロットのディスクはまとめて壊れやすく、悪いソフトウェアのリリースはすべてのマシンに一度に影響します。変更はまず少数のマシンに出し、元に戻す手段を用意しておきます。",
      },
      {
        en: "Replicas do not protect against a person or a bug deleting data, because the delete is copied too. Keep backups or snapshots apart from the cluster, and test restoring them.",
        ja: "人やバグがデータを消した場合、レプリカでは守れません。削除もコピーされるからです。クラスタとは別にバックアップやスナップショットを取り、そこから戻せるか試しておきます。",
      },
    ],
  },
];
