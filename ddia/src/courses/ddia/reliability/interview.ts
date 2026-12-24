import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";


const timeline: Diagram = {
  kind: "flow",
  caption: {
    en: "The hybrid design. Most posts are pushed into followers' cached timelines. Posts from huge accounts are merged in when the timeline is read.",
    ja: "組み合わせた設計です。ほとんどの投稿はフォロワーのキャッシュ済みタイムラインに配られます。フォロワーがとても多いアカウントの投稿は、タイムラインを読むときに混ぜます。",
  },
  nodes: [
    { id: "poster", at: [0, 0], kind: "client", label: { en: "Poster", ja: "投稿する人" } },
    { id: "post", at: [1, 0], kind: "service", label: { en: "Post service", ja: "投稿サービス" } },
    { id: "queue", at: [2, 0], kind: "queue", label: { en: "Fan-out queue", ja: "配信キュー" } },
    { id: "workers", at: [3, 0], kind: "service", label: { en: "Fan-out workers", ja: "配信ワーカー" }, detail: { en: "small accounts", ja: "小さいアカウントだけ" } },
    { id: "posts", at: [2, 1], kind: "store", label: { en: "Posts database", ja: "投稿データベース" } },
    { id: "cache", at: [3, 2], kind: "cache", label: { en: "Timeline cache", ja: "タイムライン キャッシュ" }, detail: { en: "a list per user", ja: "利用者ごとに1つ" } },
    { id: "reader", at: [0, 2], kind: "client", label: { en: "Reader", ja: "読む人" } },
    { id: "tl", at: [1, 2], kind: "service", label: { en: "Timeline service", ja: "タイムライン サービス" } },
  ],
  edges: [
    { from: "poster", to: "post", label: { en: "post", ja: "投稿" } },
    { from: "post", to: "posts", label: { en: "save", ja: "保存" } },
    { from: "post", to: "queue" },
    { from: "queue", to: "workers" },
    { from: "workers", to: "cache", label: { en: "push IDs", ja: "IDを配る" } },
    { from: "reader", to: "tl", label: { en: "read", ja: "読む" } },
    { from: "tl", to: "cache", label: { en: "cached list", ja: "キャッシュ済みの一覧" } },
    { from: "tl", to: "posts", label: { en: "huge accounts", ja: "巨大アカウント" } },
  ],
};

const hedge: Diagram = {
  kind: "sequence",
  caption: {
    en: "A hedged request. The second copy goes out only after the first has waited longer than 95% of calls usually take.",
    ja: "ヘッジリクエストです。2つ目は、1つ目がふだんの呼び出しの95%より長く待たされたときにだけ送ります。",
  },
  actors: [
    { en: "Page server", ja: "ページサーバー" },
    { en: "Replica A", ja: "レプリカA" },
    { en: "Replica B", ja: "レプリカB" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "get profile 42", ja: "プロフィール42を取得" } },
    { kind: "note", on: 1, tone: "bad", label: { en: "stuck in a pause", ja: "一時停止で止まる" } },
    { kind: "note", on: 0, label: { en: "no reply by p95", ja: "p95までに返事なし" } },
    { kind: "msg", from: 0, to: 2, label: { en: "same request again", ja: "同じリクエストをもう一度" } },
    { kind: "msg", from: 2, to: 0, dashed: true, label: { en: "reply", ja: "返事" } },
    { kind: "note", on: 0, tone: "good", label: { en: "use the first reply, cancel the other", ja: "先に来た返事を使い、もう一方は取り消す" } },
  ],
};

const fleet: Diagram = {
  kind: "flow",
  caption: {
    en: "Servers send bucket counts, not percentiles. The collector adds the counts and reads the p99 from the sum.",
    ja: "サーバーはパーセンタイルではなく、区間ごとの件数を送ります。集める側が件数を足し合わせ、その合計からp99を読みます。",
  },
  nodes: [
    { id: "s1", at: [0, 0], kind: "service", label: { en: "Server 1", ja: "サーバー1" }, detail: { en: "histogram", ja: "ヒストグラム" } },
    { id: "s2", at: [0, 1], kind: "service", label: { en: "Server 2", ja: "サーバー2" }, detail: { en: "histogram", ja: "ヒストグラム" } },
    { id: "s200", at: [0, 2], kind: "service", label: { en: "Server 200", ja: "サーバー200" }, detail: { en: "histogram", ja: "ヒストグラム" } },
    { id: "collector", at: [1, 1], kind: "service", label: { en: "Collector", ja: "集計サービス" }, detail: { en: "adds bucket counts", ja: "区間ごとに足す" } },
    { id: "store", at: [2, 1], kind: "store", label: { en: "Merged histograms", ja: "マージ済みヒストグラム" }, detail: { en: "one per minute", ja: "1分ごと" } },
    { id: "dash", at: [3, 1], kind: "client", label: { en: "Dashboard", ja: "ダッシュボード" }, detail: { en: "reads p99", ja: "p99を読む" } },
  ],
  edges: [
    { from: "s1", to: "collector" },
    { from: "s2", to: "collector", label: { en: "counts", ja: "件数" } },
    { from: "s200", to: "collector" },
    { from: "collector", to: "store" },
    { from: "store", to: "dash" },
  ],
};

const placement: Diagram = {
  kind: "flow",
  caption: {
    en: "Three copies on three racks survive one rack failing. The backup sits outside the cluster, so a bad delete cannot reach it.",
    ja: "3つのラックにコピーを置けば、ラックが1つ壊れても残ります。バックアップはクラスタの外にあるので、まちがった削除が届きません。",
  },
  nodes: [
    { id: "client", at: [0, 1], kind: "client", label: { en: "Writer", ja: "書き込む側" } },
    { id: "meta", at: [1, 1], kind: "service", label: { en: "Placement service", ja: "配置サービス" }, detail: { en: "picks 3 racks", ja: "3つのラックを選ぶ" } },
    { id: "a", at: [2, 0], kind: "store", label: { en: "Copy 1", ja: "コピー1" }, detail: { en: "rack A", ja: "ラックA" } },
    { id: "b", at: [2, 1], kind: "store", label: { en: "Copy 2", ja: "コピー2" }, detail: { en: "rack B", ja: "ラックB" } },
    { id: "c", at: [2, 2], kind: "store", label: { en: "Copy 3", ja: "コピー3" }, detail: { en: "rack C", ja: "ラックC" } },
    { id: "backup", at: [3, 1], kind: "store", label: { en: "Backup", ja: "バックアップ" }, detail: { en: "outside the cluster", ja: "クラスタの外" } },
  ],
  edges: [
    { from: "client", to: "meta", label: { en: "write", ja: "書き込み" } },
    { from: "meta", to: "a" },
    { from: "meta", to: "b" },
    { from: "meta", to: "c" },
    { from: "b", to: "backup", dashed: true, label: { en: "daily snapshot", ja: "毎日の複製" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Design the home timeline for a social network with 300 million users. Users post about 5,000 times a second and read their timelines about 300,000 times a second. How do you build it?",
      ja: "利用者3億人のSNSで、ホームタイムラインを設計してください。投稿は毎秒約5,000件、タイムラインの読み取りは毎秒約300,000件です。どう作りますか？",
    },
    diagram: timeline,
    points: [
      {
        en: "Name the load parameters first. Reads outnumber writes about 60 to 1. \\[\\frac{300{,}000 \\text{ reads/s}}{5{,}000 \\text{ writes/s}} = 60\\] The number of followers per user decides how much work each post causes.",
        ja: "まず負荷パラメータを挙げます。読み取りは書き込みの約60倍です。\\[\\frac{300{,}000 \\text{ 回/秒}}{5{,}000 \\text{ 回/秒}} = 60\\] 利用者ごとのフォロワー数が、1件の投稿でどれだけ仕事が増えるかを決めます。",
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
    diagram: hedge,
    points: [
      {
        en: "A page is fast only if all 100 calls are fast. That happens with probability \\(0.99^{100} \\approx 0.37\\), so the share of page requests that wait on at least one slow call is \\[1 - 0.99^{100} \\approx 0.63\\]",
        ja: "ページが速いのは、100回の呼び出しがすべて速いときだけです。その確率は \\(0.99^{100} \\approx 0.37\\) です。少なくとも1回は遅い呼び出しを待つページ表示の割合は、次のとおりです。\\[1 - 0.99^{100} \\approx 0.63\\]",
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
    diagram: fleet,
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
    diagram: placement,
    points: [
      {
        en: "Assume a disk dies about every day. Divide the number of disks by the MTTF in days. \\[\\frac{10{,}000}{30 \\times 365} \\approx 0.91 \\text{ failures a day}\\] Disk failure is routine work for the system, not an emergency.",
        ja: "ディスクがほぼ毎日1台壊れると考えます。ディスクの台数を、日数で表したMTTFで割ります。\\[\\frac{10{,}000}{30 \\times 365} \\approx 0.91 \\text{ 台/日}\\]ディスクの故障は非常事態ではなく、システムがいつもこなす仕事です。",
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
